// V5.93/V5.95 : croisement volume 3D et géostatistique. Le bouton « Incertitude krigée » grise la face supérieure (toit) et chaque couche des parois (confiance krigée par couche) là où le krigeage du toit (mesures du joueur seulement) en sait peu.
// Image différente avec/sans, retour exact à l'image normale, face supérieure plus grise (saturation moyenne plus basse), géologie intacte, aucun appel au hasard, pas d'erreur.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1280,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const R = await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById('geoSeed').value='77'; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.gridSize=14; menuConfig.offshore=false; labOptLaunch(); await wait(800); setSpeed(0); G.budget=1e9;
    const Z=window.__z3d, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y), cx=Math.floor(Math.max(...blocks.map(b=>b.x))/2), rect=Z.rectFrom(by(cx-1,cx-1).id, by(cx+2,cx+1).id); Z.launch(rect); Z.openModel(rect);
    document.getElementById('z3dTabVol').click(); await wait(200); const btn=document.getElementById('z3dKrig'); o.label=btn.textContent;
    const cv=document.getElementById('z3dCv'); const stat=()=>{ const g=cv.getContext('2d'), d=g.getImageData(0,0,cv.width,cv.height).data; let h=0,sat=0,n=0; for(let k=0;k<d.length;k+=4){ if(d[k+3]<250) continue; const mx=Math.max(d[k],d[k+1],d[k+2]), mn=Math.min(d[k],d[k+1],d[k+2]); if(mx>40){ sat+=(mx-mn)/mx; n++; } if(k%40===0) h=(h*31+d[k]+d[k+1]*3+d[k+2]*7)|0; } return { h, sat:n?sat/n:0 }; };
    const sig=()=>blocks.map(b=>Math.round(b.trueProbability*1e4)).join(',');
    const M=Z.Z.model, sg0=sig(); Z.drawVol(M); const a=stat(); o.surf=!!Z.gsSurfaceZ();
    btn.click(); const b=stat(); o.on=btn.classList.contains('on'); btn.click(); const c=stat(); o.off=!btn.classList.contains('on');
    o.differ=a.h!==b.h; o.back=a.h===c.h; o.satA=a.sat; o.satB=b.sat; o.sameGeo=sig()===sg0;
    const rnd=Math.random; let calls=0; Math.random=()=>{calls++; return rnd();}; btn.click(); Z.drawVol(M); btn.click(); Math.random=rnd; o.rng=calls;
    return o; });
  console.log(JSON.stringify(R));
  ok(/krig/i.test(R.label),'bouton « '+R.label+' »');
  ok(R.surf,'une surface krigée du toit existe (mesures du joueur)');
  ok(R.on && R.off,'le bouton bascule');
  ok(R.differ && R.back,'image différente avec, identique sans');
  ok(R.satB < R.satA && (R.satA-R.satB) > 0.015,'face supérieure ET parois plus grises (baisse de saturation > 0,015 : le dessus seul donnait 0,005) ('+R.satA.toFixed(3)+' vers '+R.satB.toFixed(3)+')');
  ok(R.sameGeo,'la géologie n\'est pas touchée');
  ok(R.rng===0,'aucun tirage aléatoire');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
