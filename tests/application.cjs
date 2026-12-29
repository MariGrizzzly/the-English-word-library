const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {fixture}=require('./helpers/application-fixture.cjs');
const idle=()=>new Promise(setImmediate);
function seedReview(f,stage='write',level=4){
 f.run("state.words[0].level="+level+";daily={version:4,queue:[{id:1,stage:"+JSON.stringify(stage)+",kind:'review'}],records:{},attempts:0,limit:12,mistakes:0,newIds:[],createdAt:Date.now(),done:[],deferred:[],ids:[1]};page='daily';showDaily()");
}
test('flow registry runs explicit order, binds this, returns promises and rejects invalid topology',async()=>{
 const context=()=>vm.createContext({});
 const c=context(),run=s=>vm.runInContext(s,c);
 run(fs.readFileSync('src/core/flows.js','utf8'));
 run("var trace=[];libraryFlow.around('outer',next=>function(v){trace.push('before');const value=next.call(this,v);trace.push('after');return value});libraryFlow.base('base',function(v){trace.push('base');return Promise.resolve(this.x+v)});libraryFlow.configure({go:['base','outer']})");
 assert.equal(await run('go.call({x:3},4)'),7);
 assert.deepEqual(Array.from(run('trace')),['before','base','after']);
 assert.throws(()=>run("libraryFlow.base('extra',()=>{})"),/already configured/);
 for(const [setup,expected] of [
  ["libraryFlow.base('a',()=>{});libraryFlow.base('a',()=>{})",/Duplicate/],
  ["libraryFlow.configure({go:['absent']})",/Missing/],
  ["libraryFlow.around('a',next=>next);libraryFlow.configure({go:['a']})",/Invalid flow order/],
  ["libraryFlow.base('a',()=>{});libraryFlow.configure({go:['a','a']})",/Repeated/],
  ["libraryFlow.base('a',()=>{});libraryFlow.base('b',()=>{});libraryFlow.configure({go:['a']})",/Unconfigured/],
 ]){const x=context();vm.runInContext(fs.readFileSync('src/core/flows.js','utf8'),x);assert.throws(()=>vm.runInContext(setup,x),expected)}
});
test('all scripts load in index order; login, home, progress, club, catalog, and admin guard',async()=>{
 const f=fixture();await idle();
 assert.equal(Object.keys(f.publicEntries).length,11);
 for(const [name,fn] of Object.entries(f.publicEntries)){assert.equal(typeof fn,'function',name);assert.equal(f.ctx[name],fn,'Public flow overwritten: '+name)}
 assert.match(f.main.innerHTML,/Войди или создай аккаунт/);
 f.run("go('words')");assert.match(f.main.innerHTML,/Войди или создай аккаунт/);
 assert.equal(f.run('page'),'home');
 f.signIn();
 for(const [page,text] of [['home','Мой читальный стол'],['stats','Мой прогресс'],['club','Клуб'],['words','Catalog Entry'],['train','Игровые книги']]){
  f.run('go('+JSON.stringify(page)+')');assert.equal(f.run('page'),page);
  assert.ok(f.main.innerHTML.includes(text));assert.equal(JSON.parse(f.routeStore.get('wl-route-v2-test')).page,page);
 }
 f.run("go('home');go('admin')");assert.equal(f.run('page'),'home');
 f.run("recoveryPending=true;render()");assert.match(f.main.innerHTML,/Восстановление пароля/);
});
test('real lesson entry, language guard, single correct answer, persisted route and resume',async()=>{
 const f=fixture();await idle();f.signIn();f.run("go('home');startDaily()");
 assert.equal(f.run('page'),'lessonPicker');
 f.run('beginSelectedLesson(lessonSelection.count,lessonSelection.review)');
 assert.equal(f.run('page'),'daily');assert.equal(f.run('daily.version'),4);assert.equal(f.run('daily.queue[0].stage'),'intro');
 seedReview(f,'write',2);
 f.ids.get('dailyResponse').value='русский';await f.run('checkDaily()');
 assert.equal(f.run('state.history.length'),0);assert.equal(f.run('daily.attempts'),0);
 f.ids.get('dailyResponse').value='whatever';await f.run('checkDaily()');await f.run('checkDaily()');
 assert.equal(f.run('state.history.length'),1);assert.equal(f.run('daily.attempts'),1);
 f.run("go('home')");assert.equal(JSON.parse(f.store.get('wl-daily-test')).attempts,1);
 assert.equal(JSON.parse(f.routeStore.get('wl-route-v2-test')).page,'home');
 f.run("daily=JSON.parse(localStorage.getItem('wl-daily-test'));startDaily()");
 assert.equal(f.run('page'),'daily');assert.equal(f.run('state.history.length'),1);assert.equal(f.run('daily.attempts'),1);
});
test('wrong answer is recorded only after the learner resolves the dispute; stale callbacks are ignored',async()=>{
 for(const accept of [false,true]){
  const f=fixture();await idle();f.signIn();seedReview(f);
  f.run("libraryAI=async()=>({correct:false,feedback:'не тот ответ'})");
  f.ids.get('dailyResponse').value='completely wrong';await f.run('checkDaily()');
  assert.equal(f.run('state.history.length'),0);assert.equal(f.run('daily.locked'),true);
  const buttons=f.ids.get('feedback').children;assert.equal(buttons.length,2);
  buttons[Number(accept)].onclick();buttons[Number(accept)].onclick();
  assert.equal(f.run('state.history.length'),1);assert.equal(f.run('daily.attempts'),1);
  assert.equal(f.run('state.history[0].ok'),accept);assert.equal(f.run('state.words[0].level')<4,!accept);
  if(accept){const html=f.ids.get('feedback').innerHTML;assert.match(html,/✓ Верно · Ответ засчитан\./);assert.equal((html.match(/Верно/gi)||[]).length,1)}
 }
 const f=fixture();await idle();f.signIn();seedReview(f);
 f.run("libraryAI=async()=>({correct:false})");f.ids.get('dailyResponse').value='wrong answer';await f.run('checkDaily()');
 const stale=f.ids.get('feedback').children[0].onclick;
 f.run("cloudUser={id:'other'}");stale();assert.equal(f.run('state.history.length'),0);
});
test('chapter completion still waits for grammar decision and writes completion only once',async()=>{
 const f=fixture();await idle();f.signIn();f.run("state.history.push({id:1,mode:'guided-write',lessonId:Date.now(),at:Date.now(),ok:true});daily={version:4,queue:[],records:{},attempts:1,limit:12,mistakes:0,newIds:[],createdAt:Date.now(),done:[1],deferred:[],ids:[1]};page='daily';window.libraryGrammarLoad=async()=>true;window.libraryGrammarPending=()=>false;showLessonEnd()");
 assert.equal(f.run('state.lastDailyCompletedAt'),undefined);
 await idle();assert.equal(f.run('daily.grammarStage'),'none');assert.equal(f.run('state.lastDailyCompletedAt'),f.run('daily.createdAt'));
 assert.match(f.main.innerHTML,/Глава завершена/);
 f.run('showLessonEnd()');assert.equal(f.run('state.lastDailyCompletedAt'),f.run('daily.createdAt'));
});

test('actual daily flow: old bank cue is repaired, skip shows answer and one Continue records once',async()=>{
 const f=fixture();await idle();f.signIn();
 f.run("state.words[0].en='oversleep';state.words[0].ru='проспать';state.words[0].level=2;daily={version:4,queue:[{id:1,stage:'situation',prompt:'Вы просыпаетесь в десять утра, а будильник звонил в семь. Какое английское слово вы используете?'}],records:{},attempts:0,limit:12,mistakes:0,newIds:[],createdAt:Date.now(),done:[],deferred:[],ids:[1]};page='daily';showDaily()");
 assert.match(f.main.innerHTML,/class="sentence-prompt"/);assert.doesNotMatch(f.main.innerHTML,/Какое английское слово/);
 f.run("var deliverExample;libraryAI=()=>new Promise(r=>deliverExample=r)");
 const pending=f.run('dailyAnswer(false)');const fb=f.ids.get('feedback');assert.match(fb.innerHTML,/oversleep — проспать/);assert.equal(f.run('daily.attempts'),0);
 const next=fb.querySelector('[data-sentence-continue]').onclick;next();next();
 assert.equal(f.run('daily.attempts'),1);assert.equal(f.run('daily.queue[0].stage'),'write');assert.equal(f.run('daily.mistakes'),0);
 f.run("deliverExample({correct:false,example:'I overslept again.'})");await pending;
 assert.equal(f.run('state.history.length'),1);assert.doesNotMatch(f.ids.get('feedback').innerHTML,/I overslept again/);
});
test('first review opens the picker, 203 due words can be reduced to 6, resume skips picker',async()=>{
 const f=fixture();await idle();f.signIn();
 f.run(`state.words=Array.from({length:203},(_,i)=>({id:i+1,en:'word'+i,ru:'слово'+i,level:2,due:0}));
 state.history=[];go('home');startDaily()`);
 assert.equal(f.run('page'),'lessonPicker');
 assert.equal(f.run('lessonSelection.review'),10);
 assert.equal(f.run('lessonSelection.max'),0);
 assert.equal(f.run('daily'),null);
 f.run('setReviewCount(6);beginSelectedLesson(lessonSelection.count,lessonSelection.review)');
 assert.equal(f.run('daily.ids.length'),6);
 const id=f.run('daily.queue[0].id');
 f.run("go('home');startDaily()");
 assert.equal(f.run('page'),'daily');
 assert.equal(f.run('daily.queue[0].id'),id);
 assert.equal(f.run('daily.ids.length'),6);
});
test('register keeps all commit links inside collapsed daily notes',()=>{
 const f=fixture();
 const html=f.run('adminChangeRegister()');
 const ids=Array.from(f.run('libraryChangeLog.flatMap(x=>[x.sha,...(x.related||[]).map(r=>r.sha)])'));
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual([...html.matchAll(/commit\/([a-f0-9]{40})/g)].map(m=>m[1]).sort(),ids.sort());
 assert.doesNotMatch(html,/<details open/);
 assert.equal((html.match(/>Подробнее<\/summary>/g)||[]).length,f.run('Object.keys(libraryChangeNotes).length'));
});
