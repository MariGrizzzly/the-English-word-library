let clubLoading=false,clubLoadError='',clubRefreshAt=0;
const oldLoadClub=loadClub;
loadClub=async function(){const previous=club,previousMembers=clubMembers,previousBaseline=wordBaseline;try{await oldLoadClub();clubLoadError='';clubRefreshAt=Date.now()}catch(e){club=previous;clubMembers=previousMembers;wordBaseline=previousBaseline;clubLoadError=e.message;throw e}};
async function syncClubView(){
 if(!cloudUser||!cloudReady||clubLoading||accountBusy)return;
 clubLoading=true;clubLoadError='';
 const previousClub=club?.id;
 if(page==='club'&&!club)render();
 try{await flushCloud();await loadClub()}catch(e){clubLoadError=e.message}finally{clubLoading=false;if(page==='home'||(page==='club'&&(!club||previousClub!==club.id)))render()}
}
libraryFlow.around("club/setup:sync-club",(goBeforeClub)=>function(p){goBeforeClub(p);if(p==='club'&&cloudReady)syncClubView()});
function renderAccount(m){
 const me=clubMembers.find(x=>x.user_id===cloudUser?.id);
 m.innerHTML='<section class="page account-page profile-page"><div class="eyebrow">Личный профиль</div><h1 class="page-title">'+esc(me?.display_name||'Мой аккаунт')+'</h1><p class="profile-email">'+esc(cloudUser?.email||'')+'</p><div class="profile-metrics"><div><strong>'+state.words.length+'</strong><span>Слов в словаре</span></div><div><strong>'+mastered().length+'</strong><span>Освоено</span></div></div><p>Облачное сохранение: <span id="cloudStatus">'+esc(cloudStatus)+'</span></p><div class="page-actions"><button onclick="go(\'stats\')">Мой прогресс</button><button class="alt" onclick="go(\'club\')">'+(club?'Мой клуб':'Подключить клуб')+'</button></div><details><summary>Перенос прежних данных</summary><p>Если ты занималась до регистрации, можешь перенести слова и историю из этого браузера.</p><button class="alt" onclick="importGuest()">Перенести данные</button></details><div class="account-exit"><button class="ghost" onclick="logoutLibrary()">Выйти из аккаунта</button></div></section>';
}
function renderClubSetup(m){
 let h='<section class="page account-page club-setup"><h1 class="page-title" style="font-size:32px;margin:0 0 18px">Клуб</h1>';
 h+='<p>Учите общие слова и следите за прогрессом друг друга.</p><div class="club-tabs"><button class="'+(clubMode==='create'?'':'alt')+'" onclick="switchClubMode(\'create\')">Создать клуб</button><button class="'+(clubMode==='join'?'':'alt')+'" onclick="switchClubMode(\'join\')">По приглашению</button></div><form id="clubForm" onsubmit="event.preventDefault();enterClub(clubMode===&quot;join&quot;);"><label for="clubName">Твоё имя<input id="clubName" maxlength="60" autocomplete="given-name" placeholder="Например, Марина" required></label>';
 if(clubMode==='join')h+='<label for="clubCode">Ссылка-приглашение<input id="clubCode" value="'+esc(inviteParam?location.origin+location.pathname+'?invite='+inviteParam:'')+'" placeholder="Вставь ссылку" required></label>';
 h+='<button type="submit">'+(clubMode==='join'?'Присоединиться к клубу':'Создать мой клуб')+'</button></form>';

 h+='<p id="cloudStatus" role="status">'+esc(cloudStatus)+'</p></section>';m.innerHTML=h;

}

function renderClub(m){
 if(!club){
 if(clubLoading||clubLoadError){m.innerHTML='<section class="page account-page club-setup"><h1 class="page-title">Клуб</h1><p role="status">'+esc(clubLoading?'Загружаем твой клуб…':'Не удалось загрузить клуб: '+clubLoadError)+'</p>'+(clubLoading?'':'<button onclick="syncClubView()">Повторить</button>')+'</section>';return}
 renderClubSetup(m);return;
 }
 m.innerHTML='<section class="page cj-section"><h1 class="page-title">Клуб</h1><p role="status">Загружаем читательские формуляры…</p></section>';
}
const copyBeforeClub=copyInvite;copyInvite=async function(){try{await navigator.clipboard.writeText(inviteLink());statusCloud('Приглашение скопировано')}catch(e){const input=$('inviteLink');if(input){input.closest('details').open=true;input.select();statusCloud('Скопируй выделенную ссылку')}else statusCloud('Не удалось скопировать ссылку')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloudReady&&club&&page==='club')syncClubView()});
setInterval(()=>{if(!document.hidden&&cloudReady&&club&&page==='club')syncClubView()},30000);

