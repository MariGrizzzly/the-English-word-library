/* Recall the target construction, not incidental article choice. */
function articleEquivalent(value,target){
 const strip=x=>gradingTokens(x).filter(t=>!['a','an','the'].includes(t)).join(' ');
 // Require an article in both versions, so a missing required article is not silently accepted.
 const has=x=>gradingTokens(x).some(t=>['a','an','the'].includes(t));
 return has(value)&&has(target)&&strip(value)===strip(target);
}
const priorTranslationAlternative=knownTranslationAlternative;
knownTranslationAlternative=function(value,target){return articleEquivalent(value,target)||priorTranslationAlternative(value,target)};
function cardRatingPartial(){
 const current=session;if(!current||current.answered||![0,1].includes(current.mode))return;
 const w=current.ws[current.i];if(!w)return;
 current.answered=true;
 w.confidence=1;w.due=Math.min(Number(w.due)||Date.now(),Date.now());
 state.history.push({id:w.id,ok:true,mode:current.mode,at:Date.now(),assisted:true,rating:'partial'});
 save();
 const card=document.querySelector('.exercise-page .study-card');if(card)card.disabled=true;
 $('feedback').innerHTML='<div class="feedback ok">Частично вспомнила — слово остаётся на повторение. Уровень не повышен.</div><button class="alt" onclick="next()">Продолжить</button>';
}
reveal=function(){
 if(!session||session.answered||![0,1].includes(session.mode))return;
 const w=session.ws[session.i],b=document.querySelector('.exercise-page .study-card');if(!w||!b)return;
 const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';
 b.innerHTML='<span class="study-term">'+esc((session.mode===0)!==back?w.ru:w.en)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span>';
 $('feedback').innerHTML=back?'':'<div class="page-actions"><button onclick="answer(true)">Знала</button><button class="alt" onclick="cardRatingPartial()">Частично</button><button class="ghost" onclick="answer(false)">Не помню</button></div>';
};
const catalogCheckBeforeAlternatives=check;
check=function(){
 const current=session,w=current?.ws[current.i],input=$('response');
 if(current?.mode===3&&w&&input?.value.trim()&&!current.answered&&knownTranslationAlternative(input.value,w.en)){
 answer(true);clearTimeout(advanceTimer);$('feedback').innerHTML='<div class="feedback ok">✓ Верная конструкция / альтернативный перевод. Изучаемый вариант: '+esc(w.en)+'</div><button class="alt" onclick="next()">Продолжить</button>';return;
 }
 return catalogCheckBeforeAlternatives();
};
const catalogAnswerBeforeLock=answer;
answer=function(ok){
 const current=session;catalogAnswerBeforeLock(ok);
 if(current&&session===current&&current.answered){
 const card=document.querySelector('.exercise-page .study-card');if(card)card.disabled=true;
 }
};


let practiceContinuation=null;
function choosePracticeBatch(words,mode){
 const size=mode===4?5:mode===8?9:20;
 const previous=practiceContinuation?.mode===mode?practiceContinuation.ids:new Set();
 const unused=shuffle(words.filter(w=>!previous.has(w.id)));
 const used=shuffle(words.filter(w=>previous.has(w.id)));
 return [...unused,...used].slice(0,size);
}
function continuePractice(){
 const old=session;if(!old)return;
 const ids=new Set(old.ws.map(w=>w.id));
 practiceContinuation={mode:old.mode,ids};
 const scope=old.scope||'all';
 try{start(old.mode,scope)}finally{practiceContinuation=null}
}
function chooseOtherPractice(){
 const scope=session?.scope||'all';go('train');
 const field=$('scope');if(field&&[...field.options].some(o=>o.value===scope))field.value=scope;
}

