/* Reorder only the next question. Keep one pending step per word. */
const libraryReviewOrder=(()=>{
 function type(t){
  if(['compose','situation'].includes(t.stage))return 'free';
  return t.stage||(t.kind==='intro'?'intro':'write');
 }
 function place(d,previous){
  const recent=d.recentTasks||(d.recentTasks=[]);
  recent.unshift({id:previous.id,type:type(previous)});
  recent.length=Math.min(3,recent.length);
  const repeated=recent[0].type===recent[1]?.type?recent[0].type:null;
  // Leave one ordinary prompt to separate the last two follow-ups.
  const reserve=d.queue.length<=3&&d.queue.some(x=>x.kind==='ladder'&&d.records[x.id]?.used.length===1);
  let best=-Infinity,index=0;
  // Only reviews and the first few ready introductions need consideration.
  for(let i=0;i<Math.min(32,d.queue.length);i++){
   const t=d.queue[i],kind=type(t),distance=recent.findIndex(x=>x.id===t.id);
   let score=-i;
   if(distance===0)score-=1000;
   else if(distance>0)score-=30*(3-distance);
   if(kind===repeated)score-=90;
   if(kind===recent[0].type)score-=4;
   if(t.kind==='ladder')score+=Math.min(8,d.queue.length-1)-2;
   if(kind==='free')score+=3;
   if(reserve&&t.kind==='review')score-=75;
   if(score>best){best=score;index=i}
  }
  if(index)d.queue.unshift(...d.queue.splice(index,1));
 }
 return {place};
})();
