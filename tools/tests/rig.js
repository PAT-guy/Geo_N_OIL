// V5.189 : RIG (pad à terre, plateforme en mer) : pose après un puits productif, délai, satellites horizontaux, remise, charge fixe partagée, portée, modes, passif d'abandon, sauvegarde.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1280,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const start=async(mode,basin,off)=>{ document.getElementById('geoSeed').value='5'; menuConfig.mode=mode; menuConfig.basinType=basin; menuConfig.gridSize=14; menuConfig.offshore=off; menuConfig.financeMode=false; labOptLaunch(); await wait(800); setSpeed(0); G.budget=1e9; checkEndConditions=function(){}; };
    const fresh = (dist,off)=>blocks.filter(b=>!b.inSalt && !b.well && !b.dryHole && b.isOffshore===off && b.x>=2 && b.y>=2 && b.x<G.gridSize-2 && b.y<G.gridSize-2).filter(b=>{ const nb=blocks.filter(q=>q.id!==b.id && Math.max(Math.abs(q.x-b.x),Math.abs(q.y-b.y))<=dist && !q.inSalt && q.isOffshore===off && !q.well); return nb.length>=3; });
    const prod=async(b)=>{ b.studyLevel=3; b.trueProbability=1; drillBlock(b.id,'vertical','standard',null); for(let i=0;i<40 && !b.well;i++){ monthTick(); } return !!b.well; };
    for(const off of [false,true]){
      await start('expert', off?'north_sea':'paris', true);
      const tag = off?'mer':'terre'; const cands = fresh(2, off); let b=null; for(const c of cands){ if(await prod(c)){ b=c; break; } }
      if(!b){ o[tag+'_noWell']=true; continue; }
      o[tag+'_canBuild']=rigCanBuild(b); o[tag+'_cardBtn']=rigCardHtml(b).includes('rigBuild');
      const nb1 = blocks.filter(q=>!q.well && !q.dryHole && !q.inSalt && q.isOffshore===off && Math.max(Math.abs(q.x-b.x),Math.abs(q.y-b.y))===1)[0];
      const nb2 = blocks.filter(q=>!q.well && !q.dryHole && !q.inSalt && q.isOffshore===off && Math.max(Math.abs(q.x-b.x),Math.abs(q.y-b.y))===2)[0];
      const b0=G.budget; rigBuild(b.id); o[tag+'_capex']=b0-G.budget; const rg=rigOf(b); o[tag+'_ready']=rg.ready-G.month; o[tag+'_wellRig']=b.well.rigId===rg.id;
      o[tag+'_satBefore']=!!rigSat(nb1,'horizontal');   // pas prêt
      { const nT=rg.ready-G.month; for(let i=0;i<nT;i++) monthTick(); }
      const sat1=rigSat(nb1,'horizontal'); o[tag+'_sat1']=sat1 ? { d:sat1.d, cm:sat1.cm, pm:sat1.pm } : null;
      o[tag+'_satVertical']=!!rigSat(nb1,'vertical');
      const sat2=rigSat(nb2,'horizontal'); o[tag+'_sat2']=sat2 ? { d:sat2.d, cm:sat2.cm, pm:sat2.pm } : null;
      // coût réel d'un satellite comparé à un horizontal sans RIG
      nb1.studyLevel=3; const depth=drillDepthEstimate(nb1), eq=EQUIPMENT.standard; const plain = depth*eq.costM*METHODS.horizontal.costMult*siteCost(nb1);
      const bb=G.budget; drillBlock(nb1.id,'horizontal','standard',null); o[tag+'_satCost']=bb-G.budget; o[tag+'_plainCost']=plain; const dr=G.drilling.find(x=>x.blockId===nb1.id); o[tag+'_satRigWait']=dr ? dr.rigWait : -1; o[tag+'_drRig']=!!(dr && dr.rig);
      nb1.trueProbability=1; for(let i=0;i<40 && !nb1.well;i++) monthTick();
      o[tag+'_satWell']=!!nb1.well && nb1.well.rigId===rg.id;
      const e=wellEconomicsRaw(nb1.well); o[tag+'_satFixed']=e.opex>=0 ? (nb1.well.offshore ? e.opex : null) : null; o[tag+'_fixedOp']=wellEconomicsRaw(nb1.well).fixedOp;
      const dw=wellEconomicsRaw(b.well).fixedOp; o[tag+'_discFixed']=dw;
      o[tag+'_liab']=rigAbandon(); o[tag+'_interf']=rigInterf(nb2 || nb1);
      o[tag+'_payload']= Array.isArray(buildPayload().G.pads) && buildPayload().G.pads.length===1;
      o[tag+'_marker']=!!b.el.querySelector('.slot-bl .rig');
      o[tag+'_oneRigPerBlock']=!rigCanBuild(b);
    }
    // portée longue : Junior limité à 1 bloc
    await start('junior','north_sea',true); { const cands=fresh(2,true); let b=null; for(const c of cands){ if(await prod(c)){ b=c; break; } } if(b){ rigBuild(b.id); const rg=rigOf(b); { const nT=rg.ready-G.month; for(let i=0;i<nT;i++) monthTick(); } const q=blocks.find(x=>!x.well&&!x.dryHole&&!x.inSalt&&x.isOffshore&&Math.max(Math.abs(x.x-b.x),Math.abs(x.y-b.y))===2); o.junior_reach=rigReach(); o.junior_sat2=q ? !!rigSat(q,'horizontal') : null; } }
    // Découverte et Hydrogène : pas de RIG
    await start('decouverte','paris',false); o.dec_ok=rigModeOk();
    await start('h2he','hydrogen',false); o.h2_ok=rigModeOk();
    return o; });
  console.log(JSON.stringify(R));
  for(const t of ['terre','mer']){
    ok(!R[t+'_noWell'],t+' : un puits productif a pu être foré pour le test');
    ok(R[t+'_canBuild'] && R[t+'_cardBtn'],t+' : le RIG peut être posé sur un puits productif (bouton affiché)');
    ok(R[t+'_wellRig'],t+' : le puits de la découverte est rattaché au RIG');
    ok(R[t+'_capex']>0 && Math.abs(R[t+'_capex']-(t==='mer'?25e6:1.5e6))<1,t+' : investissement '+R[t+'_capex']);
    ok(R[t+'_ready']===(t==='mer'?6:3),t+' : délai de construction '+R[t+'_ready']+' mois');
    ok(R[t+'_satBefore']===false,t+' : pas de satellite avant la fin de la construction');
    ok(R[t+'_sat1'] && R[t+'_sat1'].d===1,t+' : satellite à 1 bloc reconnu');
    ok(R[t+'_satVertical']===false,t+' : un forage vertical n\'est jamais un satellite');
    ok(R[t+'_sat2'] && R[t+'_sat2'].d===2 && R[t+'_sat2'].pm>R[t+'_sat1'].pm && R[t+'_sat2'].cm>R[t+'_sat1'].cm,t+' : en Senior, portée longue à 2 blocs : plus de production et plus de coût');
    ok(R[t+'_satCost']<R[t+'_plainCost'] && true,t+' : coût satellite '+Math.round(R[t+'_satCost'])+' contre horizontal sans RIG '+Math.round(R[t+'_plainCost']));
    ok(R[t+'_satCost']<R[t+'_plainCost'],t+' : le satellite coûte moins cher qu\'un horizontal sans RIG');
    ok(R[t+'_satRigWait']===0 && R[t+'_drRig'],t+' : pas d\'attente d\'appareil pour un satellite');
    ok(R[t+'_satWell'],t+' : le satellite foré est rattaché au RIG');
    ok(R[t+'_payload'],t+' : le RIG est dans la sauvegarde');
    ok(R[t+'_marker'],t+' : marqueur du RIG sur la carte');
    ok(R[t+'_oneRigPerBlock'],t+' : un seul RIG par bloc');
    ok(R[t+'_liab']>0,t+' : démantèlement compté dans le passif ('+R[t+'_liab']+')');
    ok(R[t+'_interf']<=1,t+' : interférence bornée ('+R[t+'_interf']+')');
  }
  ok(R.mer_fixedOp===20000 && R.mer_discFixed===20000,'en mer : charge fixe par puits rattaché 20 000 $ au lieu de 80 000 $ ('+R.mer_fixedOp+', '+R.mer_discFixed+')');
  ok(R.terre_fixedOp===8000,'à terre : charge fixe inchangée ('+R.terre_fixedOp+')');
  ok(R.junior_reach===1 && R.junior_sat2===false,'Junior : portée limitée à 1 bloc');
  ok(R.dec_ok===false && R.h2_ok===false,'pas de RIG en Découverte ni en Hydrogène et hélium');
  ok(errs.length===0,'aucune erreur JS '+errs.slice(0,2));
  console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); await br.close(); process.exit(ko?1:0); })();
