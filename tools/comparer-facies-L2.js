// Usage : node tools/comparer-facies-L2.js référence/index.html candidat/index.html
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const cases={
  echelle:{basins:['paris','aquitaine','north_sea','fluvial','reef'],seeds:['1','2','3','4','5'],size:12,land:true},
  facies:{basins:['paris','rift','aquitaine','foreland'],seeds:['3','17','29','41'],size:16,land:false}
};
async function read(browser,file,config){
  const page=await browser.newPage();
  try{
    await page.goto(pathToFileURL(path.resolve(file)).href);
    return await page.evaluate(async({basins,seeds,size,land})=>{
      const result={};
      for(const basin of basins){
        const rows=[];
        for(const seed of seeds){
          document.getElementById('geoSeed').value=seed;
          Object.assign(menuConfig,{mode:'expert',basinType:basin,gridSize:size,seed});
          labOptLaunch();
          await new Promise(resolve=>setTimeout(resolve,200));
          setSpeed(0);
          for(const b of blocks){
            if(land && (b.inSalt || b.isOffshore)) continue;
            rows.push([Math.round(b.trueQuality*10),Math.round(b.trueProbability*1e4),b.topOfReservoir,
              b.horizons.map(h=>[h.id,h.role,h.top,h.thicknessLocal??h.thickness]),b.chan?.style??null]);
          }
        }
        result[basin]=rows;
      }
      return result;
    },config);
  }finally{await page.close();}
}
(async()=>{
  assert.equal(process.argv.length,4,'Deux index.html sont requis');
  const browser=await chromium.launch();
  try{
    const out={};
    const hash=(rows,includePg)=>rows.reduce((h,[q,p])=>(Math.imul(h,31)+q+(includePg?p:0))|0,0);
    for(const [name,config] of Object.entries(cases)){
      const a=await read(browser,process.argv[2],config), b=await read(browser,process.argv[3],config);
      out[name]={};
      for(const [basin,rows] of Object.entries(a)){
        const stable=rows=>rows.map(([q,,depth,layers,facies])=>[q,depth,layers,facies]);
        assert.deepEqual(stable(b[basin]),stable(rows),name+'/'+basin);
        out[name][basin]={historical:hash(rows,true),l2:hash(b[basin],true),stableQuality:hash(rows,false),blocks:rows.length};
      }
    }
    console.log(JSON.stringify(out,null,2));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
