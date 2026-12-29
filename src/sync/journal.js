/* Durable incremental progress journal; snapshots remain for catalog/session compatibility. */
const journalKey=h=>[h.id,h.at,h.mode,h.ok].join('|');
let journalUser='',knownAnswers=new Set(),knownDays=new Set(),journalChannel=null,journalBusy=false;
const dayKey=(day,kind,id)=>[day,kind,id].join('|');
function journalRows(snapshot,user){
 const answers=(snapshot.state.history||[]).filter(h=>!knownAnswers.has(journalKey(h))).map(h=>({user_id:user,event_key:journalKey(h),payload:h}));
 const days=[];for(const [day,v] of Object.entries(snapshot.state.lessonDays||{}))for(const kind of ['fresh','review'])for(const id of v[kind]||[])if(!knownDays.has(dayKey(day,kind,id)))days.push({user_id:user,day,kind,word_id:id});
 return {answers,days};
}
async function sendJournal(snapshot,user){
 if(journalUser!==user){journalUser=user;knownAnswers.clear();knownDays.clear()}
 const {answers,days}=journalRows(snapshot,user);
 for(let i=0;i<answers.length;i+=200){const batch=answers.slice(i,i+200);unwrap(await cloud.from('library_answer_events').upsert(batch,{onConflict:'user_id,event_key',ignoreDuplicates:true}));if(cloudUser?.id!==user)return;batch.forEach(r=>knownAnswers.add(r.event_key))}
 for(let i=0;i<days.length;i+=200){const batch=days.slice(i,i+200);unwrap(await cloud.from('library_day_events').upsert(batch,{onConflict:'user_id,day,kind,word_id',ignoreDuplicates:true}));if(cloudUser?.id!==user)return;batch.forEach(r=>knownDays.add(dayKey(r.day,r.kind,r.word_id)))}
}
async function readJournal(user,snapshot){
 const missingDemotions=new Map();
 const history=new Map((snapshot.state.history||[]).map(h=>[journalKey(h),h]));
 const ledger=JSON.parse(JSON.stringify(snapshot.state.lessonDays||{}));
 for(let offset=0;;offset+=500){
 const rows=unwrap(await cloud.from('library_answer_events').select('event_key,payload').eq('user_id',user).order('event_key').range(offset,offset+499));
 for(const r of rows){
  const h=r.payload;
  if(!history.has(r.event_key)&&h?.demoted===true&&h.lapse===true&&h.ok===false&&Number.isFinite(h.at))missingDemotions.set(h.id,h);
  history.set(r.event_key,h);knownAnswers.add(r.event_key);
 }
 if(rows.length<500)break;
 }
 for(let offset=0;;offset+=500){
 const rows=unwrap(await cloud.from('library_day_events').select('day,kind,word_id').eq('user_id',user).order('day').order('kind').order('word_id').range(offset,offset+499));
 for(const r of rows){const d=ledger[r.day]||(ledger[r.day]={fresh:[],review:[]});d[r.kind]=[...new Set([...(d[r.kind]||[]),r.word_id])];knownDays.add(dayKey(r.day,r.kind,r.word_id))}
 if(rows.length<500)break;
 }
 const next={state:{...snapshot.state,history:[...history.values()].sort((a,b)=>a.at-b.at),lessonDays:ledger},daily:snapshot.daily};
 // Legacy interrupted saves: replay only a missing, latest confirmed mastery loss.
 // A later answer may already have restored mastery. Never replay older errors over it.
 if(missingDemotions.size){
  for(const h of next.state.history){
   const loss=missingDemotions.get(h.id);
   if(loss&&h!==loss&&h.at>=loss.at)missingDemotions.delete(h.id);
  }
  next.state.words=next.state.words.map(w=>{
   const loss=missingDemotions.get(w.id);
   if(!loss||Number(w.level)<4)return w;
   const restored={...w};
   mastery.lapse(restored,{...loss});
   return restored;
  });
 }
 return next;
}
const oldFlushJournal=flushCloud;
flushCloud=function(){
 if(!cloudUser||!cloudReady)return oldFlushJournal();
 const user=cloudUser.id;
 // Local state is retained before starting network work, including a failed upload.
 if(syncPending||localFailure())writeLocalSync();
 return oldFlushJournal();
};
const journalLoad=loadAccount;
loadAccount=async function(user){
 if(journalChannel){await cloud.removeChannel(journalChannel);journalChannel=null}
 journalUser=user.id;knownAnswers.clear();knownDays.clear();
 await journalLoad(user);
 if(cloudUser?.id!==user.id||!cloudReady)return;
 try{
 const before=syncSnapshot(),hydrated=await readJournal(user.id,before);
 if(cloudUser?.id!==user.id)return;
 if(hasUnsyncedProgress(hydrated,before)){state=mergeProgress(syncSnapshot(),hydrated).state;writeLocalSync();syncPending=true;await flushCloud();render()}
 }catch(e){statusCloud('Ошибка загрузки журнала: '+e.message)}
 journalChannel=cloud.channel('personal-progress-'+user.id).on('postgres_changes',{event:'*',schema:'public',table:'library_state',filter:'user_id=eq.'+user.id},()=>{if(cloudUser?.id===user.id&&!document.hidden)refreshPersonalProgress()}).subscribe();
};
const journalLogout=logoutLibrary;
logoutLibrary=async function(){await journalLogout();if(!cloudUser&&journalChannel){await cloud.removeChannel(journalChannel);journalChannel=null;knownAnswers.clear();knownDays.clear()}};
const statusBeforeIndicator=statusCloud;
function paintSyncWarning(el,message){
 if(!el)return;
 el.hidden=!/^(Нет сети|Не удалось|Ошибка|Тренировка сохранена на устройстве)/.test(message);
 el.textContent=el.hidden?'':message;
}
statusCloud=function(t){statusBeforeIndicator(t);paintSyncWarning($('syncIndicator'),t)};
libraryFlow.around("sync/journal:sync-indicator",(renderBeforeIndicator)=>function(){
 renderBeforeIndicator();
 if(!cloudReady||!cloudUser)return;
 const head=document.querySelector('header');if(!head)return;
 let el=$('syncIndicator');
 if(!el){el=document.createElement('small');el.id='syncIndicator';el.setAttribute('role','status');head.appendChild(el)}
 paintSyncWarning(el,cloudStatus);
});

libraryFlow.around("sync/journal:persist-lesson-on-exit",(goBeforeLessonSave)=>function(p){if(page==='daily'&&p!=='daily'&&cloudReady){persistDaily();flushCloud().catch(()=>{});}goBeforeLessonSave(p)});
