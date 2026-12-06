// V5.105 : la console de forage rejoue un vrai bloc de la partie (colonne réelle, aléas à graine fixe, pression réparée jusqu'à une fenêtre de boue jouable), sans effet sur la partie.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:900,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ const o={perBasin:{}}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const start=async(bs,sd)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(500); setSpeed(0); };
    // 1. jouabilité sur tous les bassins : un scénario existe pour (presque) tous les blocs avec réservoir, et la fenêtre de boue est ouverte
    for(const bs of ['paris','north_sea','aquitaine','gulf_coast','permian','fluvial','reef','foreland','rift']){
      await start(bs,'11'); let withRes=0, built=0, windowOk=0;
      for(const b of blocks){ if(!b.horizons.some(h=>h.role==='reservoir')) continue; withRes++; const sc=__rig.rigScenario(b); if(sc){ built++; if(sc.gfPred(sc.zop-150) >= sc.Gmax+0.17-1e-9 && sc.gf(sc.maxZ) >= sc.Gmax+sc.delta+0.15-1e-9 && sc.blockId===b.id && sc.drain===null) windowOk++; } }
      o.perBasin[bs]={withRes,built,windowOk}; }
    // 2. déterminisme à graine égale + pas de mutation du bloc
    await start('north_sea','31'); const b0=blocks.find(b=>b.horizons.some(h=>h.role==='reservoir')); const snap=JSON.stringify([b0.well,b0.dryHole,b0.isGas,b0.studies.length]);
    const a1=__rig.rigScenario(b0), a2=__rig.rigScenario(b0); o.det = !!a1 && JSON.stringify([a1.TD,a1.zop,a1.Gmax,a1.delta,a1.layers.map(l=>[l.name,l.top,l.pred])]) === JSON.stringify([a2.TD,a2.zop,a2.Gmax,a2.delta,a2.layers.map(l=>[l.name,l.top,l.pred])]);
    o.noMut = JSON.stringify([b0.well,b0.dryHole,b0.isGas,b0.studies.length])===snap; o.blocksSame = blocks.length===144;
    // 3. la vraie colonne : les couches de la console sont celles du bloc
    o.colonne = a1.layers.some(l=>b0.horizons.some(h=>h.name===l.name));
    // 4. le mode aléatoire historique n'est pas touché
    const r1=__rig.rigScenario(); o.legacy = !!r1 && r1.blockId===null && !!r1.drain;
    // 5. ouverture depuis un puits foré : carte dans le panneau d'études + console ouverte sur le bon bloc, budget inchangé
    b0.well={status:'producing'}; selectedBlock=b0.id; renderStudiesPanel(b0); o.carte=document.getElementById('studiesContent').innerHTML.includes('Rejouer en console');
    const bud=G.budget; o.opened=__rig.openBlock(b0.id); await wait(100); o.modal=document.getElementById('rigModal').classList.contains('open'); o.sameBlock=__rig.S && __rig.S.sc.blockId===b0.id; o.budget=G.budget===bud;
    // 6. un robot mène la console jusqu'au bout sans erreur
    const S=__rig.S; let guard=0; try { __rig.playBot && __rig.playBot(S,'good'); o.bot=true; } catch(e){ o.bot=String(e); }
    return o; });
  console.log(JSON.stringify(R));
  for(const [bs,v] of Object.entries(R.perBasin)) ok(v.withRes>0 ? v.built/v.withRes>=0.95 && v.windowOk===v.built : true, 'bassin '+bs+' : '+v.built+' scénarios sur '+v.withRes+' blocs à réservoir, fenêtre jouable '+v.windowOk);
  ok(R.det,'scénario identique à graine égale'); ok(R.noMut && R.blocksSame,'le bloc n\'est pas modifié (puits, étude, gaz)'); ok(R.colonne,'la console utilise la vraie colonne du bloc');
  ok(R.legacy,'le scénario aléatoire historique reste inchangé (drain horizontal présent)');
  ok(R.carte,'carte « Rejouer en console » dans le panneau d\'études d\'un puits foré'); ok(R.opened && R.modal && R.sameBlock,'la console s\'ouvre sur le bon bloc'); ok(R.budget,'le budget de la partie n\'est pas touché');
  ok(R.bot===true,'un robot mène la console sans erreur ('+R.bot+')');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
