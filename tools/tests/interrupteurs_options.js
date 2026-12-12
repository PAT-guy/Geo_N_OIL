// Interrupteurs du panneau « Options de la partie » : l'entrée doit remplir son interrupteur (42 x 24) sur téléphone.
const { chromium, devices } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const ctx=await br.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(()=>{ labOptOpen('start'); const r=[...document.querySelectorAll('.lo-sw')].map(l=>{ const i=l.querySelector('input'), a=i.getBoundingClientRect(), b=l.getBoundingClientRect(); return [a.width,a.height,b.width,b.height]; }); const cs=getComputedStyle(document.querySelector('.lo-sw input')); return { n:r.length, bad:r.filter(x=>Math.abs(x[0]-x[2])>0.5||Math.abs(x[1]-x[3])>0.5).length, w:cs.width, wset:/100%|42px/.test(document.styleSheets.length?[...document.styleSheets].flatMap(s=>[...s.cssRules]).filter(r=>r.selectorText==='.lo-sw input').map(r=>r.style.width).join(''):'') }; });
  ok(R.n>=8 && R.bad===0, R.n+' interrupteurs, tous de la taille de leur piste');
  ok(R.wset, 'la largeur de l\'entrée est posée explicitement (WebKit ne l\'étire pas avec inset:0)');
  ok(errs.length===0,'aucune erreur JS');
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
