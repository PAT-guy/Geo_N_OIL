// Coupe (V5.52) : la fermeture mesurée sur le profil est tracée (zone ombrée sous le point de fuite) et le jeu propose la coupe perpendiculaire au sommet ; pas de zone là où le profil ne montre pas de sommet fermé.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1300,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={ tried:0 }; const BAS=['paris','permian','aquitaine','passive'];
    for(const bt of BAS) for(let s=0;s<8 && !o.found;s++){ const seed=String(7000+s*13); document.getElementById('geoSeed').value=seed; menuConfig.mode='junior'; menuConfig.basinType=bt; menuConfig.seed=seed; labOptLaunch(); await new Promise(r=>setTimeout(r,60)); setSpeed(0); G.budget=1e12; performStudy(null,'gravity');
      const N=Math.max(...blocks.map(b=>b.x))+1, by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y);
      for(const T of blocks.filter(b=>!b.isOffshore&&!b.inSalt&&b.trapFactor>=0.5&&b.trapKind==='anticlinal'&&b.x>=3&&b.x<=N-4&&b.y>=3&&b.y<=N-4).slice(0,6)){ o.tried++;
        const a=by(1,T.y), z=by(N-2,T.y); G.sectionA=a.id; G.sectionB=z.id; performStudy(null,'seismic2d'); renderSection();
        const svg=document.getElementById('sectionSvg'), zone=svg.querySelector('.sec-closure'), btn=[...document.querySelectorAll('#sectionInterpret button')].find(b=>/perpendiculaire|perpendicular/.test(b.textContent));
        if(zone && btn){ o.found=true; o.title=zone.querySelector('title').textContent; o.txt=document.getElementById('sectionInterpret').textContent.replace(/\s+/g,' ');
          menuConfig.mode='expert'; renderSection(); o.expertNoZone = !document.getElementById('sectionSvg').querySelector('.sec-closure'); menuConfig.mode='expedition'; renderSection(); o.expeditionNoZone = !document.getElementById('sectionSvg').querySelector('.sec-closure'); menuConfig.mode='expert'; secClosSync(true); o.lblExpert = getComputedStyle(document.getElementById('secClosLbl')).display!=='none'; document.getElementById('secClosChk').click(); o.checkedZone = !!document.getElementById('sectionSvg').querySelector('.sec-closure'); document.getElementById('secClosChk').click(); o.uncheckedNoZone = !document.getElementById('sectionSvg').querySelector('.sec-closure'); menuConfig.mode='junior'; secClosSync(true); o.lblJunior = getComputedStyle(document.getElementById('secClosLbl')).display!=='none'; renderSection();   // V5.175 : case Montrer la fermeture ; V5.132 : pas de zone verte en Senior ni en Grande exploration
          const crest=LAST_CREST; o.crestId=crest.id; const cb=blocks[crest.id]; btn.click(); await new Promise(r=>setTimeout(r,200));
          const A=blocks[G.sectionA], B=blocks[G.sectionB]; o.perp = A.x===cb.x && B.x===cb.x && A.y!==B.y; o.span=[A.y,B.y]; break; } } }
    // pas de zone sans sommet fermé : un profil monoclinal
    if(o.found){ const by=(x,y)=>blocks.find(b=>b.x===x&&b.y===y); const bs=blocks.filter(b=>!b.isOffshore&&!b.inSalt); let mono=null; for(const y of [0,1,2,3,4,5,6,7,8,9,10,11]){ const a=by(1,y), z=by(8,y); if(!a||!z) continue; G.sectionA=a.id; G.sectionB=z.id; performStudy(null,'seismic2d'); renderSection(); if(!document.getElementById('sectionSvg').querySelector('.sec-closure')){ mono=true; o.noZone = !LAST_CREST; break; } } o.monoFound=mono; }
    return o; });
  ok(r.found,'un piège anticlinal est trouvé avec sa zone fermée et son bouton ('+r.tried+' essais)');
  ok(/Fermeture sur ce profil/.test(r.title||'') && /Non prouvée latéralement/.test(r.title||''),'info-bulle de la zone : '+(r.title||'').slice(0,100));
  ok(/Fermeture sur ce profil : \d+m/.test(r.txt||''),'le texte d\'interprétation donne la même fermeture');
  ok(r.expertNoZone && r.expeditionNoZone,'V5.132 : la zone verte n\'est pas dessinée en Senior ni en Grande exploration');
  ok(r.lblExpert && r.checkedZone && r.uncheckedNoZone && !r.lblJunior,'V5.175 : la case « Montrer la fermeture » n\'apparaît qu\'en Senior et Grande exploration et réaffiche la zone verte ('+JSON.stringify([r.lblExpert,r.checkedZone,r.uncheckedNoZone,r.lblJunior])+')');
  ok(r.perp,'le bouton trace la coupe perpendiculaire passant par le bloc du sommet ('+JSON.stringify(r.span)+')');
  ok(r.monoFound && r.noZone,'un profil sans sommet fermé n\'a ni zone ni bouton');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
