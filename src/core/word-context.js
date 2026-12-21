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
/* Source notes never belong in dictionary meanings. Older imports used a pipe
   separator but stored the entire line in ru. Keep the original cue in notes. */
function repairLegacyWordContext(w){
 const raw=String(w?.ru||''),at=raw.indexOf('|');
 if(at<0)return false;
 const meaning=raw.slice(0,at).trim(),cue=raw.slice(at+1).trim();
 if(!meaning||!cue||!/[а-яё]/i.test(cue)||(!wordBookScene(w)&&cue.split(/\s+/).length<5))return false;
 w.ru=meaning;
 w.notes=wordNotesWithContext(w.notes,[...wordContextHints(w.notes),cue]);
 return true;
}
function repairWordContextCatalog(){
 let changed=false;
 for(const w of state.words||[])if(repairLegacyWordContext(w))changed=true;
 if(changed&&(!cloudUser||cloudReady))save();
 return changed;
}
const wordBookScenes={
 "involve": [
  0,
  "🪄  ←  👨🏻‍💼",
  "Мистер Дурсль всеми силами противится тому, чтобы его впутали в историю с волшебниками."
 ],
 "be involved in": [
  0,
  "👨🏻‍💼  ↔  ✨",
  "Дурсли не хотят быть замешанными ни в каких волшебных событиях."
 ],
 "drill": [
  1,
  "🧰  🔩",
  "Мистер Дурсль руководит фирмой, выпускающей дрели."
 ],
 "neck": [
  2,
  "👩🏻  ↗  🏡",
  "Длинная шея тёти Петуньи помогает ей заглядывать за соседский забор."
 ],
 "thin": [
  2,
  "👩🏻  ↔  👨🏻‍💼",
  "Худощавая Петунья — полная противоположность своему мужу."
 ],
 "although": [
  2,
  "🏡  ↔  ✨",
  "Хотя Дурсли считают себя совершенно обычными, у их семьи есть волшебный секрет."
 ],
 "amount": [
  3,
  "🎁  🎁  🎁",
  "Дадли пересчитывает огромное количество подарков на день рождения."
 ],
 "tantrum": [
  3,
  "🎁  😡",
  "Дадли устраивает истерику, когда подарков оказывается меньше, чем он ожидал."
 ],
 "peculiar": [
  4,
  "🐈  🗺️",
  "Кошка, изучающая карту на улице, кажется мистеру Дурслю очень странной."
 ],
 "tabby": [
  4,
  "🐈  🗺️",
  "Макгонагалл появляется в облике полосатой кошки."
 ],
 "blink": [
  5,
  "👀  ✨",
  "Представь, как мистер Дурсль моргает, не веря своим глазам."
 ],
 "chortle": [
  5,
  "👨🏻‍💼  😏",
  "Представь мистера Дурсля, довольно хихикающего над своей шуткой."
 ],
 "stare at": [
  5,
  "👀  🐈",
  "Мистер Дурсль удивлённо разглядывает странную кошку."
 ],
 "realise": [
  5,
  "👨🏻‍💼  💡",
  "Представь момент, когда мистер Дурсль осознаёт, что происходит что-то необычное."
 ],
 "fear": [
  6,
  "🏡  ✉️  😨",
  "Главный страх Дурслей — что соседи узнают об их родстве с волшебниками."
 ],
 "can't bear": [
  6,
  "✉️  🙅🏻‍♂️",
  "Дурсли не выносят даже мысли о том, что их секрет раскроют."
 ],
 "keep away": [
  6,
  "🏡  ✋  🪄",
  "Дурсли хотят держаться подальше от всего, что связано с магией."
 ],
 "pretend": [
  6,
  "🏡  🤫",
  "Петунья делает вид, будто у неё никогда не было сестры."
 ],
 "shudder": [
  6,
  "✉️  😖",
  "Дурслей передёргивает при мысли о том, что скажут соседи."
 ],
 "pick out": [
  7,
  "👔  👔  👉",
  "Представь, как мистер Дурсль выбирает один галстук из нескольких."
 ],
 "tie": [
  7,
  "👔",
  "Галстук мистера Дурсля — часть его образа обычного делового человека."
 ],
 "cereal": [
  8,
  "🥣  🥛",
  "Представь обычный завтрак у Дурслей: миска хлопьев с молоком."
 ],
 "peck": [
  9,
  "🐦  💋",
  "Короткий поцелуй в щёку похож на лёгкий клевок птицы."
 ],
 "put something out of one's mind": [
  10,
  "🧠  →  🗑️",
  "Мистер Дурсль пытается выбросить из головы всё странное, что увидел."
 ],
 "bear in mind": [
  11,
  "🧸  💭",
  "Мысленный медвежонок напоминает: не забывай о семейном секрете."
 ],
 "spy": [
  2,
  "👩🏻  👀  🏡",
  "Петунья наблюдает за соседями из-за забора."
 ],
 "spying": [
  2,
  "👩🏻  👀  🏡",
  "Подглядывание Петуньи за соседями — настоящая домашняя слежка."
 ],
 "jerk": [
  5,
  "👨🏻‍💼  ↯",
  "Представь, как мистер Дурсль резко поворачивает голову, заметив странную кошку."
 ],
 "suggest": [
  4,
  "🐈  💭",
  "Кошка с картой намекает: в этот день произойдёт что-то необычное."
 ],
 "towards": [
  4,
  "👣  →  🐈",
  "Представь, как мистер Дурсль идёт в сторону кошки с картой."
 ]
};
function wordBookScene(w){
 if(!(w?.sources||[]).some(s=>/гарри\s*поттер|harry\s*potter/i.test(s)))return null;
 const key=String(w.en||'').trim().toLowerCase().replace(/[’‘]/g,"'");
 return Object.hasOwn(wordBookScenes,key)?wordBookScenes[key]:null;
}
function wordContextMode(w,t){
 if(!wordBookScene(w)&&!wordContextHints(w?.notes).length)return '';
 if(['intro','relearn'].includes(t.stage))return 'visible';
 if((Number(w.level)||0)<2&&['recognize','write','support'].includes(t.stage))return 'optional';
 return '';
}
function wordContextMarkup(w){
 const scene=wordBookScene(w);
 const hints=scene?[scene[2]]:wordContextHints(w.notes);
 return hints.map(h=>'<div class="hint-note">'+esc(h)+'</div>').join('');
}
function loadWordBookArt(){
 if(document.getElementById('wordBookArt'))return;
 const link=document.createElement('link');
 link.id='wordBookArt';link.rel='stylesheet';link.href='src/design/book-memory-art.css?v=1';
 document.head.appendChild(link);
}
function wordBookVisual(w){
 const scene=wordBookScene(w);
 if(scene)loadWordBookArt();
 const fallback=scene?'<div class="book-memory-symbol" aria-hidden="true">'+esc(scene[1])+'</div>':'';
 const image=scene?'<div class="book-memory-picture" data-scene="'+scene[0]+'">'+fallback+'</div>':'';
 return '<div class="book-memory">'+image+'<div class="book-memory-text">'+wordContextMarkup(w)+'</div></div>';
}
function showBookMemoryOnCard(w){
 const card=$('introCard');
 if(!card||card.dataset.back!=='1'||!$('cardContext'))return;
 card.classList.add('book-memory-card');
 const context=$('cardContext');
 context.querySelector('.card-association')?.remove();
 context.querySelector('.book-memory')?.remove();
 context.insertAdjacentHTML('beforeend',wordBookVisual(w));
}
(function(){
 const style=document.createElement('style');style.textContent="/* Compact book memory cards; no change to regular exercises. */\n.study-card.context-first-card.book-memory-card{gap:12px;padding:clamp(14px,3vw,28px);min-height:0}\n.book-memory-card .study-term{font-size:clamp(25px,4.8vw,40px);line-height:1.18}\n.book-memory-card .card-sentence-ru{font-size:clamp(15px,2vw,19px);line-height:1.4;margin:5px auto 0;max-width:36em}\n.book-memory-card #cardContext{width:100%;min-width:0}\n.book-memory{display:flex;align-items:center;justify-content:center;gap:clamp(12px,3vw,24px);max-width:650px;margin:14px auto 0;text-align:left}\n.book-memory-picture{flex:0 0 auto;width:clamp(128px,24vw,210px);aspect-ratio:1;background-color:#e6d9bf;border-radius:8px;border:1px solid #cbbd9e;overflow:hidden;display:grid;place-items:center}\n.book-memory-symbol{font-size:clamp(22px,4vw,38px);line-height:1.3;text-align:center}\n.book-memory-text{flex:0 1 320px;min-width:0}\n.book-memory-text .hint-note{font-size:clamp(15px,2vw,19px);line-height:1.5;color:#344738;text-align:left;background:none;border:0;padding:0;margin:0;overflow-wrap:anywhere}\n@media(max-width:560px){.book-memory{flex-direction:column;gap:9px;text-align:center;margin-top:10px}.book-memory-text{flex:auto;max-width:100%}.book-memory-text .hint-note{text-align:center;font-size:15px}.book-memory-picture{width:clamp(120px,36vw,156px)}.study-card.context-first-card.book-memory-card{gap:8px;padding:12px}.book-memory-card .study-term{font-size:clamp(24px,6vw,30px)}}\n";document.head.appendChild(style);
 const previousRender=render;
 render=function(){repairWordContextCatalog();return previousRender.apply(this,arguments)};
 const previousFlip=flipAdaptiveCard;
 flipAdaptiveCard=function(){
  previousFlip.apply(this,arguments);
  const t=daily?.queue?.[0],w=t&&dailyWord();
  if(!w||t.stage!=='intro'||!wordContextMode(w,t))return;
  showBookMemoryOnCard(w);
 };
 const previous=showDaily;
 showDaily=function(){
  // Also repair cached choices from an already-open lesson without changing its progress.
  repairWordContextCatalog();
  const current=daily?.queue?.[0],word=current&&dailyWord();
  if(current?.choices&&word&&['recognize','listenMeaning'].includes(current.stage)){
   if(current.choices.some(c=>typeof c.text==='string'&&c.text.includes('|')))delete current.choices;
  }
  previous.apply(this,arguments);
  const t=daily?.queue?.[0],w=t&&dailyWord();
  if(page!=='daily'||daily?.locked||!w||daily.grammarStage==='pending')return;
  const mode=wordContextMode(w,t);
  const root=document.querySelector('.exercise-page');
  if(!mode||!root||root.querySelector('#wordContextCue'))return;
  if(t.stage==='intro'&&$('introCard')){$('introCard').classList.add('book-memory-card');if(wordBookScene(w))loadWordBookArt();return;}
  const anchor=mode==='visible'?root.querySelector('#recoveryCard'):root.querySelector('form,.options');
  if(!anchor)return;
  const shown=mode==='visible'||t.contextHintShown;
  const html='<div id="wordContextCue" class="daily-hint">'+(shown?wordContextMarkup(w):'<button type="button" class="ghost hint-trigger" aria-expanded="false">Вспомнить контекст</button>')+'</div>';
  anchor.insertAdjacentHTML(mode==='visible'?'afterend':'beforebegin',html);
  const cue=$('wordContextCue'),button=cue?.querySelector('button');
  if(button)button.onclick=()=>{
   if(page!=='daily'||daily?.queue?.[0]!==t||daily.locked)return;
   t.contextHintShown=true;
   t.hintLevel=Math.max(1,Number(t.hintLevel)||0);
   cue.setAttribute('aria-live','polite');
   cue.innerHTML=wordContextMarkup(w);
   persistDaily();
  };
 };
})();
