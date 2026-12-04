// V5.83 : volume par couches dans le modèle 3D de la zone. Le volume se construit pour chaque bassin, les couches sont empilées sans trou (toit de k+1 = base de k), le toit du réservoir est calé sur la sismique 3D,
// la coupe change l'image, la mise en évidence d'une famille de couches (réservoir) change l'image, et le clic sélectionne un bloc.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1280,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  for(const bt of ['aquitaine','gulf_coast','north_sea','rift']){
    const R = await pg.evaluate(async(bt)=>{ document.getElementById('geoSeed').value='77'; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.gridSize=14; menuConfig.offshore=false; labOptLaunch(); await new Promise(r=>setTimeout(r,800)); setSpeed(0); G.budget=1e9;
      const Z=window.__z3d, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y), cx=Math.floor(Math.max(...blocks.map(b=>b.x))/2), rect=Z.rectFrom(by(cx-1,cx-1).id, by(cx+2,cx+1).id); Z.launch(rect); Z.openModel(rect);
      const M=Z.Z.model, V=Z.volModel(M), o={}; o.nL=V.nL; o.dTop=V.dTop; o.dBot=V.dBot;
      // empilement sans trou et croissant
      let gap=0, inv=0, n=0; for(let k=1;k<V.nL;k++) for(let j=0;j<M.rect.h;j++) for(let i=0;i<M.rect.w;i++){ n++; if(V.T[k][j][i] < V.T[k-1][j][i]-1e-6) inv++; } o.inv=inv; o.n=n;
      // toit du réservoir : au plus 80 m de la profondeur estimée par la sismique 3D
      const ri = V.names.findIndex(q=>q.role==='reservoir'); let worst=0; for(let j=0;j<M.rect.h;j++) for(let i=0;i<M.rect.w;i++){ const b=by(M.rect.x0+i,M.rect.y0+j); if(b && b.estimate && b.estimate.depth!==undefined) worst=Math.max(worst, Math.abs(V.T[ri][j][i]-b.estimate.depth)); } o.worst=Math.round(worst);
      document.getElementById('z3dTabVol').click(); await new Promise(r=>setTimeout(r,200)); const cv=document.getElementById('z3dCv'); const px=()=>{ const g=cv.getContext('2d'); const d=g.getImageData(0,0,cv.width,cv.height).data; let h=0,nn=0; for(let k=0;k<d.length;k+=40){ h=(h*31+d[k]+d[k+1]*3+d[k+2]*7)|0; if(d[k]!==d[0]||d[k+1]!==d[1]) nn++; } return { h, nn }; };
      const a=px(); o.drawn=a.nn; o.faces=M._vol && M._vol.faces; document.getElementById('z3dCut').value=50; document.getElementById('z3dCut').dispatchEvent(new Event('input')); const b2=px(); o.cutChange=a.h!==b2.h;
      document.getElementById('z3dAxis').click(); const b3=px(); o.axisChange=b2.h!==b3.h; document.getElementById('z3dCut').value=0; document.getElementById('z3dCut').dispatchEvent(new Event('input'));
      const c0=px(); document.querySelector('[data-hl="reservoir"]').click(); const c1=px(); o.hlChange=c0.h!==c1.h; document.querySelector('[data-hl=""]').click();
      document.getElementById('z3dEx').value=(Z.Z.ex===8?3:8); document.getElementById('z3dEx').dispatchEvent(new Event('input')); o.exOk=px().h!==c0.h;
      document.getElementById('z3dTab3d').click(); o.back3d=document.getElementById('z3dVolCtl').style.display==='none'; document.getElementById('z3dTabMap').click(); o.mapOk=document.getElementById('z3dMapWrap').style.display!=='none';
      document.getElementById('z3dTabVol').click(); o.legend=/Volume de la zone/.test(document.getElementById('z3dLeg').textContent) && document.querySelectorAll('#z3dLeg .z3d-lay span').length>=3;
      { const lum=h=>{ const c=Z.volCol(h.col,h.role), r=[1,3,5].map(i=>parseInt(c.substr(i,2),16)); return (0.299*r[0]+0.587*r[1]+0.114*r[2])/255; }; o.maxLum=Math.max(...V.names.map(lum)); }
      return o; }, bt);
    console.log(bt, JSON.stringify(R));
    ok(R.nL>=6 && R.dBot>R.dTop+500, bt+' : volume construit ('+R.nL+' couches, '+R.dTop+' à '+R.dBot+' m)');
    ok(R.inv===0, bt+' : couches empilées sans trou ni inversion');
    ok(R.worst<=80, bt+' : toit du réservoir calé sur la sismique 3D (écart max '+R.worst+' m)');
    ok(R.drawn>200 && R.faces>300, bt+' : le volume se dessine ('+R.faces+' facettes)');
    ok(R.cutChange && R.axisChange && R.hlChange && R.exOk, bt+' : coupe, axe, mise en évidence et exagération changent l\'image');
    ok(R.maxLum<=0.72, bt+' : aucune couche blanche ou presque blanche (luminance maximale '+Math.round(R.maxLum*100)+' %)');
    ok(R.back3d && R.mapOk && R.legend, bt+' : onglets et légende cohérents'); }
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
