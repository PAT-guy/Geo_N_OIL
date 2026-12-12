// Pastilles d'études sur la carte : le sondage stratigraphique a son symbole et passe avant la gravimétrie.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await (await br.newContext({viewport:{width:1280,height:900}})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const R=await pg.evaluate(async()=>{ document.getElementById('geoSeed').value='12'; menuConfig.daily=null; menuConfig.mode='expert'; labOptLaunch(); await new Promise(r=>setTimeout(r,900));
    G.simple=false; G.budget=1e9; try{ performStudy(null,'gravity'); }catch(e){}
    const b=blocks.find(x=>!x.inSalt && !x.well && !x.dryHole && x.topOfReservoir<2200); b.studyLevel=1; launchStrati(b.id); for(let i=0;i<30 && G.drilling.some(d=>d.blockId===b.id);i++) monthTick();
    performStudy(b.id,'core'); stratiLog(b.id); renderBlock(b);
    const pips=[...b.el.querySelectorAll('.slot-tl i')].map(i=>i.className); const other=blocks.find(x=>x.id!==b.id && x.studies.some(q=>q.type==='gravity'));
    if(other) renderBlock(other);
    return { strati:!!b.strati, pips, firstIsStrati:pips[0]==='t-strati', gravLast:pips.indexOf('t-gravity')===-1 || pips.indexOf('t-gravity')===pips.length-1, otherPips: other ? [...other.el.querySelectorAll('.slot-tl i')].map(i=>i.className) : null, legend: SOND_TYPES.some(x=>x[0]==='strati') }; });
  ok(R.strati && R.firstIsStrati, 'le sondage est la première pastille : '+R.pips.join(','));
  ok(R.gravLast, 'la gravimétrie ne passe jamais avant les autres études');
  ok(R.legend, 'le sondage figure dans la légende « Sondés »');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko? 'ECHECS: '+ko : 'TOUT OK'); process.exit(ko?1:0); })();
