/* The closing note is built from recorded evidence, never from AI arithmetic. */
function libraryLessonFacts(d,words,history,ledger,day,goal,now=Date.now()){
 if(!d?.createdAt||(!d.attempts&&!d.grammarStats?.attempts)||d.queue?.length)return [];
 const start=Number(d.createdAt),ids=new Set((d.ids||[]).map(String)),fresh=new Set((d.newIds||[]).map(String)),done=new Set((d.done||[]).map(String));
 const byWord=new Map(),graded=h=>typeof h.ok==='boolean'&&h.rating!=='partial'&&!h.diagnostic;
 const wordForm=(n,one,few,many)=>n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?few:many;
 const count=(n,a,b,c)=>n+' '+wordForm(n,a,b,c);
 const out=[],add=(kind,score,fact,lead)=>out.push({kind,score,fact,lead});
 for(const h of history||[]){
  const at=Number(h.at),id=String(h.id);if(!ids.has(id)||!Number.isFinite(at)||at>now)continue;
  if(!byWord.has(id))byWord.set(id,[]);byWord.get(id).push(h);
 }
 const inLesson=h=>Number(h.at)>=start&&(h.lessonId!=null?Number(h.lessonId)===start:typeof h.mode==='string'&&h.mode.startsWith('guided-'));
 const independent=h=>Number(h.lessonId)===start&&graded(h)&&h.ok===true&&h.assisted===false&&h.selfAssessed===false&&['guided-write','guided-cloze','guided-dictation'].includes(h.mode);
 let right=0,wrong=0,uncertain=0,cleanReviews=0;
 for(const w of words||[]){
  const id=String(w.id);if(!ids.has(id))continue;
  const rows=(byWord.get(id)||[]).sort((a,b)=>a.at-b.at),current=rows.filter(inLesson),prior=rows.filter(h=>Number(h.at)<start);
  for(const h of current){if(!graded(h)){uncertain++;continue}if(h.selfAssessed)uncertain++;if(h.ok)right++;else wrong++}
  const good=current.find(independent);
  if(!good)continue;
  const label=String(w.en||'').replace(/[—–−]|\s-\s/g,' ').trim().replace(/\s+/g,' ').slice(0,100);if(!label)continue;
  const first=current.find(graded),pastErrors=prior.filter(h=>graded(h)&&h.ok===false),errorDays=new Set(pastErrors.map(h=>day(Number(h.at)))).size;
  if(!fresh.has(id)&&done.has(id)&&first?.ok===true&&!current.some(h=>h.ok===false||h.diagnostic||h.selfAssessed||h.assisted!==false))cleanReviews++;
  if(pastErrors.length>=2){
   const spent=count(pastErrors.length,'ошибка','ошибки','ошибок'),days=count(errorDays,'день','дня','дней');
   add('comeback',72+Math.min(18,pastErrors.length)+Math.min(7,errorDays),'Раньше «'+label+'» доставляло хлопоты: '+spent+' за '+days+' занятий. А сегодня получилось ответить без подсказки!','Вот это приятно.');
  }else if(pastErrors.length===1&&done.has(id)){
   add('comeback',57,'Слово «'+label+'» уже однажды сбило с толку. Сегодня получилось ответить без подсказки.','Маленькая, но приятная победа.');
  }
  const last=prior.filter(graded).at(-1);
  if(last&&!fresh.has(id)&&done.has(id)&&Number(good.at)-Number(last.at)>=7*86400000&&first?.ok===true&&!current.some(h=>h.ok===false||h.diagnostic||h.selfAssessed||h.assisted!==false)){
   const gap=Math.floor((Number(good.at)-Number(last.at))/86400000);
   add('memory',65+Math.min(15,gap),'Последний проверенный ответ на «'+label+'» был '+count(gap,'день','дня','дней')+' назад. А сегодня получилось вспомнить слово без подсказки.','На полке ничего не запылилось.');
  }
 }
 const review=[...done].filter(id=>!fresh.has(id)).length;
 if(cleanReviews>=3)add('clean-review',70+Math.min(12,cleanReviews),'Сегодня получилось закрепить '+count(cleanReviews,'знакомое слово','знакомых слова','знакомых слов')+' без ошибок и подсказок.','Старые знакомые держатся молодцом.');
 else if(review>=2)add('review',52+Math.min(10,review),'В этой главе удалось закрепить '+count(review,'знакомое слово','знакомых слова','знакомых слов')+'.','На полке порядок.');
 if(right>=4&&!wrong&&!uncertain&&!d.mistakes)add('accuracy',68+Math.min(10,right),'В этой главе все '+right+' проверенных ответов верны.','Сегодня у ошибок выходной.');
 if(wrong>=2&&done.size>0)add('persistence',46,'Несмотря на '+count(wrong,'ошибку','ошибки','ошибок')+', в этой главе закреплено '+count(done.size,'слово','слова','слов')+'.','Не сдаём полки без боя!');
 const today=day(now),entry=ledger?.[today]||{},todayIds=new Set([...(entry.fresh||[]),...(entry.review||[])].map(String)),total=todayIds.size;
 const earlier=[...todayIds].filter(id=>!done.has(id)).length;
 const pastTotals=Object.entries(ledger||{}).filter(([k])=>k<today).map(([,v])=>new Set([...(v.fresh||[]),...(v.review||[])].map(String)).size).filter(Boolean);
 if(total>=5&&pastTotals.length>=3&&total>Math.max(...pastTotals))add('day-record',92,'Сегодня удалось закрепить '+count(total,'слово','слова','слов')+'. Столько за день ещё не было!','В библиотеке новый рекорд.');
 else if(earlier>0&&total>=goal&&goal>0)add('day-goal',79,'За сегодня удалось закрепить '+count(total,'слово','слова','слов')+'. Дневная цель выполнена!','Сегодня читальный зал работал не зря.');
 else if(earlier>0&&total>=4)add('day',62+Math.min(8,earlier),'Всего за сегодня закреплено '+count(total,'слово','слова','слов')+'.','Полка понемногу растёт!');
 if(d.grammarStats?.rules>0)add('grammar',55,'В грамматике получилось верно ответить по '+count(d.grammarStats.rules,'правилу','правилам','правилам')+'.','Предлоги потихоньку встают на свои места.');
 else if(d.grammarStats?.attempts>0)add('grammar',36,'В этой главе пройдено '+count(d.grammarStats.attempts,'задание','задания','заданий')+' по грамматике.','Практика тоже часть прогресса.');
 if(done.size)add('chapter',35,'В этой главе закреплено '+count(done.size,'слово','слова','слов')+'.','Ещё одна глава в твоей истории.');
 else if(d.deferred?.length)add('retry',30,'На повторение вернётся '+count(d.deferred.length,'слово','слова','слов')+'.','Некоторые слова ещё строят из себя загадку.');
 if(!out.length)return [];
 // Offer at most one candidate of each kind; the AI sees only these summaries.
 const kinds=new Set();
 return out.sort((a,b)=>b.score-a.score).filter(x=>{if(kinds.has(x.kind))return false;kinds.add(x.kind);return true}).slice(0,5).map((x,i)=>({...x,id:i+1}));
}
const libraryLessonNotes=new Map();
function libraryLessonNote(root,d){
 const node=root?.querySelector('[data-lesson-note]');if(!node)return;
 const uid=cloudUser?.id;if(!uid||!d?.createdAt||(!d.attempts&&!d.grammarStats?.attempts)||d.queue?.length)return;
 const key='wl-lesson-note-v2-'+uid+'-'+d.createdAt;
 const display=()=>{const value=libraryLessonNotes.get(key);if(value&&cloudUser?.id===uid&&daily?.createdAt===d.createdAt&&node.isConnected)node.textContent=value.text};
 if(libraryLessonNotes.has(key)){display();return}
 try{const saved=sessionStorage.getItem(key);if(saved){libraryLessonNotes.set(key,{text:saved});display();return}}catch{}
 const facts=libraryLessonFacts(d,state.words,state.history,lessonLedger(),localDay,DAILY_GOAL);
 if(!facts.length)return;
 const best=facts[0],entry={text:best.lead+' '+best.fact};
 libraryLessonNotes.set(key,entry);display();
 const saveNote=()=>{try{sessionStorage.setItem(key,entry.text)}catch{}};
 saveNote();
 // No retry on redraw, and no wait before lesson controls become available.
 if(!club||typeof libraryAI!=='function')return;
 libraryAI('lesson-verdict',{facts:facts.map(({id,kind,fact})=>({id,kind,fact}))}).then(result=>{
  if(cloudUser?.id!==uid)return;
  const selected=facts.find(x=>x.id===result?.id);
  if(!selected)return;
  const lead=typeof result.lead==='string'?result.lead.trim():'';
  // The model supplies only a brief Russian reaction, not the factual sentence.
  const safeLead=lead.length>=5&&lead.length<=85&&/^[А-Яа-яЁё ,.!?:«»…-]+$/.test(lead)&&!/[\r\n—–−]/.test(lead)&&!/(^|\s)-|-(\s|$)/.test(lead)?lead:selected.lead;
  entry.text=safeLead.replace(/[.!?…]+$/,'')+( /[!?…]$/.test(safeLead)?safeLead.slice(-1):'.')+' '+selected.fact;
  saveNote();
  const live=document.querySelector('[data-lesson-note]');
  if(live&&page==='daily'&&daily?.createdAt===d.createdAt)live.textContent=entry.text;
 }).catch(()=>{});
}
