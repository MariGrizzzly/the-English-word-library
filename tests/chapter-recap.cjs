const test=require('node:test'),assert=require('node:assert/strict');
const {fixture}=require('./helpers/application-fixture.cjs');
function setup(){
 const f=fixture();f.signIn();
 const root=new f.main.constructor('article');
 const original=f.main.querySelector.bind(f.main);
 f.main.querySelector=s=>s==='.lesson-complete,.exercise-page'||s==='.lesson-complete'?root:original(s);
 f.run(`page='daily';state.words=['rain','shadow','wind','ice','sun','snow'].map((en,i)=>({id:i+1,en,ru:'пример',level:2,due:0}));
 daily={version:4,queue:[],records:{},attempts:6,limit:30,mistakes:1,newIds:[],createdAt:Date.now(),done:[1,4,5,6],deferred:[2,3],ids:[1,2,3,4,5,6],grammarStage:'complete'};
 const add=(id,ok,more={})=>state.history.push({id,mode:'guided-write',at:daily.createdAt,lessonId:daily.createdAt,ok,assisted:false,selfAssessed:false,...more});
 add(1,true);add(1,null,{mode:'guided-situation',rating:'partial'});
 add(2,false);add(2,true);add(3,false);add(4,true,{assisted:true});add(5,true,{selfAssessed:true});add(6,true);
 const report=()=>libraryChapterRecap(daily,state.words,libraryKnowledgeRuntime.events,lessonLedger(),localDay,10)`);
 return {...f,root};
}
test('real review-only end separates first recall, recovery, remaining difficulty and help',()=>{
 const f=setup(),before=f.run('JSON.stringify(state.history)');
 f.run('showLessonEnd()');
 const html=f.root.innerHTML;
 assert.match(html,/Сразу по памяти · 2.*rain, snow/);
 assert.match(html,/Вспомнила после ошибки · 1.*shadow/);
 assert.match(html,/Ещё потренируем · 1.*wind/);
 assert.match(html,/Дополнительно разобрали · 2.*ice, sun/);
 f.run('showLessonEnd()');assert.equal(html,f.root.innerHTML);
 assert.equal(f.run('JSON.stringify(state.history)'),before);
});
test('chapter boundary, new words, no false praise after later error',()=>{
 const f=setup();
 f.run("daily.newIds=[6];add(1,false,{lessonId:1});add(2,false);add(3,true,{mode:'guided-recognize'})");
 const g=JSON.parse(f.run('JSON.stringify(report().groups)'));
 assert.deepEqual(g.first,['rain']);assert.deepEqual(g.learned,['snow']);assert.deepEqual(g.retry,['shadow','wind']);
});
test('extra and error reviews escape word labels, show all words inside collapsed details and vary wording',()=>{
 const f=setup();
 f.run("state.history=[];daily.done=daily.ids;daily.deferred=[];state.words[5].en='<img src=x>';daily.ids.forEach(id=>add(id,true))");
 for(const kind of ['extra','errors']){
  f.run("daily.reviewKind='"+kind+"';showLessonEnd()");
  assert.match(f.root.innerHTML,/<details class="chapter-details"><summary>Подробнее о результате<\/summary>/);assert.match(f.root.innerHTML,/&lt;img src=x&gt;/);
  assert.doesNotMatch(f.root.innerHTML,/<img src=x>/);
 }
 const first=f.root.innerHTML;
 f.run('daily.createdAt++;state.history.forEach(h=>h.lessonId=daily.createdAt);showLessonEnd()');
 assert.notEqual(f.root.innerHTML,first);
});
test('grammar-only chapter stays factual without invented words',()=>{
 const f=setup();f.run('daily.ids=[];daily.done=[];daily.deferred=[];daily.attempts=0;daily.grammarStats={correct:2,attempts:3};showLessonEnd()');
 assert.match(f.root.innerHTML,/2 из 3/);assert.doesNotMatch(f.root.innerHTML,/chapter-words/);
});
test('textarea grows and shrinks, single-word answers stay single-line',()=>{
 const f=setup();
 for(const stage of ['compose','situation','write','meaning']){
  f.run(`daily.locked=false;daily.queue=[{stage:'${stage}',id:1}];showDaily()`);
  const el=f.ids.get('dailyResponse');
  if(['compose','situation'].includes(stage)){
   assert.equal(el.tagName,'TEXTAREA');assert.equal(el.enterkeyhint,'enter');
   assert.match(f.main.innerHTML,/oninput="libraryLessonView.fitSentence/);
   el.offsetHeight=76;el.clientHeight=74;
   for(const height of [74,180,90]){
    el.scrollHeight=height;f.run("libraryLessonView.fitSentence($('dailyResponse'))");assert.equal(el.style.height,(height+2)+'px');
   }
  }else assert.equal(el.tagName,'INPUT');
 }
});
function librarian(){
 const f=setup();
 f.run(`club={id:'test-club'};let calls=0,resolveNote;
 const note={textContent:'Локальный комментарий',isConnected:true};
 const pane={querySelector:()=>note};
 libraryAI=async()=>{calls++;return new Promise(resolve=>{resolveNote=resolve})};
 const ask=()=>libraryLibrarian.write(pane,daily,report())`);
 return f;
}
test('one AI call per open chapter, preserved fact and local memory across render',async()=>{
 const f=librarian();
 const a=f.run('ask()'),b=f.run('ask()');
 assert.equal(f.run('calls'),1);
 f.run("resolveNote({feedback:'Даже тень вышла из сумрака!'})");
 await Promise.all([a,b]);
 assert.match(f.run('note.textContent'),/Даже тень/);
 assert.match(f.run('note.textContent'),/wind/);
 await f.run('ask()');assert.equal(f.run('calls'),1);
 f.run("daily.createdAt++;state.history.forEach(h=>h.lessonId=daily.createdAt);note.textContent='Другая глава'");
 const again=f.run('ask()');f.run("resolveNote({feedback:'Даже тень вышла из сумрака!'})");await again;
 assert.equal(f.run('note.textContent'),'Другая глава');
});
test('failed or fabricated AI, navigation and account change retain local copy',async()=>{
 for(const change of ["page='home'","cloudUser={id:'sister'}","daily={...daily}","note.isConnected=false","club={id:'other'}",""]){
  const f=librarian(),pending=f.run('ask()');
  f.run(change+";resolveNote({feedback:"+(change?"'Тень устроилась под книжной полкой!'":"'Ты сделала 75 ошибок!'")+"})");
  await pending;assert.equal(f.run('note.textContent'),'Локальный комментарий');
 }
 const f=librarian();await f.run("libraryAI=async()=>{throw Error('offline')};ask()");
 assert.equal(f.run('note.textContent'),'Локальный комментарий');
});
test('a comeback, difficult word and milestone can all appear independently of details',()=>{
 const f=setup();
 f.run(`state.words[0].en='embarrassed';state.words[2].en='oversleep';state.words[2].due=daily.createdAt+86400000;
 for(const days of [1,2,2,3,6])add(1,false,{at:daily.createdAt-days*86400000,lessonId:123});
 add(1,false,{at:daily.createdAt-86400000,lessonId:123,assisted:true});
 showLessonEnd()`);
 const note=()=>f.root.innerHTML.split('<details')[0];
 assert.match(note(),/embarrassed.*Четыре ошибки/);
 assert.match(note(),/oversleep.*Завтра разбудим/);
 f.run("state.words[2].due+=86400000;showLessonEnd()");
 assert.doesNotMatch(note(),/Завтра/);
 assert.equal(f.run("libraryReviewView.librarianText({...report(),goal:true}).closing.includes('цель')"),true);
});
test('multi-sentence asides can exceed 135 characters without opening details',async()=>{
 const f=librarian(),pending=f.run('ask()');
 const text='Сквозняк приоткрыл окно читального зала. Я уже собирался попросить его соблюдать тишину, но он так старательно перелистывал страницы, что пришлось выдать ему читательский билет!';
 f.run('resolveNote({feedback:'+JSON.stringify(text)+'})');await pending;
 assert.ok(f.run('note.textContent').includes(text));
});
