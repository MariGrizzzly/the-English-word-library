/* Independent checkpoint sync; never writes library_state or daily. */
(function(){
const keys={grammar:'wl-grammar-round-v1-',practice:'wl-practice-round-v1-',listening:'wl-listening-'};
let uid='',slots={},busy=Promise.resolve(),ready=false;
const raw=(k)=>localStorage.getItem(keys[k]+uid);
const meta=(k)=>'wl-checkpoint-meta-'+uid+'-'+k;
function apply(k,row){slots[k]={rev:row?.revision||0,raw:row?.payload==null?null:JSON.stringify(row.payload)};const s=slots[k];if(s.raw===null)localStorage.removeItem(keys[k]+uid);else localStorage.setItem(keys[k]+uid,s.raw);localStorage.setItem(meta(k),JSON.stringify(s))}
async function pull(user){if(!user)return; if(uid!==user){uid=user;slots={};ready=false}const result=await cloud.from('training_checkpoints').select('kind,revision,payload').eq('user_id',user);if(result.error)throw result.error;if(uid!==user)return;for(const k of Object.keys(keys)){const row=result.data.find(x=>x.kind===k);let old;try{old=JSON.parse(localStorage.getItem(meta(k))||'null')}catch{}const local=raw(k);if(old&&row&&old.rev===row.revision&&local!==old.raw){slots[k]=old;continue}if(row)apply(k,row);else{slots[k]={rev:0,raw:null}}}ready=true}
async function push(user){if(!ready||uid!==user)return;for(const k of Object.keys(keys)){const s=slots[k],value=raw(k);if(!s||value===s.raw)continue;const payload=value===null?null:JSON.parse(value);let q;if(s.rev)q=await cloud.from('training_checkpoints').update({revision:s.rev+1,payload,updated_at:new Date().toISOString()}).eq('user_id',user).eq('kind',k).eq('revision',s.rev).select('revision');else q=await cloud.from('training_checkpoints').insert({user_id:user,kind:k,payload}).select('revision');if(uid!==user)return;if(q.error&&q.error.code!=='23505')throw q.error;if(!q.error&&q.data?.length){slots[k]={rev:q.data[0].revision,raw:value};localStorage.setItem(meta(k),JSON.stringify(slots[k]));continue}const remote=await cloud.from('training_checkpoints').select('revision,payload').eq('user_id',user).eq('kind',k).single();if(remote.error)throw remote.error;localStorage.setItem('wl-checkpoint-conflict-'+user+'-'+k, value||'null');apply(k,remote.data);statusCloud('Тренировка обновлена на другом устройстве');}}
function enqueue(fn){busy=busy.catch(()=>{}).then(fn);return busy}
window.libraryCheckpointSave=function(){const user=cloudUser?.id;if(!user||!cloudReady)return Promise.resolve();return enqueue(async()=>{if(uid!==user||!ready)await pull(user);await push(user)}).catch(e=>{console.warn('Training checkpoint',e);statusCloud('Тренировка сохранена на устройстве')})};
window.libraryCheckpointRefresh=function(){const user=cloudUser?.id;if(!user||!cloudReady)return Promise.resolve();return enqueue(async()=>{if(uid===user&&ready)await push(user);await pull(user);await push(user)}).catch(e=>console.warn('Training checkpoint refresh',e))};
const previousLoad=loadAccount;loadAccount=async function(user){await previousLoad(user);if(cloudReady&&cloudUser?.id===user.id){await libraryCheckpointRefresh();if(['home','train','stats'].includes(page)&&!session)render()}};
const previousRemember=rememberRoute;rememberRoute=function(){previousRemember();if(page==='train'&&session)libraryCheckpointSave()};
const resumeAudio=window.libraryResumeListening;window.libraryResumeListening=function(){return resumeAudio()};

window.addEventListener('online',libraryCheckpointRefresh);
window.addEventListener('focus',()=>{if(!['daily','grammar','listening'].includes(page)&&!session)libraryCheckpointRefresh().then(()=>{if(page==='train'&&!session)render()})});
document.addEventListener('visibilitychange',()=>{if(document.hidden)libraryCheckpointSave()});
})();