
(function(){
'use strict';
let data=null, key='', busy=false, error='', period='week', chartPeriod='7', selectedActivityDate='', fetched=0;
const stages=[['new','Ещё не начаты','#ded5c0'],['learning','В процессе','#c4b38e'],['first','Первично закреплены','#9aa67a'],['repeat','На повторении','#66866c'],['mastered','Хорошо освоены','#294438']];
const n=x=>Math.max(0,Number(x)||0), num=x=>n(x).toLocaleString('ru-RU');
const wordForm=v=>{const x=n(v),a=x%100,b=x%10;return a>=11&&a<=14?'слов':b===1?'слово':b>=2&&b<=4?'слова':'слов'};
const sum=(a,k)=>a.reduce((s,x)=>s+n(x[k]),0);
const started=m=>stages.slice(1).reduce((s,x)=>s+n(m.stages?.[x[0]]),0);
const dateShift=(s,d)=>{const a=new Date(s+'T12:00:00Z');a.setUTCDate(a.getUTCDate()+d);return a.toISOString().slice(0,10)};
const dateLabel=s=>new Date(s+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'});
const weekStart=s=>dateShift(s,-((new Date(s+'T12:00:00Z').getUTCDay()+6)%7));
function streak(m,today){const dates=new Set(m.days.filter(x=>n(x.attempts)>0).map(x=>x.activity_date));let d=dates.has(today)?today:dateShift(today,-1),s=0;while(dates.has(d)){s++;d=dateShift(d,-1)}return s}
function refresh(force=false){
 const uid=cloudUser?.id,cid=club?.id,k=uid+'|'+cid;
 if(!uid||!cid)return;
 if(key!==k){key=k;data=null;error='';fetched=0;busy=false}
 if(busy||!force&&Date.now()-fetched<120000)return;
 let repaint=!!error||!data;
 busy=true;error='';
 Promise.all([cloud.rpc('library_club_dashboard'),cloud.rpc('library_club_activity')]).then(([r,activity])=>{
 if(key!==k||cloudUser?.id!==uid||club?.id!==cid)return;
 if(r.error)throw r.error;
 if(!Array.isArray(r.data?.members))throw Error('Не удалось получить статистику');
 const previous=data;
 data=r.data;data.clubActivity=activity.error?[]:(Array.isArray(activity.data)?activity.data:[]);data.activityUnavailable=!!activity.error;fetched=Date.now();
 repaint=repaint||JSON.stringify(previous)!==JSON.stringify(data);
 updateAwards();window.librarySecretClubData?.(data);
 }).catch(e=>{repaint=true;if(key===k)error=e.message||'Ошибка загрузки'}).finally(()=>{
 if(key!==k)return;busy=false;if(repaint&&cloudUser?.id===uid&&club?.id===cid){if(page==='club')renderClub($('main'));else if(page==='home')paintHomeClub(document.querySelector('.desk-club'));}
 });
}
window.clubJournalRefresh=()=>refresh(true);
window.clubActivityDay=d=>{selectedActivityDate=selectedActivityDate===d?'':d;if(page==='club')renderClub($('main'))};
window.clubActivityPeriod=p=>{if(['7','30','all'].includes(p)){chartPeriod=p;if(page==='club')renderClub($('main'))}};
window.clubJournalPeriod=p=>{if(['day','week','all'].includes(p)){period=p;if(page==='club')renderClub($('main'))}};
function metrics(m,today){
 const from=period==='day'?today:period==='week'?weekStart(today):'0000-00-00';
 const a=m.days.filter(x=>x.activity_date>=from&&x.activity_date<=today), attempts=sum(a,'attempts');
 return {started:sum(a,'started'),correct:sum(a,'correct'),completed:sum(a,'completed'),accuracy:attempts?Math.round(sum(a,'correct')/attempts*100):null,active:a.filter(x=>n(x.attempts)>0).length,added:period==='all'?n(m.addedTotal):sum(a,'added')};
}
function competition(ms,today){
 const values=ms.map(m=>metrics(m,today)),defs=[['started','Новые слова'],['correct','Верные ответы'],['completed','Закреплено и повторено'],['added','Вклад в словарь']];
 const wins=defs.map(([k])=>{const max=Math.max(...values.map(v=>v[k]));return max>0&&values.filter(v=>v[k]===max).length===1?values.findIndex(v=>v[k]===max):-1});
 const scores=ms.map((m,i)=>wins.filter(x=>x===i).length);
 return libraryClubView.competition({ms,values,defs,wins,scores,period});

}
function awardItems(ms){const count=ms.reduce((s,m)=>s+started(m),0),mastered=ms.reduce((s,m)=>s+n(m.stages?.mastered),0);return [['01','Первая глава',10,count],['02','Сотня на полке',100,count],['03','Большое собрание',250,count],['04','Знатоки',25,mastered],['05','Коллекционеры',500,count],['06','Хранители знаний',100,mastered]].map(([id,title,target,value])=>({id,title,target,value,earned:value>=target}))}
function updateAwards(){if(data)window.libraryAwardsUpdate?.(awardItems(data.members))}
function chronicleContext(today,from,ms,gap,daily){
 const members=data.members, day=(m,d)=>m.days.find(x=>x.activity_date===d)||{}, yesterday=dateShift(today,-1), todayRows=members.map(m=>day(m,today)), yesterdayRows=members.map(m=>day(m,yesterday)), hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Europe/Moscow'}).format(new Date()));
 const a=window.libraryAwardState?.()||{}, next=awardItems(members).filter(x=>!x.earned).sort((a,b)=>b.value/b.target-a.value/a.target)[0];
 const viewer=members.find(m=>m.id===cloudUser?.id), active=ms.filter(m=>m.active), total=sum(todayRows,'practiced'), prev=sum(yesterdayRows,'practiced');
 const name=m=>String(m?.name||'').toLowerCase()==='marina'?'Marina':String(m?.name||'').toLowerCase().includes('анастас')?'Анастас':m?.name||'';
 const leader=gap>0?members.find(m=>esc(m.name)===ms[0].name):null;
 return {uid:cloudUser.id,cid:club.id,today,week:from,hour,gap,leader:name(leader),viewer:name(viewer),daily,wordForm,unseen:a.unseen,recent:a.recent,next:next&&{left:next.target-next.value,ratio:next.value/next.target},tie:ms.length===2&&!gap&&ms[0].week>0,both:ms.length===2&&active.length===2,solo:ms.length===2&&active.length===1,viewerInactive:!n(day(viewer||{days:[]},today).attempts),higher:prev>0&&total>prev,low:hour>=18&&prev>0&&total<prev*.7,streak:Math.max(0,...members.map(m=>streak(m,today))),added:sum(todayRows,'added')>0,sunday:new Date(today+'T12:00:00Z').getUTCDay()===0,end:false,goals:window.libraryChronicleEvidence?.(today)?.goals||false,high:window.libraryChronicleEvidence?.(today)?.high||false,mastered:window.libraryChronicleEvidence?.(today)?.mastered||false,errors:window.libraryChronicleEvidence?.(today)?.errors||false};
}
function cover(ms,today){
 const ordered=ms.slice().sort((a,b)=>started(b)-started(a)),gap=ordered.length>1?started(ordered[0])-started(ordered[1]):0;
 const count=sum(ms.map(m=>({v:started(m)})),'v'), mastered=ms.reduce((a,m)=>a+n(m.stages?.mastered),0);
 const awards=[[10,count,'Первая глава','начать'],[100,count,'Сотня на полке','начать'],[250,count,'Большое собрание','начать'],[25,mastered,'Знатоки','освоить'],[500,count,'Коллекционеры','начать'],[100,mastered,'Хранители знаний','освоить']];
 const next=awards.filter(x=>x[1]<x[0]).sort((a,b)=>(b[1]/b[0])-(a[1]/a[0]))[0];
 const both=ms.length>1&&ms.every(m=>m.days.some(d=>d.activity_date===today&&n(d.attempts)>0));
 const headline=ms.length<2?'Открываем первую страницу':gap?esc(ordered[0].name)+' впереди на '+num(gap)+' '+wordForm(gap):'На одной странице: ничья!';
 const subtitle=both?'Сегодня в библиотеке побывали все участники.':'Следующий урок может изменить счёт.';
 return libraryClubView.cover({date:dateLabel(today),headline,subtitle,next});

}
function chart(ms,today){
 const allDates=ms.flatMap(m=>m.days.map(d=>d.activity_date)).concat((data.clubActivity||[]).map(d=>d.date)).filter(Boolean);
 const first=allDates.length?allDates.sort()[0]:today;
 const count=chartPeriod==='all'?Math.max(1,Math.min(365,Math.round((new Date(today+'T12:00:00Z')-new Date(first+'T12:00:00Z'))/86400000)+1)):Number(chartPeriod);
 const days=Array.from({length:count},(_,i)=>dateShift(today,i-count+1));
 const dailyIndex=new Map(ms.map(m=>[String(m.id),new Map(m.days.map(d=>[d.activity_date,d]))]));
 const grammarIndex=new Map();
 for(const row of data.clubActivity||[]){
  const id=String(row.id);
  if(!grammarIndex.has(id))grammarIndex.set(id,new Map());
  grammarIndex.get(id).set(row.date,row);
 }
 const activity=(m,d)=>{
  const id=String(m.id),x=dailyIndex.get(id)?.get(d)||{},g=grammarIndex.get(id)?.get(d)||{};
  return {words:n(x.attempts),grammar:n(g.grammar),lessons:n(g.lessons),active:n(x.attempts)+n(g.grammar)>0};
 };
 const series=ms.map(m=>days.map(d=>{const x=activity(m,d);return x.words+x.grammar}));
 const selected=days.includes(selectedActivityDate)?selectedActivityDate:'';
 const totals=ms.map((m,i)=>({tasks:selected?activity(m,selected).words+activity(m,selected).grammar:series[i].reduce((a,b)=>a+b,0),lessons:selected?activity(m,selected).lessons:days.reduce((a,d)=>a+activity(m,d).lessons,0),active:selected?Number(activity(m,selected).active):days.filter(d=>activity(m,d).active).length}));
 return libraryClubView.chart({ms,days,series,selected,totals,lessonCounts:ms.map(m=>days.map(d=>activity(m,d).lessons)),chartPeriod,viewerId:cloudUser?.id});
}
function goals(ms,total){
 const count=ms.reduce((s,m)=>s+started(m),0), mastered=ms.reduce((s,m)=>s+n(m.stages?.mastered),0);
 const awards=[['01','Первая глава','book',10,count,'Начать 10 слов'],['02','Сотня на полке','shelf',100,count,'Начать 100 слов'],['03','Большое собрание','tower',250,count,'Начать 250 слов'],['04','Знатоки','key',25,mastered,'Освоить 25 слов'],['05','Коллекционеры','star',500,count,'Начать 500 слов'],['06','Хранители знаний','laurel',100,mastered,'Освоить 100 слов']];
 const next=awards.filter(a=>a[4]<a[3]).sort((a,b)=>(b[4]/b[3])-(a[4]/a[3]))[0];
 return libraryClubView.goals({awards,next,newIds:awards.filter(a=>a[4]>=a[3]&&window.libraryAwardState?.().isNew(a[0])).map(a=>a[0])});
}
function chronicle(ms){
 const events=[];
 const time=t=>t?new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'}):'';
 for(const m of ms)for(const d of m.days){
 const feminine=['marina','анастас'].includes(String(m.name).toLowerCase());
 if(n(d.added))events.push({d:d.activity_date,ts:d.last_add?Date.parse(d.last_add):0,m,i:'✎',t:feminine?'пополнила библиотеку':'· пополнение библиотеки',s:num(d.added)+' новых слов',clock:d.last_add?time(d.last_add):''});
 if(n(d.attempts))events.push({d:d.activity_date,ts:n(d.last_answer),m,i:'❧',t:feminine?'занималась':'· занятия',s:num(d.practiced)+' разных слов · '+num(d.correct)+' верных ответов'+(n(d.completed)?' · закреплено или повторено: '+num(d.completed):''),clock:d.last_answer?'последний ответ в '+time(Number(d.last_answer)):''});
 else if(n(d.completed))events.push({d:d.activity_date,ts:0,m,i:'★',t:feminine?'закрепила или повторила слова':'· закрепление и повторение',s:num(d.completed)+' слов',clock:''});
 }
 events.sort((a,b)=>b.d.localeCompare(a.d)||b.ts-a.ts);
 return libraryClubView.chronicle(events);

}
const old=renderClub;
renderClub=function(m){
 if(!club||!cloudUser){old(m);return}
 const k=cloudUser.id+'|'+club.id;
 if(key!==k){key=k;data=null;error='';fetched=0;busy=false}
 if(!data){m.innerHTML=libraryClubView.loading(error);if(!error)refresh();return}
 const ms=data.members.slice().sort((a,b)=>String(a.id).localeCompare(String(b.id))),total=n(data.total),today=data.today;
 const ordered=ms.slice().sort((a,b)=>started(b)-started(a)),gap=ordered.length>1?started(ordered[0])-started(ordered[1]):0;
 const stageRowsModel=stages.map(([k,label,color])=>{const vals=ms.map(x=>n(x.stages?.[k])),best=k==='new'?Math.min(...vals):Math.max(...vals);return {label,color,entries:vals.map(value=>({value,win:ms.length>1&&value===best&&vals.filter(x=>x===best).length===1}))}});
 m.innerHTML=libraryClubView.layout({ms:ms.map(p=>({id:p.id,name:p.name,started:started(p),mastered:n(p.stages?.mastered)})),total,leader:ordered[0]?.name,gap,stageRowsModel,viewerId:cloudUser?.id,coverHtml:cover(ms,today),competitionHtml:competition(ms,today),chartHtml:chart(ms,today),goalsHtml:goals(ms,total),chronicleHtml:chronicle(ms),invite:inviteLink(),error});
 window.libraryPaintShelves?.();
 if(Date.now()-fetched>120000&&!error)refresh();
};

function paintHomeClub(box){
 if(!box)return;
 const valid=key===cloudUser?.id+'|'+club?.id&&data;
 if(!valid){box.innerHTML=libraryClubView.homeLoading(error);return}
 const today=data.today, from=weekStart(today);
 const ms=data.members.map(m=>({name:esc(m.name||'Читатель'),week:sum(m.days.filter(d=>d.activity_date>=from&&d.activity_date<=today),'started'),active:m.days.some(d=>d.activity_date===today&&(n(d.attempts)>0||n(d.completed)>0))})).sort((a,b)=>b.week-a.week);
 const gap=ms.length>1?ms[0].week-ms[1].week:0;
 const headline=ms.length<2?'Ждём второго читателя':gap?ms[0].name+' вырывается вперёд!':ms[0].week?'Идёте глава в главу!':'Новая глава ждёт вас!';
 const detail=gap?'На '+num(gap)+' '+wordForm(gap)+' больше начато с понедельника':ms.length>1&&ms[0].week?'У обеих по '+num(ms[0].week)+' '+wordForm(ms[0].week)+' за неделю':'';
 const active=ms.filter(m=>m.active),rest=ms.filter(m=>!m.active);
 const daily=!ms.length?'История ещё не началась.':active.length===ms.length&&ms.length>1?'Обе сегодня в деле!':active.length&&rest.length?active.map(m=>m.name).join(', ')+' уже в деле, а '+rest.map(m=>m.name).join(', ')+' ещё не открывала книгу':active.length?'Сегодня урок уже начат!':'Книги ждут: кто сегодня начнёт первой?';
 box.innerHTML=libraryClubView.homePreview({headline,detail,daily,leading:gap>0});
 window.libraryClubChronicle?.(box.querySelector('.cj-chronicle-line'),chronicleContext(today,from,ms,gap,daily));
}

libraryFlow.around("club/journal:club-preview",(homeBeforeJournal)=>function(m){homeBeforeJournal(m);if(!cloudUser||!club)return;paintHomeClub(m.querySelector('.desk-club'));if(!error)refresh();});

const priorSync=syncClubView;syncClubView=async function(){if(clubLoading)return;const started=Date.now();await priorSync();if((page==='club'||page==='home')&&fetched<started)refresh(true)};
// Refresh background club stats only while the home page is idle.
// Navigation and club sync still request fresh data immediately.
let lastHomeScroll=0;
window.addEventListener('scroll',()=>{lastHomeScroll=Date.now()},{passive:true});
setInterval(()=>{
 if(document.hidden||page!=='home'||!cloudUser||!club)return;
 if(Date.now()-lastHomeScroll<15000)return;
 if(!data||Date.now()-fetched>=120000)refresh();
},120000);
})();
