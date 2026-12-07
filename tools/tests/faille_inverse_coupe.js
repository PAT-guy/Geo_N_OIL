// V5.149 : sur la coupe, le plan d'une faille inverse est dessiné du côté du bloc relevé (l'inverse d'une faille normale). Avant-pays, graine 13, profil y=5 de x=0 à x=11.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 }, deviceScaleFactor:2 }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='13'; menuConfig.mode='sandbox'; menuConfig.basinType='foreland'; menuConfig.seed='13'; menuConfig.gridSize=12; labOptLaunch(); await wait(450); setSpeed(0);
    const f = LAST_FAULTS.find(q=>q.rev && Math.abs(q.throw)>=100 && q.px>2 && q.px<10 && Math.round(q.py)===5); o.hasRev = !!f; if(!f) return o;
    const A = blocks.find(q=>q.x===0&&q.y===5), B = blocks.find(q=>q.x===11&&q.y===5); secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(100);
    [...document.querySelectorAll('button')].find(q=>/Lancer sismique 2D/.test(q.textContent))?.click(); await wait(200); for(let i=0;i<14;i++) monthTick(); renderSection(); await wait(200);
    const prof = getProfileBlocks(A.id,B.id); let rightDeeper = null; for(let i=0;i<prof.length-1;i++){ const a = prof[i].b, c = prof[i+1].b, s1 = (a.x-f.px)*f.nx+(a.y-f.py)*f.ny, s2 = (c.x-f.px)*f.nx+(c.y-f.py)*f.ny; if(s1*s2<0){ const ri = a.horizons.findIndex(h=>h.role==='reservoir'); rightDeeper = c.horizons[ri].top > a.horizons[ri].top; } }
    o.rightDeeper = rightDeeper; o.signs = [...new Set(SEC_FAULT_SPANS.map(s=>s[2]))]; o.expected = (rightDeeper ? 1 : -1) * -1;
    return o; });
  console.log(JSON.stringify(R));
  ok(R.hasRev, 'une faille inverse franchit le profil');
  ok(R.signs && R.signs.length===1 && R.signs[0]===R.expected, 'plan dessiné du côté du bloc relevé (signe '+(R.signs||[]).join(',')+', attendu '+R.expected+')');
  await pg.screenshot({ path: process.env.FIC || '/tmp/faille_inverse_coupe.png' });
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
