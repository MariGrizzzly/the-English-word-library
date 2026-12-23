(function(){
const C=window.librarySecretCatalog, by=id=>C.catalog.find(a=>a.id===id);
const dayFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'});
const clockFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const any=(a,p)=>a.some(p), n=x=>Number(x)||0, time=x=>Date.parse(x.occurred_at);
const dates=new WeakMap(), grouped=new WeakMap();
function date(x){
 if(!dates.has(x))dates.set(x,dayFormat.format(time(x)));
 return dates.get(x);
}
const minute=x=>{const s=clockFormat.format(time(x)).split(':');return +s[0]*60 + +s[1]};
const ev=(c,k)=> (c.events||[]).filter(x=>x.kind===k), completed=c=>(c.events||[]).filter(x=>['daily_complete','grammar_complete','practice_complete','listening_complete'].includes(x.kind));
const pairs=(c,p)=>{const a=completed(c);return a.some((x,i)=>a.slice(i+1).some(y=>x.user_id!==y.user_id&&date(x)===date(y)&&p(x,y)))};
const groups=a=>{if(grouped.has(a))return grouped.get(a);const m=new Map();for(const x of a){const k=date(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)}const result=[...m.values()];grouped.set(a,result);return result};
const both=(c,p)=>any(groups(c.events||[]),g=>{const m=new Map();for(const x of g){if(!m.has(x.user_id))m.set(x.user_id,[]);m.get(x.user_id).push(x)}return m.size===2&&p(...m.values())});
const replace=(id,title,condition,desc,test)=>{const a=by(id);if(!a)throw Error(id);Object.assign(a,{title,condition,desc,test,journal:true})};
const personal=[
['p-learn0-5','Отдел кадров','Завершить урок дня и грамматическую главу в один день','У английского сегодня появился полноценный сотрудник',c=>any(groups(c.events||[]),g=>g.some(x=>x.kind==='daily_complete')&&g.some(x=>x.kind==='grammar_complete'))],
['p-learn0-6','Тихий час отменяется','Завершить урок дня между 13:00 и 14:00','Обеденный сон проиграл в честной борьбе',c=>any(ev(c,'daily_complete'),x=>minute(x)>=780&&minute(x)<840)],
['p-learn0-7','Завтрак с королевой','Завершить грамматическую главу до 9:00','Даже чай не успел остыть',c=>any(ev(c,'grammar_complete'),x=>minute(x)<540)],
['p-learn0-8','Здесь был редактор','Завершить урок с 10 или более заданиями без ошибок','Красную ручку можно убрать обратно в ящик',c=>any(ev(c,'daily_complete'),x=>n(x.payload.attempts)>=10&&x.payload.mistakes===0)],
['p-learn0-9','Три стула','Завершить три разных вида занятий за день','Как ты умудряешься сидеть сразу на трёх стульях?',c=>any(groups(completed(c)),g=>new Set(g.map(x=>x.kind)).size>=3)],
['p-learn1-5','Не та дверь','После отказа от аудирования завершить обычную тренировку в тот же день','Уши взяли отпуск, остальные органы продолжают работать',c=>any(groups(c.events||[]),g=>g.some(x=>x.kind==='audio_unavailable')&&g.some(x=>x.kind==='practice_complete'))],
['p-learn1-6','Предлог для встречи','Дать верные ответы по трём разным грамматическим правилам за день','Вот теперь у вас есть предлог встретиться снова',c=>any(groups(ev(c,'grammar_answer')),g=>new Set(g.filter(x=>x.payload.correct&&x.payload.mechanic!=='intro').map(x=>x.payload.rule_id)).size>=3)],
['p-learn1-7','Субтитры в отставку','Завершить аудирование без ошибок и пропусков','Субтитры подали заявление по собственному желанию',c=>any(ev(c,'listening_complete'),x=>n(x.payload.words)>=5&&x.payload.correct===x.payload.words&&!x.payload.skipped)],
['p-learn1-8','Словарный пируэт','Завершить тренировку написания и диктант в один день','Сначала руками, потом ушами. Или наоборот',c=>any(groups(ev(c,'practice_complete')),g=>g.some(x=>x.payload.mode===3)&&g.some(x=>x.payload.mode===7))],
['p-learn1-9','Точка с запятой','Завершить урок в минуту 59 любого часа','Ещё минута, и это была бы совсем другая история',c=>any(ev(c,'daily_complete'),x=>minute(x)%60===59)],
['p-learn2-5','Незваный гость','Завершить урок ровно в полдень по Москве','Английский пришёл на обед без приглашения',c=>any(ev(c,'daily_complete'),x=>minute(x)===720)],
['p-learn2-6','Книжный экспресс','Завершить урок с 10 заданиями или больше менее чем за пять минут','Проводник ещё не успел проверить билеты',c=>any(ev(c,'daily_complete'),x=>n(x.payload.attempts)>=10&&time(x)-n(x.payload.started_at)>0&&time(x)-n(x.payload.started_at)<300000)],
['p-learn2-7','Смена профессии','Завершить лото и соединение пар за день','Утром сваха, вечером крупье',c=>any(groups(ev(c,'practice_complete')),g=>g.some(x=>x.payload.mode===4)&&g.some(x=>x.payload.mode===8))],
['p-learn2-8','Идеальная симметрия','Завершить урок в момент, когда часы и минуты совпадают','Часы тоже решили поучаствовать',c=>any(ev(c,'daily_complete'),x=>Math.floor(minute(x)/60)===minute(x)%60)],
['p-learn2-9','Дважды в одну реку','Завершить два урока дня за одну календарную дату','Гераклит явно недооценил твою настойчивость',c=>any(groups(ev(c,'daily_complete')),g=>g.length>=2)]
];
for(const x of personal)replace(...x);
const club=[
['Две в одном кадре','Завершить уроки дня с разницей менее минуты','Кто из вас нажимал кнопку за вторую?',(x,y)=>x.kind==='daily_complete'&&y.kind==='daily_complete'&&Math.abs(time(x)-time(y))<60000],
['Чай на двоих','Обе завершили занятия между 16:00 и 17:00','Чайная церемония вышла из-под контроля',(x,y)=>[x,y].every(z=>minute(z)>=960&&minute(z)<1020)],
['Перекрёстное движение','Одна завершила грамматику, другая аудирование','Разделили обязанности без семейного совета',(x,y)=>[x.kind,y.kind].includes('grammar_complete')&&[x.kind,y.kind].includes('listening_complete')],
['Тихий семейный вечер','Обе завершили урок дня после 20:00','Сериал сегодня остался без зрителей',(x,y)=>[x,y].every(z=>z.kind==='daily_complete'&&minute(z)>=1200)],
['Двойной чистовик','Обе завершили урок от 10 заданий без ошибок','Корректору нечего делать сразу в двух экземплярах',(x,y)=>[x,y].every(z=>z.kind==='daily_complete'&&n(z.payload.attempts)>=10&&z.payload.mistakes===0)],
['Семейный метроном','Обе завершили занятия в одну и ту же минуту часа, но в разные часы','Часы у вас, видимо, родственники',(x,y)=>minute(x)%60===minute(y)%60&&Math.floor(minute(x)/60)!==Math.floor(minute(y)/60)],
['Уши и руки','Одна закончила диктант, другая написание слов','Один семейный мозг, два способа работы',(x,y)=>x.kind==='practice_complete'&&y.kind==='practice_complete'&&[x.payload.mode,y.payload.mode].includes(3)&&[x.payload.mode,y.payload.mode].includes(7)],
['Полдень в двух экземплярах','Обе закончили занятия с 12:00 до 13:00','Обеденная дисциплина передаётся по наследству',(x,y)=>[x,y].every(z=>minute(z)>=720&&minute(z)<780)],
['Семейный редакционный совет','Обе завершили грамматическую главу за день','Предлоги просят адвоката для всей семьи',(x,y)=>x.kind==='grammar_complete'&&y.kind==='grammar_complete'],
['Пара на пару','Обе завершили соединение пар в один день','Семейное брачное агентство для английских слов',(x,y)=>[x,y].every(z=>z.kind==='practice_complete'&&z.payload.mode===4)],
['Два билета в лото','Обе завершили лото за день','Крупье требует проверить родственные связи',(x,y)=>[x,y].every(z=>z.kind==='practice_complete'&&z.payload.mode===8)],
['Одинаковый почерк','Обе завершили уроки с одинаковым количеством заданий','Библиотекарь подозревает копирование сценария',(x,y)=>[x,y].every(z=>z.kind==='daily_complete'&&n(z.payload.attempts)>=10)&&x.payload.attempts===y.payload.attempts],
['Чёт и нечёт','Одна закончила урок с чётным числом заданий, другая с нечётным','Даже арифметика не смогла вас объединить',(x,y)=>[x,y].every(z=>z.kind==='daily_complete')&&n(x.payload.attempts)%2!==n(y.payload.attempts)%2],
['Семейная эстафета','Обе завершили разные занятия с разницей до пяти минут','Передали эстафетную палочку без лишних слов',(x,y)=>x.kind!==y.kind&&Math.abs(time(x)-time(y))<=300000],
['Двойное алиби','Обе завершили урок в рабочий день между 15:00 и 16:00','Если кто спросит, вас здесь не было',(x,y)=>[x,y].every(z=>z.kind==='daily_complete'&&minute(z)>=900&&minute(z)<960&&[1,2,3,4,5].includes(new Date(date(z)+'T12:00:00Z').getUTCDay()))],
['Молчание ягнят','Обе завершили аудирование без пропусков','Уши обеих участниц дали согласие на сотрудничество',(x,y)=>[x,y].every(z=>z.kind==='listening_complete'&&!z.payload.skipped)],
['На разных скоростях','Одна завершила урок менее чем за пять минут, другая более чем за двадцать','Два подхода к одной семейной проблеме',(x,y)=>[x,y].every(z=>z.kind==='daily_complete'&&n(z.payload.started_at)>0)&&Math.min(time(x)-x.payload.started_at,time(y)-y.payload.started_at)<300000&&Math.max(time(x)-x.payload.started_at,time(y)-y.payload.started_at)>1200000],
['Семейная точка','Обе закончили занятия в минуту 00','Пунктуальность достигла подозрительных масштабов',(x,y)=>[x,y].every(z=>minute(z)%60===0)],
['Двойная пятёрка','Обе завершили грамматические главы с пятью правилами','Пятёрки в семейный дневник поставлены',(x,y)=>[x,y].every(z=>z.kind==='grammar_complete'&&z.payload.rules===5)],
['На одном дыхании','Обе завершили аудирование с одинаковым числом правильных ответов от пяти','Синхронный перевод на семейном уровне',(x,y)=>[x,y].every(z=>z.kind==='listening_complete'&&n(z.payload.correct)>=5)&&x.payload.correct===y.payload.correct]
];
club.forEach(([t,d,j,p],i)=>replace('c-gap'+(i+2),t,d,j,c=>pairs(c,p)));
const more=[
['p-learn4-5','Словарный адвокат','Исключить слово из книги ошибок','Дело закрыто за отсутствием дальнейших претензий',c=>ev(c,'error_resolved').length>0],
['p-learn4-6','План перевыполнен','Выполнить двойную дневную цель','Кто утвердил этот сверхурочный график?',c=>ev(c,'double_goal').length>0],
['p-learn4-7','Маленькая месть','Исключить два проблемных слова в один день','Лексические вредители требуют пересмотра дела',c=>any(groups(ev(c,'error_resolved')),g=>new Set(g.map(x=>x.payload.word_id)).size>=2)],
['p-learn4-8','Предлог не оправдание','Ошибиться в грамматике и затем самостоятельно верно применить то же правило в тот же день','Попытка оправдаться принята',c=>any(groups(ev(c,'grammar_answer')),g=>g.some((x,i)=>x.payload.correct===false&&g.slice(i+1).some(y=>y.payload.rule_id===x.payload.rule_id&&y.payload.correct===true&&['write','fix','review'].includes(y.payload.mechanic))))],
['p-learn4-9','Два диплома','Освоить слово и завершить грамматическую главу в один день','Сегодня выдаём сразу два воображаемых диплома',c=>any(groups(c.events||[]),g=>g.some(x=>x.kind==='word_mastered')&&g.some(x=>x.kind==='grammar_complete'))],
['c-sync12','Семейный планёр','Обе выполнили дневную цель в один день','Протокол семейного совещания подписан',c=>both(c,(a,b)=>a.some(x=>x.kind==='goal')&&b.some(x=>x.kind==='goal'))],
['c-sync13','Двойные сверхурочные','Обе выполнили двойную дневную цель в один день','Отдел кадров клуба просит объяснений',c=>both(c,(a,b)=>a.some(x=>x.kind==='double_goal')&&b.some(x=>x.kind==='double_goal'))],
['c-sync14','Общее недоразумение','Обе ошиблись в одном грамматическом правиле в один день','У предлога появились семейные враги',c=>both(c,(a,b)=>a.some(x=>x.kind==='grammar_answer'&&x.payload.correct===false&&b.some(y=>y.kind==='grammar_answer'&&y.payload.correct===false&&y.payload.rule_id===x.payload.rule_id)))],
['c-sync15','Семейная амнистия','Обе исключили по слову из книги ошибок за день','Две лексические судимости погашены',c=>both(c,(a,b)=>a.some(x=>x.kind==='error_resolved')&&b.some(x=>x.kind==='error_resolved'))],
['c-sync16','Одна мысль на двоих','Обе освоили одинаковое слово в один день','Телепатия прошла словарную проверку',c=>both(c,(a,b)=>a.some(x=>x.kind==='word_mastered'&&b.some(y=>y.kind==='word_mastered'&&y.payload.word===x.payload.word)))],
['c-sync17','Смена караула','Одна выполнила дневную цель до полудня, другая после 18:00','Круглосуточная семейная вахта',c=>both(c,(a,b)=>a.some(x=>x.kind==='goal'&&b.some(y=>y.kind==='goal'&&Math.min(minute(x),minute(y))<720&&Math.max(minute(x),minute(y))>=1080)))],
['c-sync18','Два редактора','Обе самостоятельно верно применили одинаковое правило грамматики за день','Редакционный совет единогласно одобрил предлог',c=>both(c,(a,b)=>a.some(x=>x.kind==='grammar_answer'&&x.payload.correct&&['write','fix','review'].includes(x.payload.mechanic)&&b.some(y=>y.kind==='grammar_answer'&&y.payload.correct&&['write','fix','review'].includes(y.payload.mechanic)&&y.payload.rule_id===x.payload.rule_id)))],
['c-sync19','В разные стороны','Одна исключила слово из книги ошибок, другая освоила новое в тот же день','Семейная логистика памяти работает без пробок',c=>both(c,(a,b)=>(a.some(x=>x.kind==='error_resolved')&&b.some(x=>x.kind==='word_mastered'))||(b.some(x=>x.kind==='error_resolved')&&a.some(x=>x.kind==='word_mastered')))]
];for(const x of more)replace(...x);
const oldPersonal=C.personal,oldShared=C.shared;
C.personal=function(s,completions=[],events=[]){return {...oldPersonal(s,completions),events}};
C.shared=function(data,completions=[],events=[]){const c=oldShared(data,completions);return c&&{...c,events,sharedMastered:(()=>{const ids=data.members.map(m=>m.id);const a=ids.map(id=>new Set(events.filter(e=>e.user_id===id&&e.kind==='word_mastered').map(e=>e.payload.word)));return a.length===2?[...a[0]].filter(x=>a[1].has(x)).length:0})()}};
})();