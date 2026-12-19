// node tests/rhythm.cjs
const assert=require('node:assert/strict');
global.self=global;
require('../ml-model.js');
require('../ml.worker.js');
const now='2026-12-19';
function row(i,min=25,plan=25){
  return {id:String(i),key:new Date(Date.parse(now)-i*86400000).toISOString().slice(0,10),
          sec:min*60,time:'11:30',target:plan*60,title:'Написать статью'};
}
const run=(rows,ignored=[])=>jandyCompute({rows,tasks:[],now,hour:11,ignored});
(async()=>{
  const past=Array.from({length:30},(_,i)=>row(i+1));
  const warm=await run([...past.slice(0,4),{...row(9),key:null},row(10,0),row(-1)]);
  assert.equal(warm.count,4);
  assert.equal(warm.normal,null);
  assert.equal(warm.forecast.length,0);
  const full=await run(past);
  assert.equal(full.normal.same,true);
  assert.equal(full.range.count,30);
  assert.equal(full.normal.count,4);
  assert.deepEqual(full.forecast,[1500,1500,1500]);
  assert.equal(full.peak,true);
  assert.equal(full.categoryList[0],'writing');
  assert.equal((await run(past.map((_,i)=>row(i+1,35,35)))).minutes,35);
  const early=await run([row(1,18,35),row(2,19,35),...past.slice(2)]);
  assert.equal(early.minutes,15);
  assert.equal(early.reason,'early');
  const old=await run(past.map(r=>({...r,target:undefined,time:null})));
  assert.equal(old.early,0);assert.equal(old.peak,false);
  assert.equal((await run([row(0,65),...past])).over,true);
  const reset=await run(past,past.map(r=>r.id));
  assert.equal(reset.count,0);assert.equal(reset.range,null);
  assert.equal(reset.categoryList.length,past.length);
  assert.ok((await run(Array.from({length:64},(_,i)=>row(i+1)))).weekRun>=4);
  console.log('Rhythm tests OK');
})().catch(e=>{console.error(e);process.exitCode=1});
