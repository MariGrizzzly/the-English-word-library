/* Home presentation: prepared data in, HTML/DOM out. Never reads the learning store. */
const libraryHomeView=(()=>{
 const bookClasses=['green','burgundy','brown','blue'];
 const wordForm=n=>n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов';
function layout({date,pendingCount,fresh,repeats,errors,latest,latestCount,masteredCount,total,books}){
 return `<section class="desk-scene"><div class="desk-head"><h1>Мой читальный стол</h1><small>${date}</small></div>
 <section class="open-book desk-lesson"><article class="leaf left-leaf"><div class="eyebrow">THE DAILY EDITION</div><h1 class="lesson-title">Твой урок <br>на сегодня</h1><div class="ornament">❧</div><p style="font:italic 17px Georgia;color:#756348">Every word opens a new world.</p><div class="folio">01</div></article><article class="leaf right-leaf"><div class="ribbon"></div><div class="eyebrow">ГЛАВА ДНЯ</div><div class="lesson-count"><div><b>${fresh}</b><small>Новых слов</small></div><div><b>${repeats}</b><small>На повторение</small></div></div><p>${pendingCount?'Слов сегодня: '+pendingCount:'На сегодня всё повторено'}</p><button onclick="startDaily()">${pendingCount?'Начать урок':'Повторить ещё'} →</button><button class="ink-link" onclick="go('train')">Выбрать упражнение</button><div class="folio">02</div></article></section>
 <aside class="desk-incoming"><div class="eyebrow">ACCESSIONS</div><h2>Словарь</h2><small class="latest-source-label">Источник последнего добавления</small><p class="latest-source-name" style="font:19px Georgia;margin:7px 0">${esc(latest||'Пока нет слов')}</p><small>${latest?latestCount+' '+wordForm(latestCount):''}</small><button onclick="go('words');document.getElementById('bulk').focus()">+ Добавить слова</button></aside>
 <aside class="desk-club"><h2>Клуб</h2><div class="club-line">Ты<b>${masteredCount} / ${total}</b><small>слов освоено</small></div><div class="club-line">Сестра<b>—</b><small>Нет подключения</small></div><button onclick="go('club')">Открыть клуб →</button></aside>
 <div class="desk-bottom"><button class="error-volume" onclick="openErrors()"><small>THE SECOND CHANCE</small><strong>Книга ошибок</strong><span>${errors} слов</span></button><article class="desk-slip"><h3>Читательский формуляр</h3><div class="ledger"><span>Книг<b>${books.length}</b></span><span>Слов<b>${total}</b></span><span>Освоено<b>${masteredCount}</b></span></div><button onclick="go('stats')">Мой прогресс →</button></article><button class="desk-games" onclick="go('train')"><small>THE PRACTICE COLLECTION</small><strong>Игровые книги</strong><span>12 механик</span></button></div></section>
 <section class="desk-library-title"><h2>Моя библиотека</h2><button onclick="go('words')">Открыть каталог →</button></section><section class="bookcase">${Array.from({length:Math.ceil(books.length/4)},(_,r)=>`<div class="shelf">${books.slice(r*4,r*4+4).map(({theme,wordCount,masteredCount,progress},j)=>{let i=r*4+j;return `<button class="book ${bookClasses[i%4]}" onclick="openTheme(${i})"><small>VOL. ${String(i+1).padStart(2,'0')}</small><div class="book-ornament">❦</div><strong>${esc(theme)}</strong><p>${wordCount} слов</p><div class="meter"><i style="width:${progress}%"></i></div><small>${masteredCount} освоено</small></button>`}).join('')}</div>`).join('')}</section>`;
}

function legacyButton(m,active,due){
 const b=m.querySelector('.desk-lesson .right-leaf button');
 if(b){b.setAttribute('onclick','startDaily()');b.textContent=active?'Продолжить урок →':due?'Начать урок →':'Повторить слова →';}
 m.querySelector('.desk-lesson .ink-link')?.remove();
}
function lesson(m){return m.querySelector('.desk-lesson .right-leaf')}
function counts(right,fresh,review){
 const el=right.querySelector('.lesson-count');if(el)el.innerHTML='<div><b>'+fresh+'</b><small>Новых слов</small></div><div><b>'+review+'</b><small>На повторение</small></div>';
}
function legacyLesson(right,{fresh,repeats,remaining,total}){
 counts(right,fresh,repeats);
 const p=right.querySelector('p');if(p)p.textContent='Осталось сегодня: '+remaining+' из '+total+' в словаре';
}
function legacyClub(m,masteredCount,total){
 const club=m.querySelector('.desk-club .club-line');if(club)club.innerHTML='Ты<b>'+masteredCount+' / '+total+'</b><small>Освоено во всём словаре</small>';
}
function account(m,people,total){
 const box=m.querySelector('.desk-club');if(!box)return;
 box.querySelectorAll('.club-line')[1]?.remove();
 const b=box.querySelector('button');if(b)b.insertAdjacentHTML('beforebegin',people.map(x=>'<div class="club-line">'+esc(x.display_name)+'<b>'+x.mastered+' / '+total+'</b><small>слов освоено</small></div>').join('')||'<p>Пригласи сестру в клуб</p>');
}
function adaptive(right,{fresh,review,remaining,active,tasks}){
 counts(right,fresh,review);
 const p=right.querySelector('p');if(p)p.textContent=remaining?'В уроке: '+tasks+' заданий · до 24 за урок':'На сегодня всё повторено';
 const b=right.querySelector('button');if(b)b.textContent=active?'Продолжить урок →':remaining?'Начать урок →':'Урок завершён';if(b&&!remaining)b.disabled=true;
}
function goalLesson(right,{fresh,review,active,tasks,estimate}){
 counts(right,fresh,review);
 const p=right.querySelector('p');if(p)p.textContent=active?'Осталось '+tasks+' заданий':fresh?'Выбери объём нового урока':review?'До 10 слов на повторение · ~'+estimate+' мин':'На сегодня всё повторено';
 const b=right.querySelector('button');if(b){b.disabled=!active&&!fresh&&!review;b.textContent=active?'Продолжить урок →':fresh||review?'Начать урок →':'Урок завершён';
 if(!active&&(fresh||review))b.insertAdjacentHTML('afterend','<button class="ghost" onclick="showLessonPicker()">Выбрать количество слов</button>')}
}
function goalStats(m,{today,goal,masteredCount}){
 const desk=m.querySelector('.desk-head');
 if(desk)desk.insertAdjacentHTML('beforeend','<div class="desk-daily-stats"><div><span class="stat-symbol">✦</span><strong>'+today.streak+'</strong><small>дней подряд</small></div><div><strong>'+today.total+' / '+goal+'</strong><small>дневная цель</small><div class="progress"><i style="width:'+Math.min(100,today.total/goal*100)+'%"></i></div></div><div><strong>'+masteredCount+'</strong><small>слов освоено</small></div></div>');
}
function packs(m,html){
 const incoming=m.querySelector('.desk-incoming');if(incoming)incoming.insertAdjacentHTML('beforeend','<button class="alt" onclick="openPacks()">Готовые наборы слов</button>');
 if(html)m.querySelector('.desk-lesson')?.insertAdjacentHTML('afterend',html);
}
function memory(m,started,total){
 const stats=m.querySelectorAll('.desk-progress-strip .desk-stat');
 if(stats[2])stats[2].innerHTML='<strong>'+started+' / '+total+'</strong><span>слов начато</span>';
 const own=m.querySelector('.desk-club .club-line');if(own){const small=own.querySelector('small');if(small)small.textContent='слов хорошо освоено';own.insertAdjacentHTML('beforeend','<small class="club-started">'+started+' слов уже в работе или освоено</small>')}
}
function grammarBook(m){
 const bookcase=m.querySelector('.bookcase');if(bookcase)bookcase.insertAdjacentHTML('beforeend','<div class="shelf grammar-shelf"><button class="book grammar-spine" onclick="grammarOpen()"><small>GRAMMAR · VOL. 01</small><strong>Prepositions of time and place</strong><p>20 правил · 2 главы</p></button></div>');
}
function errorCount(m,n){
 const error=m.querySelector('.error-volume span');if(error)error.textContent=n?n+' '+wordForm(n)+(n%10===1&&n%100!==11?' требует внимания':' требуют внимания'):'Пока всё спокойно';
}
function reviewResume(right,kind){
 const b=right.querySelector('button');if(b&&kind)b.textContent=kind==='errors'?'Продолжить работу над ошибками →':'Продолжить повторение →';
}
function removeMilestones(m){m.querySelectorAll('.library-milestone').forEach(x=>x.remove())}
function reviewOnly(m,right,amount){
 const counts=right.querySelector('.lesson-count'),p=right.querySelector('p'),b=right.querySelector('button');
 if(counts)counts.innerHTML='<div><b>'+amount+'</b><small>'+wordForm(amount)+' ждут повторения</small></div>';
 if(p)p.textContent='Сегодня закрепляем уже знакомые слова';
 if(b){b.disabled=false;b.textContent='Начать повторение →';right.querySelectorAll('.ink-link').forEach(x=>x.remove());b.insertAdjacentHTML('afterend','<button class="ghost review-pack-link" onclick="openPacks()">Пополнить библиотеку →</button>')}
 removeMilestones(m);
}
function complete(m,right,html){removeMilestones(m);right.innerHTML='<div class="ribbon"></div>'+html+'<div class="folio">02</div>'}
function grammarReady(right){right.innerHTML='<div class="ribbon"></div><h2>Грамматика на сегодня</h2><p>Закрепим правила в разных ситуациях</p><button onclick="libraryGrammarResume()">Продолжить урок →</button><div class="folio">02</div>'}
function pendingGrammar(m){const right=lesson(m);if(right)right.innerHTML='<div class="ribbon"></div><h2>Продолжим урок?</h2><p>Остались задания по грамматике.</p><button onclick="startDaily()">Продолжить урок →</button><div class="folio">02</div>'}


function compactHead(head,{date,day,today,goal,masteredCount}){
 const days=today.streak,dayLabel=days%100>=11&&days%100<=14?'дней':days%10===1?'день':days%10>=2&&days%10<=4?'дня':'дней';
 head.innerHTML='<time class="desk-date" datetime="'+day+'">'+esc(date)+'</time><button class="desk-progress-strip" onclick="go(\'stats\')" aria-label="Открыть мой прогресс"><span class="desk-stat"><span class="desk-star" aria-hidden="true">✦</span><strong>'+days+'</strong><span>'+dayLabel+' подряд</span></span><span class="desk-stat desk-stat-goal"><strong>'+today.total+' / '+goal+'</strong><span>дневная цель</span><span class="desk-goal-track"><i style="width:'+Math.min(100,today.total/goal*100)+'%"></i></span></span><span class="desk-stat"><strong>'+masteredCount+'</strong><span>слов освоено</span></span><span class="desk-progress-arrow" aria-hidden="true">↗</span></button>';
}
function compact(m,model){
 const head=m.querySelector('.desk-head');if(head)compactHead(head,model);
 m.querySelector('.desk-slip')?.remove();
}
function compactGame(m){
 const game=m.querySelector('.desk-games span');if(game)game.textContent='Самостоятельная практика';
}
 return Object.freeze({layout,lesson,legacyButton,legacyLesson,legacyClub,account,adaptive,goalLesson,goalStats,packs,memory,grammarBook,errorCount,reviewResume,reviewOnly,complete,grammarReady,pendingGrammar,compact,compactGame});
})();
