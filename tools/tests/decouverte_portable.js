// V5.208 (maquette L1.11) : la Découverte tient dans 1280 x 800 sans défilement de page ni débordement horizontal, à chaque étape suivie par le halo.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1280, height:800 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='103'; menuConfig.mode='decouverte'; menuConfig.seed='103'; menuConfig.basinType='paris'; menuConfig.gridSize=8; menuConfig.offshore=false; menuConfig.financeMode=false; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); });
  const worst = { h:0, w:0 }; let steps = 0;
  for(let i=0;i<14;i++){ await pg.waitForTimeout(600);
    const m = await pg.evaluate(()=>({ h:document.documentElement.scrollHeight-innerHeight, w:document.documentElement.scrollWidth-innerWidth, has:!!document.querySelector('.coach-hl'), w2:G.wells.length+G.drilling.length }));
    worst.h = Math.max(worst.h, m.h); worst.w = Math.max(worst.w, m.w); if(m.w2>0) break;
    if(m.has){ steps++; await pg.evaluate(()=>document.querySelector('.coach-hl').click()); } else await pg.evaluate(()=>{ for(let k=0;k<3;k++) monthTick(); }); }
  ok(steps>=6, 'plusieurs étapes parcourues ('+steps+')'); ok(worst.h<=2, 'aucun défilement vertical de la page (excès max '+worst.h+' px)'); ok(worst.w<=2, 'aucun débordement horizontal (excès max '+worst.w+' px)');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
