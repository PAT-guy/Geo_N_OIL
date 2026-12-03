// V5.82 : menu des mini-jeux par thèmes (4 groupes, états, progression, suggestion) et atelier diagraphies lisible (question en tête, tableau de repères, points du parcours).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  for(const [w,h] of [[1280,800],[390,844],[320,640]]){
    const ctx=await br.newContext({viewport:{width:w,height:h}}); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1')}catch(e){}});
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(300);
    await pg.locator('#quickMiniBtn').click(); await pg.waitForTimeout(300);
    const r = await pg.evaluate(()=>{ const g=[...document.querySelectorAll('#quickTrain .mg-grp')]; return { groupes:g.length, cartes:document.querySelectorAll('#quickTrain .mg-grid button').length, prog:!!document.getElementById('mgProg') && document.getElementById('mgProg').textContent.length>0, scrollX: document.documentElement.scrollWidth>innerWidth, etats:[...new Set([...document.querySelectorAll('#quickTrain .mg-grid button')].map(e=>e.dataset.state))] }; });
    ok(r.groupes===4 && r.cartes>=14, w+' : 4 thèmes et au moins 14 jeux ('+r.groupes+'/'+r.cartes+')'); ok(r.prog && !r.scrollX, w+' : progression affichée, pas de débordement');
    // un score enregistré fait passer la carte à l'état réussi et met à jour la progression
    await pg.evaluate(()=>{ try{ localStorage.setItem('geoexplorer_quiz_best_lithofacies',JSON.stringify({s:8,n:8})); }catch(e){} });
    await pg.evaluate(()=>quickRefresh()); await pg.waitForTimeout(100);
    const st = await pg.evaluate(()=>{ const e=document.querySelector('#quickTrain button[data-quiz="lithofacies"]'); return e && e.dataset.state; });
    ok(st==='perfect'||st==='done', w+' : jeu terminé reconnu ('+st+')');
    await ctx.close(); }
  ok(errs.length===0,'aucune erreur JS '+JSON.stringify(errs)); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
