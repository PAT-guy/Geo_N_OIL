// V5.209 (maquette L1.1) : « Autres parcours » en quatre cartes, lien « Plus » qui replie bassin et outils pour un vrai premier lancement, résumé du bas en deux lignes.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1440, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ Object.defineProperty(navigator,'webdriver',{get:()=>false}); window.__homeFirstRun = true; try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(800);
  const vis = sel => pg.evaluate(s=>{ const e = document.querySelector(s); return !!e && getComputedStyle(e).display!=='none' && e.getBoundingClientRect().height>0; }, sel);
  const cards = await pg.evaluate(()=>[...document.querySelectorAll('#quickOther > *')].map(e=>e.id||e.dataset.mode));
  ok(cards.length===4 && cards.includes('dailyBtn') && cards.includes('h2he') && cards.includes('tp') && cards.includes('quickMiniBtn'), 'quatre cartes « Autres parcours » : '+cards.join(', '));
  ok(!(await vis('#quickBasin')) && !(await vis('#menuImportBtn')), 'premier lancement : bassin et outils repliés derrière « Plus »');
  ok(await vis('#homeMoreBtn') && await vis('#startBtn'), 'le lien « Plus » et le bouton DÉMARRER restent visibles');
  await pg.click('#homeMoreBtn'); await pg.waitForTimeout(200);
  ok(await vis('#quickBasin') && await vis('#menuImportBtn') && await vis('#openTutorialBtn'), 'le lien déplie bassin, import, tutoriel');
  const sum = await pg.evaluate(()=>document.getElementById('startSum').textContent);
  ok(/^Découverte · environ 10 minutes\ncarte 8×8 · règles allégées · sans Finance$/.test(sum), 'résumé du bas en deux lignes : '+JSON.stringify(sum));
  await pg.evaluate(()=>document.querySelector('#quickModes .q-mode[data-mode="junior"]').click()); await pg.waitForTimeout(100);
  const s2 = await pg.evaluate(()=>document.getElementById('startSum').textContent); ok(/ · 25 ans de jeu\ncarte 12×12/.test(s2), 'Junior : '+JSON.stringify(s2));
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
