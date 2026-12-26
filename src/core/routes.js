/* Restore the current route and local practice round on browser reload. */
let restoringRoute=false;
function routeStorageKey(user=cloudUser?.id){return user?'wl-route-v2-'+user:''}
function practiceKey(){return cloudUser?.id?'wl-practice-round-v1-'+cloudUser.id:''}
function savePracticeRound(){
 if(!cloudReady||!cloudUser||page!=='train'||!session)return;
 try{const {ws,right,bingo,...rest}=session;const key=practiceKey();if(session.i>=ws.length||(session.mode===9&&Date.now()-session.started>=60000)){localStorage.removeItem(key);window.libraryCheckpointSave?.();return}
 localStorage.setItem(key,JSON.stringify({...rest,ids:ws.map(w=>w.id),rightIds:right?.map(w=>w.id),bingoIds:bingo?.map(w=>w.id)}))}catch{}
}
function hasSavedPractice(){try{const q=JSON.parse(localStorage.getItem(practiceKey())||'null');return !!(q?.ids?.length&&q.ids.every(id=>state.words.some(w=>w.id===id))&&!(q.mode===9&&Date.now()-q.started>=60000)&&q.i<q.ids.length)}catch{return false}}
function restorePracticeRound(){
 try{const q=JSON.parse(localStorage.getItem(practiceKey())||'null'),map=new Map(state.words.map(w=>[w.id,w]));if(!q?.ids?.length||!q.ids.every(id=>map.has(id))||q.mode===9&&Date.now()-q.started>=60000)return false;
 const {ids,rightIds,bingoIds,...rest}=q;session={...rest,ws:ids.map(id=>map.get(id)),right:rightIds?.map(id=>map.get(id)),bingo:bingoIds?.map(id=>map.get(id))};
 if(session.answered){if(session.mode!==8||session.marked?.includes(session.ws[session.i]?.id))session.i++;session.answered=false}
 if(session.i>=session.ws.length){session=null;localStorage.removeItem(practiceKey());return false}return true
 }catch{return false}
}
function rememberRoute(){
 if(restoringRoute||!cloudReady||!cloudUser)return;
 savePracticeRound();
 try{
 const data={page,volume:currentVolume,scope:$('scope')?.value||session?.scope||'all'};
 if(page==='train'&&session){
 const {ws,right,bingo,...rest}=session;
 data.round={...rest,ids:ws.map(w=>w.id),rightIds:right?.map(w=>w.id),bingoIds:bingo?.map(w=>w.id)};
 }
 sessionStorage.setItem(routeStorageKey(),JSON.stringify(data));
 }catch(e){console.warn('Route cache',e)}
}
const routeLoadBefore=loadAccount;
loadAccount=async function(user){
 let saved=null;try{saved=JSON.parse(sessionStorage.getItem(routeStorageKey(user.id))||'null')}catch{}
 restoringRoute=true;
 try{await routeLoadBefore(user)}finally{restoringRoute=false}
 if(!cloudReady||cloudUser?.id!==user.id)return;
 if(!saved||inviteParam||recoveryPending){render();return;}
 const allowed=['home','words','train','stats','club','account','volume','packs','admin','daily','lessonPicker','extraReview','errorBook','grammar','listening'];
 if(!allowed.includes(saved.page)){render();return;}
 if(saved.page==='admin'&&!adminAllowed()){render();return;}
 if(saved.page==='listening'&&window.libraryResumeListening?.())return;
 if(saved.page==='daily'&&daily){document.body.classList.remove('library-locked');page='daily';renderNav();showDaily();rememberRoute();return}
 if(saved.page==='lessonPicker'){document.body.classList.remove('library-locked');showLessonPicker();rememberRoute();return}
 if(saved.page==='volume'&&Number.isInteger(saved.volume)&&themes()[saved.volume])currentVolume=saved.volume;
 if(saved.page==='train'&&saved.round){
 const q=saved.round,map=new Map(state.words.map(w=>[w.id,w]));
 if(Array.isArray(q.ids)&&q.ids.length&&q.ids.every(id=>map.has(id))&&Number.isInteger(q.mode)&&q.mode>=0&&q.mode<modes.length){
 const {ids,rightIds,bingoIds,...rest}=q;
 session={...rest,ws:ids.map(id=>map.get(id)),right:rightIds?.map(id=>map.get(id)).filter(Boolean),bingo:bingoIds?.map(id=>map.get(id)).filter(Boolean)};
 if(session.answered){
 if(session.mode!==8||session.marked?.includes(session.ws[session.i]?.id))session.i++;
 session.answered=false;
 }
 page='train';render();rememberRoute();return;
 }}
 go(saved.page==='daily'?'home':saved.page);
 if(saved.page==='train'&&$('scope')&&[...$('scope').options].some(o=>o.value===saved.scope))$('scope').value=saved.scope;
 rememberRoute();
};

libraryFlow.around("core/routes:remember-route",(routeRenderBefore)=>function(){if(restoringRoute)return;routeRenderBefore();rememberRoute()});

libraryFlow.around("core/routes:save-restore-route",(routeGoBefore)=>function(p){savePracticeRound();if(p!=='daily'){clearTimeout(advanceTimer);if(page==='daily'&&daily){persistDaily()}}routeGoBefore(p);rememberRoute()});
const routeExerciseBefore=showExercise;
showExercise=function(){
 routeExerciseBefore();
 if(!session)return;
 const s=session,root=document.querySelector('.exercise-page');
 if(root){
 const started=s.rulesSeen||s.i>0||s.matched?.length>0||s.marked?.length>0;
 if(started){
 for(const el of root.querySelectorAll('.practice-rule,.study-caption,.prompt-sub')){
 if(['Нажми, чтобы перевернуть','Собери слово из букв','Восстанови слово','Вставь слово в предложение','Напиши по-английски','Найди английское слово и заполни поле'].includes(el.textContent.trim()))el.remove();
 }
 }
 if(!started&&s.mode===4&&!root.querySelector('.practice-rule'))root.querySelector('.progress')?.insertAdjacentHTML('afterend','<p class="practice-rule">Выбери английское слово и его перевод.</p>');
 }
 rememberRoute();
};

libraryFlow.around("core/routes:remember-lesson-route",(routeDailyBefore)=>function(){routeDailyBefore();rememberRoute()});
const routePickerBefore=showLessonPicker;
showLessonPicker=function(){routePickerBefore();rememberRoute()};
const routeAnswerBefore=answer;
answer=function(ok){if(session)session.rulesSeen=true;routeAnswerBefore(ok);rememberRoute()};
const routePairBefore=pairSide;
pairSide=function(id,left){if(session){session.rulesSeen=true;document.querySelector('.practice-rule')?.remove()}routePairBefore(id,left);rememberRoute()};
const routeBingoBefore=bingoPick;
bingoPick=function(id){if(session){session.rulesSeen=true;document.querySelector('.practice-rule')?.remove()}routeBingoBefore(id);rememberRoute()};
const routeRevealBefore=reveal;
reveal=function(){routeRevealBefore();if(session){session.rulesSeen=true;document.querySelector('.study-card .study-caption')?.remove()}rememberRoute()};
const routePartialBefore=cardRatingPartial;
cardRatingPartial=function(){routePartialBefore();rememberRoute()};
const routeRetryBefore=retryBingo;
retryBingo=function(){routeRetryBefore();rememberRoute()};
window.addEventListener('pagehide',rememberRoute);
document.addEventListener('change',e=>{if(e.target?.id==='scope')rememberRoute()});
window.libraryResumePractice=async function(){await window.libraryCheckpointRefresh?.();if(restorePracticeRound()){page='train';render()}};
const routeTrainBefore=renderTrain;renderTrain=function(m){routeTrainBefore(m);if(!session&&practiceKey()&&hasSavedPractice()){const b=document.createElement('button');b.textContent='Продолжить тренировку →';b.onclick=window.libraryResumePractice;m.prepend(b)}};
const routeStartBefore=start;start=function(mode,scope){savePracticeRound();return routeStartBefore(mode,scope)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberRoute()});
