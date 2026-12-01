// Voisinage de frac (V5.60) : qualité frac interpolée des blocs voisins d'un puits frac, intervalle à 90 % honnête (validation sur 96 mondes et trois densités de puits), fiche du bloc, rien en mode simple ni sur un bloc déjà foré en frac.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const H={}, o={};
    for(const seed of ['11','22','33','44']) for(const basin of ['permian','paris','aquitaine','rift']) for(const frac of [0.05,0.12,0.25]){ menuConfig.mode='expert'; menuConfig.gridSize=20; document.getElementById('geoSeed').value=seed; menuConfig.seed=seed; menuConfig.basinType=basin; labOptLaunch(); await new Promise(r=>setTimeout(r,300)); setSpeed(0);
      const good=blocks.filter(b=>!b.isOffshore && shaleTrue(b).q>0 && !['absent','coal','offshore'].includes(shaleTrue(b).why)); const rng=makeRng(seedToInt(seed+basin+frac)); const meas=good.filter(()=>rng()<frac); if(meas.length<2) continue; meas.forEach(b=>{ b.fracInfo={...shaleTrue(b),lat:2000,ip:0}; }); GS_SURF_CACHE={};
      const h=(H[frac]=H[frac]||{n:0,hit:0}); for(const b of good){ if(b.fracInfo) continue; const k=gsKrig(b,'f'); if(!k) continue; h.n++; if(Math.abs(shaleTrue(b).q-k.m)<=1.645*k.sd) h.hit++; } }
    o.H=Object.fromEntries(Object.entries(H).map(([k,h])=>[k,{n:h.n,cov:h.hit/h.n}]));
    // fiche
    document.getElementById('geoSeed').value='11'; menuConfig.seed='11'; menuConfig.basinType='permian'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
    const good=blocks.filter(b=>!b.isOffshore && shaleTrue(b).q>0 && !['absent','coal','offshore'].includes(shaleTrue(b).why)); const W=good[30]; W.fracInfo={...shaleTrue(W),lat:2000,ip:123};
    const nb=good.find(b=>b!==W && Math.hypot(b.x-W.x,b.y-W.y)>0 && Math.hypot(b.x-W.x,b.y-W.y)<=2.2); selectedBlock=nb.id; renderGeoPanel(nb); o.panel=document.body.textContent;
    o.noSimple=(()=>{ G.simple=true; const h=fracNeighHtml(nb); G.simple=false; return h; })(); o.self=fracNeighHtml(W); o.far=(()=>{ const f=blocks.filter(b=>!b.isOffshore && Math.hypot(b.x-W.x,b.y-W.y)>14)[0]; return f? fracNeighHtml(f):'x'; })();
    return o; });
  for(const k of Object.keys(r.H)) ok(r.H[k].cov>=0.85 && r.H[k].cov<=0.95,`densité ${k} : l'intervalle à 90 % couvre ${(r.H[k].cov*100).toFixed(1)} % des blocs (${r.H[k].n})`);
  ok(/Voisinage de frac/.test(r.panel) && /Qualité frac interpolée/.test(r.panel) && /9 fois sur 10 entre/.test(r.panel) && /Puits frac le plus proche/.test(r.panel),'fiche du bloc voisin : qualité, intervalle, puits le plus proche');
  ok(r.noSimple==='' && r.self==='','rien en mode simple, ni sur le bloc déjà foré en frac');
  ok(r.far==='' || r.far==='x','trop loin d\'un puits frac : rien d\'affiché (l\'interpolation n\'en sait presque rien)');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
