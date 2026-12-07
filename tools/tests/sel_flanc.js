// V5.159 : sur le flanc d'un dôme de sel, bonus d'étanchéité (jusqu'à 30 % de l'écart à 0,95) ; hors du flanc, rien ne change.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = { domes:0, flank:0, bad:0, farBad:0, mean:{ flank:0, far:0 }, n:{ flank:0, far:0 } };
    for(const sd of ['1','2','3','4','5','6']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType='gulf_coast'; menuConfig.seed=sd; menuConfig.gridSize=14; labOptLaunch(); await wait(300); setSpeed(0);
      const doms = LAST_SALT || []; o.domes += doms.length;
      blocks.forEach(b=>{ if(b.inSalt) return; let dmin = 9; doms.forEach(d=>{ dmin = Math.min(dmin, Math.hypot(b.x-d.x, b.y-d.y)/d.r); });
        if(dmin >= 0.4 && dmin <= 1.1){ o.flank++; o.mean.flank += b.sealFactor; o.n.flank++; } else if(dmin > 1.6){ o.mean.far += b.sealFactor; o.n.far++; } }); }
    o.mean.flank = +(o.mean.flank/Math.max(1,o.n.flank)).toFixed(3); o.mean.far = +(o.mean.far/Math.max(1,o.n.far)).toFixed(3); return o; });
  console.log(JSON.stringify(R));
  ok(R.domes >= 3, 'des dômes sur les cartes testées ('+R.domes+')'); ok(R.n.flank >= 10, 'des blocs de flanc ('+R.n.flank+')');
  ok(R.mean.flank > R.mean.far, 'étanchéité moyenne plus haute sur le flanc ('+R.mean.flank+') que loin du sel ('+R.mean.far+')');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
