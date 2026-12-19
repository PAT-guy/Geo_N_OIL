// Un bloc = 1 km × 1 km sur toutes les cartes (V5.74) : les tailles physiques (éventail deltaïque, barrière récifale, chenaux) ne grandissent plus avec la carte ; la carte 12 × 12 de référence est strictement inchangée.
const { chromium } = require('playwright'); const path = require('path');
const REF12 = {"paris":920171757,"aquitaine":-15893764,"north_sea":1197749434,"fluvial":-1123477800,"reef":-1925833325};   // V5.262 : série supérieure sur les cartes à discordance (couverture drapée, second système) ; anciennes valeurs (V5.261) : {"paris":-382268903,"aquitaine":617548187,"north_sea":-462470672,"fluvial":-2050716366,"reef":-150401149}
//   // V5.252 : redéfinies après les deux phases de déformation (anciennes valeurs : {"paris":-1645065370,"aquitaine":-1642969513,"north_sea":983321776,"fluvial":2053569934,"reef":-488981128}) ; V5.249 : empreintes redéfinies (discordance angulaire : les cartes à troncature changent, celles sans troncature sont strictement inchangées, vérifié sur 88 cartes ; anciennes valeurs paris -1505180797, aquitaine 375586430, north_sea 854308664, fluvial -812639822, reef 2017506218)   // V5.254 : north_sea redéfini après les blocs basculés (ancienne valeur : 2104802950)   // V5.255 : paris redéfini après les dômes érodés (ancienne valeur : -1729799037)   // V5.257 : redéfinies après la coupure sous le réservoir (anciennes valeurs : {"paris":-382268903,"aquitaine":-582099730,"north_sea":524744710,"fluvial":-1311936407,"reef":-150669268})   // V5.260 : north_sea redéfini après l'arrondi des blocs basculés (ancienne valeur : 1923066867)
//   // V5.195 : épaisseur offshore ; avant : { paris:1318785133, aquitaine:674547164, north_sea:1391373682, fluvial:-2043128990, reef:1746135990 }
//   // V5.191 : compaction par bassin (anciennes valeurs aquitaine -770917478, north_sea 976826487, reef 353624270)
//   // V5.155 : empreintes redéfinies (failles inverses de V5.144 dans les bassins de compression ; sans elles les anciennes valeurs reviennent, vérifié en mettant REV_P à {} ; anciennes valeurs paris 833043951, aquitaine -1835887154, north_sea -437411428, fluvial -353276513, reef inchangé)
// V5.133 :   // V5.133 : empreintes redéfinies (réservoir aminci contre les diapirs, étanchéité variable le long des failles ; anciennes valeurs paris 1261147539, aquitaine 383714869, north_sea -14377259, fluvial 1343186747, reef -1342058716)
// V5.125 (valeurs précédentes) :   // V5.125 : empreintes redéfinies (discordances, horsts et grabens, failles de croissance : anciennes valeurs paris 1558443111, aquitaine -128672933, north_sea 1108103834, fluvial -161045792, reef -1794061320)   // V5.87 : reef redéfini (couches choisies de façon cohérente en âge, seul bassin dont la carte 12 × 12 change ; ancienne valeur 1980578430) // V5.95 : reef redéfini (nouvelles lithologies datées, refonte des séquences) ; fluvial inchangé sur cette carte.
// ancien libellé :   // empreintes de la carte 12 × 12 (graines 1 à 5, cases à terre) redéfinies en V5.79 (plis allongés, raides et à crête arrondie ; en V5.74 : paris -1732802110, aquitaine -564057136, north_sea 941208916, fluvial 594961089, reef -507077625)
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}}); await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const o={ h:{}, qh:{}, ext:{} };
    for(const bs of ['paris','aquitaine','north_sea','fluvial','reef']){ let h=0,qh=0; for(const sd of ['1','2','3','4','5']){ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.gridSize=12; labOptLaunch(); await new Promise(r=>setTimeout(r,120)); setSpeed(0);
      blocks.forEach(b=>{ if(b.inSalt||b.isOffshore) return; h=(Math.imul(h,31)+Math.round(b.trueQuality*10)+Math.round(b.trueProbability*1e4))|0; qh=(Math.imul(qh,31)+Math.round(b.trueQuality*10))|0; }); } o.h[bs]=h; o.qh[bs]=qh; }
    // éventail deltaïque : distance maximale au centre de la carte des cases de sable, sur 12 et 40 cases, 6 graines
    for(const g of [12,40]){ let mx=0; for(let i=0;i<6;i++){ const f=makeChannelField('deltaic',g,'ech|'+i); for(let y=0;y<g;y++) for(let x=0;x<g;x++) if(f(x,y)>0.5){ const d=Math.hypot(x-g/2,y-g/2); if(d>mx) mx=d; } } o.ext[g]=mx; }
    // chenaux fluviatiles : longueur moyenne des tronçons de sable le long des lignes et des colonnes (largeur apparente d'un corps de sable), indépendante de la taille de la carte
    o.fl={}; for(const g of [12,40]){ let tot=0,n=0; for(let i=0;i<10;i++){ const f=makeChannelField('fluvial',g,'ech|'+i); for(const dir of [0,1]) for(let a=0;a<g;a++){ let run=0; for(let c=0;c<=g;c++){ const v = c<g && f(dir?a:c, dir?c:a)>0.5; if(v) run++; else if(run){ tot+=run; n++; run=0; } } } } o.fl[g]=tot/Math.max(1,n); }
    // densité par km² des corps récifaux : même couverture sur 12 et 30 cases
    o.rf={}; for(const g of [12,30]){ let c=0,n=0; for(let i=0;i<8;i++){ const f=makeChannelField('reef',g,'ech|'+i); for(let y=0;y<g;y++) for(let x=0;x<g;x++){ n++; if(f(x,y)>0.5) c++; } } o.rf[g]=c/n; }
    return o; });
  console.log(JSON.stringify(r));
  const signatures=require('../fixtures/signatures-facies-l2.json').echelle;
  for(const [basin,legacy] of Object.entries(REF12)){
    const expected=signatures[basin];
    ok(expected.historical===legacy && r.qh[basin]===expected.stableQuality, 'qualité historique préservée dans carte 12 × 12 : '+basin);
    ok(r.h[basin]===expected.l2, 'signature de probabilité L2 reproductible : '+basin);
  }
  ok(r.ext[40] <= r.ext[12]*1.35 + 2, 'éventail deltaïque : même étendue sur 12 et 40 cases ('+r.ext[12].toFixed(1)+' et '+r.ext[40].toFixed(1)+' cases)');
  ok(Math.abs(r.fl[40]-r.fl[12]) < 0.3*r.fl[12], 'largeur apparente des chenaux fluviatiles comparable sur 12 et 40 cases ('+r.fl[12].toFixed(2)+' et '+r.fl[40].toFixed(2)+' cases)');
  ok(r.rf[30] > 0.6*r.rf[12] && r.rf[30] < 1.6*r.rf[12], 'densité de récifs par km² comparable sur 12 et 30 cases ('+(r.rf[12]*100).toFixed(0)+' % et '+(r.rf[30]*100).toFixed(0)+' %)');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
