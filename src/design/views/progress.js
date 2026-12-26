/* Progress presentation. Only prepared counts, words, and labels are read. */
const libraryProgressView=(()=>{
function bar(groups,total){
 return '<div class="memory-stage-bar" aria-label="Распределение слов по стадиям">'+groups.filter(g=>g.count).map(g=>'<span style="width:'+(100*g.count/Math.max(1,total))+'%;background:'+g.color+'" title="'+esc(g.label+': '+g.count)+'"></span>').join('')+'</div>';
}

function layout({groups,total,started,today,graded,ok,themeRows,attention}){
 const stat=(label,value)=>'<div><strong>'+esc(String(value))+'</strong><span>'+esc(label)+'</span></div>';
 return '<section class="page memory-progress"><div class="eyebrow">MY LEARNING JOURNEY</div><h1 class="page-title">Мой прогресс</h1><div class="memory-overview"><div><strong>'+started+' <small>/ '+total+'</small></strong><p>слов уже в работе или освоено</p></div><div class="memory-today"><strong>'+today.total+'</strong><p>закреплено или повторено сегодня</p></div></div>'+bar(groups,total)+'<div class="memory-stage-list">'+groups.map(g=>'<details class="memory-stage-detail" name="memory-stages"><summary class="memory-stage-row"><span class="memory-dot" style="background:'+g.color+'"></span><span class="memory-stage-name"><b>'+esc(g.label)+'</b><small>'+esc(g.description)+'</small></span><strong>'+g.words.length+'</strong><span class="memory-chevron" aria-hidden="true">›</span></summary><div class="memory-stage-content">'+(g.words.map(w=>'<div class="memory-word"><div><b>'+esc(w.en)+'</b><small>'+esc(w.ru)+'</small></div><span class="memory-next">'+esc(w.reviewLabel)+'</span></div>').join('')||'<p class="empty">Пока здесь нет слов.</p>')+'</div></details>').join('')+'</div><h2>Статистика занятий</h2><div class="memory-lesson-stats">'+stat('Дней подряд',today.streak)+stat('Точность',graded?Math.round(ok/graded*100)+'%':'—')+stat('Верных ответов',ok)+stat('Ошибок',graded-ok)+'</div><h2>Прогресс по темам</h2><div class="memory-themes">'+themeRows.map(({theme,started,total,groups})=>'<div><div class="memory-theme-title"><b>'+esc(theme)+'</b><span>'+started+' / '+total+' начато</span></div>'+bar(groups,total)+'</div>').join('')+'</div><h2>Слова, которым нужно больше внимания</h2>'+ (attention.map(w=>'<div class="memory-word"><div><b>'+esc(w.en)+'</b><small>'+esc(w.ru)+'</small></div><span>'+w.wrong+' ошибок</span><span class="memory-next">'+esc(w.reviewLabel)+'</span></div>').join('')||'<p>Пока нет ошибок.</p>')+'</section>';
}

function practice(total,rows){
 return '<details class="practice-stat-detail"><summary>Самостоятельные тренировки · '+total+' ответов</summary>'+ (rows.length?rows.map(({name,total,correct,partial})=>'<div class="practice-stat-row"><b>'+esc(name)+'</b><span>'+total+' ответов · '+correct+' верно'+(partial?' · '+partial+' частично':'')+'</span></div>').join(''):'<p>Пока нет самостоятельных тренировок.</p>')+'</details>';
}
 return Object.freeze({layout,practice});
})();
