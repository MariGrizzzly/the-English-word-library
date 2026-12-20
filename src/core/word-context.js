/* Optional source-linked memory cues. Keep them in the existing synced notes field,
   separately from general notes, so old clients and the shared catalog remain compatible. */
const wordContextPrefix='Контекст: ';
function wordContextHints(notes){
 return [...new Set(String(notes||'').split(/\r?\n/).filter(s=>s.startsWith(wordContextPrefix)).map(s=>s.slice(wordContextPrefix.length).trim()).filter(Boolean))];
}
function wordOrdinaryNotes(notes){
 return String(notes||'').split(/\r?\n/).filter(s=>!s.startsWith(wordContextPrefix)).join('\n').trim();
}
function wordNotesWithContext(notes,hints){
 const general=wordOrdinaryNotes(notes);
 const values=[...new Set(hints.map(h=>String(h||'').replace(/\s+/g,' ').trim()).filter(Boolean))];
 return [general,...values.map(h=>wordContextPrefix+h)].filter(Boolean).join('\n');
}
function wordContextMode(w,t){
 if(!wordContextHints(w?.notes).length)return '';
 if(['intro','relearn'].includes(t.stage))return 'visible';
 if((Number(w.level)||0)<2&&['recognize','write','support'].includes(t.stage))return 'optional';
 return '';
}
function wordContextMarkup(w){
 return wordContextHints(w.notes).map(h=>'<div class="hint-note">'+esc(h)+'</div>').join('');
}
(function(){
 const previous=showDaily;
 showDaily=function(){
  previous.apply(this,arguments);
  const t=daily?.queue?.[0],w=t&&dailyWord();
  if(page!=='daily'||daily?.locked||!w||daily.grammarStage==='pending')return;
  const mode=wordContextMode(w,t);
  const root=document.querySelector('.exercise-page');
  if(!mode||!root||root.querySelector('#wordContextCue'))return;
  const anchor=mode==='visible'?root.querySelector('#introCard,#recoveryCard'):root.querySelector('form,.options');
  if(!anchor)return;
  const shown=mode==='visible'||t.contextHintShown;
  const html='<div id="wordContextCue" class="daily-hint">'+(shown?wordContextMarkup(w):'<button type="button" class="ghost hint-trigger" aria-expanded="false">Вспомнить контекст</button>')+'</div>';
  anchor.insertAdjacentHTML(mode==='visible'?'afterend':'beforebegin',html);
  const cue=$('wordContextCue'),button=cue?.querySelector('button');
  if(button)button.onclick=()=>{
   if(page!=='daily'||daily?.queue?.[0]!==t||daily.locked)return;
   t.contextHintShown=true;
   // The existing ladder records hinted answers as assisted and asks for independent recall.
   t.hintLevel=Math.max(1,Number(t.hintLevel)||0);
   cue.setAttribute('aria-live','polite');
   cue.innerHTML=wordContextMarkup(w);
   persistDaily();
  };
 };
})();
