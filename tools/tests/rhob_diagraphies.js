// RHOB dans les diagraphies (V5.78) : nom RHOB partout (plus de ρb), trois affichages de la piste densité-neutron (RHOB + neutron, RHOB seul, + porosité densité PHID avec matrice au choix), curseur de lecture de toutes les courbes, mini-jeu des diagraphies inchangé, anglais.
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const errs=[];
  const run=async(lang)=>{ const pg=await br.newPage({viewport:{width:1300,height:900}}); pg.on('pageerror',e=>errs.push(e.message));
    await pg.addInitScript((l)=>{try{localStorage.setItem('geoexplorer_lang',l);localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}},lang);
    await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500); return pg; };
  const setup = async()=>{ document.getElementById('geoSeed').value='1001'; menuConfig.mode='junior'; menuConfig.basinType='paris'; menuConfig.seed='1001'; labOptLaunch(); await new Promise(r=>setTimeout(r,900)); setSpeed(0); G.budget=60e6; LABOPT.pick=false; G.labOpt.pick=false; performStudy(null,'gravity');
    const c=blocks.filter(b=>!b.inSalt&&!b.isOffshore).sort((a,z)=>z.trueProbability-a.trueProbability); let well=null; for(const b of c.slice(0,12)){ drillBlock(b.id,'vertical','renforce'); for(let i=0;i<40&&G.drilling.length;i++) monthTick(); drillRevealQueue.length=0; drillRevealPlaying=false; document.getElementById('drillRevealModal')?.classList.remove('open'); document.getElementById('alertModal')?.classList.remove('open'); if(b.well){ well=b; break; } }
    selectedBlock=well.id; renderGeoPanel(well); return well.id; };
  const pg=await run('fr');
  const r=await pg.evaluate(async(setupSrc)=>{ const id=await (new Function('return '+setupSrc))()(); const b=blocks[id], o={};
    const has=(h,re)=>re.test(h);
    // 1. défaut : RHOB + neutron, croisement, bouton et curseur
    let h=wellLogHtml(b,{ui:true}); o.def={ title:has(h,/RHOB \/ NPHI/), rhoCurve:has(h,/stroke="#c0392b" stroke-width="0.9" points/), nphi:has(h,/stroke-dasharray="2.5,1.5"/), phid:has(h,/#d35400/), buttons:(h.match(/wlRhoMode\(/g)||[]).length, read:has(h,/class="wl-read"/), hit:has(h,/class="wl-hit"/), legend:has(h,/RHOB \(densité\)/) };
    // 2. RHOB seul
    WL_RHO='rho'; h=wellLogHtml(b,{ui:true}); o.rho={ title:has(h,/>RHOB</), nphi:has(h,/stroke-dasharray="2.5,1.5"/), cross:has(h,/#f2c200/), thick:has(h,/stroke-width="1.4"/) };
    // 3. porosité densité : courbe PHID, matrice au choix
    WL_RHO='phi'; WL_MAT='sandstone'; const hS=wellLogHtml(b,{ui:true}); WL_MAT='limestone'; const hL=wellLogHtml(b,{ui:true}); const g=wlGrid(b,wlZoom);
    const ph=(html)=>{ const m=html.match(/stroke="#d35400"[^>]*points="([^"]+)"/); return m?m[1]:null; }; o.phi={ nphi:has(hS,/stroke-dasharray="2.5,1.5"/), curve:!!ph(hS), differ: ph(hS)!==ph(hL), matBtns:(hS.match(/wlRhoMat\(/g)||[]).length, explain:has(hS,/PHID = \(matrice − RHOB\)/) };
    // la valeur de PHID au premier point tracé : (2,65 − RHOB) / 1,65
    { const m = ph(hS).split(' ')[0].split(','); const lin=(v,a,c)=>38+10+4+2*(78+4)+Math.min(1,Math.max(0,(v-a)/(c-a)))*78; const i0=0; const exp=lin(Math.min(0.45,Math.max(-0.15,(2.65-g.rho[i0])/(2.65-1))),0.45,-0.15); o.phi.x=Math.abs(parseFloat(m[0])-exp)<0.06; }
    WL_MAT='sandstone';
    // 4. curseur : lecture à la profondeur visée
    WL_RHO='cross'; renderGeoPanel(b); const svg=document.querySelector('#geoContent .wl-svg'), hit=svg.querySelector('.wl-hit'), r0=svg.getBoundingClientRect(); const vb=svg.viewBox.baseVal;
    const frac=0.4, yv=40+0.4*560, cy=r0.top+yv/vb.height*r0.height; wlCursor({ pointerType:'mouse', type:'pointermove', clientY:cy, currentTarget:hit });
    const line=svg.parentElement.querySelector('.wl-cur'), box=svg.parentElement.querySelector('.wl-read');
    const zExp=g.z0+((yv-40)/560)*(g.z1-g.z0), iExp=Math.round((zExp-g.z[0])/(g.z[1]-g.z[0]));
    o.cur={ shown:line.style.display!=='none', text:box.innerText, rhoTxt:g.rho[iExp].toFixed(2).replace('.',','), y:parseFloat(line.getAttribute('y1')), yExp:40+(g.z[iExp]-g.z0)/(g.z1-g.z0)*560 };
    wlCursor({ pointerType:'touch', type:'pointermove', clientY:r0.top+10, currentTarget:hit }); o.cur.touchMoveIgnored = parseFloat(line.getAttribute('y1'))===o.cur.y;
    wlCursor({ pointerType:'touch', type:'pointerdown', clientY:r0.top+r0.height*0.8, currentTarget:hit }); o.cur.touchTap = parseFloat(line.getAttribute('y1'))>o.cur.y;
    // 5. boutons : bascule des modes dans la fiche
    wlRhoMode('rho'); o.sw={ rho: !/stroke-dasharray="2.5,1.5"/.test(document.querySelector('#geoContent .wl-svg').outerHTML) }; wlRhoMode('cross'); o.sw.back=/stroke-dasharray="2.5,1.5"/.test(document.querySelector('#geoContent .wl-svg').outerHTML);
    // 6. mini-jeu : l'image par défaut garde le croisement, sans curseur ni PHID, même si la fiche est en mode RHOB seul
    WL_RHO='rho'; const hq=wellLogHtml(b); o.quiz={ nphi:has(hq,/stroke-dasharray="2.5,1.5"/), noCur:!has(hq,/wl-cur|wl-hit|wl-read/), noPhid:!has(hq,/#d35400/), title:has(hq,/RHOB \/ NPHI/) }; WL_RHO='cross';
    // 7. plus de ρb dans le texte visible (fiche, glossaire)
    o.noRho = !/ρb/.test(document.getElementById('geoContent').innerText) && !/ρb/.test(JSON.stringify(GLOSSARY_ENTRIES.map(e=>e.term+e.def)));
    o.gloss = GLOSSARY_ENTRIES.some(e=>/RHOB \(densité apparente\)/.test(e.term));
    return o; }, '('+setup.toString()+')');
  console.log(JSON.stringify(r).slice(0,900)); console.log('noRho', r.noRho, 'gloss', r.gloss);
  ok(r.def.title && r.def.nphi && r.def.rhoCurve && !r.def.phid && r.def.buttons===3 && r.def.read && r.def.hit && r.def.legend, 'affichage par défaut : RHOB / NPHI, trois boutons, panneau de lecture, zone du curseur, légende RHOB');
  ok(r.rho.title && !r.rho.nphi && !r.rho.cross && r.rho.thick, 'RHOB seul : titre RHOB, ni neutron ni croisement, courbe épaissie');
  ok(r.phi.nphi && r.phi.curve && r.phi.differ && r.phi.matBtns===3 && r.phi.explain, 'PHID : courbe tracée avec le neutron, la matrice change la courbe, trois matrices, explication');
  ok(r.phi.x, 'PHID : premier point = (2,65 − RHOB) / 1,65 sur l\'échelle du neutron');
  ok(r.cur.shown && Math.abs(r.cur.y-r.cur.yExp)<0.2 && r.cur.text.indexOf('RHOB '+r.cur.rhoTxt+' g/cc')>=0 && /NPHI/.test(r.cur.text) && /PHID/.test(r.cur.text) && /DT/.test(r.cur.text), 'curseur : ligne à la bonne profondeur, lecture RHOB '+r.cur.rhoTxt+' g/cc avec NPHI, PHID et DT');
  ok(r.cur.touchMoveIgnored && r.cur.touchTap, 'tactile : un glissement ne déplace pas le curseur (la page défile), un appui oui');
  ok(r.sw.rho && r.sw.back, 'les boutons basculent l\'affichage dans la fiche');
  ok(r.quiz.nphi && r.quiz.noCur && r.quiz.noPhid && r.quiz.title, 'mini-jeu : image par défaut inchangée (croisement, sans curseur ni PHID) même si la fiche est en RHOB seul');
  ok(r.noRho && r.gloss, 'plus de « ρb » dans le texte visible, entrée RHOB au glossaire');
  // anglais
  const pe=await run('en');
  const t=await pe.evaluate(async(setupSrc)=>{ await (new Function('return '+setupSrc))()(); const b=blocks[selectedBlock]; WL_RHO='phi'; renderGeoPanel(b); const svg=document.querySelector('#geoContent .wl-svg'); wlCursor({ pointerType:'mouse', type:'pointermove', clientY:svg.getBoundingClientRect().top+200, currentTarget:svg.querySelector('.wl-hit') }); return document.getElementById('geoContent').innerText; }, '('+setup.toString()+')');
  ok(/RHOB only/.test(t) && /density porosity/.test(t) && /Matrix:/.test(t) && !/(seul|porosité densité|Matrice|Survolez|matrice)/.test(t), 'anglais : boutons, explication et lecture sans reste de français');
  ok(errs.length===0, 'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
