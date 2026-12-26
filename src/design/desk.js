/* Compose the compact desk from prepared learning statistics. */
libraryFlow.around("design/desk:compact-desk",deskBeforeCompact=>function(m){
 deskBeforeCompact(m);
 libraryHomeView.compact(m,{date:new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'}),day:localDay(),today:todayLearning(),goal:DAILY_GOAL,masteredCount:mastered().length});
 window.libraryWinter?.decorateHome(m);
 libraryHomeView.compactGame(m);
});
