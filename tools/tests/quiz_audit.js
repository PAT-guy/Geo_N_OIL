// Audit des quiz (V5.182) : sur 10 manches par banque, chaque question générée ou fixe a un énoncé, au moins deux choix distincts, un index correct valide, une explication, et aucun texte « NaN », « undefined », « Infinity » ou « [object » ; sur les questions générées à choix textuels, la bonne réponse n'est pas la plus longue plus de 40 % du temps (biais d'indice). Le même biais sur les questions FIXES est affiché sans bloquer : il est connu et mesuré (voir tools/README.md).
const { chromium } = require('playwright'); const path = require('path');
(async()=>{ let ko=0; const ok=(c,m)=>{ if(!c){ko++; console.log('ECHEC',m);} else console.log('ok',m); };
  const br=await chromium.launch(); const pg=await br.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{try{localStorage.setItem('geoexplorer_tutorialSeen','1');localStorage.setItem('geoexplorer_played','1')}catch(e){}});
  await pg.goto('file://'+path.resolve(__dirname,'../../index.html')); await pg.waitForTimeout(500);
  const r = await pg.evaluate(()=>{ const B=window.__qz.QUIZ_BANKS, s=t=>String(t==null?'':t).replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim(), BAD=/NaN|undefined|Infinity|\[object/;
    const issues=[]; let genText=0, genLongest=0, fixN=0, fixLongest=0, banks=0, total=0;
    const check=(q,tag)=>{ total++; const t=s(q.q||q.ask); if(!t) issues.push(tag+' énoncé vide'); const ch=q.choices; if(!Array.isArray(ch)||ch.length<2){ issues.push(tag+' moins de 2 choix : '+t.slice(0,50)); return null; }
      const tx=ch.map(s); if(new Set(tx).size!==tx.length) issues.push(tag+' choix en double : '+t.slice(0,50)); if(!Number.isInteger(q.correct)||q.correct<0||q.correct>=ch.length) issues.push(tag+' index correct invalide : '+t.slice(0,50));
      if(tx.some(x=>!x)) issues.push(tag+' choix vide : '+t.slice(0,50)); if(!s(q.explain)) issues.push(tag+' explication vide : '+t.slice(0,50)); if(BAD.test([t,...tx,s(q.explain)].join(' '))) issues.push(tag+' texte suspect : '+t.slice(0,50)); return tx; };
    for(const [k,b] of Object.entries(B)){ banks++; (b.questions||[]).forEach(q=>{ const tx=check(q,k+' fixe'); if(tx){ fixN++; const L=tx.map(x=>x.length), om=Math.max(...L.filter((_,i)=>i!==q.correct)); if(L[q.correct]>om) fixLongest++; } });
      if(b.gen) for(let n=0;n<10;n++){ let list=[]; try{ list=b.gen()||[]; }catch(e){ issues.push(k+' gen a levé : '+e.message); continue; } list.forEach(q=>{ const tx=check(q,k+' généré'); if(tx && !tx.every(x=>/\d/.test(x)&&/^[−\-]?[\d\s.,]+/.test(x))){ genText++; const L=tx.map(x=>x.length), om=Math.max(...L.filter((_,i)=>i!==q.correct)); if(L[q.correct]>om) genLongest++; } }); } }
    return { issues:issues.slice(0,10), nIssues:issues.length, genText, genLongest, fixN, fixLongest, banks, total }; });
  ok(r.banks>=10 && r.total>500,'banques et questions auditées ('+r.banks+' banques, '+r.total+' questions)');
  ok(r.nIssues===0,'aucune question malformée : '+(r.nIssues? r.issues.join(' ; ') : 'ok'));
  ok(r.genText>300 && r.genLongest/r.genText<=0.40,'questions générées à choix textuels : la plus longue est la bonne dans '+Math.round(100*r.genLongest/Math.max(1,r.genText))+' % des cas (seuil 40 %)');
  console.log('INFO questions fixes : la plus longue réponse est la bonne dans '+r.fixLongest+' cas sur '+r.fixN+' ('+Math.round(100*r.fixLongest/r.fixN)+' %), hasard attendu environ 25 à 33 %');
  ok(errs.length===0,'aucune erreur JS '+errs.join('|'));
  await br.close(); console.log(ko?'ECHECS: '+ko:'TOUT OK'); process.exit(ko?1:0); })();
