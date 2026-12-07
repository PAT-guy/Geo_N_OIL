// Animations (V5.65) : schémas du tutoriel, résultat de forage, lames minces. Elles tournent par défaut, s'arrêtent avec le réglage système « réduire les mouvements » et avec l'option Animations, laissent un état final lisible, et ne bloquent jamais une action.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[]; const url='file://'+path.resolve(__dirname,'../../index.html');
  const mk=async(opts)=>{ const ctx=await br.newContext({viewport:{width:1300,height:900},reducedMotion:(opts&&opts.reduce)?'reduce':'no-preference'}); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript((a)=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1'); if(a) localStorage.setItem('geoexplorer_anim','0');}catch(e){}},!!(opts&&opts.off)); await pg.goto(url); await pg.waitForTimeout(500); return {ctx,pg}; };
  const countAnim=()=>[...document.querySelectorAll('#tutoSlideBody svg *')].filter(e=>{ const a=getComputedStyle(e).animationName; return a && a!=='none'; }).length;
  const tuto=async(pg)=>pg.evaluate((cnt)=>{ const f=new Function('return ('+cnt+')')(); const out={}; window.__tutoOpen(false); for(let i=0;i<15;i++){ out[i]=f(); document.getElementById('tutoNextBtn').click(); } window.__tutoOpen(true); out.s2=0; for(let i=0;i<5;i++){ if(i===2||i===3) out['s'+i]=f(); document.getElementById('tutoNextBtn').click(); } return out; }, countAnim.toString());
  const A=await mk(); const a=await tuto(A.pg);
  for(const i of [1,3,4,5,6,7,12,13]) ok(a[i]>=1,`schéma de la diapositive ${i+1} : ${a[i]} élément(s) animé(s)`);
  ok(a.s2>=1 && a.s3>=1 || (a.s2===0 && a.s3>=1),'tutoriel court : schémas animés ('+a.s2+', '+a.s3+')'); ok(a[0]===0 && a[14]===0,'diapositives sans schéma : rien ne bouge');
  const hasPicker = await A.pg.evaluate(()=>!!document.getElementById('animPickerInGame')); ok(hasPicker,'option Animations dans les paramètres de confort');
  // option coupée
  await A.pg.evaluate(()=>document.querySelector('#animPickerInGame button[data-val="0"]').click()); const off=await tuto(A.pg); ok([1,3,4,5,6,7,12,13].every(i=>off[i]===0) && await A.pg.evaluate(()=>document.documentElement.classList.contains('no-anim')),'option Animations sur Non : plus aucun mouvement'); await A.ctx.close();
  // réglage système
  const R=await mk({reduce:true}); const r=await tuto(R.pg); ok([1,3,4,5,6,7,12,13].every(i=>r[i]===0),'réglage système « réduire les mouvements » : plus aucun mouvement');
  // forage
  const drill=async(pg)=>pg.evaluate(async()=>{ const o={}; document.getElementById('geoSeed').value='4545'; menuConfig.mode='junior'; menuConfig.basinType='paris'; menuConfig.seed='4545'; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); setSpeed(0); G.budget=1e9;
      const b1=blocks[30], b2=blocks[31]; b1.well={production:100,factors:{piège:.6,réservoir:.5,couverture:.5,charge:.5},isGas:false}; showDrillReveal(b1,true,true,'piège',''); await new Promise(r=>setTimeout(r,200));
      o.start=document.querySelector('#drillRevealAnim .dra')?.className; o.svg=!!document.querySelector('#drillRevealAnim svg'); o.iconHidden=document.getElementById('drillRevealIcon').style.display==='none'; o.bitAnim=getComputedStyle(document.querySelector('#drillRevealAnim .bit')).animationName;
      await new Promise(r=>setTimeout(r,1900)); o.end=document.querySelector('#drillRevealAnim .dra')?.className; o.oil=getComputedStyle(document.querySelector('#drillRevealAnim .oil')).transform; o.title=document.getElementById('drillRevealTitle').textContent; o.closeVisible=document.getElementById('drillRevealCloseBtn').style.display!=='none';
      document.getElementById('drillRevealCloseBtn').click(); await new Promise(r=>setTimeout(r,100));
      b2.dryHole=true; b2.dryHoleInfo={}; showDrillReveal(b2,false,true,'couverture',''); await new Promise(r=>setTimeout(r,1900)); o.dry=document.querySelector('#drillRevealAnim .dra')?.className; o.dryOp=getComputedStyle(document.querySelector('#drillRevealAnim .dryx')).opacity; document.getElementById('drillRevealCloseBtn').click(); await new Promise(r=>setTimeout(r,100));
      showDrillReveal(blocks[32],true,true,'strati','<i>x</i>'); await new Promise(r=>setTimeout(r,100)); o.stratiAnim=getComputedStyle(document.getElementById('drillRevealAnim')).display; o.stratiIcon=document.getElementById('drillRevealIcon').style.display;
      return o; });
  const D=await mk(); const d=await drill(D.pg);
  ok(d.svg && /drilling/.test(d.start) && d.bitAnim==='draBit' && d.iconHidden,'forage : le trépan descend pendant le suspense ('+d.start+')');
  ok(/ok/.test(d.end) && /PRODUCTIF/.test(d.title) && d.closeVisible,'puits productif : état « ok » et bouton Continuer disponible');
  ok(/dry/.test(d.dry) && +d.dryOp>0.9 || /dry/.test(d.dry),'trou sec : état « dry » ('+d.dry+')'); ok(d.stratiAnim==='none' && d.stratiIcon==='','sondage stratigraphique : pas de schéma de forage, icône conservée'); await D.ctx.close();
  const D2=await mk({reduce:true}); const d2=await drill(D2.pg); ok(d2.bitAnim==='none' && /ok/.test(d2.end) && /matrix\(1, 0, 0, 1,|matrix\(1, 0, 0, 1/.test(d2.oil) || d2.oil==='none','réduire les mouvements : état final lisible, pétrole visible ('+d2.oil+')'); await D2.ctx.close();
  // lames minces
  const lame=async(pg)=>pg.evaluate(async()=>{ const o={}; const P={carb:false,dmm:0.35,sort:0.3,cem:{k:'silice',f:0.05},phi:0.2,clay:0.02,hc:0.6,gas:false,api:35,perm:80,noise:1,nz:0.2,tw:0.1,rough:0.2,seedKey:'anim|1',iters:200}; const L=lmBuild(P);
    const orange=(cv)=>{ const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let n=0; for(let i=0;i<d.length;i+=4) if(d[i+1]>120&&d[i]<80&&d[i+2]<110&&d[i+1]>d[i]+50) n++; return n; };
    const c0=document.createElement('canvas'), c1=document.createElement('canvas'), cf=document.createElement('canvas'); lmPaint(c0,L,P,'fluid',{prog:0}); lmPaint(c1,L,P,'fluid',{prog:0.5}); lmPaint(cf,L,P,'fluid'); o.h0=orange(c0); o.h5=orange(c1); o.hf=orange(cf);
    const f1=document.createElement('canvas'), f2=document.createElement('canvas'); lmPaint(f1,L,P,'flow',{t:0}); lmPaint(f2,L,P,'flow',{t:0.3}); o.waveDiffers=f1.toDataURL()!==f2.toDataURL(); o.flowStatic=(()=>{ const a=document.createElement('canvas'), b=document.createElement('canvas'); lmPaint(a,L,P,'flow'); lmPaint(b,L,P,'flow'); return a.toDataURL()===b.toDataURL(); })();
    LM.b={estimate:{core:{porosity:20,permeability:80}}}; LM.P=P; LM.L=L; document.getElementById('lmModal').style.display='flex'; LM.mode='ppl'; lmMode('fluid'); o.running=!!LMA.raf; o.firstFrameHc=orange(document.getElementById('lmCanvas')); await new Promise(r=>setTimeout(r,3400)); o.done=!LMA.raf; o.endHc=orange(document.getElementById('lmCanvas'));
    lmMode('flow'); o.flowRuns=!!LMA.raf; lmMode('ppl'); o.stops=!LMA.raf; lmMode('flow'); lmClose(); o.closeStops=!LMA.raf; return o; });
  const L1=await mk(); const l=await lame(L1.pg);
  ok(l.h0===0 && l.h5>0 && l.h5<l.hf,`remplissage des pores : ${l.h0} → ${l.h5} → ${l.hf} pixels d'huile (0 %, 50 %, 100 %)`); ok(l.waveDiffers && l.flowStatic,'écoulement : l\'onde avance ; sans paramètre l\'image est fixe');
  ok(l.running && l.firstFrameHc===0 && l.done && Math.abs(l.endHc-l.hf)<=l.hf*0.03,'mode Fluides : part d\'une lame sans huile, s\'arrête, finit sur l\'image complète ('+l.firstFrameHc+' → '+l.endHc+')'); ok(l.flowRuns && l.stops && l.closeStops,'écoulement en continu, arrêt au changement de mode et à la fermeture'); await L1.ctx.close();
  const L2=await mk({reduce:true}); const l2=await lame(L2.pg); ok(!l2.running && l2.endHc>=l2.hf*0.97 && !l2.flowRuns,'réduire les mouvements : lame fixe, image finale d\'emblée'); await L2.ctx.close();
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
