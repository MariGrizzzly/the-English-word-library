// node tests/helpers/compare-saves.cjs /path/to/previous-checkout
const {fixture}=require('./application-fixture.cjs');
const assert=require('node:assert/strict');
if(!process.argv[2])throw Error('Pass previous checkout path');
function snapshots(root,scenario){
 const f=fixture(root);f.signIn();
 f.run(`state.words=Array.from({length:10},(_,i)=>({id:i+1,en:'word'+i,ru:'слово'+i,level:2,correct:1,due:0,example:'An ___ appeared.'}));
 state.history=[];beginSelectedLesson(0)`);
 const frames=[];
 while(f.run('daily.queue.length')&&frames.length<101){
  f.run(`showDaily();syncedSignature=JSON.stringify({state,daily});syncPending=false;
   {
    const t=daily.queue[0],first=!daily.records[t.id]?.used.length;
    if('${scenario}'==='help'&&first)t.hintLevel=1;
    finishAdaptive(t.stage==='relearn'?null:!('${scenario}'==='miss'&&first));
   }`);
  frames.push([f.store.get('wl-user-test'),f.store.get('wl-daily-test'),f.run('syncPending')]);
  assert.equal(frames.at(-1)[2],true);
 }
 assert.equal(f.run('daily.queue.length'),0);
 return frames;
}
for(const scenario of ['correct','miss','help']){
 const before=snapshots(process.argv[2],scenario);
 const after=snapshots('.',scenario);
 assert.deepEqual(after,before);
 console.log(scenario,after.length,'identical snapshots');
}
