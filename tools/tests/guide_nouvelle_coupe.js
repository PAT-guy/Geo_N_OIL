const assert=require('node:assert/strict');
const fs=require('node:fs');
const {runInNewContext}=require('node:vm');
const html=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const env={G:{sectionsHistory:[{a:0,b:2}]},guideFirstPick:()=>null,
  blocks:Array.from({length:6},(_,id)=>({id,x:id,y:0,estimate:{structPos:100-id},
    studies:id<=2?[{type:'seismic2d'}]:[]}))};
const start=html.indexOf('function guideSuggestedSection(');
runInNewContext(html.slice(start,html.indexOf('function guideDo(',start)),env);
assert.equal(env.guideSuggestedSection().A.id,3);
assert.notEqual(env.guideSuggestedSection().B.id,3);
env.blocks.forEach(b=>b.studies=[{type:'seismic2d'}]);
assert.equal(env.guideSuggestedSection(),null);
env.blocks.forEach(b=>b.studies=b.id<=2?[{type:'seismic2d'}]:[]);
env.STUDIES={seismic2d:{cost:10,offMult:2}};
env.getProfileBlocks=(a,b)=>env.blocks.filter(x=>x.id>=Math.min(a,b) && x.id<=Math.max(a,b)).map(b=>({b}));
env.G.budget=9;
assert.equal(env.guideSuggestedSection(true),null,'écarter une coupe hors budget');
env.G.budget=10;
assert.equal(env.guideSuggestedSection(true).A.id,3,'le premier point sans sismique est accessible');
console.log('TOUT OK');
