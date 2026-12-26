/* Extra chapters and the error book share the daily lesson queue and personal knowledge profile. */
function installLibraryReviewScreens(){
 const K=libraryKnowledge,R=libraryKnowledgeRuntime;
 let choice='smart',amount=10,choiceOwner='';
 const form=n=>n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов';
 const planned=()=>{const p=learningPools();return p.fresh.length+p.review.length>0};
 const available=()=>R.profiles();
 const canExtra=()=>!activeDaily()&&!planned()&&!window.libraryGrammarPending?.()&&available().length>0;
 const choose=(kind,n)=>K.selection(available(),kind,n);
 const actions=()=>'<div class="extra-actions"><button onclick="go(\'extraReview\')">Повторить ещё слова →</button><button class="alt" onclick="openPacks()">Открыть новую тему</button><button class="ghost" onclick="go(\'train\')">Выбрать игровую механику →</button></div>';
 const complete=()=>'<div class="extra-complete"><h2>На сегодня всё повторено!</h2><p>Но кто сказал, что пора закрывать книгу?</p>'+actions()+'</div>';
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
   m.innerHTML='<section class="page review-page"><div class="eyebrow">THE EXTRA CHAPTER</div><h1 class="page-title">Ещё одна глава?</h1><p>'+(activeDaily()?'Сначала закончим открытый урок':planned()?'В библиотеке уже есть слова для планового урока':'Сначала познакомимся с несколькими словами')+'</p><div class="extra-actions">'+(activeDaily()||planned()?'<button onclick="startDaily()">'+(activeDaily()?'Продолжить урок':'Начать урок')+' →</button>':'<button onclick="openPacks()">Открыть новую тему</button>')+'<button class="ghost" onclick="go(\'home\')">На читальный стол</button></div></section>';return;
  }
  const opts=[['smart','Умное повторение','Подберём слова, которым сейчас нужно больше всего внимания'],['recent','По свежим следам','Закрепим недавно изученные слова'],['memory','Проверка памяти','Вспомним слова, которые давно не встречались']];
  m.innerHTML='<section class="page review-page"><div class="eyebrow">THE EXTRA CHAPTER</div><h1 class="page-title">Ещё одна глава?</h1><fieldset class="extra-choices"><legend>Что сегодня хочется повторить?</legend>'+opts.map(([v,title,desc])=>'<label class="extra-choice"><input type="radio" name="extraCollection" value="'+v+'" '+(choice===v?'checked':'')+' onchange="libraryReviewChoice(this.value)"><span><strong>'+title+'</strong><small>'+desc+'</small></span></label>').join('')+'</fieldset><div class="extra-volume"><span>Количество слов</span><div role="group" aria-label="Количество слов">'+[5,10,20].map(v=>'<button type="button" class="alt" data-extra-amount="'+v+'" aria-pressed="'+(v===amount)+'" onclick="libraryReviewAmount('+v+')">'+v+'</button>').join('')+'</div></div><p id="extraCount" role="status" class="review-caption"></p><div class="extra-actions"><button id="extraBegin" onclick="libraryExtraStart()">Начать повторение →</button><button class="ghost" onclick="go(\'home\')">На читальный стол</button></div></section>';
  updatePicker();
 }
 function renderErrors(m){
  const ps=available(),active=K.rank(ps.filter(p=>p.active.length)),resolved=ps.filter(p=>p.ever&&!p.active.length).length;
  const counts=Object.entries(K.labels).map(([k,label])=>({label,count:active.filter(p=>p.active.some(b=>b.key===k)).length})).filter(x=>x.count>0);
  const max=Math.max(1,...counts.map(x=>x.count)),n=active.length,verb=n%10===1&&n%100!==11?'сопротивляется':'сопротивляются';
  m.innerHTML='<section class="page review-page error-book-page"><div class="error-book-heading"><div><h1 class="page-title">Книга ошибок</h1><p class="review-caption">Наши маленькие лексические вредители думали, что мы про них забыли</p></div><svg class="error-book-art" viewBox="0 0 80 96" fill="none" aria-hidden="true"><rect x="14" y="10" width="57" height="80" rx="3" fill="#d2bd94"/><rect x="9" y="5" width="57" height="80" rx="3" fill="#784e42" stroke="#ad8b66"/><rect x="15" y="11" width="45" height="68" rx="1" stroke="#d7bb8b"/><path d="M47 6v24l6-5 5 5V6" fill="#d7bb8b"/><text x="37" y="57" font-family="Georgia" font-size="29" text-anchor="middle" fill="#f3e7ca">?</text><path d="M23 67h29m-23 6h17" stroke="#d7bb8b"/></svg></div><div class="error-book-metrics"><div><strong>'+n+'</strong><span>'+form(n)+' '+verb+'</span></div></div>'+(counts.length?'<h2>Над чем работаем</h2><div class="error-skill-list">'+counts.map(x=>'<div class="error-skill-row"><span>'+esc(x.label)+'</span><div class="error-skill-track"><i style="width:'+100*x.count/max+'%"></i></div><b>'+x.count+'</b></div>').join('')+'</div>':'<p class="review-caption">Лексические вредители пока притихли!</p>')+(activeDaily()?'<p class="review-caption">У тебя уже открыта глава — сначала закончим её</p>':'')+'<div class="extra-actions">'+(activeDaily()?'<button onclick="startDaily()">Продолжить урок →</button>':n?'<button onclick="libraryErrorsStart()">Поработать над ошибками →</button>':'')+'<button class="ghost" onclick="go(\'home\')">На читальный стол</button></div></section>';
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

 libraryFlow.around("learning/review:review-home",(oldHome)=>function(m){
  oldHome(m);
  const ps=available(),error=m.querySelector('.error-volume span');
  if(error){const n=ps.filter(p=>p.active.length).length;error.textContent=n?n+' '+form(n)+(n%10===1&&n%100!==11?' требует внимания':' требуют внимания'):'Пока всё спокойно'}
  const right=m.querySelector('.desk-lesson .right-leaf');if(!right)return;
  if(daily?.grammarStage==='pending')return;
  if(activeDaily()){
   const b=right.querySelector('button');
   if(b&&daily.reviewKind)b.textContent=daily.reviewKind==='errors'?'Продолжить работу над ошибками →':'Продолжить повторение →';
   return;
  }
  const pools=learningPools();
  if(!pools.fresh.length&&pools.review.length){
   const counts=right.querySelector('.lesson-count'),p=right.querySelector('p'),b=right.querySelector('button');
   if(counts)counts.innerHTML='<div><b>'+pools.review.length+'</b><small>'+form(pools.review.length)+' ждут повторения</small></div>';
   if(p)p.textContent='Сегодня закрепляем уже знакомые слова';
   if(b){b.disabled=false;b.textContent='Начать повторение →';right.querySelectorAll('.ink-link').forEach(x=>x.remove());b.insertAdjacentHTML('afterend','<button class="ghost review-pack-link" onclick="openPacks()">Пополнить библиотеку →</button>')}
   m.querySelectorAll('.library-milestone').forEach(x=>x.remove());return;
  }
  if(!pools.fresh.length&&!pools.review.length&&ps.length){
   m.querySelectorAll('.library-milestone').forEach(x=>x.remove());
   right.innerHTML='<div class="ribbon"></div>'+complete()+'<div class="folio">02</div>'; const uid=cloudUser?.id;window.libraryGrammarLoad?.().then(ok=>{if(ok&&page==='home'&&cloudUser?.id===uid&&right.isConnected&&daily?.grammarStage!=='pending'&&window.libraryGrammarPending?.()){right.innerHTML='<div class="ribbon"></div><h2>Грамматика на сегодня</h2><p>Закрепим правила в разных ситуациях</p><button onclick="libraryGrammarResume()">Продолжить урок →</button><div class="folio">02</div>'}});
  }
 });

 libraryFlow.around("learning/review:extra-review-end",(oldEnd)=>function(){
  oldEnd();
  const root=$('main').querySelector('.lesson-complete,.exercise-page');if(!root)return;
  const d=daily,p=learningPools(),remaining=p.fresh.length+p.review.length;
  const title=d?.reviewKind==='errors'?'Работа над ошибками завершена!':d?.reviewKind==='extra'?'Дополнительная глава завершена!':'Глава завершена!';
  const actions=remaining?'<button onclick="startDaily()">Начать следующую главу →</button>':(available().length?'<button onclick="go(\'extraReview\')">Освежить память →</button>':'')+'<button '+(available().length?'class="alt" ':'')+'onclick="openPacks()">Добавить новые слова</button>';
  root.classList.add('lesson-complete');
  const grammar=d?.grammarStats,stats=[],taskForm=n=>n%100>=11&&n%100<=14?'заданий':n%10===1?'задание':n%10>=2&&n%10<=4?'задания':'заданий';
  if(d?.attempts)stats.push(d.attempts+' '+taskForm(d.attempts)+' со словами', (d.done?.length||0)+' '+form(d.done?.length||0)+' закреплено');
  if(grammar?.attempts)stats.push(grammar.attempts+' '+taskForm(grammar.attempts)+' по грамматике');
  root.innerHTML='<div class="eyebrow">THE DAILY EDITION</div><h1 class="page-title">'+title+'</h1><div class="lesson-verdict"><p data-lesson-note>Ещё одна глава в твоей истории.</p></div>'+(stats.length?'<p class="lesson-result-stats">'+stats.join(' · ')+'</p>':'')+((d?.deferred||[]).length?'<p class="review-caption">Некоторые слова ещё вернутся на повторение</p>':'')+'<div class="extra-actions">'+actions+'</div>';
  libraryLessonNote(root,d);
 });

 libraryFlow.around("learning/review:review-progress",(oldStats)=>function(m){
  oldStats(m);
  const head=[...m.querySelectorAll('h2')].find(x=>x.textContent.trim()==='Слова, которым нужно больше внимания');if(!head)return;
  let next=head.nextElementSibling;while(next&&next.tagName!=='H2'&&!next.classList.contains('practice-stat-detail')){const old=next;next=next.nextElementSibling;old.remove()}
  const items=K.rank(available().filter(p=>p.active.length)).slice(0,8);
  head.insertAdjacentHTML('afterend',items.length?items.map(p=>'<div class="memory-word"><div><b>'+esc(p.word.en)+'</b><small>'+esc(p.word.ru)+'</small></div><span>'+esc(p.active.map(b=>K.labels[b.key]).join(', '))+'</span><span class="memory-next">'+esc(nextReviewLabel(p.word))+'</span></div>').join(''):'<p>Пока нет активных ошибок</p>');
 });
}
installLibraryReviewScreens();

