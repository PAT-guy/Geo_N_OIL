// V5.145 : animation de formation du champ, rétrospective sur la coupe pour un bloc productif (5 temps, scène pure fonction du temps).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  const pg = await br.newPage({ viewport:{ width:430, height:900 } }); pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async()=>{ const wait = ms=>new Promise(r=>setTimeout(r,ms)); const o = {};
    document.getElementById('geoSeed').value='2'; menuConfig.mode='sandbox'; menuConfig.basinType='gulf_coast'; menuConfig.seed='2'; menuConfig.gridSize=12; labOptLaunch(); await wait(500); setSpeed(0);
    const A = blocks.find(b=>b.x===1&&b.y===4), B = blocks.find(b=>b.x===9&&b.y===4); secRemember(A.id,B.id); secReopen(A.id,B.id); await wait(150);
    const t = blocks.filter(b=>b.trapFactor>.4).sort((a,b)=>b.trapFactor-a.trapFactor).find(b=>getProfileBlocks(A.id,B.id).some(o=>o.b.id===b.id));
    selectedBlock = t.id; secActionsRender(); o.btnSans = /Rejouer la formation|Replay formation/.test(document.getElementById('sectionActions').textContent);
    t.well = { status:'producing', production:900, isGas:false }; secActionsRender(); o.btnAvec = /Rejouer la formation|Replay formation/.test(document.getElementById('sectionActions').textContent);
    fieldFormationOpen(t.id); FM.playing = false; cancelAnimationFrame(FM.raf); o.open = document.getElementById('fmModal').classList.contains('open');
    const d = FM.d, depthSrc = tt=>{ const st = fmState(d, tt); return fmDepthNow(d, st); };
    o.d0 = depthSrc(0.5); o.d1 = depthSrc(7.9); o.nLayers0 = (fmRender(0), document.querySelectorAll('#fmSvg path').length); fmRender(FM_T); o.nLayersEnd = document.querySelectorAll('#fmSvg path').length;
    // ordre et continuité de la colonne finale : les toits sont croissants, les épaisseurs visibles >= 0
    const stE = fmState(d, FM_T); o.stEnd = [stE.ph, stE.dep, stE.def]; let neg = 0, bad = 0; d.P.forEach((p,i)=>{ const c = fmColumn(d, i, stE); for(let k=0;k<d.n;k++){ if(c.vh[k] < -1e-6) neg++; if(k>0 && c.vt[k] < c.vt[k-1]-1e-6) bad++; } }); o.neg = neg; o.bad = bad;
    // structure : plate avant la phase 4, déformée après
    const spread = tt=>{ const st = fmState(d, tt), z = d.P.map((_,i)=>fmColumn(d,i,st).vt[d.ri]); return Math.max(...z)-Math.min(...z); }; o.spreadFlat = spread(10.9); o.spreadEnd = spread(FM_T);
    o.pool = (fmRender(FM_T), document.getElementById('fmSvg').innerHTML.includes('clip-path="url(#fmClipRes)"')); fmRender(14.9); o.poolBefore = document.getElementById('fmSvg').innerHTML.includes('clip-path="url(#fmClipRes)"');
    const caps = []; for(const tt of [1,5,9,13,18]){ fmRender(tt); caps.push(document.getElementById('fmCap').textContent); } o.caps = caps;
    o.temp = [1,3,5,7.9].map(tt=>{ fmRender(tt); return +document.querySelector('#fmSvg g text').textContent.replace('°C',''); });
    // surface d'érosion : rien ne dépasse le niveau d'origine après la déformation, et le trait n'apparaît qu'avec elle
    const ze = d.flat[0]; let above = 0, erEnd = 0; d.P.forEach((p,i)=>{ const c = fmColumn(d, i, stE); erEnd = Math.max(erEnd, c.er); for(let k=0;k<d.n;k++) if(c.vh[k]>1e-6 && c.vt[k] < ze-1e-6) above++; }); o.above = above; o.erEnd = erEnd;
    fmRender(10.9); o.erTxtBefore = document.getElementById('fmSvg').innerHTML.includes("Surface d'érosion"); fmRender(FM_T); o.erTxtEnd = document.getElementById('fmSvg').innerHTML.includes("Surface d'érosion");
    document.getElementById('fmClose').click(); o.closed = !document.getElementById('fmModal').classList.contains('open');
    // failles : profil d'avant-pays (graine 22, A(0,7) B(6,10)) : marches dans les couches, traits de faille, compartiment relevé arasé
    document.getElementById('geoSeed').value='22'; menuConfig.basinType='foreland'; menuConfig.seed='22'; labOptLaunch(); await wait(500); setSpeed(0);
    { const A2 = blocks.find(b=>b.x===0&&b.y===7), B2 = blocks.find(b=>b.x===6&&b.y===10); secRemember(A2.id,B2.id); secReopen(A2.id,B2.id); await wait(150);
      const t2 = getProfileBlocks(A2.id,B2.id).map(q=>q.b).sort((a,b)=>b.trapFactor-a.trapFactor)[0]; t2.well = { status:'producing', production:900, isGas:false }; selectedBlock = t2.id; fieldFormationOpen(t2.id); FM.playing = false; cancelAnimationFrame(FM.raf);
      const d2 = FM.d; o.nF = d2.F.filter(x=>x).length; const X2 = x=>x, Y2 = z=>z; o.stepPts = fmPts(d2, X2, Y2, i=>d2.P[i].tops[0]).length - d2.P.length;
      fmRender(10.9); o.faultLine0 = (document.getElementById('fmSvg').innerHTML.match(/stroke="#a02818"/g)||[]).length; fmRender(FM_T); o.faultLine1 = (document.getElementById('fmSvg').innerHTML.match(/stroke="#a02818"/g)||[]).length;
      const stF = fmState(d2, FM_T); o.aboveF = 0; d2.P.forEach((p,i)=>{ const c = fmColumn(d2, i, stF); for(let k=0;k<d2.n;k++) if(c.vh[k]>1e-6 && c.vt[k] < d2.flat[0]-1e-6) o.aboveF++; }); fmClose(); }
    // sans coupe : message et pas de fenêtre
    G.sectionA = null; o.noSec = fmBuild(t.id)===null;
    return o; });
  console.log(JSON.stringify({...R, caps:undefined}));
  ok(!R.btnSans && R.btnAvec, 'le bouton n\'apparaît que pour un bloc productif');
  ok(R.open && R.closed, 'la fenêtre s\'ouvre et se ferme');
  ok(R.d1 > R.d0 + 500, 'la roche-mère s\'enfonce pendant le dépôt ('+Math.round(R.d0)+' m puis '+Math.round(R.d1)+' m)');
  ok(R.nLayersEnd > R.nLayers0, 'les couches apparaissent au fil du temps');
  ok(R.neg===0 && R.bad===0, 'colonnes cohérentes : aucune épaisseur négative, toits dans l\'ordre');
  ok(R.stEnd[0]===4 && R.stEnd[1]>0 && R.stEnd[2]===1, 'état final : phase 5, tout déposé, structure complète');
  ok(R.spreadEnd > R.spreadFlat + 20 || R.spreadFlat < 1, 'structure plate avant la phase 4, déformée ensuite ('+Math.round(R.spreadFlat)+' puis '+Math.round(R.spreadEnd)+' m)');
  ok(R.pool && !R.poolBefore, 'la poche de fluide n\'apparaît qu\'à la migration');
  ok(R.caps.every((c,i)=>c.includes(String(i+1)+'.')), 'un texte par temps, numéroté de 1 à 5');
  ok(R.temp[3] > R.temp[0] && R.temp[0] >= 14, 'la température monte avec l\'enfouissement ('+R.temp.join(', ')+' °C)');
  ok(R.above===0, 'aucune couche ne dépasse la surface d\'érosion ('+Math.round(R.erEnd)+' m enlevés au plus fort)');
  ok(!R.erTxtBefore && (R.erEnd<=15 || R.erTxtEnd), 'la surface d\'érosion n\'est tracée qu\'après la déformation et seulement si des sommets dépassent');
  ok(R.nF >= 1 && R.stepPts === 2*R.nF, 'failles du profil détectées ('+R.nF+') et marches dessinées dans les couches');
  ok(R.faultLine0 === 0 && R.faultLine1 === R.nF, 'les traits de faille n\'apparaissent qu\'avec la déformation');
  ok(R.aboveF === 0, 'compartiment relevé arasé au niveau de la surface d\'origine');
  ok(R.noSec, 'sans coupe, pas d\'animation');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
