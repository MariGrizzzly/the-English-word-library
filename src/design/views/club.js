/* Club presentation. No RPC, account state, award state or history access; controllers supply calculated inputs. */
const libraryClubView=(()=>{
const colors=['#48765d','#793e62','#647b9a','#996e89','#796a45','#467e85'];


const n=x=>Math.max(0,Number(x)||0), num=x=>n(x).toLocaleString('ru-RU'), col=i=>colors[i%colors.length];
const wordForm=v=>{const x=n(v),a=x%100,b=x%10;return a>=11&&a<=14?'слов':b===1?'слово':b>=2&&b<=4?'слова':'слов'};


const dateLabel=s=>new Date(s+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'});


function bar(value,total,color){return '<div class="cj-bar"><i style="width:'+Math.min(100,total?100*n(value)/total:0)+'%;background:'+color+'"></i></div>'}


const doodle='<svg class="cj-doodle" viewBox="0 0 140 95" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M70 27Q45 13 14 25v48q31-10 56 5 25-15 56-5V25q-31-12-56 2Z M70 27v51 M20 32q25-7 43 4m-43 7q25-7 43 4m-43 7q25-7 43 4m14-22q18-11 43-4m-43 15q18-11 43-4m-43 15q18-11 43-4 M85 15l5-9 5 9 10 2-8 7 2 10-9-5-9 5 2-10-8-7Z M9 9l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></svg>';


function competition({ms,values,defs,wins,scores,period}){
 return '<div class="cj-tabs">'+[['day','Сегодня'],['week','Неделя'],['all','Всё время']].map(([k,t])=>'<button class="'+(period===k?'':'alt')+'" onclick="clubJournalPeriod(\''+k+'\')">'+t+'</button>').join('')+'</div><div class="cj-scoreline" style="--players:'+ms.length+'">'+ms.map((m,i)=>'<div style="color:'+col(i)+'"><b>'+esc(m.name)+'</b><strong>'+scores[i]+'</strong></div>').join('')+'</div><div class="cj-nominations">'+defs.map(([k,label],j)=>'<article class="cj-ticket"><div class="cj-ticket-title">'+label+'</div><div class="cj-ticket-values" style="--players:'+ms.length+'">'+ms.map((m,i)=>'<span style="color:'+col(i)+'" class="'+(wins[j]===i?'cj-ticket-winner':'')+'">'+num(values[i][k])+(wins[j]===i?' ♛':'')+'</span>').join('')+'</div><div class="cj-ticket-result">'+(wins[j]<0?'Ничья':esc(ms[wins[j]].name)+' +1')+'</div></article>').join('')+'</div><details class="cj-extra"><summary>Ещё показатели</summary>'+['accuracy','active'].map(k=>'<p><b>'+(k==='accuracy'?'Точность':'Дни занятий')+'</b> · '+ms.map((m,i)=>esc(m.name)+': '+(values[i][k]==null?'—':num(values[i][k])+(k==='accuracy'?'%':''))).join(' / ')+'</p>').join('')+'</details>';
}

function cover({date,headline,subtitle,next}){
 return '<section class="cj-cover"><div class="cj-cover-main"><div class="cj-kicker">Клуб · '+date+'</div><h1>'+headline+'</h1><p>'+subtitle+'</p><button onclick="startDaily()">Начать мой урок</button></div><div class="cj-cover-award">'+doodle+'<div class="cj-kicker">Следующая награда</div>'+(next?'<h3>'+next[2]+'</h3><p>Осталось '+next[3]+' <strong>'+num(next[0]-next[1])+'</strong> '+wordForm(next[0]-next[1])+' вместе.</p>'+bar(next[1],next[0],'#793e62'):'<h3>Коллекция собрана!</h3>')+'</div></section>';
}

function memberName(m,viewerId){return esc(m.name||'Читатель')+(m.id===viewerId?' (ты)':'')}

function chart({ms,days,series,selected,totals,lessonCounts,chartPeriod,viewerId}){
 const max=Math.max(1,...series.flat()),X=i=>35+i*445/Math.max(1,days.length-1),Y=v=>153-v*125/max;
 const ticks=[...new Set([0,Math.floor((days.length-1)/3),Math.floor((days.length-1)*2/3),days.length-1])];
 const lines=series.map((values,i)=>'<polyline points="'+values.map((v,j)=>X(j)+','+Y(v)).join(' ')+'" fill="none" stroke="'+col(i)+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>'+values.map((v,j)=>'<circle cx="'+X(j)+'" cy="'+Y(v)+'" r="'+(days[j]===selected?7:5)+'" fill="'+col(i)+'" role="button" tabindex="0" class="cj-chart-point" onclick="clubActivityDay(this.dataset.date)" data-date="'+days[j]+'"><title>'+esc(ms[i].name)+' · '+dateLabel(days[j])+': '+num(v)+' заданий, '+num(lessonCounts[i][j])+' уроков</title></circle>').join('')).join('');
 const svg='<svg class="cj-chart" viewBox="0 0 510 185" role="img" aria-label="Количество выполненных заданий по дням"><g stroke="#d8cbb1" stroke-dasharray="3 4">'+[0,.25,.5,.75,1].map(f=>'<line x1="35" y1="'+Y(f*max)+'" x2="480" y2="'+Y(f*max)+'"/>').join('')+'</g><g fill="#75694f" font-size="10">'+[0,.5,1].map(f=>'<text x="27" y="'+(Y(f*max)+3)+'" text-anchor="end">'+Math.round(f*max)+'</text>').join('')+ticks.map(i=>'<text x="'+X(i)+'" y="174" text-anchor="middle">'+dateLabel(days[i])+'</text>').join('')+'</g>'+lines+'</svg>';
 const buttons='<div class="cj-tabs">'+[['7','7 дней'],['30','30 дней'],['all','Всё время']].map(([p,label])=>'<button class="'+(chartPeriod===p?'':'alt')+'" onclick="clubActivityPeriod(\''+p+'\')">'+label+'</button>').join('')+'</div>';
 const summary='<div class="cj-activity-heading">'+(selected?'За '+dateLabel(selected):'Итого за период')+'</div><div class="cj-activity-summary">'+ms.map((m,i)=>'<div class="cj-activity-member" style="--member:'+col(i)+'"><b>'+memberName(m,viewerId)+'</b><strong>'+num(totals[i].tasks)+'</strong><span>заданий</span><p>'+num(totals[i].lessons)+' уроков · '+num(totals[i].active)+' активных дней</p></div>').join('')+'</div>';

 return buttons+svg+'<div class="cj-legend">'+ms.map((m,i)=>'<span><i class="cj-dot" style="background:'+col(i)+'"></i>'+memberName(m,viewerId)+'</span>').join('')+'</div>' +summary;
}

function goals({awards,next,newIds}){
 const art={book:'<path d="M50 32Q32 21 15 28v40q18-7 35 4 17-11 35-4V28q-17-7-35 4Zm0 0v40M22 39l20 5m-20 5 20 5m16-10 20-5m-20 15 20-5"/>',shelf:'<path d="M17 72h66M22 31h15v38H22zm19-9h16v47H41zm20 15 11-4 12 36-12 4zM25 38h9m10-8h10"/>',tower:'<path d="M20 74h60M30 74V35h40v39M25 35V23h10v7h10v-7h10v7h10v-7h10v12M44 74V55h12v19"/>',key:'<circle cx="34" cy="37" r="13"/><path d="m43 47 28 28 9-9-6-6-5 5-6-6 5-5-7-7"/>',star:'<path d="m50 17 10 23 25 3-19 17 6 25-22-13-22 13 6-25-19-17 25-3Z"/>',laurel:'<path d="M50 76C13 66 13 40 27 21M50 76c37-10 37-36 23-55M20 38q18 0 17 15-15 0-17-15m60 0q-18 0-17 15 15 0 17-15M30 61q10-12 17 5m23-5q-10-12-17 5M50 25l5 12 13 1-10 9 3 12-11-6-11 6 3-12-10-9 13-1Z"/>'};
 return (next?'<div class="cj-next-award"><span class="cj-kicker">Ближайший экслибрис · № '+next[0]+'</span><h3>'+next[1]+'</h3><div class="cj-next-count">'+num(next[4])+' / '+num(next[3])+'</div>'+bar(next[4],next[3],'#48765d')+'<p>До награды: '+num(next[3]-next[4])+' слов</p></div>':'')+'<div class="cj-collection-heading"><h3>Коллекция экслибрисов</h3><span>'+awards.filter(a=>a[4]>=a[3]).length+' / '+awards.length+'</span></div><div class="cj-album">'+awards.map(([id,title,icon,target,value,desc])=>{const ok=value>=target;return '<article class="cj-exlibris '+(ok?'is-earned':'is-locked')+(ok&&newIds.includes(id)?' is-new':'')+'"><div class="cj-exlibris-frame"><span>EX LIBRIS · '+id+'</span><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="86" height="86" rx="43" stroke-dasharray="2 4"/>'+art[icon]+'</svg><strong>'+esc(title)+'</strong><small>ENGLISH CLUB</small></div><b>'+esc(desc)+'</b><span class="cj-award-state">'+(ok?(newIds.includes(id)?'✦ Новая награда <button class="alt" onclick="libraryAwardOpen(\''+id+'\')">Посмотреть</button>':'✦ В коллекции'):num(value)+' / '+num(target))+'</span></article>'}).join('')+'</div><p class="cj-note">Общие цели складывают личный вклад каждого участника.</p>';
}

function chronicle(events){
 return events.length?events.slice(0,14).map(e=>'<div class="cj-event"><span class="cj-event-icon">'+e.i+'</span><div><b>'+esc(e.m.name)+'</b> '+e.t+'<small>'+e.s+'</small><small>'+dateLabel(e.d)+(e.clock?' · '+esc(e.clock):' · время не записано')+'</small></div></div>').join('')+'<p class="cj-note">Время по Москве. Записи объединяют активность за день; длительность отдельных уроков ранее не сохранялась.</p>':'<p class="cj-empty">Первая страница хроники ещё чиста. Начните урок — и история оживёт.</p>';
}

function layout({ms,total,leader,gap,stageRowsModel,viewerId,coverHtml,competitionHtml,chartHtml,goalsHtml,chronicleHtml,invite,error}){
 const race='<div class="cj-bookmarks">'+ms.map((p,i)=>{const x=total?100*p.started/total:0,y=total?100*p.mastered/total:0;return '<div class="cj-bookmark-row" style="--member:'+col(i)+'"><div class="cj-bookmark-head"><b>'+memberName(p,viewerId)+'</b><span>● <b>'+num(p.started)+'</b> начато · ◆ <b>'+num(p.mastered)+'</b> освоено</span></div><div class="cj-bookmark-line"><i style="width:'+x+'%"></i><span class="cj-pin cj-pin-start" style="left:'+x+'%" title="Начато: '+num(p.started)+'"></span><span class="cj-pin cj-pin-master" style="left:'+y+'%" title="Освоено: '+num(p.mastered)+'"></span></div></div>'}).join('')+'<div class="cj-bookmark-scale"><span>0</span><span>'+num(total)+' '+wordForm(total)+'</span></div></div><p class="cj-race-caption">'+(ms.length<2?'Твоя читательская гонка начинается!':gap?esc(leader)+' впереди на '+num(gap)+' '+wordForm(gap)+'.':'Пока ничья!')+'</p>';
 const stageRows=stageRowsModel.map(({label,color,entries})=>'<div class="cj-stage" style="--members:'+Math.max(1,ms.length)+'"><span><i class="cj-dot" style="background:'+color+'"></i>'+esc(label)+'</span>'+entries.map(({value,win},i)=>'<span class="'+(win?'cj-row-leader':'')+'" style="--member:'+col(i)+'">'+num(value)+(win?' <small aria-label="Лидер">♛</small>':'')+'</span>').join('')+'</div>').join('');
 const section=(title,body,kicker='')=>'<section class="cj-section"><span class="cj-ribbon" aria-hidden="true"></span>'+(kicker?'<div class="cj-kicker">'+kicker+'</div>':'')+'<h2>'+title+'</h2>'+body+'</section>';
 return '<div class="club-journal">'+coverHtml+
 section('Читательские формуляры',race+'<div class="cj-stage" style="--members:'+Math.max(1,ms.length)+'"><span>Стадия</span>'+ms.map(p=>'<span>'+esc(p.name)+'</span>').join('')+'</div>'+stageRows,'I · Ваши страницы')+
 section('Турнир читателей',competitionHtml,'II · Кто сегодня зачитался?')+
 section('Активность клуба',chartHtml,'III · Каждый день новая страница')+
 section('Совместные главы',goalsHtml,'IV · Клубные печати')+'<div id="awardShelves" style="display:contents"></div>'+
 section('Хроника клуба',chronicleHtml,'V · Записи на полях')+
 '<section class="cj-section"><div class="cj-header"><div><h2>Общий словарь</h2><p>'+num(total)+' слов · каждый учит в своём темпе</p></div><div class="cj-actions"><button onclick="go(\'words\')">Открыть словарь</button><button class="alt" onclick="startDaily()">Начать мой урок</button></div></div><details class="cj-invite"><summary>Приглашение в клуб</summary><input id="inviteLink" readonly value="'+esc(invite)+'"><button class="alt" onclick="copyInvite()">Копировать ссылку</button></details><div class="cj-footer"><p id="cloudStatus" role="status" class="cj-note">'+esc(error||'Статистика клуба загружена')+'</p><button class="ghost" onclick="clubJournalRefresh()">Обновить</button></div></section></div>';
}

function loading(error){
 return '<section class="page cj-section"><div class="cj-kicker">Читательский клуб</div><h1 class="page-title">Клуб</h1><p role="status">'+esc(error?'Не удалось загрузить статистику: '+error:'Открываем читательские формуляры…')+'</p>'+(error?'<button class="alt" onclick="clubJournalRefresh()">Повторить</button>':'')+'</section>';
}

 const shell=(body)=>'<h2 class="home-club-kicker"><span class="home-club-emblem" aria-hidden="true">✦</span> &nbsp; ENGLISH CLUB</h2>'+body+'<button onclick="go(\'club\')">Открыть клуб →</button>';

function homeLoading(error){
 return shell('<p class="home-club-caption">'+(error?'Не удалось загрузить хронику.':'Открываем страницы клуба…')+'</p>');
}

function homePreview({headline,detail,daily,leading}){
 const art=(crown)=>'<svg class="home-club-art" viewBox="0 0 60 56" width="52" height="48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M30 23Q18 16 5 21v27q13-5 25 1 12-6 25-1V21q-13-5-25 2Zm0 0v26M10 27l14 3m-14 4 14 3m12-7 14-3m-14 10 14-3"/>'+(crown?'<path fill="#d9b76e" d="m18 5 7 5 5-7 5 7 7-5-3 12H21Z"/>':'<path d="m30 4 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>')+'</svg>';
 return shell('<div style="display:grid;grid-template-columns:minmax(0,1fr) 52px;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #bca987;color:#304735"><div><div class="home-club-kicker">БИТВА НЕДЕЛИ</div><strong style="display:block;font:600 19px Georgia;margin:5px 0">'+headline+'</strong><p class="home-club-caption" style="margin:0">'+detail+'</p></div>'+art(leading)+'</div><div style="display:grid;grid-template-columns:26px minmax(0,1fr);gap:8px;align-items:start;padding:7px 0"><span aria-hidden="true" style="font-size:24px;color:#846a43">✎</span><div><p class="cj-chronicle-line" style="margin:5px 0;font-size:14px;color:#304735">'+daily+'</p></div></div>');
}
 return Object.freeze({competition,cover,chart,goals,chronicle,layout,loading,homeLoading,homePreview});
})();
