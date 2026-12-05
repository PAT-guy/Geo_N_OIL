// V5.91 : histoire de la charge dans le volume par couches. Seulement les blocs forés (origine de la charge connue après forage) : bouton inactif sans puits, actif avec ;
// trois phases (la progression ne recule pas, l'image change à chaque phase), image finale identique à un dessin normal, géologie intacte, arrêt au changement d'onglet,
// cuisine hors zone sans erreur, puits sec et puits producteur traités sans erreur.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1280,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const R = await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById('geoSeed').value='77'; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.gridSize=14; menuConfig.offshore=false; labOptLaunch(); await wait(800); setSpeed(0); G.budget=1e9;
    const Z=window.__z3d, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y), cx=Math.floor(Math.max(...blocks.map(b=>b.x))/2), rect=Z.rectFrom(by(cx-1,cx-1).id, by(cx+2,cx+1).id); Z.launch(rect); Z.openModel(rect);
    document.getElementById('z3dTabVol').click(); await wait(200); const btn=document.getElementById('z3dFilm'); o.label=btn.textContent; o.disabled0=btn.disabled; o.refused=Z.playFilm()===false;
    const sig=()=>blocks.map(b=>Math.round(b.trueProbability*1e4)+':'+(b.chargeFrom?b.chargeFrom.x+','+b.chargeFrom.y:'')).join(',');
    let sig0=null; const cv=document.getElementById('z3dCv');
    const hash=()=>{ const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let h=0; for(let k=0;k<d.length;k+=40) h=(h*31+d[k]+d[k+1]*3+d[k+2]*7)|0; return h; };
    const M=Z.Z.model; const a=by(cx,cx), b2=by(cx+1,cx); a.well={status:'producing'}; a.td=4000; b2.dryHole=true; b2.td=3500; if(!a.chargeFrom) a.chargeFrom={x:a.x,y:a.y,dist:0,self:true}; b2.chargeFrom={x:-6,y:-6,dist:9,self:false};
    sig0=sig(); document.getElementById('z3dTabMap').click(); document.getElementById('z3dTabVol').click(); await wait(200); o.disabled1=btn.disabled;
    Z.drawVol(M); const hNormal=hash();
    Z.playFilm(1800); const raws=[], hs=[]; for(let i=0;i<30;i++){ await wait(50); const f=Z.Z.film; if(f){ raws.push(f.raw); if(i%7===1) hs.push(hash()); } }
    o.raws=raws.map(v=>Math.round(v*100)/100); o.mono=raws.every((v,i)=>i===0||v>=raws[i-1]); o.running=raws.length>5; o.phasesDiffer=new Set(hs).size>=3; o.midVsNormal=hs.every(h=>h!==hNormal);
    await wait(1200); o.ended=Z.Z.film===null; o.hEnd=hash(); o.hNormal=hNormal; o.sameGeo=sig()===sig0;
    Z.playFilm(3000); await wait(300); document.getElementById('z3dTabMap').click(); await wait(300); o.stopped=Z.Z.film===null;
    return o; });
  console.log(JSON.stringify(R));
  ok(/charge|charge history/i.test(R.label),'bouton « '+R.label+' »');
  ok(R.disabled0===true && R.refused && R.disabled1===false,'inactif sans puits foré (aucune fuite de la charge cachée), actif avec');
  ok(R.running && R.mono,'la progression ne recule pas ('+JSON.stringify(R.raws.slice(0,8))+'…)');
  ok(R.phasesDiffer && R.midVsNormal,'l\'image change d\'une phase à l\'autre');
  ok(R.ended && R.hEnd===R.hNormal,'à la fin, l\'image est identique à un dessin normal');
  ok(R.sameGeo,'la géologie n\'est pas touchée');
  ok(R.stopped,'quitter l\'onglet arrête le film');
  ok(errs.length===0,'aucune erreur JS (cuisine hors zone, puits sec et producteur) '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
