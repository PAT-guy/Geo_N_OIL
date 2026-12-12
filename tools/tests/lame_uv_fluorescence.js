// Lames minces : y a-t-il de la fluorescence UV, et croît-elle avec la saturation en huile ? Gaz et eau : pores noirs. Couleur selon le °API.
// Partie 1 : réservoirs fabriqués (de l'aquifère au très riche). Partie 2 : vrais blocs du jeu, forés puis carottés.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1100,height:1000}, reducedMotion:'reduce'}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R = await pg.evaluate(async ()=>{
    const out = { fake:[], real:[] }; document.getElementById('geoSeed').value='1001'; menuConfig.mode='junior'; menuConfig.basinType='paris'; menuConfig.seed='1001'; labOptLaunch(); await new Promise(r=>setTimeout(r,900)); setSpeed(0); G.budget=60e6; LABOPT.pick=false; G.labOpt.pick=false; performStudy(null,'gravity'); const nB = blocks.length;
    const scan = ()=>{ const cv=document.getElementById('lmCanvas'), d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let bright=0, tot=cv.width*cv.height, hue={blue:0,green:0,orange:0};
      for(let i=0;i<d.length;i+=4){ const r=d[i],g=d[i+1],b=d[i+2], lum=.3*r+.59*g+.11*b; if(lum>110 && !(r>200&&g>200&&b>200)){ bright++; if(b>r+20) hue.blue++; else if(g>r) hue.green++; else hue.orange++; } }
      return { frac:bright/tot, hue }; };
    const truth = ()=>{ const L=LM.L; let pores=0, oil=0, gas=0; for(let q=0;q<L.N*L.N;q++){ if(L.S[q]===1){ pores++; if(L.fluid[q]===2) oil++; else if(L.fluid[q]===3) gas++; } } return { pores:pores/(L.N*L.N), oil:oil/(L.N*L.N), gas:gas/(L.N*L.N), oilOfPores: pores? oil/pores:0 }; };
    const fake=(phi,perm,hc,gas,api)=>({ id:9999, isGas:gas, horizons:[{role:'reservoir',name:'Grès',lith:'Grès'}], estimate:{ core:{ grain:'Moyen', sorting:'Modéré', cement:'Calcite', porosity:phi*100, permeability:perm, vshale:10, hcSaturation:hc?String(hc*100):null, rti:gas?'Gaz':'Huile', api } } });
    const cases = [ ['aquifère',0.20,200,0,false], ['traces',0.15,5,0.08,false], ['marginal',0.12,1,0.25,false], ['moyen',0.18,20,0.5,false], ['bon',0.22,100,0.7,false], ['très riche',0.25,300,0.9,false], ['gaz riche',0.22,100,0.7,true] ];
    for(const [nom,phi,perm,hc,gas] of cases){ blocks[9999]=fake(phi,perm,hc,gas); lmOpen(9999); lmMode('uv'); const s=scan(), t=truth(); out.fake.push({ nom, phi, perm, hc, gas, ...s, ...t, txt:document.getElementById('lmText').textContent.slice(0,140) }); }
    // couleur selon le °API (huile moyenne, même roche)
    out.api = {}; for(const api of [18,32,45]){ blocks[9999]=fake(0.22,100,0.7,false); blocks[9999].estimate.core.api=api; const b=blocks[9999]; lmOpen(9999); LM.P.api=api; lmMode('uv'); lmRender && lmRender(); out.api[api]=scan().hue; }
    blocks.length = nB;   // retire le faux bloc 9999
    // vrais blocs : sandbox, on fore et on carotte plusieurs blocs
    try{ G.advOn=true; G.budget=60e6; const all=blocks.filter(x=>!x.inSalt&&!x.isOffshore).sort((x,y)=>y.trueProbability-x.trueProbability), n=all.length, pick=[...all.slice(0,5), ...all.slice(Math.floor(n*.4),Math.floor(n*.4)+3), ...all.slice(n-4)];
      for(const b of pick){ try{ drillBlock(b.id,'vertical','renforce'); for(let i=0;i<40&&G.drilling.length;i++) monthTick(); drillRevealQueue.length=0; drillRevealPlaying=false; document.getElementById('drillRevealModal')?.classList.remove('open'); document.getElementById('alertModal')?.classList.remove('open');
          if(!(b.well||b.dryHole)) continue; try{ performStudy(b.id,'core'); }catch(e){} const P=lmParams(b);
          if(!P){ out.real.push({ id:b.id, p:+b.trueProbability.toFixed(2), puits:b.well?(b.well.production>0?'producteur':'fermé'):'sec', lame:'aucun réservoir carotté' }); continue; }
          lmOpen(b.id); lmMode('uv'); const s=scan(), t=truth(); out.real.push({ id:b.id, p:+b.trueProbability.toFixed(2), puits:b.well?'producteur':'sec', prod:b.well?Math.round(b.well.production):0, sat:+P.hc.toFixed(2), gaz:P.gas, api:Math.round(P.api), fluo:+(s.frac*100).toFixed(1) }); }catch(e){ out.real.push({ id:b.id, err:String(e).slice(0,80) }); } }
    }catch(e){ out.realErr=String(e); }
    return out; });
  console.log('\nPartie 1 : réservoirs fabriqués (part de la lame qui fluoresce, saturation en huile réelle dans les pores)');
  R.fake.forEach(r=>console.log(`  ${r.nom.padEnd(11)} phi ${r.phi} k ${String(r.perm).padEnd(4)} Sh ${r.hc}  gaz:${r.gas?'oui':'non'}  fluorescence ${ (r.frac*100).toFixed(1).padStart(5)} % de la lame | huile/pores ${(r.oilOfPores*100).toFixed(0)} %`));
  console.log('\nCouleur selon le °API :', JSON.stringify(R.api));
  console.log('\nPartie 2 : vrais blocs du jeu (forés puis carottés)'); if(R.realErr) console.log('  erreur', R.realErr);
  R.real.forEach(r=>console.log('  '+JSON.stringify(r)));
  const F = Object.fromEntries(R.fake.map(r=>[r.nom,r]));
  ok(F['aquifère'].frac < 0.002, 'aquifère : aucune fluorescence ('+(F['aquifère'].frac*100).toFixed(2)+' %)');
  ok(F['gaz riche'].frac < 0.002, 'gaz : pores noirs, pas de fluorescence');
  ok(F['marginal'].frac > F['aquifère'].frac && F['moyen'].frac > F['marginal'].frac && F['bon'].frac > F['moyen'].frac && F['très riche'].frac > F['bon'].frac, 'la fluorescence croît avec la saturation en huile : '+['traces','marginal','moyen','bon','très riche'].map(k=>(F[k].frac*100).toFixed(1)+' %').join(' < '));
  ok(R.api[45].blue>R.api[45].orange && R.api[32].green>R.api[32].blue && R.api[18].orange>R.api[18].blue, 'couleur selon le °API : bleu-blanc léger, jaune-vert moyen, orange lourd');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
