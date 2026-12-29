/* Extra chapters and the error book share the daily lesson queue and personal knowledge profile. */
function installLibraryReviewScreens(){
 const K=libraryKnowledge,R=libraryKnowledgeRuntime;
 let choice='smart',amount=10,choiceOwner='';
 const form=n=>n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов';
 const planned=()=>{const p=learningPools();return p.fresh.length+p.review.length>0};
 const available=()=>R.profiles();
 const canExtra=()=>!activeDaily()&&!planned()&&!window.libraryGrammarPending?.()&&available().length>0;
 const choose=(kind,n)=>K.selection(available(),kind,n);
 function startReview(kind,n){
  if(!cloudReady||!cloudUser)return;
  if(activeDaily()||daily?.grammarStage==='pending')return startDaily();
  if(kind!=='errors'&&!canExtra()){if(planned())return startDaily();render();return}
  const picked=choose(kind,n),ids=picked.map(p=>p.word.id);
  if(!ids.length){render();return}
  clearTimeout(advanceTimer);session=null;
  // Preserve a previously completed chapter before an extra review replaces daily.
  libraryRecordFinishedChapter(daily);
  const plan={ids,newIds:[],queue:ids.map(id=>({id,kind:'review'}))};
  daily={...plan,version:LADDER_VERSION,reviewKind:kind==='errors'?'errors':'extra',reviewCollection:kind,done:[],deferred:[],records:{},mistakes:0,attempts:0,locked:false,limit:ladderBudget(plan),createdAt:Date.now(),selected:true};
  persistDaily();page='daily';renderNav();showDaily();rememberRoute();
 }
 window.libraryExtraStart=()=>startReview(choice,amount);
 window.libraryErrorsStart=()=>startReview('errors',10);
 function updatePicker(){
  const p=choose(choice,amount),count=$('extraCount'),start=$('extraBegin');
  if(count)count.textContent=p.length?'В подборке '+p.length+' '+form(p.length):'Пока нет слов для этой подборки — попробуй умное повторение';
  if(start)start.disabled=!p.length;
  document.querySelectorAll('[data-extra-amount]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.extraAmount)===amount)));
 }
 window.libraryReviewChoice=v=>{if(['smart','recent','memory'].includes(v)){choice=v;updatePicker()}};
 window.libraryReviewAmount=v=>{if([5,10,20].includes(Number(v))){amount=Number(v);updatePicker()}};
 function renderExtra(m){
  if(choiceOwner!==cloudUser?.id){choiceOwner=cloudUser?.id;choice='smart';amount=10}
  if(!canExtra()){
   m.innerHTML=libraryReviewView.blocked(activeDaily(),planned());return;
  }
  m.innerHTML=libraryReviewView.extra(choice,amount);
  updatePicker();
 }
 function renderErrors(m){
  const ps=available(),active=K.rank(ps.filter(p=>p.active.length)),resolved=ps.filter(p=>p.ever&&!p.active.length).length;
  const counts=Object.entries(K.labels).map(([k,label])=>({label,count:active.filter(p=>p.active.some(b=>b.key===k)).length})).filter(x=>x.count>0);
  const max=Math.max(1,...counts.map(x=>x.count)),n=active.length,verb=n%10===1&&n%100!==11?'сопротивляется':'сопротивляются';
  m.innerHTML=libraryReviewView.errors({n,counts,max,verb,active:activeDaily()});
 }

 libraryFlow.around("learning/review:review-route",(oldRender)=>function(){
  if(!restoringRoute&&cloudReady&&cloudUser&&!checkingEntrance&&!recoveryPending&&['extraReview','errorBook'].includes(page)){
   document.body.classList.remove('library-locked');renderNav();
   const m=$('main');if(page==='extraReview')renderExtra(m);else renderErrors(m);
   rememberRoute();return;
  }
  return oldRender();
 });
 openErrors=function(){go('errorBook')};
 const oldStart=start;
 start=function(mode,scope){if(Number(mode)===10)return openErrors();return oldStart(mode,scope)};

 libraryFlow.around("learning/review:extra-review-start",(oldDailyStart)=>function(){if(!activeDaily()&&!planned()&&window.libraryGrammarPending?.())return window.libraryGrammarResume();if(canExtra())return go('extraReview');return oldDailyStart()});

 libraryFlow.around("learning/review:review-home",oldHome=>function(m){
  oldHome(m);
  const ps=available();libraryHomeView.errorCount(m,ps.filter(p=>p.active.length).length);
  const right=libraryHomeView.lesson(m);if(!right||daily?.grammarStage==='pending')return;
  if(activeDaily()){libraryHomeView.reviewResume(right,daily.reviewKind);return}
  const pools=learningPools();
  if(!pools.fresh.length&&pools.review.length){libraryHomeView.reviewOnly(m,right,pools.review.length);return}
  if(!pools.fresh.length&&!pools.review.length){
   libraryHomeView.complete(m,right,ps.length?libraryReviewView.complete():libraryReviewView.emptyLibrary());
   const uid=cloudUser?.id;window.libraryGrammarLoad?.().then(ok=>{
    if(ok&&page==='home'&&cloudUser?.id===uid&&right.isConnected&&daily?.grammarStage!=='pending'&&window.libraryGrammarPending?.())libraryHomeView.grammarReady(right);
   });
  }
 });

 libraryFlow.around("learning/review:extra-review-end",(oldEnd)=>function(){
  oldEnd();
  const root=$('main').querySelector('.lesson-complete,.exercise-page');if(!root)return;
  const d=daily,p=learningPools(),remaining=p.fresh.length+p.review.length;
  root.classList.add('lesson-complete');
  const recap=d?.createdAt&&!d.queue?.length?libraryChapterRecap(d,state.words,R.events,lessonLedger(),localDay,DAILY_GOAL):null;
  root.innerHTML=libraryReviewView.end({recap,reviewKind:d?.reviewKind,remaining,available:remaining?false:available().length,grammar:d?.grammarStats,attempts:d?.attempts,count:d?.done?.length||0,deferred:d?.deferred?.length||0});
  if(recap)void libraryLibrarian.write(root,d,recap);
 });

 libraryFlow.around("learning/review:review-progress",(oldStats)=>function(m){
  oldStats(m);
  const head=[...m.querySelectorAll('h2')].find(x=>x.textContent.trim()==='Слова, которым нужно больше внимания');if(!head)return;
  let next=head.nextElementSibling;while(next&&next.tagName!=='H2'&&!next.classList.contains('practice-stat-detail')){const old=next;next=next.nextElementSibling;old.remove()}
  const items=K.rank(available().filter(p=>p.active.length)).slice(0,8);
  head.insertAdjacentHTML('afterend',libraryReviewView.attention(items.map(p=>({en:p.word.en,ru:p.word.ru,labels:p.active.map(b=>K.labels[b.key]).join(', '),reviewLabel:nextReviewLabel(p.word)}))));
 });
}
installLibraryReviewScreens();

