/* A compact desk header: one progress strip, no duplicate reader's card. */

libraryFlow.around("design/desk:compact-desk",(deskBeforeCompact)=>function(m){
 deskBeforeCompact(m);
 const head=m.querySelector('.desk-head'),today=todayLearning();
 if(head){
 const date=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
 const days=today.streak,dayLabel=days%100>=11&&days%100<=14?'дней':days%10===1?'день':days%10>=2&&days%10<=4?'дня':'дней';
 head.innerHTML='<time class="desk-date" datetime="'+localDay()+'">'+esc(date)+'</time><button class="desk-progress-strip" onclick="go(\'stats\')" aria-label="Открыть мой прогресс"><span class="desk-stat"><span class="desk-star" aria-hidden="true">✦</span><strong>'+days+'</strong><span>'+dayLabel+' подряд</span></span><span class="desk-stat desk-stat-goal"><strong>'+today.total+' / '+DAILY_GOAL+'</strong><span>дневная цель</span><span class="desk-goal-track"><i style="width:'+Math.min(100,today.total/DAILY_GOAL*100)+'%"></i></span></span><span class="desk-stat"><strong>'+mastered().length+'</strong><span>слов освоено</span></span><span class="desk-progress-arrow" aria-hidden="true">↗</span></button>';
 }
 m.querySelector('.desk-slip')?.remove();
 window.libraryWinter?.decorateHome(m);
 const game=m.querySelector('.desk-games span');if(game)game.textContent='Самостоятельная практика';
});

