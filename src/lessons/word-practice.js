/* Prepare a replayable question, using only existing words and cached examples. */
const libraryWordPractice=(()=>{
 const meanings=s=>String(s||'').split(/[;,/]/).map(ruKey).filter(Boolean);
 function matches(value,ru){
  const expected=meanings(ru);
  return !!ruKey(value)&&(ruKey(value)===ruKey(ru)||expected.includes(ruKey(value)));
 }
 // Keep punctuation inside explanations out of the list of translations.
 function answerParts(text,omitNotes=false){
  const parts=[];
  let part='',depth=0;
  for(const ch of String(text||'')){
   if(!depth&&',;/'.includes(ch)){
    parts.push(ruKey(part));
    part='';
    continue;
   }
   if(ch==='(')depth++;
   if(!omitNotes||!depth)part+=ch;
   if(ch===')'&&depth)depth--;
  }
  if(depth&&omitNotes)return [];
  parts.push(ruKey(part));
  return parts.filter(Boolean);
 }
 function matchesAnswer(value,ru){
  const answers=answerParts(value);
  const allowed=new Set([...answerParts(ru),...answerParts(ru,true)]);
  return answers.length>0&&answers.every(a=>allowed.has(a));
 }
 function protectedIds(d){
  if(d.reviewVersion!==1)return new Set();
  return new Set(d.queue.slice(1).filter(t=>!t.stage||['write','scene','cloze','meaning','support','dictation'].includes(t.stage)).map(t=>t.id));
 }
 function diagnose(rec,t,w,ok){
  if(ok!==false||t.alternativeNeutral||!['write','support','cloze','scene'].includes(t.stage))return;
  const value=$('dailyResponse')?.value?.trim();
  if(!value||t.skipped)return;
  const key=answerKey(value);
  const other=state.words.find(x=>x.id!==w.id&&!newWord(x)&&answerKey(x.en)===key);
  if(other){rec.review.otherId=other.id;t.confused=true}
  else if(t.typoNeutral||rec.used.includes('support'))rec.review.mask=libraryReviewMaterial.mask(w.en,value);
 }
 function pool(d,w,available){
  const seen=new Set(),words=[];
  function take(x){
   if(!x?.en||!x.ru||words.length>=4)return;
   const keys=[norm(x.en),...meanings(x.ru)];
   if(keys.some(k=>seen.has(k)))return;
   keys.forEach(k=>seen.add(k));
   words.push({en:x.en,ru:x.ru});
  }
  take(w);
  const ids=new Set(d.ids||[]);
  for(const x of shuffle(available.filter(x=>ids.has(x.id)||x.wrong>0)))take(x);
  if(words.length<4)for(const x of available){take(x);if(words.length===4)break}
  return words;
 }
 function prepare(d,t,w){
  const r=d.records[w.id]?.review;
  if(r&&t.stage==='support'&&r.mask)t.mask=r.mask;
  if(r&&t.stage==='scene'&&!t.prompt){
   const cue=libraryReviewMaterial.cue(w);
   if(cue)Object.assign(t,cue);
  }
  if(t.stage==='scene'&&!t.prompt){
   const scene=mastery.situation(w);
   if(scene!==librarySentencePractice.cue('',w))t.prompt=scene;
   else {
    t.example=lessonContext(w,t);
    t.stage=t.example?'cloze':'write';
   }
  }
  if(t.stage==='contrastPair'&&!t.choices){
   const other=state.words.find(x=>x.id===r?.otherId);
   const contrast=!protectedIds(d).has(other?.id)&&libraryReviewMaterial.contrast(w,other);
   if(contrast){Object.assign(t,contrast);return}
   t.stage='warmup';
  }
  if(t.stage!=='warmup')return;
  const blocked=protectedIds(d);
  const available=state.words.filter(x=>x.id!==w.id&&!blocked.has(x.id)&&(!newWord(x)||d.records[x.id]?.used?.includes('intro')));
  const words=pool(d,w,available),example=lessonContext(w,t);
  const full=example?.replace('___',w.en);
  const ru=full&&window.libraryCachedSentenceTranslation?.(full);
  const tokens=full?.trim().split(/\s+/)||[];
  const modes=d.practiceModes||(d.practiceModes=[]);
  const options=[];
  if(r&&!modes.includes('odd')){
   const odd=libraryReviewMaterial.odd(w,available);
   if(odd){Object.assign(t,odd);modes.push('odd');return}
  }
  if(r&&words.length<3&&!ru){t.stage=d.records[w.id].used.includes('meaning')?'support':'meaning';return}
  if(words.length===4&&!modes.includes('pairs'))options.push('pairs');
  if(ru&&/[а-яё]/i.test(ru)&&tokens.length>=3&&tokens.length<=12)options.push('tiles');
  if(example&&words.length>=3)options.push('gapChoice');
  t.stage=options.find(s=>!modes.includes(s))||options.find(s=>s!==modes.at(-1))||'recognize';
  modes.push(t.stage);
  if(t.stage==='pairs'){
   t.pairs=shuffle(words);
   t.order=shuffle([0,1,2,3]);
   if(t.order.every((v,i)=>v===i))t.order.reverse();
  }else if(t.stage==='tiles'){
   t.prompt=ru;t.solution=full.trim().replace(/\s+/g,' ');
   t.tokens=shuffle(tokens);
   if(t.tokens.join(' ')===t.solution)t.tokens.push(t.tokens.shift());
  }else if(t.stage==='gapChoice'){
   t.prompt=example.replace('___','____');
   t.choices=shuffle(words.map(x=>({text:x.en+' — '+x.ru,ok:x.en===w.en})));
  }
 }
 function bind(t){
  if(!['pairs','tiles','gapChoice','contrastPair','odd'].includes(t.stage))return;
  const root=$('wordPractice');
  if(!root)return;
  const valid=()=>page==='daily'&&daily?.queue[0]===t&&!daily.locked;
  const selected=[],matched=new Set();
  let first=null;
  root.onclick=e=>{
   const button=e.target.closest('button');
   if(!button||button.disabled||!valid())return;
   const i=Number(button.dataset.index);
   if(['odd','contrastPair'].includes(t.stage)){
    const exact=t.choices[i].ok;
    finishAdaptive(exact,(exact?'Верно! ':'')+t.solution);
    return;
   }
   if(t.stage==='gapChoice'){
    const exact=t.choices[i].ok;
    finishAdaptive(exact,exact?'':'В примере — '+t.choices.find(x=>x.ok).text);
    return;
   }
   if(t.stage==='pairs'){
    if(!first||first.dataset.side===button.dataset.side){
     first?.setAttribute('aria-pressed','false');
     first=button;button.setAttribute('aria-pressed','true');return;
    }
    first.setAttribute('aria-pressed','false');
    if(first.dataset.index!==button.dataset.index){
     $('practiceNote').textContent='Подходящая пара — '+t.pairs[i].en+' · '+t.pairs[i].ru;
    }else{
     matched.add(i);first.disabled=button.disabled=true;
     $('practiceNote').textContent='Собрано пар — '+matched.size+' из 4';
     if(matched.size===4)finishAdaptive(true);
    }
    first=null;return;
   }
   if(button.dataset.action==='check'){
    const exact=selected.map(b=>b.textContent).join(' ')===t.solution;
    finishAdaptive(exact,exact?'':'В примере такой порядок слов — '+t.solution);
    return;
   }
   if(button.dataset.action==='undo'){
    const last=selected.pop();if(last)last.disabled=false;
   }else{selected.push(button);button.disabled=true}
   $('practiceNote').textContent=selected.map(b=>b.textContent).join(' ');
   $('checkOrder').disabled=selected.length!==t.tokens.length;
   $('undoOrder').disabled=!selected.length;
  };
 }
 return {prepare,bind,matches,matchesAnswer,protectedIds,diagnose};
})();
