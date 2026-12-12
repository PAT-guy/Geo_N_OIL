// Export et import de partie (V5.58) : la partie sort dans un fichier .json et se reprend dans un autre navigateur (profil vierge) à l'identique ; les fichiers invalides sont refusés sans toucher à la partie en cours.
const { chromium } = require('playwright'); const path = require('path'); const fs=require('fs'), os=require('os');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[]; const url='file://'+path.resolve(__dirname,'../../index.html');
  const mk=async()=>{ const ctx=await br.newContext({viewport:{width:1300,height:900}}); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}}); await pg.goto(url); await pg.waitForTimeout(500); return {ctx,pg}; };
  const A=await mk();
  const a=await A.pg.evaluate(async()=>{ menuConfig.mode='expert'; menuConfig.gridSize=15; document.getElementById('geoSeed').value='5151'; menuConfig.seed='5151'; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); setSpeed(0); performStudy(null,'gravity'); G.budget=98765432; return {budget:G.budget, mode:G.mode, studies:blocks.reduce((n,b)=>n+b.studies.length,0), hz:JSON.stringify(blocks.map(b=>b.horizons),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v), seed:G.seedNum}; });
  const dl=A.pg.waitForEvent('download'); await A.pg.evaluate(()=>exportGameFile()); const d=await dl; const f=path.join(os.tmpdir(),'geo-export-test.json'); await d.saveAs(f);
  ok(/^geoexplorer-V5\.\d+-expert-mois0\.json$/.test(d.suggestedFilename()),'fichier nommé version, mode et mois : '+d.suggestedFilename()); const size=fs.statSync(f).size; ok(size>1000,'fichier non vide ('+Math.round(size/1024)+' ko)');
  await A.ctx.close();
  const B=await mk();   // autre appareil : profil vierge
  ok(await B.pg.evaluate(()=>!localStorage.getItem('geoexplorer_save') && !localStorage.getItem('geoexplorer_autosave')),'profil vierge, aucune sauvegarde locale');
  const [fc]=await Promise.all([B.pg.waitForEvent('filechooser'), (async()=>{ await B.pg.click('#homeBurgerBtn'); await B.pg.click('#menuImportBtn'); })()]); await fc.setFiles(f);
  await B.pg.waitForFunction(()=>document.getElementById('menu').classList.contains('hidden'),null,{timeout:8000});
  const b=await B.pg.evaluate(()=>({budget:G.budget, mode:G.mode, studies:blocks.reduce((n,b)=>n+b.studies.length,0), hz:JSON.stringify(blocks.map(b=>b.horizons),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v), seed:G.seedNum}));
  ok(b.budget===a.budget && b.mode===a.mode && b.studies===a.studies && b.seed===a.seed,'budget, mode, études et graine retrouvés');
  ok(b.hz===a.hz,'géologie identique bloc par bloc');
  // fichiers invalides : refusés, partie intacte
  const refus=[]; B.pg.on('dialog',async dg=>{ refus.push(dg.message()); await dg.dismiss(); });
  const before=await B.pg.evaluate(()=>G.budget);
  for(const bad of ['pas du json','{"a":1}','{"blocks":[1],"G":{"mode":"inconnu"}}','null']){ await B.pg.evaluate(t=>importGameText(t),bad); }
  ok(refus.length===4,'4 fichiers invalides refusés avec un message : '+refus.map(m=>m.slice(0,28)).join(' | ')); ok(await B.pg.evaluate(b0=>G.budget===b0,before),'la partie en cours n\'a pas bougé');
  // menu pause
  await B.pg.evaluate(()=>{ document.getElementById('btnMenu').click(); }); ok(await B.pg.isVisible('#pauseExportBtn') && await B.pg.isVisible('#pauseImportBtn'),'boutons présents dans le menu pause');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await B.ctx.close(); fs.unlinkSync(f); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
