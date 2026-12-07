// V5.151 : le voisin n'occupe plus forcément tout le bord : tronçon de 55 à 100 % de sa longueur, tiré sur un flux propre à la graine (reproductible, différent d'une carte à l'autre).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = { spans:[], partial:0, zones:0, bad:0, sig:[] };
    for(const sd of ['1','2','3','4','5','6','7','8']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(300); setSpeed(0);
      const c = dataCatalog(); const sig = c.zones.map(z=>z.edge+z.span.join('-')).join('|'); o.sig.push(sig);
      c.zones.forEach(z=>{ o.zones++; o.spans.push(z.span[1]-z.span[0]+1); if(z.span[1]-z.span[0]+1 < 12) o.partial++; const vert = (z.edge==='N'||z.edge==='S'); if(!z.ids.every(id=>{ const b = blocks[id], a = vert ? b.x : b.y; return a>=z.span[0] && a<=z.span[1]; })) o.bad++; if(z.ids.length < 3) o.bad++; }); }
    document.getElementById('geoSeed').value='3'; menuConfig.seed='3'; labOptLaunch(); await wait(300); o.again = dataCatalog().zones.map(z=>z.edge+z.span.join('-')).join('|') === o.sig[2];
    return o; });
  console.log(JSON.stringify({ ...R, sig:R.sig.length }));
  ok(R.zones >= 8, 'des zones sur les cartes testées ('+R.zones+')');
  ok(R.partial >= 3, 'plusieurs zones ne couvrent qu\'un tronçon du bord ('+R.partial+')');
  ok(new Set(R.sig).size >= 5, 'la disposition change d\'une graine à l\'autre ('+new Set(R.sig).size+' dispositions sur 8)');
  ok(R.bad === 0, 'tous les blocs vendus sont dans le tronçon, au moins 3 par zone');
  ok(R.again, 'même graine, même disposition');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
