/* One record per review word. No DOM, network, or chapter-wide history scan. */
const libraryReviewRoute=(()=>{
 const limit=10;
 function begin(rows,lessonId){
  // The first independent translation of each day is the retention check.
  const days=new Map();
  for(let i=rows.length-1;i>=0;i--){
   const h=rows[i];
   if(h.lessonId===lessonId||h.mode!=='guided-write'||h.assisted||h.selfAssessed||h.diagnostic||typeof h.ok!=='boolean')continue;
   const key=localDay(h.at);
   if(days.size===3&&!days.has(key))break;
   days.set(key,h.ok);
  }
  return {hard:[...days.values()].filter(x=>!x).length>=2,needed:0,hits:0,misses:0};
 }
 function lapse(w,h,already){
  if(already)h.lapse=true;else mastery.lapse(w,h);
  if(!already&&!h.demoted&&w.level>0){w.level--;h.demoted=true}
  w.confidence=1;w.due=h.at+86400000;
 }
 function recall(r,used){
  if(r.hits>=r.needed-1)return 'write';
  if(!used.includes('scene')&&!used.includes('cloze'))return 'scene';
  return used.includes('cloze')?'write':'cloze';
 }
 function next(rec,t,ok,follow){
  const r=rec.review,s=t.stage,used=rec.used;
  if(s==='write'&&!t.hintLevel&&!t.typoNeutral&&!t.alternativeNeutral&&ok===false){
   r.misses++;
   r.needed=r.hard||r.misses>1?3:2;
   rec.written=false;
   if(t.confused)return 'contrastPair';
   return r.misses===1?'relearn':r.misses%2===0?'support':'warmup';
  }
  if(t.typoNeutral||t.hintLevel||t.alternativeNeutral){
   r.needed=Math.max(r.needed,1);
   rec.written=false;
   if(t.alternativeNeutral)return 'warmup';
   return t.hintLevel&&ok?'write':'support';
  }
  if(s==='write'&&ok){
   // A dispute is accepted in the chapter. Long-term evidence is separate.
   if(!r.needed)return t.verdictDisputed?null:follow();
   if(++r.hits>=r.needed)return null;
   // Without a cue or example, separate two direct translations by meaning.
   if(used.at(-2)==='meaning'&&r.hits<r.needed)return 'meaning';
   return recall(r,used);
  }
  if(s==='relearn')return r.audioRetry?'dictation':'warmup';
  if(s==='support')return ok?recall(r,used):'relearn';
  if(s==='meaning'&&!ok&&used.filter(x=>x==='meaning').length===1)return 'warmup';
  if(['recognize','pairs','tiles','gapChoice','contrastPair','odd'].includes(s)){
   if(!used.includes('meaning')&&used.length+r.needed-r.hits<limit)return 'meaning';
   return r.needed?recall(r,used):null;
  }
  if(s==='meaning')return r.needed?recall(r,used):null;
  if(s==='scene'||s==='cloze'){
   if(!r.needed)return ok===false?'warmup':null;
   if(ok)r.hits++;
   else return 'support';
   return recall(r,used);
  }
  if(mastery.audio(s)&&ok===false&&!r.audioRetry){r.audioRetry=true;return 'relearn'}
  return null;
 }
 return {begin,lapse,next,limit};
})();
