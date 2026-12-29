let adminData=null,adminLoading=false,adminError='',adminUid='';
function adminAllowed(){return !!club&&club.owner_id===cloudUser?.id}
libraryFlow.around("admin/dashboard:admin-navigation",(adminNavBefore)=>function(){adminNavBefore();document.querySelector('.admin-shortcut')?.remove();if(adminAllowed())$('nav').insertAdjacentHTML('afterend','<button class="admin-shortcut '+(page==='admin'?'active':'')+'" onclick="go(\'admin\')" title="Администрирование" aria-label="Администрирование"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V5M4 19h16M8 15v-4m5 4V7m5 8v-6"/><path d="M7 6h2"/></svg></button>')});
libraryFlow.around("admin/dashboard:admin-route",(adminGoBefore)=>function(p){if(p==='admin'&&!adminAllowed())return;adminGoBefore(p);if(p==='admin')refreshAdmin()});
async function refreshAdmin(){
 if(!adminAllowed()||adminLoading)return;
 const uid=cloudUser.id;adminLoading=true;adminError='';if(adminUid!==uid)adminData=null;
 if(page==='admin')render();
 try{const data=unwrap(await cloud.rpc('library_admin_summary'));if(cloudUser?.id!==uid)return;adminData=data;adminUid=uid}
 catch(e){adminError=e.message}finally{adminLoading=false;if(page==='admin'&&cloudUser?.id===uid)render()}
}
/* One-off repair of the owner's own streak; existing authenticated personal-state
   sync persists only the date, never a lesson, journal event or award. */
let streakRepairOwner='',streakRepairBusy=false,streakRepairMessage='';
function adminStreakRepair(){
 if(!cloudUser?.id||!cloudReady||!adminAllowed())return '';
 const status=streakRepairOwner===cloudUser.id&&streakRepairMessage?'<p role="status" class="admin-note">'+esc(streakRepairMessage)+'</p>':'';
 if(streakRepairBusy||!libraryPersonalStreak.canRestore(state,localDay(),localDay))return status;
 return status+'<section style="margin:16px 0"><h2>Восстановление серии · 26 декабря</h2><p class="admin-note">Одноразовое восстановление личной серии. Ответы, слова, дневная цель и награды не изменятся.</p><button type="button" onclick="restorePersonalStreak26()">Зачесть 26 декабря</button></section>';
}
async function restorePersonalStreak26(){
 if(!cloudUser?.id||!cloudReady||!adminAllowed()||page!=='admin'||streakRepairBusy||!libraryPersonalStreak.canRestore(state,localDay(),localDay))return false;
 if(!confirm('Зачесть 26 декабря только для твоей личной серии?'))return false;
 const uid=cloudUser.id,previous=state.streakProtectedDay,had=Object.prototype.hasOwnProperty.call(state,'streakProtectedDay');
 streakRepairOwner=uid;streakRepairBusy=true;streakRepairMessage='Сохраняем восстановленный день…';
 state.streakProtectedDay=libraryPersonalStreak.date;
 try{
  save();
 }catch(e){
  if(had)state.streakProtectedDay=previous;else delete state.streakProtectedDay;
  streakRepairMessage='Не удалось сохранить день на устройстве. Попробуй ещё раз.';
  streakRepairBusy=false;
  if(cloudUser?.id===uid&&page==='admin')render();
  return false;
 }
 if(cloudUser?.id===uid&&page==='admin')render();
 try{
  await flushCloud();
  if(cloudUser?.id===uid)streakRepairMessage=libraryPersonalStreak.has(state)?'26 декабря зачтено. Личная серия восстановлена.':'День сохранён на устройстве; дождись синхронизации.';
 }catch(e){
  if(cloudUser?.id===uid)streakRepairMessage='26 декабря зачтено на устройстве. Синхронизация продолжится при подключении к сети.';
 }finally{
  streakRepairBusy=false;
  if(cloudUser?.id===uid&&page==='admin')render();
 }
 return true;
}
function adminMoney(input,cached,output){return (Math.max(0,input-cached)*.15+cached*.003+output*.6)/1000000}
function adminChangeRegister(){
 const rows=typeof libraryChangeLog==='undefined'?[]:libraryChangeLog;
 const groups=new Map();
 for(const x of rows.slice().sort((a,b)=>b.at.localeCompare(a.at))){
 const date=new Date(x.at),day=date.toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',year:'numeric'}),time=date.toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 if(!groups.has(day))groups.set(day,[]);
 groups.get(day).push('<div style="display:grid;grid-template-columns:66px minmax(0,1fr);gap:10px;padding:8px 0;border-bottom:1px solid #d5c6a9"><time style="font-size:12px;color:#756b59" datetime="'+esc(x.at)+'">'+time+'</time><div>'+esc(x.text)+' <a style="font-size:12px;white-space:nowrap" href="https://github.com/MariGrizzzly/the-English-word-library/commit/'+esc(x.sha)+'" target="_blank" rel="noopener noreferrer" title="'+esc(x.original||'')+'">↗</a>'+((x.related||[]).length?' <details style="font-size:12px;margin-top:4px"><summary>Ещё '+x.related.length+' технических сохранений</summary>'+x.related.map(y=>'<div><time>'+new Date(y.at).toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow'})+'</time> <a href="https://github.com/MariGrizzzly/the-English-word-library/commit/'+esc(y.sha)+'" target="_blank" rel="noopener noreferrer">Коммит ↗</a></div>').join('')+'</details>':'')+'</div></div>');
 }
 const notes=typeof libraryChangeNotes==='undefined'?{}:libraryChangeNotes;
 const entries=[...groups].map(([day,items])=>{
  const note=notes[day];
  const body=items.join('');
  const details=note?'<p style="margin:6px 0">'+esc(note)+'</p><details><summary style="cursor:pointer">Подробнее</summary>'+body+'</details>':body;
  return '<article style="padding:14px 0;border-bottom:1px solid #d5c6a9"><strong>'+esc(day)+'</strong>'+details+'</article>';
 });
 return '<section style="margin:22px 0"><h2>Реестр изменений</h2>'+entries.join('')+'</section>';
}
function renderAdmin(m){
 if(!adminAllowed()){m.innerHTML='<section class="page"><p>Раздел доступен только владельцу клуба.</p></section>';return}
 const d=adminUid===cloudUser.id?adminData:null;
 let h='<section class="page admin-page"><div class="admin-heading"><div><div class="eyebrow">LIBRARY MANAGEMENT</div><h1 class="page-title">Администрирование</h1></div><button class="alt" onclick="refreshAdmin()" '+(adminLoading?'disabled':'')+'>Обновить</button></div>';
 h+=adminStreakRepair()+adminChangeRegister();
 if(adminError)h+='<p role="status">'+esc(adminError)+'</p>';
 if(!d){m.innerHTML=h+'<p>'+(adminLoading?'Загружаем данные…':'Нажми «Обновить», чтобы загрузить статистику.')+'</p></section>';return}
 const members=d.members||[],events=d.events||[],sum=(rows,k)=>rows.reduce((n,x)=>n+(Number(x[k])||0),0),input=sum(events,'input_tokens'),cached=sum(events,'cached_tokens'),output=sum(events,'output_tokens'),requests=sum(members,'requests_month'),logged=sum(events,'requests'),today=sum(members,'requests_today'),cost=adminMoney(input,cached,output),num=n=>Number(n||0).toLocaleString('ru-RU');
 const metric=(label,value,sub='')=>'<div class="admin-metric"><small>'+esc(label)+'</small><strong>'+esc(String(value))+'</strong>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div>';
 h+='<div class="admin-metrics">'+metric('Участники',members.length)+metric('Общий словарь',d.words)+metric('Запросы сегодня',today,'Лимит 80 на участника')+metric('Запросы за месяц',requests)+'</div><h2>Активность участников</h2><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Участник</th><th>Последняя синхронизация</th><th>Ответы за 30 дней</th><th>Освоено</th><th>ИИ сегодня / месяц</th></tr></thead><tbody>'+members.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.last_sync?new Date(x.last_sync).toLocaleString('ru-RU'):'—')+'</td><td>'+num(x.answers_30d)+'</td><td>'+num(x.mastered)+' / '+num(d.words)+'</td><td>'+num(x.requests_today)+' / '+num(x.requests_month)+'</td></tr>').join('')+'</tbody></table></div><h2>DeepSeek · текущий месяц</h2><div class="admin-metrics">'+metric('Входящие токены',num(input))+metric('Из кеша',num(cached))+metric('Исходящие токены',num(output))+metric('Оценка стоимости','$'+cost.toFixed(4),'По базовому тарифу; до $'+(cost*2).toFixed(4)+' по двойному')+'</div><p class="admin-note">Токены учитываются с момента подключения журнала. Запросов с записью в новом журнале: '+logged+' из '+requests+'. Сумма ориентировочная, не счёт DeepSeek.</p>';
 const labels={pack:'Тематические наборы',sort:'Сортировка слов',chat:'Чат',lookup:'Перевод слова',bank:'Банк упражнений',contexts:'Примеры',exercise:'Генерация задания',grade:'Проверка / перевод'};
 h+='<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Функция</th><th>Запросы</th><th>Успешные HTTP</th><th>Токены</th><th>Оценка, $</th></tr></thead><tbody>'+events.map(x=>'<tr><td>'+esc(labels[x.mode]||x.mode)+'</td><td>'+num(x.requests)+'</td><td>'+num(x.successful)+'</td><td>'+num(Number(x.input_tokens)+Number(x.output_tokens))+'</td><td>'+adminMoney(Number(x.input_tokens),Number(x.cached_tokens),Number(x.output_tokens)).toFixed(4)+'</td></tr>').join('')+'</tbody></table></div>';
 const dayMap=new Map((d.days||[]).map(x=>[x.day,Number(x.requests)])),days=Array.from({length:30},(_,i)=>{const a=new Date();a.setUTCDate(a.getUTCDate()-29+i);const day=a.toISOString().slice(0,10);return {day,n:dayMap.get(day)||0}}),max=Math.max(1,...days.map(x=>x.n));
 h+='<h2>Запросы к ИИ за 30 дней</h2><div class="admin-chart">'+days.map(x=>'<div title="'+esc(x.day+': '+x.n)+'" aria-label="'+esc(x.day+': '+x.n)+'"><i style="height:'+100*x.n/max+'%"></i></div>').join('')+'</div><div class="admin-chart-labels"><span>'+days[0].day.slice(5)+'</span><span>Сегодня</span></div><p class="admin-note">Дни и месяцы в журнале считаются по UTC. Последняя синхронизация не означает точное время посещения. Переписки и тексты ответов в админке не показываются.</p><a href="https://platform.deepseek.com/usage" target="_blank" rel="noopener noreferrer">Официальный биллинг DeepSeek ↗</a></section>';
 m.innerHTML=h;
}

