// Usage : node tools/comparer-geometrie-L2.js reference/index.html candidat/index.html
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createHash}=require('node:crypto');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
async function snapshot(browser,file){
  const page=await browser.newPage();
  try{
    await page.goto(pathToFileURL(resolve(file)).href);
    return await page.evaluate(async()=>{
      const worlds={};
      for(const basin of ['paris','aquitaine','north_sea','permian','gulf_coast','rift','foreland','random','fluvial','reef','passive']){
        for(const seed of ['41','42','43']){
          document.getElementById('geoSeed').value=seed;
          Object.assign(menuConfig,{mode:'expert',basinType:basin,gridSize:14,offshore:true,seed});
          labOptLaunch();
          await new Promise(resolve=>setTimeout(resolve,100));
          setSpeed(0);
          worlds[basin+'/'+seed]=blocks.map(b=>({
            id:b.id, position:[b.x,b.y], mer:b.isOffshore, profondeur:b.topOfReservoir,
            couches:b.horizons.map(h=>[h.id,h.role,h.top,h.thicknessLocal??h.thickness,h.porosity,h.permeability]),
            qualite:b.trueQuality, piege:b.trapFactor, reservoir:b.resFactor,
            couverture:b.sealFactor, charge:b.srcFactor, probabilite:b.trueProbability
          }));
        }
      }
      return worlds;
    });
  }finally{await page.close();}
}
const stable=rows=>createHash('sha256').update(JSON.stringify(rows.map(({charge,probabilite,...row})=>row))).digest('hex');
function composite(worlds){
  const hashes={};
  for(const [world,rows] of Object.entries(worlds)){
    const name=world.split('/')[0];
    let h=hashes[name]??2166136261;
    for(const b of rows){
      for(const v of [b.probabilite*1e4,b.qualite*10,b.piege*1e3,b.profondeur,b.charge*1e3,b.reservoir*1e3,b.couverture*1e3]){
        h=Math.imul(h^(Math.round(v)|0),16777619)>>>0;
      }
    }
    hashes[name]=h;
  }
  return hashes;
}
module.exports={snapshot,stable,composite};
if(require.main===module) (async()=>{
  assert.equal(process.argv.length,4,'Deux index.html sont requis');
  const browser=await chromium.launch();
  try{
    const reference=await snapshot(browser,process.argv[2]);
    const candidate=await snapshot(browser,process.argv[3]);
    const changes={};
    const signatures={};
    for(const [world,rows] of Object.entries(reference)){
      assert.equal(candidate[world].length,rows.length);
      const counts={};
      rows.forEach((b,i)=>{
        for(const key of Object.keys(b)){
          if(JSON.stringify(b[key])!==JSON.stringify(candidate[world][i][key])) counts[key]=(counts[key]??0)+1;
        }
      });
      changes[world]={blocks:rows.length,counts};
      signatures[world]={reference:stable(rows),candidate:stable(candidate[world])};
    }
    console.log(JSON.stringify({changes,signatures,composite:{reference:composite(reference),candidate:composite(candidate)}},null,2));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
