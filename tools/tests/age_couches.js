// Âge des couches (V5.73) : étage et fourchette en Ma sur le log de la fiche, l'info-bulle et la légende de la coupe ; chronologie des colonnes ; couches génériques sans étage = pas d'âge inventé.
const { chromium } = require('playwright'); const path = require('path');
const KNOWN_PAIRS = [
  "north_sea ns_statfjord au-dessus de ns_lias_sh",
  "north_sea ns_cret_marl au-dessus de ns_cret_inf2",
  "north_sea ns_westph_coal au-dessus de ns_zech_halite",
  "north_sea ns_westph_coal au-dessus de ns_zech_potash",
  "north_sea ns_cret_marl au-dessus de ns_cret_inf",
  "aquitaine aq_mud_jur au-dessus de aq_marne_org",
  "aquitaine aq_calc_frac au-dessus de aq_marne_neo",
  "fluvial fl_rotliegend au-dessus de fl_silt",
  "fluvial fl_carb au-dessus de fl_zech",
  "fluvial fl_silt au-dessus de fl_toarc",
  "fluvial fl_carb au-dessus de fl_keuper",
  "reef rf_shale_ireton au-dessus de rf_jur",
  "reef rf_dolo_t au-dessus de rf_marne_jur",
  "reef rf_marne_sup au-dessus de rf_capitan",
  "reef rf_shale_ireton au-dessus de rf_capitan",
  "reef rf_lagon au-dessus de rf_marne_jur",
  "gulf_coast gc_olig_shale au-dessus de gc_turb",
  "gulf_coast gc_olig_shale au-dessus de gc_mio_sand"
];   // inversions d'ordre déjà présentes dans les colonnes avant l'affichage des âges : toute nouvelle inversion fait échouer le test
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}}); await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const o={}; const start=async(bs,sd)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.seed=sd; menuConfig.gridSize=14; labOptLaunch(); await new Promise(r=>setTimeout(r,250)); setSpeed(0); G.budget=1e9; };
    o.bad={}; o.n={}; o.dated=0; o.total=0;
    for(const bs of ['paris','rift','foreland','north_sea','permian','h2','helium','aquitaine','fluvial','reef','gulf_coast']){ o.bad[bs]=new Set(); o.n[bs]=0; for(const sd of ['3','17']){ await start(bs,sd);
      for(const b of blocks){ if(!b.horizons) continue; let prev=null; for(const h of b.horizons){ if(h.thicknessLocal<2 && h.thickness<2) continue; o.total++; o.n[bs]++; const a=layerAge(h); if(!a) continue; o.dated++;
        if(prev && Math.min(a.from,a.to) < Math.min(prev.from,prev.to)-2 && Math.max(a.from,a.to) < Math.max(prev.from,prev.to)-2) o.bad[bs].add(prev.id+' au-dessus de '+h.id); prev=Object.assign({id:h.id},a); } } } }
    for(const k in o.bad) o.bad[k]=[...o.bad[k]];
    const t=(l)=>layerAgeText(l);
    o.ref={ brent:t({id:'ns_brent',name:'x',lith:'x'}), wolfcamp:t({id:'prm_wolfcamp',name:'x',lith:'x'}), generic:t({id:'sandstone',name:'Grès poreux',lith:'Grès à ciment calcitique'}), keuper:t({id:'zz',name:'Argiles du Keuper',lith:'x'}), chalk:t({id:'chalk',age:80,name:'Craie blanche',lith:'x'}), coal:t({id:'coal_source',age:310,name:'Charbon houiller',lith:'x'}) };
    await start('north_sea','17'); const b=blocks.find(x=>x.horizons&&x.horizons.find(h=>h.role==='reservoir')); b.studyLevel=3; selectedBlock=b.id; renderStudiesPanel(b); await new Promise(r=>setTimeout(r,150));
    o.fiche=/ Ma/.test(document.getElementById('studiesContent').innerText);
    return o; });
  const KNOWN = new Set(KNOWN_PAIRS); let all=[]; for(const bs in r.bad) for(const p of r.bad[bs]) all.push(bs+' '+p);
  console.log('inversions observées : '+JSON.stringify(all));
  for(const bs of Object.keys(r.n)) ok(r.n[bs]>100, 'colonnes lues : '+bs+' ('+r.n[bs]+' couches)');
  ok(r.dated/r.total>0.5, 'plus de la moitié des couches ont un âge ('+r.dated+'/'+r.total+')');
  const fresh = all.filter(p=>!KNOWN.has(p)); ok(fresh.length===0, 'aucune nouvelle inversion chronologique ('+all.length+' connues) '+JSON.stringify(fresh));
  ok(/Jurassique moyen/.test(r.ref.brent) && /166 à 174 Ma/.test(r.ref.brent), 'Brent : '+r.ref.brent);
  ok(/Permien/.test(r.ref.wolfcamp) && /283 à 299 Ma/.test(r.ref.wolfcamp), 'Wolfcamp : '+r.ref.wolfcamp);
  ok(r.ref.generic==='', 'couche générique sans étage : pas d\'âge inventé');
  ok(/Trias supérieur/.test(r.ref.keuper), 'Keuper : '+r.ref.keuper);
  ok(/Crétacé/.test(r.ref.chalk) && /80/.test(r.ref.chalk), 'craie (champ numérique 80 Ma) : '+r.ref.chalk);
  ok(/Carbonifère/.test(r.ref.coal), 'houille : '+r.ref.coal);
  ok(r.fiche, 'la fiche du bloc affiche des âges en Ma');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
