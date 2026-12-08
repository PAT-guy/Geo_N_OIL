// Volume en place (V5.56) : fiche du bloc avec médiane et intervalle « 9 fois sur 10 » ; l'intervalle couvre la vérité cachée environ 9 fois sur 10 à chaque niveau d'étude ; il se resserre avec les études ; invisible en mode simple et sur un bloc sec ; les cartes générées ne changent pas.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={}; const tiers={grav:{sl:1},s2d:{sl:1,s2d:1},s3d:{sl:2,s3d:1},logs:{sl:4,drilled:1},core:{sl:4,drilled:1,core:1}}; const H={};
    for(const seed of ['11','22','33','44','55','66','77','88']){ menuConfig.mode='expert'; menuConfig.gridSize=30; document.getElementById('geoSeed').value=seed; menuConfig.seed=seed; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
      for(const [tn,tc] of Object.entries(tiers)) for(const b of blocks.filter(b=>!b.isOffshore && vipTruth(b))){ const sv=[b.studies,b.studyLevel,b.estimate,b.well,b.dryHole]; b.studies=[]; if(tc.s2d) b.studies.push({type:'seismic2d'}); if(tc.s3d) b.studies.push({type:'seismic3d'}); b.studyLevel=tc.sl; b.estimate=tc.core?{core:{}}:{}; b.well=null; b.dryHole=tc.drilled?{}:null;
        const e=vipEstimate(b); [b.studies,b.studyLevel,b.estimate,b.well,b.dryHole]=sv; const h=(H[tn]=H[tn]||{n:0,hit:0,w:0,hitR:0}); h.n++; if(e.truth>=e.lo&&e.truth<=e.hi) h.hit++; if(e.truthR>=e.rlo&&e.truthR<=e.rhi) h.hitR++; h.w+=Math.log(e.hi/e.lo); } }
    o.H=Object.fromEntries(Object.entries(H).map(([k,h])=>[k,{cov:h.hit/h.n,covR:h.hitR/h.n,w:Math.exp(h.w/h.n)}]));
    // fiche du bloc
    document.getElementById('geoSeed').value='11'; menuConfig.seed='11'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0); G.budget=60e6; performStudy(null,'gravity'); const B=blocks.find(b=>!b.isOffshore && vipTruth(b)); selectedBlock=B.id; renderGeoPanel(B); o.panel=document.getElementById('geoPanel')?document.getElementById('geoPanel').textContent:document.body.textContent;
    o.noSimple=(()=>{ G.simple=true; const h=vipHtml(B); G.simple=false; return h; })(); const dry=(()=>{ const sv=B.dryHole; B.dryHole={}; const h=vipHtml(B); B.dryHole=sv; return h; })(); o.dry=dry;
    // déterminisme : même bloc, même résultat deux fois
    o.same = vipEstimate(B).p50===vipEstimate(B).p50;
    return o; });
  for(const k of ['grav','s2d','s3d','logs','core']) ok(r.H[k].cov>=0.85 && r.H[k].cov<=0.95, `niveau ${k} : l'intervalle à 90 % couvre la vérité dans ${(r.H[k].cov*100).toFixed(1)} % des cas, largeur moyenne ×${r.H[k].w.toFixed(1)}`);
  for(const k of ['grav','s2d','s3d','logs','core']) ok(r.H[k].covR>=0.85 && r.H[k].covR<=0.95, `niveau ${k} : réserves récupérables, couverture ${(r.H[k].covR*100).toFixed(1)} %`);
  ok(r.H.grav.w>r.H.s2d.w && r.H.s2d.w>r.H.s3d.w && r.H.s3d.w>r.H.logs.w,'l\'intervalle se resserre à mesure des études');
  ok(/Volume en place/.test(r.panel) && /9 fois sur 10 entre/.test(r.panel) && /(millions de barils|Gpc)/.test(r.panel),'la fiche du bloc affiche volume en place et intervalle');
  ok(r.noSimple==='' && r.dry==='','rien en mode simple ni sur un puits sec');
  ok(r.same,'estimation reproductible');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
