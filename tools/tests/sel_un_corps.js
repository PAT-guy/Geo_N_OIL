// V5.130 (seuil 5 px : le toit enregistré est une polyligne, le tracé une courbe lissée) : la couche de sel et le fût du diapir ne font qu'un corps. Les racines finissent sur le toit réel de la couche (pas de base plate), la couche de sel est opaque comme le fût, et le corps ne descend pas sous le toit de la couche.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = { cas:0, ecartRacine:0, sousToit:0, opaque:0, nonOpaque:0 };
    const gap = (x,y) => { let best = null; SEC_SALT_TOP.forEach(T=>{ if(x < T[0].x - 1 || x > T[T.length-1].x + 1) return; const k = T.findIndex(q=>q.x >= x); const t = k <= 0 ? T[0].y : T[k-1].y + (T[k].y - T[k-1].y)*(x - T[k-1].x)/Math.max(1e-6, T[k].x - T[k-1].x); if(best === null || Math.abs(t-y) < best) best = Math.abs(t-y); }); return best; };   // écart au toit de la couche de sel (fragment le plus proche)
    for(const [bt,sd] of [['gulf_coast','2'],['gulf_coast','3'],['gulf_coast','5'],['north_sea','1'],['passive','2']]){
      document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0); if(!LAST_SALT.length) continue;
      const d = LAST_SALT[0], row = Math.min(11, Math.max(0, Math.round(d.y))), A = blocks.find(b=>b.x===1&&b.y===row), B = blocks.find(b=>b.x===9&&b.y===row); if(!A||!B) continue; secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(150);
      [...document.querySelectorAll('button')].find(b=>/Lancer sismique 2D/.test(b.textContent))?.click(); await wait(300); for(let i=0;i<14;i++) monthTick(); renderSection(); await wait(250);
      if(!SEC_STEMS.length) continue; const svg = document.getElementById('sectionSvg'); const dash = [...svg.querySelectorAll('path')].find(p=>p.getAttribute('stroke-dasharray')==='4 2'); if(!dash) continue; o.cas++;
      const nums = (dash.getAttribute('d').match(/-?\d+\.?\d*/g)||[]).map(Number), xA = nums[0], yA = nums[1], xB = nums[nums.length-2], yB = nums[nums.length-1];
      const gA = gap(xA, yA), gB = gap(xB, yB); if(gA !== null) o.ecartRacine = Math.max(o.ecartRacine, gA); if(gB !== null) o.ecartRacine = Math.max(o.ecartRacine, gB);
      const fill = dash.previousElementSibling; if(fill && fill.getBBox){ const bb = fill.getBBox(); o.sousToit = Math.max(o.sousToit, bb.y + bb.height - (Math.max(yA, yB) + 8)); }
      const salt = [...svg.querySelectorAll('path.sec-layer-poly')].find(p=>+p.getAttribute('data-li') === SEC_STEM_IS); if(salt){ if(+salt.getAttribute('fill-opacity') === 1) o.opaque++; else o.nonOpaque++; } }
    return o; });
  console.log(JSON.stringify(R));
  ok(R.cas >= 2, 'au moins deux coupes à travers un fût ('+R.cas+')');
  ok(R.ecartRacine <= 5, 'les racines finissent sur le toit de la couche de sel (écart max '+R.ecartRacine.toFixed(1)+' px)');
  ok(R.sousToit <= 12, 'le corps ne descend pas sous le toit de la couche (dépassement max '+R.sousToit.toFixed(1)+' px)');
  ok(R.nonOpaque === 0 && R.opaque >= 2, 'la couche de sel est opaque comme le fût ('+R.opaque+' opaques, '+R.nonOpaque+' non)');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
