// V5.142 : le bilan de fin de partie s'ouvre sur une chronique construite à partir des faits de la partie (première découverte, meilleur puits, puits sec le plus coûteux, facteur dominant, clôture de l'équipe).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1300, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    const start = async ()=>{ document.getElementById('geoSeed').value='2'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0); };
    await start(); G.month = 30; window.buildDebriefReport = ()=>{}; window.buildRecapExtras = ()=>{};   // données simulées : on ne teste ici que la chronique
    const w1 = blocks[12], w2 = blocks[13], d1 = blocks[40], d2 = blocks[41], d3 = blocks[42];
    [w1,w2].forEach((b,i)=>{ b.well = { production:i?900:1840, status:'producing', month:i?20:9 }; G.wells.push({ blockId:b.id, production:b.well.production, status:'producing', month:b.well.month, isGas:false }); });
    w1.firstDiscovery = true;
    [[d1,'couverture',2.5e6,0.08],[d2,'piège',4.1e6,0.31],[d3,'couverture',1.8e6,0.12]].forEach(([b,f,c,p])=>{ b.dryHole = true; b.dryHoleInfo = { limitingFactor:f, cost:c, techFail:false, month:15 }; b.estimate = b.estimate || {}; b.estimate.prob = p; });
    showEnd('time'); await wait(100); o.txt = document.getElementById('endStats').textContent.replace(/\s+/g,' '); o.first = document.getElementById('endStats').children[0].textContent.includes('Chronique');
    await start(); showEnd('bankrupt'); await wait(100); o.empty = document.getElementById('endStats').textContent.replace(/\s+/g,' ');
    return o; });
  const n1 = R.txt; 
  ok(R.first, 'la chronique ouvre le bilan');
  ok(/5 puits : 2 productifs, 3 secs/.test(n1), 'décompte des puits : 2 productifs, 3 secs');
  ok(/première découverte, le champ [^(]+\(\d+, \d+\), est tombée au mois 9/.test(n1) && /1\s?,?840/.test(n1), 'première découverte nommée, avec son mois et son débit');
  ok(/puits sec le plus cher : \(\d+, \d+\), 4[,.]1/.test(n1), 'puits sec le plus cher : 4,1 M$');
  ok(/« charge|« étanchéité de la couverture » \(2 puits sur 3/.test(n1), 'facteur dominant : couverture, 2 puits sur 3');
  ok(/Inès géologue/.test(n1) && /2 sur 5/.test(n1) && /surtout de « étanchéité/.test(n1), 'clôture d\'Inès cohérente avec le résultat (2 sur 5)');
  ok(/Aucun puits foré/.test(R.empty) && /manqué de marge/.test(R.empty), 'sans forage et en faillite : constat sans fioriture et clôture d\'Hélène');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
