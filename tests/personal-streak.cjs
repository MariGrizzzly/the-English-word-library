const test=require('node:test'),assert=require('node:assert/strict');
const {fixture}=require('./helpers/application-fixture.cjs');
const idle=()=>new Promise(setImmediate);
const expectedDay='2026-12-26';
async function setup(now='2026-12-27T12:00:00'){
 const f=fixture();await idle();f.signIn();
 // Use a local-noon calendar fixture, independent of the runner's timezone.
 const realDate=Date,stamp=+new Date(now);
 f.ctx.Date=class extends realDate{constructor(...a){super(...(a.length?a:[stamp]))}static now(){return stamp}};
 f.ctx.confirm=()=>true;
 f.run(`club={id:'test-club',owner_id:'test',invite_code:'test'};page='admin';
 state.history=[{id:1,at:+new Date('2026-12-24T12:00:00'),ok:true,mode:3},{id:1,at:+new Date('2026-12-25T12:00:00'),ok:true,mode:3}];
 state.lessonDays={};state.lastDailyCompletedAt=+new Date('2026-12-25T12:00:00');
 daily={version:4,createdAt:Date.now(),queue:[{id:1,stage:'write',kind:'review'}],attempts:0};`);
 return f;
}
const json=(f,code)=>JSON.parse(f.run('JSON.stringify('+code+')'));
test('one-off owner repair counts December 26 without completing a word, chapter or goal; second click is inert',async()=>{
 const f=await setup();
 assert.equal(f.run('todayLearning().streak'),0);
 const before=json(f,'syncSnapshot()');
 let saves=0;f.ctx.testFlush=async()=>{saves++};
 f.run('flushCloud=testFlush;renderAdmin($("main"))');
 assert.match(f.main.innerHTML,/Зачесть 26 декабря/);
 assert.equal(await f.run('restorePersonalStreak26()'),true);
 assert.equal(f.run('todayLearning().streak'),3);
 assert.equal(f.run('todayLearning().total'),0);
 assert.equal(f.run('state.streakProtectedDay'),expectedDay);
 assert.deepEqual(json(f,'syncSnapshot()'),{state:{...before.state,streakProtectedDay:expectedDay},daily:before.daily});
 assert.equal(JSON.parse(f.store.get('wl-user-test')).streakProtectedDay,expectedDay);
 assert.equal(saves,1);
 assert.equal(await f.run('restorePersonalStreak26()'),false);
 assert.doesNotMatch(f.main.innerHTML,/onclick="restorePersonalStreak26/);
 f.run("state.history.push({id:1,at:Date.now(),ok:true,mode:3})");
 assert.equal(f.run('todayLearning().streak'),4);
});
test('non-owner, earlier date, existing December 26 activity and a missing prior day cannot use repair',async()=>{
 const cases=[
  f=>f.run("club.owner_id='different'"),
  f=>f.run("state.history=[{id:1,at:+new Date('2026-12-24T12:00:00'),ok:true,mode:3}]"),
  f=>f.run("state.lessonDays['2026-12-26']={fresh:[1],review:[]}"),
  f=>f.run("state.history.push({id:2,at:+new Date('2026-12-26T12:00:00'),ok:false})"),
  f=>f.run("page='home'"),
  f=>f.run("cloudReady=false")
 ];
 for(const change of cases){
  const f=await setup();change(f);const before=json(f,'syncSnapshot()');
  assert.equal(await f.run('restorePersonalStreak26()'),false);
  assert.deepEqual(json(f,'syncSnapshot()'),before);
 }
 const f=await setup('2026-12-26T12:00:00');assert.equal(await f.run('restorePersonalStreak26()'),false);
 const g=await setup();g.ctx.confirm=()=>false;assert.equal(await g.run('restorePersonalStreak26()'),false);
 assert.equal(g.run('state.streakProtectedDay'),undefined);
});
test('protected date merges across devices and is recognized as unsynced on a stale remote snapshot',async()=>{
 const f=await setup();
 f.run('var plain=syncSnapshot();var credited=syncSnapshot();credited.state.streakProtectedDay=libraryPersonalStreak.date;');
 const common=json(f,'mergeProgress(plain,plain)');
 for(const args of ['credited,plain','plain,credited','credited,credited']){
  const merged=json(f,'mergeProgress('+args+')');
  assert.deepEqual(merged,{state:{...common.state,streakProtectedDay:expectedDay},daily:common.daily});
 }
 assert.equal(f.run('hasUnsyncedProgress(credited,plain)'),true);
 assert.equal(f.run('hasUnsyncedProgress(plain,credited)'),false);
 assert.equal(f.run('hasUnsyncedProgress(credited,credited)'),false);
 f.run('state=mergeProgress(plain,credited).state');
 assert.equal(f.run('todayLearning().streak'),3);
});
test('offline failure retains local repair, does not invent activity, and reopening account can retry sync',async()=>{
 const f=await setup();
 f.ctx.testFlush=async()=>{throw Error('offline')};
 f.run('flushCloud=testFlush;var remoteBefore=syncSnapshot()');
 assert.equal(await f.run('restorePersonalStreak26()'),true);
 assert.equal(f.run('todayLearning().streak'),3);
 assert.equal(f.run('hasUnsyncedProgress(syncSnapshot(),remoteBefore)'),true);
 assert.equal(f.run('syncPending'),true);
 assert.match(f.main.innerHTML,/Синхронизация продолжится/);
 assert.equal(JSON.parse(f.store.get('wl-user-test')).streakProtectedDay,expectedDay);
 assert.equal(f.run('state.history.length'),2);
 assert.equal(f.run('state.lessonDays["2026-12-26"]'),undefined);
 f.signIn();f.run("cloudUser={id:'sister'};club={owner_id:'test'}");
 assert.equal(f.run('todayLearning().streak'),0);assert.equal(f.run('state.streakProtectedDay'),undefined);
 assert.equal(await f.run('restorePersonalStreak26()'),false);
});
