// V5.184 : repères de blocs sondés (forme dans le coin, bouton Sondés qui encadre et estompe) et incertitude gonflée près d'une faille détectée.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1100,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={};
    menuConfig.mode='expert'; menuConfig.gridSize=14; document.getElementById('geoSeed').value='5'; menuConfig.seed='5'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
    const a=blocks[20], b=blocks[21], c=blocks[60]; a.studies.push({type:'seismic2d',cost:0,result:{},month:0}); b.studies.push({type:'core',cost:0,result:{},month:0},{type:'welllog',cost:0,result:{},month:0}); c.dryHole=true;
    blocks.forEach(renderBlock);
    const cell=x=>document.querySelector(`.block[data-id="${x.id}"]`)||document.querySelectorAll('#grid .block')[x.id];
    o.pipA = cell(a) && cell(a).querySelectorAll('.sp i').length; o.pipB = cell(b) && cell(b).querySelectorAll('.sp i').length; o.pipNone = cell(blocks[100]) && cell(blocks[100]).querySelectorAll('.sp i').length;
    document.getElementById('sondBtn').click();
    o.hit = document.querySelectorAll('.block.sond-hit').length; o.dim = document.querySelectorAll('.block.sond-dim').length; o.legend = document.getElementById('sondLegend').style.display;
    document.querySelector('#sondLegend input[data-sk="dry"]').click(); o.hitSansSec = document.querySelectorAll('.block.sond-hit').length;
    document.getElementById('sondBtn').click(); o.offHit = document.querySelectorAll('.block.sond-hit,.block.sond-dim').length;
    // faille : proximité et incertitude
    const FP = gsFaultProx(); o.fpLen = FP.f.length===blocks.length;
    const fe = gsFaultEdges(); o.edges = fe.list.length;
    return o; });
  console.log(JSON.stringify(r));
  ok(r.pipA===1 && r.pipB===2 && r.pipNone===0,'repères : 1 pour la 2D, 2 pour carotte + log, 0 sans étude');
  ok(r.legend==='block' && r.hit===3 && r.dim>0,'bouton Sondés : 3 blocs encadrés, les autres estompés ('+r.hit+' / '+r.dim+')');
  ok(r.hitSansSec===2,'décocher « Puits sec » retire ce bloc de la sélection');
  ok(r.offHit===0,'bouton éteint : plus de cadre ni d\'estompage');
  ok(r.fpLen,'proximité de faille calculée pour tous les blocs');
  const r2 = await pg.evaluate(()=>{ // incertitude : une arête de faille probable fabriquée relève l'incertitude voisine
    const base = Array.from(gsUncertainty()); const A=blocks[40], B=blocks[41];
    const FE = gsFaultEdges(); FE.list.push({a:A.id,b:B.id,axis:'r',level:'probable',jump:200});
    GS_FPROX={fe:null,v:null}; GS_UNC_CACHE={sig:'',v:null}; const hi = Array.from(gsUncertainty()); FE.list.pop(); GS_FPROX={fe:null,v:null}; GS_UNC_CACHE={sig:'',v:null};
    return { up: hi[A.id]>base[A.id] && hi[B.id]>base[B.id], far: Math.abs(hi[blocks[blocks.length-1].id]-base[blocks[blocks.length-1].id])<1e-9 }; });
  ok(r2.up && r2.far,'faille probable : incertitude plus haute à côté, inchangée au loin');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|').slice(0,200));
  await br.close(); process.exit(ko?1:0); })();
