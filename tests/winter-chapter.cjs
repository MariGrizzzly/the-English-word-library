const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const script=path=>fs.readFileSync(path,'utf8');
const {fixtureFlows}=require('./helpers/flow-fixture.cjs');
const flow=script('src/design/views/lesson.js')+'\n'+script('src/learning/lesson-flow.js');
const merge=script('src/learning/personal-streak.js')+'\n'+script('src/sync/merge.js');
const createdAt=Date.parse('2026-12-25T09:00:00Z'), completedAt=createdAt+120000;
function lesson(overrides={}){
 return {createdAt,completedAt,queue:[],attempts:5,grammarStage:'complete',...overrides};
}
function fixture(d){
 let saves=0,ends=0,historyReads=0,persisted=0;
 const ctx={cloudUser:{id:'a'},cloudReady:true,page:'daily',daily:d,state:{},console,
  showLessonEnd(){ends++},startDaily(){},renderHome(){},renderNav(){},rememberRoute(){},
  persistDaily(){persisted++},save(){saves++},libraryCompletionTime(d){historyReads++;d.completedAt=completedAt;return completedAt},
  $(){return {innerHTML:''}},libraryGrammarLoad:async()=>true,libraryGrammarPending:()=>false,libraryGrammarIntegrated(){},
 };
 ctx.window=ctx;
 vm.createContext(ctx);fixtureFlows(ctx,flow);
 return {ctx,counts:()=>({saves,ends,historyReads,persisted})};
}
test('ordinary completion is saved once, survives restart and is not reset by extra review',()=>{
 const {ctx,counts}=fixture(lesson());
 ctx.showLessonEnd();ctx.showLessonEnd();
 assert.equal(ctx.state.lastDailyCompletedAt,completedAt);
 assert.deepEqual(counts(),{saves:1,ends:2,historyReads:0,persisted:0});
 ctx.daily=lesson({createdAt:completedAt+100,completedAt:completedAt+500,reviewKind:'extra'});
 ctx.showLessonEnd();
 assert.equal(ctx.state.lastDailyCompletedAt,completedAt);
 assert.equal(counts().saves,1);
});
test('unfinished vocabulary, pending grammar, errors, empty lesson and signed-out user do not light tree',()=>{
 for(const data of [lesson({queue:[{id:1}]}),lesson({grammarStage:'pending'}),lesson({grammarStage:undefined}),lesson({reviewKind:'errors'}),lesson({attempts:0,grammarOnly:true,grammarStats:{attempts:0}}),lesson({completedAt:createdAt-1})]){
  const {ctx}=fixture(data);
  assert.equal(ctx.libraryFinishedChapterTime(data),0);
 }
 const {ctx,counts}=fixture(lesson({grammarStage:'pending'}));
 ctx.showLessonEnd();assert.equal(counts().saves,0);
 ctx.daily=lesson();ctx.cloudUser=null;ctx.showLessonEnd();assert.equal(counts().saves,0);
});
test('no-grammar and integrated grammar completion mark the actual end; grammar-only also qualifies',async()=>{
 const a=fixture(lesson({grammarStage:undefined,completedAt:undefined}));
 a.ctx.showLessonEnd();await new Promise(r=>setImmediate(r));
 assert.equal(a.ctx.daily.grammarStage,'none');
 assert.equal(a.ctx.state.lastDailyCompletedAt,completedAt);
 assert.equal(a.counts().historyReads,1);
 const b=fixture(lesson({grammarStage:'pending',attempts:0,grammarOnly:true}));
 assert.equal(b.ctx.libraryCompleteIntegratedGrammar({owner:'a',lessonId:createdAt,lessonAttempts:3,lessonCorrect:3,completedAt}),true);
 assert.equal(b.ctx.state.lastDailyCompletedAt,completedAt);
});
test('merge preserves newest daily completion across devices, including recovery from a stale remote snapshot',()=>{
 const ctx=vm.createContext({loadAccount(){},document:{addEventListener(){}},window:{addEventListener(){}},setInterval(){}});
 vm.runInContext(merge,ctx);
 const snap=(stamp,daily=null)=>({state:{words:[],history:[],...(stamp?{lastDailyCompletedAt:stamp}:{})},daily});
 const old=snap(), latest=snap(completedAt,lesson()), earlier=snap(createdAt);
 assert.equal(ctx.mergeProgress(latest,old).state.lastDailyCompletedAt,completedAt);
 assert.equal(ctx.mergeProgress(old,latest).state.lastDailyCompletedAt,completedAt);
 assert.equal(ctx.mergeProgress(latest,earlier).state.lastDailyCompletedAt,completedAt);
 assert.equal(ctx.mergeProgress(earlier,latest).state.lastDailyCompletedAt,completedAt);
 assert.equal(ctx.hasUnsyncedProgress(latest,old),true);
 assert.equal(ctx.hasUnsyncedProgress(earlier,latest),false);
 assert.equal('lastDailyCompletedAt' in ctx.mergeProgress(old,old).state,false);
});
