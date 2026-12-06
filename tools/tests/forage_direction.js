// V5.137 : direction du drain horizontal (expert) : neutre en automatique, favorable le long des couches (drain classique) ou perpendiculaire à la contrainte maximale (frac), défavorable dans le sens du pendage.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='2'; menuConfig.mode='expert'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0);
    // bloc à fort pendage
    let best = null; blocks.forEach(b=>{ const d = dipOf(b); if(!best || d.m > best.d.m) best = { b, d }; }); const b = best.b, d = best.d; o.slope = Math.round(d.m);
    const alongStrike = (Math.round((Math.atan2(-(-d.gx) , -(d.gy))*180/Math.PI + 360)%180/15)*15)%180;   // direction perpendiculaire au pendage, ramenée au pas de 15°
    // calcul direct : on cherche l'azimut qui minimise et celui qui maximise le facteur
    let fmin = 9, fmax = 0, amin = 0, amax = 0; for(let a=0;a<180;a+=15){ const f = azFactor(b,'horizontal',a).f; if(f<fmin){ fmin=f; amin=a; } if(f>fmax){ fmax=f; amax=a; } }
    o.auto = azFactor(b,'horizontal',null).f; o.fmin = fmin; o.fmax = fmax;
    // frac : azimut perpendiculaire / parallèle à la contrainte
    const S = G.stressAz*180/Math.PI; o.fPerp = azFactor(b,'frac',(S+90)%180).f; o.fPar = azFactor(b,'frac',S%180).f;
    o.expertHtml = /id="horAz"/.test(horAzSelectHtml(b.id)) && (horAzSelectHtml(b.id).match(/<option/g)||[]).length === 13;   // automatique + 12 azimuts
    document.getElementById('geoSeed').value='2'; menuConfig.mode='junior'; menuConfig.seed='2'; labOptLaunch(); await wait(400); setSpeed(0); o.juniorSel = horAzSelectHtml(0) !== ''; o.juniorAz = latAz();
    return o; });
  console.log(JSON.stringify(R));
  ok(R.auto === 1, 'direction automatique : facteur neutre (1)');
  ok(R.fmax > 1.05 && R.fmin < 0.85, 'sur un fort pendage ('+R.slope+' m/case) : meilleur >1,05 ('+R.fmax.toFixed(2)+') et pire <0,85 ('+R.fmin.toFixed(2)+')');
  ok(R.fPerp > 1.0 && R.fPar < 0.8, 'frac : perpendiculaire à SHmax '+R.fPerp.toFixed(2)+', parallèle '+R.fPar.toFixed(2));
  ok(R.expertHtml, 'sélecteur de direction en expert : automatique + 12 azimuts');
  ok(!R.juniorSel && R.juniorAz === null, 'pas de choix de direction hors expert');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
