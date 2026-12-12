// Menu Infos : une fenêtre à onglets (glossaire, lithologies, diagraphies, fiche), depuis l'accueil et la pause, sur ordinateur et téléphone.
const { chromium, devices } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  for(const [nom,opts] of [['ordinateur',{viewport:{width:1280,height:800}}],['téléphone',{...devices['iPhone 13']}]]){
    const ctx=await br.newContext(opts); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1')}catch(e){}});
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
    await pg.evaluate(()=>document.getElementById('openInfosHomeBtn').click());
    const T=await pg.evaluate(async()=>{ const hub=document.getElementById('infoHub'); const r={open:hub.classList.contains('open'), tabs:[...document.querySelectorAll('#ihTabs button')].map(b=>b.textContent)};
      r.gloss=document.querySelectorAll('#ihBody .glossary-term').length;
      document.querySelector('#ihTabs [data-t=logs]').click(); r.logs=/Résistivité/.test(hub.textContent)&&/RHOB/.test(hub.textContent)&&/PEF/.test(hub.textContent)&&/0,2 à 2000/.test(hub.textContent);
      document.querySelector('#ihTabs [data-t=litho]').click(); document.getElementById('ihLithoBtn').click(); r.litho=document.getElementById('lithoLib').classList.contains('open'); document.getElementById('llClose').click();
      document.querySelector('#ihTabs [data-t=sheet]').click(); r.frame=!!document.querySelector('#ihBody iframe');
      r.over=document.documentElement.scrollWidth>innerWidth+1; r.emdash=/—/.test(hub.textContent);
      closeInfoHub(); r.closed=!hub.classList.contains('open'); r.back=!!document.querySelector('#pauseGlossaryView #glossaryContent'); return r; });
    ok(T.open && T.tabs.length===4, nom+' : le menu Infos s\'ouvre avec 4 onglets '+T.tabs.join('/'));
    ok(T.gloss>=15, nom+' : le glossaire est dans l\'onglet ('+T.gloss+' termes)');
    ok(T.logs, nom+' : la page diagraphies donne les courbes et leurs échelles');
    ok(T.litho, nom+' : la bibliothèque des lithologies s\'ouvre depuis l\'onglet');
    ok(T.frame, nom+' : la fiche enseignant est intégrée');
    ok(!T.over && !T.emdash, nom+' : sans débordement ni tiret cadratin');
    ok(T.closed && T.back, nom+' : fermeture propre, le glossaire retourne dans la pause');
    ok(errs.length===0, nom+' : aucune erreur JS '+errs.join('|'));
    await ctx.close();
  }
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
