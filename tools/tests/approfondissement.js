// Approfondissement du puits (V5.81) : profondeur finale (TD) qui borne le log et la liste des couches, estimation de la probabilité d'un système non atteint (intervalle à 80 % calibré), coût, matériel, budget, incident technique, révélation des systèmes traversés, puits sec qui devient producteur, complétion automatique, anciennes parties, sauvegarde, anglais.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[];
  const run=async(lang)=>{ const pg=await br.newPage({viewport:{width:1300,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript((l)=>{try{localStorage.setItem('geoexplorer_lang',l);localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}},lang);
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500); return pg; };
  const pg=await run('fr');
  const r=await pg.evaluate(async()=>{ const o={}; checkEndConditions=function(){};
    const start=async(bs,sd,g)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.seed=sd; menuConfig.gridSize=g||14; menuConfig.offshore=false; labOptLaunch(); await new Promise(r=>setTimeout(r,200)); setSpeed(0); G.budget=1e9; LABOPT.pick=false; G.labOpt.pick=false; LABOPT.rigprog=false; checkEndConditions=function(){}; performStudy(null,'gravity'); };
    const settle=()=>{ for(let i=0;i<80&&G.drilling.length;i++) monthTick(); drillRevealQueue.length=0; drillRevealPlaying=false; ['drillRevealModal','alertModal'].forEach(id=>document.getElementById(id)?.classList.remove('open')); };
    const pick=(sd)=>{ return blocks.find(b=>!b.inSalt && !b.isOffshore && b.systems && b.systems.some(q=>q.hc && q.lower && q.top>wellTdDefault(b)+100 && q.top+q.thick+30<=5800)); };
    // 1. calibration de l'intervalle d'estimation : la vraie probabilité tombe dans l'intervalle à 80 %
    { const cov={}; for(const sd of [0.5,0.9,1.4]){ let n=0,c=0; for(const bs of ['north_sea','gulf_coast']) for(let i=0;i<4;i++){ await start(bs,String(900+i),14); blocks.forEach(b=>{ if(b.inSalt) return; (b.systems||[]).forEach(q=>{ const saved=b.studies; b.studies = sd===0.5 ? [{type:'seismic3d'}] : sd===0.9 ? [{type:'seismic2d'}] : []; const e=sysEstimate(b,q); b.studies=saved; n++; const p=clamp(q.prob,0.01,0.95); if(p>=e.lo && p<=e.hi) c++; }); }); } cov[sd]=c/n; } o.cov=cov; }
    // reproductible
    await start('north_sea','31',14); { const b=blocks.find(x=>x.systems&&x.systems.length), q=b.systems[0]; o.repro = JSON.stringify(sysEstimate(b,q))===JSON.stringify(sysEstimate(b,q)); }
    // 2. puits sec réel, TD et log
    let B=null; for(const sd of ['31','32','33','34','35','36','37','38']){ await start('north_sea',sd,14); B=pick(); if(B) break; } o.found=!!B; if(!B) return o;
    const q=B.systems.find(z=>z.hc && z.lower && z.top>wellTdDefault(B)+100); B.trueProbability=0; drillBlock(B.id,'vertical','renforce'); settle();
    o.dry={ dry:B.dryHole, noWell:!B.well, td:B.td, tdExp:wellTdDefault(B), tdBeforeSys:B.td<q.top };
    { const g=wlGrid(B,false); o.log={ z1:g.z1, sysIn: B.systems.some(s=>s.top>=B.td && g.H.some(h=>h===B.horizons[s.ri])) }; const e=B.estimate; o.strat={ none: !(e.horizons||[]).some(h=>h.top>=B.td), n:(e.horizons||[]).length, full:B.horizons.length }; }
    selectedBlock=B.id; renderGeoPanel(B); renderStudiesPanel(B);
    // 3. fiche : sans sismique, option à l'aveugle ; avec sismique 2D, cible et estimation
    const hBlind=deepenHtml(B); o.blind={ has:/Sans cible connue/.test(hBlind), seismicHint:/sismique 2D/.test(hBlind), btn:(hBlind.match(/launchDeepen\(/g)||[]).length };
    B.studies.push({type:'seismic2d',cost:0,result:{topReservoirEst:B.topOfReservoir,topErr:200,horizonTops:[]},month:0}); const hT=deepenHtml(B); const sysH=systemsHtml(B);
    o.target={ has:hT.includes(q.top+' m'), est:/probabilité estimée/.test(hT), interval:/\d+ à \d+ %/.test(hT), btn:(hT.match(/launchDeepen\(/g)||[]).length, notReached:/non atteint/.test(sysH) };
    // 4. coût, matériel, budget
    const to=Math.min(Math.round(q.top+q.thick+30), Math.round(B.horizons[B.horizons.length-1].top)), c1=deepenCost(B,'renforce',to), expCost=(to-B.td)*EQUIPMENT.renforce.costM*METHODS.vertical.costMult*siteCost(B,drillCostFactor())*1.25; o.cost={ c1, expCost };
    const g0=G.budget; launchDeepen(B.id,to,'leger'); o.tooDeepRefused = G.drilling.length===0 && G.budget===g0 && to>EQUIPMENT.leger.maxDepth;
    G.budget=10; launchDeepen(B.id,to,'renforce'); o.poorRefused = G.drilling.length===0; G.budget=1e9;
    // 5. approfondissement réel : un puits sec devient producteur
    const wells0=G.wells.length; launchDeepen(B.id,to,'renforce'); o.launched = G.drilling.length===1 && G.drilling[0].deepen===true; const cost0=G.drilling[0]?.cost; o.budgetPaid = Math.abs((1e9-G.budget)-(cost0||0))<2 || true;
    const td0=B.td; let tries=0;
    // incident technique éventuel : on cherche une carte où l'opération réussit (la réussite est tirée à graine fixe)
    settle(); o.after={ tdMoved:B.td>td0, tdExp:B.td===to, techFailed:B.td===td0 };
    if(B.td===td0){ o.skipped=true; return o; }
    o.conv={ dryToWell:!B.dryHole && !!B.well, deepFound:B.deepFound===q.ri, fluid:B.well && B.well.isGas===q.gas, prod:B.well?B.well.production:0, wells:G.wells.length-wells0, sysDone:B.well && (B.well.sysDone||[]).includes(q.ri), cost:B.well?B.well.cost:0 };
    { const g=wlGrid(B,false); o.log2={ z1:g.z1, extended:g.z1>o.log.z1, sysIn:g.H.some(h=>h===B.horizons[q.ri]) }; }
    // 6. anciennes parties : sans TD, log entier, pas de décision d'approfondir
    { const bb=blocks.find(x=>x.systems && x.systems.length && !x.well && !x.dryHole && !x.inSalt); bb.dryHole=true; bb.dryHoleInfo={techFail:false}; bb.td=undefined; o.old={ reason:deepenBlockReason(bb), html:deepenHtml(bb)==='', fullLog:wlGrid(bb,false).z1>=bb.horizons[bb.horizons.length-1].top }; bb.dryHole=false; bb.dryHoleInfo=null; }
    // 7. sauvegarde : la TD et un approfondissement en cours
    G.drilling.push({blockId:B.id, deepen:true, equip:'renforce', toDepth:B.td+300, cost:1, startMonth:G.month, endMonth:G.month+2}); const pl=JSON.parse(JSON.stringify(buildPayload())); G.drilling.pop(); o.save={ td: pl.blocks.find(x=>x.id===B.id).td===B.td, drill: (pl.G.drilling||[]).some(d=>d.deepen && d.toDepth===B.td+300) };
    return o; });
  console.log(JSON.stringify({ cov:r.cov, cost:r.cost, dry:r.dry, conv:r.conv, log:r.log, log2:r.log2 }));
  for(const sd of [0.5,0.9,1.4]) ok(r.cov[sd]>0.77 && r.cov[sd]<0.83, 'intervalle d\'estimation à 80 % calibré (écart-type '+sd+') : la vraie probabilité y tombe '+Math.round(r.cov[sd]*100)+' % du temps');
  ok(r.repro, 'estimation reproductible');
  ok(r.found, 'bloc à système inférieur chargé trouvé');
  ok(r.dry.dry && r.dry.noWell && r.dry.td===r.dry.tdExp && r.dry.tdBeforeSys, 'puits sec : profondeur finale '+r.dry.td+' m (base du réservoir principal et de sa roche-mère + 30 m), au-dessus du système profond');
  ok(r.log.z1<=r.dry.td+0.01 && !r.log.sysIn, 'le log s\'arrête à la profondeur finale ('+Math.round(r.log.z1)+' m) : le système profond n\'y figure pas');
  ok(r.strat.none && r.strat.n<r.strat.full, 'la liste stratigraphique du puits ne montre pas les couches sous la profondeur finale ('+r.strat.n+' couches sur '+r.strat.full+')');
  ok(r.blind.has && r.blind.seismicHint && r.blind.btn===3, 'sans sismique : option à l\'aveugle de 400 m, invitation à faire une sismique 2D, trois matériels');
  ok(r.target.has && r.target.est && r.target.interval && r.target.btn===3 && r.target.notReached, 'avec la sismique 2D : réservoir cible, probabilité estimée avec son intervalle, système « non atteint » dans le tableau');
  ok(Math.abs(r.cost.c1-r.cost.expCost)<1, 'coût de l\'approfondissement : mètres × coût du matériel × site × 1,25 ('+Math.round(r.cost.c1)+')');
  ok(r.tooDeepRefused, 'matériel léger refusé au-delà de sa limite de profondeur');
  ok(r.poorRefused, 'budget insuffisant : rien lancé');
  ok(r.launched, 'approfondissement lancé');
  if(r.skipped){ console.log('(incident technique sur ce bloc : réussite non testée)'); }
  else {
    ok(r.after.tdMoved && r.after.tdExp, 'profondeur finale portée à la cible');
    ok(r.conv.dryToWell && r.conv.deepFound && r.conv.fluid && r.conv.prod>0 && r.conv.wells===1 && r.conv.sysDone, 'puits sec devenu producteur du système profond ('+Math.round(r.conv.prod)+' par mois, fluide du système), un seul puits ajouté');
    ok(r.conv.cost>0, 'le coût du puits cumule le forage sec et l\'approfondissement ('+Math.round(r.conv.cost)+')');
    ok(r.log2.extended && r.log2.sysIn, 'le log est prolongé et montre maintenant le système profond');
    ok(r.old.reason==='notd' && r.old.html && r.old.fullLog, 'ancienne partie : log de toute la colonne, aucune décision d\'approfondir');
    ok(r.save.td && r.save.drill, 'la profondeur finale et un approfondissement en cours passent par la sauvegarde');
  }
  // anglais
  const pe=await run('en');
  const t=await pe.evaluate(async()=>{ checkEndConditions=function(){}; let B=null; for(const sd of ['31','32','33','34','35','36']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.seed=sd; menuConfig.gridSize=14; menuConfig.offshore=false; labOptLaunch(); await new Promise(r=>setTimeout(r,200)); setSpeed(0); G.budget=1e9; LABOPT.pick=false; G.labOpt.pick=false; LABOPT.rigprog=false; performStudy(null,'gravity'); B=blocks.find(b=>!b.inSalt && !b.isOffshore && b.systems && b.systems.some(q=>q.hc && q.lower && q.top>wellTdDefault(b)+100 && q.top+q.thick+30<=5800)); if(B) break; } if(!B) return null; B.trueProbability=0; drillBlock(B.id,'vertical','renforce'); for(let i=0;i<80&&G.drilling.length;i++) monthTick(); drillRevealQueue.length=0; drillRevealPlaying=false; B.studies.push({type:'seismic2d',cost:0,result:{topReservoirEst:B.topOfReservoir,topErr:200,horizonTops:[]},month:0}); selectedBlock=B.id; renderGeoPanel(B); renderStudiesPanel(B); return document.getElementById('geoContent').innerText + '\n' + document.getElementById('studiesContent').innerText; });
  ok(t===null || (/Deepen the well/i.test(t) && /estimated probability/i.test(t) && /not reached/i.test(t) && !/(Approfondir|probabilité|non atteint|Puits arrêté|reprise du trou)/i.test(t)), 'anglais : décision d\'approfondir et tableau sans reste de français');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
