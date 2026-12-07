// Catalogue de données des voisins (V5.75) : zones le long des bords de la carte, disponibilité selon la maturité du bassin (parfois rien à vendre), anti-sélection (le voisin garde ses meilleurs blocs), sismique 2D retraitée plus bruitée qu'un levé neuf, rapports régionaux à large erreur, achat unique, prix, sauvegarde, anglais.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[];
  const run=async(lang)=>{ const pg=await br.newPage({viewport:{width:1300,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript((l)=>{try{localStorage.setItem('geoexplorer_lang',l);localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}},lang);
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500); return pg; };
  const pg=await run('fr');
  const r=await pg.evaluate(async()=>{ const o={}; const start=async(bs,sd,g)=>{ G.dataCat=null; document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.seed=sd; menuConfig.gridSize=g||12; labOptLaunch(); await new Promise(r=>setTimeout(r,150)); setSpeed(0); G.budget=1e9; };
    // 1. disponibilité par maturité : 24 graines par bassin
    o.avail={}; for(const bs of ['paris','helium']){ let empty=0, zones=0; for(let i=1;i<=24;i++){ await start(bs,String(100+i)); const c=dataCatalog(); if(!c.zones.length) empty++; zones+=c.zones.length; } o.avail[bs]={ empty:empty/24, zones:zones/24 }; }
    // 2. déterminisme et anti-sélection (Paris, 24 graines)
    let offered=0, offeredN=0, band=0, bandN=0, det=true;
    for(let i=1;i<=24;i++){ await start('paris',String(100+i)); const c1=JSON.stringify(dataCatalog().zones); G.dataCat=null; const c2=JSON.stringify(dataCatalog().zones); if(c1!==c2) det=false;
      const g=G.gridSize, ids=new Set(); dataCatalog().zones.forEach(z=>z.ids.forEach(id=>ids.add(id)));
      const depthMax=Math.max(1,...dataCatalog().zones.map(z=>z.depth)), inBand=b=>Math.min(b.x,b.y,g-1-b.x,g-1-b.y) < depthMax;
      blocks.forEach(b=>{ if(inBand(b)){ band+=b.trueProbability; bandN++; } if(ids.has(b.id)){ offered+=b.trueProbability; offeredN++; } }); }
    o.det=det; o.sel={ offered:offered/Math.max(1,offeredN), band:band/Math.max(1,bandN), n:offeredN };
    // 3. achats sur une carte avec au moins une zone
    let seed=null; for(let i=1;i<=40;i++){ await start('paris',String(500+i)); if(dataCatalog().zones.length>=1 && dataCatalog().zones[0].ids.length>=6){ seed=String(500+i); break; } }
    await start('paris',seed); const z=dataCatalog().zones[0], zb=z.ids.map(id=>blocks[id]), um=uncertaintyMult();
    o.zone={ n:z.ids.length, vint:z.vint };
    const normal=zb.reduce((t,b)=>t+STUDIES.seismic2d.cost*(b.isOffshore?STUDIES.seismic2d.offMult:1),0), price=dataZonePrice(z,'seis'); o.price={ ratio:price/normal };
    const b0=G.budget; dataBuy(z.id,'seis'); o.spent=b0-G.budget; o.priceExp=price;
    o.seis={ all:zb.every(b=>b.studies.some(s=>s.type==='seismic2d'&&s.purchased)), lvl:zb.every(b=>b.studyLevel>=2), depthErr:zb[0].estimate.depthErr, expect:220*um*z.vint, est:zb.every(b=>b.estimate && b.estimate.depth!==undefined) };
    const b1=G.budget; dataBuy(z.id,'seis'); o.rebuy=(b1===G.budget);
    const err=zb.map(b=>Math.abs(b.estimate.depth-b.topOfReservoir)); o.err={ mean:err.reduce((a,x)=>a+x,0)/err.length, max:Math.max(...err), limit:220*um*z.vint*1.2 };
    const depthBefore=zb.map(b=>b.estimate.depth); dataBuy(z.id,'ctx');
    o.ctx={ all:zb.every(b=>b.studies.some(s=>s.type==='geocontext')), quality:zb.every(b=>b.estimate.quality!==undefined && b.estimate.qualErr>=15), mat:zb.every(b=>b.estimate.maturityClass), depthKept:zb.every((b,i)=>b.estimate.depth===depthBefore[i]) };
    // une carte sans achat de sismique : les rapports donnent une profondeur grossière
    await start('paris',seed); dataBuy(dataCatalog().zones[0].id,'ctx'); const zc=dataCatalog().zones[0].ids.map(id=>blocks[id]); o.ctxOnly={ depth:zc.every(b=>b.estimate.depth!==undefined), err:zc[0].estimate.depthErr, lvl:Math.max(...zc.map(b=>b.studyLevel)) };
    // budget insuffisant
    await start('paris',seed); G.budget=1; const z2=dataCatalog().zones[0]; dataBuy(z2.id,'seis'); o.poor=!z2.bought.seis && blocks[z2.ids[0]].studies.length===0;
    // sauvegarde
    await start('paris',seed); G.budget=1e9; dataBuy(dataCatalog().zones[0].id,'ctx'); const pl=JSON.parse(JSON.stringify(buildPayload().G.dataCat)); o.saved=!!pl.zones[0].bought.ctx && pl.zones[0].ids.length===dataCatalog().zones[0].ids.length;
    // fiche des études et fenêtre
    selectedBlock=dataCatalog().zones[0].ids[0]; renderStudiesPanel(blocks[selectedBlock]); o.card=/Données des voisins/.test(document.getElementById('studiesContent').innerText);
    dataOpen(); o.modal=/Zone/.test(document.getElementById('dataModal').innerText) && !!document.querySelector('#dataModal svg'); dataClose();
    // bloc hors zone
    const outside=blocks.find(b=>!dataZoneOf(b)); renderStudiesPanel(outside); o.outside=/(Hors catalogue|Bloc gardé par le voisin)\. Zone la plus proche/.test(document.getElementById('studiesContent').innerText);
    // mode simple : pas de carte
    G.simple=true; renderStudiesPanel(outside); o.simple=!/Données des voisins/.test(document.getElementById('studiesContent').innerText); G.simple=false;
    return o; });
  console.log(JSON.stringify(r));
  ok(r.avail.paris.empty<=0.25 && r.avail.paris.zones>=1.3, 'Paris (mature) : peu de graines sans rien à vendre ('+Math.round(r.avail.paris.empty*100)+' %, '+r.avail.paris.zones.toFixed(1)+' zones en moyenne)');
  ok(r.avail.helium.empty>=0.4 && r.avail.helium.zones<=0.8, 'hélium (frontière) : souvent rien à vendre ('+Math.round(r.avail.helium.empty*100)+' %, '+r.avail.helium.zones.toFixed(1)+' zones en moyenne)');
  ok(r.det, 'catalogue déterministe pour une graine');
  ok(r.sel.n>100 && r.sel.offered < r.sel.band-0.01, 'anti-sélection : probabilité réelle moyenne des blocs vendus '+r.sel.offered.toFixed(3)+' contre '+r.sel.band.toFixed(3)+' dans les bandes de bord ('+r.sel.n+' blocs)');
  ok(r.price.ratio>0.4 && r.price.ratio<0.5, 'sismique achetée à 45 % du prix neuf ('+r.price.ratio.toFixed(2)+')');
  ok(Math.abs(r.spent-r.priceExp)<1, 'budget débité du prix annoncé ('+Math.round(r.spent)+')');
  ok(r.seis.all && r.seis.lvl && r.seis.est, 'sismique 2D : tous les blocs de la zone couverts, niveau 2, profondeur estimée');
  ok(Math.abs(r.seis.depthErr-r.seis.expect)<0.01, 'erreur de pointé de la sismique ancienne : '+r.seis.depthErr.toFixed(0)+' m (neuf : 220 m, millésime × '+r.zone.vint+')');
  ok(r.err.max<=r.err.limit+1 && r.err.mean>0, 'écarts au vrai toit bornés ('+Math.round(r.err.mean)+' m en moyenne, '+Math.round(r.err.max)+' m au plus)');
  ok(r.rebuy, 'achat unique : un second achat ne débite rien');
  ok(r.ctx.all && r.ctx.quality && r.ctx.mat && r.ctx.depthKept, 'rapports régionaux : qualité (large erreur), maturité, et la sismique reste prioritaire pour la profondeur');
  ok(r.ctxOnly.depth && r.ctxOnly.err>300 && r.ctxOnly.lvl===1, 'rapports seuls : profondeur grossière ('+Math.round(r.ctxOnly.err)+' m), niveau 1');
  ok(r.poor, 'budget insuffisant : rien acheté');
  ok(r.saved, 'le catalogue et les achats sont dans la sauvegarde');
  ok(r.card && r.modal, 'fiche du bloc et fenêtre du catalogue (avec la carte des zones)');
  ok(r.outside, 'bloc hors zone : « Hors catalogue » avec la zone la plus proche (V5.149, ancien texte « Aucune donnée proposée »)');
  ok(r.simple, 'mode simple : pas de carte du catalogue');
  // anglais
  const pe=await run('en');
  const t=await pe.evaluate(async()=>{ document.getElementById('geoSeed').value='503'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='503'; menuConfig.gridSize=12; labOptLaunch(); await new Promise(r=>setTimeout(r,200)); setSpeed(0); G.budget=1e9; const c=dataCatalog(); if(!c.zones.length) return null; selectedBlock=c.zones[0].ids[0]; renderStudiesPanel(blocks[selectedBlock]); dataOpen(); dataBuy(c.zones[0].id,'seis'); return document.getElementById('studiesContent').innerText+'\n'+document.getElementById('dataModal').innerText; });
  ok(t===null || (!/(Données|Sismique|Rapports|Zone Nord|bande|Acheter|voisin)/.test(t) && /Neighbour/.test(t)), 'anglais : aucun reste de français dans la fiche et la fenêtre');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
