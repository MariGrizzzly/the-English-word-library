/* Grammar book and task presentation; profiles, queue, events and persistence stay in grammar.js. */
const libraryGrammarView=(()=>{
function grammarExample(sentence,answer){const parts=sentence.split('___');if(parts.length!==2)return esc(sentence);const match=parts[1].match(/^(\s+[\w’'-]+(?:\s+[\w’'-]+){0,3})/);const words=match?match[0]:'';const phrase=parts[1].match(/^\s+\d{1,2}(?::\d{2})?\s*(?:a\.m\.|p\.m\.|am\b|pm\b)/i)?.[0]||words.match(/^\s+(?:the|a|an|my|your|his|her|our|their|this|next|last)\s+[\w’'-]+/i)?.[0]||words.match(/^\s+[\w’'-]+/)?.[0]||'';return esc(parts[0])+'<span class="grammar-example-focus"><strong>'+esc(answer)+'</strong>'+esc(phrase)+'</span>'+esc(parts[1].slice(phrase.length))}
function grammarNote(r,sentence){return '<p class="grammar-explanation"><span>'+esc(r.explain)+'</span></p><p class="grammar-example">'+grammarExample(sentence,r.answer[0])+'</p>'}


function book(rules){
 return '<h1>Prepositions of time and place</h1><p>Предлоги времени и места · '+rules.length+' правил</p><button onclick="grammarStart()">Продолжить изучение</button>'+[['time','I. Time · Время'],['place','II. Place · Место']].map(([k,t])=>'<h2>'+t+'</h2>'+rules.filter(r=>r.chapter===k).map(r=>{const p=r.progress;return '<details class="grammar-rule"><summary><b>'+esc(r.title)+'</b><span>'+(!p.stage?'Новое':p.level>=4?'Освоено':p.level?'На повторении':'В работе')+'</span></summary>'+grammarNote(r,r.examples[0])+'</details>'}).join('')).join('')+'<button class="alt" onclick="go(\'home\')">В библиотеку</button>';
}

function task({mode,rule,sentence,wrong,integrated,remaining}){
let body=mode==='intro'?'<p class="grammar-topic">'+esc(rule.title)+'</p>':'';if(mode==='intro'){body+=grammarNote(rule,sentence)+'<button onclick="grammarAnswer(\'intro\')">Понятно, дальше</button>'}else if(mode==='choice'||mode==='compare'){body+='<p>'+(mode==='compare'?'Какой предлог соответствует этой ситуации?':'Выбери предлог')+'</p><div class="grammar-sentence">'+esc(sentence)+'</div><div class="grammar-choices">'+['on','in','at'].map(x=>'<button onclick="grammarAnswer(\''+x+'\')">'+x+'</button>').join('')+'</div>'}else{body+='<p>'+(mode==='fix'?'Исправь неверный предлог:':'Впиши предлог самостоятельно')+'</p><div class="grammar-sentence">'+esc(mode==='fix'?sentence.replace('___',wrong):sentence)+'</div><form onsubmit="event.preventDefault();grammarAnswer(document.getElementById(\'grammarInput\').value)"><input id="grammarInput" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Предлог" required><button type="submit">Проверить</button></form>'}return '<p class="grammar-caption">'+(integrated?'Продолжаем урок · Грамматика':'Грамматическая глава')+' · '+remaining+' заданий осталось</p>'+body+'<div id="grammarFeedback" role="status"></div>';
}

function feedback({ok,sentence,explain}){
 return '<p class="'+(ok?'grammar-ok':'grammar-error')+'">'+(ok?'Верно!':('Правильный вариант: '+esc(sentence)+'<br>'+esc(explain)))+'</p><button onclick="grammarNext()">Далее</button>';
}

function progress({started,total,mastered}){
 return '<h2>Грамматика</h2><p>'+started+' / '+total+' правил начато · '+mastered+' освоено</p><button onclick="grammarOpen()">Открыть грамматическую книгу</button>';
}

function shell(html){
 return '<section class="page grammar-book">'+html+'</section>';
}

function opening(){
 return '<h1>Prepositions of time and place</h1><p>Открываем книгу…</p>';
}

function loadError(){
 return '<h1>Грамматика</h1><p>Не удалось загрузить книгу.</p><button onclick="grammarOpen()">Повторить</button>';
}

function preparing(){
 return '<h1>Грамматика</h1><p>Подбираем задания…</p>';
}

function prepareError(){
 return '<p>Не удалось загрузить задания по грамматике.</p><button onclick="libraryGrammarResume()">Повторить</button><button class="ghost" onclick="go(\'home\')">На читальный стол</button>';
}

function complete(){
 return '<h1>Грамматическая глава завершена</h1><p>Новые правила и повторения сохранены.</p><button onclick="grammarOpen()">Открыть книгу</button> <button class="alt" onclick="go(\'home\')">На читальный стол</button>';
}
 return Object.freeze({book,task,feedback,progress,shell,opening,loadError,preparing,prepareError,complete});
})();
