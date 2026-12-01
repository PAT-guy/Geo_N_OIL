// Mesures (sans verdict) : les pièges sont-ils visibles sur la gravimétrie et sur la coupe ? (V5.51)
// Usage : node tools/tests/sim_pieges_vus.js types   : types de pièges utiles (facteur réel de 0,5 ou plus) et part signalée « haut structural » par la gravimétrie
//         node tools/tests/sim_pieges_vus.js coupe   : pour les pièges anticlinaux, un profil 2D passant par le bloc (une ligne, une colonne) montre-t-il le sommet (sommet intérieur, relief de 80 m, fermeture de 40 m sur le profil, à un bloc près du piège) ?
// Résultat : 88 à 100 % des pièges utiles sont des anticlinaux (biseaux 0 à 12 %, flancs de sel et failles 0 %). Gravimétrie : 84 à 94 % des anticlinaux signalés « haut structural ». Coupe : sommet vu dans 33 à 72 % des cas avec un seul profil, 74 à 86 % avec deux profils perpendiculaires ; relief du piège sur l'erreur de pointé : médiane de 0,5 à 1,5.
const MODE = process.argv[2] || 'types';
if(MODE==='types'){
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
 await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
 const r=await pg.evaluate(async()=>{ const BAS=['paris','permian','rift','north_sea','aquitaine','passive'], out=[];
  for(const bt of BAS){ const cnt={anticlinal:0,biseau:0,sel:0,faille:0,récifal:0,null:0}, hi={anticlinal:[0,0],biseau:[0,0],sel:[0,0],faille:[0,0],récifal:[0,0],null:[0,0]}; let tot=0;
   for(let s=0;s<6;s++){ const seed=String(7000+s*13+BAS.indexOf(bt)); document.getElementById('geoSeed').value=seed; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=seed; labOptLaunch(); await new Promise(r=>setTimeout(r,60)); setSpeed(0); G.budget=80e6; performStudy(null,'gravity');
    blocks.filter(b=>!b.isOffshore&&!b.inSalt&&b.trapFactor>=0.5).forEach(b=>{ const k=b.trapKind||'null'; cnt[k]++; tot++; hi[k][0]++; if((b.estimate?.structPos??-1)>0.2) hi[k][1]++; }); }
   out.push({bt, utiles:tot, parType:Object.fromEntries(Object.entries(cnt).map(([k,v])=>[k, v+' ('+(tot?Math.round(v/tot*100):0)+' %)'])), gravHaut:Object.fromEntries(Object.entries(hi).map(([k,v])=>[k, v[0]?Math.round(v[1]/v[0]*100)+' %':'-'])) }); }
  return out; });
 console.log(r.map(x=>JSON.stringify(x)).join('\n')); await br.close(); })();

} else {
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); const pg=await br.newPage(); await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
 await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(400);
 const r=await pg.evaluate(async()=>{ const BAS=['paris','permian','rift','aquitaine','passive'], out=[];
  const detect=(prof, bT)=>{ const pts=prof.filter(o=>o.b.estimate?.depth!==undefined); if(pts.length<5) return null; const tops=pts.map(o=>o.b.estimate.depth), mn=Math.min(...tops), mx=Math.max(...tops); const iT=pts.findIndex(o=>o.b.id===bT.id); if(iT<0) return null;
    const i=tops.indexOf(mn); let found=false, clos=0; if(i>0&&i<pts.length-1&&mx-mn>=80){ clos=Math.min(Math.max(...tops.slice(0,i)),Math.max(...tops.slice(i+1)))-mn; found = clos>=40 && Math.abs(i-iT)<=1; }
    const relief = (()=>{ const L=Math.max(...tops.slice(0,Math.max(1,iT))), R=Math.max(...tops.slice(iT+1)); return Math.min(L,R)-tops[iT]; })();
    return { found, clos, relief, sd:(pts[iT].b.estimate.depthErr||0)/Math.sqrt(3), trueRelief:null }; };
  for(const bt of BAS){ let n=0, rowOk=0, colOk=0, anyOk=0; const relSnr=[];
   for(let s=0;s<5;s++){ const seed=String(7000+s*13+BAS.indexOf(bt)); document.getElementById('geoSeed').value=seed; menuConfig.mode='expert'; menuConfig.basinType=bt; menuConfig.seed=seed; labOptLaunch(); await new Promise(r=>setTimeout(r,60)); setSpeed(0); G.budget=1e12;
    const N=Math.sqrt(blocks.length)|0, by=new Map(blocks.map(b=>[b.x+','+b.y,b])); const traps=blocks.filter(b=>!b.isOffshore&&!b.inSalt&&b.trapFactor>=0.5&&b.trapKind==='anticlinal'&&b.x>=2&&b.x<=N-3&&b.y>=2&&b.y<=N-3).slice(0,6);
    for(const T of traps){ performStudy(null,'gravity'); let ok=[]; for(const [a,z] of [[by.get('1,'+T.y),by.get((N-2)+','+T.y)],[by.get(T.x+',1'),by.get(T.x+','+(N-2))]]){ if(!a||!z){ ok.push(null); continue; } G.sectionA=a.id; G.sectionB=z.id; performStudy(null,'seismic2d'); const prof=getProfileBlocks(a.id,z.id).filter(o=>!o.b.isOffshore); const d=detect(prof,T); ok.push(d); if(d) relSnr.push(d.relief/Math.max(1,d.sd)); }
     n++; if(ok[0]&&ok[0].found) rowOk++; if(ok[1]&&ok[1].found) colOk++; if((ok[0]&&ok[0].found)||(ok[1]&&ok[1].found)) anyOk++; } }
   relSnr.sort((a,b)=>a-b); out.push({bt, pieges:n, detectesLigne:+(rowOk/n).toFixed(2), detectesColonne:+(colOk/n).toFixed(2), auMoinsUnProfil:+(anyOk/n).toFixed(2), reliefSurSdMediane:+relSnr[Math.floor(relSnr.length/2)].toFixed(1)}); }
  return out; });
 console.log(r.map(x=>JSON.stringify(x)).join('\n')); await br.close(); })();

}
