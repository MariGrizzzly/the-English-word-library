/* Show catalog activity separately; daily goal still measures completed guided cycles. */

libraryFlow.around("progress/catalog-stats:practice-breakdown",(statsBeforePracticeBreakdown)=>function(m){
 statsBeforePracticeBreakdown(m);
 const list=state.history.filter(h=>Number.isInteger(h.mode)&&h.mode>=0&&h.mode<modes.length);
 const rows=modes.map((name,i)=>({name,items:list.filter(h=>h.mode===i)})).filter(x=>x.items.length);
 const block=libraryProgressView.practice(list.length,rows.map(({name,items})=>({name,total:items.length,correct:items.filter(h=>h.ok&&h.rating!=='partial').length,partial:items.filter(h=>h.rating==='partial').length})));
 m.querySelector('.memory-lesson-stats')?.insertAdjacentHTML('afterend',block);
});

