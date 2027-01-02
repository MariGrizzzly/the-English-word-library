/* Daily lesson presentation. Templates accept display values; scheduling, grading and persistence stay in controllers. */
const libraryLessonView=(()=>{
const dailyLabels={odd:'Найди лишнее слово',contrastPair:'Различаем слова',meaning:'Напиши перевод по-русски',bridge:'Вспомни значение · без оценки',scene:'Какое слово описывает ситуацию?',pairs:'Соедини четыре пары',tiles:'Собери предложение',gapChoice:'Выбери слово для пропуска',intro:'Знакомство',recognize:'Выбери перевод',context:'Значение в контексте',cloze:'Слово в предложении',story:'История с пропуском',dialogue:'Закончи диалог',situation:'Жизненная ситуация',similar:'Похожие слова',reading:'Мини-история',paraphrase:'Перефразируй',translation:'Переведи предложение',compose:'Составь предложение',reversecard:'Вспомни значение',dictation:'На слух',support:'Восстанови слово',write:'Напиши по-английски'};


function tokenMarkup(text,contextual=false){
 const action=contextual?'lookupFromText(this)':'lookupContext(this.dataset.word)';
 return text.split(/([A-Za-z]+(?:['’\-][A-Za-z]+)*)/g).map((part,i)=>i%2?'<button type="button" class="context-token" data-word="'+esc(part)+'" onclick="'+action+'">'+esc(part)+'</button>':esc(part)).join('')}


function context(example,en,showWord){
 const p=example.split('___');
 return '<div class="context-sentence">'+tokenMarkup(p[0])+(showWord?'<strong class="context-target">'+esc(en)+'</strong>':'<strong class="context-target">____</strong>')+tokenMarkup(p[1].replace(/\.\s*$/,''))+'</div><div id="lookupPanel" aria-live="polite"></div>';
}


function fitSentence(field){
 // No layout work for ordinary single-word answers.
 field.style.height='auto';
 const border=field.offsetHeight-field.clientHeight;
 field.style.height=(field.scrollHeight+border)+'px';
}
function input(placeholder='Ответ по-английски',sentence=false){
 const attrs='id="dailyResponse" maxlength="400" autocomplete="off" aria-label="'+esc(placeholder)+'" placeholder="'+esc(placeholder)+'"';
 const field=sentence?'<textarea '+attrs+' rows="2" class="sentence-answer" oninput="libraryLessonView.fitSentence(this)"></textarea>':'<input '+attrs+'>';
 return '<form onsubmit="event.preventDefault();checkDaily()">'+field+'<div class="page-actions"><button type="submit">Проверить</button><button type="button" class="ghost" onclick="dailyAnswer(false)">Не помню</button></div></form>';
}

function practiceFeedback(text,ok){
 return '<div class="feedback '+(ok?'ok':'typo')+'">'+esc(text)+'</div><button class="alt" onclick="showDaily()">Продолжить</button>';
}
function practiceMarkup(t){
 const button=(text,i,side)=>'<button type="button" class="alt" data-index="'+i+'" data-side="'+side+'" aria-pressed="false">'+esc(text)+'</button>';
 const note='<p id="practiceNote" class="sentence-instruction" aria-live="polite"></p>';
 if(t.stage==='pairs'){
  return '<div id="wordPractice"><div class="word-pairs">'+t.pairs.map((x,i)=>button(x.en,i,'en')+button(t.pairs[t.order[i]].ru,t.order[i],'ru')).join('')+'</div>'+note+'</div>';
 }
 return '<div id="wordPractice"><div class="sentence-prompt">'+esc(t.prompt)+'</div><p>Нажимай на слова по порядку.</p>'+note+'<div class="page-actions">'+t.tokens.map((x,i)=>button(x,i,'tile')).join('')+'</div><div class="page-actions"><button data-action="undo" id="undoOrder" class="ghost" disabled>Убрать последнее</button><button data-action="check" id="checkOrder" disabled>Сравнить с примером</button></div></div>';
}
function task({stage,practice,en,ru,example,question,choices,attempts,limit,remaining},contextHtml){
 let html='';
 if(stage==='pairs'||stage==='tiles'){
 html=practiceMarkup(practice);
 }else if(stage==='meaning'||stage==='bridge'){
 html='<div class="prompt">'+esc(en)+'</div>'+input('Один перевод по-русски');
 }else if(stage==='scene'){
 html='<div class="sentence-prompt">'+esc(question)+'</div><p class="sentence-instruction">Напиши изучаемое слово или выражение по-английски.</p>'+input();
 }else if(['gapChoice','contrastPair','odd'].includes(stage)){
 html='<div class="sentence-prompt">'+esc(question)+'</div><div class="options" id="wordPractice">'+choices.map((x,i)=>'<button class="alt" data-index="'+i+'">'+esc(x.text)+'</button>').join('')+'</div>';
 }else if(stage==='intro'||stage==='reversecard'){
 html='<button class="study-card" id="introCard" onclick="flipAdaptiveCard()"><span class="study-term">'+esc(en)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span></button><div id="introActions"></div>';
 }else if(stage==='recognize'||stage==='similar'){
 html=(stage==='similar'?'<p class="prompt-sub">Выбери слово, подходящее по смыслу</p>'+contextHtml:'<div class="prompt">'+esc(en)+'</div>')+'<div class="options">'+choices.map((x,i)=>'<button class="alt" onclick="dailyAnswer('+x.ok+')">'+esc(x.text)+'</button>').join('')+'<button class="ghost" onclick="dailyAnswer(false)">Не помню</button></div>';
 }else if(['context','cloze','story','dialogue','reading'].includes(stage)&&example){
 html= (['context','reading'].includes(stage)?'<p class="prompt-sub">Прочитай и напиши перевод выделенного слова</p>':'')+contextHtml+input(['context','reading'].includes(stage)?'Ответ по-русски':'Ответ по-английски');
 }else if(stage==='situation'){
 const meaning=String(ru||'').trim();
 const cue=meaning&&!String(question).includes('«'+meaning+'»')
  ?'Используй слово или выражение со значением «<strong>'+esc(meaning)+'</strong>». '
  :'';
 html='<div class="sentence-prompt">'+esc(question)+'</div><p class="sentence-instruction">'+cue+'Ответь короткой фразой или предложением по-английски.</p>'+input('Твой ответ по-английски',true);
 }else if(stage==='compose'){
 html='<p class="sentence-instruction">Составь своё предложение с этим словом или выражением.</p><div class="prompt sentence-target">'+esc(en)+'</div><p class="prompt-sub">'+esc(ru)+'</p>'+input('Напиши предложение по-английски',true);
 }else if(['paraphrase','translation'].includes(stage)){
 const prompt=stage==='paraphrase'?'Перефразируй, используя '+en+': '+question:question;
 html='<div class="prompt">'+esc(prompt)+'</div>'+input('Напиши предложение по-английски',true);
 }else if(stage==='dictation'){
 html='<p class="prompt-sub">Послушай и напиши слово</p><button class="alt" onclick="playDailyWord()">🔊 Прослушать</button>'+input();
 }else{
 html='<div class="prompt">'+esc(ru)+'</div>'+(stage==='support'&&practice?.mask?'<p class="prompt-sub">'+esc(practice.mask)+'</p><p>Напиши слово целиком.</p>':stage==='support'?'<p class="prompt-sub">'+en.trim().split(/\s+/).map((word,j)=>'<span style="display:inline-block;margin:0 .28em;white-space:nowrap">'+esc([...word].map((c,i)=>j===0&&i===0||!/[a-z]/i.test(c)?c:'·').join(' '))+'</span>').join(' ')+'</p>':'')+input();
 }
  return '<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>'+esc(practice?.caption||dailyLabels[stage]||'Повторение')+'</small><small>'+Math.min(attempts+1,limit)+' / '+Math.min(attempts+remaining,limit)+' заданий</small></div><div class="progress"><i style="width:'+100*attempts/Math.max(1,attempts+remaining)+'%"></i></div>'+html+'<div id="feedback" aria-live="polite"></div></article></div>';
}

function adaptiveFeedback(ok,feedback,en,ru){
 return '<div class="feedback '+(ok?'ok':'error')+'">'+esc(ok===true?'✓ Верно':feedback||('Правильный ответ: '+en+' — '+ru))+'</div><button class="alt" onclick="showDaily()">Продолжить</button>';
}

function correction(en,ru,message){
 return '<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>Закрепляем написание</small><small>Тренировка без оценки</small></div><p>'+esc(message)+'</p><div class="prompt">'+esc(en)+'</div><p class="prompt-sub">'+esc(ru)+'</p>'+input('Введи английское слово').replace('Не помню','Пропустить')+'<div id="feedback" aria-live="polite"></div></article></div>';
}

// The view owns the positive verdict; callers and AI sometimes include it in the detail.
function correctFeedback(feedback){
 const text=String(feedback||'').trim().replace(/^[✓✔]\s*/u,'');
 const detail=text.replace(/^верно(?:[.!:,·]+\s*|$)/iu,'').trim();
 return '✓ Верно'+(detail?' · '+detail:'');
}
function ladderFeedback(ok,feedback,en,ru,typoNeutral){
 return '<div class="feedback '+(typoNeutral?'typo':ok?'ok':'error')+'">'+esc(ok===true?correctFeedback(feedback):feedback||('Правильный ответ: '+en+' — '+ru))+'</div><button class="alt" onclick="showDaily()">Продолжить</button>';
}

function sentenceFeedback({tone,title,term,meaning,note,example,stretch,grammar},{review=false,retry=false}={}){
 const style=tone==='ok'?'ok':tone==='error'?'error':'typo';
 const answer=tone==='ok'?'':'<p class="sentence-solution" data-sentence-text><strong>'+esc(term)+' — '+esc(meaning)+'</strong></p>';
 const detail=note?'<p data-sentence-text>'+esc(note)+'</p>':'';
 const sentence=text=>'<p class="sentence-example" lang="en">'+tokenMarkup(text,true)+'</p>';
 const line=(label,content)=>'<div class="sentence-line"><span>'+label+'</span>'+content+'</div>';
 const sample=grammar
  ?line('Но внимательно следи за грамматикой:',detail+(example?sentence(example):''))
  :detail+(example?line(tone==='ok'?'Можно сказать так':'Пример ответа',sentence(example)):'');
 const more=stretch?line('Вариант чуть сложнее',sentence(stretch)):'';
 return '<div class="feedback '+style+' sentence-feedback"><strong>'+esc(title)+'</strong>'+answer+sample+more+'</div><div class="page-actions">'+(review?'<button type="button" class="alt" data-sentence-continue>Продолжить</button>'+(retry?'<button type="button" class="ghost" data-sentence-retry>Исправить ответ</button>':''):'<button class="alt" onclick="showDaily()">Продолжить</button>')+'</div>';
}

function audio({recovery,example,en,choices,attempts,remaining}){
const content=recovery?'<p class="prompt-sub">Кажется, это слово решило ускользнуть из памяти. Давай его вернём!</p><div class="study-card recovery-card context-first-card" id="recoveryCard" tabindex="0" aria-label="Перевернуть карточку" style="cursor:pointer"><div class="card-flip-area"><span class="study-term">'+esc(en)+'</span></div>'+(example?'<div class="context-sentence">'+esc(example)+'</div>':'')+'</div><div id="recoveryActions"></div>':'<p class="prompt-sub">Послушай слово и выбери его перевод.</p><div class="prompt">♫</div><div class="options">'+choices.map(x=>'<button class="alt" onclick="dailyAnswer('+x.ok+')">'+esc(x.text)+'</button>').join('')+'<button class="ghost" onclick="dailyAnswer(false)">Не помню</button></div>';
 return '<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>'+(recovery?'Вспоминаем значение':'Аудирование')+'</small><small>'+ (attempts+1)+' / '+(attempts+remaining)+'</small></div>'+content+'<div id="feedback" aria-live="polite"></div></article></div>';
}

function picker({max,review,reviewMax,recommended,estimated}){
 return '<section class="page lesson-picker"><div class="eyebrow">THE DAILY EDITION</div><h1 class="page-title">Сколько слов возьмём?</h1><div'+(max?'':' hidden')+'><p>Новых слов в библиотеке — '+max+'</p><div class="lesson-choice"><button class="alt" onclick="setLessonCount('+Math.min(max,10)+')">До 10 слов</button><button class="alt" onclick="setLessonCount('+max+')">Учить сразу все · '+max+'</button></div><label for="lessonCount">Количество новых слов</label><div class="lesson-number-row"><button class="alt" onclick="setLessonCount(lessonSelection.count-1)">−</button><input id="lessonCount" type="number" min="0" max="'+max+'" value="'+recommended+'" oninput="updateLessonEstimate(this.value)"><button class="alt" onclick="setLessonCount(lessonSelection.count+1)">+</button></div><input aria-label="Новые слова" id="lessonRange" type="range" min="0" max="'+max+'" value="'+recommended+'" oninput="setLessonCount(this.value)"></div>'+(reviewMax?'<label for="reviewRange">Слов на повторение (до '+reviewMax+')</label><input id="reviewRange" type="range" min="0" max="'+reviewMax+'" value="'+review+'" oninput="setReviewCount(this.value)">':'')+'<div class="lesson-estimate"><div><strong id="lessonNew">'+recommended+'</strong><span>новых слов</span></div><div><strong id="lessonReview">'+review+'</strong><span>на повторение</span></div><div><strong id="lessonTime">~'+estimated+' мин</strong><span>время урока</span></div></div><p id="lessonPlanInfo"></p><div class="page-actions"><button id="beginSelected" onclick="beginSelectedLesson(lessonSelection.count,lessonSelection.review)">Начать урок</button><button class="ghost" onclick="go(\'home\')">Вернуться</button></div></section>';
}

function end({fresh,todayTotal,goal,remaining,offer,count,deferred,attempts,hasChapter}){
 const wordForm=n=>n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов';
 const prompt=offer?'<section class="lesson-pack-offer"><div class="eyebrow">НОВАЯ ГЛАВА</div><h2>'+(!fresh?'Новых слов на сегодня больше нет':'Новых слов осталось немного')+'</h2><p>'+(!fresh?'Можно пополнить библиотеку готовым набором или добавить свои слова.':'В очереди '+fresh+' '+wordForm(fresh)+'. Хочешь пополнить библиотеку?')+'</p><div class="page-actions"><button onclick="openPacks()">Выбрать набор слов</button><button class="alt" onclick="go(\'words\')">Добавить свои слова</button></div></section>':'';
 return '<div class="exercise-shell"><article class="page exercise-page lesson-complete"><div class="eyebrow">THE DAILY EDITION</div><h1 class="page-title">'+(todayTotal>=goal?'Дневная цель выполнена!':hasChapter?'Глава завершена':'На сегодня всё повторено')+'</h1>'+(hasChapter?'<p>'+attempts+' заданий · '+count+' '+wordForm(count)+' '+(count===1?'закреплено':'закреплено')+'</p>':'')+(deferred?'<p>'+deferred+' '+wordForm(deferred)+' '+(deferred===1?'вернётся':'вернутся')+' на следующем повторении.</p>':'')+'<div class="daily-goal-inline"><strong>'+todayTotal+' / '+goal+'</strong><span>слов за сегодня</span><div class="progress"><i style="width:'+Math.min(100,todayTotal/goal*100)+'%"></i></div></div>'+prompt+'<div class="page-actions">'+(remaining?'<button '+(offer?'class="alt" ':'')+'onclick="startDaily()">'+(fresh?'Учить ещё слова':'Повторить ещё слова')+'</button>':'')+'<button class="alt" onclick="go(\'home\')">Завершить обучение на сегодня</button></div></article></div>';
}

function introCard(en,contextHtml){
 return '<div class="study-card context-first-card" id="introCard" data-back="0"><button class="card-flip-area" onclick="flipAdaptiveCard()"><span class="study-term">'+esc(en)+'</span></button><div id="cardContext">'+contextHtml+'</div><button class="card-flip-caption" onclick="flipAdaptiveCard()">Перевернуть карточку ↻</button></div>';
}

function hint(cueHtml){
 return '<div class="daily-hint"><div class="hint-note" id="clozeRussianCue">'+cueHtml+'</div><button type="button" class="ghost hint-trigger" onclick="revealLessonHint()">Показать первые буквы</button><div id="dailyHintText" aria-live="polite"></div></div>';
}

function introBack(hasExample,sentenceRu,association){
 return (hasExample?'<div class="card-sentence-ru" id="cardSentenceRu">'+esc(sentenceRu||'Перевод предложения…')+'</div>':'')+(association?'<div class="card-association">'+esc(association)+'</div>':'')+'<div id="lookupPanel" aria-live="polite"></div>';
}

function introRatings(){
 return '<div class="page-actions card-ratings"><button onclick="rateContextCard(2)">Знала</button><button class="alt" onclick="rateContextCard(1)">Частично</button><button class="ghost" onclick="rateContextCard(0)">Впервые вижу!</button></div>';
}

function transition(text,actions){
 return '<div class="exercise-shell"><article class="page exercise-page"><h1 class="page-title">Продолжаем урок</h1><p>'+text+'</p>'+actions+'</article></div>';
}

function dispute(isNeutral,message,label){
 return '<div class="feedback '+(isNeutral?'typo':'error')+'">'+esc(message)+'</div><div class="page-actions"><button type="button" class="alt">Продолжить</button><button type="button" class="ghost">'+esc(label)+'</button></div>';
}
 return Object.freeze({fitSentence,practiceFeedback,context,input,task,adaptiveFeedback,correction,ladderFeedback,sentenceFeedback,audio,picker,end,introCard,hint,introBack,introRatings,transition,dispute});
})();
