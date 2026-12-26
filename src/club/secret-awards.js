(function(){
let owner='',rows=[],busy=false,last=0,data=null,priorContexts=null,rescan=false;
const liveAwards=new Set(),LIVE_MS=120000;
const P=window.libraryAwardPopup;
const key=()=>cloudUser?.id||'';
const byId=id=>window.librarySecretCatalog.catalog.find(a=>a.id===id)||window.libraryOrdinaryCatalog?.find(a=>a.id===id);
const explanation=a=>a.condition||a.desc;
const eligible=()=>!session&&(['home','club','stats','train'].includes(page)||page==='daily'&&!!document.querySelector('.lesson-complete'));
function reset(){if(owner!==key()){window.libraryOrdinaryContexts=null;deferred=false;owner=key();rows=[];last=0;data=null;busy=false;priorContexts=null;liveAwards.clear();rescan=false;P.discard('secret')}}
const rowKey=x=>JSON.stringify(['secret',owner,x.scope_id,x.award_id,x.earned_at]);
const rowSeen=x=>x.seen_at||P.seen(rowKey(x));
const inScope=x=>x.scope_id===owner||x.scope_id===club?.id;
function syncRow(row){const u=owner,scope=row.scope_id,id=row.award_id,earned=row.earned_at,k=rowKey(row);if(!u||!inScope(row)||!P.seen(k)||!earned)return;P.sync(k,async at=>{if(key()!==u)throw Error('Account changed');const res=await cloud.from('library_secret_achievements').update({seen_at:at}).eq('user_id',u).eq('scope_id',scope).eq('award_id',id).eq('earned_at',earned).is('invalidated_at',null).is('seen_at',null).select('award_id,seen_at');if(res.error)throw res.error;if(!res.data?.length){const current=await cloud.from('library_secret_achievements').select('seen_at,earned_at,invalidated_at').eq('user_id',u).eq('scope_id',scope).eq('award_id',id).maybeSingle();if(current.error)throw current.error;if(!current.data?.seen_at&&!current.data?.invalidated_at&&current.data?.earned_at===earned)throw Error('Award acknowledgement not saved')}})}
function reconcile(){for(const row of rows)if(!row.seen_at&&rowSeen(row))syncRow(row)}
function cards(scope){reset();return rows.filter(x=>x.scope_id===scope&&byId(x.award_id)&&!x.award_id.startsWith('ordinary-')).map(x=>{const a=byId(x.award_id);return '<article class="cj-exlibris is-earned '+(rowSeen(x)?'':'is-new')+'"><button type="button" aria-label="'+esc(a.title)+'" onclick="librarySecretOpen(\''+a.id+'\')" class="cj-secret-cover cj-exlibris-frame '+(a.bad?'cj-secret-bad':'cj-secret-good')+'"><span>SECRET EDITION</span><strong>✦</strong><strong>'+esc(a.title)+'</strong><small>ENGLISH CLUB</small></button></article>'}).join('')}
window.librarySecretShelf=function(scope){const html=cards(scope);return html?'<section class="cj-section cj-secret-shelf"><h2>Секретные издания</h2><div class="cj-album">'+html+'</div></section>':''};
function ordinaryProgress(scope){
 const type=scope===key()?'p':'c',ctx=window.libraryOrdinaryContexts?.[type];
 if(!ctx)return [];
 const relevant=rows.filter(x=>x.scope_id===scope&&x.award_id.startsWith('ordinary-'));
 const earnedById=new Map(relevant.map(x=>[x.award_id,x]));
 return (window.libraryOrdinaryCatalog||[]).filter(a=>a.scope===type).map(a=>{
  const earned=earnedById.get(a.id);
  const value=Math.min(a.target,Math.max(0,Number(a.value(ctx))||0));
  return {a,earned,value,ratio:a.target?value/a.target:0};
 });
}
function collectionRow(item){
 const {a,earned,value,ratio}=item;
 return '<div class="cj-collection-row '+(earned?'cj-collection-earned':'')+'">'+
  '<div class="cj-collection-row-main"><strong>'+esc(a.title)+'</strong><small>'+esc(a.condition)+'</small></div>'+
  '<div class="cj-collection-row-side">'+(earned?
   '<button type="button" class="alt" onclick="librarySecretOpen(\''+a.id+'\')">Открыть</button>':
   '<span>'+value+' / '+a.target+'</span><span class="cj-collection-meter"><i style="width:'+Math.min(100,ratio*100)+'%"></i></span>')+
  '</div></div>';
}
window.libraryOrdinaryShelf=function(scope){
 const entries=ordinaryProgress(scope);
 if(!entries.length)return '';
 const received=entries.filter(x=>x.earned),pending=entries.filter(x=>!x.earned);
 const nearest=pending.slice().sort((a,b)=>b.ratio-a.ratio||a.a.target-b.a.target).slice(0,4);
 const recent=received.slice(-3).reverse();
 const ratio=100*received.length/entries.length;
 const block=(title,items,empty)=>'<div class="cj-collection-group"><h3>'+title+'</h3>'+(items.length?items.map(collectionRow).join(''):'<p class="cj-note">'+empty+'</p>')+'</div>';
 return '<section class="cj-section cj-ordinary-shelf" data-scope="'+esc(scope)+'">'+
  '<div class="cj-collection-head"><div><div class="cj-kicker">ENGLISH CLUB · EX LIBRIS</div><h2>Учебная коллекция</h2><p class="cj-note">Награды не нужно пролистывать: здесь твои достижения и ближайшие цели.</p></div><div class="cj-collection-total"><strong>'+received.length+' <small>/ '+entries.length+'</small></strong><span>получено</span></div></div>'+
  '<div class="cj-collection-progress"><i style="width:'+ratio+'%"></i></div>'+
  block('Ближайшие награды',nearest,'Все доступные награды уже получены!')+
  (recent.length?block('Недавно полученные',recent,''):'')+
  '<button class="cj-collection-expand alt" type="button" aria-expanded="false" onclick="libraryCollectionToggle(this)">Посмотреть весь каталог ('+entries.length+')</button>'+
  '<div class="cj-collection-list" hidden></div></section>';
};
window.libraryCollectionToggle=function(button){
 const section=button.closest('.cj-ordinary-shelf'),host=section?.querySelector('.cj-collection-list');
 if(!host)return;
 const opened=button.getAttribute('aria-expanded')==='true';
 button.setAttribute('aria-expanded',String(!opened));
 button.textContent=opened?'Посмотреть весь каталог':'Свернуть каталог';
 host.hidden=opened;
 if(opened)return;
 if(host.dataset.loaded==='1')return;
 host.dataset.loaded='1';
 host.dataset.offset='0';
 host.innerHTML='<div class="cj-collection-group"><h3>Все награды</h3><div class="cj-collection-items"></div></div><button type="button" class="cj-collection-more ghost" onclick="libraryCollectionMore(this)">Показать ещё</button>';
 window.libraryCollectionMore(host.querySelector('.cj-collection-more'));
};
window.libraryCollectionMore=function(button){
 const host=button.closest('.cj-collection-list'),section=button.closest('.cj-ordinary-shelf');
 if(!host||!section)return;
 const entries=ordinaryProgress(section.dataset.scope),offset=Number(host.dataset.offset)||0,chunk=entries.slice(offset,offset+20);
 host.querySelector('.cj-collection-items').insertAdjacentHTML('beforeend',chunk.map(collectionRow).join(''));
 host.dataset.offset=String(offset+chunk.length);
 if(offset+chunk.length>=entries.length)button.hidden=true;
 else button.textContent='Показать ещё ('+(entries.length-offset-chunk.length)+')';
};
window.librarySecretOpen=function(id){reset();show(id)};
function show(id){
 if(!eligible()||!P.canOpen(!!id))return;
 const row=rows.find(x=>inScope(x)&&(id?x.award_id===id:!rowSeen(x)&&liveAwards.has(rowKey(x))&&Date.now()-Date.parse(x.earned_at)<=LIVE_MS&&Date.now()>=Date.parse(x.earned_at)));if(!row)return;
 const a=byId(row.award_id);if(!a)return;const u=owner,scope=row.scope_id;
 P.open({kind:'secret',className:'cj-secret-dialog '+(a.bad?'cj-secret-bad':'cj-secret-good'),html:'<div class="cj-award-paper"><button class="cj-award-close" aria-label="Закрыть">×</button><div class="cj-kicker">✦ '+(a.id.startsWith('ordinary-')?'ENGLISH CLUB':'SECRET EDITION')+' · '+(a.scope==='p'?'ЛИЧНАЯ НАГРАДА':'НАГРАДА КЛУБА')+' ✦</div><h2 tabindex="-1" autofocus>'+esc(a.title)+'</h2><div class="cj-award-scene"><div class="cj-award-shelf"><i></i><i></i><span class="cj-award-book"><small>'+ (a.id.startsWith('ordinary-')?'EX LIBRIS':'SECRET EDITION')+'</small><b>✦</b><strong>'+esc(a.title)+'</strong><small>ENGLISH CLUB</small></span><i></i></div></div><p class="cj-secret-condition">'+esc(explanation(a))+'</p>'+(a.desc&&a.condition&&a.desc!==a.condition?'<p class="cj-secret-message">'+esc(a.desc)+'</p>':'')+'<button class="cj-award-claim">'+esc(['На полку ее!','Моя прелесть!','Забираем трофей!','Ну-ка, на полочку!'][Math.floor(Math.random()*4)])+'</button><p class="cj-award-status" role="status"></p></div>',alreadySeen:!!rowSeen(row),manual:!!id,valid:()=>key()===u&&(scope===u||scope===club?.id),ack:()=>{P.remember(rowKey(row));syncRow(row)},onClose:()=>{if(['home','club','stats'].includes(page))render()}});
}
// Historical conditions are evaluated against actual event times, not the time of a scan.
function timestamp(v){const n=typeof v==='number'||/^\d+$/.test(String(v))?Number(v):Date.parse(v);return Number.isFinite(n)&&n>0?n:0}
function awardEvidenceAt(a,c){
 const timed=/^[pc]-(?:clock|weekday|holiday)/.test(a.id)||a.journal;
 if(!timed)return 0;
 const completed=x=>timestamp(x.completed_at),event=x=>timestamp(x.occurred_at);
 const dayTime=g=>Math.max(...g.map(x=>timestamp(x.last_answer)||Date.parse(x.activity_date+'T23:59:59+03:00')));
 const groups=(arr,fn)=>arr.map(g=>Math.max(...g.map(fn)));
 const times=[...new Set([...(c.completions||[]).map(completed),...groups(c.completionDays||[],completed),...(c.events||[]).map(event),...(c.hdays||[]).map(g=>timestamp(g[0]?.at)),...(c.days||[]).map(dayTime)].filter(t=>t>0&&t<=Date.now()))].sort((a,b)=>a-b);
 function at(t){return {...c,completions:(c.completions||[]).filter(x=>completed(x)<=t),completionDays:(c.completionDays||[]).filter(g=>g.every(x=>completed(x)<=t)),events:(c.events||[]).filter(x=>event(x)<=t),hdays:(c.hdays||[]).filter(g=>timestamp(g[0]?.at)<=t),days:(c.days||[]).filter(g=>dayTime(g)<=t)}}
 // These rules are historical existence tests: once supported, the original event still qualifies.
 if(!times.length||!a.test(at(times.at(-1))))return 0;
 let lo=0,hi=times.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(a.test(at(times[mid])))hi=mid;else lo=mid+1}return times[lo];
}
function recentProof(c){return Math.max(0,...(Array.isArray(c.h)?c.h:[]).map(x=>timestamp(x.at)),...(c.events||[]).map(x=>timestamp(x.occurred_at)),...(c.completions||[]).map(x=>timestamp(x.completed_at)),...(c.days||[]).flatMap(g=>g.map(x=>timestamp(x.last_answer))))}
function liveCandidate(a,c,prior,proof){const now=Date.now();if(proof)return proof;if(/^[pc]-(?:clock|weekday|holiday)/.test(a.id)||a.journal)return 0;if(!prior||a.test(prior))return 0;const at=recentProof(c);return at>0&&at<=now&&now-at<=LIVE_MS?at:0}
// A refresh can start on the desk and return after the learner opens an exercise.
let deferred=false;
const moscowDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'});
const canCalculate=()=>!document.hidden&&eligible()&&!document.activeElement?.matches?.('input,textarea,[contenteditable=true]');
const shelfMarkup=new WeakMap();
function paintShelves(){
 reset();
 const host=document.getElementById('awardShelves');
 if(!host)return;
 const scope=page==='club'?club?.id:owner;
 if(!scope)return;
 const html=libraryOrdinaryShelf(scope)+librarySecretShelf(scope);
 if(shelfMarkup.get(host)===html)return;
 const open=host.querySelector('[aria-expanded=true]');
 const count=host.querySelectorAll('.cj-collection-items .cj-collection-row').length;
 host.innerHTML=html;
 shelfMarkup.set(host,html);
 if(open){
  const button=host.querySelector('.cj-collection-expand');
  if(button)libraryCollectionToggle(button);
  for(let offset=20;offset<count;offset+=20){
   const more=host.querySelector('.cj-collection-more');
   if(!more||more.hidden)break;
   libraryCollectionMore(more);
  }
 }
}
window.libraryPaintShelves=paintShelves;
async function scan(force=false){
 reset();
 if(!owner||!cloudReady)return;
 if(busy){if(force)rescan=true;return}
 if(!force&&!deferred&&Date.now()-last<20000)return;
 if(!canCalculate()){deferred=true;return}
 deferred=false;
 const u=owner,cid=club?.id;
 function pause(){
  if(key()!==u)return true;
  if(club?.id===cid&&canCalculate())return false;
  deferred=true;
  return true;
 }
 busy=true;
 try{
  const res=await cloud.from('library_secret_achievements').select('scope_id,award_id,earned_at,seen_at,invalidated_at').eq('user_id',u);
  if(res.error)throw res.error;
  if(pause())return;
  const all=res.data;
  rows=all.filter(x=>!x.invalidated_at);
  reconcile();
  const c=window.librarySecretCatalog;
  const cutoff=new Date(c.cutoff).toISOString();
  const done=await cloud.from('library_lesson_completions').select('user_id,completed_at').gte('completed_at',cutoff);
  if(done.error)throw done.error;
  if(pause())return;
  const completions=done.data,events=[];
  for(let offset=0;;offset+=500){
   const q=await cloud.from('library_learning_events').select('user_id,event_id,kind,occurred_at,payload').gte('occurred_at',cutoff).order('occurred_at').order('event_id').range(offset,offset+499);
   if(q.error)throw q.error;
   if(pause())return;
   events.push(...q.data);
   if(q.data.length<500)break;
  }
  const memberIds=new Set(data?.members?.map(m=>m.id)||[]);
  const clubEvents=events.filter(x=>memberIds.has(x.user_id));
  const contexts={
   p:c.personal(state,completions.filter(x=>x.user_id===u),events.filter(x=>x.user_id===u)),
   c:data&&club?c.shared(data,completions,clubEvents):null
  };
  window.libraryOrdinaryContexts=contexts;
  window.libraryChronicleEvidence=day=>{
   if(key()!==u||!club||club.id!==cid||!contexts.c)return {};
   const today=clubEvents.filter(e=>e.kind!=='answer'&&moscowDay.format(Date.parse(e.occurred_at))===day);
   const both=k=>new Set(today.filter(e=>e.kind===k).map(e=>e.user_id)).size===2;
   return {goals:both('goal'),high:both('double_goal'),mastered:today.some(e=>e.kind==='word_mastered'),errors:today.some(e=>e.kind==='error_resolved')};
  };
  const fresh=[],liveIds=new Set();
  const rules=[...c.catalog,...(window.libraryOrdinaryCatalog||[]).map(a=>({...a,test:ctx=>a.value(ctx)>=a.target}))];
  let sliceStart=performance.now();
  for(const a of rules){
   if(performance.now()-sliceStart>10){
    await new Promise(resolve=>setTimeout(resolve,0));
    if(pause())return;
    sliceStart=performance.now();
   }
   const scope=a.scope==='p'?u:cid;
   if(!scope||!contexts[a.scope]||rows.some(x=>x.scope_id===scope&&x.award_id===a.id))continue;
   try{
    if(!a.test(contexts[a.scope]))continue;
    const proof=awardEvidenceAt(a,contexts[a.scope]);
    const at=liveCandidate(a,contexts[a.scope],priorContexts?.[a.scope],proof);
    const earned=proof||at||Date.now();
    fresh.push({user_id:u,scope_id:scope,award_id:a.id,earned_at:new Date(earned).toISOString()});
    if(at&&Date.now()-at<=LIVE_MS)liveIds.add(scope+'|'+a.id);
   }catch(e){console.warn('Secret rule',a.id,e)}
  }
  if(fresh.length){
   const invalid=fresh.filter(x=>all.some(y=>y.scope_id===x.scope_id&&y.award_id===x.award_id&&y.invalidated_at));
   const inserts=fresh.filter(x=>!invalid.includes(x));
   const columns='scope_id,award_id,earned_at,seen_at';
   function accept(saved){
    if(saved.error)throw saved.error;
    if(key()!==u||club?.id!==cid)return false;
    rows.push(...saved.data);
    for(const row of saved.data){
     if(liveIds.has(row.scope_id+'|'+row.award_id))liveAwards.add(rowKey(row));
    }
    return true;
   }
   if(inserts.length){
    const saved=await cloud.from('library_secret_achievements')
     .upsert(inserts,{onConflict:'user_id,scope_id,award_id',ignoreDuplicates:true}).select(columns);
    if(!accept(saved))return;
   }
   for(const x of invalid){
    const saved=await cloud.from('library_secret_achievements')
     .update({invalidated_at:null,seen_at:null,earned_at:x.earned_at})
     .eq('user_id',u).eq('scope_id',x.scope_id).eq('award_id',x.award_id)
     .not('invalidated_at','is',null).select(columns);
    if(!accept(saved))return;
   }
  }
  priorContexts=contexts;
  reconcile();
  last=Date.now();
  if(['club','stats'].includes(page))paintShelves();
  show();
 }catch(e){console.warn('Secret collection',e)}
 finally{
  if(owner===u){
   busy=false;
   if(rescan){rescan=false;setTimeout(()=>scan(true),0)}
  }
 }
}
libraryFlow.around("club/secret-awards:secret-award-completion",(priorEnd)=>function(){const d=daily,u=key();if(u&&cloudReady&&d?.createdAt>=window.librarySecretCatalog.cutoff&&(d.attempts>0||d.grammarStats?.attempts>0)&&!d.queue.length){const lesson_id=String(d.createdAt),completed=libraryCompletionTime(d);if(completed)cloud.from('library_lesson_completions').upsert({user_id:u,lesson_id,completed_at:new Date(completed).toISOString()},{onConflict:'user_id,lesson_id',ignoreDuplicates:true}).then(r=>{if(r.error)console.warn('Lesson completion',r.error);else if(key()===u){scan(true)}})}return priorEnd.apply(this,arguments)});
window.libraryScanNewAwards=()=>scan(true);
window.librarySecretClubData=function(d){
 reset();
 const firstDashboard=!data;
 data=d;
 scan(firstDashboard);
};
document.addEventListener('focusout',()=>{
 if(deferred)setTimeout(()=>{if(deferred&&canCalculate())scan()},0);
});
libraryFlow.around("club/secret-awards:award-shelves",(prev)=>function(m){prev(m);m.insertAdjacentHTML('beforeend','<div id="awardShelves" style="display:contents"></div>');if(owner===key()&&owner)paintShelves();scan()});
setInterval(()=>{if(!document.hidden&&eligible()){scan();show()}},25000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&eligible())scan()});
})();