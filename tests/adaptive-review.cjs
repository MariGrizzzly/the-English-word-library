const test=require('node:test');
const assert=require('node:assert/strict');
const {fixture}=require('./helpers/application-fixture.cjs');
function start(level=2,hard=false,n=1){
 const f=fixture();f.signIn();
 f.run(`const dayMs=86400000;
 state.words=Array.from({length:Math.max(5,${n})},(_,i)=>({id:i+1,en:['shadow','rain','snow','wind','cat'][i]||'word'+i,ru:['тень','дождь','снег','ветер','кошка'][i]||'слово'+i,correct:1,level:${level},due:i<${n}?0:Date.now()+100*dayMs,example:'I see a ___.'}));
 state.history=${hard}?[3,2,1].map(i=>({id:1,mode:'guided-write',at:Date.now()-i*dayMs,ok:i===2})):[];
 beginSelectedLesson(0)`);
 return f;
}
function play(f,answer=()=>true){
 const steps=[];
 while(f.run('daily.queue.length')&&steps.length<220){
  f.run("daily=JSON.parse(localStorage.getItem('wl-daily-test'));showDaily()");
  const s=f.run('daily.queue[0].stage');
  steps.push(s);
  f.run('finishAdaptive('+JSON.stringify(s==='relearn'?null:answer(s,steps.length))+')');
 }
 assert.equal(f.run('daily.queue.length'),0);
 return steps;
}
test('loss, delayed recovery, final direct recall and next day after reload',()=>{
 for(const level of [1,2,3,4,7])for(const hard of [false,true]){
  const f=start(level,hard);
  f.run('dailyAnswer(false)');
  const steps=play(f);
  assert.equal(steps[0],'relearn');
  assert.equal(steps.at(-1),'write');
  assert.deepEqual(steps.filter(s=>['scene','write','cloze'].includes(s)),hard?['scene','cloze','write']:['scene','write']);
  assert.equal(f.run('state.words[0].level'),level>=4?2:level-1);
  assert.equal(f.run('state.words[0].due-Date.now()'),86400000);
  assert.equal(f.run('daily.done.length'),1);
  assert.equal(f.run('state.history.some(h=>h.promoted||h.cleanRecall)'),false);
  assert.equal(f.run("libraryChapterRecap(daily,state.words,libraryKnowledgeRuntime.events,{},localDay,10).groups.recovered[0]"),'shadow');
 }
});
test('repeated failure is bounded per word, only one demotion and no false credit',()=>{
 const f=start(3);
 assert.equal(play(f,()=>false).length,10);
 assert.equal(f.run('state.history.filter(h=>h.demoted).length'),1);
 assert.equal(f.run('state.words[0].level'),2);
 assert.equal(f.run('daily.done.length'),0);
 assert.equal(f.run('daily.deferred.length'),1);
 assert.equal(f.run('state.words[0].due-Date.now()'),86400000);
});
test('second miss raises target to three but preserves prior clean retrieval',()=>{
 const f=start();
 let attempts=0;
 play(f,s=>s!=='write'||++attempts>2);
 assert.equal(f.run('daily.records[1].review.hits'),3);
 assert.equal(f.run('daily.done.length'),1);
 assert.equal(f.run('state.history.filter(h=>h.demoted).length'),1);
});
test('previous day checks use the first independent attempt per day',()=>{
 const f=start();
 assert.equal(f.run(`libraryReviewRoute.begin([3,3,2,2,1].map((n,i)=>({at:Date.now()-dayMs*n,mode:'guided-write',ok:i%2===1,assisted:i===4})),Date.now()).hard`),true);
});
test('a hint requires direct retrieval; audio or context alone cannot demote',()=>{
 let f=start();
 f.run('daily.queue[0].hintLevel=1;finishAdaptive(true)');
 assert.deepEqual(play(f),['write']);
 assert.equal(f.run('state.words[0].level'),2);
 f=start();
 assert.deepEqual(play(f,s=>s!=='listenMeaning'),['write','listenMeaning','relearn','dictation']);
 assert.equal(f.run('state.words[0].level'),2);
 f=start();
 f.run("daily.queue[0].stage='cloze';finishAdaptive(false)");
 play(f);
 assert.equal(f.run('state.words[0].level'),2);
});
test('disputed and accepted translation counts once without a lapse',()=>{
 const f=start(4);
 f.ids.get('dailyResponse').value='shadaw';
 f.run('checkDaily()');
 const accept=f.ids.get('feedback').children.at(-1);
 accept.onclick();accept.onclick();
 assert.equal(f.run('state.history.length'),1);
 assert.equal(f.run('daily.done.length'),1);
 assert.equal(f.run('state.words[0].level'),4);
 assert.equal(f.run('state.history[0].selfAssessed'),true);
});
test('typo targets the missing letter without retaining the answer',()=>{
 const f=start();
 f.ids.get('dailyResponse').value='shadaw';
 f.run('checkDaily()');
 f.ids.get('feedback').children[0].onclick();
 assert.equal(f.run('daily.queue[0].mask'),'s h a d · w');
 assert.doesNotMatch(f.run('JSON.stringify(daily)'),/shadaw/);
 assert.deepEqual(play(f),['support','write']);
 assert.equal(f.run('state.words[0].level'),2);
});
test('confused dictionary word produces a contrast, not an old disabled task',()=>{
 const f=start();
 f.ids.get('dailyResponse').value='rain';
 f.run('finishAdaptive(false);showDaily()');
 assert.equal(f.run('daily.queue[0].stage'),'contrastPair');
 assert.match(f.main.innerHTML,/rain/);
 assert.match(f.main.innerHTML,/shadow/);
 const button={dataset:{index:0},closest:()=>button};
 f.ids.get('wordPractice').onclick({target:button});
 assert.equal(f.run('daily.attempts'),2);
 assert.equal(f.run('state.history.length'),1);
});
test('semantic group is checked, definition and escaped personal context survive reload',()=>{
 const f=start();
 f.run("state.words[0].en='fog';state.words[0].ru='туман';finishAdaptive(false);showDaily();finishAdaptive(null);showDaily()");
 assert.equal(f.run('daily.queue[0].stage'),'odd');
 assert.equal(f.run('daily.queue[0].solution'),'cat');
 f.run("finishAdaptive(true);showDaily();finishAdaptive(true);state.words[0].notes='Контекст: Книга <b>у моста</b>';showDaily()");
 assert.match(f.main.innerHTML,/&lt;b&gt;/);
 assert.doesNotMatch(f.main.innerHTML,/<b>у моста/);
 assert.match(f.run("libraryReviewMaterial.cue({...state.words[0],notes:''}).prompt"),/земли/);
});
test('review-only picker, selected limit and empty selection',()=>{
 const f=start(2,false,24);
 assert.equal(f.run('daily.ids.length'),10);
 f.run('daily=null;showLessonPicker();setReviewCount(0)');
 assert.equal(f.ids.get('beginSelected').disabled,true);
 f.run('setReviewCount(50);beginSelectedLesson(0,lessonSelection.review)');
 assert.equal(f.run('daily.ids.length'),20);
 assert.equal(f.run('daily.limit'),200);
});
test('no revealed pending distractors, bridge, repeated word or tail run in homogeneous fixture',()=>{
 for(const level of [2,4]){
  const f=start(level,false,10);
  const steps=play(f,()=>{
   assert.equal(f.run(`daily.queue[0].choices?.some(c=>!c.ok&&daily.queue.slice(1).some(t=>t.kind==='review'&&state.words[t.id-1].ru===c.text))||false`),false);
   assert.equal(f.run('daily.queue[0].id===daily.recentTasks?.[0]?.id'),false);
   return true;
  });
  assert.equal(steps.length,20);
  assert.equal(steps.includes('bridge'),false);
  assert.equal(steps.some((s,i)=>s===steps[i+1]&&s===steps[i+2]),false);
 }
});
test('2500 seeded route and order simulations including empty and mixed queues',()=>{
 const f=start();
 const result=f.run(`(()=>{
  let seed=12345678,steps=0,max=0;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let n=0;n<2500;n++){
   const size=n%21;
   const d={queue:Array.from({length:size},(_,id)=>({id,kind:'review',stage:'write'})),records:{}};
   while(d.queue.length){
    const t=d.queue.shift(),r=d.records[t.id]??={review:{hard:rnd()<.4,hits:0,needed:0,misses:0},used:[]};
    if(t.stage==='warmup')t.stage=['pairs','recognize','gapChoice','meaning'][Math.floor(rnd()*4)];
    r.used.push(t.stage);steps++;
    if(r.used.length>10)throw Error('budget exceeded');
    max=Math.max(max,r.used.length);
    if(t.stage==='write'&&rnd()<.1)t.hintLevel=1;
    const ok=rnd()<.65;
    const next=libraryReviewRoute.next(r,t,ok,()=>['compose','situation','listenMeaning','meaning','cloze',null][Math.floor(rnd()*6)]);
    if(next&&r.used.length<libraryReviewRoute.limit)d.queue.push({id:t.id,kind:'ladder',stage:next});
    libraryReviewOrder.place(d,t);
    if(d.queue.length>1&&d.queue[0].id===t.id)throw Error('avoidable duplicate');
    if(d.queue.some(x=>x.stage==='bridge'))throw Error('filler');
    if(!next&&r.review.needed&&!(ok&&t.stage==='write'&&!t.hintLevel))throw Error('unearned recovery');
   }
  }
  return {steps,max};
 })()`);
 assert.equal(result.max,10);
 assert.ok(result.steps>50000);
});
test('no bank or other words: an honest finite fallback and separate final translation',()=>{
 const f=start();
 f.run("state.words=state.words.slice(0,1);state.words[0].example='';state.words[0].en='dawn';state.words[0].ru='рассвет'");
 const steps=play(f,(s,i)=>i!==1);
 assert.deepEqual(steps,['write','relearn','meaning','write','meaning','write']);
 assert.equal(f.run('daily.done.length'),1);
});
test('unfinished ordinary lesson without the review flag still uses its saved rules',()=>{
 const f=start();
 f.run('delete daily.reviewVersion;persistDaily()');
 const steps=play(f,(s,i)=>i!==1);
 assert.deepEqual(steps,['write','relearn','recognize','write']);
 assert.equal(f.run('daily.records[1].review'),undefined);
});
test('mixed chapter keeps the independent route for introductions',()=>{
 const f=start();
 f.run("state.words[1]={id:2,en:'rain',ru:'дождь',level:0,due:0};beginSelectedLesson(1,1)");
 for(let i=0;i<20&&f.run('daily.queue.length');i++){
  f.run("showDaily();if(daily.queue[0].stage==='intro')rateContextCard(2);else finishAdaptive(true)");
 }
 assert.equal(f.run('daily.done.length'),2);
 assert.equal(f.run('!!daily.records[2].route&&!daily.records[2].review'),true);
 assert.equal(f.run('!!daily.records[1].review&&!daily.records[1].route'),true);
});
