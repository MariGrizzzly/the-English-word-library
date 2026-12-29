const test=require('node:test');
const assert=require('node:assert/strict');
const {fixture}=require('./helpers/application-fixture.cjs');
async function setup(){
 const f=fixture();
 await new Promise(setImmediate);
 f.signIn();
 f.run(`state.words=state.words.slice(0,1);state.words[0].level=2;
 state.history=[];daily={version:4,createdAt:100,queue:[{id:1,stage:'write'}],attempts:0};
 syncedSignature=currentSignature();syncPending=false;`);
 return f;
}
test('one full serialization per changed answer with and without a pending upload',async()=>{
 for(const pending of [true,false]){
  const f=await setup();
  f.run(`daily=null;state.words[0].due=0;beginSelectedLesson(0);
   syncedSignature=currentSignature();syncPending=${pending};
   let encoded=0,decoded=0;
   const encode=JSON.stringify,decode=JSON.parse;
   JSON.stringify=(x,...a)=>{if(x===state||x?.state?.history)encoded++;return encode(x,...a)};
   JSON.parse=(x,...a)=>{if(typeof x==='string'&&x.includes('"history"'))decoded++;return decode(x,...a)};
   finishAdaptive(true);JSON.stringify=encode;JSON.parse=decode`);
  assert.equal(f.run('encoded'),1);
  assert.equal(f.run('decoded'),0);
  assert.equal(f.run('syncPending'),true);
  assert.equal(JSON.parse(f.store.get('wl-user-test')).history.length,1);
  assert.equal(JSON.parse(f.store.get('wl-daily-test')).attempts,1);
  assert.equal([...f.timers.values()].filter(t=>t.delay===350).length,1);
 }
});
test('unchanged saves stay clean, changes in either object survive including escaped text',async()=>{
 const f=await setup();
 f.ctx.special='тень " }, "daily": null\n\\🦊';
 f.run('state.words[0].notes=special;state.unset=undefined;state.values=[NaN,null];syncedSignature=currentSignature();save();persistDaily()');
 assert.equal(f.run('syncPending'),false);
 assert.equal(JSON.parse(f.store.get('wl-user-test')).words[0].notes,f.ctx.special);
 f.run('daily.attempts++;save()');
 assert.equal(f.run('syncPending'),true);
 f.run("syncedSignature=currentSignature();syncPending=false;state.words[0].notes+='!';persistDaily()");
 assert.equal(f.run('syncPending'),true);
 f.run('syncedSignature=currentSignature();syncPending=false;daily=null;persistDaily()');
 assert.equal(f.run('syncPending'),true);
 assert.equal(f.store.get('wl-daily-test'),'null');
});
test('offline retry retains the lesson and sends new answers only once',async()=>{
 const f=await setup();
 f.run(`const sent=[];
 cloud.from=()=>{throw Error('offline')};
 state.history.push({id:1,ok:true,at:102,mode:'guided-write'});
 daily.attempts++;save();persistDaily();`);
 await assert.rejects(f.run('flushCloud()'),/offline/);
 assert.equal(f.run('syncPending'),true);
 assert.equal(JSON.parse(f.store.get('wl-daily-test')).attempts,1);
 assert.ok([...f.timers.values()].some(x=>x.delay===5000));
 f.run(`cloud.from=table=>({
  upsert:async rows=>{sent.push(...rows);return {data:[]}},
  select(){return this},eq(){return this},order(){return this},range:async()=>({data:[]}),
  maybeSingle:async()=>({data:null}),insert:async()=>({data:[]})
 })`);
 await f.run('flushCloud()');
 await f.run('flushCloud()');
 assert.equal(f.run('sent.length'),1);
 assert.equal(f.run('syncPending'),false);
 assert.equal(f.run('daily.attempts'),1);
 assert.equal(f.run('state.history.length'),1);
});
test('a second answer during upload is neither overwritten nor marked synced',async()=>{
 const f=await setup();
 f.run(`page='daily';const uploads=[];let release;
 sendJournal=async()=>{};readJournal=async(user,s)=>s;
 cloud.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),
 insert:async row=>{uploads.push(row);if(uploads.length===1)await new Promise(r=>release=r);return {data:[]}}});
 state.history.push({at:1,id:1,ok:true});daily.attempts=1;save();persistDaily()`);
 const pending=f.run('flushCloud()');
 await new Promise(setImmediate);
 f.run("state.history.push({at:2,id:1,ok:false});daily.attempts++;save();persistDaily();release()");
 await pending;
 assert.equal(f.run('uploads[0].data.state.history.length'),1);
 assert.equal(f.run('uploads[0].data.daily.attempts'),1);
 assert.notEqual(f.run('cloudStatus'),'Сохранено в облаке');
 assert.equal(f.run('syncPending'),true);
 await f.run('flushCloud()');
 assert.equal(f.run('uploads[1].data.state.history.length'),2);
 assert.equal(f.run('uploads[1].data.daily.attempts'),2);
 assert.equal(f.run('syncPending'),false);
});
test('conflict retries merge both devices without doubling shared answers',async()=>{
 const f=await setup();
 f.run(`const shared={id:1,at:1,ok:true},writes=[];
 state.history=[shared,{id:1,at:2,ok:false}];daily.attempts=1;
 sendJournal=async()=>{};readJournal=async(user,s)=>s;
 const remote=syncSnapshot();remote.state.history=[shared,{id:1,at:3,ok:true}];remote.daily.attempts=2;
 cloud.from=()=>({eq(){return this},select(){return this},update(row){writes.push(row);return this},
 maybeSingle:async()=>({data:{data:writes.length?remote:{...remote,state:{...remote.state,history:[shared]}},updated_at:'revision'}}),
 then(resolve){resolve({data:writes.length===1?[]:[{user_id:'test'}]})}});
 save();persistDaily()`);
 await f.run('flushCloud()');
 assert.equal(f.run('writes.length'),2);
 assert.equal(f.run('state.history.map(x=>x.at).join()'),'1,2,3');
 assert.equal(f.run('daily.attempts'),2);
 assert.equal(f.run('syncPending'),false);
});
test('a late save result cannot replace a different account',async()=>{
 const f=await setup();
 f.run(`let release;sendJournal=async()=>{};readJournal=async(user,s)=>s;
 cloud.from=()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),
 insert:async()=>{await new Promise(r=>release=r);return {data:[]}}});
 daily.attempts=1;persistDaily()`);
 const pending=f.run('flushCloud()');
 await new Promise(setImmediate);
 f.run("cloudUser={id:'second'};state=seedState();daily=null;syncPending=true;release()");
 await pending;
 assert.equal(f.run('daily'),null);
 assert.equal(f.run('syncPending'),true);
 assert.equal(f.store.has('wl-daily-second'),false);
});

test('reload after an offline ungraded change keeps the lesson, hint, note, word and selection',async()=>{
 const f=await setup();
 f.run(`const account=syncSnapshot();personalRevision='before';
 daily.attempts++;daily.queue[0].stage='warmup';daily.queue[0].hintLevel=1;
 state.words[0].notes='changed';state.words.push({id:42,en:'sparrow',ru:'воробей'});
 state.packPicker={one:{updatedAt:2}};save();persistDaily();
 render=()=>{};cloud.channel=()=>({on(){return this},subscribe(){return this}});
 let saved;
 cloud.from=table=>({
  select(){return this},eq(){return this},order(){return this},range:async()=>({data:[]}),
  maybeSingle:async()=>({data:table==='library_state'?{data:account,updated_at:'before'}:null}),
  update(row){saved=row.data;return this},upsert:async()=>({data:[]}),
  then(resolve){resolve({data:table==='library_state'?[{user_id:'test',updated_at:'after'}]:[]})}
 });`);
 assert.equal(f.store.get('wl-pending-test'),'before');
 await f.run("loadAccount({id:'test'})");
 assert.equal(f.run("saved.daily.queue[0].stage"),'warmup');
 assert.equal(f.run("saved.state.words[0].notes"),'changed');
 assert.equal(f.run("saved.state.words[1].en"),'sparrow');
 assert.equal(f.run("saved.state.packPicker.one.updatedAt"),2);
 assert.equal(f.store.has('wl-pending-test'),false);
 f.run("daily.queue[0].hintLevel=2;persistDaily();account.daily=saved.daily;personalRevision='before';localStorage.setItem('wl-pending-test','before');cloud.removeChannel=async()=>{}");
 await f.run("loadAccount({id:'test'})");
 assert.equal(f.run("saved.daily.queue[0].hintLevel"),2);
});
test('full local storage does not stop grading and the answer still reaches the server',async()=>{
 const f=await setup();
 f.run(`daily=null;state.words[0].due=0;beginSelectedLesson(0);page='daily';
 localStorage.setItem=()=>{throw Error('QuotaExceededError')};
 let sent;cloud.from=()=>({select(){return this},eq(){return this},order(){return this},
 range:async()=>({data:[]}),upsert:async()=>({data:[]}),maybeSingle:async()=>({data:null}),
 insert:async row=>{sent=row.data;return {data:[]}}});
 finishAdaptive(true)`);
 assert.equal(f.run('syncPending'),true);
 assert.match(f.run('cloudStatus'),/Не удалось сохранить/);
 await f.run('flushCloud()');
 assert.equal(f.run('sent.state.history.length'),1);
 assert.equal(f.run('sent.daily.attempts'),1);
 assert.equal(f.run('syncPending'),false);
});
test('quiet timer checks only revision, only changed versions trigger full reads',async()=>{
 const f=await setup();
 f.run(`render=()=>{};const fields=[],other=syncSnapshot();let revision='a';page='account';
 readJournal=async(u,s)=>s;
 cloud.from=()=>({select(cols){fields.push(cols);this.cols=cols;return this},eq(){return this},
 async maybeSingle(){return {data:{updated_at:revision,data:this.cols==='updated_at'?undefined:JSON.parse(JSON.stringify(other))}}}})`);
 await f.run('refreshPersonalProgress()');
 await f.run('pollPersonalProgress()');
 assert.equal(f.run('fields.join("|")'),'data,updated_at|updated_at');
 f.run("revision='b';other.daily.attempts=3;other.state.history.push({id:1,at:Date.now(),mode:'guided-write',ok:true})");
 await f.run('pollPersonalProgress()');
 assert.equal(f.run('daily.attempts'),3);
 assert.equal(f.run('state.history.length'),1);
 await f.run('pollPersonalProgress()');
 assert.equal(f.run('fields.at(-1)'),'updated_at');
 assert.equal(f.run('state.history.length'),1);
});
test('only warnings stay visible in the header',async()=>{
 const f=await setup();
 f.run("const indicator={};paintSyncWarning(indicator,'Сохранено в облаке')");
 assert.equal(f.run('indicator.hidden'),true);
 f.run("paintSyncWarning(indicator,'Нет сети · сохранено на устройстве')");
 assert.equal(f.run('indicator.hidden'),false);
});
test('an example word uses its own sentence, adds once and keeps the current lesson',async()=>{
 const f=await setup();
 f.run(`$('main').innerHTML='<div id="lookupPanel"></div>';club={id:'mock'};
 let lookup;libraryAI=async(kind,data)=>{lookup=data;return {en:'sparrow',ru:'воробей'}};
 flushCloud=async()=>{};showWordAddedToast=()=>{};
 lookupFromText({dataset:{word:'sparrow'},closest:()=>({textContent:'A sparrow pecks seeds.'})})`);
 await new Promise(setImmediate);
 assert.equal(f.run('lookup.sentence'),'A sparrow pecks seeds.');
 f.run("$('lookupTranslation').value='воробей'");
 await f.run('addLookupWord()');
 await f.run('addLookupWord()');
 assert.equal(f.run("state.words.filter(w=>w.en==='sparrow').length"),1);
 assert.equal(f.run('daily.attempts'),0);
 assert.equal(f.run('daily.queue[0].stage'),'write');
});
test('phone to laptop and back with a shared cloud snapshot, no duplicate answers',async()=>{
 const phone=await setup(),laptop=await setup();
 let row={data:JSON.parse(phone.run('currentSignature()')),updated_at:'initial'},version=0;
 for(const f of [phone,laptop]){
  f.ctx.readRemote=()=>JSON.parse(JSON.stringify(row));
  f.ctx.commitRemote=(next,expected)=>{
   if(expected!==row.updated_at)return [];
   row={data:JSON.parse(JSON.stringify(next.data)),updated_at:'v'+(++version)};
   return [{user_id:'test',updated_at:row.updated_at}];
  };
  f.run(`page='home';render=()=>{};
   cloud.from=table=>({select(){return this},eq(k,v){if(k==='updated_at')this.expected=v;return this},
    order(){return this},range:async()=>({data:[]}),upsert:async()=>({data:[]}),
    maybeSingle:async()=>({data:readRemote()}),update(next){this.next=next;return this},
    then(resolve){resolve({data:commitRemote(this.next,this.expected)})}
   })`);
  await f.run('refreshPersonalProgress()');
 }
 for(const [sender,receiver] of [[phone,laptop],[laptop,phone]]){
  await sender.run("daily.attempts++;state.history.push({at:daily.attempts,id:1,mode:'guided-write',ok:true});save();persistDaily();flushCloud()");
  await receiver.run('pollPersonalProgress()');
  assert.equal(receiver.run('daily.attempts'),version);
  assert.equal(receiver.run('state.history.length'),version);
 }
 assert.equal(version,2);
});
test('snapshot commits level, answer and lesson before the redundant journal, interrupted copy retries',async()=>{
 const f=await setup();
 f.run(`let server=null,fail=true;const copies=[];
 state.words[0].level=4;const event={id:1,at:400,ok:false,mode:'guided-write'};
 mastery.lapse(state.words[0],event);state.history=[event];daily.attempts=1;
 cloud.from=table=>({select(){return this},eq(){return this},order(){return this},
 range:async()=>({data:[]}),maybeSingle:async()=>({data:server}),
 insert:async row=>{server=row;return {data:[]}},update(row){server=row;return this},
 then(resolve){resolve({data:[{updated_at:server.updated_at}]})},
 upsert:async rows=>{if(!server)throw Error('journal before snapshot');if(fail)throw Error('interrupted');copies.push(...rows);return {data:[]}}});
 save();persistDaily()`);
 await assert.rejects(f.run('flushCloud()'),/interrupted/);
 assert.equal(f.run('server.data.state.words[0].level'),2);
 assert.equal(f.run('server.data.daily.attempts'),1);
 assert.equal(f.run('server.data.state.history.length'),1);
 assert.equal(f.run('syncPending'),true);
 await f.run('fail=false;flushCloud()');
 assert.equal(f.run('copies.length'),1);
 assert.equal(f.run('server.data.state.history.length'),1);
 assert.equal(f.run('syncPending'),false);
});
test('recover only a missing latest mastery loss and never replay over a later answer',async()=>{
 const f=await setup();
 f.run(`state.words[0].level=4;
 const loss={id:1,at:400,ok:false,mode:'guided-write',lapse:true,demoted:true};
 cloud.from=table=>({select(){return this},eq(){return this},order(){return this},
 range:async()=>({data:table==='library_answer_events'?[{event_key:journalKey(loss),payload:loss}]:[]})})`);
 const next=await f.run("readJournal('test',syncSnapshot())");
 assert.equal(next.state.words[0].level,2);
 assert.equal(next.state.words[0].due,86400400);
 assert.equal(f.run('state.words[0].level'),4);
 f.run("state.history=[{id:1,at:500,mode:'guided-write',ok:true}]");
 assert.equal((await f.run("readJournal('test',syncSnapshot())")).state.words[0].level,4);
});
