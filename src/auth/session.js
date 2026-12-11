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

