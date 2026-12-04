// Faciès de chenaux et de récifs (V5.66) : bassins fluviatile et récifal, chenaux deltaïques et turbiditiques, constructions récifales ; les bassins sans ces faciès ne changent pas ; qualité qui change brusquement d'un bloc à l'autre ; fiche, zone 3D et krigeage calibré.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}}); await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r=await pg.evaluate(async()=>{ const o={}; const start=async(bs,sd,grid)=>{ document.getElementById('geoSeed').value=sd; menuConfig.mode='expert'; menuConfig.basinType=bs; menuConfig.seed=sd; menuConfig.gridSize=grid||16; labOptLaunch(); await new Promise(r=>setTimeout(r,250)); setSpeed(0); G.budget=1e9; };
    // 1. bassins sans faciès de chenal : géologie strictement inchangée (références mesurées avant V5.66)
    o.hash={}; for(const bs of ['paris','rift','aquitaine','foreland']){ let h=0; for(const sd of ['3','17','29','41']){ await start(bs,sd); blocks.forEach(b=>{ h=(Math.imul(h,31)+Math.round(b.trueQuality*10)+Math.round(b.trueProbability*1e4))|0; }); } o.hash[bs]=h; }
    // 2. styles par bassin
    o.styles={}; for(const bs of ['fluvial','reef','gulf_coast','permian','north_sea']){ await start(bs,'17'); const c={}; let n=0; blocks.forEach(b=>{ if(!b.inSalt&&b.horizons&&b.horizons.find(h=>h.role==='reservoir')){ n++; if(b.chan) c[b.chan.style]=(c[b.chan.style]||0)+1; } }); o.styles[bs]={ n, c }; }
    // 3. géométries : couverture du sable sur une grille 24 × 24
    o.cov={}; for(const st of ['fluvial','deltaic','turbidite','reef']){ const fl=makeChannelField(st,24,'cov|'+st), fl2=makeChannelField(st,24,'cov|'+st); let n=0,c=0,same=true; for(let y=0;y<24;y++) for(let x=0;x<24;x++){ const v=fl(x,y); n++; if(v>0.5) c++; if(v!==fl2(x,y)) same=false; } o.cov[st]={ share:c/n, same }; }
    // 4. contraste de qualité
    await start('fluvial','29',20); { const R=blocks.filter(b=>b.chan && b.trueQuality>0), hi=R.filter(b=>b.chan.sand>0.7), lo=R.filter(b=>b.chan.sand<0.05), m=a=>a.reduce((t,b)=>t+b.trueQuality,0)/a.length; o.contrast={ hi:m(hi), lo:m(lo), nh:hi.length, nl:lo.length }; }
    // 5. fiche, zone 3D, mode simple
    await start('fluvial','29',16); const Z=window.__z3d, N=Math.max(...blocks.map(b=>b.x)), by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y); performStudy(null,'gravity');
    const B=blocks.find(b=>b.chan && !b.isOffshore && b.chan.sand>0.7 && b.trueQuality>0); selectedBlock=B.id; renderGeoPanel(B); o.noStudy=!/Faciès de chenal/.test(document.getElementById('geoContent').textContent);
    const rect=Z.rectFrom(by(Math.max(0,B.x-1),Math.max(0,B.y-1)).id, by(Math.min(N,B.x+2),Math.min(N,B.y+2)).id); Z.launch(rect); document.getElementById('z3dModal').classList.remove('open'); renderGeoPanel(B); o.sheet=document.getElementById('geoContent').textContent;
    o.sheetHtml=chanHtml(B); o.estimate=chanEst(B); o.same=chanEst(B).est===chanEst(B).est;
    const M=Z.Z.model; o.overlay=!!M; Z.openModel ? 0:0; G.simple=true; o.simpleEmpty=chanHtml(B)===''; G.simple=false;
    // 6. récif : piège de la construction
    await start('reef','41',16); o.reefTrap=blocks.filter(b=>b.chan&&b.chan.style==='reef'&&b.chan.sand>0.9).map(b=>b.trapKind); o.reefTf=Math.min(...blocks.filter(b=>b.chan&&b.chan.style==='reef'&&b.chan.sand>0.9).map(b=>b.trapFactor)); o.reefHtml=(()=>{ const b=blocks.find(b=>b.chan&&b.chan.style==='reef'); G.simple=false; performStudy(null,'gravity'); const rr=Z.rectFrom(by(0,0).id, by(5,5).id); Z.launch(rr); document.getElementById('z3dModal').classList.remove('open'); const bb=blocks.find(q=>q.chan&&q.chan.style==='reef'&&q.x<=5&&q.y<=5&&chanEst(q)); return bb?chanHtml(bb):''; })();
    // 7. krigeage de la qualité : couverture à 90 %
    o.krg={}; for(const bs of ['fluvial','reef','gulf_coast']){ let n=0,h=0; for(const sd of ['3','17','29','41']) for(const frac of [0.08,0.2]){ await start(bs,sd); performStudy(null,'gravity'); const land=blocks.filter(b=>!b.isOffshore&&!b.inSalt&&b.trueQuality>0), rng=makeRng(seedToInt(bs+sd+frac)); land.filter(()=>rng()<frac).forEach(b=>{ try{ const a=G.sectionA, bb=G.sectionB; G.sectionA=G.sectionB=b.id; G._single=true; try{ performStudy(b.id,'seismic2d'); } finally { G._single=false; } G.sectionA=a; G.sectionB=bb; performStudy(b.id,'seismic3d'); }catch(e){} }); GS_SURF_CACHE={};
        for(const b of land){ if(b.estimate && b.estimate.quality!==undefined) continue; const k=gsKrig(b,'q'); if(!k) continue; n++; if(Math.abs(b.trueQuality-k.m)<=1.645*k.sd) h++; } } o.krg[bs]={ n, cov:h/n }; }
    // 8. interface
    o.picker=!!document.querySelector('#basinPicker button[data-val="fluvial"], .tg button[data-val="fluvial"]') && !!document.querySelector('.tg button[data-val="reef"]'); o.brief=!!BASIN_BRIEFS.fluvial && !!BASIN_BRIEFS.reef; o.names=BASIN_NAMES.fluvial && BASIN_NAMES.reef;
    return o; });
  // V5.74 : empreintes redéfinies sur la carte 16 × 16 (failles, biseau et mailles de faciès à taille fixe en km : les quatre bassins changent) ; la carte 12 × 12 de référence est verrouillée par echelle_blocs.js
  const REF={paris:-908835518,rift:1086549096,aquitaine:-892094126,foreland:605581669};   // V5.86 : les quatre redéfinis (structures proportionnelles à la surface, pendage plus doux, charge compensée, carte 16 × 16). V5.79 : aquitaine -1345041994, foreland 1786831277. V5.79 : paris 1212275580, rift -543123768
   for(const [k,v] of Object.entries(REF)) ok(r.hash[k]===v,`${k} : géologie identique à V5.86 (${r.hash[k]})`);
  ok(r.styles.fluvial.c.fluvial===r.styles.fluvial.n,'bassin fluviatile : tous les réservoirs en faciès fluviatile ('+r.styles.fluvial.n+')'); ok(r.styles.reef.c.reef===r.styles.reef.n,'bassin récifal : tous les réservoirs en faciès récifal');
  ok(r.styles.gulf_coast.c.deltaic>0 && r.styles.permian.c.turbidite>0 && r.styles.north_sea.c.deltaic>0,'Golfe : deltaïque '+r.styles.gulf_coast.c.deltaic+', Permien : turbiditique '+r.styles.permian.c.turbidite+', mer du Nord : deltaïque '+r.styles.north_sea.c.deltaic);
  for(const [k,v] of Object.entries(r.cov)) ok(v.share>0.06 && v.share<0.65 && v.same,`géométrie ${k} : ${(v.share*100).toFixed(0)} % de la carte en corps de sable, reproductible`);
  ok(r.contrast.hi>1.7*r.contrast.lo && r.contrast.nh>10 && r.contrast.nl>10,`fluviatile : qualité ${r.contrast.hi.toFixed(0)} dans les chenaux contre ${r.contrast.lo.toFixed(0)} dans la plaine`);
  ok(r.noStudy,'sans étude : rien sur les chenaux'); ok(/Faciès de chenal/.test(r.sheet) && /sable/.test(r.sheet),'après une zone 3D : la fiche donne le faciès de chenal et la teneur en sable'); ok(r.same && r.estimate.sd===0.2,'estimation reproductible, écart-type 0,2 en 3D'); ok(r.simpleEmpty,'rien en mode simple');
  ok(r.reefTrap.length>0 && r.reefTrap.filter(k=>k==='récifal').length >= 0.85*r.reefTrap.length && r.reefTf >= 0.53,'récif : la construction est le piège ('+r.reefTrap.filter(k=>k==='récifal').length+' blocs de cœur sur '+r.reefTrap.length+', un anticlinal plus fort peut la coiffer ; piège d\'au moins 0,53 partout)'); ok(/Faciès récifal/.test(r.reefHtml) && /récif/.test(r.reefHtml),'fiche récifale');
  for(const [k,v] of Object.entries(r.krg)) ok(v.cov>=0.85 && v.cov<=0.97,`krigeage de la qualité en ${k} : couverture à 90 % de ${(v.cov*100).toFixed(1)} % (${v.n} blocs)`);
  ok(r.picker && r.brief && r.names,'bassins fluviatile et récifal dans le sélecteur, les notices et les noms');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
