// node tests/helpers/review-benchmark.cjs [path-to-previous-checkout]
const {fixture}=require('./application-fixture.cjs');
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
for(const root of process.argv.slice(2).concat('.')){
 const f=fixture(root);f.signIn();
 f.ctx.clock=()=>performance.now();
 for(const days of [14,30,180,365]){
  // One personal history; other members do not participate in this calculation.
  const result=f.run(`(()=>{
   state=seedState();daily=null;
   state.words=Array.from({length:300},(_,i)=>({id:i+1,en:'word'+i,ru:'слово'+i,level:2,correct:1,due:0}));
   const n=${days}*100;
   state.history=Array.from({length:n},(_,i)=>({id:i%300+1,mode:'guided-write',at:Date.now()-(n-i)*864000,ok:true}));
   beginSelectedLesson(0);
   const times=[];
   for(let i=0;i<20;i++){
    showDaily();const start=clock();finishAdaptive(true);times.push(clock()-start);
   }
   times.sort((a,b)=>a-b);
   return [times[9].toFixed(2),times[18].toFixed(2),daily.done.length,state.history.length-n];
  })()`);
  assert.deepEqual(Array.from(result.slice(2)),[10,20]);
  console.log(root,days,'days, median/p95 ms',result.slice(0,2));
 }
}
