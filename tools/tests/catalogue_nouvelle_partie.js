// V5.148 : le catalogue de données des voisins ne survit pas d'une partie à l'autre (zones et achats recalculés pour la nouvelle carte).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const gen = async (bt, sd)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='sandbox'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(450); setSpeed(0); };
    await gen('paris','3'); const c1 = dataCatalog(), z1 = c1.zones[0]; dataBuy(z1.id, 'ctx'); const boughtBefore = !!z1.bought.ctx, mat1 = c1.mat;
    await gen('rift','9'); const c2 = dataCatalog(); return { boughtBefore, mat1, mat2:c2.mat, same:c1===c2, boughtAfter: c2.zones.some(z=>z.bought.ctx), nCtx: blocks.filter(b=>b.studies.some(s=>s.type==='geocontext')).length }; });
  console.log(JSON.stringify(R));
  ok(R.boughtBefore, 'achat effectué dans la première partie');
  ok(!R.same && R.mat1 !== R.mat2, 'catalogue recalculé pour la nouvelle carte (maturité '+R.mat1+' puis '+R.mat2+')');
  ok(!R.boughtAfter && R.nCtx === 0, 'aucun achat hérité de la partie précédente');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
