// Valeur et incertitude séparées (V5.59) : les couches qualité et profondeur montrent la valeur seule ; l'incertitude a sa couche ; une case à cocher superpose les hachures ; le choix est conservé.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const o={}; document.getElementById('geoSeed').value='77'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='77'; labOptLaunch(); await new Promise(r=>setTimeout(r,900)); setSpeed(0); G.budget=60e6; LABOPT.pick=false; G.labOpt.pick=false; performStudy(null,'gravity');
    const land=blocks.filter(b=>!b.isOffshore&&!b.inSalt), nn=Math.sqrt(blocks.length)|0, idOf=(x,y)=>blocks.find(b=>b.x===x&&b.y===y).id;
    for(const [a,b2] of [[idOf(1,2),idOf(nn-2,2)],[idOf(1,nn-3),idOf(nn-2,nn-3)]]){ G.sectionA=a; G.sectionB=b2; performStudy(null,'seismic2d'); }
    for(const b of land.filter(b=>b.studies.some(s=>s.type==='seismic2d')).filter((_,i)=>i%5===0)) performStudy(b.id,'seismic3d');
    const to=m=>{ for(let k=0;k<5 && document.getElementById('krgBtn').dataset.mode!==m;k++) document.getElementById('krgBtn').click(); };
    const n=sel=>document.querySelectorAll(sel).length, vis=()=>getComputedStyle(document.getElementById('krgUncLbl')).display!=='none';
    to('q'); await new Promise(r=>setTimeout(r,150)); o.qVal=n('.block .krg'); o.qHatch=n('#grid .block .unc'); o.qBox=vis();
    document.getElementById('krgUncChk').click(); await new Promise(r=>setTimeout(r,150)); o.qHatchOn=n('#grid .block .unc'); o.stored=localStorage.getItem('geoexplorer_krgunc');
    to('z'); await new Promise(r=>setTimeout(r,150)); o.zHatchOn=n('#grid .block .unc'); o.zBox=vis();
    document.getElementById('krgUncChk').click(); await new Promise(r=>setTimeout(r,150)); o.zHatchOff=n('#grid .block .unc');
    to('unc'); await new Promise(r=>setTimeout(r,150)); o.uncOnly=n('#grid .block .unc')>0 && n('.block .krg')===0; o.uncBox=vis();
    to(''); o.offBox=vis(); return o; });
  ok(r.qVal>0 && r.qHatch===0,'couche qualité : valeur seule, sans hachures ('+r.qVal+' cases colorées)');
  ok(r.qBox,'la case « Hachures d\'incertitude » apparaît sur la couche de valeur');
  ok(r.qHatchOn>0 && r.stored==='1','cochée : les hachures se superposent, choix enregistré ('+r.qHatchOn+' cases)');
  ok(r.zHatchOn>0 && r.zBox,'la case vaut aussi pour la profondeur');
  ok(r.zHatchOff===0,'décochée : valeur seule de nouveau');
  ok(r.uncOnly && !r.uncBox,'couche incertitude : hachures seules, sans la case');
  ok(!r.offBox,'couche éteinte : case masquée');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
