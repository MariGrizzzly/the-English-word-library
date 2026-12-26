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

libraryFlow.around("training/alternatives:answer-controls",(finishBeforeAnswerControls)=>function(ok,feedback=''){
 const d=daily,t=d?.queue[0];
 finishBeforeAnswerControls(ok,feedback);
 if(d&&t&&daily===d&&d.locked&&d.queue[0]!==t)hideCompletedAnswerControls();
});
const manualBeforeAnswerControls=answer;
answer=function(ok){const current=session;manualBeforeAnswerControls(ok);if(current&&session===current&&current.answered)hideCompletedAnswerControls()};

libraryFlow.around("training/alternatives:semantic-alternative",(exactDailyCheck)=>async function(){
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
 // Local comparison remains available even when semantic grading is unavailable.
 // The learner can accept a disputed answer before any error is recorded.
 finishAdaptive(false,'Изучаемый вариант: '+w.en+' — '+w.ru+'. Твой ответ отличается от словарного варианта.');return;
 }
 if(result.correct){acceptAlternative();return}
 finishAdaptive(false,'Изучаемый вариант: '+w.en+' — '+w.ru+(typeof result.feedback==='string'&&result.feedback.trim()?'. '+result.feedback.slice(0,350):''));
});

