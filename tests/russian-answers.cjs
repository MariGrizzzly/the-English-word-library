const test=require('node:test'),assert=require('node:assert/strict');
const {fixture}=require('./helpers/application-fixture.cjs');
async function exercise(stage='meaning'){
 const f=fixture();await new Promise(setImmediate);f.signIn();
 f.run(`Object.assign(state.words[0],{en:'tend to do something',ru:'иметь склонность делать что-либо; обычно делать что-либо',level:2});
 daily={version:4,queue:[{id:1,stage:'${stage}',kind:'review',example:'They ___ different on Sundays.'}],records:{},attempts:0,limit:12,mistakes:0,newIds:[],createdAt:Date.now(),done:[],deferred:[],ids:[1]};page='daily';showDaily();
 var calls=[],resolveGrade;
 libraryAI=(mode,payload)=>{calls.push(payload);return new Promise(done=>resolveGrade=done)}`);
 f.ids.get('dailyResponse').value='иметь склонность к чему либо';
 return f;
}
test('dictionary variants stay local',async()=>{
 const f=await exercise();f.ids.get('dailyResponse').value='Обычно делать что-либо!';
 await f.run('checkDaily()');assert.equal(f.run('calls.length'),0);assert.equal(f.run('state.history[0].ok'),true);
});
test('meaning accepts a paraphrase once without a mistake',async()=>{
 const f=await exercise(),pending=f.run('checkDaily()');f.run('checkDaily()');
 assert.equal(f.run('calls.length'),1);assert.equal(f.run('calls[0].answer'),'иметь склонность к чему либо');
 assert.match(f.run('calls[0].question'),/tend to do something/);
 f.run('resolveGrade({correct:true})');await pending;
 assert.equal(f.run('state.history.length'),1);assert.equal(f.run('state.history[0].ok'),true);assert.equal(f.run('daily.mistakes'),0);
});
test('opposite meaning can be disputed before recording',async()=>{
 const f=await exercise();f.ids.get('dailyResponse').value='никогда не делать';
 const pending=f.run('checkDaily()');f.run('resolveGrade({correct:false})');await pending;
 assert.equal(f.run('state.history.length'),0);f.ids.get('feedback').children[0].onclick();
 assert.equal(f.run('state.history[0].ok'),false);
});
test('invalid or unavailable grading allows retry without an error',async()=>{
 for(const result of ['async()=>({correct:"false"})','async()=>{throw Error()}']){
  const f=await exercise();f.run('libraryAI='+result);await f.run('checkDaily()');
  assert.equal(f.run('daily.locked'),false);assert.equal(f.run('daily.attempts'),0);
  assert.equal(f.ids.get('dailyResponse').disabled,false);
  f.run('libraryAI=async()=>({correct:true})');await f.run('checkDaily()');assert.equal(f.run('state.history[0].ok'),true);
 }
});
test('late grades cannot affect another account',async()=>{
 const f=await exercise(),pending=f.run('checkDaily()');f.run("cloudUser={id:'other'};resolveGrade({correct:true})");await pending;
 assert.equal(f.run('state.history.length'),0);
});
test('deferring a failed request never counts as a mistake',async()=>{
 const f=await exercise();f.run('libraryAI=async()=>null');await f.run('checkDaily()');
 f.ids.get('feedback').querySelector('button').onclick();
 assert.equal(f.run('daily.mistakes'),0);
 assert.equal(f.run('state.history.length'),0);
});
for(const stage of ['bridge','context','reading']){
 test('meaning check in '+stage,async()=>{
  const f=await exercise(stage);assert.equal(f.run('daily.queue[0].stage'),stage);
  const pending=f.run('checkDaily()');assert.equal(f.run('calls.length'),1);
  if(stage!=='bridge')assert.match(f.run('calls[0].question'),/They tend to do something/);
  f.run('resolveGrade({correct:true})');await pending;
  assert.equal(f.run('daily.mistakes'),0);
 });
}
