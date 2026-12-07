// V5.140 : la voix de l'équipe (Inès, Marc, Hélène) commente la campagne à partir de l'état réel : bloc le mieux placé après la gravimétrie, probabilité lue après la 3D, cause du puits sec, budget.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1300, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {}; const voices = ()=>[...document.querySelectorAll('#logEntries .log-entry.voice')].map(e=>e.textContent.replace(/\s+/g,' '));
    document.getElementById('geoSeed').value='2'; menuConfig.mode='junior'; menuConfig.basinType='paris'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(400); setSpeed(0); G.budget = 5e7;
    performStudy(0,'gravity'); await wait(50); o.grav = voices().filter(x=>/Inès/.test(x) && /gravimétrie ne dit rien/.test(x));
    const best = blocks.filter(q=>q.estimate && q.estimate.structPos!==undefined).sort((u,v)=>v.estimate.structPos-u.estimate.structPos)[0]; o.best = `(${best.x}, ${best.y})`;
    // 3D : probabilité citée = probabilité estimée
    const A0 = blocks.find(q=>q.x===1&&q.y===5), B0 = blocks.find(q=>q.x===9&&q.y===5); secRemember(A0.id,B0.id); secReopen(A0.id,B0.id); await wait(100); const B = getProfileBlocks(G.sectionA,G.sectionB)[0].b; performStudy(B.id,'seismic2d'); performStudy(B.id,'seismic3d'); await wait(50); o.seis = voices().filter(x=>/Inès/.test(x) && /Je lis/.test(x)); o.prob = B.estimate && B.estimate.prob!==undefined ? Math.round(B.estimate.prob*100) : null; o.has3d = B.studies.some(q=>q.type==='seismic3d');
    // budget : sous le quart, une seule fois
    const init = MODES[G.mode].budget; G.budget = 0.2*init; teamBudget(); teamBudget(); o.low = voices().filter(t=>/Hélène/.test(t)).length; G.budget = 0.05*init; teamBudget(); o.low2 = voices().filter(t=>/Hélène/.test(t)).length; G.budget = init; teamBudget(); G.budget = 0.2*init; teamBudget(); o.lowAgain = voices().filter(t=>/Hélène/.test(t)).length;
    // puits sec par la géologie : la cause citée correspond au facteur limitant
    const Z = blocks.find(q=>q.x===2&&q.y===2); teamVoice('drill', { b:Z, geoOk:false, techOk:true, limiting:'couverture', tooDeep:false, isFrac:false }); o.dry = voices().filter(x=>/Inès/.test(x) && /couverture a fui/.test(x) && /\(2, 2\)/.test(x));
    teamVoice('drill', { b:Z, geoOk:true, techOk:false, limiting:'piège', tooDeep:true, isFrac:false }); o.deep = voices().filter(x=>/Marc/.test(x) && /pas fait pour cette profondeur/.test(x));
    // V5.143 : événements existants (accident, grève, tempête, taxe) : l'équipe réagit avec les vrais chiffres
    G.wells.push({ blockId:Z.id, production:1000, status:'producing', method:'vertical', month:5, monthsActive:3, isGas:false, offshore:false });
    teamVoice('event', { type:'blowout', b:Z, months:3, fine:640000 }); teamVoice('event', { type:'strike' }); teamVoice('event', { type:'storm', dur:2 }); teamVoice('event', { type:'tax', dur:6 });
    o.blow = voices().filter(x=>/Marc/.test(x) && /Vanne de sécurité/.test(x) && /3 mois/.test(x)).length; o.strike = voices().filter(x=>/Hélène/.test(x) && /Deux mois sans vente/.test(x)).length; o.storm = voices().filter(x=>/plateformes évacuées|Plateformes évacuées/.test(x)).length; o.tax = voices().filter(x=>/c'est un impôt/.test(x) && /6 mois/.test(x)).length;
    return o; });
  console.log(JSON.stringify(R));
  ok(R.grav.length===1 && R.grav[0].includes(R.best), 'gravimétrie : Inès cite le bloc le mieux placé '+R.best);
  ok(R.has3d && R.seis.length===1 && R.seis[0].includes('Je lis '+R.prob+' %'), 'sismique 3D : Inès cite la probabilité estimée ('+R.prob+' %)');
  ok(R.low===1 && R.low2===2 && R.lowAgain===3, 'budget : Hélène parle sous le quart, puis sous 12 %, puis de nouveau après remontée ('+R.low+','+R.low2+','+R.lowAgain+')');
  ok(R.dry.length===1, 'puits sec par couverture : Inès nomme la couverture');
  ok(R.deep.length===1, 'matériel trop faible : Marc parle de la profondeur');
  ok(R.blow===1 && R.strike===1 && R.tax===1, 'accident, grève et taxe : une réplique chacun avec les vrais chiffres');
  ok(R.storm===0, 'tempête sans puits en mer : personne ne parle');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
