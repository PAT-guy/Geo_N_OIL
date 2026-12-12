// Lame mince (V5.180) : la carotte dit à quelle profondeur et dans quel horizon elle est prélevée ; le réservoir carotté est la cible désignée, le système profond trouvé, ou le réservoir principal ; un puits n'atteint que les réservoirs au-dessus de sa profondeur finale ; la lame suit cet horizon.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={};
    menuConfig.mode='expert'; menuConfig.gridSize=14; menuConfig.basinType='passive'; document.getElementById('geoSeed').value='5'; menuConfig.seed='5'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
    const B = blocks.find(b=>!b.isOffshore && Array.isArray(b.systems) && b.systems.some(q=>q.thick>=3)); const prim = B.horizons.findIndex(h=>h.role==='reservoir'), q = B.systems.find(q=>q.thick>=3), rng = ()=>0.5;
    o.hasTwo = !!B && q && q.ri!==prim;
    B.well = {cost:1e6, method:'vertical'}; B.td = wellTdDefault(B); G.labPick = null; B.deepFound = null;
    const c1 = STUDIES.core.do(B, rng); o.c1 = { ri:c1.ri, prim, depth:c1.depth, top:c1.top, thick:c1.thick, name:c1.horizon, sys:c1.sys };
    // puits pas assez profond : le réservoir profond n'est pas atteint même s'il est visé
    G.labPick = q.ri; const c2 = STUDIES.core.do(B, rng); o.c2 = { ri:c2.ri, sys:c2.sys };
    // puits approfondi : le réservoir visé est carotté
    B.td = q.top + q.thick + 30; const c3 = STUDIES.core.do(B, rng); o.c3 = { ri:c3.ri, sys:c3.sys, depth:c3.depth, top:c3.top, thick:c3.thick, qri:q.ri, qtop:q.top, qthick:q.thick };
    // système profond trouvé sans cible désignée
    G.labPick = null; B.deepFound = q.ri; const c4 = STUDIES.core.do(B, rng); o.c4 = { ri:c4.ri };
    // affichage
    B.estimate = B.estimate || {}; B.estimate.core = c3; selectedBlock = B.id; renderGeoPanel(B); o.panel = document.getElementById('geoPanel') ? document.getElementById('geoPanel').textContent : document.body.textContent;
    const P = lmParams(B); o.lmCarb = P.carb; o.lmName = FRN(B.horizons[q.ri].name)+' '+FRN(B.horizons[q.ri].lith);
    G.labPick = null; B.deepFound = null; return o; });
  ok(r.hasTwo,'bloc à deux réservoirs trouvé');
  ok(r.c1.ri===r.c1.prim && r.c1.depth>=r.c1.top && r.c1.depth<=r.c1.top+r.c1.thick && r.c1.name,'par défaut : réservoir principal, profondeur dans l\'horizon, nom donné');
  ok(r.c2.ri===r.c1.prim && !r.c2.sys,'cible profonde non atteinte : on carotte le réservoir principal');
  ok(r.c3.ri===r.c3.qri && r.c3.sys && r.c3.depth>=r.c3.qtop-1 && r.c3.depth<=r.c3.qtop+r.c3.qthick+1,'puits approfondi et cible désignée : on carotte le réservoir profond, à sa profondeur');
  ok(r.c4.ri===r.c3.qri,'système profond découvert : carotté même sans cible désignée');
  ok(/Prélevée à/.test(r.panel) && /\d+ m/.test(r.panel),'la fiche du bloc affiche la profondeur de prélèvement');
  ok(typeof r.lmCarb==='boolean','la lame se construit sur le réservoir carotté');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
