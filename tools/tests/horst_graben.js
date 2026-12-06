// V5.120 : horsts et grabens. Deux failles parallèles de rejets opposés ; les cartes sans paire gardent leurs failles isolées.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const gen = async (bt, sd)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(300); setSpeed(0); };
    const o = { pairs:0, bad:0, kinds:{} }; let withPair = 0;
    for(const sd of ['1','2','3','4','5','6','7','8']){ await gen('rift', sd); const hg = (LAST_FAULTS||[]).filter(f=>f.hg); if(hg.length) withPair++; o.pairs += hg.length/2;
      hg.forEach(f=>{ o.kinds[f.hg] = (o.kinds[f.hg]||0)+1; }); for(let i=0;i<hg.length;i+=2){ const a = hg[i], b = hg[i+1]; if(!b || Math.abs(a.throw+b.throw) > 1e-6 || a.nx!==b.nx || a.ny!==b.ny || a.len!==b.len) o.bad++; }
      // hors de la paire : rejet cumulé identique de part et d'autre (le fossé est fermé)
      if(hg.length){ const a = hg[0], b = hg[1], far = blocks.filter(bk=>{ const d1 = (bk.x-a.px)*a.nx + (bk.y-a.py)*a.ny, d2 = (bk.x-b.px)*b.nx + (bk.y-b.py)*b.ny; return d1>0 && d2>0; }); o.farZero = far.every(bk=>Math.abs(hg.slice(0,2).reduce((t,f)=>t + faultDisp(f, bk.x, bk.y), 0)) < 1e-6); } }
    o.withPair = withPair; await gen('foreland','1'); o.foreland = (LAST_FAULTS||[]).filter(f=>f.hg).length; return o; });
  console.log(JSON.stringify(R));
  ok(R.withPair >= 3, 'rift : des paires sur plusieurs graines ('+R.withPair+'/8)');
  ok(R.bad === 0, 'les deux failles d\'une paire ont des rejets opposés, même normale, même longueur');
  ok(R.farZero === true, 'au-delà du bloc encadré les deux rejets s\'annulent');
  ok((R.kinds.graben||0) + (R.kinds.horst||0) > 0 && R.kinds.graben !== undefined || R.kinds.horst !== undefined, 'grabens et horsts tirés');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
