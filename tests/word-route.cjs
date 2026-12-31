const test=require('node:test');
const assert=require('node:assert/strict');
const {fixture}=require('./helpers/application-fixture.cjs');
function start(n=1,context=true){
 const f=fixture();f.signIn();
 f.run(`state.words=['shadow','rain','sun','snow','wind'].slice(0,${n}).map((en,i)=>({id:i+1,en,ru:['тень','дождь','солнце','снег','ветер'][i],example:${context}?'I see the ___.':'',level:0,due:0}));
 state.history=[];
 window.libraryCachedSentenceTranslation=()=> 'Я вижу тень.';
 for(const w of state.words)exerciseBank.set(w.id,{word_key:bankKey(w),data:{situation:'На стене появилось тёмное пятно от дерева.'}});
 if(!${context})exerciseBank.clear();
 beginSelectedLesson(${n})`);
 return f;
}
function play(f,rating,answer=()=>true){
 const steps=[];
 while(f.run('daily.queue.length')&&steps.length<60){
  f.run('showDaily()');
  const stage=f.run('daily.queue[0].stage');steps.push(stage);
  if(stage==='intro')f.run('rateContextCard('+rating+')');
  else f.run('finishAdaptive('+JSON.stringify(answer(stage,steps.length))+')');
  f.run('daily=JSON.parse(JSON.stringify(daily))');
 }
 return steps;
}
test('three independent successes with final direct recall for every rating, restored after each question',()=>{
 for(const rating of [0,1,2]){
  const f=start(),steps=play(f,rating);
  assert.deepEqual(steps,[['intro','tiles','meaning','scene','write'],['intro','support','meaning','scene','write'],['intro','write','meaning','write']][rating]);
  assert.equal(f.run('daily.done.length'),1);
  assert.equal(f.run('state.history.filter(h=>h.ok&&!h.assisted).length'),3);
  assert.equal(f.run('state.words[0].level'),rating===2?2:1);
  assert.equal(f.run('mastery.evidence(state.history).days'),0);
 }
});
test('unavailable bank and no examples still allow two distinct attempts separated by meaning',()=>{
 const f=start(1,false);
 assert.deepEqual(play(f,2),['intro','write','meaning','write']);
});
test('wrong spelling gets help and another independent attempt; repeated failure has finite cost',()=>{
 let f=start();
 assert.deepEqual(play(f,2,(s,i)=>i!==4),['intro','write','meaning','write','support','write']);
 assert.equal(f.run('daily.done.length'),1);
 f=start();assert.equal(play(f,2,()=>false).length,9);
 assert.equal(f.run('daily.queue.length'),0);
 assert.equal(f.run('daily.done.length'),0);
 assert.equal(f.run('state.words[0].level'),0);
 assert.ok(f.run('state.words[0].due>Date.now()'));
});
test('mixed warmups are ungraded, four pairs, translated choices and sentence assembly',()=>{
 const f=start(5);
 const steps=play(f,0);
 for(const stage of ['pairs','tiles','gapChoice'])assert.ok(steps.includes(stage),steps);
 assert.equal(f.run("state.history.some(h=>/pairs|tiles|gapChoice/.test(h.mode))"),false);
 assert.equal(f.run('daily.done.length'),5);
});
test('two remaining free tasks get a neutral separator without double counting',()=>{
 const f=start(2);
 f.run("daily.newIds=[];daily.queue=[{stage:'situation',id:1},{stage:'compose',id:2}];daily.records={1:{used:['write'],written:true,errors:0,correct:1}};finishAdaptive(true)");
 assert.equal(f.run('daily.queue[0].stage'),'bridge');
 const before=f.run('state.history.length');
 f.run('showDaily();finishAdaptive(false)');
 assert.equal(f.run('daily.queue[0].stage'),'compose');
 assert.equal(f.run('state.history.length'),before);
});
test('Russian answer guard and actual submission accept one dictionary sense',async()=>{
 const f=start();
 f.run("rateContextCard(2);showDaily();finishAdaptive(true);state.words[0].ru='тень; силуэт';showDaily()");
 const input=f.ids.get('dailyResponse');
 input.value='shadow';await f.run('checkDaily()');
 assert.equal(f.run('daily.queue[0].stage'),'meaning');
 input.value='Силуэт.';await f.run('checkDaily()');
 assert.equal(f.run('daily.queue[0].stage'),'write');
 assert.equal(f.run('daily.records[1].route.meaning'),true);
});
function exercise(f,stage){
 f.run(`daily.records[1]={used:['intro'],route:{context:true},correct:0,errors:0};
 daily.queue=[{stage:'warmup',id:1}];
 daily.practiceModes=${JSON.stringify(stage==='gapChoice'?['pairs','tiles']:stage==='tiles'?['pairs']:[])};
 showDaily()`);
 assert.equal(f.run('daily.queue[0].stage'),stage);
 const root=f.ids.get('wordPractice');
 return (dataset,textContent='')=>{
  const target={dataset,textContent,setAttribute(){},closest:()=>target};
  root.onclick({target});
  return target;
 };
}
test('pair clicks: wrong pair stays open, all four finish once, outdated handler is inert',()=>{
 const f=start(4);
 f.run('for(const w of state.words)w.confidence=1');
 const click=exercise(f,'pairs');
 click({index:'0',side:'en'});click({index:'1',side:'ru'});
 assert.equal(f.run('daily.attempts'),0);
 for(let i=0;i<4;i++){
  const first=click({index:String(i),side:'ru'});
  click({index:String(i),side:'en'});assert.equal(first.disabled,true);
 }
 f.run('showDaily()');click({index:'1',side:'en'});
 assert.equal(f.run('daily.attempts'),1);assert.equal(f.run('state.history.length'),0);
});
test('assembly allows undo and comparison; gap errors show the word, neither affects the score',()=>{
 for(const stage of ['tiles','gapChoice']){
  const f=start(4);
  f.run('for(const w of state.words)w.confidence=1');
  const click=exercise(f,stage);
  if(stage==='tiles'){
   const tile=click({index:'0'},'I');click({action:'undo'});assert.equal(tile.disabled,false);
   for(const s of ['I','the','see','shadow.'])click({},s);
   click({action:'check'});
  }else click({index:f.run('daily.queue[0].choices.findIndex(x=>!x.ok)')});
  assert.equal(f.run('daily.attempts'),1);
  assert.match(f.ids.get('feedback').innerHTML,/shadow/);
  assert.equal(f.run('daily.mistakes+state.history.length'),0);
 }
});
test('hint or self-assessment cannot replace the final independent recall',()=>{
 for(const flag of ['hintLevel','verdictDisputed']){
  const f=start();
  f.run(`rateContextCard(2);showDaily();finishAdaptive(true);showDaily();finishAdaptive(true);showDaily();daily.queue[0].${flag}=1;finishAdaptive(true)`);
  assert.equal(f.run('daily.done.length'),0);
  assert.equal(f.run('daily.queue[0].stage'),'support');
  assert.deepEqual(play(f,2),['support','write']);
 }
});
test('meaning and spelling history select different follow-ups after the same correct recall',()=>{
 for(const [mode,expected] of [['guided-meaning','meaning'],['guided-write','cloze']]){
  const f=start();
  f.run(`state.history=[{id:1,at:Date.now()-86400000,mode:'${mode}',ok:false}];state.words[0].level=1;beginSelectedLesson(0);finishAdaptive(true)`);
  assert.equal(f.run('daily.queue[0].stage'),expected);
 }
});
test('unfinished word returns to practice and cannot advance on a single answer tomorrow',()=>{
 const f=start();
 play(f,2,()=>false);
 f.run('state.words[0].due=0;beginSelectedLesson(0);finishAdaptive(true)');
 assert.equal(f.run('daily.done.length'),0);
 assert.equal(f.run('daily.queue[0].stage'),'meaning');
});
test('matching excludes duplicate meanings and does not introduce unseen distractors',()=>{
 const f=start(5);
 f.run("state.words.slice(0,4).forEach(w=>w.confidence=1);state.words[1].ru='тень; мрак';daily.queue=[{stage:'warmup',id:1}];daily.practiceModes=['tiles'];showDaily()");
 assert.equal(f.run('daily.queue[0].stage'),'gapChoice');
 assert.equal(f.run('daily.queue[0].choices.length'),3);
 assert.doesNotMatch(f.main.innerHTML,/wind|rain/);
});

test('Russian meanings accept optional notes and only listed translations',()=>{
 const f=fixture();
 const ru='взволнованный, выбитый из колеи (обычно от события)';
 const matches=(value,card=ru)=>f.run(`libraryWordPractice.matchesAnswer(${JSON.stringify(value)},${JSON.stringify(card)})`);
 for(const value of ['взволнованный','выбитый из колеи','взволнованный, выбитый из колеи',ru,'Выбитый из колеи / взволнованный!']){
  assert.equal(matches(value),true,value);
 }
 for(const value of ['','выбитый','обычно от события','взволнованный, спокойный','выбитый из колеи (ошибка)']){
  assert.equal(matches(value),false,value);
 }
 const card='ключ (от двери, от шкафа); родник';
 assert.ok(matches('ключ',card));
 assert.ok(matches('ключ (от двери, от шкафа)',card));
 assert.ok(!matches('от шкафа',card));
 assert.ok(!matches('ключ','ключ (от двери'));
});
