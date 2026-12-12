// Lisibilité (V5.69) : légendes des lames minces (un carré de couleur par constituant, selon le mode et la roche) et texte justifié des paragraphes longs avec repli à gauche sur écran étroit.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[]; const url='file://'+path.resolve(__dirname,'../../index.html');
  const run=async(w,lang)=>{ const ctx=await br.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'}); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript((l)=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1');localStorage.setItem('geoexplorer_lang',l)}catch(e){}},lang); await pg.goto(url); await pg.waitForTimeout(500);
    const o=await pg.evaluate(()=>{ const o={}; const mkP=(carb,gas,hc,cem)=>({carb,dmm:0.35,sort:0.3,cem:{k:cem,f:0.05},phi:0.2,clay:0.03,hc,gas,api:35,perm:80,noise:1,nz:0.2,tw:0.1,rough:0.2,seedKey:'lg|1',iters:100});
      const cases={ gres:mkP(false,false,0.6,'silice'), carb:mkP(true,false,0.5,'calcite'), gaz:mkP(false,true,0.6,'argile'), eau:mkP(false,false,0,'calcite') }; o.leg={};
      for(const [k,P] of Object.entries(cases)){ const L=lmBuild(P); LM.b={estimate:{core:{porosity:20,permeability:80}}}; LM.P=P; LM.L=L; document.getElementById('lmModal').style.display='flex'; o.leg[k]={}; for(const m of ['ppl','xpl','fluid','uv','flow']){ LM.mode=m; lmRender(); const lg=document.getElementById('lmLegend'); o.leg[k][m]={ title:(lg.querySelector('.lm-ttl')||{}).textContent||'', items:lg.querySelectorAll('.lm-item').length, sw:lg.querySelectorAll('.lm-sw').length, bar:!!lg.querySelector('.lm-grad'), txt:lg.textContent }; } }
      document.getElementById('lmModal').style.display='none';
      // texte justifié
      const probe=(sel,mk)=>{ const el=document.createElement('div'); mk(el); document.body.appendChild(el); const cs=getComputedStyle(el); const r={ align:cs.textAlign, hyph:cs.hyphens }; el.remove(); return r; };
      o.just={ glossary:probe('.glossary-term',e=>e.className='glossary-term'), lab:probe('.lab-note',e=>e.className='lab-note'), tuto:(()=>{ const el=document.getElementById('tutoSlideBody'); const cs=getComputedStyle(el); return { align:cs.textAlign, hyph:cs.hyphens }; })(), lm:(()=>{ const cs=getComputedStyle(document.getElementById('lmText')); return { align:cs.textAlign, hyph:cs.hyphens }; })(), guide:probe('.guide-text',e=>e.className='guide-text'), btn:probe('button',e=>{ e.className='cg-close'; }) };
      o.lang=document.documentElement.lang; return o; });
    await ctx.close(); return o; };
  const o=await run(1300,'fr');
  ok(Object.values(o.leg).every(m=>Object.values(m).every(l=>l.title && l.items>=3 && l.sw>=2 || l.bar)),'chaque mode de chaque roche a une légende titrée avec au moins trois entrées');
  ok(/Pore/.test(o.leg.gres.ppl.txt) && /Quartz/.test(o.leg.gres.ppl.txt) && /Feldspath/.test(o.leg.gres.ppl.txt) && /Fragment de roche/.test(o.leg.gres.ppl.txt) && /siliceux/.test(o.leg.gres.ppl.txt),'grès : pore, quartz, feldspath, fragment de roche, ciment siliceux en lumière naturelle');
  ok(/Sparite/.test(o.leg.carb.ppl.txt) && /Oolithe/.test(o.leg.carb.ppl.txt) && /Micrite/.test(o.leg.carb.ppl.txt) && !/Quartz/.test(o.leg.carb.ppl.txt),'carbonate : sparite, oolithe, micrite, pas de quartz');
  ok(/quadrillage/.test(o.leg.gres.xpl.txt) && /macles/.test(o.leg.gres.xpl.txt) && /croix d'extinction/.test(o.leg.carb.xpl.txt),'polars croisés : quadrillage, macles, croix d\'extinction selon la roche');
  ok(/Huile/.test(o.leg.gres.fluid.txt) && /Gaz/.test(o.leg.gaz.fluid.txt) && !/Huile|Gaz/.test(o.leg.eau.fluid.txt),'fluides : huile ou gaz seulement s\'il y en a');
  ok(/huile légère|huile moyenne|huile lourde/.test(o.leg.gres.uv.txt) && /ne fluoresce pas/.test(o.leg.gaz.uv.txt) && !/Huile/.test(o.leg.eau.uv.txt),'UV : couleur de l\'huile selon l\'API, gaz qui ne fluoresce pas, rien sans hydrocarbure');
  ok(o.leg.gres.flow.ppl===undefined && o.leg.gres.flow.bar && /flux fort/.test(o.leg.gres.flow.txt) && /Pores isolés/.test(o.leg.gres.flow.txt),'écoulement : dégradé de flux et pores isolés');
  ok(o.just.lab.align==='justify' && o.just.tuto.align==='justify' && o.just.lm.align==='justify','texte long justifié avec césure (notes, tutoriel, légende de lame)');
  ok(o.just.glossary.align==='left' && o.just.glossary.hyph!=='auto','glossaire aligné à gauche, sans césure automatique (V5.198 : les coupures « suc-cès » gênaient la lecture)');
  ok(o.just.guide.align!=='justify' && o.just.btn.align!=='justify','bandeau du guide et boutons non justifiés');
  const n=await run(390,'fr'); ok(n.just.glossary.align==='left' && n.just.tuto.align==='left' && n.just.lm.align==='left','écran de 390 px : texte aligné à gauche');
  const e=await run(1300,'en'); ok(/Legend/.test(e.leg.gres.ppl.title) && /Pore/.test(e.leg.gres.ppl.txt) && !/Quartz.*clair|Pore.*résine/.test(e.leg.gres.ppl.txt) && /crossed polars/.test(e.leg.gres.xpl.title),'légendes en anglais');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
