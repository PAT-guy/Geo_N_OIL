// Probabilité de fermeture (V5.61) : pour chaque bloc d'une zone 3D, chance d'être dans une fermeture quand on rejoue l'erreur de profondeur ; étalonnée (observé ≈ annoncé²) et vérifiée sur des mondes jamais utilisés pour l'étalonnage, contre la fermeture calculée sur les vraies profondeurs.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const Z=window.__z3d, bins={}, o={ brierCal:0, brierRaw:0, n:0, inTP:[0,0], outTP:[0,0], maxMs:0 };
    for(const seed of ['55','66','77','88']) for(const basin of ['permian','paris','aquitaine','rift']){ menuConfig.mode='expert'; menuConfig.gridSize=24; document.getElementById('geoSeed').value=seed; menuConfig.seed=seed; menuConfig.basinType=basin; labOptLaunch(); await new Promise(r=>setTimeout(r,300)); setSpeed(0); G.budget=1e9;
      const N=Math.max(...blocks.map(b=>b.x)), by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y);
      for(let x0=0;x0+5<=N;x0+=6) for(let y0=0;y0+5<=N;y0+=6){ const rect=Z.rectFrom(by(x0,y0).id, by(x0+5,y0+5).id); try{ Z.launch(rect); document.getElementById('z3dModal').classList.remove('open'); }catch(e){ continue; }
        const bl=blocks.filter(b=>b.x>=x0&&b.x<=x0+5&&b.y>=y0&&b.y<=y0+5 && b.estimate && b.estimate.depth!==undefined); if(bl.length<25) continue;
        const keep=bl.map(b=>b.estimate.depth); bl.forEach(b=>{ b.estimate.depth=b.topOfReservoir; }); const Mt=Z.buildModel(rect); const tr=bl.map(b=>Z.closureAt(Mt,b.x,b.y)>0); bl.forEach((b,i)=>{ b.estimate.depth=keep[i]; });
        const M=Z.buildModel(rect), t0=performance.now(); const pc=Z.closProbs(M); o.maxMs=Math.max(o.maxMs, performance.now()-t0);
        bl.forEach((b,i)=>{ const p=pc[b.id]||0, raw=Math.sqrt(p), y=tr[i]?1:0; o.brierCal+=(p-y)**2; o.brierRaw+=(raw-y)**2; o.n++; const k=Math.min(9,Math.floor(p*10)); (bins[k]=bins[k]||[0,0,0]); bins[k][0]++; bins[k][1]+=y; bins[k][2]+=p; (y?o.inTP:o.outTP)[0]+=b.trueProbability; (y?o.inTP:o.outTP)[1]++; }); } }
    o.bins=Object.entries(bins).map(([k,[n,t,sp]])=>({k:+k,n,pred:sp/n,obs:t/n})); return o; });
  const big=r.bins.filter(b=>b.n>=40); ok(big.length>=2,'au moins deux classes de plus de 40 blocs ('+big.map(b=>`${b.pred.toFixed(2)}→${b.obs.toFixed(2)} (${b.n})`).join(', ')+')');
  ok(big.every(b=>Math.abs(b.pred-b.obs)<=0.15),'chaque classe : écart annoncé/observé d\'au plus 15 points sur des mondes d\'essai');
  ok(r.brierCal < r.brierRaw,`score de Brier : étalonné ${(r.brierCal/r.n).toFixed(4)} contre brut ${(r.brierRaw/r.n).toFixed(4)}`);
  const ti=r.inTP[0]/r.inTP[1], to=r.outTP[0]/r.outTP[1]; ok(ti>2*to,`les blocs en vraie fermeture ont ${(ti/to).toFixed(1)} fois plus de chances de succès (${(ti*100).toFixed(0)} % contre ${(to*100).toFixed(0)} %, ${r.inTP[1]} blocs)`);
  ok(r.maxMs<3000,'calcul d\'une zone 6 × 6 en moins de 3 s ('+Math.round(r.maxMs)+' ms)');
  const f=await pg.evaluate(async()=>{ const Z=window.__z3d; document.getElementById('geoSeed').value='88'; menuConfig.seed='88'; menuConfig.basinType='permian'; labOptLaunch(); await new Promise(r=>setTimeout(r,400)); setSpeed(0); G.budget=1e9; const N=Math.max(...blocks.map(b=>b.x)), by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y); let row=false, svg=false;
    for(let x0=0;x0+5<=N && !(row&&svg);x0+=6) for(let y0=0;y0+5<=N && !(row&&svg);y0+=6){ const rect=Z.rectFrom(by(x0,y0).id, by(x0+5,y0+5).id); Z.launch(rect); const M=Z.Z.model; if(!M) continue; const pc=Z.closProbs(M); const id=Object.keys(pc).find(k=>pc[k]>=0.3); if(id!==undefined){ document.querySelector(`.z3d-blk[data-id="${id}"]`)?.dispatchEvent(new MouseEvent('click',{bubbles:true})); await new Promise(r=>setTimeout(r,100)); row=/Chance d'être dans une fermeture/.test(document.getElementById('z3dInfo').textContent); svg=/ %<\/text>/.test(document.getElementById('z3dMap').outerHTML); } }
    return {row,svg}; });
  ok(f.row,'la fiche du bloc affiche la chance de fermeture'); ok(f.svg,'la carte structurale affiche la chance de fermeture sur les blocs à 10 % ou plus');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
