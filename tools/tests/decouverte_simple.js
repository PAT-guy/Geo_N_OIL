// Découverte plus simple (V5.63) : bouton « Prochaine étape » qui fait le geste, bloc visé qui clignote, objectif en deux temps, compte rendu en deux lignes, définitions des mots de métier, tutoriel court à la première visite ; rien ne change dans les autres modes.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[]; const url='file://'+path.resolve(__dirname,'../../index.html');
  // première visite : tutoriel court
  { const pg=await br.newPage({viewport:{width:1300,height:900}}); pg.on('pageerror',e=>errs.push(e.message)); await pg.goto(url); await pg.waitForTimeout(600);
    const t1=await pg.textContent('#tutoSlideTitle'); ok(/^1\/5 /.test(t1),'première visite : tutoriel court de 5 diapositives ('+t1+')');
    for(let i=0;i<4;i++) await pg.click('#tutoNextBtn'); ok(/^5\/5 /.test(await pg.textContent('#tutoSlideTitle')),'dernière diapositive 5/5');
    await pg.click('#tutoFullLink'); ok(/^1\/15 /.test(await pg.textContent('#tutoSlideTitle')),'le lien ouvre le tutoriel complet (15 diapositives)'); await pg.close(); }
  const pg=await br.newPage({viewport:{width:1300,height:900}}); pg.on('pageerror',e=>errs.push(e.message)); await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}}); await pg.goto(url); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const o={}; const start=async(mode,seed,basin,grid)=>{ document.getElementById('geoSeed').value=seed; menuConfig.mode=mode; menuConfig.seed=seed; menuConfig.basinType=basin; menuConfig.gridSize=grid; menuConfig.offshore=false; menuConfig.financeMode=mode!=='decouverte'; labOptLaunch(); await new Promise(r=>setTimeout(r,600)); setSpeed(0); };
    const flush=()=>{ [drillRevealCur, ...drillRevealQueue].forEach(it=>{ try{ drillRevealFlush(it); }catch(e){} }); drillRevealQueue.length=0; drillRevealPlaying=false; drillRevealBatch=[]; drillRevealRecapOpen=false; };
    await start('decouverte','103','paris',8);
    o.btn0=document.querySelector('#guideBar .guide-act').textContent; o.big=document.querySelector('#guideBar .guide-act').classList.contains('big'); o.goal0=document.getElementById('hudGoalTxt').textContent; o.hud0=[...document.querySelectorAll('.hud .hud-item, .hud .hud-budget')].filter(e=>e.offsetParent!==null).length;
    o.jg=!!document.querySelector('#guideBar .guide-text abbr.jg[title]');
    new Function(document.querySelector('#guideBar .guide-act').dataset.call)(); await new Promise(r=>setTimeout(r,50)); o.btn1=document.querySelector('#guideBar .guide-act').textContent;
    new Function(document.querySelector('#guideBar .guide-act').dataset.call)(); /* coupe */ o.secDone=G.sectionA!==null && G.sectionB!==null;
    let target=false, guard=0, jgAny=o.jg; while(guard++<90){ const bt=document.querySelector('#guideBar .guide-act'); if(!bt||bt.disabled){ monthTick(); continue; } if(document.querySelector('.block.guide-target')) target=true; if(document.querySelector('#guideBar .guide-text abbr.jg[title]')) jgAny=true; new Function(bt.dataset.call)(); monthTick(); if(G.wells.length>0 && !G.drilling.length) break; }
    o.jg=jgAny; await new Promise(r=>setTimeout(r,2200)); o.reveal=document.getElementById('drillRevealDetail').innerHTML; flush();
    o.target=target; o.goal1=document.getElementById('hudGoalTxt').textContent; o.hasWell=G.wells.length>0;
    await start('junior','103','paris',12); o.jbtn=document.querySelector('#guideBar .guide-act')?.textContent||''; o.jbig=!!document.querySelector('#guideBar .guide-act.big'); o.jtarget=!!document.querySelector('.block.guide-target'); o.jgoal=document.getElementById('hudGoalTxt').textContent;
    return o; });
  ok(/^Prochaine étape · /.test(r.btn0) && r.big,'Découverte : le bouton du guide est grand et porte « Prochaine étape » ('+r.btn0+')');
  ok(/Tracer la coupe conseillée/.test(r.btn1),'étape suivante : coupe conseillée posée en un clic ('+r.btn1+')'); ok(r.secDone,'la coupe est tracée sans clic sur la carte');
  ok(r.target,'le bloc visé clignote sur la carte');
  ok(/premier gisement/.test(r.goal0) && r.hud0<=3,'objectif du départ : premier gisement, '+r.hud0+' éléments dans la barre du haut ('+r.goal0+')');
  ok(r.hasWell ? /Premier gisement trouvé/.test(r.goal1) : /premier gisement/.test(r.goal1),'objectif après le premier forage : '+r.goal1);
  ok(r.jg,'définitions courtes sur les mots de métier du guide');
  ok(r.reveal && /À retenir/.test(r.reveal) && /<details/.test(r.reveal) && /Voir le détail/.test(r.reveal),'compte rendu de forage : deux lignes puis détail replié');
  ok(!/^Prochaine étape/.test(r.jbtn) && !r.jbig && !r.jtarget && !/premier gisement/.test(r.jgoal),'Junior inchangé : bouton sans préfixe, pas de clignotement, objectif habituel ('+r.jbtn.slice(0,40)+')');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
