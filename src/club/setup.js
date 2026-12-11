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
 m.innerHTML='<section class="page cj-section"><h1 class="page-title">Клуб</h1><p role="status">Загружаем читательские формуляры…</p></section>';
};
const copyBeforeClub=copyInvite;copyInvite=async function(){try{await navigator.clipboard.writeText(inviteLink());statusCloud('Приглашение скопировано')}catch(e){const input=$('inviteLink');if(input){input.closest('details').open=true;input.select();statusCloud('Скопируй выделенную ссылку')}else statusCloud('Не удалось скопировать ссылку')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloudReady&&club&&page==='club')syncClubView()});
setInterval(()=>{if(!document.hidden&&cloudReady&&club&&page==='club')syncClubView()},30000);

