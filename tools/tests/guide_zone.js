// Guide et tutoriel (V5.54) : le tutoriel décrit l'outil Zone 3D ; le guide signale un sommet gravimétrique et propose la zone (texte seul, l'action proposée ne change pas) ; la suggestion disparaît une fois la zone acquise.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={}; document.getElementById('openTutorialBtn').click(); const bodies=[]; for(let i=0;i<30;i++){ bodies.push(document.getElementById('tutoSlideBody').textContent); const nb=document.getElementById('tutoNextBtn'); if(/Terminer|Finish/.test(nb.textContent)) break; nb.click(); } o.tuto=bodies.join(' | ');
    document.getElementById('geoSeed').value='7000'; menuConfig.mode='expert'; menuConfig.basinType='permian'; menuConfig.seed='7000'; labOptLaunch(); await new Promise(r=>setTimeout(r,700)); setSpeed(0); G.budget=60e6;
    o.before=guideCompute().text; performStudy(null,'gravity'); const peaks=blocks.filter(b=>!b.isOffshore&&!b.inSalt&&gravPeak(b)); o.peaks=peaks.length; const P=peaks[0];
    o.hint=guideGeoHint(P); o.src=guideCompute.toString(); const gc=guideCompute(); o.step=gc.text; o.act=gc.act && gc.act.call;
    // une fois la zone acquise autour du sommet, la suggestion disparaît
    const Z=window.__z3d, N=Math.max(...blocks.map(b=>b.x)), by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y); const rect=Z.rectFrom(by(Math.max(0,P.x-1),Math.max(0,P.y-1)).id, by(Math.min(N,P.x+2),Math.min(N,P.y+2)).id); Z.launch(rect); document.getElementById('z3dModal').classList.remove('open'); o.hintAfter=guideGeoHint(P);
    return o; });
  ok(/Zone 3D/.test(r.tuto) && /carte structurale/.test(r.tuto) && /fermetures/.test(r.tuto),'tutoriel : l\'outil Zone 3D, la carte structurale et les fermetures');
  ok(/Zone 3D/.test(r.src) && /Sommet gravimétrique/.test(r.src),'guide : le texte de l\'étape « tracez une coupe » mentionne la Zone 3D (texte seul)');
  ok(r.peaks>0 && /sommet gravimétrique/.test(r.hint) && /Zone 3D/.test(r.hint) && /M\$|k\$/.test(r.hint),'guide : sur un sommet gravimétrique, la zone 3D est proposée avec son prix : '+r.hint.slice(0,160));
  ok(!/Zone 3D/.test(r.hintAfter),'la suggestion disparaît une fois la zone acquise');
  ok(!/zone/i.test(r.act||''),'l\'action proposée par le guide ne change pas ('+r.act+')');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
