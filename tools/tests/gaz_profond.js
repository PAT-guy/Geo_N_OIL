// V5.137 : bassin « Gaz profond » : réservoirs de 5 à 7 km, gaz sec, matériel ultra-profond requis ; les autres bassins ne changent pas.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = { tops:[], gas:0, n:0, eq:null, other:0 };
    for(const sd of ['1','2','3']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType='deep_gas'; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0);
      blocks.forEach(b=>{ o.tops.push(b.topOfReservoir); o.n++; if(b.isGas) o.gas++; }); }
    o.eq = Object.keys(EQUIPMENT); o.ultra = EQUIPMENT.ultra && EQUIPMENT.ultra.maxDepth;
    document.getElementById('geoSeed').value='2'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; labOptLaunch(); await wait(400); setSpeed(0); o.other = Math.max(...blocks.map(b=>b.topOfReservoir));
    return o; });
  const flat = R.tops.filter(v=>v>=6999).length/R.tops.length; const sorted = R.tops.slice().sort((a,b)=>a-b), med = sorted[Math.floor(sorted.length/2)], mx = sorted[sorted.length-1];
  console.log(JSON.stringify({ med:Math.round(med), mx:Math.round(mx), gas:(R.gas/R.n).toFixed(2), other:Math.round(R.other) }));
  ok(med > 4800, 'profondeur médiane du réservoir > 4 800 m ('+Math.round(med)+')');
  ok(mx > 6300 && mx <= 7000, 'le bloc le plus profond atteint 6 300 à 7 000 m ('+Math.round(mx)+')');
  ok(R.gas/R.n > 0.9, 'gaz sec dans plus de 90 % des blocs ('+(R.gas/R.n).toFixed(2)+')');
  ok(flat < 0.12, 'moins de 12 % des blocs collés au plafond de 7 000 m ('+flat.toFixed(2)+')');
  ok(R.ultra === 7500, 'matériel ultra-profond de 7 500 m');
  ok(R.other <= 5500, 'le Gulf Coast ordinaire reste plafonné à 5 500 m ('+Math.round(R.other)+')');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
