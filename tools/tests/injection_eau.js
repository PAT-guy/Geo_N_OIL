// Injection d'eau, maintien de pression (V5.67) : l'eau produite réinjectée relève les réserves du bloc (selon le mécanisme de drainage), avance la percée d'eau (BSW), est partagée avec les puits de développement, s'affiche avec un schéma animé du balayage ; le plafond de V5.62 suit.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[]; const url='file://'+path.resolve(__dirname,'../../index.html');
  const run=async(reduce)=>{ const ctx=await br.newContext({viewport:{width:1300,height:900},reducedMotion:reduce?'reduce':'no-preference'}); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}}); await pg.goto(url); await pg.waitForTimeout(500);
    const o=await pg.evaluate(async()=>{ const o={}; document.getElementById('geoSeed').value='6161'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='6161'; menuConfig.offshore=false; LABOPT.advfluids=true; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); setSpeed(0); G.budget=1e9; G.advOn=true; MODES[G.mode].winGoal=0;
      const land=blocks.filter(b=>!b.isOffshore && vipTruth(b) && !b.isGas);
      const mk=(b,mech,over)=>{ const w=Object.assign({blockId:b.id,cost:5e6,offshore:false,production:3000,comps:[{q0:3000,t0:0}],monthsActive:40,status:'producing',isGas:false,eorActive:false,eorMonthsLeft:0,method:'vertical',equip:'standard',factors:{},month:0,studyLevelAtDrill:1,limitingFactor:'piège',cum:0,rd:{mech,pi:200},wp:{kind:'conv',b0:0.4,tb:60,bmax:0.8},fp:fluidParams(b,false)},over||{}); G.wells.push(w); b.well=w; return w; };
      // 1. relèvement des réserves selon le mécanisme
      o.up={}; for(const [i,mech] of [[0,'solgas'],[1,'gascap'],[2,'aquifer']]){ const b=land[i]; b.__vipR=undefined; const base=vipReservesGame(b), w=mk(b,mech); const before=vipReservesGame(b); w.maint=true; w.maintSince=40; const after=vipReservesGame(b); o.up[mech]={ ratio:after/before, same:before===base, fn:maintUplift(b) }; }
      // 2. percée d'eau : égale avant le début, plus précoce après, sans saut
      const bw=land[3]; const w3=mk(bw,'solgas',{monthsActive:0}); const series=[]; for(let t=0;t<=120;t+=2){ w3.monthsActive=t; w3.maint=false; const a=wellBsw(w3); w3.maint=true; w3.maintSince=20; series.push([t,a,wellBsw(w3)]); }
      o.bsw={ before:series.filter(s=>s[0]<=20).every(s=>Math.abs(s[1]-s[2])<1e-9), later:series.filter(s=>s[0]>=50&&s[0]<=90).every(s=>s[2]>=s[1]-1e-9), gap:Math.max(...series.map(s=>s[2]-s[1])), jump:Math.max(...series.slice(1).map((s,i)=>Math.abs((s[2]-s[1])-(series[i][2]-series[i][1])))), end:series[series.length-1][2], endBase:series[series.length-1][1] };
      // 3. achat et fiche
      const bp=land[4]; const wp=mk(bp,'solgas',{monthsActive:30, wp:{kind:'conv',b0:0.5,tb:60,bmax:0.8}}); G.budget=1e9; const before=G.budget; maintBuy(bp.id); o.bought=!!wp.maint && wp.maintSince===30 && before-G.budget>=MAINT.capex-1; o.rows=wellPressureRows(wp);
      const host=document.createElement('div'); host.id='tmpHost'; host.innerHTML=o.rows; document.body.appendChild(host); const front=host.querySelector('.fg-front'); o.front=!!front; o.frontAnim=front?getComputedStyle(front).animationName:''; o.frontT=front?getComputedStyle(front).transform:''; host.remove();
      // 4. partage avec un puits de développement et plafond relevé
      const bd=land[5]; bd.__vipR=undefined; const w1=mk(bd,'solgas'), w2=Object.assign({},w1,{production:2000,comps:[{q0:2000,t0:0}]}); G.wells.push(w2); bd.cumProd=0; const R0=vipReservesGame(bd); w1.maint=true; w1.maintSince=40; o.shared=vipReservesGame(bd)/R0; bd.cumProd=R0*1.1; o.capHolds=vipReservesGame(bd)>bd.cumProd;
      // 5. aquifère et frac : pas d'effet inattendu
      const bf=land[6]; const wf=mk(bf,'tight'); wf.maint=true; o.tight=maintUplift(bf);
      return o; });
    await ctx.close(); return o; };
  const o=await run(false);
  ok(o.up.solgas.same && Math.abs(o.up.solgas.ratio-1.375)<0.01 && Math.abs(o.up.gascap.ratio-1.20)<0.01 && Math.abs(o.up.aquifer.ratio-1.075)<0.01,`réserves relevées : gaz dissous ×${o.up.solgas.ratio.toFixed(3)}, chapeau de gaz ×${o.up.gascap.ratio.toFixed(3)}, aquifère ×${o.up.aquifer.ratio.toFixed(3)}`);
  ok(o.bsw.before && o.bsw.later && o.bsw.gap>0.03,`percée d'eau : identique avant le maintien, plus haute après (écart maximal ${(o.bsw.gap*100).toFixed(1)} points de BSW)`); ok(o.bsw.jump<0.03,`transition étalée, pas de saut (variation de l'écart au plus ${(o.bsw.jump*100).toFixed(1)} point par pas de 2 mois)`); ok(o.bsw.end>o.bsw.endBase,`BSW final ${(o.bsw.end*100).toFixed(0)} % contre ${(o.bsw.endBase*100).toFixed(0)} % sans injection`);
  ok(o.bought && /réserves ×1[,.]3[78]/.test(o.rows) && /percée d'eau/.test(o.rows),'achat : budget débité ('+o.bought+'), date de début enregistrée, fiche avec réserves et percée : '+o.rows.replace(/<[^>]+>/g,' ').slice(0,120));
  ok(o.front && o.frontAnim==='fgFront','schéma animé du balayage dans la fiche du puits');
  ok(Math.abs(o.shared-1.375)<0.01 && o.capHolds,'les puits de développement du bloc partagent les réserves relevées, le plafond suit ('+o.shared.toFixed(3)+')'); ok(o.tight===1,'pas d\'effet sur un puits en épuisement (shale)');
  const r=await run(true); ok(r.front && r.frontAnim==='none' && /matrix\(0\.55|matrix\(0.55/.test(r.frontT) || r.frontAnim==='none','mouvement réduit : le schéma reste fixe ('+r.frontT+')');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
