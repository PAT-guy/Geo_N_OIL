// Sauvegarde automatique (V5.55) : la partie survit à la fermeture de la page (nouvelle page, même profil), reprise proposée à l'accueil, copie à part de la sauvegarde manuelle, partie terminée non reprise, sauvegarde compacte et sans perte.
const { chromium } = require('playwright'); const path = require('path'); const os=require('os'), fs=require('fs');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'geo-prof-')); const http=require('http'), html=fs.readFileSync(path.resolve(__dirname,'../../index.html'));
  // page servie en http : sur file://, deux onglets du même fichier ne partagent pas toujours leur localStorage (comportement de Chromium, sans rapport avec le jeu), ce qui rendait ce test instable
  const srv=http.createServer((q,r)=>{ r.setHeader('content-type','text/html; charset=utf-8'); r.end(html); }); await new Promise(r=>srv.listen(0,'127.0.0.1',r)); const url='http://127.0.0.1:'+srv.address().port+'/';
  let ctx=await chromium.launchPersistentContext(dir,{viewport:{width:1300,height:900}}); const errs=[];
  let pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto(url); await pg.waitForTimeout(500);
  const a = await pg.evaluate(async()=>{ menuConfig.mode='expert'; menuConfig.gridSize=30; document.getElementById('geoSeed').value='4242'; menuConfig.seed='4242'; labOptLaunch(); await new Promise(r=>setTimeout(r,700)); setSpeed(0);
    performStudy(null,'gravity'); G.budget=123456789; const keep={budget:G.budget, studies:blocks.reduce((n,b)=>n+b.studies.length,0), hz:JSON.stringify(blocks.map(b=>b.horizons),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v), month:G.month};
    saveGame(); const man=localStorage.getItem('geoexplorer_save').length; autoSave(true); for(let i=0;i<100 && !localStorage.getItem('geoexplorer_autosave');i++) await new Promise(r=>setTimeout(r,100)); await new Promise(r=>setTimeout(r,300)); const au=localStorage.getItem('geoexplorer_autosave'); return {keep, man, auLen:au?au.length:0}; });
  ok(a.auLen>0,'une sauvegarde automatique est écrite ('+Math.round(a.auLen/1024)+' ko compressés)'); ok(a.man<2.8e6,'sauvegarde compacte sur une grille 30 × 30 : '+Math.round(a.man/1024)+' ko (avant : 3 350 ko)');
  const keeper=await ctx.newPage(); await keeper.goto(url); await pg.close(); await keeper.waitForTimeout(300);   // fermer l'onglet de jeu en gardant un autre onglet du même site : la zone de stockage reste vivante (Chromium n'écrit sur disque qu'après un délai d'environ 5 s ; fermer le dernier onglet d'un profil jetable avant ce délai perdrait l'écriture, ce qui n'a rien à voir avec le jeu)
  // « fermer et rouvrir » : nouvelle page, même profil
  pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto(url); await pg.waitForTimeout(700);
  const vis = await pg.evaluate(()=>({cont:document.getElementById('continueSavedBtn').style.display, txt:document.getElementById('continueSavedBtn').textContent, man:document.getElementById('continueManualBtn').style.display}));
  ok(vis.cont!=='none' && /automatique/.test(vis.txt),'à la réouverture, « Reprendre la partie » est proposé : '+vis.txt.trim().slice(0,70));
  const b = await pg.evaluate(async()=>{ document.getElementById('continueSavedBtn').click(); for(let i=0;i<40 && !document.getElementById('menu').classList.contains('hidden');i++) await new Promise(r=>setTimeout(r,100)); return {budget:G.budget, studies:blocks.reduce((n,b)=>n+b.studies.length,0), hz:JSON.stringify(blocks.map(b=>b.horizons),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v), month:G.month, n:blocks.length}; });
  ok(b.budget===a.keep.budget && b.studies===a.keep.studies && b.month===a.keep.month,'budget, études et mois retrouvés');
  ok(b.hz===a.keep.hz,'les horizons de 900 blocs sont identiques après compactage et rechargement');
  const c = await pg.evaluate(async()=>{ G.budget=7e6; saveGame(); const m=JSON.parse(localStorage.getItem('geoexplorer_save')).G.budget; G.budget=9e6; autoSave(true); for(let i=0;i<100 && !localStorage.getItem('geoexplorer_autosave');i++) await new Promise(r=>setTimeout(r,100)); await new Promise(r=>setTimeout(r,300)); const au=JSON.parse(await gunzipB64(localStorage.getItem('geoexplorer_autosave').replace(/^gz1:\d+:/,''))).G.budget; const man2=JSON.parse(localStorage.getItem('geoexplorer_save')).G.budget; return {m,au,man2}; });
  ok(c.m===7e6 && c.au===9e6 && c.man2===7e6,'la sauvegarde automatique ne touche pas la sauvegarde manuelle');
  const d = await pg.evaluate(async()=>{ showEnd('quit'); return !!localStorage.getItem('geoexplorer_autosave'); });
  ok(d===false,'partie terminée : plus de sauvegarde automatique à reprendre');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await ctx.close(); srv.close(); fs.rmSync(dir,{recursive:true,force:true}); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
