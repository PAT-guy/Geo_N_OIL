// V5.92 : l'incertitude qui se précise. Bouton « avant / après la sismique 3D » du volume par couches : actif seulement si une colonne a été calée par sismique 3D,
// l'image change entre l'avant et l'après, la progression ne recule pas, l'image finale est identique à un dessin normal, géologie intacte, arrêt au changement d'onglet.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1280,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const R = await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById('geoSeed').value='77'; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.gridSize=14; menuConfig.offshore=false; labOptLaunch(); await wait(800); setSpeed(0); G.budget=1e9;
    const Z=window.__z3d, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y), cx=Math.floor(Math.max(...blocks.map(b=>b.x))/2), rect=Z.rectFrom(by(cx-1,cx-1).id, by(cx+2,cx+1).id); Z.launch(rect); Z.openModel(rect); const saved=blocks.map(b=>b.studies); blocks.forEach(b=>{ b.studies=b.studies.filter(q=>q.type!=='seismic3d'); }); Z.Z.model.vol=null;
    document.getElementById('z3dTabVol').click(); await wait(200); const btn=document.getElementById('z3dSharp'); o.label=btn.textContent; o.disabled0=btn.disabled; o.refused=Z.playSharp()===false;
    const cv=document.getElementById('z3dCv'); const hash=()=>{ const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let h=0; for(let k=0;k<d.length;k+=40) h=(h*31+d[k]+d[k+1]*3+d[k+2]*7)|0; return h; };
    const sig=()=>blocks.map(b=>Math.round(b.trueProbability*1e4)).join(',');
    blocks.forEach((b,i)=>{ b.studies=saved[i]; }); Z.Z.model.vol=null; document.getElementById('z3dTabMap').click(); document.getElementById('z3dTabVol').click(); await wait(200); o.disabled1=btn.disabled;
    const M=Z.Z.model; const sg0=sig();
    Z.playSharp(1800); const raws=[], shs=[], hs=[]; for(let i=0;i<30;i++){ await wait(50); const a=Z.Z.sharpA; if(a){ raws.push(a.raw); shs.push(Z.Z.sharp); if(i%6===1) hs.push(hash()); } }
    o.mono=raws.every((v,i)=>i===0||v>=raws[i-1]); o.running=raws.length>5; o.hasLow=shs.some(v=>v<0.5); o.phasesDiffer=new Set(hs).size>=2;
    await wait(1200); o.ended=Z.Z.sharpA===null && Z.Z.sharp===undefined; o.hEnd=hash(); Z.drawVol(M); o.hNormal=hash(); o.sameGeo=sig()===sg0;
    Z.playSharp(3000); await wait(300); document.getElementById('z3dTabMap').click(); await wait(300); o.stopped=Z.Z.sharpA===null;
    return o; });
  console.log(JSON.stringify(R));
  ok(/sismique 3D|3D seismic/i.test(R.label),'bouton « '+R.label+' »');
  ok(R.disabled0===true && R.refused && R.disabled1===false,'inactif sans sismique 3D, actif avec');
  ok(R.running && R.mono,'la progression ne recule pas');
  ok(R.phasesDiffer,'l\'image change entre l\'avant et l\'après');
  ok(R.ended && R.hEnd===R.hNormal,'à la fin, l\'image est identique à un dessin normal');
  ok(R.sameGeo,'la géologie n\'est pas touchée');
  ok(R.stopped,'quitter l\'onglet arrête l\'animation');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
