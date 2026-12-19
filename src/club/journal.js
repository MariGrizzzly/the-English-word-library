
(function(){
'use strict';
let data=null, key='', busy=false, error='', period='week', chartPeriod='7', selectedActivityDate='', fetched=0;
const colors=['#48765d','#793e62','#647b9a','#996e89','#796a45','#467e85'];
const stages=[['new','Ещё не начаты','#ded5c0'],['learning','В процессе','#c4b38e'],['first','Первично закреплены','#9aa67a'],['repeat','На повторении','#66866c'],['mastered','Хорошо освоены','#294438']];
const n=x=>Math.max(0,Number(x)||0), num=x=>n(x).toLocaleString('ru-RU'), col=i=>colors[i%colors.length];
const wordForm=v=>{const x=n(v),a=x%100,b=x%10;return a>=11&&a<=14?'слов':b===1?'слово':b>=2&&b<=4?'слова':'слов'};
const sum=(a,k)=>a.reduce((s,x)=>s+n(x[k]),0);
const started=m=>stages.slice(1).reduce((s,x)=>s+n(m.stages?.[x[0]]),0);
const dateShift=(s,d)=>{const a=new Date(s+'T12:00:00Z');a.setUTCDate(a.getUTCDate()+d);return a.toISOString().slice(0,10)};
const dateLabel=s=>new Date(s+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'});
const weekStart=s=>dateShift(s,-((new Date(s+'T12:00:00Z').getUTCDay()+6)%7));
function streak(m,today){const dates=new Set(m.days.filter(x=>n(x.attempts)>0).map(x=>x.activity_date));let d=dates.has(today)?today:dateShift(today,-1),s=0;while(dates.has(d)){s++;d=dateShift(d,-1)}return s}
function memberName(m){return esc(m.name||'Читатель')+(m.id===cloudUser?.id?' (ты)':'')}
function bar(value,total,color){return '<div class="cj-bar"><i style="width:'+Math.min(100,total?100*n(value)/total:0)+'%;background:'+color+'"></i></div>'}
function refresh(force=false){
 const uid=cloudUser?.id,cid=club?.id,k=uid+'|'+cid;
 if(!uid||!cid)return;
 if(key!==k){key=k;data=null;error='';fetched=0;busy=false}
 if(busy||!force&&Date.now()-fetched<120000)return;
 busy=true;error='';
 Promise.all([cloud.rpc('library_club_dashboard'),cloud.rpc('library_club_activity')]).then(([r,activity])=>{
 if(key!==k||cloudUser?.id!==uid||club?.id!==cid)return;
 if(r.error)throw r.error;
 if(!Array.isArray(r.data?.members))throw Error('Не удалось получить статистику');
 data=r.data;data.clubActivity=activity.error?[]:(Array.isArray(activity.data)?activity.data:[]);data.activityUnavailable=!!activity.error;fetched=Date.now();updateAwards();window.librarySecretClubData?.(data);
 }).catch(e=>{if(key===k)error=e.message||'Ошибка загрузки'}).finally(()=>{
 if(key!==k)return;busy=false;if(cloudUser?.id===uid&&club?.id===cid){if(page==='club')renderClub($('main'));else if(page==='home')paintHomeClub(document.querySelector('.desk-club'));}
 });
}
window.clubJournalRefresh=()=>refresh(true);
window.clubActivityDay=d=>{selectedActivityDate=selectedActivityDate===d?'':d;if(page==='club')renderClub($('main'))};
window.clubActivityPeriod=p=>{if(['7','30','all'].includes(p)){chartPeriod=p;if(page==='club')renderClub($('main'))}};
window.clubJournalPeriod=p=>{if(['day','week','all'].includes(p)){period=p;if(page==='club')renderClub($('main'))}};
const doodle='<svg class="cj-doodle" viewBox="0 0 140 95" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M70 27Q45 13 14 25v48q31-10 56 5 25-15 56-5V25q-31-12-56 2Z M70 27v51 M20 32q25-7 43 4m-43 7q25-7 43 4m-43 7q25-7 43 4m14-22q18-11 43-4m-43 15q18-11 43-4m-43 15q18-11 43-4 M85 15l5-9 5 9 10 2-8 7 2 10-9-5-9 5 2-10-8-7Z M9 9l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></svg>';
function metrics(m,today){
 const from=period==='day'?today:period==='week'?weekStart(today):'0000-00-00';
 const a=m.days.filter(x=>x.activity_date>=from&&x.activity_date<=today), attempts=sum(a,'attempts');
 return {started:sum(a,'started'),correct:sum(a,'correct'),completed:sum(a,'completed'),accuracy:attempts?Math.round(sum(a,'correct')/attempts*100):null,active:a.filter(x=>n(x.attempts)>0).length,added:period==='all'?n(m.addedTotal):sum(a,'added')};
}
function competition(ms,today){
 const values=ms.map(m=>metrics(m,today)),defs=[['started','Новые слова'],['correct','Верные ответы'],['completed','Закреплено и повторено'],['added','Вклад в словарь']];
 const wins=defs.map(([k])=>{const max=Math.max(...values.map(v=>v[k]));return max>0&&values.filter(v=>v[k]===max).length===1?values.findIndex(v=>v[k]===max):-1});
 const scores=ms.map((m,i)=>wins.filter(x=>x===i).length);
 return '<div class="cj-tabs">'+[['day','Сегодня'],['week','Неделя'],['all','Всё время']].map(([k,t])=>'<button class="'+(period===k?'':'alt')+'" onclick="clubJournalPeriod(\''+k+'\')">'+t+'</button>').join('')+'</div><div class="cj-scoreline" style="--players:'+ms.length+'">'+ms.map((m,i)=>'<div style="color:'+col(i)+'"><b>'+esc(m.name)+'</b><strong>'+scores[i]+'</strong></div>').join('')+'</div><div class="cj-nominations">'+defs.map(([k,label],j)=>'<article class="cj-ticket"><div class="cj-ticket-title">'+label+'</div><div class="cj-ticket-values" style="--players:'+ms.length+'">'+ms.map((m,i)=>'<span style="color:'+col(i)+'" class="'+(wins[j]===i?'cj-ticket-winner':'')+'">'+num(values[i][k])+(wins[j]===i?' ♛':'')+'</span>').join('')+'</div><div class="cj-ticket-result">'+(wins[j]<0?'Ничья':esc(ms[wins[j]].name)+' +1')+'</div></article>').join('')+'</div><details class="cj-extra"><summary>Ещё показатели</summary>'+['accuracy','active'].map(k=>'<p><b>'+(k==='accuracy'?'Точность':'Дни занятий')+'</b> · '+ms.map((m,i)=>esc(m.name)+': '+(values[i][k]==null?'—':num(values[i][k])+(k==='accuracy'?'%':''))).join(' / ')+'</p>').join('')+'</details>';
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
 return '<section class="cj-cover"><div class="cj-cover-main"><div class="cj-kicker">Клуб · '+dateLabel(today)+'</div><h1>'+headline+'</h1><p>'+subtitle+'</p><button onclick="startDaily()">Начать мой урок</button></div><div class="cj-cover-award">'+doodle+'<div class="cj-kicker">Следующая награда</div>'+(next?'<h3>'+next[2]+'</h3><p>Осталось '+next[3]+' <strong>'+num(next[0]-next[1])+'</strong> '+wordForm(next[0]-next[1])+' вместе.</p>'+bar(next[1],next[0],'#793e62'):'<h3>Коллекция собрана!</h3>')+'</div></section>';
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
 const max=Math.max(1,...series.flat()),X=i=>35+i*445/Math.max(1,days.length-1),Y=v=>153-v*125/max;
 const ticks=[...new Set([0,Math.floor((days.length-1)/3),Math.floor((days.length-1)*2/3),days.length-1])];
 const lines=series.map((values,i)=>'<polyline points="'+values.map((v,j)=>X(j)+','+Y(v)).join(' ')+'" fill="none" stroke="'+col(i)+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>'+values.map((v,j)=>'<circle cx="'+X(j)+'" cy="'+Y(v)+'" r="'+(days[j]===selected?7:5)+'" fill="'+col(i)+'" role="button" tabindex="0" class="cj-chart-point" onclick="clubActivityDay(this.dataset.date)" data-date="'+days[j]+'"><title>'+esc(ms[i].name)+' · '+dateLabel(days[j])+': '+num(v)+' заданий, '+num(activity(ms[i],days[j]).lessons)+' уроков</title></circle>').join('')).join('');
 const svg='<svg class="cj-chart" viewBox="0 0 510 185" role="img" aria-label="Количество выполненных заданий по дням"><g stroke="#d8cbb1" stroke-dasharray="3 4">'+[0,.25,.5,.75,1].map(f=>'<line x1="35" y1="'+Y(f*max)+'" x2="480" y2="'+Y(f*max)+'"/>').join('')+'</g><g fill="#75694f" font-size="10">'+[0,.5,1].map(f=>'<text x="27" y="'+(Y(f*max)+3)+'" text-anchor="end">'+Math.round(f*max)+'</text>').join('')+ticks.map(i=>'<text x="'+X(i)+'" y="174" text-anchor="middle">'+dateLabel(days[i])+'</text>').join('')+'</g>'+lines+'</svg>';
 const buttons='<div class="cj-tabs">'+[['7','7 дней'],['30','30 дней'],['all','Всё время']].map(([p,label])=>'<button class="'+(chartPeriod===p?'':'alt')+'" onclick="clubActivityPeriod(\''+p+'\')">'+label+'</button>').join('')+'</div>';
 const summary='<div class="cj-activity-heading">'+(selected?'За '+dateLabel(selected):'Итого за период')+'</div><div class="cj-activity-summary">'+ms.map((m,i)=>'<div class="cj-activity-member" style="--member:'+col(i)+'"><b>'+memberName(m)+'</b><strong>'+num(totals[i].tasks)+'</strong><span>заданий</span><p>'+num(totals[i].lessons)+' уроков · '+num(totals[i].active)+' активных дней</p></div>').join('')+'</div>';

 return buttons+svg+'<div class="cj-legend">'+ms.map((m,i)=>'<span><i class="cj-dot" style="background:'+col(i)+'"></i>'+memberName(m)+'</span>').join('')+'</div>' +summary+'<p class="cj-note">Учитываются ответы на задания со словами и грамматикой. Повторные попытки считаются заданиями. Уроки — только с подтверждённым завершением; старая история уроков может быть неполной.'+(data.activityUnavailable?' Данные завершённых уроков временно недоступны.':'')+'</p>';
}
function goals(ms,total){
 const count=ms.reduce((s,m)=>s+started(m),0), mastered=ms.reduce((s,m)=>s+n(m.stages?.mastered),0);
 const awards=[['01','Первая глава','book',10,count,'Начать 10 слов'],['02','Сотня на полке','shelf',100,count,'Начать 100 слов'],['03','Большое собрание','tower',250,count,'Начать 250 слов'],['04','Знатоки','key',25,mastered,'Освоить 25 слов'],['05','Коллекционеры','star',500,count,'Начать 500 слов'],['06','Хранители знаний','laurel',100,mastered,'Освоить 100 слов']];
 const art={book:'<path d="M50 32Q32 21 15 28v40q18-7 35 4 17-11 35-4V28q-17-7-35 4Zm0 0v40M22 39l20 5m-20 5 20 5m16-10 20-5m-20 15 20-5"/>',shelf:'<path d="M17 72h66M22 31h15v38H22zm19-9h16v47H41zm20 15 11-4 12 36-12 4zM25 38h9m10-8h10"/>',tower:'<path d="M20 74h60M30 74V35h40v39M25 35V23h10v7h10v-7h10v7h10v-7h10v12M44 74V55h12v19"/>',key:'<circle cx="34" cy="37" r="13"/><path d="m43 47 28 28 9-9-6-6-5 5-6-6 5-5-7-7"/>',star:'<path d="m50 17 10 23 25 3-19 17 6 25-22-13-22 13 6-25-19-17 25-3Z"/>',laurel:'<path d="M50 76C13 66 13 40 27 21M50 76c37-10 37-36 23-55M20 38q18 0 17 15-15 0-17-15m60 0q-18 0-17 15 15 0 17-15M30 61q10-12 17 5m23-5q-10-12-17 5M50 25l5 12 13 1-10 9 3 12-11-6-11 6 3-12-10-9 13-1Z"/>'};
 const next=awards.filter(a=>a[4]<a[3]).sort((a,b)=>(b[4]/b[3])-(a[4]/a[3]))[0];
 return (next?'<div class="cj-next-award"><span class="cj-kicker">Ближайший экслибрис · № '+next[0]+'</span><h3>'+next[1]+'</h3><div class="cj-next-count">'+num(next[4])+' / '+num(next[3])+'</div>'+bar(next[4],next[3],'#48765d')+'<p>До награды: '+num(next[3]-next[4])+' слов</p></div>':'')+'<div class="cj-collection-heading"><h3>Коллекция экслибрисов</h3><span>'+awards.filter(a=>a[4]>=a[3]).length+' / '+awards.length+'</span></div><div class="cj-album">'+awards.map(([id,title,icon,target,value,desc])=>{const ok=value>=target;return '<article class="cj-exlibris '+(ok?'is-earned':'is-locked')+(ok&&window.libraryAwardState?.().isNew(id)?' is-new':'')+'"><div class="cj-exlibris-frame"><span>EX LIBRIS · '+id+'</span><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="86" height="86" rx="43" stroke-dasharray="2 4"/>'+art[icon]+'</svg><strong>'+esc(title)+'</strong><small>ENGLISH CLUB</small></div><b>'+esc(desc)+'</b><span class="cj-award-state">'+(ok?(window.libraryAwardState?.().isNew(id)?'✦ Новая награда <button class="alt" onclick="libraryAwardOpen(\''+id+'\')">Посмотреть</button>':'✦ В коллекции'):num(value)+' / '+num(target))+'</span></article>'}).join('')+'</div><p class="cj-note">Общие цели складывают личный вклад каждого участника.</p>';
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
 return events.length?events.slice(0,14).map(e=>'<div class="cj-event"><span class="cj-event-icon">'+e.i+'</span><div><b>'+esc(e.m.name)+'</b> '+e.t+'<small>'+e.s+'</small><small>'+dateLabel(e.d)+(e.clock?' · '+esc(e.clock):' · время не записано')+'</small></div></div>').join('')+'<p class="cj-note">Время по Москве. Записи объединяют активность за день; длительность отдельных уроков ранее не сохранялась.</p>':'<p class="cj-empty">Первая страница хроники ещё чиста. Начните урок — и история оживёт.</p>';
}
const old=renderClub;
renderClub=function(m){
 if(!club||!cloudUser){old(m);return}
 const k=cloudUser.id+'|'+club.id;
 if(key!==k){key=k;data=null;error='';fetched=0;busy=false}
 if(!data){m.innerHTML='<section class="page cj-section"><div class="cj-kicker">Читательский клуб</div><h1 class="page-title">Клуб</h1><p role="status">'+esc(error?'Не удалось загрузить статистику: '+error:'Открываем читательские формуляры…')+'</p>'+(error?'<button class="alt" onclick="clubJournalRefresh()">Повторить</button>':'')+'</section>';if(!error)refresh();return}
 const ms=data.members.slice().sort((a,b)=>String(a.id).localeCompare(String(b.id))),total=n(data.total),today=data.today;
 const ordered=ms.slice().sort((a,b)=>started(b)-started(a)),gap=ordered.length>1?started(ordered[0])-started(ordered[1]):0;
 const race='<div class="cj-bookmarks">'+ms.map((p,i)=>{const x=total?100*started(p)/total:0,y=total?100*n(p.stages?.mastered)/total:0;return '<div class="cj-bookmark-row" style="--member:'+col(i)+'"><div class="cj-bookmark-head"><b>'+memberName(p)+'</b><span>● <b>'+num(started(p))+'</b> начато · ◆ <b>'+num(p.stages?.mastered)+'</b> освоено</span></div><div class="cj-bookmark-line"><i style="width:'+x+'%"></i><span class="cj-pin cj-pin-start" style="left:'+x+'%" title="Начато: '+num(started(p))+'"></span><span class="cj-pin cj-pin-master" style="left:'+y+'%" title="Освоено: '+num(p.stages?.mastered)+'"></span></div></div>'}).join('')+'<div class="cj-bookmark-scale"><span>0</span><span>'+num(total)+' '+wordForm(total)+'</span></div></div><p class="cj-race-caption">'+(ordered.length<2?'Твоя читательская гонка начинается!':gap?esc(ordered[0].name)+' впереди на '+num(gap)+' '+wordForm(gap)+'.':'Пока ничья!')+'</p>';
 const stageRows=stages.map(([k,l,c])=>'<div class="cj-stage" style="--members:'+Math.max(1,ms.length)+'"><span><i class="cj-dot" style="background:'+c+'"></i>'+esc(l)+'</span>'+ms.map((p,i)=>{const v=n(p.stages?.[k]),vals=ms.map(x=>n(x.stages?.[k])),best=k==='new'?Math.min(...vals):Math.max(...vals),win=ms.length>1&&v===best&&vals.filter(x=>x===best).length===1;return '<span class="'+(win?'cj-row-leader':'')+'" style="--member:'+col(i)+'">'+num(v)+(win?' <small aria-label="Лидер">♛</small>':'')+'</span>'}).join('')+'</div>').join('');
 const section=(title,body,kicker='')=>'<section class="cj-section"><span class="cj-ribbon" aria-hidden="true"></span>'+(kicker?'<div class="cj-kicker">'+kicker+'</div>':'')+'<h2>'+title+'</h2>'+body+'</section>';
 m.innerHTML='<div class="club-journal">'+cover(ms,today)+
 section('Читательские формуляры',race+'<div class="cj-stage" style="--members:'+Math.max(1,ms.length)+'"><span>Стадия</span>'+ms.map(p=>'<span>'+esc(p.name)+'</span>').join('')+'</div>'+stageRows,'I · Ваши страницы')+
 section('Турнир читателей',competition(ms,today),'II · Кто сегодня зачитался?')+
 section('Активность клуба',chart(ms,today),'III · Каждый день новая страница')+
 section('Совместные главы',goals(ms,total),'IV · Клубные печати')+'<div class="cj-collection-deferred" data-club-collection="'+esc(club.id)+'"></div>'+
 section('Хроника клуба',chronicle(ms),'V · Записи на полях')+
 '<section class="cj-section"><div class="cj-header"><div><h2>Общий словарь</h2><p>'+num(total)+' слов · каждый учит в своём темпе</p></div><div class="cj-actions"><button onclick="go(\'words\')">Открыть словарь</button><button class="alt" onclick="startDaily()">Начать мой урок</button></div></div><details class="cj-invite"><summary>Приглашение в клуб</summary><input id="inviteLink" readonly value="'+esc(inviteLink())+'"><button class="alt" onclick="copyInvite()">Копировать ссылку</button></details><div class="cj-footer"><p id="cloudStatus" role="status" class="cj-note">'+esc(error||'Статистика клуба загружена')+'</p><button class="ghost" onclick="clubJournalRefresh()">Обновить</button></div></section></div>';
 // Build the large achievement collection after the primary club view has painted.
 // A stale task cannot modify a later route or another club's content.
 const collectionHost=m.querySelector('.cj-collection-deferred');
 if(collectionHost){
  const cid=club.id,uid=cloudUser.id;
  requestAnimationFrame(()=>setTimeout(()=>{
   if(page!=='club'||club?.id!==cid||cloudUser?.id!==uid||!collectionHost.isConnected)return;
   collectionHost.innerHTML=(window.libraryOrdinaryShelf?.(cid)||'')+(window.librarySecretShelf?.(cid)||'');
  },0));
 }
 if(Date.now()-fetched>120000&&!error)refresh();
};

function paintHomeClub(box){
 if(!box)return;
 const valid=key===cloudUser?.id+'|'+club?.id&&data;
 const shell=(body)=>'<h2 class="home-club-kicker">✦ &nbsp; ENGLISH CLUB</h2>'+body+'<button onclick="go(\'club\')">Открыть клуб →</button>';
 if(!valid){box.innerHTML=shell('<p class="home-club-caption">'+(error?'Не удалось загрузить хронику.':'Открываем страницы клуба…')+'</p>');return}
 const today=data.today, from=weekStart(today);
 const ms=data.members.map(m=>({name:esc(m.name||'Читатель'),week:sum(m.days.filter(d=>d.activity_date>=from&&d.activity_date<=today),'started'),active:m.days.some(d=>d.activity_date===today&&(n(d.attempts)>0||n(d.completed)>0))})).sort((a,b)=>b.week-a.week);
 const gap=ms.length>1?ms[0].week-ms[1].week:0;
 const headline=ms.length<2?'Ждём второго читателя':gap?ms[0].name+' вырывается вперёд!':ms[0].week?'Идёте глава в главу!':'Новая глава ждёт вас!';
 const detail=gap?'На '+num(gap)+' '+wordForm(gap)+' больше начато с понедельника':ms.length>1&&ms[0].week?'У обеих по '+num(ms[0].week)+' '+wordForm(ms[0].week)+' за неделю':'';
 const active=ms.filter(m=>m.active),rest=ms.filter(m=>!m.active);
 const daily=!ms.length?'История ещё не началась.':active.length===ms.length&&ms.length>1?'Обе сегодня в деле!':active.length&&rest.length?active.map(m=>m.name).join(', ')+' уже в деле, а '+rest.map(m=>m.name).join(', ')+' ещё не открывала книгу':active.length?'Сегодня урок уже начат!':'Книги ждут: кто сегодня начнёт первой?';
 const art=(crown)=>'<svg viewBox="0 0 60 56" width="52" height="48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M30 23Q18 16 5 21v27q13-5 25 1 12-6 25-1V21q-13-5-25 2Zm0 0v26M10 27l14 3m-14 4 14 3m12-7 14-3m-14 10 14-3"/>'+(crown?'<path fill="#d9b76e" d="m18 5 7 5 5-7 5 7 7-5-3 12H21Z"/>':'<path d="m30 4 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>')+'</svg>';
 box.innerHTML=shell('<div style="display:grid;grid-template-columns:minmax(0,1fr) 52px;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #bca987;color:#304735"><div><div class="home-club-kicker">БИТВА НЕДЕЛИ</div><strong style="display:block;font:600 19px Georgia;margin:5px 0">'+headline+'</strong><p class="home-club-caption" style="margin:0">'+detail+'</p></div>'+art(gap>0)+'</div><div style="display:grid;grid-template-columns:26px minmax(0,1fr);gap:8px;align-items:start;padding:7px 0"><span aria-hidden="true" style="font-size:24px;color:#846a43">✎</span><div><p class="cj-chronicle-line" style="margin:5px 0;font-size:14px;color:#304735">'+daily+'</p></div></div>');
 window.libraryClubChronicle?.(box.querySelector('.cj-chronicle-line'),chronicleContext(today,from,ms,gap,daily));
}
const homeBeforeJournal=renderHome;
renderHome=function(m){homeBeforeJournal(m);if(!cloudUser||!club)return;paintHomeClub(m.querySelector('.desk-club'));if(!error)refresh();};

const priorSync=syncClubView;syncClubView=async function(){await priorSync();if(page==='club'||page==='home')refresh(true)};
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
