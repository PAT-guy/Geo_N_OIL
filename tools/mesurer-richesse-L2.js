const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async()=>{
  const browser = await chromium.launch();
  try{
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || 'index.html')).href);
    const result = await page.evaluate(()=>{
      const basins = ['random','rift','passive','foreland','paris','north_sea','aquitaine','gulf_coast','permian'];
      function means(count, offset, mixedSiting){
        const values = [];
        for(const basin of basins){
          for(let index=1;index<=count;index++){
            const size = index%5===0 ? 20 : 12;
            const offshore = !mixedSiting || index%2===0;
            generateGeology(size,basin,offshore,index*6151+offset);
            values.push(blocks.reduce((sum,b)=>sum+b.trueProbability,0)/blocks.length);
          }
        }
        return values.sort((a,b)=>a-b);
      }
      const training = means(48,800429,true);
      const cutoff = fraction => Math.round(training[Math.floor(training.length*fraction)]*1000)/1000;
      const low = cutoff(0.2);
      const high = cutoff(0.8);
      const count = (values,min,max)=>values.reduce((counts,value)=>{
        const bucket = value<min ? 'pauvre' : value>max ? 'riche' : 'moyen';
        counts[bucket]++;
        return counts;
      },{pauvre:0,moyen:0,riche:0});
      const test = means(48,1601749,true);
      const historicalTest = means(50,29,false);
      return {
        version:ROSE_V,low,high,
        train:{before:count(training,0.09,0.155),after:count(training,low,high)},
        test:{before:count(test,0.09,0.155),after:count(test,low,high)},
        historical:{before:count(historicalTest,0.09,0.155),after:count(historicalTest,low,high)},
      };
    });
    console.log(JSON.stringify(result,null,2));
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
