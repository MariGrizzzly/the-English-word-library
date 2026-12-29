
const seed = [
  ['whatever','что угодно; всё равно; без разницы','Everyday Expressions','Урок 19.12','Гибкое слово для разговорной речи'],
  ['doesn’t make sense','не имеет смысла','Everyday Expressions','Урок 19.12','Устойчивое разговорное выражение'],
  ['blanket','одеяло; плед','Home & Life','Урок 19.12','Полезно для бытовой лексики'],
  ['personally','лично; что касается меня','Conversation','Урок 19.12','Часто используется для выражения мнения'],
  ['connected','связанный; соединённый','Connection & Logic','Урок 19.12','Про связь вещей, людей или идей'],
  ['reliable','надёжный','Character & Quality','Урок 19.12','Можно учить в паре с trustworthy'],
  ['charge','заряжать; взимать плату','Money & Devices','Урок 19.12','Два разных значения'],
  ['delivery fee','плата за доставку','Shopping','Урок 19.12','Подходит к теме покупок'],
  ['competitive','соревновательный; любящий конкуренцию','Character & Quality','Урок 19.12','Про азарт и стремление побеждать'],
  ['loose','свободный; широкий','Style & Clothes','Урок 19.12','Часто про одежду и посадку'],
  ['complicated','сложный; запутанный','Conversation','Урок 19.12','Удобно сравнить с difficult'],
  ['cover','обложка; покрывать','Books & Media','Урок 19.12','Особенно красиво ложится на книжную тему'],
  ['stylish','стильный','Style & Clothes','Урок 19.12','Можно учить в связке с fashionable'],
  ['bright','яркий','Style & Visual','Урок 19.12','Про цвет, свет, впечатление'],
  ['wallet','кошелёк','Shopping','Урок 19.12','Базовое слово для everyday vocabulary']
];
const examples = {
  'whatever':'Choose ___ you like.',
  'doesn’t make sense':'This idea ___.',
  'blanket':'I need a warm ___.',
  'personally':'___, I prefer tea.',
  'connected':'The two ideas are ___.',
  'reliable':'She is a ___ friend.',
  'charge':'Please ___ your phone.',
  'delivery fee':'The ___ is five dollars.',
  'competitive':'He is very ___.',
  'loose':'These trousers are ___.',
  'complicated':'The instructions are ___.',
  'cover':'The book has a beautiful ___.',
  'stylish':'That jacket looks ___.',
  'bright':'The room is ___.',
  'wallet':'I lost my ___.'
};
let state;
try{ state = JSON.parse(localStorage.getItem('word-library-v2')); }catch{}
if(!state){
  state = {
    words: seed.map(([en,ru,theme,source,note],i)=>(
      {id:i+1,en,ru,theme,notes:note,sources:[source],example:examples[en]||'',level:0,due:0,correct:0,wrong:0}
    )),
    history:[]
  };
}
let page='home', session=null;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save = ()=>{
 const stateJSON=JSON.stringify(state);
 localStorage.setItem(cloudUser?'wl-user-'+cloudUser.id:'word-library-v2',stateJSON);
 scheduleCloudSave({stateJSON});
};
const shuffle = a => a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const norm = s => String(s||'').toLowerCase().trim().replace(/ё/g,'е').replace(/[’‘]/g,"'").replace(/[.!?]+$/,'');
const modes=['Карточки EN → RU','Карточки RU → EN','Выбор перевода','Написание слова','Соединение пар','Сборка слова','Пропущенные буквы','Диктант','Словесное лото','Марафон на время','Работа над ошибками','Пропуски в предложениях'];
const pages={home:'Главная',words:'Каталог',train:'Тренировки',club:'Клуб',stats:'Прогресс'};
libraryFlow.base("core/base:open-page",function(p){ page=p; session=null; render(); });
function themes(){ return [...new Set(state.words.map(w=>w.theme || 'General Collection'))]; }
function sources(){ return [...new Set(state.words.flatMap(w=>w.sources))]; }
function due(){ return state.words.filter(w=> w.due <= Date.now()); }
function mastered(){ return state.words.filter(w=>w.level>=4); }
function themeStats(theme){
  const ws = state.words.filter(w => (w.theme||'General Collection') === theme);
  const masteredCount = ws.filter(w=>w.level>=4).length;
  const sourceCount = [...new Set(ws.flatMap(w=>w.sources))].length;
  return {ws, masteredCount, sourceCount, progress: ws.length ? Math.round(masteredCount/ws.length*100) : 0};
}
function pageFoot(n){ return `<div class="page-number">${String(n).padStart(2,'0')}</div>`; }
libraryFlow.base("core/base:navigation",function(){
  $('nav').innerHTML = Object.entries(pages).filter(([k])=>k!=='home'&&k!=='volume').map(([k,v]) => `<button class="${page===k?'active':''}" onclick="go('${k}')">${v}</button>`).join('');
});
libraryFlow.base("core/base:render-page",function(){
  renderNav();
  const m = $('main');
  if(page==='home') renderHome(m);
  else if(page==='volume') renderVolume(m);
  else if(page==='words') renderWords(m);
  else if(page==='train') renderTrain(m);
  else if(page==='club') renderClub(m);
  else if(page==='account') renderAccount(m);
  else if(page==='admin') renderAdmin(m);
  else if(page==='ai'){page='home';renderHome(m);}
  else if(page==='packs') renderPacks(m);
  else renderStats(m);
  m.insertAdjacentHTML("beforeend", `<div class="foot">The English Word Library by MariNastya</div>`);
});
libraryFlow.base("core/base:home-layout",function(m){
 const pending=due(),fresh=pending.filter(w=>!w.correct&&!w.wrong).length,latest=sources().slice(-1)[0];
 const books=themes().map(theme=>{const st=themeStats(theme);return {theme,wordCount:st.ws.length,masteredCount:st.masteredCount,progress:st.progress}});
 m.innerHTML=libraryHomeView.layout({
  date:new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'}),
  pendingCount:pending.length,fresh,repeats:pending.length-fresh,
  errors:state.words.filter(w=>w.wrong).length,latest,
  latestCount:latest?state.words.filter(w=>w.sources.includes(latest)).length:0,
  masteredCount:mastered().length,total:state.words.length,books
 });
});
function openErrors(){if(state.words.some(w=>w.wrong)){start(10,'all')}else{go('stats')}}
let currentVolume=0;
function openTheme(i){currentVolume=i;go('volume')}
function openSourceIndex(i){go('words');$('filterSource').value=sources()[i];listWords()}
function renderVolume(m){const t=themes()[currentVolume];if(!t){go('home');return}const st=themeStats(t);m.innerHTML=libraryCatalogView.volume({theme:t,index:currentVolume,words:st.ws,masteredCount:st.masteredCount,progress:st.progress,sources:[...new Set(st.ws.flatMap(w=>w.sources))]})}
let catalogViewState=null, wordEdit=null;
function catalogOwner(){return cloudUser?.id||null}
function renderWords(m){
  m.innerHTML=libraryCatalogView.catalog(themes(),sources());
  if(catalogViewState?.owner===catalogOwner()){
   $('search').value=catalogViewState.q;
   $('filterTheme').value=themes().includes(catalogViewState.t)?catalogViewState.t:'';
   $('filterSource').value=sources().includes(catalogViewState.s)?catalogViewState.s:'';
   $('filterStage').value=catalogViewState.stage;
  }
  listWords();
}
function renderTrain(m){
  if(session){ showExercise(); return; }
  m.innerHTML = `
    <section class="page">
      <div class="folio micro">Practice Room · Training Modes</div>
      <div class="page-body">
        <div class="eyebrow">Choose your chapter</div>
        <h1 class="page-title" style="font-size:clamp(28px,4vw,46px)">Practice hall</h1>

        <div class="controls" style="margin-top:18px">
          <select id="scope">
            <option value="all">Все слова</option>
            <option value="due">Пора повторить</option>
            ${themes().map((t,i)=>`<option value="t${i}">${esc(t)}</option>`).join('')}
          </select>
          <div></div><div></div>
        </div>
      </div>
      ${pageFoot(12)}
    </section>
    <section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:16px">
      ${modes.map((x,i)=>`
        <article class="chapter-card">
          <div class="eyebrow">Exercise ${i+1}</div>
          <h3>${x}</h3>

          <button onclick="start(${i}, document.getElementById('scope').value)">Начать</button>
          ${pageFoot(13+i)}
        </article>`).join('')}
    </section>`;
}

function catalogFilterWords(words,{q,t,s,stage}){
 const query=norm(q);
 return words.filter(w=>(!t||(w.theme||'General Collection')===t)&&(!s||w.sources.includes(s))&&(!stage||progressStage(w)===stage)&&norm([w.en,w.ru,w.theme,w.sources.join(' ')].join(' ')).includes(query));
}
function listWords(){
 const list=$('wordlist');if(!list)return;
 const filters={owner:catalogOwner(),q:$('search')?.value||'',t:$('filterTheme')?.value||'',s:$('filterSource')?.value||'',stage:$('filterStage')?.value||''};
 catalogViewState=filters;
 list.innerHTML=libraryCatalogView.words(catalogFilterWords(state.words,filters).map(w=>({id:w.id,en:w.en,ru:w.ru,theme:w.theme,stageLabel:progressStages.find(g=>g.key===progressStage(w))?.label,reviewLabel:nextReviewLabel(w)})));
}
function editWord(id){
 const w=state.words.find(x=>x.id===id);if(!w)return;
 closeWordEdit();
 wordEdit={word:w,owner:catalogOwner(),page,theme:themes()[currentVolume],focus:document.activeElement};
 $('main').insertAdjacentHTML('beforeend',libraryCatalogView.editor({en:w.en,ru:w.ru,theme:w.theme||'',sources:w.sources.join('; '),note:wordOrdinaryNotes(w.notes),context:wordContextHints(w.notes).join(' | '),example:w.example||''}));
 const dialog=$('wordEditor');if(!dialog){wordEdit=null;return}
 dialog.addEventListener('close',()=>{if($('wordEditor')===dialog)closeWordEdit()});
 dialog.showModal();
}
function closeWordEdit(restoreFocus=true){
 const old=wordEdit;wordEdit=null;
 const dialog=$('wordEditor');if(dialog)dialog.remove();
 if(restoreFocus&&old?.focus?.isConnected)old.focus.focus();
}
function wordEditValues(values){
 const en=values.en.trim(),ru=values.ru.trim();if(!en||!ru)return null;
 return {en,ru,theme:values.theme.trim()||'General Collection',sources:values.sources.split(';').map(x=>x.trim()).filter(Boolean),notes:wordNotesWithContext(values.note,values.context.split('|')),example:values.example.trim()};
}
function saveWordEdit(){
 const old=wordEdit;
 if(!old||old.owner!==catalogOwner()||old.page!==page){closeWordEdit();return}
 if(!state.words.includes(old.word)){$('editMessage').textContent='Словарь обновился. Закрой и снова открой карточку, чтобы не перезаписать новые данные.';return}
 const values=Object.fromEntries(['En','Ru','Theme','Sources','Note','Context','Example'].map(k=>[k.toLowerCase(),$('edit'+k).value]));
 const changes=wordEditValues(values);
 if(!changes){$('editMessage').textContent='Укажи английское слово и перевод';return}
 const previousY=window.scrollY;Object.assign(old.word,changes);save();closeWordEdit(false);
 if(page==='words'){
  for(const [id,items,placeholder] of [['filterTheme',themes(),'Все книги / темы'],['filterSource',sources(),'Все источники']]){
   const field=$(id),value=field.value;field.innerHTML='<option value="">'+placeholder+'</option>'+items.map(x=>'<option>'+esc(x)+'</option>').join('');field.value=items.includes(value)?value:'';
  }
  listWords();
  const button=$('wordlist').querySelector('[onclick="editWord('+old.word.id+')"]');if(button)button.focus({preventScroll:true});window.scrollTo(0,previousY);
 }else if(page==='volume'){
  const y=previousY,index=themes().indexOf(old.theme);
  if(index<0){go('words');return}
  currentVolume=index;render();window.scrollTo(0,y);
 }else render();
}
function importWords(){
  const source = $('source').value.trim();
  const theme = ($('theme').value.trim() || 'Новые поступления');
  const lines = $('bulk').value.split(/\n/);
  let added=0,bad=0;
  if(!source){ $('msg').textContent='Укажи источник'; return; }
  for(const l of lines){
    if(!l.trim()) continue;
    const a = l.split(/\s+[—–-]\s+|\t|\s*;\s*(?=[А-Яа-яЁё])/);
    if(a.length<2 || !a[0].trim() || !a[1].trim()){ bad++; continue; }
    const en = a.shift().trim();
    const ru = a.join('; ').trim();
    let w = state.words.find(x=>norm(x.en)===norm(en));
    if(w){
      if(!w.sources.includes(source)) w.sources.push(source);
      if(!w.theme) w.theme = theme;
      if(!w.ru.split(';').map(norm).includes(norm(ru))) w.ru += '; ' + ru;
    }else{
      state.words.push({id:makeWordId(),en,ru,theme,sources:[source],notes:'',example:'',level:0,due:0,correct:0,wrong:0});
    }
    added++;
  }
  save(); render(); $('msg').textContent = `Обработано: ${added}. Нераспознанных строк: ${bad}.`;
}
function exportWords(){
  const csv = '\ufeff' + [['English','Russian','Theme','Sources','Notes'], ...state.words.map(w=>[w.en,w.ru,w.theme||'',w.sources.join('; '),w.notes||''])].map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
  a.download = 'the-word-library.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

function start(mode,scope){
  let ws;
  if(scope==='due') ws = due();
  else if(scope && scope.startsWith('t')) ws = state.words.filter(w => (w.theme||'General Collection') === themes()[+scope.slice(1)]);
  else ws = state.words;
  if(mode===10) ws = ws.filter(w=>w.wrong);
  if(mode===11) ws = ws.filter(w=>validLessonBlank(w.example,w.en));
  if(!ws.length){ alert('Нет подходящих слов для тренировки'); return; }
  page='train';
  session={mode,scope:scope||'all',ws:choosePracticeBatch(ws,mode),i:0,ok:0,answered:false,started:Date.now(),chosen:null};
  render();
}
function practiceEvidence(mode){
 if([3,7,11].includes(mode))return 'independent';
 if([5,6].includes(mode))return 'assisted';
 if([0,1].includes(mode))return 'self-report';
 return 'recognition';
}
function practiceProgress(w,ok,mode,now,alreadyPromoted=false,hadError=false){
 const level=Math.max(0,Math.min(7,Number(w.level)||0)),due=Number(w.due)||0,day=86400000;
 const evidence=practiceEvidence(mode);
 let next=level,when=due,confidence=w.confidence;
 if(ok){
 if(evidence==='independent'&&!alreadyPromoted&&!hadError&&(level===0||due<=now)){
 next=Math.min(7,level+1);when=now+[0,1,3,7,14,30,60,90][next]*day;confidence=2;
 }else if(level===0){when=Math.min(due||now,now);confidence=1}
 // Recognition or hints never postpone a scheduled independent review.
 }else{
 if(evidence==='independent'&&!hadError)next=Math.max(0,level-1);
 when=Math.min(due||now,now);confidence=1;
 }
 return {level:next,due:when,confidence,evidence};
}
function record(w,ok){
 const now=Date.now(),mode=session.mode;
 const today=localDay(now),history=state.history.filter(h=>h.id===w.id&&localDay(h.at)===today);
 const promoted=history.some(h=>h.promoted===true);
 const hadError=history.some(h=>h.ok===false&&h.mode===mode&&h.at>=session.started);
 const before=Number(w.level)||0,p=practiceProgress(w,ok,mode,now,promoted,hadError);
 w.level=p.level;w.due=p.due;if(p.confidence!=null)w.confidence=p.confidence;
 w[ok?'correct':'wrong']=(w[ok?'correct':'wrong']||0)+1;
 state.history.push({id:w.id,ok,mode,at:now,skill:p.evidence,assisted:p.evidence!=='independent',promoted:p.level>before,practiceRules:2});
 session.ok+=+ok;save();
}
function answer(ok){
  if(session.answered) return;
  session.answered = true;
  const w = session.ws[session.i];
  record(w,ok);
  $('feedback').innerHTML = `<div class="feedback">${ok?'✓ Верно':`Нужно повторить · <b>${esc(w.en)}</b> — ${esc(w.ru)}`}</div><button style="margin-top:12px" onclick="next()">Следующая страница →</button>`;
}
function next(){ session.i++; session.answered=false; showExercise(); }
function check(){ const w=session.ws[session.i], a=norm($('response').value); answer(a===norm(w.en)); }
function speak(){ const w=session.ws[session.i]; if(!('speechSynthesis' in window)){ alert('Озвучка недоступна'); return; } const u=new SpeechSynthesisUtterance(w.en); u.lang='en-GB'; speechSynthesis.speak(u); }
function reveal(){ const w=session.ws[session.i]; $('feedback').innerHTML = `<div class="prompt">${esc(session.mode===0?w.ru:w.en)}</div><div class="row" style="justify-content:center"><button class="alt" onclick="answer(false)">Не помню</button><button onclick="answer(true)">Знаю</button></div>`; }
function pair(id){
  if(session.chosen===null){ session.chosen=id; document.querySelectorAll('[data-left]').forEach(e=>e.style.opacity=e.dataset.left==id?'0.5':'1'); return; }
  const w=session.ws.find(w=>w.id===session.chosen); if(!w) return;
  const ok=id===w.id; record(w,ok);
  if(ok){ session.matched.push(id); session.chosen=null; showExercise(); }
  else{ session.chosen=null; document.querySelectorAll('[data-left]').forEach(e=>e.style.opacity='1'); $('feedback').textContent='Не совпало, попробуй снова'; }
}
function showExercise(){
  const m=$('main'), s=session;
  if(s.mode===4){
    s.matched ??= []; s.right ??= shuffle(s.ws);
    if(s.matched.length===s.ws.length){ s.i=s.ws.length; }
    else{
      m.innerHTML = `<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>Соединение пар</small><small>${s.matched.length} / ${s.ws.length}</small></div><div class="progress"><i style="width:${100*s.matched.length/s.ws.length}%"></i></div><div class="options"><div>${s.ws.filter(w=>!s.matched.includes(w.id)).map(w=>`<p><button data-left="${w.id}" onclick="pairSide(${w.id},true)">${esc(w.en)}</button></p>`).join('')}</div><div>${s.right.filter(w=>!s.matched.includes(w.id)).map(w=>`<p><button class="alt" onclick="pairSide(${w.id},false)">${esc(w.ru)}</button></p>`).join('')}</div></div><p id="feedback"></p><p style="margin-top:16px"><button class="ghost" onclick="go('train')">Закрыть главу</button></p>${pageFoot(40)}</article></div>`;
      m.innerHTML += `<div class="foot">The English Word Library by MariNastya</div>`;
      return;
    }
  }
  if(s.i>=s.ws.length || (s.mode===9 && Date.now()-s.started>=60000)){
    m.innerHTML = `<div class="exercise-shell"><article class="page exercise-page"><div class="folio micro">Chapter complete</div><div class="page-body"><div class="eyebrow">Finished</div><h1 class="page-title" style="font-size:clamp(28px,4vw,44px)">Глава завершена ✧</h1><p class="page-lead">Верных ответов: <b>${s.ok}</b>. Результаты уже записаны в библиотеку.</p><div class="practice-finish-actions"><button onclick="continuePractice()">Тренировать дальше →</button><button class="alt" onclick="chooseOtherPractice()">Хочу другую механику</button></div><div class="practice-finish-progress"><span>Мой учебный путь</span><button class="ghost" onclick="go('stats')">Посмотреть прогресс ↗</button></div></div>${pageFoot(41)}</article></div>`;
    m.innerHTML += `<div class="foot">The English Word Library by MariNastya</div>`;
    return;
  }
  const w=s.ws[s.i], mode=s.mode;
  let html='';
  if(mode===0 || mode===1){ html = `<div class="prompt">${esc(mode===0?w.en:w.ru)}</div><div style="text-align:center"><button onclick="reveal()">Перевернуть карточку</button></div>`; }
  else if([2,8,9,10].includes(mode)){
    const opts = shuffle([w, ...shuffle(state.words.filter(x=>x.id!==w.id && norm(x.ru)!==norm(w.ru))).slice(0,3)]);
    html = `<div class="prompt">${esc(w.en)}</div><div class="options">${opts.map(x=>`<button class="alt" onclick="answer(${x.id===w.id})">${esc(x.ru)}</button>`).join('')}</div>`;
  }else{
    const p = mode===5 ? shuffle([...w.en]).join(' ') : mode===6 ? [...w.en].map((c,i)=> i%3===1 && /[a-z]/i.test(c) ? '_' : c).join('') : mode===11 ? w.example : w.ru;
    html = `${mode===7 ? '<div class="prompt">🎧</div><div style="text-align:center"><button onclick="speak()">Прослушать</button></div>' : `<div class="prompt">${esc(p)}</div>`}<p class="prompt-sub">${mode===5?'Собери слово из букв':mode===6?'Восстанови слово':mode===11?'В пропуске: '+esc(w.ru):'Напиши по-английски'}</p><input id="response" autocomplete="off" placeholder="Твой ответ" onkeydown="if(event.key==='Enter')check()"><div style="text-align:center;margin-top:14px"><button onclick="check()">Проверить</button></div>`;
  }
  m.innerHTML = `<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>${modes[mode]}</small><small>${s.i+1} / ${s.ws.length}</small></div><div class="progress"><i style="width:${100*s.i/s.ws.length}%"></i></div>${html}<div id="feedback"></div><p style="margin-top:18px"><button class="ghost" onclick="go('train')">Закрыть главу</button></p>${pageFoot(39)}</article></div>`;
  m.innerHTML += `<div class="foot">The English Word Library by MariNastya</div>`;
}

let daily=null, advanceTimer=null;
try{daily=JSON.parse(localStorage.getItem('word-library-guided-v1'))}catch{}
function persistDaily(){localStorage.setItem(cloudUser?'wl-daily-'+cloudUser.id:'word-library-guided-v1',JSON.stringify(daily));scheduleCloudSave()}
function activeDaily(){return daily&&Array.isArray(daily.queue)&&daily.queue.length&&daily.queue.every(t=>state.words.some(w=>w.id===t.id))}

function dailyWord(){return state.words.find(w=>w.id===daily.queue[0].id)}
function dailyNext(){persistDaily();if(page==='daily')showDaily()}
function rateDaily(n){if(page!=='daily'||daily.queue[0]?.stage!=='rate')return;const w=dailyWord();w.confidence=n;save();daily.queue.shift();daily.queue.push({id:w.id,stage:n===0?'intro':n===1?'recognize':w.example?.includes('___')?'context':'write'});dailyNext()}
function introDaily(){const t=daily.queue.shift();daily.queue.push({id:t.id,stage:'recognize'});dailyNext()}




libraryFlow.around("core/base:home-daily-count",originalHome=>function(m){
 originalHome(m);
 libraryHomeView.legacyButton(m,activeDaily(),due().length);
 const right=libraryHomeView.lesson(m);
 if(right){
  const remaining=activeDaily()?state.words.filter(w=>daily.queue.some(t=>t.id===w.id)):due();
  const fresh=remaining.filter(w=>!w.correct&&!w.wrong&&w.confidence==null).length;
  libraryHomeView.legacyLesson(right,{fresh,repeats:remaining.length-fresh,remaining:remaining.length,total:state.words.length});
 }
 libraryHomeView.legacyClub(m,mastered().length,state.words.length);
});
libraryFlow.around("core/base:cancel-advance",(originalGo)=>function(p){clearTimeout(advanceTimer);originalGo(p)});
answer=function(ok){if(!session||session.answered)return;const current=session;session.answered=true;const w=session.ws[session.i];record(w,ok);if(ok){$('feedback').innerHTML='<div class="feedback ok">✓ Верно</div>';advanceTimer=setTimeout(()=>{if(session===current&&page==='train')next()},320)}else{$('feedback').innerHTML='<div class="feedback error">Ошибка · <b>'+esc(w.en)+'</b> — '+esc(w.ru)+'</div><button class="alt" onclick="next()">Продолжить</button>';}};


function flipIntro(){if(page!=='daily'||daily.queue[0]?.stage!=='intro')return;const w=dailyWord(),b=$('introCard');if(!b)return;const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';b.innerHTML='<span class="study-term">'+esc(back?w.en:w.ru)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span>';if(!back)$('introActions').innerHTML='<button onclick="introDaily()">Продолжить</button>';}
function answerKey(a){return norm(a).replace(/['’‘ʼ]/g,'').replace(/\s+/g,' ')}
function editDistance(a,b){const x=Array.from(a),y=Array.from(b),d=Array.from({length:x.length+1},(_,i)=>Array.from({length:y.length+1},(_,j)=>i===0?j:j===0?i:0));for(let i=1;i<=x.length;i++)for(let j=1;j<=y.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(x[i-1]!==y[j-1]));if(i>1&&j>1&&x[i-1]===y[j-2]&&x[i-2]===y[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[x.length][y.length]}
function gradeText(a,w){const key=answerKey(a),target=answerKey(w.en);if(key===target)return 'exact';if(target.length>=5&&key.length>=4&&key.split(' ').length===target.split(' ').length&&editDistance(key,target)===1&&!state.words.some(x=>x.id!==w.id&&answerKey(x.en)===key))return 'typo';return 'wrong'}
function typoNotice(w,input,callback){const f=$('feedback');f.innerHTML='<div class="feedback typo">Почти верно — небольшая опечатка. Правильное написание: <b>'+esc(w.en)+'</b>. Попробуй ещё раз.</div>';input.value='';input.focus();callback?.();}

check=function(){const a=$('response');if(!a||!a.value.trim()||session.answered)return;const w=session.ws[session.i],g=gradeText(a.value,w);if(g==='typo'){typoNotice(w,a);return}answer(g==='exact')};
function focusAnswer(){const a=$('dailyResponse')||$('response');if(a){a.setAttribute('autocapitalize','off');a.setAttribute('spellcheck','false');a.setAttribute('autocomplete','off');a.focus({preventScroll:true})}}

const baseExerciseView=showExercise;showExercise=function(){baseExerciseView();focusAnswer();if(!session)return;const s=session;if(s.mode===0||s.mode===1){const w=s.ws[s.i];if(w){const p=document.querySelector('.exercise-page .prompt');if(p){p.outerHTML='<button class="study-card" onclick="reveal()"><span class="study-term">'+esc(s.mode===0?w.en:w.ru)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span></button>';const b=document.querySelector('.exercise-page button[onclick="reveal()"]:not(.study-card)');b?.remove()}}}};
reveal=function(){if(!session||session.answered)return;const w=session.ws[session.i],b=document.querySelector('.study-card');if(!b)return;const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';b.innerHTML='<span class="study-term">'+esc((session.mode===0)!==back?w.ru:w.en)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span>';$('feedback').innerHTML='<div class="page-actions"><button class="alt" onclick="answer(false)">Не помню</button><button onclick="answer(true)">Знаю</button></div>'};
function pairSide(id,left){if(!session||session.mode!==4)return;if(left){session.chosen=id;document.querySelectorAll('[data-left]').forEach(e=>e.style.opacity=Number(e.dataset.left)===id?'0.55':'1');return}if(session.chosen!==null)pair(id)}


let marathonTimer=null;
function stopMarathon(){if(marathonTimer!==null){clearInterval(marathonTimer);marathonTimer=null}}
libraryFlow.around("core/base:stop-marathon",(previousGo)=>function(p){stopMarathon();previousGo(p)});
const previousStart=start;start=function(mode,scope){stopMarathon();if(mode===7&&(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined')){alert('В этом браузере озвучка недоступна. Выбери другое упражнение.');return}previousStart(mode,scope)};
const exerciseView=showExercise;
showExercise=function(){
 stopMarathon();
 if(!session)return;
 const s=session;
 if(s.mode===8&&s.i<s.ws.length){showBingo();return}
 exerciseView();
 if(s.i>=s.ws.length)return;
 const w=s.ws[s.i];
 if(s.mode===5){const input=$('response');if(input){
 const letters=shuffle(Array.from(w.en));s.tiles=letters;s.selectedTiles=[];
 const prompt=document.querySelector('.exercise-page .prompt');if(prompt)prompt.textContent=w.ru;
 input.insertAdjacentHTML('beforebegin','<div id="letterAnswer" class="tile-answer" aria-live="polite"></div><div id="letterBank" class="letter-bank"></div><div class="page-actions"><button class="alt" onclick="undoLetter()">Убрать последнюю</button><button class="alt" onclick="resetLetters()">Очистить</button></div>');
 input.hidden=true;renderLetterBank();
 }}
 if(s.mode===6){const prompt=document.querySelector('.exercise-page .prompt');if(prompt){let index=0;prompt.textContent=Array.from(w.en).map(c=>/[a-z]/i.test(c)?(++index%3===2||index===1?'_':c):c).join('');prompt.insertAdjacentHTML('afterend','<p class="prompt-sub">'+esc(w.ru)+'</p>')}}
 if(s.mode===9&&s.i<s.ws.length&&Date.now()-s.started<60000){const head=document.querySelector('.exercise-header');if(head){head.insertAdjacentHTML('beforeend','<strong id="marathonClock" role="timer"></strong>');const tick=()=>{if(session!==s||page!=='train'){stopMarathon();return}const left=Math.max(0,Math.ceil((60000-(Date.now()-s.started))/1000));const el=$('marathonClock');if(el)el.textContent=left+' сек.';if(!left){clearTimeout(advanceTimer);stopMarathon();s.i=s.ws.length;showExercise()}};tick();if(s.i<s.ws.length)marathonTimer=setInterval(tick,200)}}
};
function renderLetterBank(){const s=session;if(!s||!s.tiles)return;const value=s.selectedTiles.map(i=>s.tiles[i]).join('');$('response').value=value;$('letterAnswer').textContent=value||'Собери слово';$('letterBank').innerHTML=s.tiles.map((c,i)=>'<button class="alt letter-tile" '+(s.selectedTiles.includes(i)?'disabled':'')+' onclick="pickLetter('+i+')">'+esc(c===' '?'␣':c)+'</button>').join('')}
function pickLetter(i){if(!session||session.answered||session.selectedTiles.includes(i))return;session.selectedTiles.push(i);renderLetterBank()}
function undoLetter(){if(!session||session.answered)return;session.selectedTiles.pop();renderLetterBank()}
function resetLetters(){if(!session||session.answered)return;session.selectedTiles=[];renderLetterBank()}
const previousCheck=check;check=function(){if(session?.mode===5){if(!session.selectedTiles?.length||session.answered)return;const w=session.ws[session.i];answer(equivalentAnswer($('response').value,w.en));return}previousCheck()};
function showBingo(){const s=session,m=$('main');if(!s.bingo){s.ws=s.ws.slice(0,9);s.bingo=shuffle(s.ws);s.marked=[]}const w=s.ws[s.i];const cells=s.bingo.map(x=>'<button class="alt bingo-cell" '+(s.marked.includes(x.id)?'disabled data-marked="yes"':'')+' onclick="bingoPick('+x.id+')">'+esc(x.en)+'</button>').join('');m.innerHTML='<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>Словесное лото</small><small>'+s.marked.length+' / '+s.ws.length+'</small></div><div class="progress"><i style="width:'+100*s.marked.length/s.ws.length+'%"></i></div><div class="prompt">'+esc(w.ru)+'</div>'+(!s.marked.length&&!s.rulesSeen?'<p class="practice-rule">Найди английское слово и заполни поле</p>':'')+'<div class="bingo-board">'+cells+'</div><div id="feedback" aria-live="polite"></div><p><button class="ghost" onclick="go(\'train\')">Закрыть главу</button></p></article></div>'}
function bingoPick(id){const s=session;if(!s||s.mode!==8||s.answered||s.marked.includes(id))return;const w=s.ws[s.i];if(id===w.id)s.marked.push(id);else {s.answered=true;record(w,false);$('feedback').innerHTML='<div class="feedback error">Ошибка. Правильный ответ: <b>'+esc(w.en)+'</b></div><button class="alt" onclick="retryBingo()">Попробовать снова</button>';return}answer(true)}
function retryBingo(){if(session?.mode===8){session.answered=false;showExercise()}}
const baseAnswer=answer;answer=function(ok){if(!session||session.answered)return;if(session.mode===9&&Date.now()-session.started>=60000){session.i=session.ws.length;showExercise();return}baseAnswer(ok);document.querySelectorAll('.exercise-page .options button,.exercise-page .bingo-board button,.exercise-page .letter-bank button,.exercise-page input').forEach(e=>e.disabled=true)};


const trainingPageBefore=renderTrain;
function practiceRecommendation(profiles,audioAvailable,hasExample){
 const options=[{key:'meaning',mode:2,action:'Выбор перевода'},{key:'recall',mode:3,action:'Написание слова'},{key:'listening',mode:'listen',action:'Услышь и пойми'},{key:'dictation',mode:7,action:'Диктант'},{key:'context',mode:11,action:'Пропуски в предложениях'}];
 const ranked=options.filter(o=>audioAvailable||!['listening','dictation'].includes(o.key)).map(o=>({...o,label:libraryKnowledge.labels[o.key],count:profiles.filter(p=>p.active.some(b=>b.key===o.key)&&(o.key!=='context'||hasExample(p.word))).length})).filter(o=>o.count).sort((a,b)=>b.count-a.count);
 return ranked[0]||null;
}
function currentPracticeRecommendation(){
 return practiceRecommendation(libraryKnowledgeRuntime.profiles(),!!window.speechSynthesis&&typeof SpeechSynthesisUtterance!=='undefined'&&!window.libraryAudioPaused?.(),w=>validLessonBlank(w.example,w.en));
}
function startRecommendedPractice(){
 const r=currentPracticeRecommendation();if(!r)return;
 // The recommendation chooses a mechanic, not a new learning queue. Existing scope stays explicit.
 if(r.mode==='listen')window.libraryListenStart('meaning');else start(r.mode,$('scope')?.value||'all');
}
renderTrain=function(m){if(session){trainingPageBefore(m);return}m.innerHTML=libraryCatalogView.practice(themes(),modes);const rec=currentPracticeRecommendation();if(rec)m.querySelector('.practice-shelf')?.insertAdjacentHTML('beforebegin',libraryCatalogView.recommendation(rec))};
const beforeFocus=focusAnswer;
focusAnswer=function(){const a=$('dailyResponse')||$('response');if(!a||a.hidden)return;a.setAttribute('autocorrect','off');a.setAttribute('autocapitalize','off');a.setAttribute('autocomplete','off');a.setAttribute('spellcheck','false');a.setAttribute('enterkeyhint',a.tagName==='TEXTAREA'?'enter':'go');a.setAttribute('inputmode','text');beforeFocus()};
function dismissKeyboard(){const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))a.blur()}

const oldManualCheck=check;check=function(){dismissKeyboard();oldManualCheck()};

document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;if(e.target.tagName==='INPUT'){if((page==='daily'||page==='train')&&!e.target.closest('form'))e.preventDefault();return}if(page==='daily'&&daily?.locked&&$('feedback')?.querySelector('button')){e.preventDefault();showDaily()}else if(page==='train'&&session?.answered&&$('feedback')?.querySelector('button')){e.preventDefault();$('feedback').querySelector('button').click()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&/^(Проверить|Не помню|Продолжить|Сохранить закладку и выйти)$/.test(b.textContent.trim()))dismissKeyboard()},true);
libraryFlow.around("core/base:dismiss-keyboard",(beforeNavigate)=>function(p){dismissKeyboard();beforeNavigate(p);window.scrollTo(0,0)});

