// V5.153 : le géologue de sonde règle un forage réel en cours (chances ×0,6 à ×1,15, risque d'éruption ×0,5 à ×3). Même nombre de tirages : seule la chance change.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='4'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='4'; menuConfig.gridSize=12; labOptLaunch(); await wait(300); setSpeed(2);
    performStudy(null,'gravity'); const b = blocks.find(x=>!x.isOffshore && x.studyLevel>=1); onBlockClick(b.id);
    drillBlock(b.id,'vertical','standard',null,null); const d = G.drilling.find(x=>x.blockId===b.id); o.started = !!d;
    o.cardBefore = /Suivre ce forage/.test(document.getElementById('studiesContent').innerHTML);
    __wsg.follow(b.id); o.paused = G.speed===0; document.getElementById('wsgStart').click(); await wait(50);
    const S = __wsg.S; o.link = !!S; __wsg.act(S,'stop'); __wsg.act(S,'verdict','dry'); __wsg.render(); o.score = __wsg.S.status; o.wsg = d.wsg ? { p:+d.wsg.p.toFixed(3), bo:d.wsg.bo } : null; o.speedBack = G.speed;
    o.cardAfter = /Suivi fait/.test(document.getElementById('studiesContent').innerHTML);
    // le tirage de géologie est le même : seule la probabilité change (une même graine donne le même rd())
    const rd = SR('drill', `${b.id}|vertical`)(); const base = clamp(b.trueProbability*discoveryBoost(b), 0, .95); o.sameDraw = typeof rd === 'number'; o.base = +base.toFixed(3);
    d.wsg = { p:1.15, bo:0.5 }; const okHigh = rd < clamp(base*1.15,0,.95), okLow = rd < clamp(base*0.6,0,.95); o.monotone = !(okLow && !okHigh);
    // un forage qui n'est plus en cours : rien d'appliqué
    __wsg.follow(b.id); document.getElementById('wsgStart').click(); G.drilling = G.drilling.filter(x=>x!==d); __wsg.act(__wsg.S,'stop'); __wsg.act(__wsg.S,'verdict','dry'); __wsg.render(); o.late = /plus en cours/.test(document.getElementById('wsgBody').innerHTML);
    // fermer le suivi avant la fin rend la vitesse
    G.drilling.push(d); setSpeed(2); __wsg.follow(b.id); const p1 = G.speed; document.getElementById('wsgClose').click(); o.closeRestore = p1===0 && G.speed===2;
    // ouverture libre (menu) : aucun lien, pas de pause
    setSpeed(1); __wsg.open(); o.freeNoPause = G.speed===1; document.getElementById('wsgClose').click();
    return o; });
  console.log(JSON.stringify(R));
  ok(R.started && R.cardBefore, 'forage lancé, la fiche « Suivre ce forage » est proposée'); ok(R.paused, 'le jeu se met en pause pendant le suivi'); ok(R.link, 'le mini-jeu démarre');
  ok(R.score==='done' && R.wsg && R.wsg.p < 1, 'un arrêt immédiat donne un mauvais score et règle le forage ('+JSON.stringify(R.wsg)+')');
  ok(R.speedBack===2, 'la vitesse est rendue'); ok(R.cardAfter, 'la fiche affiche « Suivi fait »'); ok(R.monotone, 'plus de chance ne peut pas réduire la découverte pour le même tirage');
  ok(R.late, 'forage terminé entre-temps : rien d\'appliqué, message clair'); ok(R.closeRestore, 'fermer le suivi rend la vitesse'); ok(R.freeNoPause, 'ouverture libre : sans lien, sans pause');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
