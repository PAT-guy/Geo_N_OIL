// Tutoriel et glossaire à jour (V5.50) : Atelier diagraphies et deux autres mini-jeux récents, fourchettes « 9 fois sur 10 », la probabilité de la carte ne vaut pas pour une frac ; quatre termes de glossaire (intervalle à 90 %, épaisseur utile, caliper, probabilité de piège et frac).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={}; document.getElementById('openTutorialBtn').click(); const bodies=[]; for(let i=0;i<30;i++){ bodies.push(document.getElementById('tutoSlideBody').textContent); const nb=document.getElementById('tutoNextBtn'); if(/Terminer|Finish/.test(nb.textContent)) break; nb.click(); } o.all=bodies.join(' | ');
    document.getElementById('geoSeed').value='12'; labOptLaunch(); await new Promise(r=>setTimeout(r,800)); document.getElementById('pauseMenu').classList.add('open'); showPauseView('glossary'); o.gl=document.getElementById('glossaryContent').textContent; return o; });
  ok(/Atelier diagraphies/.test(r.all) && /Cette faille scelle-t-elle/.test(r.all) && /lame mince/.test(r.all),'dernière diapositive : Atelier diagraphies, mini-jeu des failles et des lames minces');
  ok(/neuf fois sur dix entre A et B/.test(r.all) && !/bande en pointillés/.test(r.all),'diapositive d\'incertitude : fourchette en fréquence, plus de bande sur la coupe (V5.122)');
  ok(/probabilité d'un piège conventionnel/.test(r.all) && /ne dit rien d'une frac/.test(r.all),'diapositive de frac : la probabilité de la carte ne vaut pas pour une frac');
  ok(/Intervalle à 90 %/.test(r.gl) && /Épaisseur utile \(net pay\)/.test(r.gl) && /Caliper et trou éboulé/.test(r.gl) && /Probabilité de piège et frac/.test(r.gl),'glossaire : quatre nouveaux termes');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
