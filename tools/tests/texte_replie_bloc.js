// V5.103 : le panneau de bloc replie ses lignes explicatives grises longues (les avertissements ambre restent visibles).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); }; const errs=[];
  const pg=await br.newPage({viewport:{width:700,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ const o={}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
    document.getElementById('geoSeed').value='7'; menuConfig.mode='expert'; menuConfig.basinType='paris'; menuConfig.gridSize=12; labOptLaunch(); await wait(600); setSpeed(0); TIP_OPEN.clear();
    // 1. test direct de la fonction
    const longTxt = 'Interpolation par krigeage des blocs voisins étudiés. La valeur est une moyenne pondérée par la distance, avec une incertitude qui croît loin des mesures. Elle ne remplace pas un levé sur le bloc.';
    const warn = 'Avertissement ambre assez long pour dépasser le seuil de cent dix caractères, mais il doit rester entièrement visible en clair. Fin.';
    const html = `<div style="font-size:12.5px;color:var(--muted);margin:2px 0;">${longTxt}</div><div style="font-size:12.5px;color:var(--amber);">${warn}</div><div style="font-size:12.5px;color:var(--muted);">Court.</div>`;
    const out = tipifyBlock(html); o.hasTip = out.includes('class="tip"'); o.warnKept = out.includes(warn); o.shortKept = out.includes('>Court.<'); o.noLoss = out.replace(/<[^>]+>/g,'').includes('Elle ne remplace pas un levé sur le bloc.');
    // 2. rendu réel : plus de ligne grise longue en clair
    selectedBlock=0; renderGeoPanel(blocks[0]); const el=document.getElementById('geoContent')||document.querySelector('#geoPanel')||document.body;
    o.longMuted = [...document.querySelectorAll('[style*="var(--muted)"]')].filter(d=>d.children.length===0 && d.textContent.length>110 && !d.closest('.tip-l') && d.closest('#geoContent, #geoPanel')).length;
    return o; });
  console.log(JSON.stringify(R));
  ok(R.hasTip,'une ligne grise longue devient un texte replié');
  ok(R.warnKept,'l\'avertissement ambre reste en clair');
  ok(R.shortKept,'une ligne courte reste telle quelle');
  ok(R.noLoss,'rien n\'est perdu : le détail complet est dans le texte replié');
  ok(R.longMuted===0,'plus de ligne grise longue en clair dans le panneau');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
