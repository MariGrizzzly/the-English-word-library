/* Only verified chapter facts. No asynchronous replacement or cached prose. */
const libraryLibrarian=(()=>{
 function note(r){
  if(r.comeback)return 'Раньше с «'+r.comeback+'» были трудности. Сегодня получилось с первой попытки.';
  if(r.remembered&&r.longest>=7)return 'После перерыва в неделю или дольше ты сразу вспомнила «'+r.remembered+'».';
  if(r.record)return 'Личный рекорд по количеству слов за день!';
  if(r.goal)return 'Дневная цель выполнена!';
  return '';
 }
 return {note};
})();
