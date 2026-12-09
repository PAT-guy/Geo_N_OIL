// Choix du réservoir carotté (V5.181) : la carte « Analyse de carotte » propose les réservoirs traversés par le puits ; on peut carotter chacun une fois ; la carotte affichée est la plus récente ; un réservoir déjà carotté ne se recarotte pas ; sans second réservoir atteint, pas de sélecteur.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={};
    menuConfig.mode='expert'; menuConfig.gridSize=14; menuConfig.basinType='passive'; document.getElementById('geoSeed').value='5'; menuConfig.seed='5'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0); G.mode='sandbox';
    const B = blocks.find(b=>!b.isOffshore && Array.isArray(b.systems) && b.systems.some(q=>q.thick>=3)), q = B.systems.find(q=>q.thick>=3), prim = B.horizons.findIndex(h=>h.role==='reservoir');
    B.well = {cost:1e6, method:'vertical'}; B.studyLevel = 1; B.td = wellTdDefault(B); G.labPick = null; B.deepFound = null; B.coreRi = undefined;
    selectedBlock = B.id; renderStudiesPanel(B); const html1 = document.getElementById('studiesContent').innerHTML; o.sel1 = /Réservoir à carotter/.test(html1); o.ch1 = coreChoices(B).length;
    performStudy(B.id,'core'); o.n1 = B.studies.filter(s=>s.type==='core').length; o.ri1 = B.estimate.core.ri;
    performStudy(B.id,'core'); o.nDup = B.studies.filter(s=>s.type==='core').length;   // même réservoir : refusé
    B.td = q.top + q.thick + 30; renderStudiesPanel(B); const html2 = document.getElementById('studiesContent').innerHTML; o.sel2 = /Réservoir à carotter/.test(html2); o.ch2 = coreChoices(B).length;
    coreSelect(B.id, q.ri); o.sel = coreRi(B); performStudy(B.id,'core'); o.n2 = B.studies.filter(s=>s.type==='core').length; o.ri2 = B.estimate.core.ri; o.sys2 = B.estimate.core.sys; o.q = q.ri; o.prim = prim;
    performStudy(B.id,'core'); o.nDup2 = B.studies.filter(s=>s.type==='core').length;
    return o; });
  ok(!r.sel1 && r.ch1===1,'un seul réservoir atteint : pas de sélecteur');
  ok(r.n1===1 && r.ri1===r.prim,'première carotte : réservoir principal');
  ok(r.nDup===1,'même réservoir : pas de deuxième carotte');
  ok(r.sel2 && r.ch2>=2,'puits approfondi : le sélecteur apparaît');
  ok(r.sel===r.q && r.n2===2 && r.ri2===r.q && r.sys2,'deuxième carotte dans le réservoir choisi (système profond)');
  ok(r.nDup2===2,'réservoir profond déjà carotté : refusé');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
