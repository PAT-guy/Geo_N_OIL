// V5.139 : le guide porte une barre d'avancement continue (les traits entre étapes se remplissent) avec le détail de l'étape en cours.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  for(const [w,label] of [[1300,'bureau'],[390,'mobile']]){
    const pg = await br.newPage({ viewport:{ width:w, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
    await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); localStorage.setItem('geoexplorer_guide','1'); }catch(e){} });
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
    const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
      document.getElementById('geoSeed').value='2'; menuConfig.mode='junior'; menuConfig.basinType='paris'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0); G.budget = 1e9;
      const fill = ()=>[...document.querySelectorAll('#guideBar .guide-steps li')].map(l=>+l.style.getPropertyValue('--f')); const mini = ()=>(document.querySelector('#guideBar .guide-mini span:last-child')||{}).textContent||'';
      renderGuide(); o.f0 = fill(); o.cur0 = g0 = guideCompute().cur;
      performStudy(0,'gravity'); const A = blocks.find(b=>b.x===1&&b.y===5), B = blocks.find(b=>b.x===9&&b.y===5); secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(120); renderGuide(); o.cur1 = guideCompute().cur; o.f1 = fill();
      const prof = getProfileBlocks(G.sectionA, G.sectionB); performStudy(prof[0].b.id,'seismic2d'); renderGuide(); o.cur2 = guideCompute().cur; o.f2 = fill(); o.txt2 = mini(); o.n2 = [...document.querySelectorAll('#guideBar .gs-n')].map(x=>x.textContent); performStudy(prof[0].b.id,'seismic3d'); o.d3 = guideDetail({cur:3}); renderGuide(); o.curAfter3d = guideCompute().cur; o.prof = prof.length;
      return o; });
    console.log(label, JSON.stringify(R));
    ok(R.cur0 === 0 && R.f0.every(v=>v===0 || v===1), label+' : au départ, aucun trait partiel');
    ok(R.cur1 === 2 && R.f1[1]===1 && R.f1[2]===1, label+' : coupe tracée, traits jusqu\'à l\'étape 3 pleins');
    ok(R.cur2 === 3 && R.f2[3] === 1 && R.f2[4] === 0 && R.n2.length===1 && R.n2[0]==='0/4', label+' : après la 2D, étape 4 avec son compteur ('+R.n2.join()+')');
    ok(R.d3.n === '1/4' && Math.abs(R.d3.f-0.25)<1e-9, label+' : une 3D sur quatre : trait rempli au quart ('+R.d3.n+')');
    if(label==='mobile') ok(/·\s*\d+\/\d+/.test(R.txt2), 'mobile : le détail figure dans la ligne d\'état ('+R.txt2+')');
    await pg.close(); }
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
