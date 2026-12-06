// V5.135 : sous le sel, le rejet d'une faille reste visible à la coupe (la droite régionale du sel l'effaçait : gulf_coast, graine 2, profil A(1,4) B(9,4)).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById('geoSeed').value='2'; menuConfig.mode='junior'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0);
    const A = blocks.find(b=>b.x===1&&b.y===4), B = blocks.find(b=>b.x===9&&b.y===4); secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(150);
    [...document.querySelectorAll('button')].find(b=>/Lancer sismique 2D/.test(b.textContent))?.click(); await wait(300); for(let i=0;i<14;i++) monthTick(); renderSection(); await wait(250);
    const D = SEC_DISP.filter(d=>d.layers && d.layers[0] && d.b), at = x => D.find(d=>d.b.x===x), last = d=>d.layers[d.layers.length-1].top;
    return { top: at(4).layers[0].top - at(3).layers[0].top, deep: last(at(4)) - last(at(3)) }; });
  console.log(JSON.stringify(R));
  ok(Math.abs(R.top) > 150, 'faille nette en surface ('+Math.round(R.top)+' m)');
  ok(R.deep * R.top > 0 && Math.abs(R.deep) > 0.6*Math.abs(R.top), 'rejet du socle dans le même sens et supérieur à 60 % de celui du toit ('+Math.round(R.deep)+' m)');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
