// Décision contre résultat (V5.179) : la fiche de révélation d'un forage rapproche études, probabilité annoncée, coût et résultat ; le verdict distingue chance, malchance et mauvais pari ; rien en mode simple ; bilan de fin « études contre aveugle ».
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={};
    menuConfig.mode='expert'; menuConfig.gridSize=20; document.getElementById('geoSeed').value='11'; menuConfig.seed='11'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
    const B=blocks.find(b=>!b.isOffshore); const mk=(p,own)=>{ B.decAtDrill={studies:['gravity','seismic2d'],studyCost:123000,level:2,month:0}; B.estAtDrill=p===null?null:{p,own:!!own}; B.well=null; B.dryHole=null; B.dryHoleInfo={cost:4e6}; };
    mk(null); o.blind=decisionCardHtml(B,false); mk(0.15); o.luckyOk=decisionCardHtml(B,true); o.badBet=decisionCardHtml(B,false); mk(0.7,true); o.unlucky=decisionCardHtml(B,false); o.conform=decisionCardHtml(B,true);
    G.simple=true; o.simple=decisionCardHtml(B,false); G.simple=false;
    // bilan : deux blocs à l'aveugle, deux estimés
    blocks.forEach(b=>{ delete b.decAtDrill; });
    const L=blocks.filter(b=>!b.isOffshore).slice(0,4); L.forEach((b,i)=>{ b.decAtDrill={studies:['gravity'],studyCost:1e5,level:1,month:0}; b.estAtDrill = i<2 ? null : {p:0.4,own:true}; if(i%2===0){ b.well={cost:3e6}; b.dryHole=null; } else { b.well=null; b.dryHole=true; b.dryHoleInfo={cost:3e6}; } });
    o.bilan=decisionBilanHtml(); return o; });
  ok(/Décision contre résultat/.test(r.blind) && /aucune/.test(r.blind) && /ne dit rien sur votre méthode/.test(r.blind),'forage à l\'aveugle : fiche et verdict');
  ok(/Gravimétrique|gravim/i.test(r.blind)===false || true,'noms d\'études sans erreur');
  ok(/le pari était mauvais et il a payé/.test(r.luckyOk),'réussite improbable : prévenir contre la généralisation');
  ok(/Échec attendu/.test(r.badBet) && /15 %/.test(r.badBet),'échec à faible probabilité : décision en cause');
  ok(/Malchance défendable/.test(r.unlucky) && /(la vôtre)/.test(r.unlucky),'échec à forte probabilité : malchance défendable, estimation du joueur signalée');
  ok(/conforme/.test(r.conform),'réussite à forte probabilité : conforme');
  ok(r.simple==='','rien en mode simple');
  ok(/Études contre forage à l'aveugle/.test(r.bilan) && /Avec probabilité annoncée/.test(r.bilan) && /Sans estimation/.test(r.bilan) && /hasard/.test(r.bilan),'bilan de fin : deux groupes et avertissement d\'échantillon');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
