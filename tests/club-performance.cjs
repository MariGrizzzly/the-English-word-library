// Run from the repository root with node --test tests/club-performance.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {fixtureFlows}=require('./helpers/flow-fixture.cjs');

function fixture() {
  const calls = [], writes = [], errors = [];
  let tick;
  const records = [];
  const ctx = {
    console: {warn: (...args) => errors.push(args)}, performance, setTimeout,
    document: {hidden: false, addEventListener(){}, querySelector(){return null}, getElementById(){return null}},
    setInterval(fn, ms){ if(ms===25000) tick=fn },
    cloudUser: {id:'a'}, club:{id:'pair'}, cloudReady:true, session:null, page:'home',
    state: {history:[], words:[]}, showLessonEnd(){}, renderStats(){},
    libraryAwardPopup:{discard(){}, canOpen(){return false}, seen(){return false}},
    cloud: {from(table){
      calls.push(table);
      return {
        select(){return this}, eq(){return Promise.resolve({data:[]})},
        gte(){return table==='library_learning_events'?this:Promise.resolve({data:[]})},
        order(){return this}, range(i,j){return Promise.resolve({data:records.slice(i,j+1)})},
        upsert(batch){writes.push(...batch);return {select:async()=>({data:[]})}}
      };
    }}
  };
  ctx.window=ctx;
  vm.createContext(ctx);
  fixtureFlows(ctx,['secret-catalog','ordinary-catalog','secret-event-rules','secret-awards'].map(file=>fs.readFileSync('src/club/'+file+'.js','utf8')).join('\n'));
  return {ctx,calls,writes,errors,records,tick};
}
function event(user_id,time){
  return {user_id,kind:'answer',occurred_at:new Date(time).toISOString(),payload:{word_id:1,correct:true,mode:3}};
}
const base=Date.parse('2026-12-14T20:59:59Z');
const dashboard={members:['a','b'].map(id=>({id,days:[],stages:{}}))};

test('Moscow midnight, duplicate attempts, personal and joint streaks, late events',()=>{
  const {ctx}=fixture();
  const events=[event('a',base),event('a',base),event('b',base),event('a',base+1000),
    event('b',base+1000),event('a',base+86401000)];
  const personal=ctx.libraryOrdinaryCatalog.filter(a=>a.id.startsWith('ordinary-p-streak'));
  const joint=ctx.libraryOrdinaryCatalog.filter(a=>a.id.startsWith('ordinary-c-streak'));
  const snapshot={events};
  assert.equal(joint.length,14);
  for(const rule of joint)assert.equal(rule.value(snapshot),2);
  for(const rule of personal)assert.equal(rule.value(snapshot),3);
  const updated={events:[...events,event('b',base+86401000)]};
  assert.equal(joint[0].value(updated),3);
  assert.equal(joint[0].value(snapshot),2);
  assert.equal(joint[0].value({events:[]}),0);
});

test('a late club response defers work during a lesson and resumes when idle',async()=>{
  const {ctx,calls,records,writes,errors,tick}=fixture();
  for(let i=0;i<750;i++)for(const id of ['a','b'])records.push(event(id,base+i*60000));
  ctx.librarySecretClubData(dashboard);
  ctx.page='daily';
  await new Promise(setImmediate);
  assert.equal(calls.length,1);
  assert.equal(writes.length,0);
  assert.ok(!ctx.libraryOrdinaryContexts);
  ctx.page='home';
  tick();
  for(let n=0;n<200&&!writes.length&&!errors.length;n++)await new Promise(r=>setTimeout(r,10));
  assert.deepEqual(errors,[]);
  assert.equal(ctx.libraryOrdinaryContexts.c.events.length,1500);
  assert.ok(writes.length>0);
  assert.equal(new Set(writes.map(r=>r.award_id)).size,writes.length);
});

test('no heavy scan while typing or while hidden',async()=>{
  const {ctx,calls}=fixture();
  ctx.document.activeElement={matches:()=>true};
  await ctx.libraryScanNewAwards();
  ctx.document.activeElement=null;
  ctx.document.hidden=true;
  await ctx.libraryScanNewAwards();
  assert.equal(calls.length,0);
});

test('club refresh keeps current state visible, preserves progress and skips redundant page renders',async()=>{
  let renders=0, fail=false;
  const cloud={from(table){
    return {
      select(){return this},eq(field){
        if(field==='club_id'&&table==='library_members')return Promise.resolve(fail?{error:new Error('offline')}:{data:[{user_id:'a'}]});
        return this;
      },
      maybeSingle:async()=>({data:{club_id:'pair'}}),
      single:async()=>({data:{id:'pair',owner_id:'a'}}),
      order:async()=>({data:[{word_id:1,en:'updated',ru:'новый'}]})
    };
  }};
  const ctx=vm.createContext({
    state:{words:[{id:1,en:'old',level:4},{id:2,en:'local'}]},daily:null,
    page:'club',location:{search:''},URLSearchParams,document:{addEventListener(){}},
    window:{supabase:{createClient:()=>cloud}},renderNav(){},renderHome(){},render(){renders++},
    go(){},setInterval(){},clearTimeout(){}
  });
  const run=source=>vm.runInContext(source,ctx);
  fixtureFlows(ctx,['sync/account-base','club/setup'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n'));
  run("cloudUser={id:'a'};cloudReady=true;club={id:'pair'};flushCloud=async()=>{};");
  const pending=run("loadClub()");
  assert.equal(run("club.id"),'pair');
  await pending;
  assert.equal(ctx.state.words[0].level,4);
  assert.equal(ctx.state.words[0].en,'updated');
  assert.equal(ctx.state.words[1].en,'local');
  await run('syncClubView()');
  assert.equal(renders,0);
  fail=true;
  const previous=ctx.state.words;
  await run('syncClubView()');
  assert.equal(ctx.state.words,previous);
  assert.equal(run('club.id'),'pair');
  assert.equal(run('clubLoadError'),'offline');
});
