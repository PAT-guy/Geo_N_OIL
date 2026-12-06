// V5.129 : pas de vide entre les couches, ni le long des failles. On sonde la coupe en grille (elementsFromPoint) : dans chaque colonne, entre la première et la dernière couche touchées, tout point doit tomber dans un polygone de couche.
// Une fente d'un seul pas d'échantillonnage (2 px, cachée par le trait de limite) est tolérée ; le corps du diapir, dessiné par-dessus, est exclu ; au-delà, c'est un vide visible.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = { sections:0, samples:0, bad:[], big:0, faults:0 };
    for(const [bt,sd] of [['gulf_coast','2'],['gulf_coast','5'],['north_sea','1'],['rift','1'],['foreland','1'],['paris','1']]){
      document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0);
      for(const row of [2,5,8]){ const A = blocks.find(b=>b.x===1&&b.y===row), B = blocks.find(b=>b.x===9&&b.y===row); if(!A||!B) continue; secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(120);
        [...document.querySelectorAll('button')].find(b=>/Lancer sismique 2D/.test(b.textContent))?.click(); await wait(250); for(let i=0;i<14;i++) monthTick(); renderSection(); await wait(200);
        const svg = document.getElementById('sectionSvg'), m = svg.getScreenCTM(), polys = [...svg.querySelectorAll('path.sec-layer-poly')]; if(!polys.length) continue; o.sections++; o.faults += SEC_FAULT_SPANS.length ? 1 : 0;
        const vb = svg.viewBox.baseVal; let ytop = 1e9, ybot = -1e9; polys.forEach(p=>{ const b = p.getBBox(); ytop = Math.min(ytop,b.y); ybot = Math.max(ybot,b.y+b.height); }); ybot = Math.min(ybot, SEC_FAULT_Y0+SEC_FAULT_PH-2);
        for(let x=54;x<vb.width-32;x+=2){ if(SEC_STEMS.some(st=>Math.abs(x-st.cx) < st.hw*1.05)) continue; const col = [];   // sous le corps du diapir, dessiné par-dessus : pas une couche
          for(let y=ytop+2;y<ybot-2;y+=2){ const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const c = pt.matrixTransform(m); col.push([y, !!document.elementsFromPoint(c.x,c.y).find(e=>e.classList&&e.classList.contains('sec-layer-poly'))]); }
          const f = col.findIndex(q=>q[1]), l = col.map(q=>q[1]).lastIndexOf(true); let run = 0; for(let i=f;i>=0&&i<=l;i++){ o.samples++; if(!col[i][1]){ run++; if(run === 2){ o.big++; if(o.bad.length < 5) o.bad.push(bt+' '+sd+' rangée '+row+' x='+x+' y='+col[i][0]); } } else run = 0; } } } }
    return o; });
  console.log(JSON.stringify(R));
  ok(R.sections >= 12, 'au moins 12 coupes contrôlées ('+R.sections+')');
  ok(R.big === 0, 'aucun vide de plus de 2 px entre couches ni contre les failles ('+R.big+' colonnes touchées '+R.bad.join(' | ')+')');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
