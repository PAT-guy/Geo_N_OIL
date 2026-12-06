// V5.124 : coupe d'un dôme de sel. Le sel s'épaissit sous le dôme, son toit remonte, le fût et son chapeau sont tracés ; sans dôme sur le profil, rien ne change.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='2'; menuConfig.mode='expert'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(600); setSpeed(0);
    o.domes = LAST_SALT.length; const d = LAST_SALT[0], row = Math.round(d.y);
    const A = blocks.find(b=>b.x===1&&b.y===row), B = blocks.find(b=>b.x===9&&b.y===row); secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(200);
    [...document.querySelectorAll('button')].find(b=>/Lancer sismique 2D/.test(b.textContent))?.click(); await wait(400); for(let i=0;i<14;i++) monthTick(); renderSection(); await wait(300);
    const svg = document.getElementById('sectionSvg').innerHTML; o.title = /Chapeau du dôme/.test(svg); o.label = /Dôme de sel/.test(svg); o.capLen = SEC_SALT_CAP.length; o.ins = SEC_STEM_INS;
    // une ligne sans dôme
    const far = [0,1,2,3,4,5,6,7,8,9,10,11].find(y=>LAST_SALT.every(s=>Math.abs(s.y-y) > s.r*1.6 + 1));
    const A2 = blocks.find(b=>b.x===1&&b.y===far), B2 = blocks.find(b=>b.x===9&&b.y===far); secRemember(A2.id,B2.id); secReopen(A2.id,B2.id); await wait(200); renderSection(); await wait(300);
    o.farTitle = /Chapeau du dôme/.test(document.getElementById('sectionSvg').innerHTML); o.farIns = SEC_STEM_INS; o.far = far; return o; });
  console.log(JSON.stringify(R));
  ok(R.domes >= 1, 'la carte porte au moins un dôme de sel');
  ok(R.title && R.label && R.capLen >= 1, 'coupe à travers le dôme : fût, chapeau et étiquette tracés');
  ok(R.ins >= 10, 'V5.127 : les couches viennent buter contre le fût (points de contact insérés : '+R.ins+')');
  ok(!R.farTitle && R.farIns === 0, 'coupe loin du dôme : aucun fût');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
