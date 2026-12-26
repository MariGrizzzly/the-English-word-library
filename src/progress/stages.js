/* Visible learning stages: progress starts at first contact, not at mastery. */
const progressStages=[
 {key:'new',label:'Ещё не начаты',description:'Слова ждут первого знакомства.',color:'#ded5c0'},
 {key:'learning',label:'В процессе изучения',description:'Знакомство началось, но ещё нужно потренироваться.',color:'#b79561'},
 {key:'first',label:'Первично закреплены',description:'Первый этап пройден. Следующее повторение проверит, сохранилось ли слово в памяти.',color:'#9aa67a'},
 {key:'repeat',label:'Закрепляются',description:'Слова уже на следующих этапах интервального повторения.',color:'#66866c'},
 {key:'mastered',label:'Хорошо освоены',description:'Слова достигли уровня 4 или выше. Периодические повторения сохраняются.',color:'#294438'}
];
function progressStage(w){
 const level=Number(w.level)||0;
 if(level>=4)return 'mastered';
 if(level>=2)return 'repeat';
 if(level===1)return 'first';
 const rec=daily?.records?.[w.id];
 if(!newWord(w)||rec?.used?.length)return 'learning';
 return 'new';
}
function progressGroups(words=state.words){return progressStages.map(stage=>({...stage,words:words.filter(w=>progressStage(w)===stage.key)}))}
function progressStarted(){return state.words.filter(w=>progressStage(w)!=='new').length}
function progressBar(words){
 const groups=progressGroups(words),total=words.length;
 return '<div class="memory-stage-bar" aria-label="Распределение слов по стадиям">'+groups.filter(g=>g.words.length).map(g=>'<span style="width:'+(100*g.words.length/Math.max(1,total))+'%;background:'+g.color+'" title="'+esc(g.label+': '+g.words.length)+'"></span>').join('')+'</div>';
}
let selectedProgressStage=null;
function setProgressStage(key){selectedProgressStage=selectedProgressStage===key?null:key;renderStats($('main'))}
function nextReviewLabel(w){
 if(progressStage(w)==='new')return 'Первое знакомство';
 if(daily?.queue?.some(t=>t.id===w.id)&&progressStage(w)==='learning')return 'В текущем уроке';
 if(!w.due||w.due<=Date.now())return 'Пора повторить';
 const today=localDay(),tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
 return localDay(w.due)===localDay(tomorrow)?'Завтра':new Date(w.due).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
}
libraryFlow.base("progress/stages:progress-stages",function(m){
 const groups=progressGroups(),total=state.words.length,started=progressStarted(),today=todayLearning(),graded=state.history.filter(h=>h.rating!=='partial'),ok=graded.filter(h=>h.ok).length;
 const stat=(label,value)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
 m.innerHTML='<section class="page memory-progress"><div class="eyebrow">MY LEARNING JOURNEY</div><h1 class="page-title">Мой прогресс</h1><div class="memory-overview"><div><strong>'+started+' <small>/ '+total+'</small></strong><p>слов уже в работе или освоено</p></div><div class="memory-today"><strong>'+today.total+'</strong><p>закреплено или повторено сегодня</p></div></div>'+progressBar(state.words)+'<div class="memory-stage-list">'+groups.map(g=>'<details class="memory-stage-detail" name="memory-stages"><summary class="memory-stage-row"><span class="memory-dot" style="background:'+g.color+'"></span><span class="memory-stage-name"><b>'+esc(g.label)+'</b><small>'+esc(g.description)+'</small></span><strong>'+g.words.length+'</strong><span class="memory-chevron" aria-hidden="true">›</span></summary><div class="memory-stage-content">'+(g.words.slice().sort((a,b)=>(a.due||0)-(b.due||0)).map(w=>'<div class="memory-word"><div><b>'+esc(w.en)+'</b><small>'+esc(w.ru)+'</small></div><span class="memory-next">'+esc(nextReviewLabel(w))+'</span></div>').join('')||'<p class="empty">Пока здесь нет слов.</p>')+'</div></details>').join('')+'</div><h2>Статистика занятий</h2><div class="memory-lesson-stats">'+stat('Дней подряд',today.streak)+stat('Точность',graded.length?Math.round(ok/graded.length*100)+'%':'—')+stat('Верных ответов',ok)+stat('Ошибок',graded.length-ok)+'</div><h2>Прогресс по темам</h2><div class="memory-themes">'+themes().map(t=>{const words=state.words.filter(w=>(w.theme||'General Collection')===t);return '<div><div class="memory-theme-title"><b>'+esc(t)+'</b><span>'+words.filter(w=>progressStage(w)!=='new').length+' / '+words.length+' начато</span></div>'+progressBar(words)+'</div>'}).join('')+'</div><h2>Слова, которым нужно больше внимания</h2>'+ (state.words.filter(w=>w.wrong).sort((a,b)=>b.wrong-a.wrong).slice(0,8).map(w=>'<div class="memory-word"><div><b>'+esc(w.en)+'</b><small>'+esc(w.ru)+'</small></div><span>'+w.wrong+' ошибок</span><span class="memory-next">'+esc(nextReviewLabel(w))+'</span></div>').join('')||'<p>Пока нет ошибок.</p>')+'</section>';
});

libraryFlow.around("progress/stages:memory-strip",(memoryHomeBefore)=>function(m){
 memoryHomeBefore(m);
 const last=m.querySelector('.desk-progress-strip .desk-stat:last-of-type');
 // The arrow is also a span; select the actual third metric explicitly.
 const stats=m.querySelectorAll('.desk-progress-strip .desk-stat');
 if(stats[2])stats[2].innerHTML='<strong>'+progressStarted()+' / '+state.words.length+'</strong><span>слов начато</span>';
 const own=m.querySelector('.desk-club .club-line');if(own){const small=own.querySelector('small');if(small)small.textContent='слов хорошо освоено';own.insertAdjacentHTML('beforeend','<small class="club-started">'+progressStarted()+' слов уже в работе или освоено</small>')}
});

