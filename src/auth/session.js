let checkingEntrance=true;
libraryFlow.around("auth/session:require-account-render",(authenticatedRender)=>function(){if(checkingEntrance||!cloudUser||!cloudReady){entrance();return}window.libraryWinter?.loading(false);document.body.classList.remove('library-locked');authenticatedRender()});
libraryFlow.around("auth/session:require-account-go",(authenticatedGo)=>function(p){if(!cloudUser||!cloudReady||checkingEntrance){entrance();return}authenticatedGo(p)});
const authenticatedLoad=loadAccount;loadAccount=async function(user){checkingEntrance=false;try{const verified=unwrap(await cloud.auth.getUser());if(!verified.user||verified.user.id!==user.id)throw Error('Не удалось подтвердить вход');return await authenticatedLoad(verified.user)}catch(e){cloudReady=false;cloudUser=null;club=null;clubMembers=[];statusCloud(e.message);entrance();throw e}};

