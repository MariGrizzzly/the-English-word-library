/* Chapter practice only. Long-term evidence and intervals belong to mastery/engine. */
const libraryWordRoute=(()=>{
 const speech=t=>['compose','situation'].includes(t?.stage);
 const practice=stage=>['pairs','tiles','gapChoice','bridge','contrastPair','odd'].includes(stage);
 function next(rec,t,ok){
  const r=rec.route;
  const clean=ok===true&&!t.hintLevel&&!t.typoNeutral&&!t.alternativeNeutral&&!t.verdictDisputed;
  if(t.stage==='intro')return rec.initialRating===2?'write':rec.initialRating===1?'support':'warmup';
  if(t.stage==='meaning'&&clean)r.meaning=true;
  if(['write','scene','cloze'].includes(t.stage)&&clean){
   if(r.english&&r.meaning&&t.stage==='write')return null;
   r.english=true;
  }
  // Errors trigger a different kind of help. Never erase a different skill.
  if(t.typoNeutral)return 'correction';
  if(t.stage==='meaning'&&!clean)return 'recognize';
  if(['write','scene','cloze'].includes(t.stage)&&!clean)return t.alternativeNeutral?'relearn':'support';
  if(t.stage==='support'&&!ok)return 'relearn';
  if(t.stage==='recognize'&&!ok)return 'relearn';
  if(!r.english&&!r.meaning&&!r.context)return 'write';
  if(!r.meaning)return 'meaning';
  if(!r.english&&r.context)return 'scene';
  return 'write';
 }
 function space(d,previous){
  if(!speech(previous)||!speech(d.queue[0]))return;
  const index=d.queue.findIndex(x=>!speech(x));
  if(index>0)d.queue.unshift(...d.queue.splice(index,1));
  else if(d.routeVersion===1){
   // A short, ungraded retrieval of the preceding word between two free tasks.
   d.queue.unshift({id:previous.id,kind:'practice',stage:'bridge'});
   d.limit++;
  }
 }
 return {next,practice,space};
})();
