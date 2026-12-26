// Deliberately synthetic data only. This exercises real controllers and records HTML,
// selected element mutations and learner data, not rendering/layout in a browser.
const {fixture}=require('./application-fixture.cjs');
const idle=()=>new Promise(setImmediate);
function plain(v){return JSON.parse(JSON.stringify(v))}
function homeSlots(f){
 const nodes={};
 const make=(key,tag='div')=>{
  const el=new f.main.constructor(tag);nodes[key]=el;
  el.remove=()=>{el.removed=true};el.setAttribute=(k,v)=>{el[k]=v};
  return el;
 };
 const right=make('right'),counts=make('counts'),note=make('note','p'),button=make('lessonButton','button'),ink=make('ink','button');
 const head=make('head'),incoming=make('incoming'),club=make('club'),own=make('own'),guest=make('guest'),clubButton=make('clubButton','button'),clubText=make('clubText','small'),error=make('error'),slip=make('slip'),game=make('game'),bookcase=make('bookcase'),stat1=make('stat1'),stat2=make('stat2'),stat3=make('stat3');
 const milestone=make('milestone');
 right.querySelector=s=>({'.lesson-count':counts,p:note,button, '.ink-link':ink}[s]||null);
 right.querySelectorAll=s=>s==='.ink-link'?[ink]:[];
 club.querySelector=s=>s==='button'?clubButton:null;club.querySelectorAll=s=>s==='.club-line'?[own,guest]:[];
 own.querySelector=s=>s==='small'?clubText:null;
 const orig=f.main.querySelector.bind(f.main),origAll=f.main.querySelectorAll.bind(f.main);
 f.main.querySelector=s=>({'.desk-lesson .right-leaf':right,'.desk-lesson .right-leaf button':button,'.desk-lesson .ink-link':ink,'.desk-club .club-line':own,'.desk-club':club,'.desk-head':head,'.desk-incoming':incoming,'.desk-slip':slip,'.desk-games span':game,'.bookcase':bookcase,'.error-volume span':error,'.desk-lesson':makeLesson}[s]||orig(s));
 const makeLesson=make('lesson');
 f.main.querySelectorAll=s=>s==='.desk-progress-strip .desk-stat'?[stat1,stat2,stat3]:s==='.library-milestone'?[milestone]:origAll(s);
 return ()=>Object.fromEntries(Object.entries(nodes).map(([k,e])=>[k,{markup:e.markup,text:e.textContent,disabled:!!e.disabled,removed:!!e.removed,onclick:e.onclick||null}]));
}
async function snapshots(root){
 const out={};
 const fresh=async()=>{const f=fixture(root);await idle();f.signIn();return f};
 const capture=(f,name,extra={})=>{out[name]=plain({markup:f.main.innerHTML,nav:f.nav.innerHTML,state:f.run('state'),daily:f.run('daily'),route:f.routeStore.get('wl-route-v2-test')||null,extra})};
 for(const [name,setup] of [
  ['new',''],['empty','state.words=[]'],['review','state.words.forEach(w=>{w.level=2;w.confidence=2;w.due=Date.now()-1;w.correct=2})'],
  ['done','state.words.forEach(w=>{w.level=4;w.confidence=2;w.due=Date.now()+86400000;w.correct=5});window.libraryGrammarPending=()=>false'],
  ['active',"daily={version:4,queue:[{id:1,stage:'write',kind:'review'}],records:{},newIds:[],createdAt:Date.now(),done:[],deferred:[],attempts:0,limit:8,ids:[1],reviewKind:'errors'}"],
  ['grammar',"daily={version:4,queue:[],attempts:1,grammarStage:'pending',createdAt:Date.now(),records:{},newIds:[],done:[1],deferred:[]}"]
 ]){
  const f=await fresh();f.run(setup);const slots=homeSlots(f);f.run("page='home';renderHome($('main'))");await idle();capture(f,'home-'+name,slots());
 }
 for(const [name,setup] of [
  ['stats',"state.words[0].level=4;state.words[1].level=2;state.words[2].level=1;state.words[2].wrong=3;state.words[2].correct=1;state.words[3].confidence=1;state.history=[{id:1,ok:true,mode:1,at:Date.now()},{id:2,ok:false,mode:3,at:Date.now()},{id:3,ok:true,rating:'partial',mode:3,at:Date.now()}];go('stats')"],
  ['stats-empty',"state.words=[];go('stats')"],['catalog',"go('words')"],['volume',"openTheme(0)"],['practice',"go('train')"],['picker',"showLessonPicker()"],
  ['extra-blocked',"go('extraReview')"],['extra-ready',"state.words.forEach(w=>{w.level=2;w.correct=3;w.due=Date.now()+86400000});window.libraryGrammarPending=()=>false;go('extraReview')"],
  ['errors-empty',"go('errorBook')"],['errors-active',"state.words[0].wrong=2;state.history=[{id:1,mode:'guided-write',ok:false,at:Date.now(),skill:'recall'}];go('errorBook')"]
 ]){
  const f=await fresh();f.run(setup);capture(f,name,{wordlist:f.ids.get('wordlist')?.innerHTML||'',picker:f.ids.get('lessonPlanInfo')?.textContent||''});
 }
 for(const stage of ['intro','reversecard','recognize','similar','context','cloze','story','dialogue','reading','situation','paraphrase','translation','compose','dictation','support','write','correction','relearn','listenMeaning']){
  const f=await fresh();const version=4;
  f.run(`daily={version:${version},queue:[{id:1,stage:${JSON.stringify(stage)},kind:'review',example:'Choose ___ you like.',prompt:'A short prompt',choices:[{ok:false,text:'неверно'},{ok:true,text:'что угодно'}],explanation:'A clue'}],records:{},attempts:2,limit:12,mistakes:0,newIds:[],createdAt:Date.now(),done:[],deferred:[],ids:[1]}; page='daily';showDaily()`);
  // For recovery the minimal DOM double must still expose the card by id.
  capture(f,'task-'+stage,{card:f.ids.get('introCard')?.outerHTML||'',context:f.run('contextSentence'),response:!!f.ids.get('dailyResponse')});
 }
 for(const kind of ['ordinary','extra','errors']){
  const f=await fresh();
  const root=new f.main.constructor('article');
  const orig=f.main.querySelector.bind(f.main);f.main.querySelector=s=>s==='.lesson-complete,.exercise-page'||s==='.lesson-complete'?root:orig(s);
  f.run(`daily={version:4,queue:[],records:{},attempts:4,limit:12,mistakes:1,newIds:[],createdAt:Date.now(),done:[1,2],deferred:[3],ids:[1,2,3],reviewKind:${kind==='ordinary'?'undefined':JSON.stringify(kind)},grammarStage:'complete',grammarStats:{attempts:2}};page='daily';showLessonEnd()`);
  capture(f,'end-'+kind,{root:root.innerHTML});
 }
 const g=await fresh();
 g.run(`(()=>{const original=cloud.from;cloud.from=(table)=>{if(!['grammar_rules','grammar_answers'].includes(table))return original(table);const result=table==='grammar_rules'?[{content:{id:'r1',chapter:'time',title:'At a time',explain:'Exact time',answer:['at'],examples:['Meet me ___ noon.','Start ___ seven.','Come ___ midnight.']}}]:[];const q={select:()=>q,eq:()=>q,order:()=>q,limit:()=>q,insert:()=>q,then:resolve=>Promise.resolve({data:result}).then(resolve)};return q}})();window.libraryCheckpointRefresh=async()=>true;window.libraryCheckpointSave=()=>{};window.libraryLearningEvent=()=>{};grammarOpen()`);
 capture(g,'grammar-loading');await idle();await idle();capture(g,'grammar-book');
 g.run('grammarStart()');await idle();await idle();capture(g,'grammar-intro');
 await g.run("grammarAnswer('intro')");capture(g,'grammar-choice');
 await g.run("grammarAnswer('at')");capture(g,'grammar-choice-feedback',{feedback:g.ids.get('grammarFeedback')?.innerHTML});
 g.run('grammarNext()');capture(g,'grammar-write');
 await g.run("grammarAnswer('at')");g.run('grammarNext()');capture(g,'grammar-fix');
 await g.run("grammarAnswer('at')");g.run('grammarNext()');capture(g,'grammar-complete');
 const f=await fresh();
 f.run(`club={id:'sample',invite_code:'synthetic'};window.librarySecretClubData=()=>{};window.libraryAwardsUpdate=()=>{};window.libraryPaintShelves=()=>{};window.libraryAwardState=()=>({isNew:id=>id==='01'});cloud.rpc=async name=>name==='library_club_dashboard'?{data:{total:60,today:'2026-01-01',members:[{id:'test',name:'Reader <A>',stages:{new:10,learning:20,first:5,repeat:10,mastered:15},days:[{activity_date:'2026-01-01',started:3,attempts:12,correct:10,completed:3,practiced:6,last_answer:Date.now()}],addedTotal:3},{id:'sister',name:'Reader B',stages:{new:20,learning:10,first:10,repeat:15,mastered:5},days:[{activity_date:'2025-12-31',started:2,attempts:3,correct:2,completed:1,practiced:2}],addedTotal:2}]}}:{data:[{id:'test',date:'2026-01-01',grammar:2,lessons:1}]};page='club';renderClub($('main'))`);
 capture(f,'club-loading');await idle();await idle();
 capture(f,'club-loaded');f.run("clubJournalPeriod('all');clubActivityPeriod('30');clubActivityDay('2026-01-01')");capture(f,'club-filtered');
 f.run("page='home'");const slots=homeSlots(f);f.run("renderHome($('main'))");await idle();capture(f,'club-preview',slots());
 return out;
}
module.exports={snapshots};
