// V5.144 : failles inverses (compression). Le toit se plisse en anticlinal contre le plan ; probabilité nulle en extension (rift, Gulf Coast) ; la coupe dessine le plan du côté du bloc relevé.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const gen = async (bt, sd)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(350); setSpeed(0); };
    const o = { cnt:{}, ext:0, bad:0, fold:0, flipped:0, neg:0 }; let ex = null;
    for(const bt of ['foreland','aquitaine','paris','rift','gulf_coast','passive','permian']){ let rev = 0;
      for(const sd of ['1','2','3','4','5','6','7','8']){ await gen(bt, sd); (LAST_FAULTS||[]).forEach(f=>{ if(f.rev){ rev++; if(f.growth||f.tipFrac||f.pair!==undefined) o.bad++; if(!ex) ex = { bt, f:{...f} }; } });
        for(const b of blocks){ const H = b.horizons; for(let i=0;i<H.length;i++) if(H[i].thicknessLocal<-1e-6) o.neg++; } }
      o.cnt[bt] = rev; if(['rift','gulf_coast','passive'].includes(bt)) o.ext += rev; }
    if(ex){ const f = ex.f, up = f.throw>0 ? -1 : 1; let m = 0; for(let k=0.2;k<2.5;k+=0.1){ const g = { ...f, rev:false }; m = Math.min(m, faultDisp(f, f.px+f.nx*up*k, f.py+f.ny*up*k) - faultDisp(g, f.px+f.nx*up*k, f.py+f.ny*up*k)); } o.fold = m; o.RV = f.RV; }
    return o; });
  console.log(JSON.stringify(R));
  ok(R.ext === 0, 'aucune faille inverse en rift, Gulf Coast, marge passive');
  ok(R.cnt.foreland > 0 && R.cnt.foreland >= R.cnt.paris, 'avant-pays : failles inverses présentes ('+R.cnt.foreland+')');
  ok(R.bad === 0, 'jamais de faille de croissance, aveugle ou appariée inverse');
  ok(R.neg === 0, 'aucune épaisseur négative');
  ok(R.fold < -0.5*R.RV, 'pli du toit : relèvement d\'au moins la moitié de l\'amplitude ('+Math.round(R.fold)+' m pour RV '+Math.round(R.RV)+')');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
