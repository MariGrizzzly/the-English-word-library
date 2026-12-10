/* A compact desk header: one progress strip, no duplicate reader's card. */
const deskBeforeCompact=renderHome;
renderHome=function(m){
 deskBeforeCompact(m);
 const head=m.querySelector('.desk-head'),today=todayLearning();
 if(head){
 const date=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
 const days=today.streak,dayLabel=days%100>=11&&days%100<=14?'дней':days%10===1?'день':days%10>=2&&days%10<=4?'дня':'дней';
 head.innerHTML='<time class="desk-date" datetime="'+localDay()+'">'+esc(date)+'</time><button class="desk-progress-strip" onclick="go(\'stats\')" aria-label="Открыть мой прогресс"><span class="desk-stat"><span class="desk-star" aria-hidden="true">✦</span><strong>'+days+'</strong><span>'+dayLabel+' подряд</span></span><span class="desk-stat desk-stat-goal"><strong>'+today.total+' / '+DAILY_GOAL+'</strong><span>дневная цель</span><span class="desk-goal-track"><i style="width:'+Math.min(100,today.total/DAILY_GOAL*100)+'%"></i></span></span><span class="desk-stat"><strong>'+mastered().length+'</strong><span>слов освоено</span></span><span class="desk-progress-arrow" aria-hidden="true">↗</span></button>';
 }
 m.querySelector('.desk-slip')?.remove();
 const game=m.querySelector('.desk-games span');if(game)game.textContent='Самостоятельная практика';
};


let packCache=new Map(),packCacheClub='',displayedPack=null,packRequest=0,packGenerating=false;
function freshPackRows(i){
 const p=readyPacks[i],known=new Set(state.words.map(w=>answerKey(w.en))),out=[];
 for(const x of [...p[4],...(packCache.get(p[0])||[])]){
 if(!Array.isArray(x)||typeof x[0]!=='string'||typeof x[1]!=='string'||typeof x[2]!=='string')continue;
 const k=answerKey(x[0]);if(!k||known.has(k))continue;known.add(k);out.push(x);if(out.length===10)break;
 }return out
}
async function loadPackCache(){
 const cid=club?.id;if(!cid)return;const rows=unwrap(await cloud.from('library_pack_cache').select('theme,items').eq('club_id',cid));
 if(club?.id!==cid)return;packCache=new Map(rows.map(r=>[r.theme,r.items]));packCacheClub=cid;
}
const oldOpenPacks=openPacks;
openPacks=function(){displayedPack=null;packRequest++;if(packCacheClub!==club?.id){packCache=new Map();packCacheClub=''}oldOpenPacks();if(club)refreshPacks()};
async function refreshPacks(){const uid=cloudUser?.id,cid=club?.id;try{await flushCloud();await loadClub();await loadPackCache();if(page==='packs'&&cloudUser?.id===uid&&club?.id===cid&&!packBusy&&selectedPack<0)render()}catch(e){console.warn('Pack refresh',e)}}
const oldClosePack=closePack;closePack=function(){packRequest++;displayedPack=null;oldClosePack()};
renderPacks=function(m){
 let h='<section class="page packs-page"><div class="eyebrow">THE NEW COLLECTION</div><h1 class="page-title">Наборы слов</h1><p>Каждая тема пополняется новыми словами. Добавляй столько подборок, сколько хочется.</p><div class="pack-grid">';
 h+=readyPacks.map((p,i)=>'<article class="pack-card"><div class="pack-symbol">'+esc(p[3])+'</div><h2>'+esc(p[1])+'</h2><p>'+esc(p[2])+'</p><small>10 новых слов в подборке</small><button class="alt" onclick="previewPack('+i+')">Посмотреть слова</button></article>').join('');
 m.innerHTML=h+'</div><div id="packPreview"></div><button class="ghost" onclick="go(\'home\')">К читальному столу</button></section>';
 if(selectedPack>=0)previewPack(selectedPack,false)
};
function drawRenewablePack(i,rows,scroll,notice=''){
 const p=readyPacks[i],panel=$('packPreview');if(!panel)return;
 displayedPack=[p[0],p[1],p[2],p[3],rows];
 panel.innerHTML='<section class="pack-preview"><div class="pack-preview-head"><h2>'+esc(p[1])+'</h2><button class="ghost" onclick="closePack()">×</button></div><div class="pack-list">'+rows.map(x=>'<div><strong>'+esc(x[0])+'</strong><span>'+esc(x[1])+'</span><small>Новое</small></div>').join('')+'</div><p id="packStatus" role="status">'+esc(notice||('Будет добавлено '+rows.length+' новых слов в общий словарь.'))+'</p><div class="page-actions"><button '+(!rows.length||packBusy?'disabled':'')+' onclick="addPack(false)">Добавить в библиотеку</button><button class="alt" '+(!rows.length||packBusy?'disabled':'')+' onclick="addPack(true)">Добавить и начать урок</button>'+(rows.length<10&&!packBusy?'<button class="ghost" onclick="previewPack('+i+')">Пополнить подборку</button>':'')+'</div></section>';
 if(scroll)panel.scrollIntoView({behavior:'smooth',block:'nearest'});
}
previewPack=async function(i,scroll=true){
 const p=readyPacks[i],panel=$('packPreview');if(!p||!panel)return;
 selectedPack=i;
 if(packBusy){drawRenewablePack(i,displayedPack?.[4]||freshPackRows(i),scroll,'Сохраняем слова…');return}
 const request=++packRequest,uid=cloudUser?.id,cid=club?.id;
 if(!cid){drawRenewablePack(i,[],scroll,'Сначала вступи в клуб.');return}
 let rows=freshPackRows(i);
 if(rows.length===10){drawRenewablePack(i,rows,scroll);return}
 panel.innerHTML='<section class="pack-preview"><div class="pack-preview-head"><h2>'+esc(p[1])+'</h2><button class="ghost" onclick="closePack()">×</button></div><p role="status">Подбираем новые слова…</p></section>';
 if(scroll)panel.scrollIntoView({behavior:'smooth',block:'nearest'});
 if(packGenerating){drawRenewablePack(i,rows,false,'Другая подборка ещё готовится. Нажми «Пополнить подборку» чуть позже.');return}
 packGenerating=true;
 try{
 await flushCloud();await loadClub();await loadPackCache();
 if(cloudUser?.id!==uid||club?.id!==cid)return;
 rows=freshPackRows(i);
 if(rows.length<10){
 const exclude=[...new Set([...state.words.map(w=>w.en),...rows.map(x=>x[0])])];
 const result=await libraryAI('pack',{theme:p[0],count:10-rows.length,exclude:exclude.slice(0,1000)});
 if(cloudUser?.id!==uid||club?.id!==cid)return;
 const known=new Set([...state.words.map(w=>answerKey(w.en)),...rows.map(x=>answerKey(x[0]))]);
 for(const x of (Array.isArray(result?.items)?result.items:[])){
 if(rows.length>=10)break;
 if(typeof x.en!=='string'||typeof x.ru!=='string'||typeof x.example!=='string'||!x.en.trim()||!x.ru.trim()||x.en.length>100||x.ru.length>200||x.example.length>400||x.example.split('___').length!==2)continue;
 const k=answerKey(x.en);if(known.has(k))continue;known.add(k);rows.push([x.en.trim(),x.ru.trim(),x.example.trim()]);
 }
 unwrap(await cloud.from('library_pack_cache').upsert({club_id:cid,theme:p[0],items:rows},{onConflict:'club_id,theme'}));packCache.set(p[0],rows);
 }
 if(request===packRequest&&page==='packs'&&selectedPack===i)drawRenewablePack(i,rows,false,rows.length<10?'Часть слов уже есть в словаре. Можно пополнить подборку ещё раз.':'');
 }catch(e){if(request===packRequest&&page==='packs'&&selectedPack===i)drawRenewablePack(i,rows,false,'Не удалось пополнить набор: '+e.message)}
 finally{packGenerating=false}
};


