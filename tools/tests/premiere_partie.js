// V5.158 : première partie de l'appareil : les onglets Coupe et Gisements n'apparaissent qu'au moment où ils servent ; les parties suivantes montrent tout.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1300, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {}; const vis = n => document.querySelector(`.rtab[data-tab="${n}"]`).style.display !== 'none';
    try{ localStorage.removeItem('geoexplorer_played'); }catch(e){}
    document.getElementById('geoSeed').value='4'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='4'; menuConfig.gridSize=12; labOptLaunch(); await wait(300); setSpeed(0);
    o.first = G.firstRun; o.v0 = [vis('geo'),vis('studies'),vis('log'),vis('section'),vis('gisements')];
    performStudy(null,'gravity'); updateHud(); o.v1 = [vis('section'),vis('gisements')];
    G.budget = 5e7; const b = blocks.find(x=>!x.isOffshore); b.studyLevel = 2; drillBlock(b.id,'vertical','standard',null,null); updateHud(); o.v2 = [vis('section'),vis('gisements')];
    o.logs = G.log ? G.log.length : null;
    // deuxième partie : tout est visible
    labOptLaunch(); await wait(300); setSpeed(0); o.second = G.firstRun; o.v3 = [vis('section'),vis('gisements')]; return o; });
  console.log(JSON.stringify(R));
  ok(R.first===true, 'première partie reconnue'); ok(R.v0[0] && R.v0[1] && R.v0[2], 'Bloc, Études et Journal toujours visibles');
  ok(R.v0[3]===false && R.v0[4]===false, 'Coupe et Gisements masqués au départ'); ok(R.v1[0]===true && R.v1[1]===false, 'Coupe après la première étude, Gisements toujours masqué');
  ok(R.v2[0] && R.v2[1], 'Gisements au premier forage'); ok(R.second===false && R.v3[0] && R.v3[1], 'deuxième partie : tous les onglets');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
