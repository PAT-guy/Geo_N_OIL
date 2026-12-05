// V5.100 : consulter les données voisines achetées (tableau par bloc ; coupe sismique tracée à travers la zone).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1300,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    let seed=null; for(let i=1;i<=60 && !seed;i++){ G.dataCat=null; document.getElementById('geoSeed').value=String(500+i); menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed=String(500+i); menuConfig.gridSize=12; labOptLaunch(); await wait(500); setSpeed(0); const c=dataCatalog(); if(c.zones.length && c.zones[0].ids.length>=6) seed=i; }
    G.budget=1e9; const z=dataCatalog().zones[0]; dataOpen();
    o.noBtnBefore = !document.getElementById('dataModal').innerHTML.includes('dataView(');
    dataBuy(z.id,'seis'); dataBuy(z.id,'ctx');
    o.btns = (document.getElementById('dataModal').innerHTML.match(/dataView\(/g)||[]).length;
    dataView(z.id,'seis'); const hs=document.getElementById('dataModal').innerHTML; o.rowsSeis=(hs.match(/dataViewPick/g)||[]).length; o.hasCoupe=hs.includes('dataViewSection');
    dataView(z.id,'ctx'); const hc=document.getElementById('dataModal').innerHTML; o.rowsCtx=(hc.match(/dataViewPick/g)||[]).length; o.hasCoupeCtx=hc.includes('dataViewSection'); o.n=z.ids.length;
    dataViewBack(); o.back = document.getElementById('dataModal').innerHTML.includes('dataBuy') || document.getElementById('dataModal').innerHTML.includes('dataView(');
    dataViewSection(z.id); o.secSet = G.sectionA!=null && G.sectionB!=null && G.sectionA!==G.sectionB; o.closed = !document.getElementById('dataModal').classList.contains('open');
    dataOpen(); dataView(z.id,'ctx'); dataViewPick(z.ids[0]); o.sel = selectedBlock===z.ids[0];
    return o; });
  console.log(JSON.stringify(R));
  ok(R.noBtnBefore,'pas de bouton Consulter avant achat');
  ok(R.btns===2,'un bouton Consulter par pack acheté');
  ok(R.rowsSeis===R.n && R.hasCoupe,'sismique : une ligne par bloc et bouton de coupe');
  ok(R.rowsCtx===R.n && !R.hasCoupeCtx,'rapports : une ligne par bloc, pas de coupe');
  ok(R.back,'retour au catalogue');
  ok(R.secSet && R.closed,'la coupe est tracée à travers la zone et le catalogue se ferme');
  ok(R.sel,'cliquer un bloc le sélectionne');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
