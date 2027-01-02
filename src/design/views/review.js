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

function librarianText(recap){
 const {groups:g,comeback,longest,remembered,record,total,goal,variant,grammar}=recap;
 const choose=items=>items[variant%items.length];
 const word=names=>'«'+choose(names)+'»';
 let fact,aside;
 if(comeback){
  const n=recap.errors;
  const count=['','Одна','Две','Три','Четыре','Пять','Шесть','Семь','Восемь','Девять','Десять'][n]||n;
  const noun=n%100>=11&&n%100<=14?'ошибок':n%10===1?'ошибка':n%10>=2&&n%10<=4?'ошибки':'ошибок';
  fact=n?'Так-так, а кто это у нас вспомнил «'+comeback+'»? '+count+' '+noun+' за предыдущие три дня, а сегодня — с первой попытки!':'В прошлый раз «'+comeback+'» ускользнуло. А в этой главе ты вспомнила его с первой попытки!';
  aside='Пожалуй, сниму его с доски розыска.';
 }else if(g.recovered.length){
  fact=choose(['Сначала '+word(g.recovered)+' ускользнуло, а потом ты написала его сама.','В этой главе '+word(g.recovered)+' далось не сразу. Зато потом ты написала его без помощи.','А ведь '+word(g.recovered)+' почти удалось сбежать! После ошибки ты сама вспомнила, как его написать.']);
  aside=choose(['Вот это я называю хорошей развязкой.','Люблю главы с таким поворотом.','Попытка побега отменяется.']);
 }else if(longest){
  fact='Между письменными проверками «'+remembered+'» прошло '+longest+' дн. А ты вспомнила его с первой попытки!';
  aside='Даже пыль с обложки смахнуть не пришлось.';
 }else if(g.first.length){
  fact=choose(['Ты вспомнила '+word(g.first)+' с первой попытки.','С '+word(g.first)+' у тебя всё получилось сразу.','Для '+word(g.first)+' тебе даже не понадобилась подсказка.']);
  aside=choose(['Я уже приготовил подсказку. Придётся убрать обратно.','Подозрительно легко. Мне нравится.','Вот бы все слова так охотно отзывались!','Кажется, у моей подсказки внеплановый выходной.']);
 }else if(g.learned.length){
  fact='Мы только познакомились с '+word(g.learned)+', а ты уже пишешь его по памяти.';
  aside='Я ещё даже не успел подписать корешок!';
 }else if(g.retry.length){
  fact=choose(['Кажется, '+word(g.retry)+' выбрало самую дальнюю полку.','Слово '+word(g.retry)+' ещё играет с нами в прятки.','У нас с '+word(g.retry)+' осталось незаконченное дело.']);
  aside='Оставлю закладку, чтобы мы к нему вернулись.';
 }else if(g.practice.length){
  fact='Сегодня мы разобрали '+word(g.practice)+'.';
  aside='В следующий раз посмотрим, как оно устроилось в памяти.';
 }else if(grammar?.attempts&&Number.isFinite(grammar.correct)){
  fact='В этой главе по грамматике верно '+grammar.correct+' из '+grammar.attempts+'.';
  aside='На этом месте можно и загнуть уголок страницы.';
 }else return {fact:'Ещё одна глава позади!',aside:'Оставлю здесь закладку.'};
 const focus=fact.match(/«([^»]+)»/u)?.[1];
 const retry=g.retry.length?choose(g.retry):null;
 const target=retry||focus;
 let opening='',closing='';
 if(retry){
  if(retry!==focus)opening='А вот «'+retry+'» ещё требует внимания. ';
  aside=choose(['Кажется, оно забралось на самую дальнюю полку.','Я уже оставил закладку на нужной странице.','Похоже, у нас тут любитель пряток.']);
  closing=recap.dueTomorrow?.has(retry)?' Завтра по плану ещё одна встреча.':' К нему ещё вернёмся.';
  if(retry.toLowerCase()==='oversleep'){
   if(retry!==focus)opening='Правда, «'+retry+'» всё ещё предпочитает спать где-то в глубинах твоей памяти. ';
   aside=recap.dueTomorrow?.has(retry)?'Завтра разбудим.':'Пора завести будильник.';
   closing='';
  }
 }else if(g.recovered.length&&g.first.length){
  closing=' А '+word(g.first)+' сразу вспомнилось без подсказки.';
 }
 if(opening)opening='\n\n'+opening;
 if(record)closing+='\n\nА ещё у тебя личный рекорд за день — '+total+' '+form(total)+'!';
 else if(goal)closing+='\n\nИ дневная цель уже взята!';
 return {fact,aside,opening,closing,target};
}
function chapterNote(recap){
 if(!recap)return '<p data-lesson-note>Ещё одна глава в твоей истории.</p>';
 const g=recap.groups,{fact,aside,opening,closing}=librarianText(recap);
 const rows=[
  [g.first,'Сразу по памяти'],[g.learned,'Новые слова'],[g.recovered,'Вспомнила после ошибки'],
  [g.retry,'Ещё потренируем'],[g.practice,'Дополнительно разобрали']
 ];
 const list=rows.filter(([names])=>names.length).map(([names,label])=>
  '<li><strong>'+label+' · '+names.length+'</strong> <span lang="en">'+esc(names.join(', '))+'</span></li>'
 ).join('');
 const details=list?'<details class="chapter-details"><summary>Подробнее о результате</summary><ul class="chapter-words">'+list+'</ul></details>':'';
 return '<p data-lesson-note>'+esc(fact)+' <span data-librarian-aside>'+esc((opening||'')+aside+(closing||''))+'</span></p><p class="librarian-signature">— Твой библиотекарь</p>'+details;
}
function levelSummary(changes){
 if(!changes)return '';
 const rows=[[changes.mastered,'Перешли в «Хорошо освоены»'],[changes.up,'Повысили уровень'],[changes.same,'Остались на прежнем уровне'],[changes.down,'Снизили уровень']];
 const list=rows.filter(([words])=>words.length).map(([words,label])=>
  '<details><summary>'+label+' · '+words.length+'</summary><span lang="en">'+esc(words.join(', '))+'</span></details>'
 ).join('');
 return list?'<section class="chapter-levels"><strong>Как изменился уровень слов</strong>'+list+'</section>':'';
}
function recallSummary(recap){
 if(!recap)return '';
 const {first,recovered,retry}=recap.groups;
 const repeat=recovered.length+retry.length,total=first.length+repeat;
 if(!total)return '';
 const metric=(label,n)=>'<div>'+label+'<strong>'+n+' из '+total+'</strong></div>';
 return '<section class="chapter-recall" aria-label="Результаты повторения">'+
  metric('Вспомнила самостоятельно',first.length)+metric('Нужно повторить',repeat)+
  '<div class="recall-track" aria-hidden="true"><i style="flex:'+first.length+'"></i><i style="flex:'+recovered.length+'"></i><i style="flex:'+retry.length+'"></i></div></section>';
}
function end({reviewKind,remaining,available,grammar,attempts,count,deferred,recap}){
  const title=reviewKind==='errors'?'Работа над ошибками завершена!':reviewKind==='extra'?'Дополнительная глава завершена!':'Глава завершена!';
  const actions=remaining?'<button onclick="startDaily()">Начать следующую главу →</button>':(available?'<button onclick="go(\'extraReview\')">Освежить память →</button>':'')+'<button '+(available?'class="alt" ':'')+'onclick="openPacks()">Добавить новые слова</button>';
  const stats=[],taskForm=n=>n%100>=11&&n%100<=14?'заданий':n%10===1?'задание':n%10>=2&&n%10<=4?'задания':'заданий';
  if(attempts)stats.push(attempts+' '+taskForm(attempts)+' со словами');
  if(!recap&&count)stats.push('Завершено слов — '+count);
  if(grammar?.attempts)stats.push(grammar.attempts+' '+taskForm(grammar.attempts)+' по грамматике');
  return '<div class="eyebrow">THE DAILY EDITION</div><h1 class="page-title">'+title+'</h1><div class="lesson-verdict">'+chapterNote(recap)+'</div>'+recallSummary(recap)+levelSummary(recap?.changes)+(stats.length?'<p class="lesson-result-stats">'+stats.join(' · ')+'</p>':'')+(deferred&&!recap?'<p class="review-caption">Некоторые слова ещё вернутся на повторение</p>':'')+'<div class="extra-actions">'+actions+'</div>';
}

function attention(items){
 return items.length?items.map(p=>'<div class="memory-word"><div><b>'+esc(p.en)+'</b><small>'+esc(p.ru)+'</small></div><span>'+esc(p.labels)+'</span><span class="memory-next">'+esc(p.reviewLabel)+'</span></div>').join(''):'<p>Пока нет активных ошибок</p>';
}
 return Object.freeze({librarianText,complete,blocked,extra,errors,end,attention});
})();
