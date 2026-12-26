/* Ready-made vocabulary collections and end-of-lesson encouragement. */
const readyPacks=[["Travel","Путешествия","Аэропорт, дорога и отель","✈",[["boarding pass","посадочный талон","Show your ___ at the gate."],["carry-on","ручная кладь","My ___ fits under the seat."],["departure","отправление; вылет","Our ___ is at noon."],["arrival","прибытие","Please call me on ___."],["layover","пересадка; остановка между рейсами","We have a two-hour ___ in Rome."],["destination","место назначения","Paris is our final ___."],["accommodation","жильё; размещение","We need to book ___."],["reservation","бронирование","I have a ___ for two nights."],["aisle seat","место у прохода","I'd like an ___, please."],["itinerary","маршрут; план поездки","Check the ___ before we leave."]]],["Food & Dining","Кафе и рестораны","Заказать еду и попросить счёт","☕",[["appetizer","закуска","Let's order an ___."],["main course","основное блюдо","What would you like for your ___?"],["side dish","гарнир","Rice is a popular ___."],["bill","счёт","Could we have the ___, please?"],["tip","чаевые","We left a generous ___."],["sparkling water","газированная вода","I'd like some ___."],["ingredient","ингредиент","Salt is an important ___."],["allergy","аллергия","I have a peanut ___."],["portion","порция","This ___ is too big for me."],["takeaway","еда навынос","Let's get a ___ tonight."]]],["Work","Работа","Встречи, задачи и договорённости","✎",[["deadline","крайний срок","We have a tight ___."],["feedback","обратная связь","Thanks for your ___."],["workload","рабочая нагрузка","My ___ is quite heavy this week."],["schedule","расписание; график","Let me check my ___."],["agenda","повестка дня","What's on the ___?"],["task","задача","I finished the ___."],["colleague","коллега","She is my ___."],["follow up","связаться повторно; уточнить","I'll ___ by email tomorrow."],["approve","одобрить; утвердить","Can you ___ this plan?"],["reschedule","перенести на другое время","We need to ___ the meeting."]]],["Shopping","Покупки","Магазины, размеры и возвраты","◈",[["receipt","чек","Keep the ___."],["refund","возврат денег","I'd like a ___."],["exchange","обменять","Can I ___ this shirt?"],["discount","скидка","Is there a ___?"],["fitting room","примерочная","Where is the ___?"],["out of stock","нет в наличии","This size is ___."],["affordable","доступный по цене","We need an ___ option."],["purchase","покупка","I'm happy with my ___."],["size chart","таблица размеров","Check the ___ before ordering."],["checkout","оформление заказа; касса","Proceed to ___."]]],["Everyday Expressions","Разговорные выражения","Живые фразы на каждый день","❧",[["never mind","неважно; забудь","Oh, ___, I found it."],["fair enough","справедливо; ладно","___, I see your point."],["it depends","зависит от обстоятельств","Well, ___ on the weather."],["take your time","не торопись","No hurry, ___."],["sounds good","звучит хорошо; договорились","— Shall we meet at six? — ___!"],["by the way","кстати","___, I saw Anna yesterday."],["no wonder","неудивительно","___ you're tired."],["as far as I know","насколько я знаю","___, the shop is open."],["not really","не совсем; не особо","___, I'm just tired."],["my pleasure","не за что; с удовольствием","It was ___."]]],["Feelings","Эмоции и характер","Как описать себя и других","♡",[["relieved","испытывающий облегчение","I feel ___ now."],["overwhelmed","перегруженный; подавленный","She felt ___ by all the work."],["curious","любопытный","I'm ___ about the answer."],["confident","уверенный в себе","He seems ___."],["disappointed","разочарованный","I was ___ with the result."],["grateful","благодарный","I'm ___ for your help."],["patient","терпеливый","Please be ___."],["stubborn","упрямый","He can be very ___."],["thoughtful","внимательный; заботливый","That was a ___ gift."],["embarrassed","смущённый","I felt ___ after my mistake."]]]];
let selectedPack=-1,packBusy=false;
function packMissing(pack){const keys=new Set(state.words.map(w=>answerKey(w.en)));return pack[4].filter(x=>!keys.has(answerKey(x[0])))}
function almostLearned(words){return words.length>0&&words.filter(w=>(w.level||0)<4).length<=Math.min(3,Math.floor(words.length*.15))&&!words.some(newWord)}
function libraryMilestone(){
 const unlearned=state.words.filter(w=>(w.level||0)<4).length;
 if(almostLearned(state.words))return '<div class="library-milestone"><div class="eyebrow">НОВАЯ ГЛАВА</div><h2>Ого, ты почти освоила всю библиотеку!</h2><p>'+(unlearned?'Осталось закрепить всего '+unlearned+' слов.':'Все слова уже хорошо закреплены.')+' Пора пополнить полки новыми словами.</p><div class="page-actions"><button onclick="openPacks()">Выбрать набор слов</button><button class="alt" onclick="go(\'words\')">Добавить свои слова</button></div></div>';
 const pools=learningPools();if(!pools.fresh.length&&!pools.review.length)return '<div class="library-milestone"><h2>На сегодня всё повторено!</h2><p>Ты отлично поработала. Остальные слова вернутся по расписанию. Хочешь открыть новую тему?</p><button onclick="openPacks()">Выбрать набор слов</button></div>';
 if(shouldOfferPacks(pools))return '<div class="library-milestone"><h2>Пора пополнить библиотеку</h2><p>Новых слов осталось совсем немного. Можно выбрать готовую подборку или добавить свои слова.</p><div class="page-actions"><button onclick="openPacks()">Выбрать набор слов</button><button class="alt" onclick="go(\'words\')">Добавить свои слова</button></div></div>';
 return '';
}
function openPacks(){if(!cloudReady||!cloudUser)return;selectedPack=-1;go('packs')}
function renderPacks(m){
 let h='<section class="page packs-page"><div class="eyebrow">THE NEW COLLECTION</div><h1 class="page-title">Наборы слов</h1><p>Выбери тему и добавь готовую подборку в вашу общую библиотеку.</p><div class="pack-grid">';
 h+=readyPacks.map((p,i)=>{const count=packMissing(p).length;return '<article class="pack-card"><div class="pack-symbol">'+esc(p[3])+'</div><h2>'+esc(p[1])+'</h2><p>'+esc(p[2])+'</p><small>'+ (count?'10 слов · '+count+' новых для библиотеки':'Все слова уже в библиотеке')+'</small><button class="alt" onclick="previewPack('+i+')">Посмотреть слова</button></article>'}).join('');
 h+='</div><div id="packPreview"></div><button class="ghost" onclick="go(\'home\')">К читальному столу</button></section>';m.innerHTML=h;if(selectedPack>=0)previewPack(selectedPack,false)
}
function previewPack(i,scroll=true){
 const p=readyPacks[i],panel=$('packPreview');if(!p||!panel)return;selectedPack=i;
 const missing=packMissing(p),keys=new Set(missing.map(x=>answerKey(x[0])));
 panel.innerHTML='<section class="pack-preview"><div class="pack-preview-head"><h2>'+esc(p[1])+'</h2><button class="ghost" onclick="closePack()">×</button></div><div class="pack-list">'+p[4].map(x=>'<div><strong>'+esc(x[0])+'</strong><span>'+esc(x[1])+'</span><small>'+ (keys.has(answerKey(x[0]))?'Новое':'В библиотеке')+'</small></div>').join('')+'</div><p id="packStatus" role="status">'+(missing.length?'Будет добавлено '+missing.length+' слов. Дубли пропустим.':'Этот набор уже добавлен.')+'</p><div class="page-actions"><button '+(!missing.length||packBusy?'disabled':'')+' onclick="addPack(false)">Добавить в библиотеку</button><button class="alt" '+(!missing.length||packBusy?'disabled':'')+' onclick="addPack(true)">Добавить и начать урок</button></div></section>';
 if(scroll)panel.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function closePack(){selectedPack=-1;$('packPreview')?.replaceChildren()}
async function addPack(learn){
 if(packBusy||!club||!cloudReady||selectedPack<0)return;
 const p=displayedPack||readyPacks[selectedPack],uid=cloudUser.id,cid=club.id,idx=selectedPack;packBusy=true;previewPack(idx,false);
 const status=$('packStatus');if(status)status.textContent='Проверяем общий словарь…';
 try{
 await flushCloud();
 await loadClub();
 if(cloudUser?.id!==uid||club?.id!==cid)return;
 const missing=packMissing(p);
 const added=missing.map(([en,ru,example])=>({id:makeWordId(),en,ru,theme:p[0],sources:['Набор: '+p[1]],notes:'',example,level:0,due:0,correct:0,wrong:0}));
 state.words.push(...added);save();await flushCloud();
 if(cloudUser?.id!==uid||club?.id!==cid)return;
 if(added.length)warmExerciseBank(added.map(w=>w.id));
 if(page!=='packs')return;
 packBusy=false;
 if(learn&&added.length&&!activeDaily()){
 // Place this pack first in the new-word pool without modifying the shared dictionary order.
 const ids=new Set(added.map(w=>w.id)),ordered=[...state.words.filter(w=>ids.has(w.id)),...state.words.filter(w=>!ids.has(w.id))];
 const plan=planSelected(ordered,added.length);
 daily={...plan,version:LADDER_VERSION,done:[],deferred:[],records:{},mistakes:0,attempts:0,locked:false,limit:ladderBudget(plan),createdAt:Date.now(),selected:true};
 persistDaily();page='daily';renderNav();showDaily();return;
 }
 render();const info=$('packStatus');if(info)info.textContent=added.length?'Добавлено '+added.length+' слов в общую библиотеку.'+(learn&&activeDaily()?' Сначала продолжи открытый урок.':''):'Все слова уже были в библиотеке.';
 }catch(e){if(cloudUser?.id===uid&&page==='packs'){packBusy=false;previewPack(idx,false);const info=$('packStatus');if(info)info.textContent='Не удалось подтвердить синхронизацию: '+e.message+'. Повтори попытку.'}}finally{packBusy=false}
}
libraryFlow.around("packs/collections:collection-milestone",(milestoneEnd)=>function(){milestoneEnd();const el=$('main').querySelector('.lesson-complete');if(el&&!el.querySelector('.lesson-pack-offer')){const h=libraryMilestone();if(h)el.insertAdjacentHTML('beforeend',h)}});
libraryFlow.around("packs/collections:collection-incoming",(packsHome)=>function(m){packsHome(m);const incoming=m.querySelector('.desk-incoming');if(incoming)incoming.insertAdjacentHTML('beforeend','<button class="alt" onclick="openPacks()">Готовые наборы слов</button>');if(!activeDaily()){const h=libraryMilestone();if(h)m.querySelector('.desk-lesson')?.insertAdjacentHTML('afterend',h)}});
const packsWords=renderWords;renderWords=function(m){packsWords(m);const el=$('msg');if(el)el.insertAdjacentHTML('beforebegin','<button class="alt" onclick="openPacks()">Выбрать готовый набор</button>')};

