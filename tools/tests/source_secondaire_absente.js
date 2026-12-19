const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require.resolve('../../index.html'),'utf8');
const env={FRN:s=>s,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),systemProb:()=>0.5,
  seedToInt:()=>1,makeRng:()=>()=>0};
const i=html.indexOf('function thermalYield(');
assert.ok(i>=0);
require('node:vm').runInNewContext(html.slice(i,html.indexOf('function generateGeology(',i)),env);
const field=()=>0.9;
const context={x:0,y:0,sysFields:{src:field,res:field,seal:field},
  exhumation:1,gradient:30,trapFactor:0.9};
const reservoir={role:'reservoir',top:2000,thickness:50,porosity:20};
const source={role:'source',top:3000,thickness:40};
const seal={role:'seal',top:2500,thickness:6};
const evaluate=(...layers)=>env.computeSystems(layers,-1,context).find(x=>x.ri===layers.indexOf(reservoir));
for(const layers of [[reservoir],[reservoir,seal,source],[source,seal,reservoir]]){
  const q=evaluate(...layers);
  assert.deepEqual([q.src,q.prob,q.hc],[0,0,false]);
}
assert.ok(evaluate(reservoir,source).hc);
assert.ok(evaluate(source,reservoir).hc);
assert.ok(evaluate(reservoir,{...seal,thickness:5},source).hc);
console.log('TOUT OK');
