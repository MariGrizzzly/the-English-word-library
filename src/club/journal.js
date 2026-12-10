
(function(){
'use strict';
let data=null, key='', busy=false, error='', period='week', fetched=0;
const colors=['#48765d','#ad8759','#647b9a','#996e89','#796a45','#467e85'];
const stages=[['new','Ещё не начаты','#ded5c0'],['learning','В процессе','#c4b38e'],['first','Первично закреплены','#9aa67a'],['repeat','На повторении','#66866c'],['mastered','Хорошо освоены','#294438']];
const n=x=>Math.max(0,Number(x)||0), num=x=>n(x).toLocaleString('ru-RU'), col=i=>colors[i%colors.length];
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
 if(busy||!force&&Date.now()-fetched<15000)return;
 busy=true;error='';
 cloud.rpc('library_club_dashboard').then(r=>{
 if(key!==k||cloudUser?.id!==uid||club?.id!==cid)return;
 if(r.error)throw r.error;
 if(!Array.isArray(r.data?.members))throw Error('Не удалось получить статистику');
 data=r.data;fetched=Date.now();
 }).catch(e=>{if(key===k)error=e.message||'Ошибка загрузки'}).finally(()=>{
 if(key!==k)return;busy=false;if(page==='club'&&cloudUser?.id===uid&&club?.id===cid)renderClub($('main'));
 });
}
window.clubJournalRefresh=()=>refresh(true);
window.clubJournalPeriod=p=>{if(['day','week','all'].includes(p)){period=p;if(page==='club')renderClub($('main'))}};
const doodle='<svg class="cj-doodle" viewBox="0 0 140 95" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M70 27Q45 13 14 25v48q31-10 56 5 25-15 56-5V25q-31-12-56 2Z M70 27v51 M20 32q25-7 43 4m-43 7q25-7 43 4m-43 7q25-7 43 4m14-22q18-11 43-4m-43 15q18-11 43-4m-43 15q18-11 43-4 M85 15l5-9 5 9 10 2-8 7 2 10-9-5-9 5 2-10-8-7Z M9 9l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></svg>';
function metrics(m,today){
 const from=period==='day'?today:period==='week'?weekStart(today):'0000-00-00';
 const a=m.days.filter(x=>x.activity_date>=from&&x.activity_date<=today), attempts=sum(a,'attempts');
 return {started:sum(a,'started'),correct:sum(a,'correct'),completed:sum(a,'completed'),accuracy:attempts?Math.round(sum(a,'correct')/attempts*100):null,active:a.filter(x=>n(x.attempts)>0).length,added:period==='all'?n(m.addedTotal):sum(a,'added')};
}
function competition(ms,today){
 const values=ms.map(m=>metrics(m,today));
 const defs=[['started','Новые слова в работе'],['correct','Верные ответы'],['completed','Слов закреплено или повторено'],['accuracy','Точность ответов'],['active','Дней с занятиями'],['added','Добавлено слов']];
 return '<div class="cj-tabs">'+[['day','Сегодня'],['week','Неделя'],['all','Всё время']].map(([k,t])=>'<button class="'+(period===k?'':'alt')+'" onclick="clubJournalPeriod(\''+k+'\')">'+t+'</button>').join('')+'</div>'+defs.map(([k,label])=>{
 const max=Math.max(1,...values.map(v=>v[k]??0)),leaders=values.filter(v=>v[k]===max).length;
 return '<div class="cj-metric"><div class="cj-metric-title">'+label+'</div>'+ms.map((m,i)=>{const v=values[i][k];return '<div class="cj-score"><span class="cj-score-name" title="'+esc(m.name)+'">'+esc(m.name)+'</span><div class="cj-track"><i style="width:'+(v==null?0:100*v/(k==='accuracy'?100:max))+'%;background:'+col(i)+'"></i></div><b>'+(v==null?'—':num(v)+(k==='accuracy'?'%':''))+(v>0&&v===max&&leaders===1?' ♛':'')+'</b></div>'}).join('')+'</div>'
 }).join('')+'<p class="cj-note">Неделя начинается в понедельник. Даты по Москве. Старые поступления учитываются за всё время; точные даты их добавления неизвестны.</p>';
}
function chart(ms,today){
 const days=Array.from({length:14},(_,i)=>dateShift(today,i-13));
 const series=ms.map(m=>days.map(d=>sum(m.days.filter(x=>x.activity_date<=d),'started')));
 const max=Math.max(1,...series.flat()),X=i=>35+i*445/13,Y=v=>153-v*125/max;
 const lines=series.map((a,i)=>'<polyline points="'+a.map((v,j)=>X(j)+','+Y(v)).join(' ')+'" fill="none" stroke="'+col(i)+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>'+a.map((v,j)=>'<circle cx="'+X(j)+'" cy="'+Y(v)+'" r="2.8" fill="'+col(i)+'"><title>'+esc(ms[i].name)+': '+num(v)+' · '+dateLabel(days[j])+'</title></circle>').join('')).join('');
 return '<svg class="cj-chart" viewBox="0 0 510 185" role="img" aria-label="Динамика количества разных слов с ответами за последние 14 дней"><g stroke="#d8cbb1" stroke-dasharray="3 4">'+[0,.25,.5,.75,1].map(f=>'<line x1="35" y1="'+Y(f*max)+'" x2="480" y2="'+Y(f*max)+'"/>').join('')+'</g><g fill="#75694f" font-size="10">'+[0,.5,1].map(f=>'<text x="27" y="'+(Y(f*max)+3)+'" text-anchor="end">'+Math.round(f*max)+'</text>').join('')+[0,4,9,13].map(i=>'<text x="'+X(i)+'" y="174" text-anchor="middle">'+dateLabel(days[i])+'</text>').join('')+'</g>'+lines+'</svg><div class="cj-legend">'+ms.map((m,i)=>'<span><i class="cj-dot" style="background:'+col(i)+'"></i>'+memberName(m)+'</span>').join('')+'</div><p class="cj-note">Накопительное число разных слов, по которым сохранён хотя бы один ответ. Не включает простое открытие карточки.</p>';
}
function goals(ms,total){
 const count=ms.reduce((s,m)=>s+started(m),0), mastered=ms.reduce((s,m)=>s+n(m.stages?.mastered),0);
 const target=[100,250,500,1000,2500,5000].find(x=>x>count)||Math.ceil((count+1)/1000)*1000;
 const learnTarget=[25,50,100,250,500,1000].find(x=>x>mastered)||Math.ceil((mastered+1)/500)*500;
 const seal=[['✦','Первая глава',count>=10],['❧','100 слов в работе',count>=100],['♜','250 слов в работе',count>=250],['★','25 освоено',mastered>=25]];
 return '<div class="cj-goals"><div class="cj-goal"><b>Следующая общая глава</b><div class="cj-number">'+num(count)+' <small>/ '+num(target)+'</small></div>'+bar(count,target,'#48765d')+'<p>Ещё '+num(target-count)+' слов до новой печати!</p></div><div class="cj-goal"><b>Золотая полка знаний</b><div class="cj-number">'+num(mastered)+' <small>/ '+num(learnTarget)+'</small></div>'+bar(mastered,learnTarget,'#ad8759')+'<p>Слова, хорошо освоенные участниками.</p></div></div><p class="cj-note">Суммируем личный вклад: одно слово, изученное двумя людьми, считается дважды.</p><div class="cj-seals">'+seal.map(([i,t,ok])=>'<div class="cj-seal '+(ok?'unlocked':'')+'"><b>'+i+'</b>'+t+'<br>'+(ok?'Получено':'Впереди')+'</div>').join('')+'</div>';
}
function chronicle(ms){
 const events=[];for(const m of ms)for(const d of m.days){
 if(n(d.added))events.push({d:d.activity_date,m,i:'✎',t:'пополнил(а) библиотеку',s:num(d.added)+' новых слов'});
 if(n(d.attempts))events.push({d:d.activity_date,m,i:'❧',t:'занимался(-ась)',s:num(d.practiced)+' разных слов · '+num(d.correct)+' верных ответов'});
 if(n(d.completed))events.push({d:d.activity_date,m,i:'★',t:'закрепил(а) или повторил(а) слова',s:num(d.completed)+' слов'});
 }
 events.sort((a,b)=>b.d.localeCompare(a.d));
 return events.length?events.slice(0,14).map(e=>'<div class="cj-event"><span class="cj-event-icon">'+e.i+'</span><div><b>'+esc(e.m.name)+'</b> '+e.t+'<small>'+e.s+' · '+dateLabel(e.d)+'</small></div></div>').join(''):'<p class="cj-empty">Первая страница хроники ещё чиста. Начните урок — и история оживёт.</p>';
}
const old=renderClub;
renderClub=function(m){
 if(!club||!cloudUser){old(m);return}
 const k=cloudUser.id+'|'+club.id;
 if(key!==k){key=k;data=null;error='';fetched=0;busy=false}
 if(!data){old(m);m.querySelector('.club-dashboard')?.insertAdjacentHTML('afterbegin','<p role="status">'+esc(error?'Расширенная статистика недоступна: '+error:'Открываем читательские формуляры…')+'</p>');if(!error)refresh();return}
 const ms=data.members.slice().sort((a,b)=>String(a.id).localeCompare(String(b.id))),total=n(data.total),today=data.today;
 const leader=(key,p)=>{const vals=ms.map(x=>key==='started'?started(x):n(x.stages?.[key]));const v=key==='started'?started(p):n(p.stages?.[key]);return v>0&&v===Math.max(...vals)&&vals.filter(x=>x===v).length===1};
 const cards=ms.map((p,i)=>'<div class="cj-duelist" style="--member:'+col(i)+'"><div class="cj-duel-name"><span class="cj-avatar">'+esc((p.name||'?')[0].toUpperCase())+'</span>'+memberName(p)+'</div><div class="cj-duel-number '+(leader('started',p)?'cj-winning':'')+'">'+num(started(p))+(leader('started',p)?'<sup>✦</sup>':'')+'</div><span>начато из '+num(total)+'</span><div class="cj-duel-mastered '+(leader('mastered',p)?'cj-winning':'')+'">'+num(p.stages?.mastered)+' <small>освоено</small></div></div>').join('');
 const ordered=ms.slice().sort((a,b)=>started(b)-started(a)),gap=ordered.length>1?started(ordered[0])-started(ordered[1]):0;
 const race='<div class="cj-race">'+cards+'</div><div class="cj-race-track">'+ms.map((p,i)=>'<div class="cj-lane" style="--member:'+col(i)+'"><i style="width:'+(total?100*started(p)/total:0)+'%"></i><span style="left:'+Math.min(96,total?100*started(p)/total:0)+'%">❧</span></div>').join('')+'</div><p class="cj-race-caption">'+(ordered.length<2?'Первая читательская гонка начинается!':gap?esc(ordered[0].name)+' впереди на '+num(gap)+' слов. Следующая страница может всё изменить!':'Пока ничья. Кто первым перелистнёт страницу?')+'</p>';
 const stageRows=stages.map(([k,l,c])=>'<div class="cj-stage" style="--members:'+Math.max(1,ms.length)+'"><span><i class="cj-dot" style="background:'+c+'"></i>'+esc(l)+'</span>'+ms.map((p,i)=>{const v=n(p.stages?.[k]),vals=ms.map(x=>n(x.stages?.[k])),best=k==='new'?Math.min(...vals):Math.max(...vals),win=ms.length>1&&v===best&&vals.filter(x=>x===best).length===1;return '<span class="'+(win?'cj-row-leader':'')+'" style="--member:'+col(i)+'">'+num(v)+(win?' <small>✦</small>':'')+'</span>'}).join('')+'</div>').join('');
 const section=(title,body,kicker='')=>'<section class="cj-section"><span class="cj-ribbon" aria-hidden="true"></span>'+(kicker?'<div class="cj-kicker">'+kicker+'</div>':'')+'<h2>'+title+'</h2>'+body+'</section>';
 m.innerHTML='<div class="club-journal"><section class="cj-section cj-hero"><div class="cj-header"><div><div class="cj-kicker">Общая библиотека · '+ms.length+' читателя</div><h1>Клуб</h1><p>Учитесь вместе. Соревнуйтесь в знаниях. Пополняйте общую библиотеку.</p></div>'+doodle+'</div></section>'+
 section('Читательские формуляры',race+'<div class="cj-stage" style="--members:'+Math.max(1,ms.length)+'"><span>Стадия</span>'+ms.map(p=>'<span>'+esc(p.name)+'</span>').join('')+'</div>'+stageRows,'I · Ваши страницы')+
 section('Турнир читателей',competition(ms,today),'II · Кто сегодня зачитался?')+
 section('История читателей',chart(ms,today),'III · Линии на полях')+
 section('Совместные главы',goals(ms,total),'IV · Клубные печати')+
 section('Хроника клуба',chronicle(ms),'V · Записи на полях')+
 '<section class="cj-section"><div class="cj-header"><div><h2>Общий словарь</h2><p>'+num(total)+' слов · каждый учит в своём темпе</p></div><div class="cj-actions"><button onclick="go(\'words\')">Открыть словарь</button><button class="alt" onclick="startDaily()">Начать мой урок</button></div></div><details class="cj-invite"><summary>Приглашение в клуб</summary><input id="inviteLink" readonly value="'+esc(inviteLink())+'"><button class="alt" onclick="copyInvite()">Копировать ссылку</button></details><div class="cj-footer"><p id="cloudStatus" role="status" class="cj-note">'+esc(error||'Статистика клуба загружена')+'</p><button class="ghost" onclick="clubJournalRefresh()">Обновить</button></div></section></div>';
 if(Date.now()-fetched>15000&&!error)refresh();
};
const priorSync=syncClubView;syncClubView=async function(){await priorSync();if(page==='club')refresh(true)};
})();
