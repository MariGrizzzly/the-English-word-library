/* Adaptive ladder v4: explicit prerequisites, delayed retries, neutral correction. */
const LADDER_VERSION=4;
const ladderSkill={meaning:'meaning',scene:'context',compose:'context',situation:'context',recognize:'meaning',support:'assisted-recall',write:'recall',cloze:'context',dictation:'listening',listenMeaning:'listening'};
function ladderQueue(d,id,stage,kind='ladder',extra={}){
 const task={id,kind,stage,...extra};
 if(d.reviewVersion===1){d.queue.splice(Math.min(24,d.queue.length),0,task);return}
 d.queue.splice(Math.min(d.queue.length,3+Math.floor(Math.random()*3)),0,task);
}
function ladderReview(w){
 return mastery.first(w,libraryKnowledgeRuntime.events(w));
}
function ladderPlan(words,n,reviewLimit=REVIEW_CAP){
 const pools=learningPools(words),fresh=pools.fresh.slice(0,requestedCount(n,pools.fresh.length)),reviews=pools.review.slice(0,reviewLimit),queue=[];
 for(let i=0;i<Math.max(fresh.length,reviews.length);i++){
 if(reviews[i])queue.push({id:reviews[i].id,kind:'review'});
 if(fresh[i])queue.push({id:fresh[i].id,kind:'intro'});
 }
 return {routeVersion:1,ids:[...fresh,...reviews].map(w=>w.id),newIds:fresh.map(w=>w.id),queue};
}
planSelected=ladderPlan;
planWords=function(words){return ladderPlan(words,Math.min(NEW_CAP,learningPools(words).fresh.length),REVIEW_CAP)};
function ladderBudget(plan){
 const cost=plan.reviewVersion===1?libraryReviewRoute.limit:5;
 return Math.max(12,plan.newIds.length*9+(plan.ids.length-plan.newIds.length)*cost);
}
beginSelectedLesson=function(n,review=REVIEW_CAP){
 const plan=ladderPlan(state.words,n,requestedCount(review,20));
 if(plan.ids.length>plan.newIds.length)plan.reviewVersion=1;
 if(!plan.queue.length){daily=null;page='daily';renderNav();showDaily();return}
 daily={...plan,version:LADDER_VERSION,done:[],deferred:[],records:{},mistakes:0,attempts:0,locked:false,limit:ladderBudget(plan),createdAt:Date.now(),selected:true};
 persistDaily();page='daily';renderNav();showDaily();warmExerciseBank(daily.ids);
};
libraryFlow.base("lessons/ladder:ladder-start",function(){
 clearTimeout(advanceTimer);session=null;
 if(activeDaily()){
 if(daily.version!==LADDER_VERSION){
 const remaining=[...new Set(daily.queue.map(t=>t.id))].filter(id=>state.words.some(w=>w.id===id));
 const old=daily,done=(old.done||[]).filter(id=>!remaining.includes(id));
 const fresh=remaining.filter(id=>newWord(state.words.find(w=>w.id===id))&&!(old.records?.[id]?.used||[]).includes('intro'));
 daily={version:LADDER_VERSION,ids:[...new Set([...done,...remaining])],newIds:fresh,queue:remaining.map(id=>({id,kind:fresh.includes(id)?'intro':'review'})),done,deferred:[],records:Object.fromEntries(remaining.filter(id=>!fresh.includes(id)).map(id=>[id,{used:[],errors:0,correct:0,initialRating:old.records?.[id]?.initialRating}])),mistakes:old.mistakes||0,attempts:old.attempts||0,limit:(old.attempts||0)+Math.max(12,remaining.length*8),locked:false,createdAt:old.createdAt||Date.now(),selected:true};
 persistDaily();
 }
 page='daily';renderNav();showDaily();warmExerciseBank(daily.ids);return;
 }
 const pools=learningPools();
 const today=localDay(),entry=lessonLedger()[today],hasDailyToday=!!(daily?.createdAt&&localDay(daily.createdAt)===today)||!!(entry?.fresh?.length||entry?.review?.length);
 if(!hasDailyToday){beginSelectedLesson(Math.min(10,pools.fresh.length));return}
 if(pools.fresh.length||pools.review.length)showLessonPicker();else beginSelectedLesson(0);
});
const ladderOldAdapt=adaptTask;
adaptTask=function(t,w){
 if(daily?.version!==LADDER_VERSION)return ladderOldAdapt(t,w);
 if(!t.stage)t.stage=t.kind==='intro'?'intro':ladderReview(w);
 if(daily.routeVersion===1)libraryWordPractice.prepare(daily,t,w);
 if(t.stage==='situation'&&t.situationVersion!==2){t.prompt=t.prompt?librarySentencePractice.cue(t.prompt,w):mastery.situation(w);t.situationVersion=2}
 if(t.stage==='intro'||t.stage==='cloze'||t.stage==='relearn'){
 if(!t.example)t.example=lessonContext(w,t);
 if(t.stage==='intro'||t.stage==='relearn')t.association=bankData(w)?.association||'';
 if(t.stage==='cloze'&&(!t.example||t.example.split('___').length!==2))t.stage='write';
 }
 if(['recognize','listenMeaning'].includes(t.stage)&&!t.choices){
 const protectedIds=daily.reviewVersion===1?libraryWordPractice.protectedIds(daily):new Set();
 const meanings=v=>String(v||'').split(/[;,/]/).map(norm).filter(Boolean);
 const seen=new Set(meanings(w.ru));
 const choices=shuffle(state.words.filter(x=>x.id!==w.id&&!protectedIds.has(x.id))).filter(x=>{const keys=meanings(x.ru);if(!keys.length||keys.some(k=>seen.has(k)))return false;keys.forEach(k=>seen.add(k));return true}).slice(0,3).map(x=>({text:x.ru,ok:false}));
 if(choices.length<(daily.reviewVersion===1?1:3)){t.stage=t.stage==='listenMeaning'?'dictation':'support';return}
 t.choices=shuffle([...choices,{text:w.ru,ok:true}]);
 }
};

libraryFlow.around("lessons/ladder:ladder-view",(ladderOldView)=>function(){
 if(page==='daily'&&daily?.version===LADDER_VERSION&&daily.queue.length){
 const t=daily.queue[0],w=dailyWord();
 if(w&&t.stage==='correction'){
 clearTimeout(advanceTimer);daily.locked=false;
 $('main').innerHTML=libraryLessonView.correction(w.en,w.ru,window.libraryCorrectionText?window.libraryCorrectionText():'В прошлый раз была ошибка в написании этого слова. Давай закрепим его ещё раз. Перепиши и смотри, чтобы ни одна буква не сбежала!');focusAnswer();return;
 }
 }
 ladderOldView();
 if(page==='daily'&&daily?.version===LADDER_VERSION&&daily.queue.length){
 const t=daily.queue[0];
 if(t.stage==='intro'&&$('introActions')){/* original context card and rating controls stay intact */}
 }
});
const ladderOldRate=rateContextCard;
rateContextCard=function(rating){
 if(daily?.version!==LADDER_VERSION)return ladderOldRate(rating);
 const t=daily.queue[0],w=dailyWord();if(!w||daily.locked||t.kind!=='intro')return;
 lessonRecord(w).initialRating=rating;finishAdaptive(null);
};
function ladderComplete(d,w,rec,success){
 const current=Number(w.level)||0;
 if(success){
 w.level=Math.min(7,current+1);w.confidence=2;
 w.due=Date.now()+((rec.errors||rec.assisted)?1:[0,1,3,7,14,30,60,90][w.level])*86400000;
 if(!d.done.includes(w.id))d.done.push(w.id);
 const day=localDay(),ledger=lessonLedger(),entry=ledger[day]||(ledger[day]={fresh:[],review:[]}),k=d.newIds.includes(w.id)?'fresh':'review';
 if(!entry[k].includes(w.id))entry[k].push(w.id);
 }else{
 w.level=rec.errors?Math.max(0,current-1):current;w.confidence=1;w.due=Date.now()+86400000;
 if(!d.deferred.includes(w.id))d.deferred.push(w.id);
 }
}
function ladderNext(stage,ok,assisted,initialRating){
 if(stage==='intro')return initialRating===2?'write':initialRating===1?'support':'recognize';
 if(stage==='correction')return 'write';
 if(stage==='relearn')return 'recognize';
 if(stage==='listenMeaning')return ok?'write':'relearn';
 if(!ok)return 'relearn';
 if(stage==='recognize'||stage==='support')return 'write';
 if(assisted)return 'write';
 return null;
}

libraryFlow.around("lessons/ladder:ladder-finish",(ladderOldFinish)=>function(ok,feedback=''){
 const d=daily,t=d?.queue[0],w=t&&dailyWord();if(d?.version!==LADDER_VERSION)return ladderOldFinish(ok,feedback);
 if(!w||d.locked||page!=='daily')return;
 d.locked=true;d.attempts++;const rec=lessonRecord(w);rec.used.push(t.stage);d.queue.shift();
 const review=d.reviewVersion===1&&!rec.route&&!d.newIds.includes(w.id);
 if(review&&!rec.review)rec.review=libraryReviewRoute.begin(libraryKnowledgeRuntime.events(w),d.createdAt);
 const practice=d.routeVersion===1&&libraryWordRoute.practice(t.stage);
 if(d.routeVersion===1&&t.stage==='intro'){
  rec.route={context:!!t.example||!!bankData(w)?.situation};
 }
 const optional=t.stage==='situation';
 const neutral=practice||optional||t.stage==='relearn'||t.stage==='intro'||t.stage==='correction'||t.typoNeutral||t.alternativeNeutral;
 const assisted=!!t.hintLevel||t.stage==='support';
 if(t.example)w.lastContext=t.example;
 if(t.stage==='intro'&&w.confidence==null)w.confidence=1;
 if(optional){
  state.history.push({id:w.id,ok:null,rating:'partial',mode:'guided-situation',at:Date.now(),lessonId:d.createdAt,appropriate:ok,checkedSentence:!!t.checkedSentence});
 }
 if(!neutral&&ok!==null){
 w.lastMechanic=t.stage;
 state.history.push({id:w.id,ok,mode:'guided-'+t.stage,at:Date.now(),skill:ladderSkill[t.stage]||'other',assisted,ladderVersion:4,lessonId:d.createdAt,selfAssessed:!!t.verdictDisputed});
 const event=state.history[state.history.length-1];
 if(t.checkedSentence)event.checkedSentence=true;
 if(rec.route)event.wordRoute=true;
 if(t.stage==='write'&&!assisted&&!event.selfAssessed){
  if(ok && rec.used.length===1)event.cleanRecall=true;
  if(review&&ok===false){
   const rows=libraryKnowledgeRuntime.events(w);
   libraryReviewRoute.lapse(w,event,libraryKnowledge.alreadyDemoted(rows,w.id,event.at));
  }else if(!ok&&(!rec.route||Number(w.level)>=4))mastery.lapse(w,event);
 }
 w[ok?'correct':'wrong']=(w[ok?'correct':'wrong']||0)+1;
 if(ok)rec.correct++;else{rec.errors++;d.mistakes++}
 }
 if(assisted)rec.assisted=true;
 if(t.stage==='support'&&!ok&&rec.initialRating===2)rec.initialRating=1;
 if(t.stage==='correction'&&ok===true)rec.assisted=true;
 if(t.stage==='intro'&&rec.initialRating===2)rec.assisted=false;
 const independent=ok===true&&!assisted&&!neutral&&!t.verdictDisputed&&t.stage==='write';
 if(independent||review&&t.stage==='write'&&t.verdictDisputed&&ok)rec.written=true;
 if(t.stage==='write'&&rec.used.filter(s=>s==='write').length>=2&&!ok)rec.written=false;
 rec.lastStage=t.stage;
 let next=null;
 if(rec.route){
  next=libraryWordRoute.next(rec,t,ok);
 }else if(review){
  libraryWordPractice.diagnose(rec,t,w,ok);
  next=libraryReviewRoute.next(rec,t,ok,()=>ladderNext(t.stage,ok,assisted,rec.initialRating));
 }else if(t.stage!=='bridge'){
  next=t.alternativeNeutral?'relearn':t.typoNeutral?'correction':ladderNext(t.stage,ok,assisted,rec.initialRating);
  if(t.stage==='correction')next=ok===true?'write':null;
  if(ok===null&&!['intro','relearn'].includes(t.stage))next=null;
  if(optional)next=rec.written?null:'write';
  const followUp=mastery.audio(t.stage)||t.stage==='cloze';
  if(t.stage==='compose'||(followUp&&rec.written&&!t.typoNeutral))next=null;
 }
 if(next&&rec.used.length<(review?libraryReviewRoute.limit:9)&&d.attempts+d.queue.length<d.limit){
 ladderQueue(d,w.id,next);
 }else if(t.stage!=='bridge'&&!d.queue.some(x=>x.id===w.id))ladderComplete(d,w,rec,!!rec.written&&!next);
 // Do not stack writing-with-AI exercises when an ordinary exercise is ready.
 if(d.reviewVersion===1)libraryReviewOrder.place(d,t);
 else if(d.routeVersion===1)libraryWordRoute.space(d,t);
 else if(['situation','compose'].includes(t.stage)&&['situation','compose'].includes(d.queue[0]?.stage)){
  const i=d.queue.findIndex(x=>!['situation','compose'].includes(x.stage));
  if(i>0)d.queue.unshift(...d.queue.splice(i,1));
 }
 save();persistDaily();
 document.querySelectorAll('.exercise-page button,.exercise-page input,.exercise-page textarea').forEach(e=>{if(!e.classList.contains('exit-daily'))e.disabled=true});
 const f=$('feedback');if(!f)return;
 if(practice&&feedback){
  f.innerHTML=libraryLessonView.practiceFeedback(feedback,ok);
  return;
 }
 if(t.stage==='relearn'||t.stage==='intro'||ok===true&&!feedback){f.innerHTML=['intro','relearn'].includes(t.stage)?'':'<div class="feedback ok">✓ Верно</div>';advanceTimer=setTimeout(()=>{if(page==='daily')showDaily()},['intro','relearn'].includes(t.stage)?30:300)}
 else{f.innerHTML=t.sentenceResult?libraryLessonView.sentenceFeedback(t.sentenceResult):libraryLessonView.ladderFeedback(ok,feedback,w.en,w.ru,t.typoNeutral)}
});

libraryFlow.around("lessons/ladder:ladder-check",(ladderOldCheck)=>function(){
 const d=daily,t=d?.queue[0],w=t&&dailyWord(),input=$('dailyResponse');
 if(d?.version!==LADDER_VERSION)return ladderOldCheck();
 if(!w||d.locked||!input?.value.trim())return;
 if(['compose','situation'].includes(t.stage))return checkLessonSentence(d,t,w,input);
 const value=input.value.trim();
 if(t.stage==='meaning'||t.stage==='bridge'){
  const correct=libraryWordPractice.matches(value,w.ru);
  finishAdaptive(correct,correct?'':'В карточке — '+w.en+' · '+w.ru);
  return;
 }
 const grade=gradeText(value,w);
 if(t.stage==='correction'){
 if(grade!=='exact'){const f=$('feedback');f.innerHTML='<div class="feedback typo">Введи английское слово: '+esc(w.en)+'. Можно пропустить и продолжить урок.</div>';input.select();input.focus();return}
 finishAdaptive(true);return;
 }
 if(['write','support'].includes(t.stage)&&incidentalArticleMatch(value,w.en)&&!equivalentAnswer(value,w.en)){finishAdaptive(true,'Верно! Обрати внимание на артикль: '+w.en);return}
 if(grade==='typo'){t.typoNeutral=true;finishAdaptive(false,'Небольшая опечатка. Правильное написание: '+w.en+'. Исправим и повторим без подсказки.');return}
 finishAdaptive(grade==='exact');
});

libraryFlow.around("lessons/ladder:ladder-answer",(ladderOldAnswer)=>function(ok){
 if(daily?.version!==LADDER_VERSION)return ladderOldAnswer(ok);
 const d=daily,t=d.queue[0],w=t&&dailyWord();
 if(w&&['situation','compose'].includes(t.stage)){if(!d.locked)return showLessonSentenceAnswer(d,t,w,$('dailyResponse'));return}
 if(d.reviewVersion===1&&t&&ok===false)t.skipped=true;
 if(t?.stage==='correction'){if(!daily.locked)finishAdaptive(null,'Пропущено без оценки. Слово вернётся на повторение.');return}
 finishAdaptive(ok);
});
