(function(){
const moscowDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'});
const definitions=[], add=(scope,id,title,condition,target,value,retro=false)=>definitions.push({scope,id:'ordinary-'+scope+'-'+id,title,condition,target,value,retro});
const n=x=>Number(x)||0, dates=a=>[...new Set(a)].sort(), day=t=>moscowDay.format(t), group=(a,k)=>{const m=new Map();for(const x of a){const key=k(x);if(!m.has(key))m.set(key,[]);m.get(key).push(x)}return [...m.values()]};
const streak=a=>{let best=0,last=0,run=0;for(const d of dates(a)){const t=Date.parse(d);run=t-last===86400000?run+1:1;best=Math.max(best,run);last=t}return best};
const days=(c,k)=>group((c.events||[]).filter(e=>e.kind===k),e=>day(Date.parse(e.occurred_at)));
const joint=(c,k)=>days(c,k).filter(a=>new Set(a.map(e=>e.user_id)).size===2);
const milestones=[3,5,7,10,14,21,30,45,60,75,100,150,200,365], names=['Подозрительная дисциплина','Вошли во вкус','Семь глав','А ведь втянулись','Это уже серьёзно','Дело привычки','Месяц с английским','Упорство в твёрдом переплёте','Два месяца без отговорок','Машины саморазвития','Железные леди','Феноменальное упорство','Английский как образ жизни','Год в одной прекрасной истории'];
// Scan contexts are immutable snapshots. A late answer creates a new context.
const streaks=new WeakMap();
function answerStreak(c,scope){
 let result=streaks.get(c);
 if(!result){
  const groups=days(c,'answer');
  const calendar=groups.map(g=>day(Date.parse(g[0].occurred_at)));
  result={p:streak(calendar),c:streak(calendar.filter((_,i)=>new Set(groups[i].map(e=>e.user_id)).size===2))};
  streaks.set(c,result);
 }
 return result[scope];
}
for(const scope of ['p','c'])milestones.forEach((v,i)=>add(scope,'streak'+v,names[i],v+' дней занятий подряд'+(scope==='c'?' у обеих':''),v,c=>answerStreak(c,scope)));
for(const scope of ['p','c']){[[10,'Уже не новички'],[50,'Золотой фонд'],[250,'Без словаря, пожалуйста'],[500,'Интеллектуальная империя']].forEach(([v,t])=>add(scope,'mastered'+v,t,'Освоить '+v+' слов'+(scope==='c'?' на двоих':''),v,c=>c.mastered,true));[[1000,'Тысяча историй'],[2500,'Национальная библиотека']].forEach(([v,t])=>add(scope,'started'+v,t,'Начать '+v+' разных слов'+(scope==='c'?' на двоих':''),v,c=>c.unique));[[1000,'Британская угроза'],[5000,'Интеллектуальный альянс'],[10000,'Оксфорд нервничает']].forEach(([v,t])=>add(scope,'correct'+v,t,v+' правильных ответов'+(scope==='c'?' на двоих':''),v,c=>(c.events||[]).filter(e=>e.kind==='answer'&&e.payload.correct===true).length));}
[[1,'Сестринский заговор'],[10,'Семейный подряд'],[25,'На одной волне'],[50,'Двойная угроза'],[100,'Семейное предприятие']].forEach(([v,t])=>add('c','joint'+v,t,v+' совместных дней с выполненной дневной целью',v,c=>joint(c,'goal').length));
add('c','perfectweek','Идеальная неделя','Обе выполняли дневную цель семь дней подряд',7,c=>streak(joint(c,'goal').map(g=>day(Date.parse(g[0].occurred_at)))));
add('c','perfectmonth','Идеальный месяц','Обе выполняли дневную цель каждый день календарного месяца',1,c=>{const d=joint(c,'goal').map(g=>day(Date.parse(g[0].occurred_at)));return group(d,x=>x.slice(0,7)).some(a=>{const [y,m]=a[0].split('-').map(Number);return a.length===new Date(Date.UTC(y,m,0)).getUTCDate()})?1:0});
for(const scope of ['p','c'])[[10,'Лексическая спецоперация'],[50,'Сопротивление бесполезно']].forEach(([v,t])=>add(scope,'recovery'+v,t,'Верно ответить на '+v+' разных слов после ранее допущенной ошибки',v,c=>{const events=(c.events||[]).filter(e=>e.kind==='answer').sort((a,b)=>Date.parse(a.occurred_at)-Date.parse(b.occurred_at)),failed=new Set(),fixed=new Set();for(const e of events){const k=e.user_id+'|'+e.payload.word_id;if(e.payload.correct===false)failed.add(k);if(e.payload.correct===true&&failed.has(k)&&e.payload.assisted===false)fixed.add(k)}return fixed.size}));
for(const scope of ['p','c'])[[3,'Предлоги под контролем'],[20,'Грамматический переворот']].forEach(([v,t])=>add(scope,'grammar'+v,t,'Самостоятельно верно применить '+v+' разных грамматических правил'+(scope==='c'?' на двоих':''),v,c=>new Set((c.events||[]).filter(e=>e.kind==='grammar_answer'&&e.payload.correct===true&&['write','fix','review'].includes(e.payload.mechanic)).map(e=>e.user_id+'|'+e.payload.rule_id)).size));
add('c','doublegoal','Ударный дуэт','Обе выполнили двойную дневную цель в один день',1,c=>joint(c,'double_goal').length);
for(const [v,t] of [[100,'Две стороны одной страницы'],[250,'Семейное достояние'],[500,'Английский у нас семейное']])add('c','sharedmaster'+v,t,'Обе освоили '+v+' одинаковых слов',v,c=>c.sharedMastered||0,true);
for(const a of definitions.filter(x=>x.id.includes('-recovery'))){a.condition='Исключить '+a.target+' проблемных слов из книги ошибок'+(a.scope==='c'?' на двоих':'');a.value=c=>new Set((c.events||[]).filter(e=>e.kind==='error_resolved').map(e=>e.user_id+'|'+e.payload.word_id)).size}
// Rendering the collapsed shelf and expanding it share one set of totals.
for(const award of definitions){
 const compute=award.value, totals=new WeakMap();
 award.value=ctx=>{
  if(!totals.has(ctx))totals.set(ctx,compute(ctx));
  return totals.get(ctx);
 };
}
window.libraryOrdinaryCatalog=definitions;
})();