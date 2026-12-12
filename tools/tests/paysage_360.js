// V5.188 : téléphone en paysage (écran bas) et en portrait étroit (360 px). En paysage, en-tête et barres compactés pour que la carte soit visible sans défiler la page ; à 360 px, barre d'outils sur deux lignes et carte 12 × 12 entière en largeur.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch();
  const mesure = async (w,h,gs)=>{ const ctx=await br.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
    const r = await pg.evaluate(async(gs)=>{ document.getElementById('geoSeed').value='2'; menuConfig.mode='expert'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; menuConfig.gridSize=gs; labOptLaunch(); await new Promise(r=>setTimeout(r,700));
      const top=s=>document.querySelector(s).getBoundingClientRect(), wrap=document.getElementById('mapWrap'), de=document.documentElement;
      return { short:document.body.classList.contains('short-screen'), mobile:document.body.classList.contains('mobile-layout'), header:Math.round(top('header').bottom), gridTop:Math.round(top('#grid').top), wrapBottom:Math.round(wrap.getBoundingClientRect().bottom), navTop:Math.round(top('#mobileScreenBar').top), cell:CELL_SIZES[zoomIdx], mapScrollX:wrap.scrollWidth-wrap.clientWidth, pageX:de.scrollWidth-innerWidth, pageY:de.scrollHeight-innerHeight, guideVisible:top('#guideBar').height>0 }; },gs);
    await ctx.close(); return { r, errs }; };
  for(const [w,h] of [[740,360],[667,375],[932,430]]){ const {r,errs}=await mesure(w,h,12); console.log(w+'x'+h, JSON.stringify(r));
    ok(r.short && r.mobile,w+'x'+h+' : mise en page mobile compacte');
    ok(r.header<=60,w+'x'+h+' : en-tête sur une ligne ('+r.header+' px)');
    ok(r.gridTop<=h*0.55,w+'x'+h+' : la grille commence dans la moitié haute ('+r.gridTop+' px)');
    ok(r.wrapBottom<=r.navTop+2,w+'x'+h+' : la carte ne passe pas sous la barre d\'écrans');
    ok(r.pageX<=0 && r.pageY<=2,w+'x'+h+' : la page ne défile pas ('+r.pageX+', '+r.pageY+')');
    ok(errs.length===0,w+'x'+h+' : aucune erreur JS'); }
  { const {r,errs}=await mesure(360,740,12); console.log('360x740', JSON.stringify(r));
    ok(!r.short && r.gridTop<=330,'360 px : barre d\'outils sur deux lignes, grille à '+r.gridTop+' px');
    ok(r.mapScrollX<=0 && r.cell>=22,'360 px : la carte 12 × 12 tient en largeur (cases '+r.cell+' px)');
    ok(r.pageX<=0 && errs.length===0,'360 px : pas de défilement horizontal, aucune erreur JS'); }
  { const {r}=await mesure(1100,800,12); ok(!r.short,'ordinateur : pas de mode paysage compact'); }
  await br.close(); process.exit(ko?1:0); })();
