// V5.104 : le panneau Finance replie ses lignes explicatives grises longues ; boutons et chiffres restent visibles.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:700,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById('geoSeed').value='7'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.gridSize=12; menuConfig.financeMode=true; labOptLaunch(); await wait(600); setSpeed(0); TIP_OPEN.clear();
    renderFinancePanel(); const el=document.getElementById('financeContent'); const tips=[...el.querySelectorAll('.tip')];
    const vis=t=>getComputedStyle(t.querySelector('.tip-l')).display!=='none';
    o.fin=G.financeMode; o.n=tips.length; o.closed=tips.every(t=>!vis(t)); o.shorts=tips.map(t=>t.querySelector('.tip-s').textContent.length);
    o.longMuted=[...el.querySelectorAll('[style*="var(--muted)"]')].filter(d=>d.children.length===0 && d.textContent.length>110 && !d.closest('.tip-l')).length;
    o.loanBtns=el.querySelectorAll('button[onclick^="takeLoan"]').length; o.hedgeBtns=el.querySelectorAll('button[onclick^="activateHedge"]').length;
    if(tips[0]){ tips[0].querySelector('.tip-b').click(); o.open=vis(el.querySelector('.tip')); renderFinancePanel(); o.kept=vis(el.querySelector('.tip')); }
    return o; });
  console.log(JSON.stringify(R));
  ok(R.fin===true,'partie en mode Finance');
  ok(R.n>=1,'au moins 1 texte repliable dans la Finance ('+R.n+')');
  ok(R.closed,'tout est replié à l\'ouverture');
  ok(R.shorts.every(n=>n<=200),'lignes courtes de 200 caractères au plus');
  ok(R.longMuted===0,'plus de ligne grise longue en clair');
  ok(R.loanBtns>=2 && R.hedgeBtns===3,'les boutons d\'emprunt et de couverture restent visibles');
  ok(R.open && R.kept,'un appui ouvre, l\'état survit au nouveau rendu');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
