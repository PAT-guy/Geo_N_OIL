// Systèmes pétroliers superposés (V5.80) : système inférieur ajouté sous les couches (flux à part), système principal strictement inchangé, évaluation de chaque réservoir secondaire (roche-mère propre, maturité et fluide propres), log et fiche, side-track sur un système confirmé avec conversion de fluide, sauvegarde, anglais.
const { chromium } = require('playwright'); const path = require('path');
const PRIM = {"paris":1655079134,"aquitaine":2299621944,"north_sea":2256233413,"permian":1406237885,"gulf_coast":377710012,"rift":3350167612,"foreland":3827709371,"random":1352438328,"fluvial":3743604953,"reef":3532131561,"passive":1517613828};   // V5.86 : empreintes redéfinies (carte 14 × 14, plus grande que 12 : le nombre de structures, le pendage régional et la charge suivent désormais la surface, volontairement). Mesurées en V5.86, graines 41 à 43 ; paris, rift et random redéfinis après le correctif des cuisines matures et de la province productive ; reef redéfini en V5.87 (couches cohérentes en âge). // V5.95 : reef redéfini (évaporites du Silurien, calcaires du Jurassique et marnes du Trias ajoutés pour supprimer les inversions chronologiques) ; les autres bassins sont inchangés.
// ancien libellé V5.79 :   // empreintes (probabilité, qualité, piège, profondeur, facteurs de charge, de réservoir et de couverture) mesurées en V5.79, graines 41 à 43, carte 14 × 14 en mer
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[];
  const run=async(lang)=>{ const pg=await br.newPage({viewport:{width:1300,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript((l)=>{try{localStorage.setItem('geoexplorer_lang',l);localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}},lang);
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500); return pg; };
  const pg=await run('fr');
  const r=await pg.evaluate(async()=>{ const o={ prim:{}, rate:{}, ord:{ bad:0, n:0, chron:0 }, inv:{ bad:0, n:0 }, fluid:{}, det:true }; const start=async(bs,sd,g,off)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.gridSize=g||14; menuConfig.offshore=!!off; labOptLaunch(); await new Promise(r=>setTimeout(r,100)); setSpeed(0); G.budget=1e9; checkEndConditions=function(){}; };
    // 1. système principal inchangé
    for(const bs of ['paris','aquitaine','north_sea','permian','gulf_coast','rift','foreland','random','fluvial','reef','passive']){ let h=2166136261>>>0; for(const sd of ['41','42','43']){ await start(bs,sd,14,true);
        blocks.forEach(b=>{ for(const v of [b.trueProbability*1e4, b.trueQuality*10, b.trapFactor*1e3, b.topOfReservoir, b.srcFactor*1e3, b.resFactor*1e3, b.sealFactor*1e3]){ h^=Math.round(v)|0; h=Math.imul(h,16777619)>>>0; } }); } o.prim[bs]=h; }
    // 2. présence du système inférieur (20 graines), ordre dans la colonne, chronologie, invariants
    for(const bs of ['north_sea','gulf_coast','paris','hydrogen','helium']){ let withLow=0; for(let i=1;i<=20;i++){ await start(bs,String(300+i),12,false); const has=blocks.some(b=>b.horizons.some(h=>h.lowerSys)); if(has) withLow++;
        if(bs==='north_sea' && i<=6) blocks.forEach(b=>{ const H=b.horizons, li=H.map((h,k)=>h.lowerSys?k:-1).filter(k=>k>=0); if(!li.length) return; o.ord.n++; const bi=H.length-1; const consecutive = li.length===3 && li[1]===li[0]+1 && li[2]===li[0]+2 && li[2]===bi-1 && H[bi].role==='basement'; const roles = li.map(k=>H[k].role).join(); if(!consecutive || roles!=='seal,reservoir,source') o.ord.bad++;
          const old = x=>{ const a=layerAge(x); return a ? Math.max(a.from,a.to) : null; }; const aboveMax = Math.max(0,...H.slice(0,li[0]).map(x=>old(x)??0)); li.forEach(k=>{ const a=old(H[k]); if(a!==null && a < aboveMax-5) o.ord.chron++; }); });
        blocks.forEach(b=>{ (b.systems||[]).forEach(q=>{ o.inv.n++; if(!(q.prob>=0.01 && q.prob<=0.95) || (q.gas !== (q.matClass==='Surmature (gaz)')) || !b.horizons[q.ri] || b.horizons[q.ri].role!=='reservoir' || q.ri===b.horizons.findIndex(h=>h.role==='reservoir') || (q.lower && q.srcDir!=='montante' && q.srcDir!=='aucune' && q.srcDir!=='descendante')) o.inv.bad++; }); }); }
      o.rate[bs]=withLow/20; }
    // 3. fluides selon la profondeur (mer du Nord et Gulf Coast)
    for(const bs of ['north_sea','gulf_coast']){ const gas=[], oil=[]; for(let i=1;i<=6;i++){ await start(bs,String(320+i),14,false); blocks.forEach(b=>(b.systems||[]).forEach(q=>(q.gas?gas:oil).push(q.top))); } const m=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0; o.fluid[bs]={ gas:m(gas), oil:m(oil), ng:gas.length, no:oil.length }; }
    // 4. déterminisme
    await start('north_sea','330',14,false); const j1=JSON.stringify(blocks.map(b=>b.systems)); await start('north_sea','330',14,false); o.det = j1===JSON.stringify(blocks.map(b=>b.systems));
    // 5. un bloc avec un système inférieur chargé : log, fiche, side-track
    let B=null; for(const sd of ['31','32','33','34','35','36','37','38']){ await start('north_sea',sd,14,false); B=blocks.find(b=>!b.inSalt && b.systems && b.systems.some(q=>q.hc && q.lower)); if(B) break; } o.found=!!B; if(!B) return o;
    const q=B.systems.find(z=>z.hc && z.lower), h=B.horizons[q.ri];
    const mkWell=(b,gas)=>({blockId:b.id,cost:5e6,offshore:false,production:8000,comps:[{q0:8000,t0:-30}],monthsActive:30,cum:200000,status:'producing',isGas:!!gas,eorActive:false,eorMonthsLeft:0,wp:waterParams(b,false),fp:{kind:gas?'gas':'oil',api:31,sulfur:0.5,gor:800},rd:{mech:'solgas',pi:200}});
    // fiche avant forage, sans sismique : rien ; avec sismique : réservoirs possibles, contenu inconnu
    o.fiche0 = systemsHtml(B)===''; B.studies.push({type:'seismic2d',cost:0,result:{topReservoirEst:B.topOfReservoir,topErr:200,horizonTops:[]},month:0}); const hs=systemsHtml(B); o.fiche1={ unknown:/contenu inconnu|content unknown/.test(hs), hasTop:hs.includes(q.top+' m') }; B.studies.pop();
    // log : résistivité du réservoir inférieur chargé contre la même couche à l'eau
    const w=mkWell(B,false); G.wells=[w]; B.well=w; const rtMean=()=>{ const g=wlGrid(B,false); let s=0,n=0,rho=0; for(let i=0;i<g.n;i++){ if(g.z[i]>=h.top+2 && g.z[i]<h.top+Math.max(3,q.hcFrac*(h.thicknessLocal ?? h.thickness))-2){ s+=g.rt[i]; rho+=g.rho[i]; n++; } } return { rt:s/Math.max(1,n), rho:rho/Math.max(1,n), n }; };
    const withHc=rtMean(); q.hc=false; const water=rtMean(); q.hc=true; o.log={ rtHc:withHc.rt, rtWater:water.rt, n:withHc.n, rhoHc:withHc.rho, rhoWater:water.rho, gas:q.gas };
    B.estimate = { horizons: B.horizons }; selectedBlock=B.id; renderGeoPanel(B); o.fiche2={ txt:document.getElementById('geoContent').innerText, fluid:q.gas?/gaz/.test(systemsHtml(B)):/huile/.test(systemsHtml(B)) };
    // side-track : la venue ajoutée au puits (dernière composante) ; un fluide différent est ramené à la valeur du puits
    const tryST=(bb, qq, gasSys, gasWell)=>{ bb.well=mkWell(bb,gasWell); G.wells=[bb.well]; qq.gas=gasSys; qq.hc=true; bb.well.sysDone=[]; bb.well.sidetrackDone=false; G.drilling=[]; const n0=bb.well.comps.length; launchSidetrack(bb.id, qq.ri); const launched=G.drilling.some(d=>d.sidetrack && d.sysRi===qq.ri); for(let i=0;i<40&&G.drilling.length;i++) monthTick(); const comps=bb.well.comps; return { launched, ok: comps.length>n0, q0: comps.length>n0 ? comps[comps.length-1].q0 : 0, done:(bb.well.sysDone||[]).includes(qq.ri) }; };
    const gasOrig=q.gas; let cand=null, base=null;
    for(const sd of ['31','32','33','34','35','36','37','38','39','40']){ await start('north_sea',sd,14,false); for(const bb of blocks.filter(x=>!x.inSalt && x.systems && x.systems.some(z=>z.hc && z.lower)).slice(0,6)){ const qq=bb.systems.find(z=>z.hc && z.lower); const t0=tryST(bb,qq,false,false); if(t0.ok){ cand={bb,qq}; base=t0; break; } } if(cand) break; }
    o.st={ same: base || { launched:false, ok:false, q0:0, done:false } };
    if(cand){ const {bb,qq}=cand; const g_o=tryST(bb,qq,true,false), o_g=tryST(bb,qq,false,true), g_g=tryST(bb,qq,true,true); o.st.conv={ gasInOil:g_o.q0/base.q0, oilInGas:o_g.q0/base.q0, gasInGas:g_g.q0/base.q0 }; }
    q.gas=gasOrig; q.hc=true; const B0=B; 
    // refus : système sans hydrocarbures ou déjà complété
    await start('north_sea',B0.id>=0?'31':'31',14,false); B=blocks.find(x=>!x.inSalt && x.systems && x.systems.some(z=>z.hc && z.lower)); const q2=B.systems.find(z=>z.hc && z.lower); B.well=mkWell(B,false); G.wells=[B.well]; q2.hc=false; G.drilling=[]; launchSidetrack(B.id,q2.ri); o.st.refusEau = G.drilling.length===0; q2.hc=true; B.well.sysDone=[q2.ri]; G.drilling=[]; launchSidetrack(B.id,q2.ri); o.st.refusFait = G.drilling.length===0;
    // 6. sauvegarde : aller-retour des blocs
    const pk=JSON.parse(JSON.stringify(packBlocks())); const back=unpackBlocks({ hzRefs:pk.refs, blocks:pk.blocks }); const keep=q=>({ ri:q.ri, top:q.top, thick:q.thick, porosity:q.porosity, prob:q.prob, quality:q.quality, gas:q.gas, matClass:q.matClass, lower:q.lower, hc:q.hc, so:q.so, hcFrac:q.hcFrac, name:q.name }); o.save = JSON.stringify(back.find(b=>b.id===B.id).systems.map(keep))===JSON.stringify(B.systems.map(keep));   // la sauvegarde garde ce que le jeu relit (le détail de la charge, du piège et de la couverture se recalcule à la génération et n'est pas relu)
    // 7. coupe : profondeur maximale
    o.depth8000 = /Math\.min\(8000/.test(renderSection.toString());
    return o; });
  console.log(JSON.stringify({ rate:r.rate, fluid:r.fluid, log:r.log, st:r.st }));
  for(const bs of Object.keys(PRIM)) ok(r.prim[bs]===PRIM[bs], 'système principal inchangé : '+bs+' (probabilité, qualité, piège, profondeur, charge, réservoir, couverture)');
  ok(r.rate.north_sea>=0.5 && r.rate.gulf_coast>=0.5 && r.rate.paris<=0.65 && r.rate.hydrogen===0 && r.rate.helium===0, 'système inférieur : '+Math.round(r.rate.north_sea*100)+' % des cartes en mer du Nord, '+Math.round(r.rate.gulf_coast*100)+' % en Gulf Coast, '+Math.round(r.rate.paris*100)+' % à Paris, jamais en hydrogène ni hélium');
  ok(r.ord.n>100 && r.ord.bad===0 && r.ord.chron===0, 'système inférieur : couverture, réservoir et roche-mère consécutifs juste avant le socle, plus anciens que ce qui est au-dessus ('+r.ord.n+' blocs, '+r.ord.bad+' erreurs d\'ordre, '+r.ord.chron+' inversions d\'âge)');
  ok(r.inv.n>2000 && r.inv.bad===0, 'systèmes : probabilité entre 0,01 et 0,95, fluide cohérent avec la maturité, jamais le réservoir principal ('+r.inv.n+' systèmes)');
  ok(r.fluid.north_sea.ng>50 && r.fluid.gulf_coast.ng>50 && r.fluid.north_sea.gas>r.fluid.north_sea.oil && r.fluid.gulf_coast.gas>r.fluid.gulf_coast.oil, 'le gaz est plus profond que l\'huile : mer du Nord '+Math.round(r.fluid.north_sea.oil)+' m (huile) contre '+Math.round(r.fluid.north_sea.gas)+' m (gaz), Gulf Coast '+Math.round(r.fluid.gulf_coast.oil)+' m contre '+Math.round(r.fluid.gulf_coast.gas)+' m');
  ok(r.det, 'systèmes déterministes pour une graine');
  ok(r.found, 'bloc à système inférieur chargé trouvé');
  ok(r.fiche0 && r.fiche1.unknown && r.fiche1.hasTop, 'fiche : rien avant la sismique, puis réservoirs possibles à contenu inconnu');
  ok(r.log.n>5 && r.log.rtHc > 2.5*r.log.rtWater, 'log : résistivité du réservoir inférieur chargé '+r.log.rtHc.toFixed(1)+' Ω·m contre '+r.log.rtWater.toFixed(1)+' Ω·m à l\'eau');
  ok(r.log.rhoHc < r.log.rhoWater, 'log : densité plus basse dans le réservoir chargé ('+r.log.rhoHc.toFixed(2)+' contre '+r.log.rhoWater.toFixed(2)+' g/cc)');
  ok(/Systèmes superposés/i.test(r.fiche2.txt) && r.fiche2.fluid, 'fiche après forage : tableau des systèmes superposés avec le fluide lu au log');
  ok(r.st.same.launched && r.st.same.done && r.st.same.ok && r.st.same.q0>0, 'side-track sur le système confirmé : lancé, terminé, venue ajoutée au puits (+'+Math.round(r.st.same.q0)+' par mois)');
  ok(r.st.conv && Math.abs(r.st.conv.gasInOil-0.18)<0.005 && Math.abs(r.st.conv.oilInGas-1/0.18)<0.05 && Math.abs(r.st.conv.gasInGas-1)<0.005, 'conversion de fluide : gaz sous un puits à huile ×'+(r.st.conv?r.st.conv.gasInOil.toFixed(2):'?')+' (0,18), huile sous un puits à gaz ×'+(r.st.conv?r.st.conv.oilInGas.toFixed(2):'?')+' (5,56), même fluide ×'+(r.st.conv?r.st.conv.gasInGas.toFixed(2):'?'));
  ok(r.st.refusEau && r.st.refusFait, 'side-track refusé sur un système à l\'eau ou déjà complété');
  ok(r.save, 'les systèmes passent par la sauvegarde');
  ok(r.depth8000, 'la coupe descend jusqu\'à 8 000 m');
  // anglais
  const pe=await run('en');
  const t=await pe.evaluate(async()=>{ let B=null; for(const sd of ['31','32','33','34','35','36','37','38']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.gridSize=14; menuConfig.offshore=false; labOptLaunch(); await new Promise(r=>setTimeout(r,100)); setSpeed(0); G.budget=1e9; B=blocks.find(b=>!b.inSalt && b.systems && b.systems.some(q=>q.hc && q.lower)); if(B) break; } if(!B) return null; const w={blockId:B.id,cost:5e6,offshore:false,production:8000,comps:[{q0:8000,t0:-30}],monthsActive:30,cum:200000,status:'producing',isGas:false,eorActive:false,eorMonthsLeft:0,wp:waterParams(B,false),fp:{kind:'oil',api:31,sulfur:0.5,gor:800},rd:{mech:'solgas',pi:200}}; G.wells=[w]; B.well=w; B.estimate={ horizons:B.horizons }; selectedBlock=B.id; renderGeoPanel(B); renderStudiesPanel(B); return document.getElementById('geoContent').innerText + '\n' + document.getElementById('studiesContent').innerText; });
  ok(t===null || (/Stacked systems/i.test(t) && /Confirmed stacked systems/i.test(t) && !/(Systèmes|superposés|Réservoir|Épaisseur|Contenu|confirmés|Le log)/i.test(t.slice(t.search(/Stacked systems/i)))), 'anglais : tableau et side-track sans reste de français');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
