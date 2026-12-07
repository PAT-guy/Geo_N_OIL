// V5.106 : mini-jeu Géologue de sonde. Moteur (événements, déblais en retard, rupture d'avancement), score, effet sur les chances, interface.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:420,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms)); let seed=1; const mk=()=>{ let t=(seed++*2654435761)>>>0; return ()=>{ t=(t+0x6D2B79F5)|0; let r=Math.imul(t^t>>>15,1|t); r=r+Math.imul(r^r>>>7,61|r)^r; return ((r^r>>>14)>>>0)/4294967296; }; };
    o.card = !!document.getElementById('wsgOpenBtn');
    // 1. effet : bornes et continuité
    const E=__wsg.wsgEffect; o.eff=[E(0).p,E(0.7).p,E(1).p,E(0.35).p]; o.effMono = E(0.2).p<E(0.5).p && E(0.5).p<E(0.8).p && E(0.8).p<E(1).p;
    // 2. bots sur 30 scénarios aléatoires : on avance pas à pas avec stepOnce (horloge virtuelle), jeu en pause à chaque alerte
    const play=(S,kind)=>{ let g=0; __wsg.act(S,'run',true);
      while(S.status==='run' && S.stage==='drill' && g++<4000){
        if(!S.running){ // pause : on traite les alertes ouvertes
          const op=S.open.slice(); if(!op.length) __wsg.act(S,'run',true);
          for(const a of op){
            if(kind==='expert'||kind==='coreall'){ if(a.type==='press') __wsg.act(S,'alert'); else if(a.type==='break'||a.type==='gas'){ __wsg.act(S,'circ'); if(kind==='coreall') __wsg.act(S,'core'); else if(S.fresh && S.fresh.isRes){ __wsg.act(S,'pick',a.z); if(S.truth.hc) __wsg.act(S,'core'); } } }
          }
          if(kind==='expert' && S.pick==null && S.seen.resArrive){ __wsg.act(S,'pick', S.lastBreak ? S.lastBreak.z : S.truth.top); }
          S.open=S.open.filter(a=>kind==='naive'?false:!a.done); __wsg.act(S,'run',true);
        }
        __wsg.stepOnce(S);
        if(kind==='early' && S.z>=60) { __wsg.act(S,'stop'); break; }
        if(S.status==='run' && S.z>=S.truth.win[0]+12 && S.pick!=null && kind==='expert') { __wsg.act(S,'stop'); break; }
        if(S.status==='run' && kind==='coreall' && S.z>=S.truth.win[0]+12){ __wsg.act(S,'pick',S.lastBreak?S.lastBreak.z:S.truth.top); __wsg.act(S,'stop'); break; }
        if(S.z>=S.sc.maxZ && S.status==='run'){ __wsg.act(S,'stop'); break; } }
      if(S.status==='run' && S.stage==='drill') __wsg.act(S,'stop');
      if(S.status==='run') __wsg.act(S,'verdict', S.truth.fluid==='dry' && kind==='expert' ? 'dry' : kind==='expert' ? S.truth.fluid : 'oil');
      return __wsg.score(S); };
    const tot={expert:[],naive:[],coreall:[],early:[]}; let n=0, blowN=0, pressGood=0, gasAlerts=0;
    for(let i=0;i<30;i++){ const sc=__rig.rigScenario(); if(!sc) continue; n++; for(const k of Object.keys(tot)){ const S=__wsg.build(sc, mk(), 'fast','expert'); const r=play(S,k); tot[k].push(r.total); if(k==='naive' && S.bo==='blowout') blowN++; if(k==='expert' && r.press==='good') pressGood++; if(k==='expert' && S.seen.gas) gasAlerts++; } }
    const mean=a=>a.reduce((x,y)=>x+y,0)/a.length; o.n=n; o.mean=Object.fromEntries(Object.entries(tot).map(([k,v])=>[k,+mean(v).toFixed(1)])); o.expertMin=Math.min(...tot.expert); o.earlyMax=Math.max(...tot.early); o.blowN=blowN; o.pressGood=pressGood; o.gasAlerts=gasAlerts;
    // 3. déterminisme : même bloc, même graine
    document.getElementById('geoSeed').value='31'; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.seed='31'; menuConfig.gridSize=12; labOptLaunch(); await wait(500); setSpeed(0);
    const b0=blocks.find(b=>b.horizons.some(h=>h.role==='reservoir')); const sc1=__rig.rigScenario(b0), sc2=__rig.rigScenario(b0);
    const run=sc=>{ seed=77; const S=__wsg.build(sc, mk(),'long','guided'); __wsg.act(S,'run',true); let g=0; const ev=[]; while(S.status==='run' && g++<400 && ev.length<8){ __wsg.stepOnce(S); if(S.open.length && !S.open[0].seen){ ev.push(S.open[0].type+'@'+S.open[0].z); S.open=[]; S.running=true; } } return JSON.stringify([ev, S.ropA.slice(-5), S.gasA.slice(-3), S.truth.hc]); };
    o.det = run(sc1)===run(sc2);
    // 4. horloge : tick à vitesse x1 = 1 pas par STEP_MS, x4 = 4 pas, pause = 0, alerte = pause automatique
    const sc=__rig.rigScenario(); let Sa=__wsg.build(sc,mk(),'long','guided'), Sb=__wsg.build(sc,mk(),'fast','guided'); __wsg.act(Sa,'run',true); __wsg.act(Sb,'run',true); __wsg.tick(Sa, __wsg.STEP_MS); __wsg.tick(Sb, __wsg.STEP_MS);
    o.clock = Sa.z===10 && Sb.z===40; __wsg.act(Sa,'run',false); __wsg.tick(Sa, 5000); o.paused = Sa.z===10;
    let Sf=__wsg.build(sc,mk(),'fast','guided'); __wsg.act(Sf,'run',true); let gg=0; while(Sf.running && Sf.status==='run' && gg++<3000) __wsg.tick(Sf, 400); o.autoPause = !Sf.running && Sf.open.length>0 && Sf.z<Sf.sc.maxZ;
    // occasion manquée : on ignore l'alerte, le forage continue, l'occasion passe
    let Sm=__wsg.build(sc,mk(),'fast','guided'); __wsg.act(Sm,'run',true); gg=0; while(!Sm.open.length && gg++<3000) __wsg.tick(Sm,400); const z0=Sm.z; Sm.running=true; Sm.open[0].expires=z0+20; gg=0; while(Sm.missed.length===0 && Sm.running && gg++<500) __wsg.tick(Sm,400); o.missed = Sm.missed.length>0 || !Sm.running;
    // 5. décalage des déblais : l'échantillon vient d'au-dessus du trépan
    const sm=__wsg.sampleAt(Sf, Math.max(Sf.z,200)); o.lag = sm.zs < sm.z;
    // 6. interface : ouvrir, démarrer, jouer, bilan
    document.getElementById('wsgOpenBtn').click(); await wait(100); o.open=document.getElementById('wsgModal').classList.contains('open'); o.cfgShown=!!document.getElementById('wsgStart');
    document.getElementById('wsgStart').click(); await wait(100); o.started=!!__wsg.S; o.chart=document.getElementById('wsgChart').innerHTML.includes('<svg'); o.runBtn=!!document.querySelector('#wsgBody button[data-a="run"]');
    document.querySelector('#wsgBody button[data-a="run"]').click(); await wait(50); o.running=__wsg.S.running; document.querySelector('#wsgBody button[data-a="spd4"]').click(); o.spd4=__wsg.S.speed===4;
    const svgA=document.getElementById('wsgChart').innerHTML; o.followBtn=!!document.querySelector('#wsgBody button[data-a="view"]'); __wsg.S.z=1500; __wsg.render(); o.zoom=/>1400</.test(document.getElementById('wsgChart').innerHTML) && !/>500</.test(document.getElementById('wsgChart').innerHTML); document.querySelector('#wsgBody button[data-a="view"]').click(); o.full=/>500</.test(document.getElementById('wsgChart').innerHTML); document.querySelector('#wsgBody button[data-a="view"]').click(); __wsg.S.z=30; const S=__wsg.S; S.running=false; __wsg.act(S,'stop'); __wsg.act(S,'verdict','oil'); __wsg.render();
    o.debrief=document.getElementById('wsgBody').innerHTML.includes('Bilan'); o.effShown=document.getElementById('wsgBody').innerHTML.includes('Effet sur un puits réel');
    return o; });
  console.log(JSON.stringify(R));
  ok(R.card,'carte du mini-jeu dans le menu');
  ok(Math.abs(R.eff[0]-0.85)<1e-9 && Math.abs(R.eff[1]-1)<1e-9 && Math.abs(R.eff[2]-1.15)<1e-9 && R.eff[3]>0.85 && R.eff[3]<1 && R.effMono,'effet : 0,85 à 1,0 (70/100) à 1,15, croissant');
  ok(R.mean.expert>=80 && R.expertMin>=60,'le bon géologue marque haut (moyenne '+R.mean.expert+', pire '+R.expertMin+')');
  ok(R.mean.expert-R.mean.naive>=20,'forer sans rien décider est nettement moins bon (écart '+(R.mean.expert-R.mean.naive).toFixed(1)+')');
  ok(R.mean.expert-R.mean.coreall>=10,'tout carotter coûte : pas de stratégie dominante (écart '+(R.mean.expert-R.mean.coreall).toFixed(1)+')');
  ok(R.earlyMax<=25,'arrêter avant le réservoir plafonne le score à 25 (max '+R.earlyMax+')');
  ok(R.det,'même bloc et même graine : même déroulé');
  ok(R.clock && R.paused,'horloge : x1 = 1 pas, x4 = 4 pas, pause fige');
  ok(R.autoPause,'arrêt automatique à la première alerte');
  ok(R.missed,'occasion non saisie : elle passe');
  ok(R.pressGood>=20 && R.blowN>=1 && R.gasAlerts>=8,'pression : alerte à temps en général ('+R.pressGood+'/30), éruption possible sans alerte ('+R.blowN+'), indices de gaz vus ('+R.gasAlerts+')');
  ok(R.lag,'les déblais viennent d\'au-dessus du trépan');
  ok(R.open && R.cfgShown && R.started && R.chart && R.runBtn && R.running && R.spd4,'interface : ouverture, réglages, démarrage, courbes');
  ok(R.followBtn && R.zoom && R.full,'vue zoomée qui suit le trépan (graduations 1400 oui, 500 non) et vue d\'ensemble');
  ok(R.debrief && R.effShown,'bilan avec effet sur un puits réel');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
