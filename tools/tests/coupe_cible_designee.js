// V5.99 : la zone fermée (masse verte) et la bande d'incertitude de la coupe ne trahissent pas le réservoir quand le joueur doit désigner la cible lui-même.
// Sans désignation : rien. Avec une désignation : l'horizon désigné, bon ou faux. Sans l'option « Désigner la cible » : comportement d'avant.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={ tried:0 };
    for(const bt of ['paris','permian','aquitaine','passive']) for(let s=0;s<8 && !o.found;s++){ const seed=String(7000+s*13); document.getElementById('geoSeed').value=seed; menuConfig.mode='junior'; menuConfig.basinType=bt; menuConfig.seed=seed; labOptLaunch(); await new Promise(r=>setTimeout(r,60)); setSpeed(0); G.budget=1e12; LABOPT.pick=true; performStudy(null,'gravity');
      const N=Math.max(...blocks.map(b=>b.x))+1, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y), resIdx=STRAT.findIndex(l=>l.role==='reservoir');
      for(const T of blocks.filter(b=>!b.isOffshore&&!b.inSalt&&b.trapFactor>=0.5&&b.trapKind==='anticlinal'&&b.x>=3&&b.x<=N-4&&b.y>=3&&b.y<=N-4).slice(0,6)){ o.tried++;
        const a=by(1,T.y), z=by(N-2,T.y); G.sectionA=a.id; G.sectionB=z.id; performStudy(null,'seismic2d');
        o.pickOn = !!LABOPT.pick; G.labPick=resIdx; renderSection(); const svg=()=>document.getElementById('sectionSvg'), zone=()=>svg().querySelector('.sec-closure');
        if(zone()){ o.found=true; o.truePts=zone().getAttribute('points'); o.trueBand=!!svg().querySelector('.sec-band'); o.trueInterp=document.getElementById('sectionInterpret').style.display!=='none';
          G.labPick=null; renderSection(); o.nullZone=!!zone(); o.nullBand=!!svg().querySelector('.sec-band'); o.nullInterp=document.getElementById('sectionInterpret').style.display!=='none';
          const other=[...STRAT.keys()].find(i=>i!==resIdx && STRAT[i].role!=='reservoir'); G.labPick=other; renderSection(); o.wrongZone=zone()?zone().getAttribute('points'):null;
          LABOPT.pick=false; G.labPick=null; renderSection(); o.offZone=zone()?zone().getAttribute('points'):null; LABOPT.pick=true; break; } } }
    return o; });
  console.log(JSON.stringify(r).slice(0,600));
  ok(r.found && r.pickOn,'un profil à anticlinal est trouvé, option « désigner la cible » active ('+r.tried+' essais)');
  ok(r.truePts && r.trueBand===false,'avec le bon horizon désigné : zone fermée présente, plus de bande d\'incertitude (V5.122)');
  ok(r.nullZone===false && r.nullBand===false,'sans désignation : ni zone verte, ni bande d\'incertitude');
  ok(r.wrongZone===null || r.wrongZone!==r.truePts,'avec un mauvais horizon : la zone ne se pose pas sur le vrai réservoir');
  ok(r.offZone===r.truePts,'sans l\'option : la zone est celle du vrai réservoir (comportement d\'avant)');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
