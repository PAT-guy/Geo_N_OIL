// Usage : node tools/mesurer-incertitude-3d.js [index.html]
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    await page.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
    for(const offset of [90001,830009]){
      const counts=await page.evaluate(offset=>{
        const scales=[1,.9,.8,.7,.6,.5];
        const rows=[];
        const origins=['paris','rift','aquitaine','passive','north_sea'];
        for(let i=0;i<60;i++){
          generateGeology([8,12,20][i%3],origins[i%origins.length],false,offset+1543*i);
          G.richness=mapRichness();
          for(const b of blocks){
            if(b.inSalt) continue;
            const x=STUDIES.seismic3d.do(b,makeRng(offset+i*1000+b.id));
            rows.push({err:Math.abs(x.probEst-b.trueProbability),forecast:x.probEst,radius:x.probErr});
          }
        }
        const groups=[['ensemble',rows],['prospects',rows.filter(r=>r.forecast>=.2)]];
        return Object.fromEntries(groups.map(([key,data])=>[key,{n:data.length,coverage:scales.map(scale=>({
          scale,p:data.filter(row=>row.err<=scale*row.radius).length/data.length
        }))}]));
      },offset);
      console.log(JSON.stringify({offset,counts}));
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
