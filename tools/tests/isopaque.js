// Carte d'épaisseur (V5.174) et modèle 3D enrichi : onglet Épaisseur, hachure des cases non mesurées, isopaques qui varient après une sismique 2D, puits et courbes dessinés sur la 3D.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; 
  const pg=await br.newPage({viewport:{width:1300,height:950}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={}; const Z=window.__z3d, wait=ms=>new Promise(r=>setTimeout(r,ms));
    // faux signal : préréglage par mode et difficulté
    o.fr={}; for(const m of ['decouverte','junior','expert','expedition','sandbox']){ G.mode=m; G.uncertaintyLevel='medium'; o.fr[m]=Z.falseRate(); } G.mode='expert'; G.uncertaintyLevel='high'; o.frHigh=Z.falseRate(); G.uncertaintyLevel='low'; o.frLow=Z.falseRate(); G.uncertaintyLevel='medium';
    document.getElementById('geoSeed').value='7000'; menuConfig.mode='expert'; menuConfig.basinType='permian'; menuConfig.seed='7000'; labOptLaunch(); await wait(700); setSpeed(0); G.budget=60e6; G.uncertaintyLevel='medium';
    o.tool=!!document.getElementById('toolZone') && getComputedStyle(document.getElementById('toolZone')).display!=='none';
    // zone : on cherche un anticlinal utile pour être sûr d'avoir une fermeture
    const N=Math.max(...blocks.map(b=>b.x))+1, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y); const T=blocks.find(b=>!b.isOffshore&&!b.inSalt&&b.trapFactor>=0.5&&b.trapKind==='anticlinal'&&b.x>=3&&b.x<=N-4&&b.y>=3&&b.y<=N-4);
    o.hasTrap=!!T; const a=by(Math.max(0,T.x-2),Math.max(0,T.y-2)), z=by(Math.min(N-1,T.x+2),Math.min(N-1,T.y+2));
    setTool('zone'); onBlockClick(a.id); o.c1=!!window.__z3d.Z.corner; onBlockClick(z.id);
    o.planOpen=document.getElementById('z3dModal').classList.contains('open') && getComputedStyle(document.getElementById('z3dPlan')).display!=='none'; o.plan=document.getElementById('z3dPlan').textContent.replace(/\s+/g,' ');
    const rect=Z.rectFrom(a.id,z.id); o.rect=[rect.w,rect.h,rect.ids.length]; o.price=Z.price(rect.ids);
    // limite 6 × 6
    const big=Z.rectFrom(by(0,0).id, by(N-1,N-1).id); o.big=[big.w,big.h];
    // budget avant / après ; pas de 2D préalable
    const b0=G.budget; o.no2d=blocks.filter(b=>rect.ids.includes(b.id)).every(b=>!b.studies.some(s=>s.type==='seismic2d')); document.getElementById('z3dGo').click(); await wait(300);
    o.spent=b0-G.budget; o.studied=rect.ids.every(i=>blocks[i].studies.some(s=>s.type==='seismic3d' && s.zone)); o.lvl=rect.ids.every(i=>blocks[i].studyLevel>=3);
    o.viewOpen=getComputedStyle(document.getElementById('z3dView')).display!=='none'; const M=Z.Z.model; o.model=!!M; o.levels=M.levels.length; o.closures=M.closures.length; o.leg=document.getElementById('z3dLeg').textContent;
    o.mapSvg=document.querySelectorAll('#z3dMap .z3d-blk').length; o.contours=document.querySelectorAll('#z3dMap path').length; o.green=document.querySelectorAll('#z3dMap rect[fill="#2e9e5b"]').length;
    // fiche d'un bloc depuis la carte
    document.querySelector('#z3dMap .z3d-blk[data-id="'+T.id+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true})); o.info=document.getElementById('z3dInfo').textContent.replace(/\s+/g,' '); o.btn=!!document.getElementById('z3dPickBlk');
    // fermeture sur une surface synthétique connue : paraboloïde de sommet au centre, 1500 m + 40 m par bloc² ; une surface qui s'abaisse partout vers le bord ne se ferme pas à l'intérieur de la zone sans sommet
    { const cx=T.x, cy=T.y, ids=[]; for(let y=cy-2;y<=cy+2;y++) for(let x=cx-2;x<=cx+2;x++){ const b=by(x,y); ids.push(b.id); b.estimate={ ...(b.estimate||{}), depth:1500+40*((x-cx)**2+(y-cy)**2), depthErr:35 }; if(!b.studies.some(s=>s.type==='seismic3d')) b.studies.push({type:'seismic3d',cost:0,result:{},month:1}); }
      const rect2={ x0:cx-2,x1:cx+2,y0:cy-2,y1:cy+2,w:5,h:5,ids }, M2=Z.buildModel(rect2); o.syn={ n:M2.closures.length, crest:M2.closures[0] && [M2.closures[0].crest.x,M2.closures[0].crest.y], h:M2.closures[0] && Math.round(M2.closures[0].height), inCenter:Z.closureAt(M2,cx,cy)>0, inCorner:Z.closureAt(M2,cx-2,cy-2)>0, cx, cy };
      // une surface inclinée (monoclinal) n'a aucune fermeture
      ids.forEach(i=>{ const b=blocks[i]; b.estimate.depth=1500+60*(b.x-cx); }); o.mono=Z.buildModel(rect2).closures.length; }
    // 3D : dessin, rotation, sélection
    const M0=Z.Z.model, r0=M0.rect;
    document.getElementById('z3dTabIso').click(); await wait(200);
    o.tab=document.getElementById('z3dIsoWrap').style.display!=='none'; o.cells=document.querySelectorAll('#z3dIso .z3d-blk').length; o.w=M0.w*M0.h;
    o.hatch0=document.querySelectorAll('#z3dIso rect[fill="url(#isoHatch)"]').length; o.opts=document.getElementById('z3dIsoSel').options.length;
    const vals=()=>[...document.querySelectorAll('#z3dIso text[fill="#2a1a08"]')].map(t=>+t.textContent).filter(v=>v>0); o.flat0=new Set(vals()).size;
    G.budget=9e9; G.sectionA=blocks.find(q=>q.x===r0.x0&&q.y===r0.y0).id; G.sectionB=blocks.find(q=>q.x===r0.x1&&q.y===r0.y1).id; performStudy(null,'seismic2d'); delete M0.vol; document.getElementById('z3dTab3d').click(); await wait(100); document.getElementById('z3dTabIso').click(); await wait(200);
    o.hatch1=document.querySelectorAll('#z3dIso rect[fill="url(#isoHatch)"]').length; o.vary1=new Set(vals()).size;
    blocks.find(q=>q.x===r0.x0+2&&q.y===r0.y0+2).well={}; document.getElementById('z3dTab3d').click(); await wait(150); o.draw3d=document.getElementById('z3dCv').width>0; return o; });
  ok(r.tab && r.cells===r.w && r.opts>=2,'onglet Épaisseur : une case par bloc ('+r.cells+'/'+r.w+') et un choix de couche');
  ok(r.hatch0===r.w && r.flat0===1,'sans coupe ni puits : tout est hachuré et l\'épaisseur est uniforme (colonne de référence)');
  ok(r.hatch1>0 && r.hatch1<r.w && r.vary1>2,'après une sismique 2D : l\'épaisseur varie ('+r.vary1+' valeurs) et seules les cases hors coupe restent hachurées ('+r.hatch1+')');
  ok(r.draw3d && errs.length===0,'la 3D avec puits, courbes et repères se dessine sans erreur '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
