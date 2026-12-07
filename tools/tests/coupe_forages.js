// V5.171 : coupe entre forages (ligne brisée). Le bouton relie 2 à 6 forages par le chemin le plus court ; le profil suit les points ; la distance cumulée place les blocs ; le trait de la carte suit la ligne brisée ; les anciennes coupes droites gardent leur comportement ; la sismique 2D couvre tout le profil.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1280,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
  const T = await pg.evaluate(async ()=>{ const o={}; document.getElementById('geoSeed').value='777'; menuConfig.daily=null; menuConfig.mode='junior'; labOptLaunch(); await new Promise(r=>setTimeout(r,900));
    G.budget=80e6; G.month=1; LABOPT.pick=false; showMobileScreen('map');
    const at = (x,y)=>blocks.find(b=>b.x===x && b.y===y);
    // aucun forage : message, pas de coupe
    sectionBetweenWells(); o.sans = G.sectionPath===null && G.sectionA===null;
    // trois forages non alignés : (1,1) (6,2) (3,7)
    [[1,1],[6,2],[3,7]].forEach(([x,y])=>{ const b=at(x,y); b.dryHole=true; b.studyLevel=Math.max(b.studyLevel,1); });
    sectionBetweenWells(); const P=G.sectionPath;
    o.path = P ? P.map(id=>blocks[id].x+','+blocks[id].y) : null; o.AB=[G.sectionA,G.sectionB];
    const pb=getProfileBlocks(G.sectionA,G.sectionB); o.n=pb.length; o.sorted=pb.every((p,i)=>!i||p.t>=pb[i-1].t); o.t0=pb[0].t; o.t1=pb[pb.length-1].t;
    o.passes = P.every(id=>pb.some(p=>p.b.id===id));
    o.coude = pb.some(p=>p.b.x===6 && p.b.y===2) || pb.some(p=>p.b.x===1 && p.b.y===1);
    // chemin le plus court : comparer avec les 6 ordres possibles
    const ids=[at(1,1).id,at(6,2).id,at(3,7).id], L=(p)=>p.reduce((t,id,i)=>i?t+Math.hypot(blocks[id].x-blocks[p[i-1]].x,blocks[id].y-blocks[p[i-1]].y):0,0);
    const all=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(q=>L(q.map(i=>ids[i]))); o.court = Math.abs(L(P)-Math.min(...all))<1e-9;
    renderSection(); const svg=document.getElementById('sectionSvg').innerHTML; o.tickLabel = /\(6,2\)|\(1,1\)|\(3,7\)/.test(svg);
    // trait sur la carte : un groupe avec data-path et un segment par tronçon
    labDrawSecLine(); const g=document.querySelector('#secLineSvg g[data-path]'); o.gPath=!!g; o.segs=g?g.querySelectorAll('line.hit').length:0; o.dots=g?g.querySelectorAll('circle').length:0;
    // sismique 2D : couvre tout le profil
    performStudy(null,'seismic2d'); o.seis = pb.every(p=>p.b.studies.some(s=>s.type==='seismic2d'));
    // coupe droite ensuite : le chemin est réinitialisé
    setTool('section'); onBlockClick(0); onBlockClick(5); o.droit = G.sectionPath===null; o.droitN = getProfileBlocks(0,5).length>=2;
    // la coupe brisée est dans l'historique et se rouvre avec son chemin
    const h=G.sectionsHistory.find(x=>x.path); o.hist=!!h; secReopen(h.a,h.b,h.path); o.rouvre = G.sectionPath && G.sectionPath.join()===h.path.join();
    // coupe droite entre les mêmes extrémités : n'utilise pas le chemin brisé
    o.memeExtr = (()=>{ secReopen(h.a,h.b); return G.sectionPath===null && getProfileBlocks(h.a,h.b).length < pb.length+99; })();
    // deux forages : coupe droite simple
    G.sectionsHistory=[]; blocks.forEach(b=>{ if(!(b.x===1&&b.y===1)&&!(b.x===6&&b.y===2)) b.dryHole=false; }); sectionBetweenWells(); o.deux = G.sectionPath===null && !!G.sectionA && !!G.sectionB;
    return o; });
  console.log(JSON.stringify(T));
  ok(T.sans,'moins de deux forages : aucune coupe tracée');
  ok(T.path && T.path.length===3 && T.passes,'trois forages non alignés : la coupe passe par les trois ('+T.path+')');
  ok(T.court,'le chemin choisi est le plus court des 6 ordres possibles');
  ok(T.sorted && T.t0===0 && Math.abs(T.t1-1)<1e-9,'blocs triés par distance cumulée, de 0 à 1 ('+T.n+' blocs)');
  ok(T.tickLabel,'les points intermédiaires sont repérés sur la coupe');
  ok(T.gPath && T.segs===2 && T.dots===1,'le trait de la carte suit la ligne brisée (2 tronçons, 1 point intermédiaire)');
  ok(T.seis,'la sismique 2D couvre tous les blocs du profil brisé');
  ok(T.droit && T.droitN,'une coupe droite réinitialise le chemin brisé');
  ok(T.hist && T.rouvre,'la coupe brisée est gardée dans l\'historique et se rouvre avec son chemin');
  ok(T.memeExtr,'une coupe droite entre les mêmes extrémités n\'utilise pas le chemin brisé');
  ok(T.deux,'deux forages : coupe droite simple');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
