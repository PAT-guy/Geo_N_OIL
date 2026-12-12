// V5.211 (maquette L2.1) : la légende de la carte ne montre que ce que la carte montre (relief après la gravimétrie, probabilité après une estimation, puits, RIG, sondages, coupe).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1440, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='103'; menuConfig.mode='expert'; menuConfig.seed='103'; menuConfig.basinType='paris'; menuConfig.gridSize=12; menuConfig.offshore=false; menuConfig.financeMode=false; labOptLaunch(); await new Promise(r=>setTimeout(r,800)); });
  const vis = k => pg.evaluate(k=>{ const e = document.querySelector('#mapLegend [data-lg="'+k+'"]'); return !!e && getComputedStyle(e).display!=='none'; }, k);
  const keys = ['relief','prob','sond','ab','dry','well'];
  const a = {}; for(const k of keys) a[k] = await vis(k);
  ok(keys.every(k=>!a[k]), 'au départ : aucune ligne spécifique ('+JSON.stringify(a)+')');
  await pg.evaluate(()=>{ blocks[40].estimate = { structPos:0.2 }; blocks[41].estimate = { prob:0.4, depth:1500 }; blocks[40].studies.push({ type:'seismic2d', cost:0, result:{}, month:0 }); G.sectionA = 41; blocks[64].dryHole = true; blocks[64].dryHoleInfo = { cost:1, month:0 }; rerenderAllBlocks(); });
  const b = {}; for(const k of keys) b[k] = await vis(k);
  ok(b.relief && b.prob && b.sond && b.ab && b.dry && !b.well, 'après estimations, sondage, coupe et puits sec : lignes correspondantes seulement ('+JSON.stringify(b)+')');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
