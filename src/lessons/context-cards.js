/* Context-first cards and contextual help. */
function containsTerm(sentence,term){
 const hay=' '+answerKey(sentence).replace(/[^a-z0-9 -]/g,' ')+' ',needle=' '+answerKey(term).replace(/[^a-z0-9 -]/g,' ')+' ';
 return hay.replace(/\s+/g,' ').includes(needle.replace(/\s+/g,' '));
}
function safeSimilar(item,term){
 if(!item||typeof item.other!=='string'||typeof item.prompt!=='string'||typeof item.explanation!=='string')return false;
 // These synonyms overlap in meaning; the cached absolute distinction is false.
 const pair=[answerKey(term),answerKey(item.other)].sort().join('|');
 return pair!=='connected|related';
}
let wordToastTimer;
function showWordAddedToast(en){
 let toast=$('wordAddedToast');if(!toast){toast=document.createElement('div');toast.id='wordAddedToast';toast.className='word-added-toast';toast.setAttribute('role','status');document.body.appendChild(toast)}
 toast.textContent='✓ '+en+' — добавлено в общий словарь';toast.hidden=false;clearTimeout(wordToastTimer);wordToastTimer=setTimeout(()=>{toast.hidden=true},2600)
}
function lookupFromText(button){lookupContext(button.dataset.word,button.dataset.sentence)}
function linkedEnglish(text,sentence=text){
 return text.split(/([A-Za-z]+(?:['’\-][A-Za-z]+)*)/g).map((part,i)=>i%2?'<button type="button" class="context-token" data-word="'+esc(part)+'" data-sentence="'+esc(sentence)+'" onclick="lookupFromText(this)">'+esc(part)+'</button>':esc(part)).join('')
}
function feedbackMarkup(text){
 // Keep the original text, but let the learner look up English vocabulary in it.
 return String(text).split(/([A-Za-z]+(?:['’\-][A-Za-z]+)*)/g).map((part,i)=>i%2?'<button type="button" class="context-token" data-word="'+esc(part)+'" data-sentence="'+esc(String(text).slice(0,500))+'" onclick="lookupFromText(this)">'+esc(part)+'</button>':esc(part)).join('')
}

libraryFlow.around("lessons/context-cards:context-cards",(previousAdaptiveView)=>function(){
 const t=daily?.queue[0],w=t&&dailyWord();
 if(page==='daily'&&w&&t.stage==='contrast'){t.stage='write';delete t.choices;delete t.explanation;delete t.askWrong}
 if(page==='daily'&&w&&t.stage==='similar'&&(!t.choices?.every(x=>safeSimilar({other:x.text,prompt:t.example,explanation:t.explanation},w.en)))){delete t.stage;delete t.choices;delete t.explanation;delete t.example}
 previousAdaptiveView();
 if(page!=='daily'||!daily?.queue.length)return;
 const task=daily.queue[0],word=dailyWord();
 if(!word)return;
 if(task.stage==='intro'||task.stage==='reversecard'){
 if(!task.example)task.example=lessonContext(word,task);
 const card=$('introCard');if(card){
 card.outerHTML='<div class="study-card context-first-card" id="introCard" data-back="0"><button class="card-flip-area" onclick="flipAdaptiveCard()"><span class="study-term">'+esc(word.en)+'</span></button><div id="cardContext">'+(task.example?taskContext(task,word,true):'')+'</div><button class="card-flip-caption" onclick="flipAdaptiveCard()">Перевернуть карточку ↻</button></div>';
 }
 }
 if(['cloze','story','dialogue'].includes(task.stage)){
 const form=$('dailyResponse')?.closest('form');
 if(form){form.insertAdjacentHTML('beforebegin','<div class="daily-hint"><div class="hint-note" id="clozeRussianCue">'+clozeCueMarkup(task,word)+'</div><button type="button" class="ghost hint-trigger" onclick="revealLessonHint()">Показать первые буквы</button><div id="dailyHintText" aria-live="polite"></div></div>');if(task.hintLevel)paintClozeMask(task,word);}
 }
 if(!$('lookupPanel'))$('feedback')?.insertAdjacentHTML('afterend','<div id="lookupPanel" aria-live="polite"></div>');
});
flipAdaptiveCard=function(){
 const b=$('introCard'),t=daily?.queue[0],w=t&&dailyWord();if(!b||!w||daily.locked)return;
 const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';b.querySelector('.study-term').textContent=back?w.en:w.ru;
 b.querySelector('.card-flip-caption').textContent=back?'Перевернуть карточку ↻':'Вернуться к слову ↻';
 const actions=$('introActions');
 if(!back)actions.innerHTML=(t.association?'<p class="prompt-sub">'+esc(t.association)+'</p>':'')+(t.kind==='intro'?'<button onclick="finishIntro()">Продолжить</button>':'<div class="page-actions"><button onclick="dailyAnswer(true)">Знала</button><button class="alt" onclick="dailyAnswer(false)">Не помню</button></div>');
 else actions.replaceChildren();
};
function paintClozeMask(t,w){
 const el=$('dailyHintText');if(!el)return;
 const mask=w.en.split(/\s+/).map(part=>part.length<=1?part:part[0]+'·'.repeat(part.length-1)).join(' ');
 el.innerHTML='<div class="hint-note">'+esc(mask)+'</div>';
 const button=document.querySelector('.hint-trigger');if(button)button.disabled=true;
}
function revealLessonHint(){
 const t=daily?.queue[0],w=t&&dailyWord();if(!w||daily.locked||!$('dailyHintText'))return;
 t.hintLevel=2;paintClozeMask(t,w);persistDaily();focusAnswer();
}

libraryFlow.around("lessons/context-cards:card-feedback",(adaptiveFinishBeforeFeedback)=>function(ok,feedback=''){
 const t=daily?.queue[0],w=t&&dailyWord();
 // A hinted answer remains useful practice, but does not extend the review interval as far.
 if(t?.hintLevel&&ok===true&&w){const rec=lessonRecord(w);rec.assisted=true}
 adaptiveFinishBeforeFeedback(ok,feedback);
 if(!t||!w)return;
 const f=$('feedback'),box=f?.querySelector('.feedback');
 if(box&&box.textContent){const txt=box.textContent;box.innerHTML=feedbackMarkup(txt);contextSentence=txt.slice(0,500);if(!$('lookupPanel'))f.insertAdjacentHTML('afterend','<div id="lookupPanel" aria-live="polite"></div>')}
});


const sentenceTranslations=new Map();
const knownSentenceTranslations={"Choose whatever you like.":"Выбирай всё, что тебе нравится.","I'll support you whatever you decide.":"Я поддержу тебя, что бы ты ни решила."};
function knownSentenceTranslation(sentence){
 if(sentence.trim().replace(/[.!?]$/,'').toLowerCase()==='she will grab a snack on the way')return 'Она быстро возьмёт что-нибудь перекусить по дороге';
 return knownSentenceTranslations[sentence]||'';
}

libraryFlow.around("lessons/context-cards:card-translation",(cardViewBeforeTranslation)=>function(){
 cardViewBeforeTranslation();
 if(page!=='daily')return;
 const b=$('introCard'),t=daily?.queue[0],w=t&&dailyWord();if(!b||!w||!b.classList.contains('context-first-card')){prefetchLessonTranslations();return}
 b.querySelector('.card-flip-caption')?.remove();
 b.tabIndex=0;b.style.cursor='pointer';b.setAttribute('aria-label','Перевернуть карточку');
 b.onkeydown=e=>{if(e.target===b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();flipAdaptiveCard()}};
 b.onclick=e=>{if(!e.target.closest('button,input,textarea,label,a,.lookup-card'))flipAdaptiveCard()};
 if(t.example&&!(t.stage==='intro'&&typeof wordBookPair==='function'&&wordBookPair(w)))prepareCardTranslation(t,w,t.example.replace('___',w.en));
 prefetchLessonTranslations();
});
/* Sentence translations are prepared ahead, never used to block a question. */
let translationOwner='',translationLoaded=false;
const pendingTranslations=new Map(),failedTranslations=new Map();
const TRANSLATION_CACHE_LIMIT=300,TRANSLATION_CONCURRENCY=2;
function translationCache(){
 const uid=cloudUser?.id||'';
 if(translationLoaded&&uid===translationOwner)return;
 translationOwner=uid;translationLoaded=true;sentenceTranslations.clear();
 if(!uid)return;
 try{const saved=JSON.parse(localStorage.getItem('wl-sentence-translations-v1-'+uid)||'[]');
  for(const [sentence,value] of saved.slice(-TRANSLATION_CACHE_LIMIT))if(typeof sentence==='string'&&typeof value==='string')sentenceTranslations.set(sentence,value);
 }catch{}
}
function cachedSentenceTranslation(sentence){
 translationCache();return knownSentenceTranslation(sentence)||sentenceTranslations.get(sentence)||'';
}
window.libraryCachedSentenceTranslation=cachedSentenceTranslation;
function rememberSentenceTranslation(sentence,value){
 translationCache();sentenceTranslations.delete(sentence);sentenceTranslations.set(sentence,value);
 while(sentenceTranslations.size>TRANSLATION_CACHE_LIMIT)sentenceTranslations.delete(sentenceTranslations.keys().next().value);
 if(translationOwner)try{localStorage.setItem('wl-sentence-translations-v1-'+translationOwner,JSON.stringify([...sentenceTranslations]))}catch{}
}
function requestSentenceTranslation(sentence,w){
 const cached=cachedSentenceTranslation(sentence);if(cached)return Promise.resolve(cached);
 const uid=cloudUser?.id;if(!uid||!cloudReady||!club||typeof libraryAI!=='function'||navigator.onLine===false)return null;
 const key=uid+'|'+sentence;if(pendingTranslations.has(key))return pendingTranslations.get(key);
 if(Date.now()-(failedTranslations.get(key)||0)<60000||[...pendingTranslations.keys()].filter(k=>k.startsWith(uid+'|')).length>=TRANSLATION_CONCURRENCY)return null;
 const task=Promise.resolve().then(()=>{if(cloudUser?.id!==uid)throw Error('Аккаунт изменился');return libraryAI('grade',{question:'Служебное задание: переведи английское предложение на русский точно для изучения слов. '+(w?.en&&w?.ru?'Изучаемое слово или выражение: '+w.en+' — '+w.ru+'. Обязательно передай его значение явно, отдельным узнаваемым словом или выражением, согласованным с контекстом. Не поглощай его общим пересказом или идиоматическим переводом; например grab a snack — быстро взять что-нибудь перекусить, а не просто перекусить. ':'')+'Сохрани остальные детали предложения. Верни только русский перевод в поле example. Английское предложение: '+sentence,answer:'Переведи на русский'})}).then(result=>{
  if(cloudUser?.id!==uid)return '';
  const value=result?.example;
  if(typeof value!=='string'||!/[а-яё]/i.test(value)||value.length>500)throw Error('Нет перевода');
  rememberSentenceTranslation(sentence,value.trim());return value.trim();
 }).catch(()=>{failedTranslations.set(key,Date.now());return ''}).finally(()=>pendingTranslations.delete(key));
 pendingTranslations.set(key,task);return task;
}
function libraryFreezeClozeCue(t,w){
 const sentence=t.example.replace('___',w.en);
 if(t.clozeCue?.version===2&&t.clozeCue.sentence===sentence&&typeof t.clozeCue.text==='string')return;
 const full=String(knownSentenceTranslation(sentence)||t.sentenceRu||cachedSentenceTranslation(sentence)||'').trim().replace(/\.\s*$/,'');
 t.clozeCue={version:2,sentence,text:full};persistDaily();
 // An uncached sentence is still useful: the exact dictionary meaning is always visible.
 if(!full)Promise.resolve().then(()=>requestSentenceTranslation(sentence,w));
}
function clozeCueMarkup(t,w){
 const full=String(t.clozeCue?.version===2?t.clozeCue.text:'').trim();
 const meaning=String(w.ru||'').trim();
 if(!full)return '<strong>'+esc(meaning)+'</strong>';
 // Highlight a recognizable dictionary sense in the Russian sentence, including common inflections.
 const tokens=[...full.matchAll(/[а-яё]+/gi)];
 const stems=x=>x.toLowerCase().replace(/ё/g,'е').replace(/(?:аться|яться|иться|уться|ать|ять|ить|еть|уть|ться|ется|ится|ешь|ишь|ете|ите|ала|али|ает|ают|яет|ят|ут|ют|ать|ять|ить|еть|ой|ый|ая|ое|ые|ом|ами|ями|ей|ов|ия|ий|а|я|и|ы|у|ю|е|о|ь)$/,'');
 for(const sense of meaning.split(/[,;\/]+/)){
  const words=sense.trim().match(/[а-яё]+/gi)||[];if(!words.length)continue;
  const match=(a,b)=>{a=a.toLowerCase().replace(/ё/g,'е');b=b.toLowerCase().replace(/ё/g,'е');if(a===b)return true;const x=stems(a),y=stems(b);return x.length>=4&&y.length>=4&&(x===y||(Math.abs(x.length-y.length)<=2&&(x.startsWith(y)||y.startsWith(x))))};
  for(let i=0;i+words.length<=tokens.length;i++){
   if(!words.every((word,j)=>match(tokens[i+j][0],word)))continue;
   const a=tokens[i].index,b=tokens[i+words.length-1].index+tokens[i+words.length-1][0].length;
   return esc(full.slice(0,a))+'<strong>'+esc(full.slice(a,b))+'</strong>'+esc(full.slice(b));
  }
 }
 // Do not lose the exact meaning if an idiomatic translation omitted it.
 return esc(full)+' <span>(<strong>'+esc(meaning)+'</strong>)</span>';
}
function prefetchLessonTranslations(){
 if(page!=='daily'||!daily?.queue?.length||!cloudReady||!cloudUser||!club)return;
 const d=daily;let changed=false;
 // Prepare just a few upcoming actual reading tasks, not the entire vocabulary.
 for(const t of d.queue.slice(1,5)){
  const w=state.words.find(x=>x.id===t.id);if(!w)continue;
  const stage=t.stage||(d.version===LADDER_VERSION?(t.kind==='intro'?'intro':ladderReview(w)):'');
  if(!['intro','reversecard','cloze','story','dialogue'].includes(stage))continue;
  if(stage==='intro'&&typeof wordBookPair==='function'&&wordBookPair(w))continue;
  let example=t.example||(t.prefetchedExample?.stage===stage?t.prefetchedExample.example:'');
  if(!example){example=lessonContext(w,{...t,stage});if(example){t.prefetchedExample={stage,example};changed=true}}
  if(example?.split('___').length===2)requestSentenceTranslation(example.replace('___',w.en),w);
 }
 if(changed)persistDaily();
}
const pendingCardTranslations=new WeakSet();
async function prepareCardTranslation(t,w,sentence){
 if(t.sentenceRu||pendingCardTranslations.has(t)||(t.stage==='intro'&&typeof wordBookPair==='function'&&wordBookPair(w)))return;
 const request=requestSentenceTranslation(sentence,w);if(!request)return;
 pendingCardTranslations.add(t);const uid=cloudUser?.id;
 try{
  const result=await request;if(cloudUser?.id!==uid||!result)return;
  t.sentenceRu=result;if(page==='daily'&&daily?.queue[0]===t&&$('introCard')?.dataset.back==='1'){const el=$('cardSentenceRu');if(el)el.textContent=t.sentenceRu}if(daily?.queue[0]===t)persistDaily();
 }finally{pendingCardTranslations.delete(t)}
}
flipAdaptiveCard=function(){
 const b=$('introCard'),t=daily?.queue[0],w=t&&dailyWord();if(!b||!w||daily.locked)return;
 const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';b.querySelector('.study-term').textContent=back?w.en:w.ru;
 const c=$('cardContext'),actions=$('introActions');lookupToken++;lookupDraft=null;
 if(back){c.innerHTML=t.example?taskContext(t,w,true):'<div id="lookupPanel" aria-live="polite"></div>';actions.replaceChildren();return}
 c.innerHTML=(t.example?'<div class="card-sentence-ru" id="cardSentenceRu">'+esc(t.sentenceRu||'Перевод предложения…')+'</div>':'')+(t.association?'<div class="card-association">'+esc(t.association)+'</div>':'')+'<div id="lookupPanel" aria-live="polite"></div>';
 actions.innerHTML='<div class="page-actions card-ratings"><button onclick="rateContextCard(2)">Знала</button><button class="alt" onclick="rateContextCard(1)">Частично</button><button class="ghost" onclick="rateContextCard(0)">Впервые вижу!</button></div>';
 if(t.example&&!t.sentenceRu)prepareCardTranslation(t,w,t.example.replace('___',w.en));
};
function rateContextCard(rating){
 const t=daily?.queue[0],w=t&&dailyWord();if(!w||daily.locked)return;
 if(t.kind==='intro'){lessonRecord(w).initialRating=rating;if(rating===1)lessonRecord(w).assisted=true;finishIntro();return}
 if(rating===1){t.hintLevel=1;finishAdaptive(true,'Частично вспомнила — повторим завтра.');return}
 dailyAnswer(rating===2);
}

