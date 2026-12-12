// Sondage carotté sans diagraphie : le panneau du bloc explique l'absence de log et propose l'étude ; après la diagraphie, la carte disparaît et le log s'affiche.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await (await br.newContext({viewport:{width:1280,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='12'; menuConfig.daily=null; menuConfig.mode='junior'; labOptLaunch(); await new Promise(r=>setTimeout(r,900));
    const b=blocks.find(x=>!x.inSalt && !x.well && !x.dryHole && x.topOfReservoir<2200); selectedBlock=b.id; G.budget=1e9; b.studyLevel=1;
    launchStrati(b.id); for(let i=0;i<30 && G.drilling.some(d=>d.blockId===b.id);i++) monthTick();
    const r={strati:!!b.strati}; if(!b.strati) return r;
    performStudy(b.id,'core'); renderGeoPanel(b);
    const host=document.body.innerHTML; r.noLog=!!document.getElementById('stratiNoLog'); r.btn=!!document.getElementById('stratiNoLogBtn');
    document.getElementById('stratiNoLogBtn')?.click(); renderGeoPanel(b);
    r.after=!document.getElementById('stratiNoLog'); r.logShown=!!document.querySelector('.wl-svg'); return r; });
  ok(R.strati,'le sondage est foré'); ok(R.noLog && R.btn,'sans diagraphie : la carte explicative et son bouton sont affichés');
  ok(R.after && R.logShown,'après la diagraphie : la carte disparaît et le log apparaît');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
