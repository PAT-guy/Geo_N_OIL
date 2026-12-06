// V5.137 : l'huile est invisible en lumière naturelle et en polars croisés : la lame le dit et marque les modes où on la voit.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='2'; menuConfig.mode='sandbox'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0);
    const b = blocks[1]; b.well = { status:'producing' }; performStudy(b.id,'core'); lmOpen(b.id); await wait(1500);
    o.oil = LM.P.hc>0 && !LM.P.gas; o.ppl = document.getElementById('lmText').textContent; o.btns = [...document.querySelectorAll('#lmModes button')].map(x=>x.textContent);
    lmMode('fluid'); await wait(300); o.fluid = document.getElementById('lmText').textContent; return o; });
  ok(R.oil, 'bloc à huile avec carotte');
  ok(/invisible ici/.test(R.ppl) && /Fluides en place/.test(R.ppl), 'lumière naturelle : indice vers les modes qui montrent l\'huile');
  ok(R.btns.filter(t=>/🛢/.test(t)).length === 2, 'deux boutons marqués (Fluides, UV) : '+R.btns.join(' | '));
  ok(!/invisible ici/.test(R.fluid), 'pas d\'indice dans le mode qui la montre');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
