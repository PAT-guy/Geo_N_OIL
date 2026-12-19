const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {snapshot,stable}=require('../comparer-geometrie-L2');
const expected=require('../fixtures/geometrie-l2-8141bb7.json');
(async()=>{
  const browser=await chromium.launch();
  try{
    const worlds=await snapshot(browser,resolve(__dirname,'../../index.html'));
    assert.equal(Object.keys(worlds).length,Object.keys(expected).length);
    for(const [world,rows] of Object.entries(worlds)){
      assert.equal(stable(rows),expected[world],'géométrie ou propriétés stables modifiées : '+world);
    }
    console.log(Object.keys(worlds).length+' mondes conformes à la géométrie auditée');
    console.log('TOUT OK');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
