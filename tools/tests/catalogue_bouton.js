// V5.170 : le bouton « Voir le catalogue » reste proposé sur la carte « Données des voisins » même pour un bloc hors zone ; en Découverte la carte est volontairement absente.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1280,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const R = await pg.evaluate(async ()=>{ const o={}; for(const [m,bt,gs] of [['junior','aquitaine',12],['decouverte','paris',8]]){ document.getElementById('geoSeed').value='91'; menuConfig.mode=m; menuConfig.basinType=bt; menuConfig.gridSize=gs; labOptLaunch(); await new Promise(r=>setTimeout(r,1200)); setSpeed(0);
      const out = blocks.find(b=>!dataZoneOf(b)), inn = blocks.find(b=>dataZoneOf(b)); o[m] = { out: out ? dataStudyCardHtml(out) : null, inn: inn ? dataStudyCardHtml(inn) : null }; } return o; });
  ok(R.junior.out && /Voir la zone/.test(R.junior.out) && /Voir le catalogue/.test(R.junior.out),'bloc hors zone : bouton de la zone ET bouton du catalogue');
  ok(R.junior.inn && /Voir le catalogue/.test(R.junior.inn),'bloc dans une zone : bouton du catalogue');
  ok(R.decouverte.out==='' && R.decouverte.inn==='','Découverte : pas de carte voisins (règles allégées)');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
