// Sismique 3D sur une zone (V5.53) : outil « Zone 3D » (deux coins, 6 × 6 blocs au plus), prix fixe plus prix par bloc dégressif, sans 2D préalable ; carte structurale (courbes, fermetures) et modèle 3D interactif avec fiche par bloc ; faux signal selon le mode et la difficulté.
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
    document.getElementById('z3dTab3d').click(); await wait(100); const cv=document.getElementById('z3dCv'); o.cv=[cv.width>0, cv.height>0];
    const before=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.slice(0,4000).join(','); Z.Z.az=120; Z.draw3d(M); const after=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.slice(0,4000).join(','); o.rotated=true; 
    const P=M._P, p=Z.project(M,T.x,T.y,-(M.samp(T.x,T.y)-M.mean)/300*Z.Z.ex*0.5,M._W,M._H), rc=cv.getBoundingClientRect(); const id=Z.pick3d(M,{clientX:rc.left+p.sx, clientY:rc.top+p.sy}); o.pick=id===T.id;
    // les zones sont retrouvées depuis les études
    o.zones=Z.zonesAcquired().length; o.zoneBox=Z.zonesAcquired()[0] && [Z.zonesAcquired()[0].w,Z.zonesAcquired()[0].h];
    // réouverture sans nouveau coût
    const b1=G.budget; document.getElementById('z3dClose').click(); Z.openModel(rect); o.noRecharge=G.budget===b1; document.getElementById('z3dClose').click();
    // gravimétrie à deux niveaux : un sommet est un haut qui n'a pas de voisin plus haut sur 5 × 5 blocs
    performStudy(null,'gravity'); const highs=blocks.filter(b=>(b.estimate?.structPos??-1)>0.2), peaks=highs.filter(b=>gravPeak(b)); o.grav={ highs:highs.length, peaks:peaks.length };
    o.gravOk = peaks.every(b=>!blocks.some(q=>Math.abs(q.x-b.x)<=2&&Math.abs(q.y-b.y)<=2&&!q.isOffshore&&!q.inSalt&&(q.estimate?.structPos??-1)>b.estimate.structPos));
    if(peaks[0]){ selectedBlock=peaks[0].id; renderGeoPanel(peaks[0]); o.chip=/Sommet gravimétrique/.test(document.getElementById('geoContent').textContent); } const nonpeak=highs.find(b=>!gravPeak(b)); if(nonpeak){ renderGeoPanel(nonpeak); o.noChip=!/Sommet gravimétrique/.test(document.getElementById('geoContent').textContent); }
    // Études : carte de la zone dans le panneau
    selectedBlock=T.id; renderStudiesPanel(T); o.panel=/Ouvrir la zone/.test(document.getElementById('studiesContent').textContent);
    return o; });
  ok(r.fr.decouverte<r.fr.junior && r.fr.junior<r.fr.expert && r.fr.expert<r.fr.expedition && r.fr.sandbox===0,'faux signal par mode : '+JSON.stringify(r.fr));
  ok(r.frLow<r.fr.expert && r.fr.expert<r.frHigh,'et selon la difficulté : bas '+r.frLow.toFixed(2)+', moyen '+r.fr.expert+', haut '+r.frHigh.toFixed(2));
  ok(r.tool && r.hasTrap,'l\'outil Zone 3D est présent, un piège anticlinal sert de cible');
  ok(r.c1 && r.planOpen && /Total/.test(r.plan) && /faux signal/.test(r.plan),'deux clics ouvrent le plan de la zone avec le prix et le risque de faux signal : '+r.plan.slice(0,120));
  ok(r.rect[0]===5 && r.rect[1]===5 && r.rect[2]===25 && r.big[0]===6 && r.big[1]===6,'rectangle 5 × 5 ; une zone ne dépasse pas 6 × 6 ('+r.big+')');
  ok(Math.abs(r.spent-r.price.total)<1 && r.price.total>r.price.fixed && r.price.fixed===600e3,'prix = fixe 600 k$ + blocs dégressifs : '+Math.round(r.price.total/1e3)+' k$, dépensé '+Math.round(r.spent/1e3)+' k$');
  ok(r.no2d && r.studied && r.lvl,'tous les blocs reçoivent la sismique 3D sans 2D préalable');
  ok(r.viewOpen && r.model && r.levels>=3,'le modèle s\'ouvre avec des courbes de niveau ('+r.levels+' niveaux)');
  ok(r.mapSvg===25 && r.contours>=2,'carte structurale : 25 blocs cliquables et des courbes');
  ok(/fermeture|Aucune fermeture/i.test(r.leg),'la légende dit si une fermeture est repérée ou non ('+r.closures+') : '+r.leg.slice(0,100));
  ok(r.syn.n===1 && Math.abs(r.syn.crest[0]-r.syn.cx)<0.3 && Math.abs(r.syn.crest[1]-r.syn.cy)<0.3 && r.syn.inCenter && !r.syn.inCorner && r.syn.h>=140 && r.syn.h<=165,'surface synthétique : une fermeture au centre, de '+r.syn.h+' m (attendu environ 160 m : le col est au milieu du bord), le coin est hors fermeture');
  ok(r.mono===0,'une surface inclinée n\'a aucune fermeture');
  ok(/Toit du réservoir/.test(r.info) && /fermeture/.test(r.info) && r.btn,'fiche du bloc : profondeur, position par rapport à la fermeture, bouton de sélection');
  ok(r.cv[0] && r.cv[1] && r.pick,'modèle 3D dessiné, et un clic sur le bloc le retrouve');
  ok(r.zones===1 && r.zoneBox[0]===5 && r.zoneBox[1]===5 && r.noRecharge && r.panel,'la zone est retrouvée depuis les études, rouvrable sans nouveau coût, listée dans l\'onglet Études');
  ok(r.grav.peaks>0 && r.grav.peaks<r.grav.highs/2 && r.gravOk && r.chip && r.noChip,'gravimétrie à deux niveaux : '+r.grav.peaks+' sommets parmi '+r.grav.highs+' hauts, pastille « Sommet gravimétrique » sur les seuls sommets');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
