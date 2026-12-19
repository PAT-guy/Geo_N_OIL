const assert = require('node:assert/strict');
const fs = require('node:fs');
const { runInNewContext } = require('node:vm');

const html = fs.readFileSync(require.resolve('../../index.html'), 'utf8');
const env = {
  G: { budget: 650, drilling: [], price: 80 },
  blocks: [
    { id: 0, x: 0, y: 0, cost: 475, payback: 12, studies: [{ type: 'rockeval' }] },
    { id: 1, x: 1, y: 0, cost: 425, payback: 20, studies: [{ type: 'rockeval' }] },
  ],
  modeCfg: () => ({ budget: 1000 }),
  shaleEstimate: b => ({ok:true,q:b.payback,thick:30}),
  drillPlan: b => ({cost:b.cost,equip:'standard'}),
  projectWell: q => ({payback:q}),
  fracProdOf: q => q,
  SHALE_DECL: {},
  waterCfg: () => null,
  fluidCfg: () => null,
  TR: fr => fr,
  formatM: String,
};
const start = html.indexOf('function guideFrac(');
runInNewContext(html.slice(start, html.indexOf('function guideGeoHint(',start)), env);
assert.equal(env.guideFrac().act.call, "guideDo('frac',1)", 'retenir le meilleur délai de retour parmi les cibles finançables');
env.G.budget = 600;
assert.equal(env.guideFrac(), null, 'laisser le guide conventionnel reprendre quand aucune cible ne respecte la réserve');
env.G.budget = 675;
assert.equal(env.guideFrac().act.call, "guideDo('frac',0)", 'la réserve peut être exactement atteinte');
console.log('TOUT OK');
