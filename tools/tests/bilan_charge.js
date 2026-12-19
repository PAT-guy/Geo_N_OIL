const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require.resolve('../../index.html'),'utf8');
const context={clamp:(v,a,b)=>Math.max(a,Math.min(v,b))};
require('node:vm').runInNewContext(html.slice(html.indexOf('function thermalYield'),html.indexOf('function computeSystems')),context);
for(const t of [60,105,135,150,240]){
  for(const phase of ['oil','gas','total'])
    assert.ok(Math.abs(context.thermalYield(t-1e-6)[phase]-context.thermalYield(t+1e-6)[phase])<1e-5);
}
for(const n of [0,1,2,3]) for(const G of [0,1,1000]){
  const cap=Array(n).fill(1), pulls=new Map(cap.map((_,i)=>[i,1]));
  const {balance:b,fill}=context.allocateCharge([{k:{},pulls,G,gasShare:0.3}],cap,new Map(cap.map((_,i)=>[i,0.75])));
  assert.ok(Math.abs(b.available-b.accumulated-b.losses-b.remainder)<1e-9);
  for(const phase of [b.oil,b.gas]){
    assert.ok(Math.abs(phase.available-phase.accumulated-phase.losses-phase.remainder)<1e-9);
  }
  assert.ok(Math.abs(b.gas.accumulated-0.3*b.accumulated)<1e-9);
  assert.ok(fill.every(v=>v>=0 && v<=1));
  assert.ok(Math.abs(b.accumulated-Math.min(n,G*0.12))<1e-9);
}
const shared=context.allocateCharge([
  {k:{id:5},G:100,pulls:new Map([[0,1]]),gasShare:0},
  {k:{id:7},G:50,pulls:new Map([[0,1]]),gasShare:1}
],[1],new Map([[0,1]]));
for(const k of shared.kitchens){
  assert.ok(Math.abs(k.available-k.accumulated-k.losses-k.remainder)<1e-9);
}
assert.ok(Math.abs(shared.kitchens[0].accumulated-2/3)<1e-9);
assert.ok(Math.abs(shared.kitchens[1].accumulated-1/3)<1e-9);
const modelStart=html.indexOf('function computeSystems(');
Object.assign(context,{FRN:x=>x,systemProb:()=>0.5,seedToInt:()=>1,makeRng:()=>()=>0});
require('node:vm').runInNewContext(html.slice(modelStart,html.indexOf('function generateGeology(',modelStart)),context);
const h={role:'reservoir',top:1000,thickness:50,porosity:20};
const field=()=>0.8;
const block={x:0,y:0,exhumation:1,gradient:30,trapFactor:0.8,sysFields:{src:field,res:field,seal:field}};
const sourceAt=t=>({role:'source',top:(t-14)*1000/30,thickness:30});
const cold=context.computeSystems([h,sourceAt(55)],-1,block)[0];
assert.equal(cold.prob,0);
assert.equal(cold.hc,false);
const mixed=context.computeSystems([h,sourceAt(142)],-1,block)[0];
assert.ok(mixed.oilPotential>0 && mixed.gasPotential>0);
assert.ok(Math.abs(mixed.src-mixed.oilPotential-mixed.gasPotential)<0.00051);
const compactStart=html.indexOf('function packBlocks(');
const compactEnd=html.indexOf('const AUTO_KEY',compactStart);
context.blocks=[{systems:[mixed],horizons:[{id:'reservoir',name:'Réservoir',thickness:50}]}];
require('node:vm').runInNewContext(html.slice(compactStart,compactEnd),context);
const packed=context.packBlocks();
const restored=context.unpackBlocks({blocks:JSON.parse(JSON.stringify(packed.blocks)),hzRefs:packed.refs})[0].systems[0];
assert.equal(restored.srcRi,mixed.srcRi);
assert.equal(restored.srcDir,mixed.srcDir);
assert.equal(restored.oilPotential,mixed.oilPotential);
assert.equal(restored.gasPotential,mixed.gasPotential);
packed.blocks[0].systems.v[0].length=16;
const old=context.unpackBlocks({blocks:packed.blocks,hzRefs:packed.refs})[0].systems[0];
assert.equal(old.oilPotential,undefined);
assert.equal(old.srcRi,undefined);
console.log('TOUT OK');
