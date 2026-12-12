// V5.198 : en Découverte, le guide ne fait plus le geste. Un joueur qui ne suit QUE la surbrillance (clic réel sur l'élément en surbrillance, jamais sur le bouton du guide) doit arriver au premier forage,
// et chaque étape doit afficher une légende qui dit à quoi sert le bouton.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  for(const [label,vp] of [['ordinateur',{width:1300,height:900}],['téléphone',{width:390,height:800}]]){
    const pg=await br.newPage({viewport:vp}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
    await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='103'; menuConfig.mode='decouverte'; menuConfig.seed='103'; menuConfig.basinType='paris'; menuConfig.gridSize=8; menuConfig.offshore=false; menuConfig.financeMode=false; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); });
    const seen=[]; let drilled=false;
    for(let i=0;i<60 && !drilled;i++){
      await pg.waitForTimeout(650);
      const st=await pg.evaluate(()=>{ const hl=document.querySelector('.coach-hl'); const cap=document.getElementById('guideCoach')?.textContent||''; return { cap, has:!!hl, tag:hl?hl.tagName+(hl.id?'#'+hl.id:'')+'.'+(hl.className||'').toString().slice(0,40):'', wells:G.wells.length+G.drilling.length, dry:blocks.some(b=>b.dryHole), step:(document.querySelector('.guide-steps li.cur')||{}).textContent||'' }; });
      if(st.wells>0 || st.dry){ drilled=true; break; }
      if(!st.has){ await pg.evaluate(()=>{ for(let k=0;k<3;k++) monthTick(); }); continue; }
      seen.push(st);
      await pg.evaluate(()=>{ const hl=document.querySelector('.coach-hl'); hl.click(); });
      await pg.waitForTimeout(250);
      // fenêtres de confirmation : on valide comme un joueur
      await pg.evaluate(()=>{ const y=document.getElementById('confirmYes'); if(document.getElementById('confirmModal')?.classList.contains('open') && y) y.click(); document.querySelectorAll('.modal.open .primary, .dr-go').forEach(()=>{}); });
    }
    ok(drilled, `${label} : en ne suivant que la surbrillance, le joueur arrive au premier forage (${seen.length} étapes)`);
    ok(seen.every(x=>x.cap.length>20), `${label} : chaque étape affiche une légende explicative`);
    ok(errs.length===0, `${label} : aucune erreur JS `+errs.join('|'));
    console.log(label, JSON.stringify(seen.map(x=>x.tag+' | '+x.cap.slice(0,70))));
    await pg.close();
  }
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
