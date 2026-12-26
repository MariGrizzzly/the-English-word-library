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

/* Matched, original example sentences for the illustrated scenes. The asterisks
   mark the learned meaning (including inflections and discontinuous phrases). */
const wordBookPairs={
 "involve": [
  "Mr Dursley did not want anyone to *involve* him in magical adventures.",
  "Мистер Дурсль не хотел, чтобы его *впутывали* в волшебные приключения."
 ],
 "be involved in": [
  "The Dursleys refused to *be involved in* anything magical.",
  "Дурсли отказывались *быть замешанными* в чём-либо волшебном."
 ],
 "drill": [
  "Mr Dursley ran a company that made *drills*.",
  "Мистер Дурсль руководил фирмой, выпускавшей *дрели*."
 ],
 "neck": [
  "Petunia stretched her long *neck* to watch the neighbours.",
  "Петунья вытягивала длинную *шею*, чтобы следить за соседями."
 ],
 "thin": [
  "Petunia was *thin* and had a long neck.",
  "Петунья была *худой*, с длинной шеей."
 ],
 "although": [
  "*Although* Petunia looked respectable, she loved spying on her neighbours.",
  "*Хотя* Петунья выглядела благопристойно, она обожала подглядывать за соседями."
 ],
 "amount": [
  "The *amount* of wrapping paper from Dudley's presents was enormous.",
  "*Количество* упаковочной бумаги от подарков Дадли было огромным."
 ],
 "tantrum": [
  "Dudley threw a *tantrum* when he wanted more presents.",
  "Дадли устроил *истерику*, требуя больше подарков."
 ],
 "peculiar": [
  "Mr Dursley saw something *peculiar*: a cat with a map.",
  "Мистер Дурсль увидел нечто *странное*: кошку с картой."
 ],
 "tabby": [
  "A *tabby* cat sat on the street corner.",
  "На углу улицы сидела *полосатая кошка*."
 ],
 "blink": [
  "Imagine Mr Dursley *blinking* in disbelief.",
  "Представь, как мистер Дурсль *моргает*, не веря своим глазам."
 ],
 "chortle": [
  "Imagine Mr Dursley *chortling* at his own joke.",
  "Представь, как мистер Дурсль *довольно хихикает* над собственной шуткой."
 ],
 "stare at": [
  "Mr Dursley couldn't help *staring at* the strange cat.",
  "Мистер Дурсль не мог не *уставиться на* странную кошку."
 ],
 "realise": [
  "Mr Dursley began to *realise* that something unusual was happening.",
  "Мистер Дурсль начал *осознавать*, что происходит что-то необычное."
 ],
 "fear": [
  "The Dursleys' greatest *fear* was that their secret would be discovered.",
  "Самый большой *страх* Дурслей — что их секрет раскроется."
 ],
 "can't bear": [
  "The Dursleys *can't bear* the thought of their secret being discovered.",
  "Дурсли *не выносят* даже мысли о раскрытии их секрета."
 ],
 "keep away": [
  "The Dursleys wanted to *keep away* from anything magical.",
  "Дурсли хотели *держаться подальше* от всего волшебного."
 ],
 "pretend": [
  "Petunia *pretended* she had no sister.",
  "Петунья *делала вид*, будто у неё нет сестры."
 ],
 "shudder": [
  "The Dursleys *shuddered* at the thought of what the neighbours might say.",
  "Дурсли *содрогались* при мысли о том, что могут сказать соседи."
 ],
 "pick out": [
  "Mr Dursley *picked out* a tie for work.",
  "Мистер Дурсль *выбрал* галстук для работы."
 ],
 "tie": [
  "Mr Dursley put on his *tie* before work.",
  "Мистер Дурсль надел *галстук* перед работой."
 ],
 "cereal": [
  "Imagine a bowl of *cereal* at the Dursleys' breakfast table.",
  "Представь миску *хлопьев* на столе Дурслей за завтраком."
 ],
 "peck": [
  "Imagine an owl gently *pecking* Mr Dursley on the cheek.",
  "Представь, как сова легонько *клюёт* мистера Дурсля в щёку."
 ],
 "put something out of one's mind": [
  "Mr Dursley tried to *put* the strange events *out of his mind*.",
  "Мистер Дурсль пытался *выбросить из головы* странные события."
 ],
 "bear in mind": [
  "*Bear in mind* that Dudley always wants more presents.",
  "*Имей в виду*, что Дадли всегда хочет больше подарков."
 ],
 "spy": [
  "Petunia loved to *spy* on her neighbours.",
  "Петунья обожала *шпионить* за соседями."
 ],
 "spying": [
  "Petunia loved *spying* on her neighbours.",
  "Петунья обожала *шпионить* за соседями."
 ],
 "jerk": [
  "Imagine Mr Dursley *jerking* his head towards the strange cat.",
  "Представь, как мистер Дурсль *резко поворачивает* голову к странной кошке."
 ],
 "suggest": [
  "The cat with a map seemed to *suggest* that something unusual was about to happen.",
  "Кошка с картой словно *намекала*, что вот-вот случится что-то необычное."
 ],
 "towards": [
  "Imagine Mr Dursley walking *towards* the cat with the map.",
  "Представь, как мистер Дурсль идёт *в сторону* кошки с картой."
 ]
};
function wordBookPair(w){
 if(!wordBookScene(w))return null;
 const key=String(w.en||'').trim().toLowerCase().replace(/[’‘]/g,"'");
 return Object.hasOwn(wordBookPairs,key)?wordBookPairs[key]:null;
}
function bookSceneSentenceMarkup(pair,back){
 const plain=pair[back?1:0].replace(/\*/g,'');
 return pair[back?1:0].split('*').map((part,i)=>i%2?
  '<strong class="book-memory-target">'+esc(part)+'</strong>':
  back?esc(part):linkedEnglish(part,plain)).join('');
}
function updateBilingualBookCard(card,w){
 const pair=wordBookPair(w),context=$('cardContext');
 if(!pair||!context)return;
 const back=card.dataset.back==='1';
 context.innerHTML='<div class="book-memory-sentence" lang="'+(back?'ru':'en')+'">'+bookSceneSentenceMarkup(pair,back)+'</div><div id="lookupPanel" aria-live="polite"></div>';
}
function mountBilingualBookCard(card,w){
 const scene=wordBookScene(w),pair=wordBookPair(w),term=card.querySelector('.card-flip-area'),context=$('cardContext');
 if(!scene||!pair||!term||!context)return false;
 loadWordBookArt();
 card.classList.add('book-memory-card','book-memory-bilingual');
 const layout=document.createElement('div');layout.className='book-memory book-memory-layout';
 layout.innerHTML='<div class="book-memory-picture" data-scene="'+scene[0]+'" aria-hidden="true"><div class="book-memory-symbol">'+esc(scene[1])+'</div></div><div class="book-memory-text"></div>';
 const text=layout.querySelector('.book-memory-text');
 text.append(term,context);card.prepend(layout);
 updateBilingualBookCard(card,w);
 return true;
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
 const style=document.createElement('style');style.textContent="/* Compact book memory cards; no change to regular exercises. */\n.study-card.context-first-card.book-memory-card{gap:12px;padding:clamp(14px,3vw,28px);min-height:0}\n.book-memory-card .study-term{font-size:clamp(25px,4.8vw,40px);line-height:1.18}\n.book-memory-card .card-sentence-ru{font-size:clamp(15px,2vw,19px);line-height:1.4;margin:5px auto 0;max-width:36em}\n.book-memory-card #cardContext{width:100%;min-width:0}\n.book-memory{display:flex;align-items:center;justify-content:center;gap:clamp(12px,3vw,24px);max-width:650px;margin:14px auto 0;text-align:left}\n.book-memory-picture{flex:0 0 auto;width:clamp(128px,24vw,210px);aspect-ratio:1;background-color:#e6d9bf;border-radius:8px;border:1px solid #cbbd9e;overflow:hidden;display:grid;place-items:center}\n.book-memory-symbol{font-size:clamp(22px,4vw,38px);line-height:1.3;text-align:center}\n.book-memory-text{flex:0 1 320px;min-width:0}\n.book-memory-text .hint-note{font-size:clamp(15px,2vw,19px);line-height:1.5;color:#344738;text-align:left;background:none;border:0;padding:0;margin:0;overflow-wrap:anywhere}\n@media(max-width:560px){.book-memory{flex-direction:column;gap:9px;text-align:center;margin-top:10px}.book-memory-text{flex:auto;max-width:100%}.book-memory-text .hint-note{text-align:center;font-size:15px}.book-memory-picture{width:clamp(120px,36vw,156px)}.study-card.context-first-card.book-memory-card{gap:8px;padding:12px}.book-memory-card .study-term{font-size:clamp(24px,6vw,30px)}}\n";style.textContent+="\n.study-card.context-first-card.book-memory-bilingual{padding:clamp(16px,3vw,28px)!important;gap:0!important;min-height:0!important}\n.book-memory-bilingual .book-memory-layout{width:100%;max-width:720px;margin:0;justify-content:center;gap:clamp(16px,4vw,36px);align-items:center}\n.book-memory-bilingual .book-memory-picture{width:clamp(160px,30vw,240px)}\n.book-memory-bilingual .book-memory-text{flex:1 1 320px;min-width:0;max-width:430px;text-align:left}\n.book-memory-bilingual .card-flip-area{padding:0!important;text-align:left!important;margin:0 0 12px!important;min-height:0!important}\n.book-memory-bilingual .study-term{display:block;font-size:clamp(27px,4.5vw,42px);line-height:1.15;overflow-wrap:anywhere}\n.book-memory-bilingual .book-memory-sentence{font:clamp(16px,2.3vw,21px)/1.5 Georgia,serif;color:#344738;min-height:3em;text-align:left;overflow-wrap:anywhere}\n.book-memory-bilingual .book-memory-target{color:#294438;font-weight:700}\n.book-memory-bilingual .book-memory-sentence .context-token{font:inherit;color:inherit;background:none!important;box-shadow:none!important;border:0;padding:0!important;margin:0;display:inline!important;vertical-align:baseline;text-decoration:none}\n.book-memory-bilingual .book-memory-sentence .context-token:hover{text-decoration:underline}\n@media(max-width:560px){.study-card.context-first-card.book-memory-bilingual{padding:14px!important}.book-memory-bilingual .book-memory-layout{flex-direction:column;gap:14px}.book-memory-bilingual .book-memory-picture{width:clamp(132px,39vw,176px)}.book-memory-bilingual .book-memory-text{flex:0 1 auto;width:100%;max-width:none;text-align:center}.book-memory-bilingual .card-flip-area{text-align:center!important;margin:0 0 7px!important}.book-memory-bilingual .study-term{font-size:clamp(24px,6.5vw,31px)}.book-memory-bilingual .book-memory-sentence{font-size:16px;text-align:center;min-height:3em}}\n";document.head.appendChild(style);

 libraryFlow.around("core/word-context:repair-context-catalog",(previousRender)=>function(){repairWordContextCatalog();return previousRender.apply(this,arguments)});
 const previousFlip=flipAdaptiveCard;
 flipAdaptiveCard=function(){
  previousFlip.apply(this,arguments);
  const t=daily?.queue?.[0],w=t&&dailyWord();
  if(!w||t.stage!=='intro'||!wordContextMode(w,t))return;
  const card=$('introCard');
  if(card?.classList.contains('book-memory-bilingual')){updateBilingualBookCard(card,w);return;}
  showBookMemoryOnCard(w);
 };

 libraryFlow.around("core/word-context:repair-lesson-context",(previous)=>function(){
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
  if(t.stage==='intro'&&$('introCard')){const card=$('introCard');if(!mountBilingualBookCard(card,w))card.classList.add('book-memory-card');return;}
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
 });
})();
