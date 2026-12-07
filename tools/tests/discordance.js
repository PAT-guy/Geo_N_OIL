// V5.119 : discordance. Les cartes sans discordance restent celles de la V5.118 ; avec discordance, la colonne reste cohérente et la couverture peut être arrachée.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const gen = async (bt, sd)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(300); setSpeed(0); };
    const o = {}; await gen('foreland','1'); o.none = blocks.filter(b=>b.unconf).length;
    await gen('north_sea','2'); const U = blocks.filter(b=>b.unconf); o.n = U.length; o.maxRem = U.length ? Math.max(...U.map(b=>b.unconf.removed)) : 0;
    let bad = 0, resMoved = 0; blocks.forEach(b=>{ if(!b.horizons) return; for(let i=0;i<b.horizons.length;i++){ const h = b.horizons[i]; if(!(h.base >= h.top - 0.01) || (i>0 && Math.abs(h.top - b.horizons[i-1].base) > 0.6)) bad++; } const r = b.horizons.find(h=>h.role==='reservoir'); if(r && !b.inSalt && Math.abs(r.top - b.topOfReservoir) > 1) resMoved++; });
    o.bad = bad; o.resMoved = resMoved; o.sealFactorOk = blocks.every(b=>b.sealFactor>=0.08 && b.sealFactor<=0.95);
    return o; });
  console.log(JSON.stringify(R));
  ok(R.none === 0, 'carte foreland/1 sans discordance : aucun bloc marqué');
  ok(R.n > 0 && R.maxRem > 5, 'north_sea/2 : discordance présente, couverture érodée ('+R.maxRem+' m)');
  ok(R.bad === 0, 'colonnes cohérentes : pas de recouvrement ni de vide entre couches ('+R.bad+')');
  ok(R.resMoved === 0, 'le toit du réservoir n\'a pas bougé');
  ok(R.sealFactorOk, 'facteur de couverture dans ses bornes');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
