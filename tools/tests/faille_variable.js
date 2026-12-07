// V5.133 : une faille n'est pas la même partout le long de son plan. Gouge qui varie le long de la trace, ouverture partielle des failles réactivées, force d'étanchéité qui passe progressivement de l'étanche au drain.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = { failles:0, ouvertes:0, partielles:0, rapports:[], sH:null, pasProgressif:0 };
    for(const bt of ['gulf_coast','north_sea','rift','paris','aquitaine','permian']) for(const sd of ['1','2','3','4','5']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(100); setSpeed(0);
      LAST_FAULTS.forEach(f=>{ o.failles++; const half = f.len || 12, us = []; for(let k=-10;k<=10;k++) us.push(k/10*half);
        const at = u => ({ x:f.px - f.ny*u, y:f.py + f.nx*u }), g = us.map(u=>{ const q = at(u); return faultGougeAt(f, q.x, q.y); }); o.rapports.push(Math.max(...g)/Math.min(...g));
        if(f.open){ o.ouvertes++; const w = us.map(u=>{ const q = at(u); return faultOpenAt(f, q.x, q.y); }); if(f.ow <= 0.85*half && Math.min(...w) < 0.5 && Math.max(...w) > 0.5) o.partielles++; /* vraiment partielle : au plus 85 % de la demi-longueur */ } }); }
    const bl = blocks.find(b=>b.horizons && b.horizons.some(h=>h.role==='reservoir')); if(bl){ const H = bl.horizons, f = (T,g,w)=>faultSealCore(H, T, g, w).s; const T = 120; o.sH = [0, 0.25, 0.5, 0.75, 1].map(w=>+f(T, 0.8, w).toFixed(3)); const sv = o.sH; for(let i=1;i<sv.length;i++) if(sv[i] > sv[i-1] + 1e-9) o.pasProgressif++; }
    return o; });
  console.log(JSON.stringify({ ...R, rapports: undefined }), 'rapport moyen de gouge', (R.rapports.reduce((a,b)=>a+b,0)/R.rapports.length).toFixed(2));
  const moy = R.rapports.reduce((a,b)=>a+b,0)/R.rapports.length;
  ok(R.failles >= 60, 'au moins 60 failles contrôlées ('+R.failles+')');
  ok(moy >= 1.12, 'le coefficient de gouge varie le long du plan (rapport max/min moyen '+moy.toFixed(2)+')');
  ok(R.ouvertes >= 6 && R.partielles >= 1, 'des failles réactivées ne sont ouvertes que sur une partie de leur longueur ('+R.partielles+' sur '+R.ouvertes+')');
  ok(R.sH && R.pasProgressif === 0 && R.sH[4] === 0.05 && R.sH[0] > R.sH[2] && R.sH[2] > R.sH[4], 'la force d\'étanchéité baisse de façon continue avec l\'ouverture : '+JSON.stringify(R.sH));
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
