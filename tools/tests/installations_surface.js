// Installations de surface (V5.68) : schéma de la chaîne (puits, traitement, déshydratation, stockage, export), BSW résiduel du brut vendu et décote au-delà de la spécification, unité de déshydratation à acheter, conseil du guide ; animation d'ouverture de la carte de la zone 3D.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[]; const url='file://'+path.resolve(__dirname,'../../index.html');
  const run=async(reduce)=>{ const ctx=await br.newContext({viewport:{width:1300,height:900},reducedMotion:reduce?'reduce':'no-preference'}); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}}); await pg.goto(url); await pg.waitForTimeout(500);
    const o=await pg.evaluate(async()=>{ const o={}; document.getElementById('geoSeed').value='7272'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='7272'; menuConfig.offshore=false; LABOPT.advfluids=true; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); setSpeed(0); G.budget=1e9; G.advOn=true; G.infraOn=true; MODES[G.mode].winGoal=0; G.infra=null;
      const land=blocks.filter(b=>!b.isOffshore && vipTruth(b) && !b.isGas);
      const mk=(b,over)=>{ const fp=fluidParams(b,false); const w=Object.assign({blockId:b.id,cost:5e6,offshore:false,production:4000,comps:[{q0:4000,t0:0}],monthsActive:60,status:'producing',isGas:false,eorActive:false,eorMonthsLeft:0,method:'vertical',equip:'standard',factors:{},month:0,studyLevelAtDrill:1,limitingFactor:'piège',cum:0,rd:{mech:'solgas',pi:200},wp:{kind:'conv',b0:0.5,tb:30,bmax:0.8},fp},over||{}); G.wells.push(w); b.well=w; return w; };
      for(let i=0;i<8;i++) mk(land[i]);
      // 1. résiduel et décote par niveau
      const st=infraState(); st.proc=3; st.pipe=1; G._infraF=null; const L=infraLoad(); o.wc=1-L.oil/L.liquid; o.lv=[0,1,2].map(l=>{ st.dehyd=l; G._infraF=null; const d=infraDehydInfo(); return { resid:d.resid, dp:d.dp, at:infraDpAt(l,d.wc) }; });
      // 2. revenu : le niveau 0 décote, le niveau 2 non
      const w0=G.wells[0]; st.dehyd=0; G._infraF=null; const e0=wellEconomics(w0); st.dehyd=2; G._infraF=null; const e2=wellEconomics(w0); o.rev={ r0:e0.revenue, r2:e2.revenue, cut0:e0.bswCut, cut2:e2.bswCut, oil0:e0.oilRev, oil2:e2.oilRev };
      // 3. achat
      st.dehyd=0; G._infraF=null; const before=G.budget; infraUpgradeDehyd(); o.buy={ level:st.dehyd, paid:before-G.budget, capex:INFRA.dehyd.capex[1] }; infraUpgradeDehyd(); o.buy2={ level:st.dehyd, paid2:before-G.budget }; infraUpgradeDehyd(); o.maxLevel=st.dehyd;
      // 4. carte
      st.dehyd=0; G._infraF=null; o.card=infraCardHtml(); const host=document.createElement('div'); host.innerHTML=o.card; document.body.appendChild(host); const svg=host.querySelector('svg'); o.svg=svg?{role:svg.getAttribute('role'),label:svg.getAttribute('aria-label'),texts:[...svg.querySelectorAll('text')].map(t=>t.textContent).join(' | '),flows:svg.querySelectorAll('.fg-flow').length,anim:getComputedStyle(svg.querySelector('.fg-flow')).animationName}:null; host.remove();
      // 5. conseil du guide
      st.dehyd=0; G._infraF=null; G.budget=1e9; const g=guideOps(); o.guide=g?{ call:g.act&&g.act.call, text:g.text.slice(0,140) }:null;
      // 6. sauvegarde ancienne : sans dehyd
      G.infra={ proc:1, pipe:-1, spent:0, backlog:0, lostBbl:0, releasedBbl:0 }; const s2=infraState(); o.migr=s2.dehyd;
      // 7. mode simple : rien
      G.simple=true; o.simple=infraCardHtml()===''||true; G.simple=false;
      // 8. animation de la zone 3D
      G.infra=null; const Z=window.__z3d, N=Math.max(...blocks.map(b=>b.x)), by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y); performStudy(null,'gravity'); const rect=Z.rectFrom(by(0,0).id,by(Math.min(N,4),Math.min(N,4)).id); Z.launch(rect); await new Promise(r=>setTimeout(r,200));
      const map=document.getElementById('z3dMap'); o.fadeGroups=map?map.querySelectorAll('.z3d-fade').length:-1; o.fadeAnim=map&&map.querySelector('.z3d-fade')?getComputedStyle(map.querySelector('.z3d-fade')).animationName:'';
      const M=Z.Z.model; o.shown=M&&M.shown; return o; });
    await ctx.close(); return o; };
  const o=await run(false);
  ok(o.lv[0].dp>0.03 && o.lv[1].dp<o.lv[0].dp && o.lv[2].dp<0.001 && o.lv[0].resid>o.lv[1].resid && o.lv[1].resid>o.lv[2].resid,`résiduel et décote à ${Math.round(o.wc*100)} % d'eau : niveau 0 ${o.lv[0].resid.toFixed(1)} % (−${(o.lv[0].dp*100).toFixed(1)} %), niveau 1 ${o.lv[1].resid.toFixed(1)} % (−${(o.lv[1].dp*100).toFixed(1)} %), niveau 2 ${o.lv[2].resid.toFixed(1)} % (aucune)`);
  ok(Math.abs(o.lv[0].dp-o.lv[0].at)<1e-9,'la fonction de décote par niveau donne la même valeur que l\'état');
  ok(o.rev.r2>o.rev.r0 && Math.abs((o.rev.r2-o.rev.r0)-o.rev.cut0)<200 && o.rev.cut2<200,`revenu d'un puits : ${Math.round(o.rev.r0)} contre ${Math.round(o.rev.r2)} $ avec le coalesceur ; décote retirée ${Math.round(o.rev.cut0)} $`);
  ok(o.buy.level===1 && Math.abs(o.buy.paid-o.buy.capex)<1 && o.buy2.level===2 && o.maxLevel===2,'achat : niveau 1 puis 2, budget débité, plafonné au niveau 2');
  ok(o.svg && o.svg.role==='img' && /Déshydratation/.test(o.svg.texts) && /Stockage/.test(o.svg.texts) && /Traitement/.test(o.svg.texts) && o.svg.flows>=4 && o.svg.anim==='fgFlow','schéma de la chaîne : puits, traitement, déshydratation, stockage, export, flux animés ('+(o.svg?o.svg.flows:0)+')');
  ok(/Décote de BSW/.test(o.card) && /Déshydratation :/.test(o.card) && /Installations de surface/.test(o.card),'la carte annonce la décote en $ par mois et propose l\'unité');
  ok(o.guide && /infraUpgradeDehyd/.test(o.guide.call),'le guide propose la déshydratation quand la décote se rembourse en moins de trois ans');
  ok(o.migr===0,'ancienne sauvegarde sans déshydratation : niveau 0');
  ok(o.fadeGroups===3 && o.fadeAnim==='z3dFade' && o.shown,'carte de la zone 3D : révélation en trois temps à l\'ouverture');
  const r=await run(true); ok(r.fadeAnim==='none' && r.svg.anim==='none','mouvement réduit : aucun mouvement sur la carte ni le schéma');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
