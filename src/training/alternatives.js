/* Translation alternatives are not spelling mistakes. Exact recall remains separate. */
function knownTranslationAlternative(value,target){
 const groups=[['work in a local hospital','work in the local hospital','work at a local hospital','work at the local hospital'],['work very long hours','work long hours','work a lot of hours','work many hours']];
 return groups.some(g=>g.some(x=>equivalentAnswer(target,x))&&g.some(x=>equivalentAnswer(value,x)));
}
function hideCompletedAnswerControls(){
 const root=document.querySelector('.exercise-page');if(!root)return;
 for(const b of root.querySelectorAll('button')){
 if(b.closest('#feedback'))continue;
 if(['Проверить','Не помню','Пропустить'].includes(b.textContent.trim())){b.disabled=true;b.hidden=true;b.style.display='none'}
 }
}
const finishBeforeAnswerControls=finishAdaptive;
finishAdaptive=function(ok,feedback=''){
 const d=daily,t=d?.queue[0];
 finishBeforeAnswerControls(ok,feedback);
 if(d&&t&&daily===d&&d.locked&&d.queue[0]!==t)hideCompletedAnswerControls();
};
const manualBeforeAnswerControls=answer;
answer=function(ok){const current=session;manualBeforeAnswerControls(ok);if(current&&session===current&&current.answered)hideCompletedAnswerControls()};
const exactDailyCheck=checkDaily;
checkDaily=async function(){
 const d=daily,t=d?.queue[0],w=t&&dailyWord(),input=$('dailyResponse');
 if(!w||!input?.value.trim()||d.locked||!['support','write'].includes(t.stage))return exactDailyCheck();
 const value=input.value.trim(),grade=gradeText(value,w);
 if(grade==='exact'&&incidentalArticleMatch(value,w.en)&&!equivalentAnswer(value,w.en)){finishAdaptive(true,'Верно! Обрати внимание на артикль: '+w.en);return}
 if(grade==='exact'||grade==='typo')return exactDailyCheck();
 const note='Допустимый перевод, но сейчас учим: '+w.en+'. Повторим именно это слово.';
 const acceptAlternative=()=>{t.alternativeNeutral=true;finishAdaptive(false,note)};
 if(knownTranslationAlternative(value,w.en)){acceptAlternative();return}
 // Only translation/recall prompts allow semantic alternatives, never dictation or copying.
 const uid=cloudUser?.id;d.locked=true;input.disabled=true;
 const buttons=[...input.closest('form').querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
 $('feedback').textContent='Проверяем, подходит ли другой вариант перевода…';
 let result=null;
 try{result=await libraryAI('grade',{question:'Russian-to-English translation exercise. Russian source: '+w.ru+'. Reference answer: '+w.en+'. Accept only correctly spelled, grammatically natural equivalent translations, including articles or synonyms when the Russian source does not distinguish them. Check the literal submitted text before interpreting meaning. Never silently correct spelling. Require the same part of speech for standalone words and preserve tense, negation, number and essential information when expressed by the source. A related word or different grammatical form is not a synonym. For example, necessity is a noun, necessary is an adjective, and nesessary is misspelled; neither is a valid translation of необходимость. If uncertain, return correct=false. For a phrase whose learning target is a construction such as work in/at a place, do not penalize incidental article choice. Preserve the requested core meaning. Do not require the exact reference wording. Reject material changes in meaning, missing key information, or unrelated text. Return correct=true only for a valid equivalent English translation.',answer:value})}catch(e){}
 if(page!=='daily'||daily!==d||d.queue[0]!==t||cloudUser?.id!==uid){if(daily===d&&d.queue[0]===t)d.locked=false;return}
 d.locked=false;input.disabled=false;buttons.forEach(b=>b.disabled=false);
 if(typeof result?.correct!=='boolean'){
 $('feedback').innerHTML='<div class="feedback typo">Не удалось проверить альтернативный перевод. Изучаемый вариант: '+esc(w.en)+'. Попробуй ещё раз или продолжи без оценки.</div><button class="alt" onclick="finishAdaptive(null,\'Ответ не оценён: проверка недоступна.\')">Продолжить без оценки</button>';return;
 }
 if(result.correct){
 // Independent verification of the literal answer, not the intended word.
 d.locked=true;input.disabled=true;buttons.forEach(b=>b.disabled=true);
 let verified=null;
 try{verified=await libraryAI('grade',{question:'Strict independent audit. Is the literal learner answer correctly spelled English and a valid translation of '+w.ru+' (reference: '+w.en+')? Reject misspellings, wrong parts of speech, changed tense or meaning. Do not repair or infer intended spelling. Allow valid synonyms, British/American spelling and incidental articles. Return correct=true only if all checks pass.',answer:value})}catch(e){}
 if(page!=='daily'||daily!==d||d.queue[0]!==t||cloudUser?.id!==uid){if(daily===d&&d.queue[0]===t)d.locked=false;return}
 d.locked=false;input.disabled=false;buttons.forEach(b=>b.disabled=false);
 if(verified?.correct===true){acceptAlternative();return}
 if(typeof verified?.correct!=='boolean'){$('feedback').textContent='Не удалось подтвердить альтернативный перевод. Попробуй ещё раз.';return}
 result=verified;
 }
 finishAdaptive(false,'Изучаемый вариант: '+w.en+' — '+w.ru+(typeof result.feedback==='string'&&result.feedback.trim()?'. '+result.feedback.slice(0,350):''));
};

