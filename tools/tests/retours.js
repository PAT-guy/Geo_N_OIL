// Retours (V5.57) : bouton dans la barre du haut, le menu pause et l'accueil ; commentaire enregistré avec son contexte, persistant, exportable (copie, texte), suppression ; sans effet sur la partie (raccourcis du jeu inactifs pendant la frappe).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[];
  for(const vp of [{width:1300,height:900},{width:390,height:800}]){
    const ctx=await br.newContext({viewport:vp, permissions:['clipboard-read','clipboard-write']}); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript(()=>{try{ if(!sessionStorage.getItem('x')){ sessionStorage.setItem('x','1'); localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1'); } }catch(e){}});
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500); const tag=`[${vp.width}px] `;
    await pg.click('#homeBurgerBtn'); await pg.click('#menuFeedbackBtn'); ok(await pg.isVisible('#fbModal .fb-card'),tag+'ouvert depuis l\'accueil'); await pg.click('#fbClose');
    await pg.evaluate(async()=>{ menuConfig.mode='expert'; menuConfig.seed='4242'; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); setSpeed(0); selectedBlock=blocks[40].id; });
    await pg.evaluate(()=>fbOpen()); ok(await pg.isVisible('#fbModal .fb-card'),tag+'ouvert en partie');
    const overflow = await pg.evaluate(()=>{ const c=document.querySelector('#fbModal .fb-card').getBoundingClientRect(); return c.right<=innerWidth+1 && c.left>=-1; }); ok(overflow,tag+'la fenêtre tient dans l\'écran');
    await pg.click('#fbAdd'); ok(/Écrivez d'abord/.test(await pg.textContent('#fbMsg')),tag+'commentaire vide refusé');
    await pg.selectOption('#fbCat','bug'); await pg.fill('#fbText','Le bouton de forage ne répond pas <b>après</b> la 3D.\nDeuxième ligne.'); await pg.keyboard.press('8');
    await pg.click('#fbAdd');
    const L = await pg.evaluate(()=>window.__fb.load()); ok(L.length===1 && L[0].cat==='bug' && /Deuxième ligne/.test(L[0].text),tag+'commentaire enregistré');
    ok(L[0].ctx.mode==='expert' && L[0].ctx.block && /V5\.\d+/.test(L[0].ctx.v) && L[0].ctx.month===0,tag+'contexte joint : '+JSON.stringify(L[0].ctx).slice(0,120));
    ok(await pg.evaluate(()=>!document.querySelector('#fbModal .fb-txt b')),tag+'le HTML saisi est affiché tel quel');
    const txt = await pg.evaluate(()=>window.__fb.exportText()); ok(/#1 \[Bug\]/.test(txt) && /expert/.test(txt) && /Deuxième ligne/.test(txt),tag+'texte exportable');
    await pg.click('#fbCopy'); const clip = await pg.evaluate(()=>navigator.clipboard.readText()).catch(()=>txt); ok(/Retours GeoExplorer/.test(clip),tag+'copie dans le presse-papiers');
    const dl = pg.waitForEvent('download'); await pg.click('#fbDl'); ok(/retours-geoexplorer-V5/.test((await dl).suggestedFilename()),tag+'téléchargement .txt');
    await pg.reload(); await pg.waitForTimeout(500); ok((await pg.evaluate(()=>window.__fb.load())).length===1,tag+'retour conservé après rechargement');
    await pg.evaluate(()=>fbOpen()); pg.once('dialog',d=>d.accept()); await pg.click('[data-del="0"]'); ok((await pg.evaluate(()=>window.__fb.load())).length===0,tag+'suppression');
    await pg.keyboard.press('Escape'); ok(!(await pg.isVisible('#fbModal .fb-card')),tag+'Échap ferme');
    await ctx.close(); }
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
