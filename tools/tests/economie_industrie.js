// V5.98 : correctifs de l'économie de l'industrie. Coût des services retardé sur le brut (moyenne mobile sur 9 mois, tous modes), couverture avec prime, stockage payant, gaz à bruit propre
// (ces trois derniers seulement en mode Finance), déterminisme (flux aléatoire à part pour le gaz).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:1280,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const start=async(fin)=>{ document.getElementById('geoSeed').value='31'; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.gridSize=12; menuConfig.offshore=false; menuConfig.financeMode=fin; labOptLaunch(); await wait(700); setSpeed(0); G.budget=1e9; checkEndConditions=function(){}; };
    await start(true);
    o.fin=G.financeMode;
    // 1. retard du coût des services
    G.price=80; G.svcPrice=80; const f0=drillCostFactor(); G.price=120; const instant=DRILL_COST_LEVEL*Math.min(1.5,Math.pow(120/80,0.6)); stepPrice(); o.svc1=G.svcPrice; o.priceNow=G.price; o.f1=drillCostFactor(); o.instant=instant; o.f0=f0;
    for(let i=0;i<40;i++){ G.price=120; stepPrice(); } o.svc40=G.svcPrice;
    // 2. couverture avec prime
    activateHedge(12, 80); o.h12=G.hedgeContract.lockedPrice; activateHedge(6, 80); o.h6=G.hedgeContract.lockedPrice; activateHedge(24, 80); o.h24=G.hedgeContract.lockedPrice;
    G.hedgeContract=null;
    // 3. stockage payant
    G.wells=[]; G.drilling=[]; G.loans=[]; G.stock=0; monthTick(); const op0=G.lastOpex; G.stock=50000; monthTick(); o.stockCost=G.lastOpex-op0;
    G.stock=0;
    // 4. gaz à bruit propre (Finance) : varie, borné, déterministe
    G.gasIdx=1; const seq=[]; for(let i=0;i<30;i++){ G.month=100+i; stepPrice(); seq.push(+G.gasIdx.toFixed(4)); } o.gasSeq=seq;
    G.gasIdx=1; const seq2=[]; for(let i=0;i<30;i++){ G.month=100+i; stepPrice(); seq2.push(+G.gasIdx.toFixed(4)); } o.gasSame=JSON.stringify(seq)===JSON.stringify(seq2);
    o.gasNet = gasNetPrice(); o.gasNetRef = Math.max(0, G.price*0.18*G.gasIdx*FLUID.gasShare - FLUID.gasProc);
    // hors Finance : indice figé à 1, prix du gaz inchangé
    await start(false); o.fin2=G.financeMode; G.gasIdx=1; for(let i=0;i<10;i++){ G.month=50+i; stepPrice(); } o.gasIdxOff=G.gasIdx; o.gasNetOff=gasNetPrice(); o.gasNetOffRef=Math.max(0, G.price*0.18*FLUID.gasShare - FLUID.gasProc);
    G.price=100; G.svcPrice=60; o.lagOff = drillCostFactor() < DRILL_COST_LEVEL*Math.pow(100/80,0.6);
    return o; });
  console.log(JSON.stringify(R));
  ok(R.fin===true && R.fin2===false,'parties Finance et hors Finance bien lancées');
  ok(R.svc1>80 && R.svc1<80+(R.priceNow-80)/5 && R.f1<R.instant && R.f1>=R.f0,'le coût de forage ne suit pas le brut d\'un coup (svc '+R.svc1.toFixed(1)+' pour un brut à '+R.priceNow.toFixed(1)+')');
  ok(R.svc40>108 && R.svc40<=121,'après 40 mois il a rattrapé le brut : '+R.svc40.toFixed(1));
  ok(R.lagOff,'le retard vaut aussi hors Finance (service à 60 $, brut à 100 $ : coût sous le coût instantané)');
  ok(Math.abs(R.h6-77.6)<0.01 && Math.abs(R.h12-76)<0.01 && Math.abs(R.h24-73.6)<0.01,'prime de couverture : 6 mois '+R.h6+', 12 mois '+R.h12+', 24 mois '+R.h24);
  ok(Math.abs(R.stockCost-20000)<1,'stockage : 50 000 barils coûtent 20 000 $ par mois ('+R.stockCost+')');
  const mn=Math.min(...R.gasSeq), mx=Math.max(...R.gasSeq);
  ok(mn>=0.7 && mx<=1.4 && mx-mn>0.05,'indice du gaz borné et vivant : de '+mn+' à '+mx);
  ok(R.gasSame,'même séquence du gaz à graine égale');
  ok(Math.abs(R.gasNet-R.gasNetRef)<1e-9,'le prix net du gaz suit l\'indice');
  ok(R.gasIdxOff===1 && Math.abs(R.gasNetOff-R.gasNetOffRef)<1e-9,'hors Finance : gaz inchangé');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
