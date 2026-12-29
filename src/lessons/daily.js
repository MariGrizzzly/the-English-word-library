/* User-selected learning volume, short chapters and daily milestones. */
const DAILY_GOAL=10, REVIEW_CAP=10;
let lessonSelection=null;
function localDay(ts=Date.now()){const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function lessonLedger(){
 if(!state.lessonDays||typeof state.lessonDays!=='object')state.lessonDays={};
 return state.lessonDays;
}
function todayLearning(){
 const today=localDay(),entry=lessonLedger()[today]||{fresh:[],review:[]};
 const fresh=new Set(entry.fresh||[]),review=new Set(entry.review||[]);
 // A protected day contributes only to the personal streak.
 const days=libraryPersonalStreak.effectiveDays(state,today,localDay);
 // The actual lesson ledger above still determines the daily goal.
 let cursor=new Date();if(!days.has(localDay(cursor)))cursor.setDate(cursor.getDate()-1);
 let streak=0;while(days.has(localDay(cursor))){streak++;cursor.setDate(cursor.getDate()-1)}
 return {fresh:fresh.size,review:review.size,total:new Set([...fresh,...review]).size,streak};
}
function learningPools(words=state.words){
 const eligible=words.filter(w=>(w.due||0)<=Date.now());
 return {fresh:eligible.filter(newWord),review:eligible.filter(w=>!newWord(w)).sort((a,b)=>(a.due||0)-(b.due||0))};
}
function estimateLesson(n,r){return Math.max(1,Math.round((n*5+r*2)*20/60))}
function requestedCount(value,max){const x=Number(value);return Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0}
function planSelected(words,n,reviewLimit=REVIEW_CAP){
 const pools=learningPools(words),ns=pools.fresh.slice(0,requestedCount(n,pools.fresh.length)),reviews=pools.review.slice(0,reviewLimit);
 const queue=[];
 // Short blocks ensure the learner sees each word again before a long list ends.
 for(let offset=0;offset<Math.max(ns.length,reviews.length);offset+=5){
 const a=ns.slice(offset,offset+5),b=reviews.slice(offset,offset+5);
 for(let i=0;i<Math.max(a.length,b.length);i++){if(b[i])queue.push({id:b[i].id,kind:'review'});if(a[i])queue.push({id:a[i].id,kind:'intro'})}
 for(const w of a)queue.push({id:w.id,kind:'recognition'});
 for(const w of a)queue.push({id:w.id,kind:'recall'});
 }
 return {ids:[...ns,...reviews].map(w=>w.id),newIds:ns.map(w=>w.id),queue};
}
function showLessonPicker(){
 if(activeDaily()||daily?.grammarStage==='pending')return startDaily();
 const pools=learningPools(),max=pools.fresh.length,review=Math.min(REVIEW_CAP,pools.review.length),reviewMax=Math.min(20,pools.review.length);
 if(!max&&!reviewMax){beginSelectedLesson(0);return}
 const recommended=Math.min(max,10);
 lessonSelection={max,review,reviewMax,count:recommended};
 page='lessonPicker';renderNav();
 $('main').innerHTML=libraryLessonView.picker({max,review,reviewMax,recommended,estimated:estimateLesson(recommended,review)});
 updateLessonEstimate(recommended);
}
function setReviewCount(n){
 if(!lessonSelection)return;
 lessonSelection.review=requestedCount(n,lessonSelection.reviewMax);
 $('lessonReview').textContent=lessonSelection.review;
 updateLessonEstimate(lessonSelection.count);
}
function setLessonCount(n){if(!lessonSelection)return;const value=requestedCount(n,lessonSelection.max);$('lessonCount').value=value;updateLessonEstimate(value)}
function updateLessonEstimate(n){
 if(!lessonSelection)return;const value=requestedCount(n,lessonSelection.max);lessonSelection.count=value;
 $('lessonRange').value=value;$('lessonNew').textContent=value;$('lessonTime').textContent='~'+estimateLesson(value,lessonSelection.review)+' мин';
 $('lessonPlanInfo').textContent='Число заданий зависит от ответов. Можно продолжить позже.';
 $('beginSelected').disabled=value+lessonSelection.review===0;
}
function beginSelectedLesson(n){
 const plan=planSelected(state.words,n);
 if(!plan.queue.length){daily=null;page='daily';renderNav();showDaily();return}
 daily={...plan,version:3,done:[],deferred:[],records:{},mistakes:0,attempts:0,locked:false,limit:plan.queue.length+Math.min(10,plan.ids.length-plan.newIds.length),createdAt:Date.now(),selected:true};
 persistDaily();page='daily';renderNav();showDaily();warmExerciseBank(daily.ids);
}



libraryFlow.around("lessons/daily:ledger",(dailyBeforeLedger)=>function(ok,feedback=''){
 const d=daily,t=d?.queue[0],w=t&&dailyWord();if(!w||d.locked||page!=='daily')return;
 const id=w.id,isNew=d.newIds?.includes(id),wasDone=d.done?.includes(id);
 dailyBeforeLedger(ok,feedback);
 if(!wasDone&&d.done?.includes(id)){
 const day=localDay(),ledger=lessonLedger(),entry=ledger[day]||(ledger[day]={fresh:[],review:[]}),key=isNew?'fresh':'review';
 if(!entry[key].includes(id))entry[key].push(id);
 save();persistDaily();
 }
});
function shouldOfferPacks(pools){return pools.fresh.length<=2}
libraryFlow.base("lessons/daily:goal-end",function(){
 const d=daily,pools=learningPools(),today=todayLearning(),remaining=pools.fresh.length+pools.review.length,offer=shouldOfferPacks(pools);
 $('main').innerHTML=libraryLessonView.end({fresh:pools.fresh.length,todayTotal:today.total,goal:DAILY_GOAL,remaining,offer,count:d?.done?.length||0,deferred:d?.deferred?.length||0,attempts:d?.attempts,hasChapter:!!d});
});

libraryFlow.around("lessons/daily:daily-goal",dashboardBeforeGoal=>function(m){
 dashboardBeforeGoal(m);const pools=learningPools(),today=todayLearning(),right=libraryHomeView.lesson(m);
 if(right){
  const ids=activeDaily()?[...new Set(daily.queue.map(t=>t.id))]:null;
  const fresh=ids?ids.filter(id=>daily.newIds?.includes(id)).length:pools.fresh.length;
  const review=ids?ids.length-fresh:pools.review.length;
  libraryHomeView.goalLesson(right,{fresh,review,active:!!ids,tasks:ids?daily.queue.length:0,estimate:estimateLesson(0,Math.min(review,10))});
 }
 libraryHomeView.goalStats(m,{today,goal:DAILY_GOAL,masteredCount:mastered().length});
});
libraryFlow.around("lessons/daily:lesson-picker",(routeBeforePicker)=>function(p){if(p==='lessonPicker'){showLessonPicker();return}routeBeforePicker(p)});

