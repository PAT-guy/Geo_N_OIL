// V5.146 : légende de la coupe repliable (ruban + grille) et repères d'horizons à l'intérieur du tracé.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  for(const [w,label] of [[430,'téléphone'],[1300,'bureau']]){
    const pg = await br.newPage({ viewport:{ width:w, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
    await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
    const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
      document.getElementById('geoSeed').value='2'; menuConfig.mode='junior'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(500); setSpeed(0);
      const A = blocks.find(b=>b.x===1&&b.y===4), B = blocks.find(b=>b.x===9&&b.y===4); secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(150);
      [...document.querySelectorAll('button')].find(b=>/Lancer sismique 2D/.test(b.textContent))?.click(); await wait(300); for(let i=0;i<14;i++) monthTick(); renderSection(); await wait(250);
      const w = document.querySelector('.sl-wrap'); o.has = !!w; o.open0 = w && w.open; o.strip = document.querySelectorAll('.sl-strip i').length; o.items = document.querySelectorAll('.sl-grid .sl-item').length; o.sub = [...document.querySelectorAll('.sl-sub')].some(e=>/Ma/.test(e.textContent));
      w.open = !w.open; await wait(100); o.mem = SEC_LEG_OPEN === w.open; renderSection(); await wait(100); o.keep = document.querySelector('.sl-wrap').open === w.open;
      const hs = [...document.querySelectorAll('#sectionSvg text')].filter(t=>/^H\d+$/.test(t.textContent)), tick = document.querySelector('#sectionSvg line'); o.nH = hs.length; o.hInside = hs.every(t=>t.getAttribute('text-anchor')==='start');
      return o; });
    console.log(label, JSON.stringify(R));
    ok(R.has && R.strip === R.items && R.items >= 3, label+' : ruban et grille de lithologies ('+R.items+')');
    ok(R.open0 === (w >= 860), label+' : '+(w>=860 ? 'légende ouverte sur grand écran' : 'légende repliée sur téléphone'));
    ok(R.sub, label+' : âge des formations conservé dans le détail');
    ok(R.mem && R.keep, label+' : l\'état ouvert ou replié survit au rafraîchissement de la coupe');
    ok(R.nH >= 3 && R.hInside, label+' : repères d\'horizons dans le tracé ('+R.nH+')'); await pg.close(); }
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
