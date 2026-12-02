// Performance de la lame mince (V5.76) : le calcul restructuré (structure retenue réutilisée, écoulement sur la liste des pixels du réseau) donne EXACTEMENT les mêmes lames qu'avant (empreintes de 7 roches mesurées avant V5.76), les images d'animation du chemin rapide sont identiques pixel pour pixel à l'image complète, elles sont beaucoup plus rapides, et l'ouverture depuis le bouton affiche un message avant de calculer.
const { chromium } = require('playwright'); const path = require('path');
// empreintes mesurées sur la version V5.75 : S (nature des pixels), gid (grains), flux, fluides, rang des hydrocarbures, statistiques
const REF=[{"conn":0.999962,"keff":0.228500398,"nPore":26624,"nSpan":26623,"comps":2,"hS":30416173,"hG":442816149,"hF":2220646340,"hFl":3256030773,"hR":1281958639,"rough":0.3},{"conn":0.998846,"keff":0.166099659,"nPore":22528,"nSpan":22502,"comps":3,"hS":4113347517,"hG":1745420893,"hF":2259018546,"hFl":369033877,"hR":44819377,"rough":0.3},{"conn":0.797363,"keff":0.057506139,"nPore":18432,"nSpan":14697,"comps":49,"hS":1260337845,"hG":573736149,"hF":1931119189,"hFl":537247541,"hR":898489797,"rough":0.590625},{"conn":0.771973,"keff":0.016581372,"nPore":14336,"nSpan":11067,"comps":50,"hS":3543826661,"hG":414167341,"hF":2761085743,"hFl":3847109285,"hR":3522799202,"rough":0.31875},{"conn":0,"keff":0,"nPore":11264,"nSpan":0,"comps":128,"hS":2585157461,"hG":949527237,"hF":1119739333,"hFl":2921029693,"hR":412083453,"rough":0.3},{"conn":0,"keff":0,"nPore":8192,"nSpan":0,"comps":141,"hS":1235684149,"hG":423669109,"hF":1119739333,"hFl":905703101,"hR":3425528783,"rough":0.3},{"conn":0,"keff":0,"nPore":5120,"nSpan":0,"comps":113,"hS":3671111789,"hG":819562957,"hF":1119739333,"hFl":2318216613,"hR":898489797,"rough":0.6}];
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:1300,height:900}}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='77'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='77'; menuConfig.gridSize=14; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
    const cands=blocks.filter(b=>!b.inSalt&&!b.isOffshore&&b.horizons.find(h=>h.role==='reservoir')); const out=[]; let t=0;
    const cases=[ {perm:300,por:26,g:'Grossier (0.5-2mm)',c:'Siliceux',s:'Bien classé',hc:60,rti:'Huile'}, {perm:40,por:22,g:'Moyen (0.25-0.5mm)',c:'Calcitique',s:'Modérément classé',hc:30,rti:'Gaz'}, {perm:8,por:18,g:'Moyen (0.25-0.5mm)',c:'Argileux',s:'Mal classé',hc:0}, {perm:2,por:14,g:'Fin (0.1-0.25mm)',c:'Siliceux',s:'Bien classé',hc:50}, {perm:0.3,por:11,g:'Fin (0.1-0.25mm)',c:'Calcitique',s:'Mal classé',hc:70}, {perm:0.07,por:8,g:'Fin (0.1-0.25mm)',c:'Argileux',s:'Mal classé',hc:40}, {perm:0.01,por:5,g:'Fin (0.1-0.25mm)',c:'Siliceux',s:'Mal classé',hc:0} ];
    const hash=a=>{ let h=2166136261>>>0; for(let i=0;i<a.length;i++){ h^=(a[i]*1000)|0; h=Math.imul(h,16777619)>>>0; } return h; };
    cases.forEach((c,i)=>{ const b=cands[i]; b.estimate=b.estimate||{}; b.estimate.core={ porosity:c.por, permeability:c.perm, vshale:12, grain:c.g, cement:c.c, sorting:c.s, hcSaturation:c.hc?String(c.hc):null, rti:c.rti||null }; const t0=performance.now(); lmOpen(b.id); t+=performance.now()-t0; const L=LM.L, st=L.stats;
      out.push({ conn:+st.conn.toFixed(6), keff:+st.keff.toFixed(9), nPore:st.nPore, nSpan:st.nSpan, comps:st.comps, hS:hash(L.S), hG:hash(L.gid), hF:hash(L.flux), hFl:hash(L.fluid), hR:hash(L.hcRank), rough:+LM.P.rough.toFixed(6) }); window['__b'+i]=b.id; });
    const o={ out, ms:Math.round(t) };
    // images d'animation : chemin rapide identique à l'image complète
    lmOpen(window.__b1); const cv=document.getElementById('lmCanvas'); o.same=[];
    for(const [m,a] of [['flow',{t:0}],['flow',{t:0.37}],['flow',{t:0.81}],['fluid',{prog:0}],['fluid',{prog:0.3}],['fluid',{prog:0.74}],['fluid',{prog:1}]]){ lmPaint(cv,LM.L,LM.P,m,{...a,full:true}); const full=cv.toDataURL(); lmPaint(cv,LM.L,LM.P,m,a); const fast=cv.toDataURL(); o.same.push(full===fast); }
    // vitesse : rapport image complète / image rapide
    const T=(f,n)=>{ const t0=performance.now(); for(let i=0;i<n;i++) f(i); return (performance.now()-t0)/n; };
    o.speed={ flowFast:T(i=>lmPaint(cv,LM.L,LM.P,'flow',{t:i/40}),30), flowFull:T(i=>lmPaint(cv,LM.L,LM.P,'flow',{t:i/40,full:true}),6), fluidFast:T(i=>lmPaint(cv,LM.L,LM.P,'fluid',{prog:(i%40)/40}),30), fluidFull:T(i=>lmPaint(cv,LM.L,LM.P,'fluid',{prog:(i%40)/40,full:true}),6) };
    // ouverture depuis le bouton : message tout de suite, lame ensuite
    lmClose(); document.getElementById('lmText').textContent=''; lmOpenSoon(window.__b0); o.soon={ shown:document.getElementById('lmModal').style.display==='flex', msg:document.getElementById('lmText').textContent };
    await new Promise(r=>setTimeout(r,2500)); o.soonAfter={ msg:document.getElementById('lmText').textContent, st:LM.b && LM.b.id===window.__b0 };
    // bloc sans carotte : le bouton n'ouvre rien
    lmClose(); const nb=blocks.find(b=>!b.estimate||!b.estimate.core); lmOpenSoon(nb.id); o.none=document.getElementById('lmModal').style.display!=='flex';
    return o; });
  console.log(JSON.stringify(r.speed), 'ouverture 7 roches :', r.ms, 'ms');
  r.out.forEach((x,i)=>ok(JSON.stringify(x)===JSON.stringify(REF[i]), 'roche '+(i+1)+' : lame et statistiques identiques à V5.75'+(JSON.stringify(x)===JSON.stringify(REF[i])?'':' '+JSON.stringify(x))));
  ok(r.same.every(Boolean), 'images d\'animation du chemin rapide identiques à l\'image complète (7 instants)');
  ok(r.speed.flowFull/r.speed.flowFast >= 4, 'écoulement : image rapide '+r.speed.flowFast.toFixed(2)+' ms contre '+r.speed.flowFull.toFixed(2)+' ms (x'+(r.speed.flowFull/r.speed.flowFast).toFixed(0)+')');
  ok(r.speed.fluidFull/r.speed.fluidFast >= 4, 'fluides : image rapide '+r.speed.fluidFast.toFixed(2)+' ms contre '+r.speed.fluidFull.toFixed(2)+' ms (x'+(r.speed.fluidFull/r.speed.fluidFast).toFixed(0)+')');
  ok(r.ms < 3500, 'ouverture de 7 lames en '+r.ms+' ms (avant V5.76 : environ 4 900 ms sur la même machine)');
  ok(r.soon.shown && /Calcul|Computing/.test(r.soon.msg), 'bouton : la fenêtre s\'ouvre tout de suite avec « '+r.soon.msg+' »');
  ok(r.soonAfter.st && !/Calcul|Computing/.test(r.soonAfter.msg), 'bouton : la lame est affichée ensuite');
  ok(r.none, 'bloc sans carotte : rien ne s\'ouvre');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
