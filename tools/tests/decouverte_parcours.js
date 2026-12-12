// Parcours Découverte (V5.63) : on joue UNIQUEMENT avec le bouton du guide, comme un débutant qui suit les consignes, et on compte les clics et les mois avant le premier forage terminé. Mesure de départ avant les changements puis garde-fou : le parcours ne doit pas s'allonger.
const { chromium } = require('playwright'); const path = require('path');
const ROOT = process.env.GEO_ROOT || path.resolve(__dirname,'../..');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.join(ROOT,'index.html')); await pg.waitForTimeout(500);
  const res = await pg.evaluate(async(N)=>{ const out=[];
    for(let s=1;s<=N;s++){ document.getElementById('geoSeed').value=String(100+s); menuConfig.mode='decouverte'; menuConfig.seed=String(100+s); menuConfig.basinType='paris'; menuConfig.gridSize=8; menuConfig.offshore=false; menuConfig.financeMode=false; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
      const flush=()=>{ [drillRevealCur, ...drillRevealQueue].forEach(it=>{ try{ drillRevealFlush(it); }catch(e){} }); drillRevealQueue.length=0; drillRevealPlaying=false; drillRevealBatch=[]; drillRevealRecapOpen=false; document.getElementById('drillRevealModal').classList.remove('open'); };
      let clicks=0, waits=0, guard=0, first=null; const t0=G.month;
      while(guard++<400){ const btn=document.querySelector('#guideBar .guide-act'); if(btn && !btn.disabled){ new Function(btn.dataset.call)(); clicks++; flush(); monthTick(); flush(); } else { monthTick(); waits++; flush(); }
        if(blocks.some(b=>b.well||b.dryHole) && G.drilling.length===0){ first={clicks,months:G.month-t0,wells:G.wells.length,dry:blocks.filter(b=>b.dryHole).length}; break; }
        if(document.getElementById('endScreen').style.display==='flex') break; }
      const hud=[...document.querySelectorAll('.hud .hud-item, .hud .hud-budget')].filter(e=>e.offsetParent!==null).length;
      out.push({ ok:!!first, clicks:first?first.clicks:null, months:first?first.months:null, hud, tutorialSlides:null }); document.getElementById('endScreen').style.display='none'; }
    return out; }, parseInt(process.env.N||'10',10));
  const okRows=res.filter(r=>r.ok), mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
  console.log(JSON.stringify({ parties:res.length, premierForageAtteint:okRows.length, clicsMoyens:+mean(okRows.map(r=>r.clicks)).toFixed(1), moisMoyens:+mean(okRows.map(r=>r.months)).toFixed(1), elementsHud:res[0].hud }));
  console.log('erreurs', JSON.stringify(errs.slice(0,3))); await br.close(); })();
