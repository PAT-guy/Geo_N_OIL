// V5.128 : près d'un fût de sel, les couches au-dessus de la couronne ne forment ni mur ni pic ; seules les couches percées se redressent contre le flanc.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = { sections:0, maxUpper:0, maxPierced:0, withStem:0 };
    for(const [bt,sd] of [['gulf_coast','2'],['gulf_coast','3'],['gulf_coast','5'],['north_sea','1'],['passive','2']]){
      document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0); if(!LAST_SALT.length) continue;
      const d = LAST_SALT[0], row = Math.min(11, Math.max(0, Math.round(d.y))), A = blocks.find(b=>b.x===1&&b.y===row), B = blocks.find(b=>b.x===9&&b.y===row); if(!A||!B) continue; secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(150);
      [...document.querySelectorAll('button')].find(b=>/Lancer sismique 2D/.test(b.textContent))?.click(); await wait(300); for(let i=0;i<14;i++) monthTick(); renderSection(); await wait(250); o.sections++;
      if(!SEC_STEMS.length) continue; o.withStem++; const st = SEC_STEMS[0];
      document.querySelectorAll('#sectionSvg path.sec-layer-poly').forEach(p=>{ const li = +p.getAttribute('data-li'); if(li > SEC_STEM_IS) return; const pts = []; ((p.getAttribute('d')||'').match(/[MLC][^MLCZ]*/g)||[]).forEach(c=>{ const n = c.slice(1).trim().split(/[\s,]+/).map(Number); if(n.length >= 2) pts.push([n[n.length-2], n[n.length-1]]); });   // extrémités des segments seulement (pas les points de contrôle)
        for(let i=1;i<pts.length;i++){ const dx = Math.abs(pts[i][0]-pts[i-1][0]); if(dx < 2 || Math.abs(pts[i][0]-st.cx) > st.hw*3.2) continue; { const xa = Math.min(pts[i][0],pts[i-1][0]), xb = Math.max(pts[i][0],pts[i-1][0]); if((SEC_FAULT_SPANS||[]).some(sp=>xb > Math.min(sp[0],sp[1]) - 8 && xa < Math.max(sp[0],sp[1]) + 8)) continue; }  /* marche de faille : légitime */ const sl = Math.abs(pts[i][1]-pts[i-1][1])/dx; const upper = Math.max(pts[i][1], pts[i-1][1]) < st.yCr - 6; if(upper){ o.maxUpper = Math.max(o.maxUpper, sl); } else o.maxPierced = Math.max(o.maxPierced, sl); } }); }
    return o; });
  console.log(JSON.stringify(R));
  ok(R.withStem >= 2, 'au moins deux coupes à travers un fût ('+R.withStem+')');
  ok(R.maxUpper < 1.2, 'couches au-dessus de la couronne : pente maximale '+R.maxUpper.toFixed(2)+' (< 1,2 : pas de mur)');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
