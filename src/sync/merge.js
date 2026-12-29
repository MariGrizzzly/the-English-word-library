/* Cross-device progress synchronization: merge activity, never push a clean stale view. */
let syncedSignature='',syncPending=false,personalRefreshBusy=false;
let personalRevision=null,hasFullRead=false;
const pendingKey=user=>'wl-pending-'+user;
function localFailure(){
 const id=cloudUser?.id;
 return unsavedKeys.has('wl-user-'+id)||unsavedKeys.has('wl-daily-'+id)||unsavedKeys.has(pendingKey(id));
}
function pendingStatus(){
 if(localFailure())return 'Не удалось сохранить на устройстве. Не закрывай вкладку до отправки в облако';
 return navigator.onLine?'Сохранение…':'Нет сети · сохранено на устройстве';
}
function markPending(){
 const key=pendingKey(cloudUser.id);
 if(!syncPending||unsavedKeys.has(key))writeProgress(key,personalRevision||'unknown');
 syncPending=true;
}
function confirmPending(user){
 try{localStorage.removeItem(pendingKey(user));unsavedKeys.delete(pendingKey(user))}catch{}
 syncPending=false;
}
const syncSignature=x=>JSON.stringify(x);
// Compare the wire representation directly. Only an asynchronous merge needs
// an isolated object: it can mutate its input while the learner keeps typing.
const currentSignature=()=>syncSignature({state,daily});
const syncSnapshot=()=>JSON.parse(currentSignature());
const grammarStageRank=d=>({pending:1,none:2,complete:3}[d?.grammarStage]||0);
const dailyCompletionStamp=s=>Number.isFinite(s?.lastDailyCompletedAt)&&s.lastDailyCompletedAt>0?s.lastDailyCompletedAt:0;
function mergeProgress(local,remote){
 if(!remote?.state)return local;if(!local?.state)return remote;
 const a=local.state,b=remote.state,history=new Map(),key=h=>[h.id,h.at,h.mode,h.ok].join('|');
 for(const h of [...(b.history||[]),...(a.history||[])])history.set(key(h),h);
 const all=[...history.values()].sort((x,y)=>x.at-y.at);
 const ledger={};
 for(const source of [b.lessonDays||{},a.lessonDays||{}])for(const [day,v] of Object.entries(source)){
 const d=ledger[day]||(ledger[day]={fresh:[],review:[]});
 for(const k of ['fresh','review'])d[k]=[...new Set([...d[k],...(v[k]||[])])];
 }
 function activity(st){const m=new Map();for(const h of st.history||[]){const d=m.get(h.id)||{at:0,correct:0,wrong:0};d.at=Math.max(d.at,h.at||0);if(h.rating!=='partial')d[h.ok?'correct':'wrong']++;m.set(h.id,d)}return m}
 const am=activity(a),bm=activity(b),um=activity({history:all}),aw=new Map(a.words.map(w=>[w.id,w]));
 const words=b.words.map(w=>{
 const v=aw.get(w.id);if(!v)return w;aw.delete(w.id);
 const x=am.get(w.id)||{},y=bm.get(w.id)||{},u=um.get(w.id)||{};
 const latest=(x.at||0)>(y.at||0)?v:(x.at||0)<(y.at||0)?w:(v.due||0)>(w.due||0)?v:w;
 const result={...v,...w};for(const k of ['level','due','confidence','lastMechanic','lastContext'])if(latest[k]!==undefined)result[k]=latest[k];
 for(const k of ['correct','wrong'])result[k]=Math.max(v[k]||0,w[k]||0,(u[k]||0)+Math.max(0,(v[k]||0)-(x[k]||0),(w[k]||0)-(y[k]||0)));
 return result;
 });words.push(...aw.values());
 const ad=local.daily,bd=remote.daily;
 const chosen=!ad?bd:!bd?ad:(ad.createdAt||0)>(bd.createdAt||0)?ad:(ad.createdAt||0)<(bd.createdAt||0)?bd:(ad.attempts||0)>(bd.attempts||0)?ad:(ad.attempts||0)<(bd.attempts||0)?bd:grammarStageRank(ad)>grammarStageRank(bd)?ad:bd;
 const packPicker={...(b.packPicker||{})};
 for(const [cid,v] of Object.entries(a.packPicker||{}))if(!packPicker[cid]||(v.updatedAt||0)>(packPicker[cid].updatedAt||0))packPicker[cid]=v;
 const lastDailyCompletedAt=Math.max(dailyCompletionStamp(a),dailyCompletionStamp(b));
 const protectedDay=libraryPersonalStreak.has(a)||libraryPersonalStreak.has(b);
 return {state:{...a,...b,words,history:all,lessonDays:ledger,packPicker,...(lastDailyCompletedAt?{lastDailyCompletedAt}:{}),...(protectedDay?{streakProtectedDay:libraryPersonalStreak.date}:{})},daily:chosen||null};
}
function writeLocalSync(){if(!cloudUser)return;writeProgress('wl-user-'+cloudUser.id,JSON.stringify(state));writeProgress('wl-daily-'+cloudUser.id,JSON.stringify(daily))}
function hasUnsyncedProgress(a,b){
 if(!b?.state)return true;
 if(dailyCompletionStamp(a.state)>dailyCompletionStamp(b.state))return true;
 if(libraryPersonalStreak.has(a.state)&&!libraryPersonalStreak.has(b.state))return true;
 if(a.daily?.createdAt&&a.daily.createdAt===b.daily?.createdAt&&grammarStageRank(a.daily)>grammarStageRank(b.daily))return true;
 const key=h=>[h.id,h.at,h.mode,h.ok].join('|'),remote=new Set((b.state.history||[]).map(key));
 if((a.state.history||[]).some(h=>!remote.has(key(h))))return true;
 for(const [day,v] of Object.entries(a.state.lessonDays||{}))for(const k of ['fresh','review'])if((v[k]||[]).some(id=>!b.state.lessonDays?.[day]?.[k]?.includes(id)))return true;
 return false;
}
// Reuse only the serialization from this synchronous save. No cached state
// across calls: state and daily can both be edited in place. Both fragments
// are JSON.stringify output, never raw user text.
function matchesSavedProgress(stateJSON){
 if(typeof stateJSON!=='string'||daily===undefined)return currentSignature()===syncedSignature;
 return '{"state":'+stateJSON+',"daily":'+JSON.stringify(daily)+'}'===syncedSignature;
}
scheduleCloudSave=function(saved){
 if(!cloudUser||!cloudReady)return;
 // A pending upload already needs the newest state. Still restart the timer.
 if(!syncPending&&matchesSavedProgress(saved?.stateJSON))return;
 markPending();statusCloud(pendingStatus());clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>flushCloud().catch(()=>{}),350);
};
flushCloud=function(){
 clearTimeout(cloudTimer);if(!cloudUser||!cloudReady)return cloudBusy;
 const user=cloudUser.id;
 cloudBusy=cloudBusy.catch(()=>{}).then(async()=>{
 if(cloudUser?.id!==user||!cloudReady)return;
 const signature=currentSignature(),cid=club?.id;
 if(!syncPending&&signature===syncedSignature)return;
 const local=JSON.parse(signature);
 try{
 const rows=cid?local.state.words.map(wordRow):[],changed=rows.filter(w=>wordBaseline.get(w.word_id)!==JSON.stringify(w));
 if(changed.length){unwrap(await cloud.from('library_words').upsert(changed));changed.forEach(w=>wordBaseline.set(w.word_id,JSON.stringify(w)))}
 if(cloudUser?.id!==user)return;
 let merged=null,committed=false,revision=null;
 for(let attempt=0;attempt<3;attempt++){
 const remote=unwrap(await cloud.from('library_state').select('data,updated_at').eq('user_id',user).maybeSingle());
 if(cloudUser?.id!==user)return;
 merged=await readJournal(user,mergeProgress(local,remote?.data));
 if(cloudUser?.id!==user)return;
 // On an unchanged server, a hint on the same step is newer than its saved copy.
 if(syncPending&&personalRevision&&personalRevision===remote?.updated_at&&local.daily&&local.daily.createdAt===remote.data?.daily?.createdAt&&local.daily.attempts===remote.data?.daily?.attempts&&grammarStageRank(local.daily)>=grammarStageRank(remote.data.daily))merged.daily=local.daily;
 // Preserve explicit local catalog edits; progress fields remain merged.
 const lm=new Map(local.state.words.map(w=>[w.id,w]));
 for(const w of merged.state.words){const v=lm.get(w.id);if(v&&(!cid||changed.some(c=>c.word_id===w.id)))for(const k of ['en','ru','theme','sources','notes','example'])w[k]=v[k]}
 const stamp=new Date().toISOString();
 if(remote){const query=cloud.from('library_state').update({data:merged,updated_at:stamp}).eq('user_id',user);const result=unwrap(await (remote.updated_at?query.eq('updated_at',remote.updated_at):query.is('updated_at',null)).select('user_id,updated_at'));if(result?.length){revision=result[0].updated_at||null;committed=true;break}}
 else{const result=await cloud.from('library_state').insert({user_id:user,data:merged,updated_at:stamp});if(!result.error){committed=true;break}if(result.error.code!=='23505')throw result.error}
 }
 if(!committed)throw Error('Данные изменились на другом устройстве; повторим синхронизацию');
 if(cloudUser?.id!==user)return;
 // Commit the answer, word and lesson together before copying to the redundant journal.
 // A failed copy leaves the save pending. Replay uses the existing unique keys.
 personalRevision=revision;hasFullRead=false;
 await sendJournal(merged,user);
 if(cloudUser?.id!==user)return;
 if(currentSignature()===signature){
 // Do not change the active question beneath the learner.
 if(page!=='daily'&&!session){state=merged.state;daily=merged.daily;writeLocalSync();syncedSignature=currentSignature()}
 else syncedSignature=signature;
 confirmPending(user);
 }else{writeProgress(pendingKey(user),personalRevision||'unknown');syncPending=true;scheduleCloudSave()}
 if(cid)unwrap(await cloud.from('library_members').update({mastered:merged.state.words.filter(w=>w.level>=4).length,total:merged.state.words.length,updated_at:new Date().toISOString()}).eq('user_id',user));
 if(cloudUser?.id===user)statusCloud(syncPending?pendingStatus():'Сохранено в облаке');
 }catch(e){if(cloudUser?.id===user){markPending();statusCloud(localFailure()?pendingStatus():'Не удалось синхронизировать: '+e.message);clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>flushCloud().catch(()=>{}),5000)}throw e}
 });
 return cloudBusy;
};
// Only timer ticks can use the shortcut. Focus, reconnect and realtime always reconcile.
async function pollPersonalProgress(){
 if(!cloudUser||!cloudReady||personalRefreshBusy||page==='daily'||session)return;
 if(!hasFullRead)return refreshPersonalProgress();
 const user=cloudUser.id,revision=personalRevision;
 try{
  const row=unwrap(await cloud.from('library_state').select('updated_at').eq('user_id',user).maybeSingle());
  if(user!==cloudUser?.id||syncPending||revision!==personalRevision)return;
  if((row?.updated_at||null)!==revision)return refreshPersonalProgress();
 }catch{if(user===cloudUser?.id&&!syncPending)return refreshPersonalProgress()}
}
async function refreshPersonalProgress(){
 if(!cloudUser||!cloudReady||personalRefreshBusy||page==='daily'||session)return;
 personalRefreshBusy=true;const user=cloudUser.id;
 try{
 await flushCloud();if(cloudUser?.id!==user||page==='daily'||session)return;
 const before=currentSignature();
 const remote=unwrap(await cloud.from('library_state').select('data,updated_at').eq('user_id',user).maybeSingle());
 if(cloudUser?.id!==user||page==='daily'||session||syncPending||currentSignature()!==before)return;
 if(!remote){personalRevision=null;hasFullRead=true;return}
 if(remote?.data?.state){const merged=await readJournal(user,mergeProgress(JSON.parse(before),remote.data));
 if(cloudUser?.id!==user||page==='daily'||session||syncPending||currentSignature()!==before)return;
 personalRevision=remote.updated_at||null;hasFullRead=true;
 const changed=syncSignature(merged)!==before;
 state=merged.state;daily=merged.daily;writeLocalSync();syncedSignature=currentSignature();
 if(changed&&['home','stats','club','account'].includes(page))render();
 statusCloud('Синхронизировано с облаком')}
 }catch(e){statusCloud('Не удалось обновить прогресс: '+e.message)}finally{personalRefreshBusy=false}
}
const accountLoadWithRecovery=loadAccount;
loadAccount=async function(user){
 clearTimeout(cloudTimer);syncPending=false;syncedSignature='';personalRevision=null;hasFullRead=false;
 let pending=null;try{pending=localStorage.getItem(pendingKey(user.id))}catch{}
 let cached=null;try{const raw=localStorage.getItem('wl-user-'+user.id);if(raw)cached={state:JSON.parse(raw),daily:JSON.parse(localStorage.getItem('wl-daily-'+user.id)||'null')}}catch(e){}
 const original=await accountLoadWithRecovery(user);
 clearTimeout(cloudTimer);if(cloudUser?.id!==user.id||!cloudReady)return;
 const remote=syncSnapshot();syncedSignature=syncSignature(remote);syncPending=false;
 if(cached&&(pending||hasUnsyncedProgress(cached,remote))){
 try{localStorage.setItem('wl-recovery-'+user.id,JSON.stringify(cached))}catch(e){}
 const merged=mergeProgress(cached,remote);
 if(pending&&pending===personalRevision){
  const a=cached.daily,b=remote.daily;
  if(a&&b&&a.createdAt===b.createdAt&&a.attempts===b.attempts&&grammarStageRank(a)>=grammarStageRank(b))merged.daily=a;
  // Do not roll back an edit another club member made to the same field.
  const baseline=new Map((original?.state?.words||[]).map(w=>[w.id,w]));
  const edits=new Map(cached.state.words.map(w=>[w.id,w]));
  for(const w of merged.state.words){
   const v=edits.get(w.id),old=baseline.get(w.id);
   if(v&&old)for(const k of ['en','ru','theme','sources','notes','example']){
    if(JSON.stringify(w[k])===JSON.stringify(old[k]))w[k]=v[k];
   }
  }
 }
 state=merged.state;daily=merged.daily;writeLocalSync();markPending();await flushCloud().catch(()=>{});render();
 }else{writeLocalSync()}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(syncPending)flushCloud().catch(()=>{})}else refreshPersonalProgress()});
window.addEventListener('focus',refreshPersonalProgress);
window.addEventListener('online',()=>{if(syncPending)flushCloud().then(refreshPersonalProgress).catch(()=>{});else refreshPersonalProgress()});
setInterval(()=>{if(!document.hidden){if(syncPending)flushCloud().catch(()=>{});else pollPersonalProgress()}},15000);
