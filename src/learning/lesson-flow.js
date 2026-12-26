/* One ordinary chapter: vocabulary -> due grammar -> one completion. */
// Only the fully finished ordinary chapter lights the seasonal daily tree.
function libraryChapterFinished(d){
 return !!(Number.isFinite(d?.createdAt)&&d.createdAt>0&&!d.reviewKind&&Array.isArray(d.queue)&&!d.queue.length&&['complete','none'].includes(d.grammarStage)&&(d.attempts>0||d.grammarStats?.attempts>0));
}
function libraryFinishedChapterTime(d){
 return libraryChapterFinished(d)&&Number.isFinite(d.completedAt)&&d.completedAt>=d.createdAt?d.completedAt:0;
}
function libraryRecordFinishedChapter(d){
 if(!cloudUser||!cloudReady||!libraryChapterFinished(d))return;
 try{
  const at=libraryFinishedChapterTime(d)||libraryCompletionTime(d);
  if(Number.isFinite(at)&&at>=d.createdAt&&at>(Number(state.lastDailyCompletedAt)||0)){
   state.lastDailyCompletedAt=at;save();
  }
 }catch(e){console.warn('Daily completion marker',e)}
}
(function(){
 const previousResume=window.libraryGrammarResume;
 let end;
 const eligible=d=>!!(d?.createdAt&&!d.reviewKind&&Array.isArray(d.queue)&&!d.queue.length&&(d.attempts>0||d.grammarOnly));
 const pending=()=>eligible(daily)&&daily.grammarStage==='pending';
 let checking=null;
 function transition(text,actions=''){
  $('main').innerHTML='<div class="exercise-shell"><article class="page exercise-page"><h1 class="page-title">Продолжаем урок</h1><p>'+text+'</p>'+actions+'</article></div>';
 }
 function finishWithoutGrammar(d){
  if(page!=='daily'||daily?.createdAt!==d.createdAt)return;
  daily.grammarStage='none';persistDaily();libraryRecordFinishedChapter(daily);end();
 }
 window.librarySkipUnavailableGrammar=()=>{if(eligible(daily))finishWithoutGrammar(daily)};
 libraryFlow.around("learning/lesson-flow:grammar-integration",next=>{end=next;return function(){
  const d=daily,uid=cloudUser?.id;
  if(!eligible(d)||!uid||['complete','none'].includes(d.grammarStage)){libraryRecordFinishedChapter(d);return end.apply(this,arguments)}
  if(pending())return window.libraryGrammarIntegrated(d.createdAt);
  if(checking===uid+'|'+d.createdAt)return;
  const key=uid+'|'+d.createdAt;checking=key;
  transition('Подбираем следующую часть урока…');
  Promise.resolve(window.libraryGrammarLoad()).then(ok=>{
   if(cloudUser?.id!==uid||page!=='daily'||daily?.createdAt!==d.createdAt)return;
   if(!ok){transition('Не удалось загрузить задания по грамматике. Слова уже сохранены.','<div class="extra-actions"><button onclick="showLessonEnd()">Попробовать ещё раз</button><button class="ghost" onclick="librarySkipUnavailableGrammar()">Завершить без грамматики</button></div>');return}
   if(!window.libraryGrammarPending())return finishWithoutGrammar(d);
   daily.grammarStage='pending';persistDaily();window.libraryGrammarIntegrated(d.createdAt);
  }).finally(()=>{if(checking===key)checking=null});
 }});
 window.libraryCompleteIntegratedGrammar=function(round){
  if(!cloudUser||round.owner!==cloudUser.id||daily?.createdAt!==round.lessonId||daily.grammarStage!=='pending')return false;
  daily.grammarStats={attempts:round.lessonAttempts||0,correct:round.lessonCorrect||0,rules:(round.lessonRuleIds||[]).length};
  daily.grammarStage='complete';daily.completedAt=round.completedAt||round.lastAnswerAt||libraryCompletionTime(daily)||0;persistDaily();
  page='daily';renderNav();showLessonEnd();rememberRoute();return true;
 };
 function grammarOnly(){
  daily={version:LADDER_VERSION,ids:[],newIds:[],queue:[],done:[],deferred:[],records:{},mistakes:0,attempts:0,locked:false,limit:0,createdAt:Date.now(),selected:true,grammarOnly:true,grammarStage:'pending'};
  persistDaily();window.libraryGrammarIntegrated(daily.createdAt);
 }
 libraryFlow.around("learning/lesson-flow:chapter-start",(previousStart)=>function(){
  if(!cloudReady||!cloudUser)return previousStart.apply(this,arguments);
  libraryRecordFinishedChapter(daily);
  if(pending())return window.libraryGrammarIntegrated(daily.createdAt);
  const p=learningPools();
  if(activeDaily()||p.fresh.length||p.review.length)return previousStart.apply(this,arguments);
  const uid=cloudUser.id,from=page;
  Promise.resolve(window.libraryGrammarLoad()).then(ok=>{
   if(page!==from||cloudUser?.id!==uid)return;
   if(pending())return window.libraryGrammarIntegrated(daily.createdAt);
   if(ok&&window.libraryGrammarPending())return grammarOnly();
   previousStart();
  });
 });
 window.libraryGrammarResume=function(){if(pending())return window.libraryGrammarIntegrated(daily.createdAt);if(page==='home')return startDaily();return previousResume()};

 libraryFlow.around("learning/lesson-flow:pending-grammar-home",(home)=>function(m){
  home(m);if(!pending())return;
  const right=m.querySelector('.desk-lesson .right-leaf');if(!right)return;
  right.innerHTML='<div class="ribbon"></div><h2>Продолжим урок?</h2><p>Остались задания по грамматике.</p><button onclick="startDaily()">Продолжить урок →</button><div class="folio">02</div>';
 });
})();
