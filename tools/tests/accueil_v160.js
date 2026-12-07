// V5.160 : accueil redessiné : icônes au trait (plus d'emoji dans les niveaux), barre de démarrage pleine, premier lancement réduit à la Découverte (présélectionnée), parties suivantes avec les six niveaux.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const mk = async played => { const pg = await br.newPage({ viewport:{ width:420, height:800 } }); pg.on('pageerror', e=>errs.push(e.message));
    await pg.addInitScript(p=>{ window.__homeFirstRun = true; try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); if(p) localStorage.setItem('geoexplorer_played','1'); }catch(e){} }, played);
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(600); return pg; };
  const info = () => { const q = [...document.querySelectorAll('#quickModes .q-mode')]; const vis = e => getComputedStyle(e).display !== 'none';
    const bar = document.querySelector('.start-bar'), r = bar.getBoundingClientRect(), bg = getComputedStyle(bar).backgroundColor;
    return { n:q.length, vis:q.filter(vis).length, emoji:q.some(x=>/[\u{1F300}-\u{1FAFF}⚗]/u.test(x.querySelector('b').textContent)), svg:q.every(x=>x.querySelector('b svg')), sel:(document.querySelector('#quickModes .q-mode.sel')||{dataset:{}}).dataset.mode, mode:menuConfig.mode,
      more:!!document.getElementById('quickMoreBtn'), sum:document.getElementById('startSum').textContent, barBottom:Math.round(r.bottom), vh:innerHeight, solid:bg!=='rgba(0, 0, 0, 0)', start:!!document.getElementById('startBtn') }; };
  const p1 = await mk(true); const a = await p1.evaluate(info);
  const p0 = await mk(false); const f = await p0.evaluate(info); const f2 = await p0.evaluate(()=>{ document.getElementById('quickMoreBtn').click(); return { vis:[...document.querySelectorAll('#quickModes .q-mode')].filter(e=>getComputedStyle(e).display!=='none').length, more:!!document.getElementById('quickMoreBtn'), mode:menuConfig.mode }; });
  console.log(JSON.stringify({a,f,f2}));
  ok(a.n===6 && a.vis===6 && !a.emoji && a.svg, 'parties suivantes : six niveaux, icônes au trait, aucun emoji'); ok(a.sel==='junior' && !a.more, 'niveau par défaut conservé, pas de bouton « autres façons »');
  ok(a.solid && a.sum.length>10 && a.start, 'barre de démarrage pleine avec résumé'); ok(a.barBottom>=a.vh-2, 'la barre colle au bas de l\'écran ('+a.barBottom+'/'+a.vh+')');
  ok(f.vis===1 && f.more && f.mode==='decouverte' && f.sel==='decouverte', 'premier lancement : seule la Découverte, présélectionnée (mode '+f.mode+')');
  ok(f2.vis===6 && !f2.more && f2.mode==='decouverte', '« Autres façons de jouer » déplie les six niveaux sans changer le choix');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
