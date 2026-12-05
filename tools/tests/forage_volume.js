// V5.90 : forage rejoué dans le volume par couches. Bouton inactif sans puits, actif avec ; le trépan descend (progression croissante), l'animation se termine d'elle-même
// et ne laisse aucune trace (image finale identique à un dessin normal) ; elle ne touche pas à la géologie ; elle s'arrête si on quitte l'onglet.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1280,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const R = await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById('geoSeed').value='77'; menuConfig.mode='expert'; menuConfig.basinType='aquitaine'; menuConfig.gridSize=14; menuConfig.offshore=false; labOptLaunch(); await wait(800); setSpeed(0); G.budget=1e9;
    const Z=window.__z3d, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y), cx=Math.floor(Math.max(...blocks.map(b=>b.x))/2), rect=Z.rectFrom(by(cx-1,cx-1).id, by(cx+2,cx+1).id); Z.launch(rect); Z.openModel(rect);
    document.getElementById('z3dTabVol').click(); await wait(200); const btn=document.getElementById('z3dDrill'); o.label=btn.textContent; o.disabled0=btn.disabled;
    const sig=()=>blocks.map(b=>Math.round(b.trueProbability*1e4)).join(',');
    const sig0=sig(); const cv=document.getElementById('z3dCv');
    const hash=()=>{ const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let h=0; for(let k=0;k<d.length;k+=40) h=(h*31+d[k]+d[k+1]*3+d[k+2]*7)|0; return h; };
    const M=Z.Z.model, V=Z.volModel(M), b=by(cx,cx); b.dryHole=true; b.td=Math.round(V.dTop+(V.dBot-V.dTop)*0.6);
    document.getElementById('z3dTabMap').click(); document.getElementById('z3dTabVol').click(); await wait(200); o.disabled1=btn.disabled; o.started0=Z.playDrill?0:-1;
    Z.drawVol(M); const hNormal=hash();
    btn.click(); const fs=[]; let hMid=null; for(let i=0;i<14;i++){ await wait(60); const a=Z.Z.anim; if(a) fs.push(a.f); if(i===5) hMid=hash(); }
    o.fs=fs.map(v=>Math.round(v*100)/100); o.mono=fs.every((v,i)=>i===0||v>=fs[i-1]); o.running=fs.length>2;
    await wait(5200); o.ended=Z.Z.anim===null; o.hEnd=hash(); o.hNormal=hNormal; o.hMid=hMid;
    o.sameGeo=sig()===sig0;
    // quitter l'onglet pendant l'animation l'arrête
    btn.click(); await wait(300); document.getElementById('z3dTabMap').click(); await wait(300); o.stopped=Z.Z.anim===null;
    return o; });
  console.log(JSON.stringify(R));
  ok(/forage|drilling/i.test(R.label),'bouton « '+R.label+' »');
  ok(R.disabled0===true && R.disabled1===false,'bouton inactif sans puits, actif avec un puits dans la zone');
  ok(R.running && R.mono,'la profondeur du trépan progresse sans reculer ('+JSON.stringify(R.fs)+')');
  ok(R.hMid!==R.hNormal,'l\'image change pendant la descente');
  ok(R.ended && R.hEnd===R.hNormal,'à la fin, l\'image est identique à un dessin normal (aucune trace)');
  ok(R.sameGeo,'la géologie n\'est pas touchée par l\'animation');
  ok(R.stopped,'quitter l\'onglet arrête l\'animation');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
