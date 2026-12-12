// V5.206 (maquette L1.13) : un forage bloqué dit pourquoi et propose la sortie en un clic (matériel trop court, budget insuffisant).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:1300, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='103'; menuConfig.mode='junior'; menuConfig.seed='103'; menuConfig.basinType='paris'; menuConfig.gridSize=12; menuConfig.offshore=false; menuConfig.financeMode=true; labOptLaunch(); await new Promise(r=>setTimeout(r,700)); });
  const r = await pg.evaluate(async()=>{ const b = blocks[40]; onBlockClick(b.id); await new Promise(r=>setTimeout(r,300)); document.querySelector('.rtab[data-tab="studies"]')?.click(); b.studyLevel = 2; updateBlockEstimate(b); renderStudiesPanel(b); await new Promise(r=>setTimeout(r,200));
    const o = {}, sel = document.getElementById('drillEquip'); b.estimate = b.estimate || { depth:3500, prob:0.3, quality:50, isGas:false, thickness:30 }; b.estimate.depth = 3500;
    sel.value = 'leger'; updateDrillSummary(b.id); o.deepTxt = document.getElementById('drillSummary').innerText; o.dis1 = document.getElementById('drillBtn').disabled; document.querySelector('.blk-exit')?.click(); o.equip = document.getElementById('drillEquip').value;
    G.budget = 100000; sel.value = 'renforce'; updateDrillSummary(b.id); o.poor = document.getElementById('drillSummary').innerText; o.dis2 = document.getElementById('drillBtn').disabled; o.exits = document.querySelectorAll('.blk-exit').length; return o; });
  ok(/3500 m/.test(r.deepTxt) && /s'arrête à 2500 m/.test(r.deepTxt) && r.dis1, 'matériel trop court : le bouton est grisé et le texte dit pourquoi');
  ok(r.equip==='standard', 'un clic choisit le matériel le moins cher qui atteint la profondeur (' + r.equip + ')');
  ok(/Il manque/.test(r.poor) && r.dis2 && r.exits>=1, 'budget insuffisant : le manque est chiffré et une sortie est proposée (' + r.exits + ')');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
