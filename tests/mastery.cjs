const vm=require('vm'),fs=require('fs'),read=p=>fs.readFileSync('src/'+p+'.js','utf8'),lines=(p,a,b)=>read(p).split('\n').slice(a-1,b).join('\n');
const {fixtureFlows}=require('./helpers/flow-fixture.cjs');
const D=86400000,zero=Date.UTC(2026,0,1,10);let now=zero;
const c={Date:class extends Date{static now(){return now}},console,Math,document:{querySelectorAll:()=>[]},$:()=>null,SpeechSynthesisUtterance:class{},speechSynthesis:{},libraryAudioPaused:()=>c.pause,bankData:()=>null,lessonContext:w=>w.example,shuffle:a=>a,norm:s=>s,NEW_CAP:5,page:'daily',REVIEW_CAP:10};
for(let n of 'adaptTask showDaily rateContextCard finishAdaptive checkDaily dailyAnswer updateLessonEstimate typoNotice showExercise check save persistDaily render start renderHome showLessonEnd renderStats renderNav rememberRoute clearTimeout activeDaily'.split(' '))c[n]=()=>{};
c.window=c;vm.createContext(c);
fixtureFlows(c,[read('design/views/lesson'),read('design/views/review'),read('core/base').split('function practiceEvidence(')[1].split('function record(')[0].replace(/^/,'function practiceEvidence('),read('core/base').match(/^function dailyWord\(.*$/m)[0],lines('lessons/daily',4,8),lines('lessons/daily',19,24),read('lessons/adaptive').match(/^function (?:newWord|lessonRecord)\(.*$/gm).join('\n'),read('learning/mastery'),read('lessons/ladder'),read('learning/knowledge'),read('learning/engine'),lines('progress/stages',9,17),lines('lessons/adaptive',133,133),read('learning/review'),read('learning/lesson-flow')].join('\n'));
c.libraryKnowledgeRuntime=vm.runInContext('libraryKnowledgeRuntime',c);
function init(level=0,example=true,prev='',pause=false){
now=zero;c.pause=pause;let w={id:1,en:'reliable',ru:'надёжный',level,due:now,example:example?'A ___ source':'',lastMechanic:prev};
c.state={words:[w,...[2,3,4].map(id=>({id,ru:'alt'+id,due:now+999*D,level:2}))],history:[]};return w}
function run(w,rating=1,flags=[],kind=''){
let d=c.daily={version:4,queue:[{id:1,kind:c.newWord(w)?'intro':'review'}],records:{},attempts:0,limit:12,mistakes:0,newIds:c.newWord(w)?[1]:[],createdAt:now,reviewKind:kind,done:[],deferred:[]};
let a=[];while(d.queue.length&&a.length<15){d.locked=false;c.showDaily();let t=d.queue[0];c.adaptTask(t,w);a.push(t.stage);let f=flags.shift();if(f==='hint')t.hintLevel=1;if(f==='dispute')t.verdictDisputed=true;
if(t.stage==='compose')t.checkedSentence=true;if(t.stage==='intro')c.rateContextCard(rating);else c.finishAdaptive(t.stage==='relearn'?null:f!==false);now+=1000}
return [a.join('>'),w.level,c.progressStage(w),Math.round((w.due-now)/D),d.done.length,d.deferred.length,c.libraryKnowledgeRuntime.profile(w,now).active.map(x=>x.key)]}
const test=require('node:test'),assert=require('node:assert/strict');
const rules=vm.runInContext('mastery',c);
test('three entry routes and no recognition loop with audio on pause',()=>{
 for(const [rating,stage] of ['recognize','support','write'].entries()){
  const w=init(0,false,'',true);
  const [route]=run(w,rating);
  assert.equal(route,rating===2?'intro>write':'intro>'+stage+'>write');
  assert.equal(w.level,rating===2?2:1);
  assert.equal(rules.evidence(c.state.history).days,0);
 }
});
test('clean recalls, checked sentence and listening all required; final task is recall',()=>{
 const w=init();
 for(let i=0;i<5;i++){
  const [route]=run(w);
  if(i===1)assert.equal(route,'situation>write');
  if(i===2)assert.equal(route,'write>compose');
  if(i<4)assert.ok(w.level<4);
  else assert.equal(route,'write');
  now=w.due;
 }
 assert.equal(w.level,4);
 const rows=c.state.history;
 assert.equal(rules.evidence(rows).ready,true);
 for(const exclude of ['guided-compose','guided-listenMeaning','guided-write'])
  assert.equal(rules.evidence(rows.filter(h=>h.mode!==exclude)).ready,false);
 assert.equal(run(w)[0],'situation>write');
 assert.equal(w.level,5);
});
test('no audio means pending mastery even after many correct chapters',()=>{
 const w=init(0,false,'',true);
 for(let i=0;i<10;i++){run(w);now=w.due}
 assert.equal(w.level,3);
 c.pause=false;
 assert.match(run(w)[0],/listenMeaning/);
 assert.equal(w.level,3);
 now=w.due;run(w);assert.equal(w.level,4);
});
test('first serious failure immediately demotes an existing mastered word',()=>{
 const w=init(7);
 run(w,1,[true,false]);
 assert.equal(c.progressStage(w),'repeat');
 assert.equal(c.daily.deferred[0],1);
 assert.equal(c.state.history.filter(h=>h.demoted).length,1);
 assert.ok(w.due-now<=D);
 now=w.due;run(w);assert.ok(w.level<4);
});
test('catalog cannot bypass mastery or erase it for a listening error',()=>{
 for(const mode of [3,7,11]){
  let w=init(3);c.session={mode,started:now,ok:0};c.record(w,true);assert.equal(w.level,3);
  w=init(7);c.record(w,false);assert.equal(w.level,mode===3?2:7);
 }
});
test('several answers today, hints and self reports do not count as separate days',()=>{
 const h={mode:'guided-write',ok:true,at:now,cleanRecall:true};
 assert.equal(rules.evidence([h,h,{...h,at:now+8*D,assisted:true},{...h,at:now+9*D,selfAssessed:true}]).days,1);
});
test('late events and replaced histories use the same order as a fresh index',()=>{
 const w=init(2),r=c.libraryKnowledgeRuntime;
 for(const at of [3,5,4,0]){
  c.state.history.push({id:1,at});
  assert.deepEqual(Array.from(r.events(w),h=>h.at),c.state.history.map(h=>h.at).sort((a,b)=>a-b));
 }
 c.state.history=[{id:1,at:7}];assert.equal(r.events(w)[0].at,7);
});
test('free answer can satisfy sentence requirement, a synonym stays neutral',async()=>{
 const old=c.$;
 try{
  for(const sentence of ['My friend is reliable.','My friend is dependable.']){
   const w=init(1),input={value:sentence},button={},feedback={querySelector:()=>button};
   c.$=id=>id==='dailyResponse'?input:feedback;
   c.cloudUser={id:'a'};c.containsTerm=(s,t)=>s.includes(t);
   c.libraryAI=async()=>({correct:true,feedback:'<test>'});c.esc=s=>s.replaceAll('<','&lt;');
   const t={stage:'situation',id:1,prompt:'Discuss a friend'};
   c.daily={version:4,queue:[t],records:{},attempts:0,limit:12,mistakes:0,newIds:[],createdAt:now,done:[],deferred:[]};
   await c.checkDaily();
   assert.equal(rules.evidence(c.state.history).sentence,sentence.includes('reliable'));
   assert.equal(c.daily.mistakes,0);assert.equal(c.daily.queue[0].stage,'write');
   assert.ok(!feedback.innerHTML.includes('<test>'));
  }
 }finally{c.$=old}
});
test('AI outage, retry and late response after account switch',async()=>{
 const old=c.$;
 try{
  init(2);const input={value:'A reliable source helps.'},button={},note={};
  c.$=id=>id==='dailyResponse'?input:{querySelector:s=>s==='p'?note:button};
  c.cloudUser={id:'a'};c.libraryAI=async()=>{throw Error()};
  c.daily={version:4,queue:[{stage:'compose',id:1}],records:{},locked:false};
  await c.checkDaily();assert.equal(input.disabled,false);assert.equal(c.daily.locked,false);
  let resolve;c.libraryAI=()=>new Promise(r=>resolve=r);
  const pending=c.checkDaily();c.cloudUser={id:'b'};resolve({correct:true});await pending;
  assert.equal(c.state.history.length,0);
 }finally{c.$=old}
});
test('a saved chapter resumes after recall without duplicating history or skipping audio',()=>{
 const w=init(2);
 c.state.history.push({id:1,mode:'guided-situation',appropriate:true,lessonId:1,at:now-D});
 c.state.history.push({id:1,mode:'guided-write',at:now-1000,lessonId:2});
 c.daily={version:4,queue:[{id:1,stage:'write'}],records:{},attempts:0,limit:12,mistakes:0,newIds:[],createdAt:now,done:[],deferred:[]};
 c.finishAdaptive(true);
 c.daily=JSON.parse(JSON.stringify(c.daily));
 assert.equal(c.daily.queue[0].stage,'listenMeaning');
 c.daily.locked=false;c.finishAdaptive(true);
 assert.equal(c.state.history.filter(h=>h.cleanRecall).length,1);
 assert.equal(w.level,3);
 assert.equal(c.daily.queue.length,0);
});
test('accelerated path keeps the same checks and shortens the clean route',()=>{
 function days(rating){
  const w=init();
  for(let i=0;i<15;i++){
   run(w,rating);
   if(w.level>=4){
    assert.ok(rules.evidence(c.state.history).ready);
    return Math.floor((now-zero)/D);
   }
   now=w.due;
  }
  assert.fail('mastery not reached');
 }
 assert.ok(days(2)<days(0));
});
test('opening errors resumes pending grammar without replacing the chapter',()=>{
Object.assign(c,{activeDaily:()=>false,cloudReady:true,cloudUser:{id:'u'},advanceTimer:null,session:null,libraryGrammarIntegrated:()=>true,libraryGrammarPending:()=>true});
let w=init(4);c.state.history.push({id:1,at:now-5000,mode:'guided-write',ok:false});c.daily={createdAt:now-6000,attempts:1,queue:[],grammarStage:'pending'};let prior=c.daily;c.libraryErrorsStart();assert.equal(c.daily,prior);
});
test('complete lesson scripts parse and load in dependency order',()=>{
 const html=fs.readFileSync('index.html','utf8');
 let previous=-1;
 for(const module of ['lessons/adaptive','learning/mastery','lessons/ladder','training/audio','learning/engine','learning/review']){
  const index=html.indexOf('src/'+module+'.js?');
  assert.ok(index>previous,module);previous=index;
  new vm.Script(read(module),{filename:module});
 }
});
