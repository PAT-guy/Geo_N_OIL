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
    // 2. bots sur 30 scénarios aléatoires
    const play=(S,kind)=>{ let g=0; while(S.status==='run' && g++<300){ if(!S.pend){ __wsg.advance(S); if(S.status!=='run') break; if(!S.pend){ if(kind==='naive' && S.z>=S.sc.maxZ) __wsg.act(S,'stop'); continue; } }
        const p=S.pend; const z=p.z;
        if(kind==='expert'){ if(p.type==='break'){ __wsg.act(S,'circ'); if(S.fresh && S.fresh.isRes){ __wsg.act(S,'pick',z); if(S.fresh.fluo) __wsg.act(S,'core'); } }
          else if(p.type==='sample'){ __wsg.act(S,'go'); if(S.pick!=null) __wsg.act(S,'stop'); else { __wsg.act(S,'pick', S.lastBreak ? S.lastBreak.z : S.z); __wsg.act(S,'stop'); } }
          else if(p.type==='maxz') __wsg.act(S,'stop'); else __wsg.act(S,'go'); }
        else if(kind==='naive'){ if(p.type==='maxz') __wsg.act(S,'stop'); else __wsg.act(S,'go'); }
        else if(kind==='coreall'){ if(p.type==='maxz') __wsg.act(S,'stop'); else { __wsg.act(S,'core'); __wsg.act(S,'circ'); } if(p.type==='sample'){ __wsg.act(S,'pick',S.lastBreak?S.lastBreak.z:S.z); __wsg.act(S,'stop'); } }
        else if(kind==='early'){ __wsg.act(S,'stop'); } }
      if(S.status==='run') __wsg.act(S,'stop'); return __wsg.score(S); };
    const tot={expert:[],naive:[],coreall:[],early:[]}; let n=0;
    for(let i=0;i<30;i++){ const sc=__rig.rigScenario(); if(!sc) continue; n++; for(const k of Object.keys(tot)){ const S=__wsg.build(sc, mk(), 'fast','expert'); if(k==='early'){ __wsg.advance(S); __wsg.act(S,'stop'); tot[k].push(__wsg.score(S).total); continue; } tot[k].push(play(S,k).total); } }
    const mean=a=>a.reduce((x,y)=>x+y,0)/a.length; o.n=n; o.mean=Object.fromEntries(Object.entries(tot).map(([k,v])=>[k,+mean(v).toFixed(1)])); o.expertMin=Math.min(...tot.expert); o.earlyMax=Math.max(...tot.early);
    // 3. déterminisme : même bloc, même graine
    document.getElementById('geoSeed').value='31'; menuConfig.mode='expert'; menuConfig.basinType='north_sea'; menuConfig.seed='31'; menuConfig.gridSize=12; labOptLaunch(); await wait(500); setSpeed(0);
    const b0=blocks.find(b=>b.horizons.some(h=>h.role==='reservoir')); const sc1=__rig.rigScenario(b0), sc2=__rig.rigScenario(b0);
    const run=sc=>{ seed=77; const S=__wsg.build(sc, mk(),'long','guided'); const ev=[]; let g=0; while(S.status==='run' && g++<80){ __wsg.advance(S); if(S.pend){ ev.push(S.pend.type+'@'+S.pend.z); if(S.pend.type==='maxz') break; S.pend=null; } } return JSON.stringify([ev, S.ropA.slice(-5), S.truth.hc]); };
    o.det = run(sc1)===run(sc2);
    // 4. rythmes : rapide saute aux événements, long avance de 10 m
    const sc=__rig.rigScenario(); let Sf=__wsg.build(sc,mk(),'fast','guided'), Sl=__wsg.build(sc,mk(),'long','guided'); __wsg.advance(Sf); __wsg.advance(Sl); o.fastJump=Sf.z>10 && !!Sf.pend; o.longStep=Sl.z===10 && !Sl.pend;
    // 5. décalage des déblais : l'échantillon vient d'au-dessus du trépan
    const sm=__wsg.sampleAt(Sf, Sf.z); o.lag = sm.zs < sm.z;
    // 6. interface : ouvrir, démarrer, jouer, bilan
    document.getElementById('wsgOpenBtn').click(); await wait(100); o.open=document.getElementById('wsgModal').classList.contains('open'); o.cfgShown=!!document.getElementById('wsgStart');
    document.getElementById('wsgStart').click(); await wait(100); o.started=!!__wsg.S; o.chart=document.getElementById('wsgChart').innerHTML.includes('<svg');
    let g=0; while(__wsg.S.status==='run' && g++<40){ const b=document.querySelector('#wsgBody button[data-a="adv"]'); const c=document.querySelector('#wsgBody button[data-a="circ"].go'); const stop=document.querySelector('#wsgBody button[data-a="stop"].go'); if(stop) stop.click(); else if(c) c.click(); else if(b) b.click(); else document.querySelector('#wsgBody button[data-a="go"]')?.click(); await wait(10); if(__wsg.S.z>=__wsg.S.truth.top+30){ document.querySelector('#wsgBody button[data-a="stop"]')?.click(); } }
    o.debrief=document.getElementById('wsgBody').innerHTML.includes('Bilan'); o.effShown=document.getElementById('wsgBody').innerHTML.includes('Effet sur un puits réel');
    return o; });
  console.log(JSON.stringify(R));
  ok(R.card,'carte du mini-jeu dans le menu');
  ok(Math.abs(R.eff[0]-0.6)<1e-9 && Math.abs(R.eff[1]-1)<1e-9 && Math.abs(R.eff[2]-1.15)<1e-9 && R.eff[3]>0.6 && R.eff[3]<1 && R.effMono,'effet : 0,6 à 1,0 (70/100) à 1,15, croissant');
  ok(R.mean.expert>=80 && R.expertMin>=60,'le bon géologue marque haut (moyenne '+R.mean.expert+', pire '+R.expertMin+')');
  ok(R.mean.expert-R.mean.naive>=20,'forer sans rien décider est nettement moins bon (écart '+(R.mean.expert-R.mean.naive).toFixed(1)+')');
  ok(R.mean.expert-R.mean.coreall>=10,'tout carotter coûte : pas de stratégie dominante (écart '+(R.mean.expert-R.mean.coreall).toFixed(1)+')');
  ok(R.earlyMax<=25,'arrêter avant le réservoir plafonne le score à 25 (max '+R.earlyMax+')');
  ok(R.det,'même bloc et même graine : même déroulé');
  ok(R.fastJump && R.longStep,'rythme rapide saute aux événements, rythme long avance de 10 m');
  ok(R.lag,'les déblais viennent d\'au-dessus du trépan');
  ok(R.open && R.cfgShown && R.started && R.chart,'interface : ouverture, réglages, démarrage, courbes');
  ok(R.debrief && R.effShown,'bilan avec effet sur un puits réel');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
