// V5.110 : gabarit commun des mini-jeux migrés (coupe sismique) : barre de progression, question courte dépliable, cibles tactiles, pas de débordement, bilan commun.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  for(const w of [320, 390]){
    const pg = await br.newPage({ viewport:{ width:w, height:800 } }); pg.on('pageerror', e=>errs.push(e.message));
    await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
    const R = await pg.evaluate(async()=>{ const o = {}; const wait = ms=>new Promise(r=>setTimeout(r,ms)); document.getElementById('seiOpenBtn').click(); await wait(300);
      const m = document.getElementById('seiGameModal'); o.open = m.classList.contains('open'); o.bar = !!document.getElementById('seiBar'); o.chip = !!m.querySelector('.sei-q .qz-kind');
      o.visibleLen = [...m.querySelectorAll('.sei-q .tip-s')].map(e=>e.textContent.length)[0]; o.tip = !!m.querySelector('.sei-q .tip-b'); o.scrollX = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1;
      m.querySelector('.sei-q .tip-b').click(); o.opened = m.querySelector('.sei-q .tip').classList.contains('open');
      o.tapH = Math.min(...[...m.querySelectorAll('.sei-q .tip-b, #seiClose')].map(b=>b.getBoundingClientRect().height));
      o.barBefore = document.getElementById('seiBar').style.width;
      const svg = document.getElementById('seiSvg'), r = svg.getBoundingClientRect(); svg.dispatchEvent(new MouseEvent('click', { clientX:r.left+r.width/2, clientY:r.top+r.height/2, bubbles:true })); await wait(200);
      o.nextShown = document.getElementById('seiNext').style.display !== 'none'; o.nextH = document.getElementById('seiNext').getBoundingClientRect().height;
      // fin de manche : on répond à tout
      let g = 0; while(g++ < 30){ const nx = document.getElementById('seiNext'); if(nx.style.display==='none'){ const sv = document.getElementById('seiSvg'); if(!sv) break; const rr = sv.getBoundingClientRect(); sv.dispatchEvent(new MouseEvent('click', { clientX:rr.left+rr.width/3, clientY:rr.top+rr.height/2, bubbles:true })); await wait(50); } else { if(/Rejouer|Play again/.test(nx.textContent)) break; nx.click(); await wait(50); } }
      o.result = !!m.querySelector('.mg-res .qz-big'); o.barEnd = document.getElementById('seiBar').style.width; return o; });
    console.log(w, JSON.stringify(R));
    ok(R.open && R.bar && R.chip && R.tip, w+' : jeu ouvert, barre, puce et question dépliable');
    ok(R.visibleLen <= 120, w+' : question visible courte ('+R.visibleLen+' caractères)');
    ok(R.opened, w+' : le détail se déplie');
    ok(!R.scrollX, w+' : pas de défilement horizontal');
    ok(R.tapH >= 40 && R.nextShown && R.nextH >= 44, w+' : cibles tactiles >= 40 px (min '+Math.round(R.tapH)+', suite '+Math.round(R.nextH)+')');
    ok(R.result && R.barEnd==='100%', w+' : bilan commun et barre à 100 %');
    const G = await pg.evaluate(async()=>{ const o = {}; const wait = ms=>new Promise(r=>setTimeout(r,ms)); document.getElementById('seiGameModal').classList.remove('open'); document.getElementById('gsOpenBtn').click(); await wait(300);
      const m = document.getElementById('gsGameModal'); o.open = m.classList.contains('open'); o.bar = !!document.getElementById('gsBar'); o.chip = !!m.querySelector('.gs-q .qz-kind'); o.tip = !!m.querySelector('.gs-q .tip-b'); o.visibleLen = (m.querySelector('.gs-q .tip-s')||{textContent:''}).textContent.length;
      o.scrollX = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1; o.actH = document.getElementById('gsAct').getBoundingClientRect().height; o.tapH = Math.min(...[...m.querySelectorAll('.gs-q .tip-b, #gsClose')].map(b=>b.getBoundingClientRect().height));
      for(let i=0;i<7;i++){ document.getElementById('gsAct').click(); await wait(60); if(m.querySelector('.mg-res')) break; }
      o.result = !!m.querySelector('.mg-res .qz-big'); o.barEnd = document.getElementById('gsBar').style.width; return o; });
    console.log(w, 'variogramme', JSON.stringify(G));
    ok(G.open && G.bar && G.chip && G.tip && G.visibleLen <= 120, w+' variogramme : barre, puce, question courte dépliable ('+G.visibleLen+' caractères)');
    ok(!G.scrollX && G.tapH >= 40 && G.actH >= 44, w+' variogramme : pas de débordement, cibles tactiles (min '+Math.round(G.tapH)+', bouton '+Math.round(G.actH)+')');
    ok(G.result && G.barEnd==='100%', w+' variogramme : bilan commun et barre à 100 %');
    const C = await pg.evaluate(async()=>{ const o = {}; const wait = ms=>new Promise(r=>setTimeout(r,ms)); document.getElementById('gsGameModal').classList.remove('open'); document.getElementById('cardGameOpenBtn').click(); await wait(300);
      const m = document.getElementById('cardGameModal'); o.open = m.classList.contains('open'); o.bar = document.getElementById('cgBar').style.width; o.tip = !!m.querySelector('#cgSub .tip-b'); o.visibleLen = (m.querySelector('#cgSub .tip-s')||{textContent:''}).textContent.length;
      o.scrollX = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1;
      const cats = [...new Set([...m.querySelectorAll('.cg-card')].map(c=>c.dataset.cat))]; cats.forEach(c=>m.querySelector('.cg-card[data-cat="'+c+'"]').click()); o.barFull = document.getElementById('cgBar').style.width; o.drillH = document.getElementById('cgDrillBtn').getBoundingClientRect().height;
      document.getElementById('cgDrillBtn').click(); await wait(100); const rs = document.getElementById('cgResult'); o.res = rs.classList.contains('show') && (rs.classList.contains('ok') || rs.classList.contains('ko')); o.resTip = !!rs.querySelector('.tip-b'); o.resLen = rs.querySelector('.tip-s') ? rs.querySelector('.tip-s').textContent.length : 0; return o; });
    console.log(w, 'cartes', JSON.stringify(C));
    ok(C.open && C.tip && C.visibleLen <= 120 && C.bar==='0%' && C.barFull==='100%', w+' cartes : intro courte dépliable ('+C.visibleLen+' caractères), barre 0 puis 100 % avec 4 cartes');
    ok(!C.scrollX && C.drillH >= 44, w+' cartes : pas de débordement, bouton Forer >= 44 px ('+Math.round(C.drillH)+')');
    ok(C.res && C.resTip, w+' cartes : résultat coloré avec le détail du calcul replié');
    const D = await pg.evaluate(async()=>{ const o = {}; const wait = ms=>new Promise(r=>setTimeout(r,ms)); document.getElementById('cardGameModal').classList.remove('open'); document.getElementById('dgOpenBtn').click(); await wait(300);
      const m = document.getElementById('dgModal'); o.open = m.classList.contains('open'); o.bar = !!document.getElementById('dgBar'); const bs = [...m.querySelectorAll('#dgMenu button:not(.tip-b)')]; o.n = bs.length; o.minH = Math.min(...bs.map(b=>b.getBoundingClientRect().height)); o.tip = !!m.querySelector('#dgMenu .tip-b');
      o.longest = Math.max(...bs.map(b=>b.textContent.length)); o.scrollX = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1; o.closeH = document.getElementById('dgClose').getBoundingClientRect().height;
      bs[0].click(); await wait(300); o.playBar = document.getElementById('dgBar').style.width; o.scrollXPlay = document.documentElement.scrollWidth > innerWidth + 1; return o; });
    console.log(w, 'diagraphies', JSON.stringify(D));
    ok(D.open && D.bar && D.n===5 && D.tip, w+' diagraphies : barre, 5 parcours, intro dépliable');
    ok(D.longest <= 130, w+' diagraphies : une ligne courte par parcours ('+D.longest+' caractères au plus)');
    ok(!D.scrollX && !D.scrollXPlay && D.minH >= 44 && D.closeH >= 36, w+' diagraphies : pas de débordement, cartes de parcours >= 44 px (min '+Math.round(D.minH)+')');
    await pg.close(); }
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
