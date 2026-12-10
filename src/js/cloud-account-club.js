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
async function loadClub(){club=null;clubMembers=[];wordBaseline=new Map();const member=unwrap(await cloud.from('library_members').select('*').eq('user_id',cloudUser.id).maybeSingle());if(!member)return;club=unwrap(await cloud.from('library_clubs').select('*').eq('id',member.club_id).single());const rows=unwrap(await cloud.from('library_words').select('*').eq('club_id',club.id).order('word_id'));const old=new Map(state.words.map(w=>[w.id,w]));if(rows.length){const localOnly=state.words.filter(w=>!rows.some(r=>r.word_id===w.id));state.words=rows.map(r=>({...old.get(r.word_id),id:r.word_id,en:r.en,ru:r.ru,theme:r.theme,sources:r.sources,notes:r.notes,example:r.example,level:old.get(r.word_id)?.level||0,due:old.get(r.word_id)?.due||0,correct:old.get(r.word_id)?.correct||0,wrong:old.get(r.word_id)?.wrong||0}));if(localOnly.length&&club.owner_id===cloudUser.id)state.words.push(...localOnly);rows.forEach(r=>wordBaseline.set(r.word_id,JSON.stringify(wordRow(state.words.find(w=>w.id===r.word_id)))))}clubMembers=unwrap(await cloud.from('library_members').select('user_id,display_name,mastered,total').eq('club_id',club.id))}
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
const navBeforeCloud=renderNav;renderNav=function(){navBeforeCloud();$('nav').insertAdjacentHTML('beforeend','<button onclick="go(\'account\')" aria-label="Аккаунт">'+(cloudUser?'Аккаунт':'Войти')+'</button>')};
let clubMode=inviteParam?'join':'create';
function switchClubMode(mode){const name=$('clubName')?.value||'';clubMode=mode;render();if($('clubName'))$('clubName').value=name}
renderClub=function(m){
 let h='<section class="page account-page club-setup"><h1 class="page-title" style="font-size:32px;margin:0 0 18px">Клуб</h1>';
 if(!club){
 h+='<p>Учите общие слова и следите за прогрессом друг друга.</p><div class="club-tabs"><button class="'+(clubMode==='create'?'':'alt')+'" onclick="switchClubMode(\'create\')">Создать клуб</button><button class="'+(clubMode==='join'?'':'alt')+'" onclick="switchClubMode(\'join\')">По приглашению</button></div><form id="clubForm" onsubmit="event.preventDefault();enterClub(clubMode===&quot;join&quot;);"><label for="clubName">Твоё имя<input id="clubName" maxlength="60" autocomplete="given-name" placeholder="Например, Марина" required></label>';
 if(clubMode==='join')h+='<label for="clubCode">Ссылка-приглашение<input id="clubCode" value="'+esc(inviteParam?location.origin+location.pathname+'?invite='+inviteParam:'')+'" placeholder="Вставь ссылку" required></label>';
 h+='<button type="submit">'+(clubMode==='join'?'Присоединиться к клубу':'Создать мой клуб')+'</button></form>';
 }else{
 h+='<h2>Ваш прогресс</h2>'+clubMembers.map(x=>'<div class="club-line">'+esc(x.display_name)+(x.user_id===cloudUser.id?' (ты)':'')+'<b>'+x.mastered+' / '+state.words.length+'</b><small>слов освоено</small></div>').join('')+'<div class="club-invite"><h2>Пригласить сестру</h2><p>Отправь ей ссылку. После регистрации она сможет присоединиться к твоему клубу.</p><input id="inviteLink" aria-label="Ссылка-приглашение" readonly value="'+esc(inviteLink())+'"><div class="page-actions"><button onclick="copyInvite()">Копировать ссылку</button><button class="alt" onclick="refreshClub()">Обновить прогресс</button></div></div>';
 }
 h+='<p id="cloudStatus" role="status">'+esc(cloudStatus)+'</p></section><details class="page account-page account-settings"><summary>Настройки аккаунта</summary><div class="page-actions"><button class="alt" onclick="importGuest()">Перенести прежний прогресс из браузера</button><button class="ghost" onclick="logoutLibrary()">Выйти</button></div></details>';m.innerHTML=h;

};
const homeBeforeCloud=renderHome;renderHome=function(m){homeBeforeCloud(m);if(!cloudUser)return;const box=m.querySelector('.desk-club');if(box){const people=clubMembers.filter(x=>x.user_id!==cloudUser.id);box.querySelectorAll('.club-line')[1]?.remove();const b=box.querySelector('button');if(b)b.insertAdjacentHTML('beforebegin',people.map(x=>'<div class="club-line">'+esc(x.display_name)+'<b>'+x.mastered+' / '+state.words.length+'</b><small>слов освоено</small></div>').join('')||'<p>Пригласи сестру в клуб</p>')}};
const renderBeforeCloud=render;render=function(){renderBeforeCloud();document.querySelectorAll('.foot').forEach(e=>e.textContent=cloudUser?'The English Word Library by MariNastya · '+(cloudReady?'Облачный аккаунт':'Подключение'):'The English Word Library by MariNastya · гостевой режим')};
async function initCloud(){if(!cloud){statusCloud('Сервис аккаунтов недоступен');return}try{const result=unwrap(await cloud.auth.getSession());if(result.session)await loadAccount(result.session.user);else if(inviteParam)go('club')}catch(e){statusCloud('Ошибка подключения: '+e.message);go('club')}}


let checkingEntrance=true;
function entrance(){
 document.body.classList.add('library-locked');
 $('nav').replaceChildren();
 $('main').innerHTML='<section class="page account-page entrance-page"><h1>The English Word Library by MariNastya</h1>'+(checkingEntrance?'<p role="status">Проверяем вход…</p>':'<p>Войди или создай аккаунт, чтобы открыть библиотеку.</p><form id="entranceForm"><label for="authEmail">Email<input id="authEmail" type="email" autocomplete="email" required></label><label for="authPassword">Пароль<input id="authPassword" type="password" autocomplete="current-password" required></label><div class="page-actions"><button type="submit">Войти</button><button type="button" class="alt" onclick="authAction(true)">Регистрация</button></div></form>'+(inviteParam?'<p>После входа можно принять приглашение в общий клуб.</p>':'')+'<p id="cloudStatus" role="status">'+esc(cloudStatus)+'</p>')+'</section>';
 $('entranceForm')?.addEventListener('submit',e=>{e.preventDefault();authAction(false)});
}
const authenticatedRender=render;render=function(){if(checkingEntrance||!cloudUser||!cloudReady){entrance();return}document.body.classList.remove('library-locked');authenticatedRender()};
const authenticatedGo=go;go=function(p){if(!cloudUser||!cloudReady||checkingEntrance){entrance();return}authenticatedGo(p)};
const authenticatedLoad=loadAccount;loadAccount=async function(user){checkingEntrance=false;try{const verified=unwrap(await cloud.auth.getUser());if(!verified.user||verified.user.id!==user.id)throw Error('Не удалось подтвердить вход');await authenticatedLoad(verified.user)}catch(e){cloudReady=false;cloudUser=null;club=null;clubMembers=[];statusCloud(e.message);entrance();throw e}};
initCloud=async function(){
 checkingEntrance=true;entrance();
 try{if(!cloud)throw Error('Сервис аккаунтов недоступен');const result=unwrap(await cloud.auth.getSession());checkingEntrance=false;if(result.session){await loadAccount(result.session.user)}else entrance()}
 catch(e){checkingEntrance=false;cloudReady=false;cloudUser=null;statusCloud('Ошибка подключения: '+e.message);entrance()}
};
if(cloud)cloud.auth.onAuthStateChange((event,authSession)=>{if(event==='SIGNED_OUT'){cloudReady=false;cloudUser=null;club=null;clubMembers=[];session=null;daily=null;clearTimeout(cloudTimer);clearTimeout(advanceTimer);stopMarathon();checkingEntrance=false;entrance()}});


let clubLoading=false,clubLoadError='',clubRefreshAt=0;
const oldLoadClub=loadClub;
loadClub=async function(){const previous=club,previousMembers=clubMembers,previousBaseline=wordBaseline;try{await oldLoadClub();clubLoadError='';clubRefreshAt=Date.now()}catch(e){club=previous;clubMembers=previousMembers;wordBaseline=previousBaseline;clubLoadError=e.message;throw e}};
async function syncClubView(){
 if(!cloudUser||!cloudReady||clubLoading||accountBusy)return;
 clubLoading=true;clubLoadError='';
 if(page==='club')render();
 try{await flushCloud();await loadClub()}catch(e){clubLoadError=e.message}finally{clubLoading=false;if(page==='club'||page==='home')render()}
}
const goBeforeClub=go;go=function(p){goBeforeClub(p);if(p==='club'&&cloudReady)syncClubView()};
function renderAccount(m){
 const me=clubMembers.find(x=>x.user_id===cloudUser?.id);
 m.innerHTML='<section class="page account-page profile-page"><div class="eyebrow">Личный профиль</div><h1 class="page-title">'+esc(me?.display_name||'Мой аккаунт')+'</h1><p class="profile-email">'+esc(cloudUser?.email||'')+'</p><div class="profile-metrics"><div><strong>'+state.words.length+'</strong><span>Слов в словаре</span></div><div><strong>'+mastered().length+'</strong><span>Освоено</span></div></div><p>Облачное сохранение: <span id="cloudStatus">'+esc(cloudStatus)+'</span></p><div class="page-actions"><button onclick="go(\'stats\')">Мой прогресс</button><button class="alt" onclick="go(\'club\')">'+(club?'Мой клуб':'Подключить клуб')+'</button></div><details><summary>Перенос прежних данных</summary><p>Если ты занималась до регистрации, можешь перенести слова и историю из этого браузера.</p><button class="alt" onclick="importGuest()">Перенести данные</button></details><div class="account-exit"><button class="ghost" onclick="logoutLibrary()">Выйти из аккаунта</button></div></section>';
}
const setupClubView=renderClub;
renderClub=function(m){
 if(!club){
 if(clubLoading||clubLoadError){m.innerHTML='<section class="page account-page club-setup"><h1 class="page-title">Клуб</h1><p role="status">'+esc(clubLoading?'Загружаем твой клуб…':'Не удалось загрузить клуб: '+clubLoadError)+'</p>'+(clubLoading?'':'<button onclick="syncClubView()">Повторить</button>')+'</section>';return}
 setupClubView(m);m.querySelector('.account-settings')?.remove();return;
 }
 const people=clubMembers.map(x=>{const self=x.user_id===cloudUser.id,n=self?mastered().length:Number(x.mastered)||0,total=state.words.length;return '<article class="club-member-card"><div class="member-avatar">'+esc((x.display_name||'?').slice(0,1).toUpperCase())+'</div><h3>'+esc(x.display_name)+(self?' <small>(ты)</small>':'')+'</h3><div class="member-number">'+n+' <small>/ '+total+'</small></div><p>слов освоено</p><div class="progress"><i style="width:'+Math.min(100,total?100*n/total:0)+'%"></i></div></article>'}).join('');
 m.innerHTML='<section class="page club-dashboard"><div class="club-heading"><div><div class="eyebrow">Общая библиотека</div><h1 class="page-title">Клуб</h1></div><span class="club-count">'+clubMembers.length+' участник'+(clubMembers.length===1?'':'а')+'</span></div><h2>Ваш прогресс</h2><div class="club-members-grid">'+people+(clubMembers.length<2?'<article class="club-member-card pending-member"><div class="member-avatar">+</div><h3>Сестра</h3><p>Ещё не присоединилась</p><button class="alt" onclick="copyInvite()">Копировать приглашение</button></article>':'')+'</div><section class="club-shared"><div><h2>Общий словарь</h2><p>'+state.words.length+' слов · каждый учит в своём темпе</p></div><button onclick="go(\'words\')">Открыть словарь</button><button class="alt" onclick="startDaily()">Начать мой урок</button></section><details class="club-invite"><summary>Приглашение в клуб</summary><p>Отправь ссылку человеку, с которым хочешь учиться.</p><input id="inviteLink" readonly aria-label="Ссылка-приглашение" value="'+esc(inviteLink())+'"><button class="alt" onclick="copyInvite()">Копировать ссылку</button></details><div class="club-sync"><span id="cloudStatus" role="status">'+esc(clubLoadError|| (clubLoading?'Обновляем прогресс…':'Данные клуба загружены'))+'</span><button class="ghost" onclick="syncClubView()" '+(clubLoading?'disabled':'')+'>Обновить</button></div></section>';
};
const copyBeforeClub=copyInvite;copyInvite=async function(){try{await navigator.clipboard.writeText(inviteLink());statusCloud('Приглашение скопировано')}catch(e){const input=$('inviteLink');if(input){input.closest('details').open=true;input.select();statusCloud('Скопируй выделенную ссылку')}else statusCloud('Не удалось скопировать ссылку')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloudReady&&club&&(page==='club'||page==='home'))syncClubView()});
setInterval(()=>{if(!document.hidden&&cloudReady&&club&&page==='club')syncClubView()},30000);


