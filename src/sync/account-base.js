const guestState=JSON.parse(JSON.stringify(state)),guestDaily=daily?JSON.parse(JSON.stringify(daily)):null;
const seedState=()=>({words:seed.map(([en,ru,theme,source,note],i)=>({id:i+1,en,ru,theme,notes:note,sources:[source],example:examples[en]||'',level:0,due:0,correct:0,wrong:0})),history:[]});
const cloud=window.supabase?.createClient('https://awlgsvjjmdqbrqldxajd.supabase.co','sb_publishable_ebEsDFA-pNUwv9H8eKJjXg_KdDNhJnM');
let cloudUser=null,club=null,clubMembers=[],cloudReady=false,cloudTimer=null,cloudBusy=Promise.resolve(),wordBaseline=new Map(),cloudStatus='',accountBusy=false;
const inviteParam=new URLSearchParams(location.search).get('invite')||'';
function makeWordId(){const a=crypto.getRandomValues(new Uint32Array(2));return (a[0]&0xfffff)*4294967296+a[1]+16}
function wordRow(w){return {club_id:club.id,word_id:w.id,en:w.en,ru:w.ru,theme:w.theme||'Новые поступления',sources:w.sources||[],notes:w.notes||'',example:w.example||''}}
function unwrap(r){if(r.error)throw r.error;return r.data}
function statusCloud(t){cloudStatus=t;const e=$('cloudStatus');if(e)e.textContent=t}
function scheduleCloudSave(){if(!cloudUser||!cloudReady)return;clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>flushCloud(),350)}
function flushCloud(){clearTimeout(cloudTimer);if(!cloudUser||!cloudReady)return cloudBusy;const user=cloudUser.id,snapshot=JSON.parse(JSON.stringify({state,daily})),cid=club?.id;const rows=cid?snapshot.state.words.map(wordRow):[];cloudBusy=cloudBusy.catch(()=>{}).then(async()=>{if(cloudUser?.id!==user)return;try{const changed=rows.filter(w=>wordBaseline.get(w.word_id)!==JSON.stringify(w));if(changed.length){unwrap(await cloud.from('library_words').upsert(changed));changed.forEach(w=>wordBaseline.set(w.word_id,JSON.stringify(w)))}unwrap(await cloud.from('library_state').upsert({user_id:user,data:snapshot,updated_at:new Date().toISOString()}));if(cid)unwrap(await cloud.from('library_members').update({mastered:snapshot.state.words.filter(w=>w.level>=4).length,total:snapshot.state.words.length,updated_at:new Date().toISOString()}).eq('user_id',user));statusCloud('Сохранено в облаке')}catch(e){statusCloud('Не удалось синхронизировать: '+e.message);console.error(e);throw e}});return cloudBusy}
async function loadClub(){
 const uid=cloudUser.id;
 const member=unwrap(await cloud.from('library_members').select('*').eq('user_id',uid).maybeSingle());
 if(uid!==cloudUser?.id)return;
 if(!member){club=null;clubMembers=[];wordBaseline=new Map();return}
 // Keep the current club visible until the complete replacement is ready.
 const nextClub=unwrap(await cloud.from('library_clubs').select('*').eq('id',member.club_id).single());
 const rows=unwrap(await cloud.from('library_words').select('*').eq('club_id',nextClub.id).order('word_id'));
 const members=unwrap(await cloud.from('library_members').select('user_id,display_name,mastered,total').eq('club_id',nextClub.id));
 if(uid!==cloudUser?.id)return;
 club=nextClub;clubMembers=members;wordBaseline=new Map();
 if(!rows.length)return;
 const old=new Map(state.words.map(w=>[w.id,w]));
 const words=rows.map(r=>{
  const w=old.get(r.word_id);
  old.delete(r.word_id);
  const next={...w,id:r.word_id,en:r.en,ru:r.ru,theme:r.theme,sources:r.sources,notes:r.notes,example:r.example,level:w?.level||0,due:w?.due||0,correct:w?.correct||0,wrong:w?.wrong||0};
  wordBaseline.set(r.word_id,JSON.stringify(wordRow(next)));
  return next;
 });
 state.words=club.owner_id===uid?words.concat([...old.values()]):words;
}
async function loadAccount(user){cloudReady=false;cloudUser=user;session=null;page='home';state=seedState();daily=null;const cached=localStorage.getItem('wl-user-'+user.id);if(cached){try{state=JSON.parse(cached);daily=JSON.parse(localStorage.getItem('wl-daily-'+user.id)||'null')}catch{}}const remote=unwrap(await cloud.from('library_state').select('data').eq('user_id',user.id).maybeSingle());if(remote?.data?.state){state=remote.data.state;daily=remote.data.daily||null}await loadClub();cloudReady=true;statusCloud('Подключено');render();scheduleCloudSave();if(inviteParam&&!club)go('club')}
async function authAction(signup){if(!cloud||accountBusy)return;const email=$('authEmail')?.value.trim(),password=$('authPassword')?.value;if(!email||!password){statusCloud('Введи email и пароль');return}if(signup&&password.length<8){statusCloud('Пароль должен содержать минимум 8 символов');return}accountBusy=true;try{const result=signup?await cloud.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname+(inviteParam?'?invite='+encodeURIComponent(inviteParam):'')}}):await cloud.auth.signInWithPassword({email,password});const data=unwrap(result);if(data.session)await loadAccount(data.user);else statusCloud('Подтверди email по ссылке из письма, затем войди.')}catch(e){statusCloud(e.message)}finally{accountBusy=false}}
async function enterClub(join){
 if(!cloudUser){statusCloud('Войди в аккаунт');return}if(accountBusy){statusCloud('Предыдущий запрос ещё выполняется');return}
 const name=$('clubName')?.value.trim();
 let code=$('clubCode')?.value.trim()||'';
 try{if(code.startsWith('http'))code=new URL(code).searchParams.get('invite')||''}catch{}
 if(!name){statusCloud('Напиши своё имя в поле выше.');$('clubName')?.focus();return}
 if(join&&!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(code)){statusCloud('Вставь ссылку-приглашение, которую тебе прислал участник клуба.');$('clubCode')?.focus();return}
 accountBusy=true;document.querySelectorAll('.club-setup button').forEach(b=>b.disabled=true);statusCloud(join?'Присоединяемся…':'Создаём клуб…');
 try{unwrap(await cloud.rpc('enter_library_club',{p_name:name,p_code:join?code:null}));await loadClub();render();await flushCloud();statusCloud(join?'Ты в клубе!':'Клуб создан. Отправь приглашение сестре.')}catch(e){statusCloud('Не удалось '+(join?'присоединиться':'создать клуб')+': '+e.message)}finally{accountBusy=false;document.querySelectorAll('.club-setup button').forEach(b=>b.disabled=false)}
}
async function refreshClub(){if(!cloudUser||!club)return;try{await flushCloud();await loadClub();render();scheduleCloudSave()}catch(e){statusCloud(e.message)}}
async function logoutLibrary(){try{await flushCloud();unwrap(await cloud.auth.signOut());cloudReady=false;cloudUser=null;club=null;clubMembers=[];state=JSON.parse(localStorage.getItem('word-library-v2')||JSON.stringify(guestState));daily=JSON.parse(localStorage.getItem('word-library-guided-v1')||'null');go('home')}catch(e){statusCloud(e.message)}}
async function importGuest(){if(!cloudUser||!cloudReady||!confirm('Перенести слова и прогресс из этого браузера в текущий аккаунт?'))return;const byKey=new Map(state.words.map(w=>[answerKey(w.en),w]));const idMap=new Map();for(const old of guestState.words){const w=byKey.get(answerKey(old.en));if(w){idMap.set(old.id,w.id);if((old.correct||0)+(old.wrong||0)>(w.correct||0)+(w.wrong||0)){for(const k of ['level','due','correct','wrong','confidence'])if(old[k]!==undefined)w[k]=old[k]}w.sources=[...new Set([...w.sources,...old.sources])]}else{const copy={...old,id:makeWordId()};idMap.set(old.id,copy.id);state.words.push(copy);byKey.set(answerKey(copy.en),copy)}}const existing=new Set(state.history.map(h=>h.id+':'+h.at+':'+h.mode));for(const h of guestState.history){const copy={...h,id:idMap.get(h.id)||h.id};const k=copy.id+':'+copy.at+':'+copy.mode;if(!existing.has(k)){state.history.push(copy);existing.add(k)}}save();try{await flushCloud();render();statusCloud('Локальные данные перенесены')}catch(e){statusCloud(e.message)}}
function inviteLink(){return location.origin+location.pathname+'?invite='+club.invite_code}
async function copyInvite(){try{await navigator.clipboard.writeText(inviteLink());statusCloud('Ссылка скопирована')}catch{$('inviteLink').select();statusCloud('Скопируй выделенную ссылку')}}
libraryFlow.around("sync/account-base:account-navigation",(navBeforeCloud)=>function(){navBeforeCloud();$('nav').insertAdjacentHTML('beforeend','<button onclick="go(\'account\')" aria-label="Аккаунт">'+(cloudUser?'Аккаунт':'Войти')+'</button>')});
let clubMode=inviteParam?'join':'create';
function switchClubMode(mode){const name=$('clubName')?.value||'';clubMode=mode;render();if($('clubName'))$('clubName').value=name}
libraryFlow.around("sync/account-base:account-home",(homeBeforeCloud)=>function(m){homeBeforeCloud(m);if(!cloudUser)return;const box=m.querySelector('.desk-club');if(box){const people=clubMembers.filter(x=>x.user_id!==cloudUser.id);box.querySelectorAll('.club-line')[1]?.remove();const b=box.querySelector('button');if(b)b.insertAdjacentHTML('beforebegin',people.map(x=>'<div class="club-line">'+esc(x.display_name)+'<b>'+x.mastered+' / '+state.words.length+'</b><small>слов освоено</small></div>').join('')||'<p>Пригласи сестру в клуб</p>')}});
libraryFlow.around("sync/account-base:account-footer",(renderBeforeCloud)=>function(){renderBeforeCloud();document.querySelectorAll('.foot').forEach(e=>e.textContent=cloudUser?'The English Word Library by MariNastya · '+(cloudReady?'Облачный аккаунт':'Подключение'):'The English Word Library by MariNastya · гостевой режим')});
