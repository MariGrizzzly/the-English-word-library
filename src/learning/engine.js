/* Install after the existing lesson, catalog and audio modules. No database migration. */
function installLibraryKnowledge(){
 const K=libraryKnowledge;
 let cached=null,cachedLength=-1,cachedTail=null,indexed=new Map();
 function events(w){
  const h=state.history||[];
  if(cached!==h||cachedLength!==h.length||cachedTail!==h[h.length-1]){
   // The ordinary answer path appends. Rebuild on replacement, truncation or changed tail.
   if(cached===h && h.length>cachedLength && h[cachedLength-1]===cachedTail){
    for(let i=cachedLength;i<h.length;i++){
     const event=h[i];
     if(!event||!Number.isFinite(Number(event.at)))continue;
     const key=String(event.id),bucket=indexed.get(key)||[];
     bucket.push(event);
     if(bucket.length>1&&Number(bucket[bucket.length-2].at)>Number(event.at))bucket.sort((a,b)=>a.at-b.at);
     indexed.set(key,bucket);
    }
   }else indexed=K.index(h);
   cached=h;cachedLength=h.length;cachedTail=h[h.length-1];
  }
  return indexed.get(String(w.id))||[];
 }
 function profile(w,now=Date.now()){return K.profile(w,events(w),now)}
 const beforeNew=newWord;
 newWord=function(w){return beforeNew(w)&&!events(w).length};
 function profiles(words=state.words,now=Date.now()){return words.filter(w=>!newWord(w)).map(w=>profile(w,now))}
 function options(w){
  const stages=['write','recognize'];
  if(w.example?.split('___').length===2||bankData(w)?.contexts?.some(x=>typeof x==='string'&&x.split('___').length===2))stages.push('cloze');
  if(window.speechSynthesis&&typeof SpeechSynthesisUtterance!=='undefined'&&!window.libraryAudioPaused?.())stages.push('dictation','listenMeaning');
  return stages;
 }
 const priorPools=learningPools;
 learningPools=function(words=state.words){
  const now=Date.now(),base=priorPools(words),ps=profiles(words,now);
  return {fresh:base.fresh,review:K.reviews(ps,now,REVIEW_CAP).map(p=>p.word)};
 };
 function addNeutral(w,mode,mechanic,diagnostic){
  state.history.push({id:w.id,ok:null,mode,mechanic,at:Date.now(),rating:'partial',diagnostic,assisted:true,...(page==='daily'&&daily?.createdAt?{lessonId:daily.createdAt}:{})});
 }
 const beforeTypo=typoNotice;
 typoNotice=function(w,input,callback){
  if(page==='train'&&session&&!session.answered&&w){addNeutral(w,'diagnostic-typo',session.mode,'spelling');save()}
  return beforeTypo(w,input,callback);
 };
 record=function(w,ok){
  const now=Date.now(),mode=session.mode,rows=events(w),before=Number(w.level)||0,oldDue=Number(w.due)||0;
  const eligible=mode===3&&!session.manualAccepted&&before<3&&K.canPromote(w,rows,lessonLedger(),now);
  const input=$('response'),alternative=ok&&!session.manualAccepted&&mode===3&&input?.value.trim()&&!equivalentAnswer(input.value,w.en)&&!incidentalArticleMatch(input.value,w.en)&&knownTranslationAlternative(input.value,w.en);
  if(alternative){
   addNeutral(w,'diagnostic-alternative',mode,'alternative');
   if(before===0){w.confidence=1;w.due=Math.min(oldDue||now,now)}
   session.ok+=1;save();return;
  }
  const hadError=rows.some(h=>h.mode===mode&&K.failure(h)&&Number(h.at)>=session.started);
  const blockedFailure=!ok&&(K.alreadyDemoted(rows,w.id,now)||(before>0&&oldDue>now));
  const p=practiceProgress(w,ok,mode,now,!eligible,hadError||blockedFailure);
  if(ok&&p.due>oldDue&&rows.some(h=>K.failure(h)&&K.day(Number(h.at))===K.day(now)))p.due=Math.min(p.due,now+K.DAY);
  if(before>=4 && mode!==3)p.level=before;
  w.level=p.level;w.due=p.due;if(p.confidence!=null)w.confidence=p.confidence;
  w[ok?'correct':'wrong']=(w[ok?'correct':'wrong']||0)+1;
  state.history.push({id:w.id,ok,mode,at:now,skill:p.evidence,assisted:p.evidence!=='independent',promoted:ok&&p.evidence==='independent'&&eligible&&!hadError&&p.due>now,demoted:p.level<before,practiceRules:3});
  if(!ok&&mode===3){
   if(before>=4)w.level=before;
   mastery.lapse(w,state.history[state.history.length-1]);
  }
  session.ok+=Number(ok);save();
 };
 const priorComplete=ladderComplete;
 function mark(w,d,field,predicate){
  const h=events(w).slice().reverse().find(h=>Number(h.at)>=(d.createdAt||0)&&predicate(h));
  if(h)h[field]=true;
 }
 function countDone(d,w){
  if(!d.done.includes(w.id))d.done.push(w.id);
  const day=localDay(),ledger=lessonLedger(),entry=ledger[day]||(ledger[day]={fresh:[],review:[]}),k=d.newIds.includes(w.id)?'fresh':'review';
  if(!entry[k].includes(w.id))entry[k].push(w.id);
 }
 ladderComplete=function(d,w,rec,success){
  const now=Date.now(),rows=events(w),before=Number(w.level)||0,oldDue=Number(w.due)||0;
  const proof=mastery.evidence(rows);
  const clean=rows.some(h=>h.lessonId===d.createdAt&&h.cleanRecall);
  const fresh=d.newIds.includes(w.id);
  const advance=before!==3||(proof.ready&&rec.lastStage==='write');
  const failedToday=rows.some(h=>K.failure(h)&&K.day(Number(h.at))===K.day(now));
  if(rec.review&&(!success||rec.review.needed||rec.errors||rec.assisted)){
   // Repair in this chapter never cancels a lapse or costs another level.
   w.due=now+K.DAY;
   if(success)countDone(d,w);
   else if(!d.deferred.includes(w.id))d.deferred.push(w.id);
   return;
  }
  if(rows.some(h=>h.lessonId===d.createdAt&&h.lapse)){
   w.due=now+K.DAY;
   if(!d.deferred.includes(w.id))d.deferred.push(w.id);
   return;
  }
  // Already saved chapters may still start with a situation. A subsequent
  // correct written response advances training, but never supplies the final
  // mastery recall unless it was independently confirmed.
  const qualified=clean||fresh||(before!==3&&rec.used[0]==='situation'&&rec.written);
  const scheduled=d.reviewKind!=='extra' && K.canPromote(w,rows,lessonLedger(),now);
  if(success && advance && qualified && scheduled && !rec.errors && !failedToday){
   priorComplete(d,w,rec,true);
   if(fresh&&rec.initialRating===2&&!rec.assisted){
    w.level=2;
    w.due=now+K.DAY;
   }
   mark(w,d,'promoted',h=>h.mode==='guided-write'&&h.ok===true);return;
  }
  if(success){
   // A correct early answer contributes evidence, but does not extend the interval.
   if(rec.errors||rec.assisted){w.due=oldDue>now?Math.min(oldDue,now+K.DAY):now+K.DAY;if(rec.errors&&before>0&&before<4&&oldDue<=now&&!K.alreadyDemoted(rows,w.id,now)){w.level=before-1;mark(w,d,'demoted',h=>K.failure(h)&&!h.diagnostic)}}
   if(d.reviewKind!=='extra'&&oldDue<=now)w.due=now+K.DAY;
   if(before===3 && scheduled && clean && !rec.errors && !proof.gap && proof.days>=2 && proof.heard && proof.sentence){
    w.due=now+7*K.DAY;
   }
   w.confidence=2;countDone(d,w);return;
  }
  if(rec.errors){
   if(before<4&&oldDue<=now&&!K.alreadyDemoted(rows,w.id,now)&&before>0){
    w.level=before-1;mark(w,d,'demoted',h=>K.failure(h)&&!h.diagnostic);
   }
   w.confidence=1;
  }
  if(d.reviewKind!=='extra'||rec.errors||rec.assisted){
   if(oldDue>now)w.due=Math.min(oldDue,now+K.DAY);
   else if(d.reviewKind!=='extra')w.due=now+K.DAY;
  }
  if(!d.deferred.includes(w.id))d.deferred.push(w.id);
 };
 const priorNext=ladderNext;
 let finishing=null;
 ladderNext=function(stage,ok,assisted,initialRating){
  const x=finishing;
  if(!x)return priorNext(stage,ok,assisted,initialRating);
  const {w,rec,t}=x;
  if(stage==='write'&&ok&&!assisted&&!t.verdictDisputed&&!rec.errors&&rec.used.filter(s=>s==='write').length===1){
   if(rec.used.some(s=>['situation','correction','relearn'].includes(s)))return null;
   const allowed=options(w);
   const target=K.target(profile(w),allowed);
   if(daily.routeVersion===1&&w.level<3){
    if(target==='recognize')return 'meaning';
    if(target==='write'&&allowed.includes('cloze'))return 'cloze';
   }
   if(['cloze','dictation','listenMeaning'].includes(target)&&!rec.used.includes(target))return target;
   return mastery.follow(w,rec,events(w),allowed);
  }
  if(stage==='relearn')return rec.used.includes('recognize')?'support':'recognize';
  if(stage==='write'&&rec.used.filter(s=>s==='write').length>=2)return null;
  return priorNext(stage,ok,assisted,initialRating);
 };

 libraryFlow.around("learning/engine:learning-evidence",(beforeFinish)=>function(ok,feedback=''){
  const d=daily,t=d?.queue[0],w=t&&dailyWord();
  if(page!=='daily'||!w||d.locked||d.version!==LADDER_VERSION)return beforeFinish(ok,feedback);
  const rec=lessonRecord(w);
  if(t.typoNeutral)addNeutral(w,'diagnostic-typo','guided-'+t.stage,'spelling');
  else if(t.alternativeNeutral)addNeutral(w,'diagnostic-alternative','guided-'+t.stage,'alternative');
  const old=finishing;finishing={w,rec,t};
  try{return beforeFinish(ok,feedback)}finally{finishing=old}
 });

 libraryFlow.around("learning/engine:prepare-learning-task",(beforeShow)=>function(){
  if(page==='daily'&&daily?.queue?.length){
   if(daily.version!==LADDER_VERSION&&activeDaily())return startDaily();
   const t=daily.queue[0],w=dailyWord();
   if(w&&daily.version===LADDER_VERSION){
    if(daily.routeVersion===1&&t.kind==='review'&&!w.level&&w.confidence===1&&!daily.reviewKind){
     // An unfinished first encounter keeps its learning requirements.
     const rec=lessonRecord(w);
     if(!rec.used.length&&events(w).at(-1)?.wordRoute)rec.route={};
    }
    if(!t.stage)t.stage=t.kind==='intro'?'intro':ladderReview(w);
    if(['listenMeaning','dictation'].includes(t.stage)&&!options(w).includes(t.stage)){
     if(daily.records?.[w.id]?.written){
      daily.locked=false;
      finishAdaptive(null,'Аудирование отложено.');
      return showDaily();
     }
     t.stage='write';delete t.hintLevel;delete t.choices;
    }
   }
  }
  return beforeShow();
 });
 return {profile,profiles,events,options};
}
const libraryKnowledgeRuntime=installLibraryKnowledge();

/* Decide disputed written answers before recording any learning evidence. */
(function(){
 const submitted=new WeakSet();
 let pending=null,pendingLastLabel='';

 function disputeLabel(){
  let gender='neutral';
  try{gender=JSON.parse(localStorage.getItem('wl-audio-v1-'+(cloudUser?.id||'guest'))||'{}').gender||'neutral'}catch{}
  const labels=['Не придирайся!','Позвольте не согласиться','Засчитай, я же знаю!'];
  if(gender==='female')labels.push('Вообще-то я права');
  else if(gender==='male')labels.push('Вообще-то я прав');
  let label=labels[Math.floor(Math.random()*labels.length)];
  if(label===pendingLastLabel)label=labels[(labels.indexOf(label)+1)%labels.length];
  pendingLastLabel=label;
  return label;

 }

 libraryFlow.around("learning/engine:track-submission",(oldCheck)=>function(){
  const t=daily?.queue[0],w=t&&dailyWord(),input=$('dailyResponse');
  if(page==='daily'&&daily?.version===LADDER_VERSION&&!daily.locked&&w&&input?.value.trim()&&!t.hintLevel&&['write','scene','cloze','dictation','meaning','context','reading'].includes(t.stage)){
   if(!russianAnswerStages.has(t.stage)&&!/^[a-zA-Z0-9\s'’‘ʼ.,!?;:\-]+$/.test(input.value.trim()))return oldCheck.apply(this,arguments);
   submitted.add(t);
  }
  return oldCheck.apply(this,arguments);
 });
 libraryFlow.around("learning/engine:clear-submission",(oldAnswer)=>function(ok){const t=daily?.queue[0];if(t)submitted.delete(t);return oldAnswer.apply(this,arguments)});
 libraryFlow.around("learning/engine:reset-dispute",(oldShow)=>function(){
  if(pending){const p=pending;pending=null;if(daily===p.d&&daily.queue[0]===p.t){daily.locked=false;delete p.t.typoNeutral;delete p.t.alternativeNeutral}}
  return oldShow.apply(this,arguments);
 });
 libraryFlow.around("learning/engine:dispute-verdict",(oldFinish)=>function(ok,feedback=''){
  const d=daily,t=d?.queue[0],w=t&&dailyWord(),f=$('feedback');
  if(!w||!t||!f||page!=='daily'||d.locked||d.version!==LADDER_VERSION||!submitted.has(t)||ok!==false)return oldFinish.apply(this,arguments);
  submitted.delete(t);
  const uid=cloudUser?.id,p={d,t};pending=p;d.locked=true;
  const message=feedback||('Правильный ответ: '+w.en+' — '+w.ru);
  const label=disputeLabel();
  f.innerHTML=libraryLessonView.dispute(t.typoNeutral||t.alternativeNeutral,message,label);
  document.querySelectorAll('.exercise-page button,.exercise-page input').forEach(e=>{if(!e.closest('#feedback')&&!e.classList.contains('exit-daily'))e.disabled=true});
  hideCompletedAnswerControls();
  const resolve=accepted=>{
   if(pending!==p||page!=='daily'||daily!==d||d.queue[0]!==t||cloudUser?.id!==uid)return;
   pending=null;d.locked=false;
   if(accepted){t.verdictDisputed=true;delete t.typoNeutral;delete t.alternativeNeutral}
   oldFinish(accepted,accepted?'Верно! Ответ засчитан.':message);
   if(!accepted){clearTimeout(advanceTimer);showDaily();}
  };
  const buttons=f.querySelectorAll('button');buttons[0].onclick=()=>resolve(false);buttons[1].onclick=()=>resolve(true);
 });
 const priorManualCheck=check;
 let manualPending=null;
 const priorExercise=showExercise;
 showExercise=function(){manualPending=null;return priorExercise.apply(this,arguments)};
 check=function(){
  const current=session,input=$('response'),w=current?.ws[current.i],f=$('feedback');
  if(page!=='train'||!w||!input||input.hidden||input.disabled||current.answered||!f||![3,7,9,11].includes(current.mode)||!input.value.trim()||!/^[a-zA-Z0-9\s'’‘ʼ.,!?;:\-]+$/.test(input.value.trim()))return priorManualCheck.apply(this,arguments);
  if(manualPending)return;
  const grade=gradeText(input.value,w);
  if(grade==='exact'||current.mode===3&&knownTranslationAlternative(input.value,w.en))return priorManualCheck.apply(this,arguments);
  dismissKeyboard();
  const uid=cloudUser?.id,index=current.i,p={current,index};manualPending=p;
  const controls=[...document.querySelectorAll('.exercise-page button,.exercise-page input')].filter(e=>!e.closest('#feedback')&&!e.disabled&&!e.classList.contains('exit-daily')&&!/Закрыть|Выйти/.test(e.textContent));
  controls.forEach(e=>e.disabled=true);
  f.innerHTML=libraryLessonView.dispute(grade==='typo',(grade==='typo'?'Небольшая опечатка. Правильное написание: ':'Правильный ответ: ')+w.en,disputeLabel());
  hideCompletedAnswerControls();
  const resolve=accepted=>{
   if(manualPending!==p||page!=='train'||session!==current||current.i!==index||current.answered||cloudUser?.id!==uid)return;
   manualPending=null;controls.forEach(e=>e.disabled=false);
   if(accepted){current.manualAccepted=true;try{answer(true)}finally{delete current.manualAccepted}}
   else if(grade==='typo'){controls.forEach(e=>{if(e.tagName==='BUTTON'){e.hidden=false;e.style.display=''}});priorManualCheck();}else{answer(false);}
  };
  const buttons=f.querySelectorAll('button');buttons[0].onclick=()=>resolve(false);buttons[1].onclick=()=>resolve(true);
 };
})();
