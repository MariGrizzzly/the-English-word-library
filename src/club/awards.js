(function(){
const claimLabels=['На полку ее!','Забираем трофей!','Еще одна наша!','Несите на полку!','Заслужили, забираем!','Моя прелесть!','Ну-ка, на полочку!','Забираем заслуженное!'];
const awardCopy={'01':'Первые 10 слов клуба MariNastya позади. Теперь официально есть чем похвастаться','02':'100 слов клуба MariNastya уже в работе. А ведь это только начало!','03':'250 слов клуба MariNastya уже в работе. Вот это размах!','04':'25 слов освоено в клубе MariNastya. Есть чем похвастаться!','05':'500 слов клуба MariNastya уже в работе. Кажется, пора расширять полку!','06':'100 слов освоено в клубе MariNastya. Библиотекарь впечатлён'};
const awardHeadlines=['Мать родная, ещё одна награда!','Какие женщины! Какие результаты!','Ну что, маме уже рассказали?','Срочное сообщение: женщины снова преуспели','Скромно промолчим о том, какие вы великолепные','Британская корона пока не отреагировала','Зафиксируем этот исторический момент!'];
let previousHeadline='';
function awardHeadline(){const pool=awardHeadlines.filter(x=>x!==previousHeadline);return previousHeadline=pool[Math.floor(Math.random()*pool.length)]}
let previousClaim='';
function claimLabel(){const pool=claimLabels.filter(x=>x!==previousClaim);return previousClaim=pool[Math.floor(Math.random()*pool.length)]}

let receiptKey='',receipts=null,loadedAt=0,loading=false,awards=[],live=new Map(),initial=false;
const P=window.libraryAwardPopup;
function context(){return cloudUser?.id&&club?.id?cloudUser.id+'|'+club.id:''}
function receiptId(id){return JSON.stringify(['club',cloudUser?.id,club?.id,id])}
function reset(){const k=context();if(k!==receiptKey){P.discard('legacy');receiptKey=k;receipts=null;loadedAt=0;loading=false;awards=[];live.clear();initial=false}return k}
function seen(id){return receipts?.get(id)||P.seen(receiptId(id))}
function syncReceipt(id){
 const u=cloudUser?.id,c=club?.id,k=context(),key=receiptId(id);
 if(!u||!c||!P.seen(key))return;
 P.sync(key,async at=>{if(context()!==k)throw Error('Account changed');const res=await cloud.from('library_club_award_receipts').insert({club_id:c,user_id:u,award_id:id,seen_at:at});if(res.error&&res.error.code!=='23505')throw res.error;});
}
window.libraryAwardState=function(){reset();return {unseen:!!receipts&&awards.some(a=>a.earned&&!seen(a.id)),recent:!!receipts&&awards.some(a=>a.earned&&Date.now()-Date.parse(seen(a.id)||'')<259200000),isNew:id=>!!receipts&&!seen(id)}};
window.libraryAwardsUpdate=function(items){
 const k=reset();if(!k)return;if(initial){for(const a of items)if(a.earned&&awards.some(x=>x.id===a.id&&!x.earned))live.set(a.id,Date.now())}awards=items;initial=true;
 if(!loading&&Date.now()-loadedAt>15000){loading=true;cloud.from('library_club_award_receipts').select('award_id,seen_at').eq('club_id',club.id).eq('user_id',cloudUser.id).then(result=>{if(context()!==k)return;if(result.error)throw result.error;const first=receipts===null;loadedAt=Date.now();receipts=receipts||new Map();for(const x of result.data)if(x.seen_at)receipts.set(x.award_id,x.seen_at);for(const a of awards)if(a.earned&&!receipts.has(a.id)&&seen(a.id))syncReceipt(a.id);if(first&&['home','club'].includes(page))render();maybeShow()}).catch(e=>console.warn('Award receipts',e)).finally(()=>{if(context()===k)loading=false})}
 maybeShow();
};
function maybeShow(id){
 const k=context();if(!k||!receipts||!['home','club','stats','train'].includes(page)||session||!P.canOpen(!!id))return;
 const a=awards.find(a=>a.earned&&(id?a.id===id:!seen(a.id)&&live.has(a.id)&&Date.now()-live.get(a.id)<=120000));if(!a)return;
 P.open({kind:'legacy',html:'<div class="cj-award-paper"><button class="cj-award-close" aria-label="Закрыть" type="button">×</button><div class="cj-kicker">✦ ENGLISH CLUB · НОВАЯ НАГРАДА ✦</div><h2 tabindex="-1" autofocus>'+esc(awardHeadline())+'</h2><div class="cj-award-scene" aria-hidden="true"><div class="cj-award-shelf"><i></i><i></i><i></i><span class="cj-award-book"><small>EX LIBRIS · '+esc(a.id)+'</small><b>✦</b><strong>'+esc(a.title)+'</strong><small>ENGLISH CLUB</small></span><i></i></div></div><h3>'+esc(a.title)+'</h3><p>'+esc(awardCopy[a.id]||'Коллекция клуба MariNastya стала богаче')+'</p><button class="cj-award-claim">'+esc(claimLabel())+'</button><p class="cj-award-status" role="status"></p></div>',alreadySeen:!!seen(a.id),manual:!!id,valid:()=>context()===k,ack:()=>{P.remember(receiptId(a.id));syncReceipt(a.id)},onClose:()=>{if(['home','club','stats'].includes(page))render()}});
}
window.libraryAwardOpen=function(id){reset();maybeShow(id)};
})();