// Finition des lames minces (V5.64) : plus de grain de poivre (pixels isolés de pore, ciment ou argile), proportions conservées, grains de natures différentes (quartz, feldspaths, fragments de roche ; sparite, oolithes, micrite), polars croisés propres à chaque nature, rendu lissé à deux fois la définition.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1')}catch(e){}}); await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(()=>{ const sets={ gresFin:{carb:false,dmm:0.18,sort:0.12,cem:{k:'silice',f:0.06},phi:0.18,clay:0.03,hc:0.6,gas:false,api:35,perm:50,noise:1,nz:0.25,tw:0.1,rough:0.2},
      gresGros:{carb:false,dmm:1.0,sort:0.5,cem:{k:'argile',f:0.07},phi:0.28,clay:0.05,hc:0.7,gas:true,api:35,perm:800,noise:1,nz:0.1,tw:0.05,rough:0.1},
      carbonate:{carb:true,dmm:0.35,sort:0.3,cem:{k:'calcite',f:0.08},phi:0.12,clay:0.02,hc:0.5,gas:false,api:20,perm:3,noise:1.5,nz:0.5,tw:0.12,rough:0.3},
      serre:{carb:false,dmm:0.18,sort:0.3,cem:{k:'calcite',f:0.08},phi:0.06,clay:0.06,hc:0,gas:false,api:35,perm:0.05,noise:1,nz:0.8,tw:0.15,rough:0.5} }, out={};
    for(const [k,P0] of Object.entries(sets)){ const P={...P0,seedKey:'fin|'+k,iters:200}, t0=performance.now(), L=lmBuild(P), N=L.N, ms=performance.now()-t0; let iso=0, tot=0; for(let y=1;y<N-1;y++) for(let x=1;x<N-1;x++){ const q=y*N+x, c=L.S[q]; if(c===0) continue; tot++; if(L.S[q-1]!==c&&L.S[q+1]!==c&&L.S[q-N]!==c&&L.S[q+N]!==c) iso++; }
      const types={}; new Set(Array.from(L.gid)).forEach(g=>{ const t=lmGrainType(P,g); types[t]=(types[t]||0)+1; });
      const cvP=document.createElement('canvas'); lmPaint(cvP,L,P,'ppl'); const cvX=document.createElement('canvas'); lmPaint(cvX,L,P,'xpl'); const W=cvP.width, dP=cvP.getContext('2d').getImageData(0,0,W,W).data, dX=cvX.getContext('2d').getImageData(0,0,W,W).data;
      const gl={}, xl={}; for(let q=0;q<N*N;q++){ if(L.S[q]!==0) continue; const g=L.gid[q], x=q%N, y=(q-x)/N, o=((y*2)*W+x*2)*4; (gl[g]=gl[g]||[0,0]); gl[g][0]+=(dP[o]+dP[o+1]+dP[o+2])/3; gl[g][1]++; (xl[g]=xl[g]||[0,0]); xl[g][0]+=(dX[o]+dX[o+1]+dX[o+2])/3; xl[g][1]++; }
      const sdOf=o=>{ const a=Object.values(o).map(v=>v[0]/v[1]), m=a.reduce((p,c)=>p+c,0)/a.length; return Math.sqrt(a.reduce((p,c)=>p+(c-m)**2,0)/a.length); };
      const modes=['ppl','xpl','fluid','uv','flow'], hs=modes.map(m=>{ const c=document.createElement('canvas'); lmPaint(c,L,P,m); const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data; let h=0; for(let i=0;i<d.length;i+=41) h=(Math.imul(h,31)+d[i])|0; return h; });
      out[k]={ iso:100*iso/Math.max(1,tot), phi:L.stats.phi, phiWanted:P.phi, types, pplSd:sdOf(gl), xplSd:sdOf(xl), W, nModes:new Set(hs).size, ms };
      const L2=lmBuild(P); out[k].same=JSON.stringify(Array.from(L2.S.slice(0,4000)))===JSON.stringify(Array.from(L.S.slice(0,4000))); }
    return out; });
  for(const [k,v] of Object.entries(r)){ const nt=Object.keys(v.types).length;
    ok(v.iso<0.5,`${k} : pixels isolés ${v.iso.toFixed(2)} % (avant : 13 à 14 % sur les roches fines, carbonatées et serrées)`);
    ok(Math.abs(v.phi-v.phiWanted)<=0.02,`${k} : porosité de l'image ${(v.phi*100).toFixed(1)} % pour ${(v.phiWanted*100).toFixed(0)} % demandés`);
    ok(nt>=3,`${k} : ${nt} natures de grains (${Object.entries(v.types).map(([a,b])=>a+' '+b).join(', ')})`);
    ok(v.pplSd>8,`${k} : les grains diffèrent en lumière naturelle (écart-type de luminance ${v.pplSd.toFixed(1)}, avant : 4)`);
    ok(v.xplSd>25,`${k} : les grains diffèrent en polars croisés (${v.xplSd.toFixed(0)})`);
    ok(v.W===640 && v.nModes===5 && v.same && v.ms<4000,`${k} : image 640 px, cinq modes distincts, reproductible, ${Math.round(v.ms)} ms`); }
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
