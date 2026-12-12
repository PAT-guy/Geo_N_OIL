// V5.186 : surfaces krigées par horizon. Un horizon n'est proposé qu'à partir de 6 mesures ; sélecteur dans la couche Profondeur ; légende au nom de la couche.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:1100,height:900}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(async()=>{ const o={};
    menuConfig.mode='expert'; menuConfig.gridSize=14; document.getElementById('geoSeed').value='5'; menuConfig.seed='5'; labOptLaunch(); await new Promise(r=>setTimeout(r,500)); setSpeed(0);
    o.avant = gsHCounts().map(c=>c.n).reduce((a,b)=>a+b,0);
    const cand = blocks.filter(b=>!b.inSalt); const logd = cand.filter((b,i)=>i%9===0).slice(0,9);
    logd.forEach((b,i)=>{ const td = i<3 ? 99999 : b.horizons[1].top+10; b.td=td; b.studies.push({type:'welllog',cost:0,result:{horizonsPartial:b.horizons.filter(h=>h.top<td).map(h=>({...h,topEst:h.top,porosityEst:h.porosity,hcShow:false}))},month:0}); updateBlockEstimate(b); });
    const cn = gsHCounts(); o.counts = cn.map(c=>c.n); o.nh = STRAT.length;
    krgSetMode('z'); o.selDisp = getComputedStyle(document.getElementById('krgHor')).display;
    const opts=[...document.querySelectorAll('#krgHor option')]; o.nopt = opts.length; o.enabled = opts.filter(x=>!x.disabled).length; o.disabledTxt = (opts.find(x=>x.disabled)||{}).textContent||'';
    const ih = cn.findIndex(c=>c.n>=6); o.ih = ih;
    if(ih>=0){ const sel=document.getElementById('krgHor'); sel.value='h'+ih; sel.dispatchEvent(new Event('change')); o.kind=GS_KRG; const S=gsSurface('h'+ih); o.S = !!S && S.n; o.finite = S && Array.from(S.m).every(Number.isFinite) && Array.from(S.sd).every(v=>Number.isFinite(v)&&v>0);
      // la surface reproduit les mesures aux blocs mesurés
      const D=GS_SURF['h'+ih].data().d; o.err = Math.max(...D.map(p=>Math.abs(S.m[p.id]-p.v))); o.legend = document.getElementById('krgScale').textContent.slice(0,60); o.cells = document.querySelectorAll('.block .krg').length; }
    krgSetMode(''); o.off = getComputedStyle(document.getElementById('krgHor')).display;
    return o; });
  console.log(JSON.stringify(r));
  ok(r.avant===0,'sans mesure : aucun point par horizon');
  ok(r.counts[0]===9 || r.counts[0]>=7,'les horizons traversés ont des points ('+r.counts.join(',')+')');
  ok(Math.min(...r.counts)<6 || r.nh<=1,'les horizons profonds restent sous le seuil de 6 mesures');
  ok(r.selDisp!=='none' && r.nopt===r.nh+1 && r.enabled>=2 && r.enabled<r.nopt && /\d+\/6/.test(r.disabledTxt) ,'sélecteur : une ligne par horizon, désactivée sous 6 mesures ('+r.enabled+'/'+r.nopt+' ; '+r.disabledTxt+')');
  ok(r.ih>=0 && r.kind==='h'+r.ih && r.S>=6 && r.finite,'surface krigée de l\'horizon '+r.ih+' valide');
  ok(r.err<=30,'la surface retombe sur les mesures aux blocs mesurés (écart max '+Math.round(r.err)+' m)');
  ok(/Toit de|Top of/.test(r.legend) && r.cells>50,'légende au nom de la couche, calque dessiné ('+r.legend+')');
  ok(r.off==='none','sélecteur masqué hors couche Profondeur');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|').slice(0,200));
  await br.close(); process.exit(ko?1:0); })();
