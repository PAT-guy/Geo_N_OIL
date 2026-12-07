// V5.123 : failles de croissance et roll-over (Gulf Coast). Le rejet diminue vers le haut, les couches sont plus épaisses côté abaissé, un anticlinal d'effondrement se forme contre le plan.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const gen = async (bt, sd)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=sd; menuConfig.gridSize=12; labOptLaunch(); await wait(300); setSpeed(0); };
    const o = { maps:0, withGrowth:0, neg:0, cont:0, thick:0, thin:0, roll:0, trapMax:0, none:0 };
    for(const sd of ['1','2','3','4','5','6','7','8']){ await gen('gulf_coast', sd); o.maps++; const gr = (LAST_FAULTS||[]).filter(f=>f.growth); if(gr.length) o.withGrowth++;
      for(const b of blocks){ const H = b.horizons, Ri = H.findIndex(h=>h.role==='reservoir'); for(let i=0;i<H.length;i++) if(H[i].thicknessLocal<-1e-6) o.neg++; for(let i=0;i<Math.max(0,Ri);i++) if(Math.abs(H[i].top+H[i].thicknessLocal-H[i+1].top)>1) o.cont++; }
      // épaississement : sur le bloc abaissé le plus proche d'une faille de croissance, la colonne au-dessus du réservoir est plus épaisse que sur le bloc relevé voisin
      gr.forEach(f=>{ const lo = blocks.filter(b=>{ const d=(b.x-f.px)*f.nx+(b.y-f.py)*f.ny, dd = d*(f.throw>0?1:-1); return dd>0.2 && dd<1.2 && faultThrowAt(f,b.x,b.y)>80; }), hi = blocks.filter(b=>{ const d=(b.x-f.px)*f.nx+(b.y-f.py)*f.ny, dd = d*(f.throw>0?1:-1); return dd<-0.2 && dd>-1.2 && faultThrowAt(f,b.x,b.y)>80; });
        const col = b => { const Ri = b.horizons.findIndex(h=>h.role==='reservoir'); return Ri>0 ? b.horizons[Ri].top - b.horizons[0].top : 0; }; const m = a => a.length ? a.reduce((t,b)=>t+col(b),0)/a.length : 0;
        if(lo.length && hi.length && m(lo) > m(hi)) o.thick++; else if(lo.length && hi.length) o.thin++; });
      o.trapMax = Math.max(o.trapMax, ...blocks.map(b=>b.trapFactor)); }
    await gen('foreland','1'); o.none = (LAST_FAULTS||[]).filter(f=>f.growth).length; return o; });
  console.log(JSON.stringify(R));
  ok(R.withGrowth >= 4, 'Gulf Coast : des failles de croissance sur plusieurs graines ('+R.withGrowth+'/8)');
  ok(R.neg===0 && R.cont===0, 'colonnes saines : aucune épaisseur négative, couches contiguës ('+R.neg+', '+R.cont+')');
  ok(R.thick > R.thin, 'la colonne est plus épaisse côté abaissé que côté relevé ('+R.thick+' contre '+R.thin+')');
  ok(R.none===0, 'foreland : pas de faille de croissance');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
