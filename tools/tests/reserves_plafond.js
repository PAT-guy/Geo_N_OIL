// Réserves récupérables du bloc (V5.62) : la production cumulée des puits conventionnels d'un bloc (initial, développement) est plafonnée par ses réserves réelles ; un bloc vidé s'arrête ; ni plafond en frac, en mode simple, ni pour hydrogène et hélium ; échelle : un puits type récupère de l'ordre du quart des réserves médianes.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const o={}; menuConfig.mode='expert'; menuConfig.gridSize=14; document.getElementById('geoSeed').value='9090'; menuConfig.seed='9090'; menuConfig.basinType='paris'; menuConfig.offshore=false; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); setSpeed(0); G.budget=1e9; G.price=80; MODES[G.mode].winGoal=0;
    const land=blocks.filter(b=>!b.isOffshore && vipTruth(b) && !b.isGas), mk=(b,over)=>{ const w=Object.assign({blockId:b.id,cost:5e6,offshore:false,production:3000,comps:[{q0:3000,t0:0}],monthsActive:0,status:'producing',isGas:false,eorActive:false,eorMonthsLeft:0,method:'vertical',equip:'standard',factors:{},month:0,studyLevelAtDrill:1,limitingFactor:'piège'},over||{}); G.wells.push(w); b.well=w; return w; };
    // 1. plafond : réserves de 20 000 barils, puits à 3 000 barils/mois
    const A=land[0]; A.__vipR=20000; const wA=mk(A); const wB=mk(A,{production:2000,comps:[{q0:2000,t0:0}]}); for(let i=0;i<14;i++) monthTick();
    o.cumA=A.cumProd||0; o.stA=wA.status; o.stB=wB.status;
    // 2. frac : pas de plafond
    const F=land[1]; F.__vipR=1000; const wF=mk(F,{method:'frac',production:9000,comps:[{q0:9000,t0:0}]}); for(let i=0;i<3;i++) monthTick(); o.fracCum=F.cumProd||0; o.fracSt=wF.status;
    // 3. mode simple : pas de plafond ni de compteur
    G.simple=true; const S=land[2]; S.__vipR=500; const wS=mk(S); for(let i=0;i<3;i++) monthTick(); G.simple=false; o.simpleCum=S.cumProd||0; o.simpleSt=wS.status;
    // 4. échelle : un puits type contre les réserves médianes
    const eur=land.slice(3,60).map(b=>{ b.__vipR=undefined; return vipWellEur(b)/vipReservesGame(b); }).filter(x=>isFinite(x)).sort((a,b)=>a-b); o.ratioMed=eur[Math.floor(eur.length/2)];
    return o; });
  ok(r.cumA<=20000+1 && r.cumA>=19000,'cumul du bloc plafonné aux réserves : '+Math.round(r.cumA)+' sur 20 000');
  ok(r.stA==='depleted' && r.stB==='depleted','les deux puits du bloc (initial et développement) s\'arrêtent quand le piège est vidé');
  ok(r.fracCum===0 && r.fracSt==='producing','puits frac : ni plafond ni compteur');
  ok(r.simpleCum===0 && r.simpleSt==='producing','mode simple : ni plafond ni compteur');
  ok(r.ratioMed>0.1 && r.ratioMed<0.6,'échelle : un puits type récupère '+(r.ratioMed*100).toFixed(0)+' % des réserves médianes du bloc (cible 10 à 60 %)');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
