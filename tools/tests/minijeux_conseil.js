// Mini-jeux (V5.183) : pas de calculatrice flottante sur la liste des jeux, mais dans un jeu ; le compteur dit combien de jeux n'ont pas de score ; « Pour vous » désigne le jeu lié au dernier puits sec.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1000,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={};
    // accueil : liste seule
    document.getElementById('miniGamesModal').style.display='flex'; quickRefresh(); window.__calc.sync(); o.fabList = window.__calc.visible;
    o.prog = document.getElementById('mgProg').textContent;
    // un jeu ouvert par-dessus la liste
    document.getElementById('quizModal').classList.add('open'); window.__calc.sync(); o.fabGame = window.__calc.visible; document.getElementById('quizModal').classList.remove('open'); window.__calc.sync();
    document.getElementById('miniGamesModal').style.display='none';
    // partie : un puits sec par couverture
    menuConfig.mode='expert'; menuConfig.gridSize=12; document.getElementById('geoSeed').value='11'; menuConfig.seed='11'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
    G.mgHint = null; const b = blocks.find(x=>!x.isOffshore); b.trueProbability = 0; b.sealFactor = 0.01; b.trapFactor = 0.9; b.resFactor = 0.9; b.srcFactor = 0.9; b.studyLevel = 1; G.budget = 1e9;
    drillBlock(b.id, 'vertical', Object.keys(EQUIPMENT)[Object.keys(EQUIPMENT).length-1]); const d = G.drilling.find(x=>x.blockId===b.id); if(d) resolveDrilling(d);
    o.hint = G.mgHint ? { key:G.mgHint.key, x:G.mgHint.x } : null; o.dry = !!b.dryHole;
    document.getElementById('miniGamesModal').style.display='flex'; quickRefresh(); o.next = document.getElementById('mgNext').textContent;
    return o; });
  ok(r.fabList===false,'liste des jeux : pas de calculatrice flottante');
  ok(r.fabGame===true,'un jeu ouvert : la calculatrice est là');
  ok(/sans score/.test(r.prog) && /sur 12/.test(r.prog),'compteur : '+r.prog.slice(0,80));
  ok(r.dry && r.hint && ['forage','logs','cards','faille','lames','rockeval'].includes(r.hint.key),'puits sec : un jeu est désigné ('+JSON.stringify(r.hint)+')');
  ok(/dernier puits sec/.test(r.next),'« Pour vous » parle du dernier puits sec : '+r.next.slice(0,100));
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
