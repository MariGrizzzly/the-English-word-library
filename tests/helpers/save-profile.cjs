// node tests/helpers/save-profile.cjs [previous checkout]
const {fixture}=require('./application-fixture.cjs');
const {performance}=require('node:perf_hooks');
const assert=require('node:assert/strict');
for(const root of process.argv.slice(2).concat('.')){
 const f=fixture(root);f.signIn();f.ctx.clock=()=>performance.now();
 for(const pending of [false,true]){
  const row=f.run(`(()=>{
   state=seedState();daily=null;state.words=Array.from({length:300},(_,i)=>({id:i+1,en:'word'+i,ru:'слово'+i,level:2,correct:1,due:0}));
   state.history=Array.from({length:36500},(_,i)=>({id:i%300+1,mode:'guided-write',at:Date.now()-(36500-i)*864000,ok:true}));
   beginSelectedLesson(0);
   syncedSignature=JSON.stringify({state,daily});syncPending=${pending};
   const original=JSON.stringify,parse=JSON.parse;
   let writes=0,reads=0,ms=0;
   JSON.stringify=(v,...rest)=>{
    if(!v?.history&&!v?.state?.history)return original(v,...rest);
    writes++;const t=clock();const result=original(v,...rest);ms+=clock()-t;return result;
   };
   JSON.parse=(s,...rest)=>{
    if(s?.length<100000)return parse(s,...rest);
    reads++;const t=clock();const result=parse(s,...rest);ms+=clock()-t;return result;
   };
   const start=clock();finishAdaptive(true);const elapsed=clock()-start;
   JSON.stringify=original;JSON.parse=parse;
   return {writes,reads,jsonMs:ms.toFixed(1),elapsed:elapsed.toFixed(1),saved:parse(localStorage.getItem('wl-user-test')).history.length};
  })()`);
  assert.equal(row.saved,36501);
  console.log(root,pending?'pending':'clean',row);
 }
}
