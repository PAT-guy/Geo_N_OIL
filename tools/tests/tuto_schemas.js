// Schémas du tutoriel (V5.64) : chaque diapositive prévue porte un schéma SVG accessible, lisible en thème clair et sombre, sans débordement sur téléphone, avec textes français et anglais.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[]; const WANT=[1,3,4,5,6,7,12,13];
  for(const [theme,w,lang] of [['light',1300,'fr'],['dark',1300,'fr'],['light',390,'fr'],['dark',1300,'en']]){
    const pg=await br.newPage({viewport:{width:w,height:900}}); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript(([t,l])=>{try{localStorage.setItem('geoexplorer_theme',t); localStorage.setItem('geoexplorer_lang',l); localStorage.setItem('geoexplorer_tutorialSeen','1');}catch(e){}},[theme,lang]);
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500); const tag=`[${theme} ${w}px ${lang}] `;
    const r=await pg.evaluate((WANT)=>{ window.__tutoOpen(false); const out={}; const n=document.getElementById('tutoSlideTitle').textContent.split('/')[1].split(' ')[0]; out.total=+n;
      for(let i=0;i<out.total;i++){ const svg=document.querySelector('#tutoSlideBody svg'); const card=document.querySelector('#tutorialModal .menu-card').getBoundingClientRect();
        out[i]= svg ? { label:svg.getAttribute('aria-label'), role:svg.getAttribute('role'), w:Math.round(svg.getBoundingClientRect().width), h:Math.round(svg.getBoundingClientRect().height), inside:svg.getBoundingClientRect().right<=card.right+1 && svg.getBoundingClientRect().left>=card.left-1, texts:[...svg.querySelectorAll('text')].map(t=>t.textContent).join(' '), shapes:svg.querySelectorAll('rect,polygon,polyline,path,circle,line').length } : null;
        document.getElementById('tutoNextBtn').click(); }
      // courte
      window.__tutoOpen(true); out.short=[]; for(let i=0;i<5;i++){ out.short.push(!!document.querySelector('#tutoSlideBody svg')); document.getElementById('tutoNextBtn').click(); } return out; }, WANT);
    ok(r.total===15,tag+'tutoriel complet de 15 diapositives');
    for(const i of WANT){ const f=r[i]; ok(f && f.role==='img' && f.label && f.label.length>20 && f.shapes>=5 && f.w>=300 && f.inside,tag+`diapositive ${i+1} : schéma « ${f?f.label.slice(0,45):'absent'} » (${f?f.w+'×'+f.h:''})`); }
    ok(WANT.every(i=>r[i] && r[i].texts.length>20),tag+'les schémas portent du texte');
    if(lang==='en') ok(WANT.every(i=>!/[éèàç]|Faille|Couverture|Réservoir|Roche/.test(r[i].texts+r[i].label)),tag+'aucun mot français dans les schémas en anglais');
    ok(r.short[2] && r.short[3],tag+'tutoriel court : schémas sur les diapositives 3 et 4');
    const hs = await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1); ok(hs,tag+'pas de défilement horizontal'); await pg.close(); }
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
