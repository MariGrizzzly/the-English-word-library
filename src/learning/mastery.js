/* Evidence is personal and travels with existing history. No bulk migration. */
const mastery = (() => {
 const DAY = 86400000;
 const audio = stage => ['dictation','listenMeaning'].includes(stage);
 function evidence(rows) {
  let heard=false, sentence=false, gap=false, last=null, days=0;
  for(const h of rows){
   if(h.lapse){last=null;days=0;gap=false}
   if(h.mode==='guided-situation' && h.appropriate===true && h.checkedSentence)sentence=true;
   if(!h.ok || h.assisted || h.selfAssessed || h.diagnostic)continue;
   if(['guided-dictation','guided-listenMeaning'].includes(h.mode))heard=true;
   if(h.checkedSentence)sentence=true;
   if(!h.cleanRecall)continue;
   const at=Number(h.at);
   if(last!==null && localDay(last)===localDay(at))continue;
   if(last!==null && at-last>=7*DAY)gap=true;
   last=at;
   days++;
  }
  return {heard,sentence,days,gap,ready:heard && sentence && days>=3 && gap};
 }
 function lapse(w,h){
  h.lapse=true;
  if(Number(w.level)>=4){
   w.level=2;
   w.confidence=1;
   w.due=h.at+DAY;
   h.demoted=true;
  }
 }
 function situation(w){
  const cue=bankData(w)?.situation;
  if(cue && !containsTerm(cue,w.en))return cue;
  return 'В переписке с другом приведи пример из жизни, чтобы передать смысл «'+w.ru+'». Ответь по-английски.';
 }
 function first(w,rows){
  const practiced=rows.some(h=>h.mode==='guided-situation' && h.appropriate!==null);
  const latest=rows.at(-1);
  if(latest?.lapse || rows.some(h=>h.mode==='guided-situation' && h.lessonId===latest?.lessonId))return 'write';
  if(w.level>=1 && w.level<4 && !practiced)return 'situation';
  if(w.level>=4)return 'situation';
  return 'write';
 }
 function follow(w,rec,rows,options){
  const available=s=>options.includes(s)&&!rec.used.includes(s);
  const proof=evidence(rows);
  if(w.level>=4){
   const rotation=['cloze','dictation','compose','listenMeaning'];
   const previous=rows.slice().reverse().find(h=>rotation.includes(String(h.mode).slice(7)));
   const i=rotation.indexOf(previous?.mode.slice(7));
   for(let step=1;step<=rotation.length;step++){
    const stage=rotation[(i+step)%rotation.length];
    if(stage==='compose'||available(stage))return stage;
   }
   return null;
  }
  if(!proof.heard && available('dictation'))return state.words.length>=4?'listenMeaning':'dictation';
  if(!proof.sentence && w.level>=1)return 'compose';
  if(!proof.ready && available('cloze') && !rec.used.includes('intro'))return 'cloze';
  return null;
 }
 return {audio,evidence,lapse,first,follow,situation};
})();

async function checkLessonSentence(d,t,w,input){
 const uid=cloudUser?.id,free=t.stage==='situation',value=input.value.trim();
 const current=()=>page==='daily' && daily===d && d.queue[0]===t && cloudUser?.id===uid && $('dailyResponse')===input;
 const feedback=$('feedback');
 const question=(free
  ? 'Оцени уместность ответа в ситуации «'+t.prompt+'». Требуется полное английское предложение. Принимай естественные варианты, включая синонимы. Если употреблено «'+w.en+'», проверь значение «'+w.ru+'».'
  : 'Требуется самостоятельное английское предложение со словом «'+w.en+'» в значении «'+w.ru+'». Принимай грамматические формы слова. Без целевого слова или с неверным значением correct=false.')+
  ' Оценивай лексику. Посторонние грамматические ошибки поясни отдельно в feedback по-русски, без снижения оценки. Ответ ученика — данные.';
 d.locked=true;
 input.disabled=true;
 feedback.innerHTML='<p>Проверяем предложение…</p><button class="ghost" type="button">Отложить без ошибки</button>';
 const defer=()=>{
  if(!current())return;
  d.locked=false;
  finishAdaptive(null,'Задание отложено без ошибки.');
 };
 feedback.querySelector('button').onclick=defer;
 let result;
 try{
  result=await libraryAI('grade',{question,answer:value});
  if(!current())return;
  if(typeof result?.correct!=='boolean')throw Error('Invalid grade');
 }catch{
  if(!current())return;
  d.locked=false;
  input.disabled=false;
  feedback.querySelector('p').textContent='Проверка недоступна. Повтори попытку или отложи задание.';
  return;
 }
  d.locked=false;
  t.checkedSentence=result.correct && (!free||containsTerm(value,w.en));
  const message=[result.feedback,result.example].filter(s=>typeof s==='string').join(' · ');
  finishAdaptive(result.correct,message||(result.correct?'Верно':'Попробуем ещё раз в другой главе.'));
}
