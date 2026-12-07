// V5.138 : panneaux Bloc et Études vides : quatre étapes de campagne, la première non faite mise en avant ; texte courant justifié ; huile verte et gaz rouge aux listes.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='2'; menuConfig.mode='junior'; menuConfig.basinType='paris'; menuConfig.seed='2'; menuConfig.gridSize=8; labOptLaunch(); await wait(400); setSpeed(0);
    renderStudiesPanel(null); renderGeoPanel(null);
    const st = document.getElementById('studiesContent'), ge = document.getElementById('geoContent');
    o.steps0 = st.querySelectorAll('span').length; o.btn0 = [...st.querySelectorAll('button')].length; o.geoCard = /Par où continuer/.test(ge.textContent); o.checks0 = (st.textContent.match(/✓/g)||[]).length;
    G.budget = 1e9; performStudy(0,'gravity'); renderStudiesPanel(null); o.checks1 = (st.textContent.match(/✓/g)||[]).length; o.btn1 = st.querySelectorAll('button').length;
    o.justify = getComputedStyle(document.querySelector('.guide-text') || st).textAlign;
    return o; });
  console.log(JSON.stringify(R));
  ok(R.geoCard && R.steps0 >= 4, 'carte « Par où continuer ? » dans Bloc et Études (4 étapes)');
  ok(R.btn0 === 1 && R.checks0 === 0, 'au départ : un seul bouton (gravimétrie), aucune étape cochée');
  ok(R.checks1 === 1 && R.btn1 === 0, 'après la gravimétrie : étape 1 cochée, plus de bouton');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
