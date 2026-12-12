// V5.205 : bilan de fin de la Découverte (maquettes L1.9 et L1.10) : chronique réelle, trois idées, résumé copiable sans donnée personnelle, comparatif Junior, aucune étiquette de guidage restante.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1300, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='103'; menuConfig.mode='decouverte'; menuConfig.seed='103'; menuConfig.basinType='paris'; menuConfig.gridSize=8; menuConfig.offshore=false; menuConfig.financeMode=false; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); });
  let drilled = false;
  for(let i=0;i<60 && !drilled;i++){ await pg.waitForTimeout(650);
    const st = await pg.evaluate(()=>({ has:!!document.querySelector('.coach-hl'), w:G.wells.length+G.drilling.length, dry:blocks.some(b=>b.dryHole) }));
    if(st.w>0 || st.dry){ drilled = true; break; }
    if(!st.has){ await pg.evaluate(()=>{ for(let k=0;k<3;k++) monthTick(); }); continue; }
    await pg.evaluate(()=>{ document.querySelector('.coach-hl').click(); }); }
  await pg.evaluate(()=>{ for(let k=0;k<8;k++) monthTick(); });
  await pg.evaluate(()=>showEnd('win')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(()=>({ rows:document.querySelectorAll('.dr-row').length, grav:[...document.querySelectorAll('.dr-t')].filter(e=>/Gravim/.test(e.textContent)).length, cards:document.querySelectorAll('.dr-card').length, sum:document.getElementById('drSum')?.textContent||'', jr:!!document.querySelector('.dr-jr table'), tag:getComputedStyle(document.getElementById('coachTag')||document.body).display, halo:document.querySelectorAll('.gx-halo').length, estStored:blocks.some(b=>(b.dryHoleInfo&&typeof b.dryHoleInfo.estProb==='number')||(b.well&&typeof b.well.estProb==='number')), rowsHaveCost:[...document.querySelectorAll('.dr-c')].every(e=>/k\$$/.test(e.textContent)) }));
  ok(r.rows>=2 && r.rows<=20, 'chronique : une ligne par étape réelle ('+r.rows+')'); ok(r.grav===1, 'la gravimétrie n\'apparaît qu\'une fois ('+r.grav+')');
  ok(r.estStored, 'l\'estimation d\'avant forage est mémorisée sur le puits');
  ok(r.cards===3, 'trois idées à retenir'); ok(r.rowsHaveCost, 'chaque ligne porte un coût en k$');
  ok(/Découverte/.test(r.sum) && /Budget final/.test(r.sum) && !/@|http/.test(r.sum), 'résumé copiable, sans adresse ni lien'); ok(r.jr, 'comparatif Découverte, Junior, Senior, Expert présent');
  ok(r.tag==='none' && r.halo===0, 'plus d\'étiquette « Commencez ici » ni de halo sur l\'écran de fin');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
