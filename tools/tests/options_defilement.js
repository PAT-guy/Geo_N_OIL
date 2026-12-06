// V5.114 : choisir un preset ou cocher une option ne renvoie plus en haut de la fenêtre « Options de la partie ».
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ const br = await chromium.launch(); let ko = 0; const ok = (c,m)=>{ if(!c){ ko++; console.log('ECHEC', m); } else console.log('ok', m); }; const errs = [];
  for(const [w,h] of [[390,640],[1100,700]]){
    const pg = await br.newPage({ viewport:{ width:w, height:h } }); pg.on('pageerror', e=>errs.push(e.message));
    await pg.addInitScript(()=>{ try{ localStorage.setItem('geoexplorer_tutorialSeen','1'); localStorage.setItem('geoexplorer_played','1'); }catch(e){} });
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
    const R = await pg.evaluate(async()=>{ const o = {}; const wait = ms=>new Promise(r=>setTimeout(r,ms)); menuConfig.mode = 'expert'; labOptOpen('start'); await wait(200);
      const box = ()=>document.querySelector('#labOptModal .lab-cal-box'); o.scrollable = box().scrollHeight > box().clientHeight + 20;
      box().scrollTop = 160; const before = box().scrollTop; const presets = [...document.querySelectorAll('#labOptModal .lab-chips button')]; o.nPresets = presets.length;
      presets[presets.length-1].click(); await wait(60); o.afterPreset = box().scrollTop; o.before = before;
      const cb = document.querySelector('#labOptModal input[type=checkbox]:not(:disabled)'); if(cb){ box().scrollTop = 220; cb.click(); await wait(60); o.afterCheck = box().scrollTop; } return o; });
    console.log(w, JSON.stringify(R));
    ok(R.scrollable && R.nPresets>=2, w+' : fenêtre défilante avec plusieurs presets');
    ok(R.before>0 && Math.abs(R.afterPreset - R.before) <= 2, w+' : le preset garde la position de défilement ('+R.before+' puis '+R.afterPreset+')');
    ok(R.afterCheck >= 200, w+' : cocher une option garde la position ('+R.afterCheck+')');
    await pg.close(); }
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|')); await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
