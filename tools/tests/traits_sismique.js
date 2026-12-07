// V5.169 : seules les coupes dont la sismique 2D est faite restent sur la carte. Une coupe tracée mais pas encore tirée ne reste affichée que tant qu'elle est la coupe courante ; on la retrouve dès que sa sismique est faite.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1280,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const T = await pg.evaluate(async ()=>{ const o={}; document.getElementById('geoSeed').value='777'; menuConfig.daily=null; labOptLaunch(); await new Promise(r=>setTimeout(r,900));
    G.budget=80e6; G.month=1; LABOPT.pick=false; showMobileScreen('map');
    const keys = () => { labDrawSecLine(); const s=document.getElementById('secLineSvg'); return s ? [...s.querySelectorAll('g[data-sec]')].map(g=>g.dataset.sec).sort() : []; };
    // A : tracée puis tirée
    setTool('section'); onBlockClick(0); onBlockClick(5); performStudy(null,'seismic2d'); o.apresTir = keys();
    // B : tracée, pas tirée
    setTool('section'); onBlockClick(20); onBlockClick(30); o.courante = keys();
    // C : une troisième coupe remplace B comme coupe courante, B n'était pas tirée : elle disparaît
    setTool('section'); onBlockClick(40); onBlockClick(60); o.apresC = keys();
    // C tirée, puis retour sur B : B est de nouveau la courante, on la voit, A et C restent
    performStudy(null,'seismic2d'); secReopen(20,30); o.retourB = keys();
    // B tirée : elle reste ensuite même quand une autre coupe est courante
    performStudy(null,'seismic2d'); secReopen(0,5); o.toutes = keys();
    return o; });
  console.log(JSON.stringify(T));
  ok(JSON.stringify(T.apresTir)===JSON.stringify(['0-5']),'la coupe tirée est affichée');
  ok(T.courante.length===2 && T.courante.includes('0-5') && T.courante.includes('20-30'),'la coupe courante non tirée est affichée avec la coupe tirée');
  ok(T.apresC.includes('0-5') && T.apresC.includes('40-60') && !T.apresC.includes('20-30'),'une coupe non tirée disparaît dès qu\'une autre devient la coupe courante');
  ok(T.retourB.length===3,'les coupes tirées restent, et la coupe rouverte reparaît ('+T.retourB.join(',')+')');
  ok(T.toutes.length===3,'une fois tirée, la coupe reste affichée ('+T.toutes.join(',')+')');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
