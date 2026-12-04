// V5.84 : caliper et éboulements sur le log du puits réel, PEF dans le curseur. Le trou vaut le trépan (8,5 po) en roche compétente et ne s'agrandit que dans les roches fragiles, jamais dans le réservoir ;
// dans un éboulement la densité lit trop bas ; tirage reproductible ; le curseur lit Caliper et PEF et avertit ; le PEF suit la lithologie (grès < calcaire, charbon très bas).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1280,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const T={ blocks:0, wo:0, woInRes:0, calBad:0, calOutOfWo:0, outsideRise:0, rhoDrop:0, rhoN:0, repro:0, pef:{} };
  for(const bt of ['aquitaine','north_sea','gulf_coast','rift','fluvial']){
    const R = await pg.evaluate(async(bt)=>{ document.getElementById('geoSeed').value='91'; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.gridSize=12; labOptLaunch(); await new Promise(r=>setTimeout(r,700)); setSpeed(0);
      const o={ blocks:0, wo:0, woInRes:0, calBad:0, calOutOfWo:0, repro:0, rhoDrop:0, rhoN:0, pef:{} };
      blocks.filter(b=>!b.inSalt&&!b.isOffshore&&b.horizons.length).slice(0,30).forEach(b=>{ b.well={status:'producing',production:1000,wp:waterParams(b,false),monthsActive:0}; const g=wlGrid(b,false); if(!g) return; o.blocks++; const g2=wlGrid(b,false); if(JSON.stringify(g.cal)===JSON.stringify(g2.cal) && JSON.stringify(g.washouts)===JSON.stringify(g2.washouts)) o.repro++;
        if(g.cal.length!==g.z.length || g.pef.length!==g.z.length) o.calBad++;
        g.washouts.forEach(w=>{ o.wo++; const h=g.H.find(h=>w.a>=h.top-1e-6 && w.b<=h.top+(h.thicknessLocal??h.thickness)+1e-6); if(!h || h.role==='reservoir') o.woInRes++; const c=Math.round((w.a+w.b)/2), i=g.z.findIndex(z=>z>=c); if(g.cal[i] < BIT_IN+1.0) o.calBad++; });
        g.z.forEach((z,i)=>{ const inW=g.washouts.some(w=>z>=w.a&&z<=w.b); if(!inW && Math.abs(g.cal[i]-BIT_IN)>0.2) o.calOutOfWo++; });
        // densité dans l'éboulement : plus basse que la médiane de la couche hors éboulement
        g.washouts.forEach(w=>{ const h=g.H.find(h=>w.a>=h.top-1e-6 && w.b<=h.top+(h.thicknessLocal??h.thickness)+1e-6); if(!h) return; const inI=[], outI=[]; g.z.forEach((z,i)=>{ if(z<h.top||z>h.top+(h.thicknessLocal??h.thickness)) return; (z>=w.a&&z<=w.b ? inI : outI).push(g.rho[i]); }); if(inI.length>2 && outI.length>6){ const m=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]; o.rhoN++; if(m(inI) < m(outI)-0.04) o.rhoDrop++; } });
        const acc=(cls)=>{ const v=g.pef.filter((p,i)=>g.cls[i]===cls); if(v.length>5){ (o.pef[cls]=o.pef[cls]||[]).push(v.reduce((a,c)=>a+c,0)/v.length); } }; ['sandstone','limestone','coal','halite','shale'].forEach(acc); });
      // curseur : Caliper, PEF et avertissement
      const bb=blocks.find(b=>b.well && wlGrid(b,false).washouts.length); let cur=null; if(bb){ const host=document.createElement('div'); host.id='calHost'; document.body.appendChild(host); host.innerHTML=wellLogHtml(bb,{ui:true}); const hit=host.querySelector('.wl-hit'); if(hit){ const g=wlGrid(bb,false), w=g.washouts[0], svg=hit.ownerSVGElement, r=svg.getBoundingClientRect(), vb=svg.viewBox.baseVal, top=WLC.top, plotH=WLC.plotH, zc=(w.a+w.b)/2, y=top+(zc-g.z0)/(g.z1-g.z0)*plotH; hit.dispatchEvent(new PointerEvent('pointermove',{clientX:r.left+r.width/2, clientY:r.top + y/vb.height*r.height, pointerType:'mouse', bubbles:true})); cur=host.querySelector('.wl-read').innerText; o.svgCal=/stroke="#7a6a5a"/.test(host.innerHTML); o.svgBand=/Trou éboulé/.test(host.innerHTML); host.remove(); } } o.cur=cur; return o; }, bt);
    for(const k of ['blocks','wo','woInRes','calBad','calOutOfWo','repro','rhoDrop','rhoN']) T[k]+=R[k]; for(const [c,v] of Object.entries(R.pef)) (T.pef[c]=T.pef[c]||[]).push(...v);
    ok(R.cur && /Caliper/.test(R.cur) && /PEF/.test(R.cur) && /éboulé/.test(R.cur) && R.svgCal && R.svgBand, bt+' : curseur dans un éboulement lit Caliper et PEF et avertit ; courbe et bande tracées ('+(R.cur||'').replace(/\n/g,' | ').slice(0,110)+')'); }
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length, P=Object.fromEntries(Object.entries(T.pef).map(([k,v])=>[k,mean(v)]));
  ok(T.blocks>=100 && T.repro===T.blocks, 'tirage reproductible : '+T.repro+'/'+T.blocks+' puits');
  ok(T.wo>=40 && T.woInRes===0, 'éboulements présents ('+T.wo+') et jamais dans le réservoir ('+T.woInRes+')');
  ok(T.calBad===0 && T.calOutOfWo===0, 'caliper = trépan (8,5 po ± 0,2) hors éboulement, et > trépan + 1 po au centre de chaque éboulement ('+T.calBad+' / '+T.calOutOfWo+')');
  ok(T.rhoN>=30 && T.rhoDrop/T.rhoN>=0.9, 'densité plus basse dans l\'éboulement que dans le reste de la couche : '+T.rhoDrop+'/'+T.rhoN);
  ok(P.sandstone < P.limestone && P.coal < 1 && P.halite > 4 && P.limestone > 4, 'PEF suit la lithologie : '+JSON.stringify(Object.fromEntries(Object.entries(P).map(([k,v])=>[k,Math.round(v*100)/100]))));
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
