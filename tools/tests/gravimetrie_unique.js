// V5.199 : la gravimétrie régionale ne se paie qu'une fois, et le bouton disparaît du panneau même sans bloc sélectionné. On vérifie aussi que les études par bloc ne se repaient pas.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br=await chromium.launch(); let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const pg=await br.newPage({viewport:{width:1300,height:850}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  for(const mode of ['decouverte','junior']){
    const r=await pg.evaluate(async(mode)=>{ document.getElementById('geoSeed').value='103'; menuConfig.mode=mode; menuConfig.seed='103'; menuConfig.basinType='paris'; menuConfig.gridSize=8; menuConfig.offshore=false; menuConfig.financeMode=false; labOptLaunch(); await new Promise(r=>setTimeout(r,800)); setSpeed(0);
      const o={}; switchTab('studies'); selectedBlock=null; renderStudiesPanel(null);
      const gbtn=()=>[...document.querySelectorAll('.study-btn')].filter(e=>/'gravity'/.test(e.getAttribute('onclick')||'')&&e.offsetWidth>0);
      o.btnAvant=gbtn().length; const b0=G.budget; gbtn()[0].click(); o.btnApres=gbtn().length; const b1=G.budget; performStudy(null,'gravity'); performStudy(null,'gravity'); o.paye1=b0-b1; o.repaye=b1-G.budget;
      const b=blocks.find(x=>!x.inSalt&&!x.well); selectedBlock=b.id; const c0=G.budget; performStudy(b.id,'seismic3d'); const c1=G.budget; performStudy(b.id,'seismic3d'); o.s3dRepaye=c1-G.budget; o.s3dPaye=c0-c1;
      return o; },mode);
    ok(r.btnAvant===1, `${mode} : le bouton de gravimétrie est proposé au départ`);
    ok(r.btnApres===0, `${mode} : le bouton disparaît après le levé, même sans bloc sélectionné`);
    ok(r.paye1>0 && r.repaye===0, `${mode} : relancer la gravimétrie ne coûte rien (payé ${r.paye1}, repayé ${r.repaye})`);
    console.log(mode, 'sismique 3D payée', r.s3dPaye, 'repayée', r.s3dRepaye);
  }
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
