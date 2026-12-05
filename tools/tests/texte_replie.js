// V5.101 : texte replié par défaut (composant tip). Catalogue des voisins : une ligne courte visible, le détail s'ouvre au toucher, l'état est mémorisé par identifiant.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:700,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    for(let i=1;i<=60;i++){ G.dataCat=null; document.getElementById('geoSeed').value=String(500+i); menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed=String(500+i); menuConfig.gridSize=12; labOptLaunch(); await wait(500); setSpeed(0); const c=dataCatalog(); if(c.zones.length && c.zones[0].ids.length>=6) break; }
    TIP_OPEN.clear(); dataOpen(); const m=()=>document.getElementById('dataModal'); const tips=()=>[...m().querySelectorAll('.tip')];
    const vis = el => el.querySelector('.tip-l') && getComputedStyle(el.querySelector('.tip-l')).display!=='none';
    o.n=tips().length; o.allClosed = tips().every(t=>!vis(t)); o.shorts=tips().map(t=>t.querySelector('.tip-s').textContent.length); o.longs=tips().map(t=>t.querySelector('.tip-l').textContent.length);
    const first=m().querySelector('.tip-b'); const id=first.parentElement.dataset.tip; first.click(); o.opened = vis(m().querySelector('.tip')); o.aria = m().querySelector('.tip-b').getAttribute('aria-expanded');
    dataRenderModal(); o.kept = vis(m().querySelector('.tip')) && TIP_OPEN.has(id);
    m().querySelector('.tip-b').click(); o.closedAgain = !vis(m().querySelector('.tip')) && !TIP_OPEN.has(id);
    o.visibleChars = m().innerText.length;
    return o; });
  console.log(JSON.stringify(R));
  ok(R.n>=3,'au moins 3 textes repliables dans le catalogue ('+R.n+')');
  ok(R.allClosed,'tout est replié à l\'ouverture');
  ok(R.shorts.every(n=>n<=200),'chaque ligne courte tient en 200 caractères au plus (max '+Math.max(...R.shorts)+')');
  ok(R.longs.every((n,i)=>n>R.shorts[i]),'le détail est plus long que la ligne courte');
  ok(R.opened && R.aria==='true','un appui ouvre le détail et met aria-expanded');
  ok(R.kept,'l\'état ouvert survit à un nouveau rendu');
  ok(R.closedAgain,'un second appui referme');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
