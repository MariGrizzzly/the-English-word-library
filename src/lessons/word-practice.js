/* Prepare a replayable question, using only existing words and cached examples. */
const libraryWordPractice=(()=>{
 const meanings=s=>String(s||'').split(/[;,/]/).map(ruKey).filter(Boolean);
 function matches(value,ru){
  const expected=meanings(ru);
  return !!ruKey(value)&&(ruKey(value)===ruKey(ru)||expected.includes(ruKey(value)));
 }
 function pool(d,w){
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
  const available=state.words.filter(x=>x.id!==w.id&&(!newWord(x)||d.records[x.id]?.used?.includes('intro')));
  for(const x of shuffle(available.filter(x=>ids.has(x.id)||x.wrong>0)))take(x);
  if(words.length<4)for(const x of available){take(x);if(words.length===4)break}
  return words;
 }
 function prepare(d,t,w){
  if(t.stage==='scene'&&!t.prompt){
   const scene=mastery.situation(w);
   if(scene!==librarySentencePractice.cue('',w))t.prompt=scene;
   else {t.example=lessonContext(w,t);t.stage=t.example?'cloze':'write'}
  }
  if(t.stage!=='warmup')return;
  const words=pool(d,w),example=lessonContext(w,t);
  const full=example?.replace('___',w.en);
  const ru=full&&window.libraryCachedSentenceTranslation?.(full);
  const tokens=full?.trim().split(/\s+/)||[];
  const modes=d.practiceModes||(d.practiceModes=[]);
  const options=[];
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
  if(!['pairs','tiles','gapChoice'].includes(t.stage))return;
  const root=$('wordPractice');
  if(!root)return;
  const valid=()=>page==='daily'&&daily?.queue[0]===t&&!daily.locked;
  const selected=[],matched=new Set();
  let first=null;
  root.onclick=e=>{
   const button=e.target.closest('button');
   if(!button||button.disabled||!valid())return;
   const i=Number(button.dataset.index);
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
 return {prepare,bind,matches};
})();
