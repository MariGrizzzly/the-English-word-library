/* Extra chapters and error book presentation. No profile or scheduler reads. */
const libraryReviewView=(()=>{
 const form=n=>n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов';
 const actions=()=>'<div class="extra-actions"><button onclick="go(\'extraReview\')">Повторить ещё слова →</button><button class="alt" onclick="openPacks()">Открыть новую тему</button><button class="ghost" onclick="go(\'train\')">Выбрать игровую механику →</button></div>';
 const complete=()=>'<div class="extra-complete"><h2>На сегодня всё повторено!</h2><p>Но кто сказал, что пора закрывать книгу?</p>'+actions()+'</div>';


function blocked(active,planned){
 return '<section class="page review-page"><div class="eyebrow">THE EXTRA CHAPTER</div><h1 class="page-title">Ещё одна глава?</h1><p>'+(active?'Сначала закончим открытый урок':planned?'В библиотеке уже есть слова для планового урока':'Сначала познакомимся с несколькими словами')+'</p><div class="extra-actions">'+(active||planned?'<button onclick="startDaily()">'+(active?'Продолжить урок':'Начать урок')+' →</button>':'<button onclick="openPacks()">Открыть новую тему</button>')+'<button class="ghost" onclick="go(\'home\')">На читальный стол</button></div></section>';
}

function extra(choice,amount){
  const opts=[['smart','Умное повторение','Подберём слова, которым сейчас нужно больше всего внимания'],['recent','По свежим следам','Закрепим недавно изученные слова'],['memory','Проверка памяти','Вспомним слова, которые давно не встречались']];
  return '<section class="page review-page"><div class="eyebrow">THE EXTRA CHAPTER</div><h1 class="page-title">Ещё одна глава?</h1><fieldset class="extra-choices"><legend>Что сегодня хочется повторить?</legend>'+opts.map(([v,title,desc])=>'<label class="extra-choice"><input type="radio" name="extraCollection" value="'+v+'" '+(choice===v?'checked':'')+' onchange="libraryReviewChoice(this.value)"><span><strong>'+title+'</strong><small>'+desc+'</small></span></label>').join('')+'</fieldset><div class="extra-volume"><span>Количество слов</span><div role="group" aria-label="Количество слов">'+[5,10,20].map(v=>'<button type="button" class="alt" data-extra-amount="'+v+'" aria-pressed="'+(v===amount)+'" onclick="libraryReviewAmount('+v+')">'+v+'</button>').join('')+'</div></div><p id="extraCount" role="status" class="review-caption"></p><div class="extra-actions"><button id="extraBegin" onclick="libraryExtraStart()">Начать повторение →</button><button class="ghost" onclick="go(\'home\')">На читальный стол</button></div></section>';
}

function errors({n,counts,max,verb,active}){
 return '<section class="page review-page error-book-page"><div class="error-book-heading"><div><h1 class="page-title">Книга ошибок</h1><p class="review-caption">Наши маленькие лексические вредители думали, что мы про них забыли</p></div><svg class="error-book-art" viewBox="0 0 80 96" fill="none" aria-hidden="true"><rect x="14" y="10" width="57" height="80" rx="3" fill="#d2bd94"/><rect x="9" y="5" width="57" height="80" rx="3" fill="#784e42" stroke="#ad8b66"/><rect x="15" y="11" width="45" height="68" rx="1" stroke="#d7bb8b"/><path d="M47 6v24l6-5 5 5V6" fill="#d7bb8b"/><text x="37" y="57" font-family="Georgia" font-size="29" text-anchor="middle" fill="#f3e7ca">?</text><path d="M23 67h29m-23 6h17" stroke="#d7bb8b"/></svg></div><div class="error-book-metrics"><div><strong>'+n+'</strong><span>'+form(n)+' '+verb+'</span></div></div>'+(counts.length?'<h2>Над чем работаем</h2><div class="error-skill-list">'+counts.map(x=>'<div class="error-skill-row"><span>'+esc(x.label)+'</span><div class="error-skill-track"><i style="width:'+100*x.count/max+'%"></i></div><b>'+x.count+'</b></div>').join('')+'</div>':'<p class="review-caption">Лексические вредители пока притихли!</p>')+(active?'<p class="review-caption">У тебя уже открыта глава — сначала закончим её</p>':'')+'<div class="extra-actions">'+(active?'<button onclick="startDaily()">Продолжить урок →</button>':n?'<button onclick="libraryErrorsStart()">Поработать над ошибками →</button>':'')+'<button class="ghost" onclick="go(\'home\')">На читальный стол</button></div></section>';
}

function chapterNote(recap){
 if(!recap)return '<p data-lesson-note>Ещё одна глава в твоей истории.</p>';
 const {groups:g,comeback,longest,remembered,record,total,goal,variant,grammar}=recap;
 const choose=items=>items[variant%items.length];
 let lead;
 if(record)lead='Личный рекорд за день! Закреплено слов — '+total+'.';
 else if(goal)lead='Дневная цель взята! На сегодня уже '+total+' '+form(total)+'.';
 else if(comeback)lead='В прошлый раз «'+comeback+'» ускользнуло. Сегодня — с первой попытки!';
 else if(g.recovered.length)lead=choose(['А вот и камбэк!','Было трудно, но ты вспомнила!','Память разогрелась по ходу главы.','Память взяла реванш!']);
 else if(longest)lead='«'+remembered+'» — с первой попытки спустя '+longest+' дн. после прошлой проверки!';
 else if(g.retry.length)lead=choose(['Нашлись кандидаты на второй раунд.','Теперь знаем, что освежить.','У этой главы будет продолжение.','Оставим закладку на этом месте.']);
 else if(g.learned.length)lead=choose(['На полке пополнение!','Познакомились и уже пишем по памяти.','Свежая партия слов готова к повторению.']);
 else if(g.first.length)lead=choose(['Вот это память!','На полке ничего не запылилось.','Сегодня без долгих поисков в памяти.','Старые знакомые на месте!','Память сегодня в ударе.']);
 else if(grammar?.attempts&&Number.isFinite(grammar.correct))lead='Грамматика в этой главе — '+grammar.correct+' из '+grammar.attempts+'.';
 else lead='Ещё одна глава позади!';
 const rows=[
  [g.first,'Сразу по памяти'],[g.learned,'Новые слова'],[g.recovered,'Вспомнила после ошибки'],
  [g.retry,'Ещё потренируем'],[g.practice,'Дополнительно разобрали']
 ];
 const list=rows.filter(([names])=>names.length).map(([names,label])=>{
  const sample=names.slice(0,3).join(', ');
  const more=names.length>3?'<details><summary>Ещё '+(names.length-3)+'</summary><span lang="en">'+esc(names.slice(3).join(', '))+'</span></details>':'';
  return '<li><strong>'+label+' · '+names.length+'</strong> <span lang="en">'+esc(sample)+'</span>'+more+'</li>';
 }).join('');
 return '<p data-lesson-note>'+esc(lead)+'</p>'+(list?'<ul class="chapter-words">'+list+'</ul>':'');
}
function end({reviewKind,remaining,available,grammar,attempts,count,deferred,recap}){
  const title=reviewKind==='errors'?'Работа над ошибками завершена!':reviewKind==='extra'?'Дополнительная глава завершена!':'Глава завершена!';
  const actions=remaining?'<button onclick="startDaily()">Начать следующую главу →</button>':(available?'<button onclick="go(\'extraReview\')">Освежить память →</button>':'')+'<button '+(available?'class="alt" ':'')+'onclick="openPacks()">Добавить новые слова</button>';
  const stats=[],taskForm=n=>n%100>=11&&n%100<=14?'заданий':n%10===1?'задание':n%10>=2&&n%10<=4?'задания':'заданий';
  if(attempts)stats.push(attempts+' '+taskForm(attempts)+' со словами', count+' '+form(count)+' закреплено');
  if(grammar?.attempts)stats.push(grammar.attempts+' '+taskForm(grammar.attempts)+' по грамматике');
  return '<div class="eyebrow">THE DAILY EDITION</div><h1 class="page-title">'+title+'</h1><div class="lesson-verdict">'+chapterNote(recap)+'</div>'+(stats.length?'<p class="lesson-result-stats">'+stats.join(' · ')+'</p>':'')+(deferred&&!recap?'<p class="review-caption">Некоторые слова ещё вернутся на повторение</p>':'')+'<div class="extra-actions">'+actions+'</div>';
}

function attention(items){
 return items.length?items.map(p=>'<div class="memory-word"><div><b>'+esc(p.en)+'</b><small>'+esc(p.ru)+'</small></div><span>'+esc(p.labels)+'</span><span class="memory-next">'+esc(p.reviewLabel)+'</span></div>').join(''):'<p>Пока нет активных ошибок</p>';
}
 return Object.freeze({complete,blocked,extra,errors,end,attention});
})();
