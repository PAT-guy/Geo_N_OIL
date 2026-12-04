// Plis réalistes (V5.79) : amplitude propre à chaque bassin, plis allongés, axes alignés perpendiculairement à la contrainte horizontale maximale ; l'aire de fermeture, les centres et le nombre de plis ne changent pas (le tirage principal n'est pas décalé), donc la probabilité de succès reste calibrée ; flancs plus raides dans l'avant-pays, Paris reste plat.
const { chromium } = require('playwright'); const path = require('path');
const REF = { foreland:4077265829, paris:33958914, rift:1595404422 };   // V5.86 : empreintes redéfinies (carte 20 × 20 : le nombre d'anticlinaux suit désormais la surface, volontairement) ;
// anciennes valeurs V5.79 : foreland 1757261296, paris 3546720887, rift 1427862616.
// ancien libellé :   // empreinte (x, y, force, portée) des anticlinaux, graine 123, carte 20 × 20, mesurée avant V5.79
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const o={ same:{}, geom:{}, dip:{}, share:null };
    const hash=a=>{ let h=2166136261>>>0; for(const v of a){ h^=Math.round(v*10000)|0; h=Math.imul(h,16777619)>>>0; } return h; };
    const angd=(a,b)=>{ let d=Math.abs(a-b)%Math.PI; return Math.min(d, Math.PI-d); };
    for(const bs of ['foreland','paris','rift']){ const g=generateGeology(20,bs,false,'123'); o.same[bs]=hash(g.anticlines.flatMap(a=>[a.x,a.y,a.str,a.range]));
      const perp=LAST_STRESS+Math.PI/2, fp=FOLD[bs]; o.geom[bs]={ prod:g.anticlines.every(a=>Math.abs(a.ra*a.rb-a.range*a.range)<1e-9), ar:g.anticlines.every(a=>a.ar>=fp.ar[0]-1e-9 && a.ar<=fp.ar[1]+1e-9), amp:g.anticlines.every(a=>a.amp>=fp.amp*0.75-1e-9 && a.amp<=fp.amp*1.25+1e-9), axe:g.anticlines.every(a=>angd(a.th,perp)<=fp.jit+1e-9), n:g.anticlines.length }; }
    // raideur : pendage entre blocs voisins à terre, 4 graines
    for(const bs of ['foreland','paris','rift']){ const d=[]; let mxAr=0, nAr=0, sAr=0; for(const sd of ['1','2','3','4']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.gridSize=20; menuConfig.offshore=false; labOptLaunch(); await new Promise(r=>setTimeout(r,120)); setSpeed(0);
        const by={}; blocks.forEach(b=>{by[b.x+','+b.y]=b;}); blocks.forEach(b=>{ if(b.inSalt) return; for(const [dx,dy] of [[1,0],[0,1]]){ const n=by[(b.x+dx)+','+(b.y+dy)]; if(n && !n.inSalt) d.push(Math.abs(n.topOfReservoir-b.topOfReservoir)); } }); }
      d.sort((a,b)=>a-b); const deg=m=>Math.atan(m/1000)*180/Math.PI; o.dip[bs]={ med:deg(d[Math.floor(d.length*.5)]), p90:deg(d[Math.floor(d.length*.9)]), max:deg(d[d.length-1]) }; }
    // calibration : part des blocs prometteurs à Paris (carte 12 × 12, 5 graines), mesurée avant V5.79 : 0,163
    let n=0, hi=0; for(const sd of ['1','2','3','4','5']){ document.getElementById('geoSeed').value=sd; menuConfig.basinType='paris'; menuConfig.gridSize=12; menuConfig.offshore=false; labOptLaunch(); await new Promise(r=>setTimeout(r,120)); setSpeed(0); blocks.forEach(b=>{ if(b.inSalt||b.isOffshore) return; n++; if(b.trueProbability>0.4) hi++; }); } o.share=hi/n;
    return o; });
  console.log(JSON.stringify({dip:r.dip, share:r.share}));
  for(const bs of Object.keys(REF)) ok(r.same[bs]===REF[bs], bs+' : centres, forces et portées des anticlinaux identiques à V5.86 (le tirage principal n\'est pas décalé)');
  for(const bs of Object.keys(REF)) ok(r.geom[bs].prod && r.geom[bs].ar && r.geom[bs].amp && r.geom[bs].axe, bs+' : aire de fermeture conservée (a × b = portée²), allongement et amplitude dans les bornes du bassin, axes à ±'+FOLDJIT(bs)+' rad de la perpendiculaire à la contrainte ('+r.geom[bs].n+' plis)');
  ok(r.dip.foreland.med>=3.5 && r.dip.foreland.p90>=9 && r.dip.foreland.max<45, 'avant-pays : flancs raides, pendage médian '+r.dip.foreland.med.toFixed(1)+'°, p90 '+r.dip.foreland.p90.toFixed(1)+'°, maximum '+r.dip.foreland.max.toFixed(0)+'° (avant V5.79, mêmes graines : 2,5°, 5,8° et 21,5°)');
  ok(r.dip.paris.p90<=6.5, 'Paris reste plat : p90 '+r.dip.paris.p90.toFixed(1)+'°');
  ok(r.dip.rift.p90>=8, 'rift : p90 '+r.dip.rift.p90.toFixed(1)+'° (6,5° avant V5.79, mêmes graines)');
  ok(r.share>0.14 && r.share<0.19, 'calibration : '+(r.share*100).toFixed(1)+' % des blocs de Paris à terre au-dessus de 0,4 de probabilité (0,163 avant V5.79)');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  function FOLDJIT(bs){ return {foreland:.2, paris:.4, rift:.25}[bs]; }
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
