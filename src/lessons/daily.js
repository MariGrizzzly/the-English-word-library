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
 // Historical activity from older versions contributes to streak, not invented completed words.
 const days=new Set(state.history.filter(h=>Number.isFinite(h.at)).map(h=>localDay(h.at)));
 for(const [day,v] of Object.entries(lessonLedger()))if(v.fresh?.length||v.review?.length)days.add(day);
 let cursor=new Date();if(!days.has(localDay(cursor)))cursor.setDate(cursor.getDate()-1);
 let streak=0;while(days.has(localDay(cursor))){streak++;cursor.setDate(cursor.getDate()-1)}
 return {fresh:fresh.size,review:review.size,total:new Set([...fresh,...review]).size,streak};
}
function learningPools(words=state.words){
 const eligible=words.filter(w=>(w.due||0)<=Date.now());
 return {fresh:eligible.filter(newWord),review:eligible.filter(w=>!newWord(w)).sort((a,b)=>(a.due||0)-(b.due||0))};
}
function estimateLesson(n,r){return Math.max(1,Math.round((n*3+r)*20/60))}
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
 const pools=learningPools(),max=pools.fresh.length,review=Math.min(REVIEW_CAP,pools.review.length),today=todayLearning();
 if(!max){beginSelectedLesson(0);return}
 const recommended=Math.min(max,10);
 lessonSelection={max,review,count:recommended};
 page='lessonPicker';renderNav();
 $('main').innerHTML='<section class="page lesson-picker"><div class="eyebrow">THE DAILY EDITION</div><h1 class="page-title">Новые поступления!</h1><p>В библиотеке '+max+' новых слов, которые ты ещё не учила. Сколько хочется изучить сейчас?</p><div class="lesson-choice"><button class="alt" onclick="setLessonCount('+Math.min(max,10)+')">До 10 слов</button><button class="alt" onclick="setLessonCount('+max+')">Учить сразу все · '+max+'</button></div><label for="lessonCount">Количество новых слов</label><div class="lesson-number-row"><button class="alt" onclick="setLessonCount(lessonSelection.count-1)">−</button><input id="lessonCount" type="number" min="0" max="'+max+'" value="'+recommended+'" oninput="updateLessonEstimate(this.value)"><button class="alt" onclick="setLessonCount(lessonSelection.count+1)">+</button></div><input id="lessonRange" type="range" min="0" max="'+max+'" value="'+recommended+'" oninput="setLessonCount(this.value)"><div class="lesson-estimate"><div><strong id="lessonNew">'+recommended+'</strong><span>новых слов</span></div><div><strong>'+review+'</strong><span>на повторение</span></div><div><strong id="lessonTime">~'+estimateLesson(recommended,review)+' мин</strong><span>время урока</span></div></div><p id="lessonPlanInfo"></p><div class="page-actions"><button id="beginSelected" onclick="beginSelectedLesson(lessonSelection.count)">Начать урок</button><button class="ghost" onclick="go(\'home\')">Вернуться</button></div></section>';
 updateLessonEstimate(recommended);
}
function setLessonCount(n){if(!lessonSelection)return;const value=requestedCount(n,lessonSelection.max);$('lessonCount').value=value;updateLessonEstimate(value)}
function updateLessonEstimate(n){
 if(!lessonSelection)return;const value=requestedCount(n,lessonSelection.max);lessonSelection.count=value;
 $('lessonRange').value=value;$('lessonNew').textContent=value;$('lessonTime').textContent='~'+estimateLesson(value,lessonSelection.review)+' мин';
 $('lessonPlanInfo').textContent=(value*3+lessonSelection.review)+' основных заданий'+(value>5?' · короткие главы по 5 новых слов':'')+(lessonSelection.review?' · повторение включено':'');
 $('beginSelected').disabled=value+lessonSelection.review===0;
}
function beginSelectedLesson(n){
 const plan=planSelected(state.words,n);
 if(!plan.queue.length){daily=null;page='daily';renderNav();showDaily();return}
 daily={...plan,version:3,done:[],deferred:[],records:{},mistakes:0,attempts:0,locked:false,limit:plan.queue.length+Math.min(10,plan.ids.length-plan.newIds.length),createdAt:Date.now(),selected:true};
 persistDaily();page='daily';renderNav();showDaily();warmExerciseBank(daily.ids);
}
const resumeExistingLesson=startDaily;
startDaily=function(){
 if(activeDaily()){resumeExistingLesson();return}
 const pools=learningPools();if(pools.fresh.length)showLessonPicker();else beginSelectedLesson(0);
};
const dailyBeforeLedger=finishAdaptive;
finishAdaptive=function(ok,feedback=''){
 const d=daily,t=d?.queue[0],w=t&&dailyWord();if(!w||d.locked||page!=='daily')return;
 const id=w.id,isNew=d.newIds?.includes(id),wasDone=d.done?.includes(id);
 dailyBeforeLedger(ok,feedback);
 if(!wasDone&&d.done?.includes(id)){
 const day=localDay(),ledger=lessonLedger(),entry=ledger[day]||(ledger[day]={fresh:[],review:[]}),key=isNew?'fresh':'review';
 if(!entry[key].includes(id))entry[key].push(id);
 save();persistDaily();
 }
};
function shouldOfferPacks(pools){return pools.fresh.length<=2}
showLessonEnd=function(){
 const d=daily,pools=learningPools(),today=todayLearning(),remaining=pools.fresh.length+pools.review.length,offer=shouldOfferPacks(pools);
 const wordForm=n=>n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов';
 const count=d?.done?.length||0,deferred=d?.deferred?.length||0;
 const prompt=offer?'<section class="lesson-pack-offer"><div class="eyebrow">НОВАЯ ГЛАВА</div><h2>'+(!pools.fresh.length?'Новых слов на сегодня больше нет':'Новых слов осталось немного')+'</h2><p>'+(!pools.fresh.length?'Можно пополнить библиотеку готовым набором или добавить свои слова.':'В очереди '+pools.fresh.length+' '+wordForm(pools.fresh.length)+'. Хочешь пополнить библиотеку?')+'</p><div class="page-actions"><button onclick="openPacks()">Выбрать набор слов</button><button class="alt" onclick="go(\'words\')">Добавить свои слова</button></div></section>':'';
 $('main').innerHTML='<div class="exercise-shell"><article class="page exercise-page lesson-complete"><div class="eyebrow">THE DAILY EDITION</div><h1 class="page-title">'+(today.total>=DAILY_GOAL?'Дневная цель выполнена!':d?'Глава завершена':'На сегодня всё повторено')+'</h1>'+(d?'<p>'+d.attempts+' заданий · '+count+' '+wordForm(count)+' '+(count===1?'закреплено':'закреплено')+'</p>':'')+(deferred?'<p>'+deferred+' '+wordForm(deferred)+' '+(deferred===1?'вернётся':'вернутся')+' на следующем повторении.</p>':'')+'<div class="daily-goal-inline"><strong>'+today.total+' / '+DAILY_GOAL+'</strong><span>слов за сегодня</span><div class="progress"><i style="width:'+Math.min(100,today.total/DAILY_GOAL*100)+'%"></i></div></div>'+prompt+'<div class="page-actions">'+(remaining?'<button '+(offer?'class="alt" ':'')+'onclick="startDaily()">'+(pools.fresh.length?'Учить ещё слова':'Повторить ещё слова')+'</button>':'')+'<button class="alt" onclick="go(\'home\')">Завершить обучение на сегодня</button></div></article></div>';
};
const dashboardBeforeGoal=renderHome;
renderHome=function(m){
 dashboardBeforeGoal(m);const pools=learningPools(),today=todayLearning(),right=m.querySelector('.desk-lesson .right-leaf'),desk=m.querySelector('.desk-head');
 if(right){
 const ids=activeDaily()?[...new Set(daily.queue.map(t=>t.id))]:null;
 const fresh=ids?ids.filter(id=>daily.newIds?.includes(id)).length:pools.fresh.length;
 const review=ids?ids.length-fresh:pools.review.length;
 const counts=right.querySelector('.lesson-count');if(counts)counts.innerHTML='<div><b>'+fresh+'</b><small>Новых слов</small></div><div><b>'+review+'</b><small>На повторение</small></div>';
 const p=right.querySelector('p');if(p)p.textContent=ids?'Осталось '+daily.queue.length+' заданий':fresh?'Выбери объём нового урока':review?'До 10 слов на повторение · ~'+estimateLesson(0,Math.min(review,10))+' мин':'На сегодня всё повторено';
 const b=right.querySelector('button');if(b){b.disabled=!ids&&!fresh&&!review;b.textContent=ids?'Продолжить урок →':fresh||review?'Начать урок →':'Урок завершён'}
 }
 if(desk)desk.insertAdjacentHTML('beforeend','<div class="desk-daily-stats"><div><span class="stat-symbol">✦</span><strong>'+today.streak+'</strong><small>дней подряд</small></div><div><strong>'+today.total+' / '+DAILY_GOAL+'</strong><small>дневная цель</small><div class="progress"><i style="width:'+Math.min(100,today.total/DAILY_GOAL*100)+'%"></i></div></div><div><strong>'+mastered().length+'</strong><small>слов освоено</small></div></div>');
};
const routeBeforePicker=go;go=function(p){if(p==='lessonPicker'){showLessonPicker();return}routeBeforePicker(p)};

