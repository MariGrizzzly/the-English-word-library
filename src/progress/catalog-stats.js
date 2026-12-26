/* Show catalog activity separately; daily goal still measures completed guided cycles. */

libraryFlow.around("progress/catalog-stats:practice-breakdown",(statsBeforePracticeBreakdown)=>function(m){
 statsBeforePracticeBreakdown(m);
 const list=state.history.filter(h=>Number.isInteger(h.mode)&&h.mode>=0&&h.mode<modes.length);
 const rows=modes.map((name,i)=>({name,items:list.filter(h=>h.mode===i)})).filter(x=>x.items.length);
 const block='<details class="practice-stat-detail"><summary>Самостоятельные тренировки · '+list.length+' ответов</summary>'+ (rows.length?rows.map(({name,items})=>'<div class="practice-stat-row"><b>'+esc(name)+'</b><span>'+items.length+' ответов · '+items.filter(h=>h.ok&&h.rating!=='partial').length+' верно'+(items.some(h=>h.rating==='partial')?' · '+items.filter(h=>h.rating==='partial').length+' частично':'')+'</span></div>').join(''):'<p>Пока нет самостоятельных тренировок.</p>')+'</details>';
 m.querySelector('.memory-lesson-stats')?.insertAdjacentHTML('afterend',block);
});

