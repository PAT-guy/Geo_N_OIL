// V5.154 : farm-out (le partenaire paie sa part du coût avec prime, touche la même part des revenus) et délai d'attente des appareils selon le cours.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='4'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.seed='4'; menuConfig.gridSize=12; labOptLaunch(); await wait(300); setSpeed(0);
    performStudy(null,'gravity'); const ids = blocks.filter(x=>!x.isOffshore).slice(0,4).map(x=>x.id), b = blocks[ids[0]], b2 = blocks[ids[1]];
    onBlockClick(b.id); o.noOfferNoSeismic = !/Farm-out/.test(document.getElementById('studiesContent').innerHTML);
    b.studyLevel = 2; b2.studyLevel = 2; b.estimate = { ...(b.estimate||{}), prob:0.4 }; renderStudiesPanel(b); o.offer = /Farm-out/.test(document.getElementById('studiesContent').innerHTML);
    G.price = 80; G.svcPrice = 80; o.tightLow = rigWaitMax(); G.svcPrice = 130; o.tightHigh = rigWaitMax(); G.svcPrice = 80;
    // sans farm-out
    G.budget = 5e7; const b0 = G.budget; drillBlock(b2.id,'vertical','standard',null,null); const dA = G.drilling.find(x=>x.blockId===b2.id); o.costAlone = b0 - G.budget; o.waitAlone = dA.rigWait;
    // avec farm-out 50 %
    farmSet(b.id, 0.5); o.farmSet = b.farm && b.farm.share; const b1 = G.budget; drillBlock(b.id,'vertical','standard',null,null); const dB = G.drilling.find(x=>x.blockId===b.id); o.costFarm = b1 - G.budget; o.farmPay = dB.farm && dB.farm.pay; 
    o.ratio = +(o.costFarm / (o.farmPay/0.5)).toFixed(3); o.expect = +(1 - 0.5).toFixed(3);
    // résolution : le puits (ou le sec) enregistre le coût propre et la part détenue
    G.month = dB.endMonth + 1; resolveDrilling(dB); G.drilling = G.drilling.filter(x=>x!==dB); o.wi = b.well ? b.well.wi : null; o.dry = !!b.dryHole; o.ownCost = b.well ? b.well.cost : (b.dryHoleInfo && b.dryHoleInfo.cost); o.grossCost = dB.grossCost;
    o.ownRatio = +(o.ownCost/o.grossCost).toFixed(3);
    // revenu mensuel : part détenue
    if(b.well){ const w = b.well; w.status='producing'; const e = wellEconomics(w); const before = G.budget; o.econ = Math.round(e.net); }
    // marché tendu : attente
    G.svcPrice = 130; G.price = 130; const b3 = blocks[ids[2]]; b3.studyLevel = 2; G.budget = 5e7; drillBlock(b3.id,'vertical','standard',null,null); const dC = G.drilling.find(x=>x.blockId===b3.id); o.waitTight = dC.rigWait; o.waitSame = rigWaitFor(b3.id) === rigWaitFor(b3.id);
    // cas productif : réussite forcée, part de 25 % détenue à 75 %, revenus et coûts mensuels réduits à la part détenue
    const b4 = blocks[ids[3]]; b4.estimate = { ...(b4.estimate||{}), prob:0.4 }; b4.trueProbability = 0.99; b4.studyLevel = 2; G.price = 80; G.svcPrice = 80; G.budget = 5e7; farmSet(b4.id, 0.25); drillBlock(b4.id,'vertical','standard',null,null);
    const dD = G.drilling.find(x=>x.blockId===b4.id); G.month = dD.endMonth + 1; resolveDrilling(dD); o.prodOk = !!b4.well; o.wi4 = b4.well ? b4.well.wi : null;
    if(b4.well){ const w = b4.well; w.status='producing'; w.wi = 1; G.wells = [w]; G.drilling = []; const m0 = G.budget; monthTick(); const full = G.budget - m0; G.budget = 5e7; w.wi = 0.75; const m1 = G.budget; monthTick(); const part = G.budget - m1; o.shareRatio = +(part/full).toFixed(2); }
    // appétit et exclusivité (V5.155)
    const c1 = blocks.filter(x=>!x.isOffshore && !x.well && !x.dryHole && !G.drilling.some(d=>d.blockId===x.id)).slice(0,2); c1.forEach(x=>{ x.studyLevel = 2; x.farm = null; });
    c1[0].estimate = { prob:0.08 }; farmSet(c1[0].id, 0.25); o.refused = !c1[0].farm; o.cardLow = /trop faible/.test(farmCardHtml(c1[0]));
    c1[0].estimate = { prob:0.18 }; farmSet(c1[0].id, 0.5); o.capped = !c1[0].farm; farmSet(c1[0].id, 0.25); o.cap25 = c1[0].farm && c1[0].farm.share===0.25;
    c1[1].estimate = { prob:0.5 }; farmSet(c1[1].id, 0.5); o.oneAtATime = !c1[1].farm && /Un seul farm-out/.test(farmCardHtml(c1[1]));
    return o; });
  console.log(JSON.stringify(R));
  ok(R.noOfferNoSeismic && R.offer, 'le farm-out n\'est proposé qu\'avec une sismique 2D');
  ok(R.tightLow===0 && R.tightHigh===3, 'appareils : libres à 80 $, 3 mois max à 130 $ ('+R.tightLow+', '+R.tightHigh+')');
  ok(R.farmSet===0.5, 'part choisie'); ok(R.farmPay>0 && Math.abs(R.ratio - R.expect) < 0.02, 'coût net : 1 − 0,5 = 0,5 du coût plein ('+R.ratio+')');
  ok(R.wi===0.5 || R.dry, 'un puits productif détient 50 % ('+R.wi+')'); ok(Math.abs(R.ownRatio - 0.5) < 0.01, 'coût propre = moitié du coût brut ('+R.ownRatio+')');
  ok(R.waitAlone===0, 'cours de 80 $ : pas d\'attente'); ok(R.waitTight>=2 && R.waitTight<=3, 'cours de 130 $ : 2 à 3 mois d\'attente ('+R.waitTight+')'); ok(R.waitSame, 'attente déterministe pour un bloc et un mois');
  ok(R.prodOk && R.wi4===0.75, 'puits productif farmé à 25 % : part détenue 75 %'); ok(R.shareRatio>0.6 && R.shareRatio<0.9, 'le flux mensuel suit la part détenue ('+R.shareRatio+')');
  ok(R.refused && R.cardLow, 'sous 12 % : pas de partenaire, message'); ok(R.capped && R.cap25, 'sous 25 % : 25 % au plus'); ok(R.oneAtATime, 'un seul farm-out à la fois');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
