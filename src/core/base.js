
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
const save = ()=> {localStorage.setItem(cloudUser?'wl-user-'+cloudUser.id:'word-library-v2',JSON.stringify(state));scheduleCloudSave()};
const shuffle = a => a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const norm = s => String(s||'').toLowerCase().trim().replace(/ё/g,'е').replace(/[’‘]/g,"'").replace(/[.!?]+$/,'');
const modes=['Карточки EN → RU','Карточки RU → EN','Выбор перевода','Написание слова','Соединение пар','Сборка слова','Пропущенные буквы','Диктант','Словесное лото','Марафон на время','Работа над ошибками','Пропуски в предложениях'];
const pages={home:'Главная',words:'Каталог',train:'Тренировки',club:'Клуб',stats:'Прогресс'};
const bookClasses=['green','burgundy','brown','blue'];
function go(p){ page=p; session=null; render(); }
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
function renderNav(){
  $('nav').innerHTML = Object.entries(pages).filter(([k])=>k!=='home'&&k!=='volume').map(([k,v]) => `<button class="${page===k?'active':''}" onclick="go('${k}')">${v}</button>`).join('');
}
function render(){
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
}
function renderHome(m){
 const t=themes(), pending=due(), fresh=pending.filter(w=>!w.correct&&!w.wrong).length, repeats=pending.length-fresh, errors=state.words.filter(w=>w.wrong).length, latest=sources().slice(-1)[0];
 m.innerHTML=`<section class="desk-scene"><div class="desk-head"><h1>Мой читальный стол</h1><small>${new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}</small></div>
 <section class="open-book desk-lesson"><article class="leaf left-leaf"><div class="eyebrow">THE DAILY EDITION</div><h1 class="lesson-title">Твой урок <br>на сегодня</h1><div class="ornament">❧</div><p style="font:italic 17px Georgia;color:#756348">Every word opens a new world.</p><div class="folio">01</div></article><article class="leaf right-leaf"><div class="ribbon"></div><div class="eyebrow">ГЛАВА ДНЯ</div><div class="lesson-count"><div><b>${fresh}</b><small>Новых слов</small></div><div><b>${repeats}</b><small>На повторение</small></div></div><p>${pending.length?'Слов сегодня: '+pending.length:'На сегодня всё повторено'}</p><button onclick="startDaily()">${pending.length?'Начать урок':'Повторить ещё'} →</button><button class="ink-link" onclick="go('train')">Выбрать упражнение</button><div class="folio">02</div></article></section>
 <aside class="desk-incoming"><div class="eyebrow">ACCESSIONS</div><h2>Словарь</h2><small class="latest-source-label">Источник последнего добавления</small><p class="latest-source-name" style="font:19px Georgia;margin:7px 0">${esc(latest||'Пока нет слов')}</p><small>${latest?state.words.filter(w=>w.sources.includes(latest)).length+' слов':''}</small><button onclick="go('words');document.getElementById('bulk').focus()">+ Добавить слова</button></aside>
 <aside class="desk-club"><h2>Клуб</h2><div class="club-line">Ты<b>${mastered().length} / ${state.words.length}</b><small>слов освоено</small></div><div class="club-line">Сестра<b>—</b><small>Нет подключения</small></div><button onclick="go('club')">Открыть клуб →</button></aside>
 <div class="desk-bottom"><button class="error-volume" onclick="openErrors()"><small>THE SECOND CHANCE</small><strong>Книга ошибок</strong><span>${errors} слов</span></button><article class="desk-slip"><h3>Читательский формуляр</h3><div class="ledger"><span>Книг<b>${t.length}</b></span><span>Слов<b>${state.words.length}</b></span><span>Освоено<b>${mastered().length}</b></span></div><button onclick="go('stats')">Мой прогресс →</button></article><button class="desk-games" onclick="go('train')"><small>THE PRACTICE COLLECTION</small><strong>Игровые книги</strong><span>12 механик</span></button></div></section>
 <section class="desk-library-title"><h2>Моя библиотека</h2><button onclick="go('words')">Открыть каталог →</button></section><section class="bookcase">${Array.from({length:Math.ceil(t.length/4)},(_,r)=>`<div class="shelf">${t.slice(r*4,r*4+4).map((theme,j)=>{let i=r*4+j,st=themeStats(theme);return `<button class="book ${bookClasses[i%4]}" onclick="openTheme(${i})"><small>VOL. ${String(i+1).padStart(2,'0')}</small><div class="book-ornament">❦</div><strong>${esc(theme)}</strong><p>${st.ws.length} слов</p><div class="meter"><i style="width:${st.progress}%"></i></div><small>${st.masteredCount} освоено</small></button>`}).join('')}</div>`).join('')}</section>`;
}
function openErrors(){if(state.words.some(w=>w.wrong)){start(10,'all')}else{go('stats')}}
let currentVolume=0;
function openTheme(i){currentVolume=i;go('volume')}
function openSourceIndex(i){go('words');$('filterSource').value=sources()[i];listWords()}
function renderVolume(m){const t=themes()[currentVolume];if(!t){go('home');return}const st=themeStats(t);m.innerHTML=`<div class="volume-top"><button class="alt" onclick="go('home')">← Библиотека</button></div><section class="open-book volume-book"><article class="leaf left-leaf"><div class="eyebrow">VOL. ${String(currentVolume+1).padStart(2,'0')}</div><div class="ornament">❦</div><h1 class="page-title">${esc(t)}</h1><p>${st.ws.length} слов · ${st.masteredCount} освоено</p><div class="progress"><i style="width:${st.progress}%"></i></div><button onclick="start(2,'t${currentVolume}')">Учить слова этой книги</button><div class="hr"></div><h3>Источники</h3>${[...new Set(st.ws.flatMap(w=>w.sources))].map(x=>`<p>${esc(x)}</p>`).join('')}<div class="folio">01</div></article><article class="leaf right-leaf"><div class="ribbon"></div><div class="eyebrow">VOCABULARY</div><h2>Содержание</h2>${st.ws.map((w,i)=>`<div class="volume-entry"><small>${String(i+1).padStart(2,'0')}</small><div><b>${esc(w.en)}</b><div>${esc(w.ru)}</div><small>${esc(w.sources.join(' · '))}</small></div><button class="ghost" onclick="editWord(${w.id})" aria-label="Редактировать">✎</button></div>`).join('')}<div class="folio">02</div></article></section>`}
function renderWords(m){
  m.innerHTML = `
    <section>
      <article class="page">
        <div class="folio micro">Catalog Entry · New Words</div>
        <div class="page-body">
          <div class="eyebrow">Add to collection</div>
          <h1 class="page-title" style="font-size:clamp(28px,4vw,46px)">Expand your library</h1>
          
          <div class="controls" style="margin-top:20px">
            <input id="source" placeholder="Источник: урок, книга, фильм">
            <input id="theme" placeholder="Тема (необязательно, по умолчанию автоматически)">
            <button onclick="importWords()">Добавить</button>
          </div>
          <textarea id="bulk" style="margin-top:12px" placeholder="word — перевод\nanother word — перевод"></textarea>
          <div class="page-actions">
            <button class="alt" onclick="exportWords()">Экспорт CSV</button>
            
          </div>
          <p id="msg" class="page-lead" style="margin-top:8px"></p>
        </div>
        ${pageFoot(9)}
      </article>

    </section>

    <section class="section-head">
      <div>
        <h2>Card catalog</h2>
        
      </div>
    </section>

    <section class="mini-page" style="margin-bottom:16px">
      <div class="controls">
        <input id="search" placeholder="Поиск по слову или переводу" oninput="listWords()">
        <select id="filterTheme" onchange="listWords()">
          <option value="">Все книги / темы</option>
          ${themes().map(t=>`<option>${esc(t)}</option>`).join('')}
        </select>
        <select id="filterSource" onchange="listWords()">
          <option value="">Все источники</option>
          ${sources().map(s=>`<option>${esc(s)}</option>`).join('')}
        </select>
      </div>
      ${pageFoot(11)}
    </section>

    <section id="wordlist" class="wordlist"></section>`;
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
function renderClub(m){
  m.innerHTML = `
    <section class="dual">
      <article class="page">
        <div class="folio micro">Клуб · Shared Study</div>
        <div class="page-body">
          <div class="eyebrow">Shared progress</div>
          <h1 class="page-title" style="font-size:clamp(28px,4vw,46px)">Read together</h1><p>Совместное обучение пока недоступно.</p>
          
          <div class="page-actions">
            <button class="alt" onclick="exportWords()">Экспорт общей коллекции</button>
            <button class="ghost" onclick="go('home')">Вернуться на главную</button>
          </div>
        </div>
        ${pageFoot(25)}
      </article>

    </section>`;
}
function renderStats(m){
  const ok = state.history.filter(h=>h.ok).length;
  m.innerHTML = `
    <section class="grid stats">
      ${[
        ['Освоено', mastered().length, 'mastered'],
        ['Точность', state.history.length ? Math.round(ok/state.history.length*100)+'%' : '—', 'accuracy'],
        ['Верных', ok, 'correct'],
        ['Ошибок', state.history.length-ok, 'mistakes']
      ].map(([title,val,sub],i)=>`
        <article class="chapter-card"><div class="eyebrow">${sub}</div><h3>${title}</h3><div class="big">${val}</div>${pageFoot(27+i)}</article>`).join('')}
    </section>
    <section class="dual">
      <article class="mini-page">
        <div class="eyebrow">Progress by collection</div>
        <h3>Как заполняются книги</h3>
        ${themes().map((t,idx)=>{const s=themeStats(t); return `<div style="padding:10px 0;border-bottom:${idx===themes().length-1?'0':'1px solid #eadcc4'}"><div class="row" style="justify-content:space-between;gap:8px"><span>${esc(t)}</span><span class="tag">${s.masteredCount}/${s.ws.length}</span></div><div class="progress" style="margin:8px 0 0"><i style="width:${s.progress}%"></i></div></div>`;}).join('')}
        ${pageFoot(31)}
      </article>
      <article class="mini-page">
        <div class="eyebrow">Difficult words</div>
        <h3>Что просит больше внимания</h3>
        ${state.words.filter(w=>w.wrong).sort((a,b)=>b.wrong-a.wrong).slice(0,8).map((w,idx)=>`<div style="padding:10px 0;border-bottom:${idx===Math.min(7,state.words.filter(w=>w.wrong).length-1)?'0':'1px solid #eadcc4'}"><b style="font-size:18px">${esc(w.en)}</b><div style="color:#6a665d">${esc(w.ru)}</div><div class="meta" style="margin-top:6px"><span class="tag">${w.wrong} ошибок</span><span class="tag">${esc(w.theme||'General Collection')}</span></div></div>`).join('') || '<div class="empty">Пока нет ошибок</div>'}
        ${pageFoot(32)}
      </article>
    </section>`;
}
function listWords(){const q=norm($('search')?.value||''),t=$('filterTheme')?.value||'',s=$('filterSource')?.value||'';const ws=state.words.filter(w=>(!t||w.theme===t)&&(!s||w.sources.includes(s))&&norm([w.en,w.ru,w.theme,w.sources.join(' ')].join(' ')).includes(q));$('wordlist').innerHTML=ws.map(w=>`<article class="catalog-card"><div class="catalog-top"><b>${esc(w.en)}</b><span>${esc(w.ru)}</span><button class="alt" onclick="editWord(${w.id})">Редактировать</button></div></article>`).join('')||'<div class="empty">Ничего не найдено</div>';}
function editWord(id){
  const w = state.words.find(x=>x.id===id);
  const en = prompt('Английское слово', w.en); if(!en?.trim()) return;
  const ru = prompt('Переводы через точку с запятой', w.ru); if(!ru?.trim()) return;
  const theme = prompt('Тема / книга', w.theme || ''); if(theme===null) return;
  const source = prompt('Источники через точку с запятой', w.sources.join('; ')); if(source===null) return;
  const note = prompt('Короткая заметка', w.notes || ''); if(note===null) return;
  const ex = prompt('Предложение с пропуском ___', w.example || ''); if(ex===null) return;
  w.en = en.trim(); w.ru = ru.trim(); w.theme = theme.trim() || 'General Collection'; w.sources = source.split(';').map(x=>x.trim()).filter(Boolean); w.notes = note.trim(); w.example = ex.trim();
  save(); render();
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
  if(mode===11) ws = ws.filter(w=>w.example && w.example.includes('___'));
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
 const level=Math.max(0,Math.min(6,Number(w.level)||0)),due=Number(w.due)||0,day=86400000;
 const evidence=practiceEvidence(mode);
 let next=level,when=due,confidence=w.confidence;
 if(ok){
 if(evidence==='independent'&&!alreadyPromoted&&!hadError&&(level===0||due<=now)){
 next=Math.min(6,level+1);when=now+[0,1,3,7,14,30,90][next]*day;confidence=2;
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
  $('feedback').innerHTML = `<div class="feedback">${ok?'✓ Верно':'Нужно повторить'} · <b>${esc(w.en)}</b> — ${esc(w.ru)}</div><button style="margin-top:12px" onclick="next()">Следующая страница →</button>`;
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
    html = `${mode===7 ? '<div class="prompt">🎧</div><div style="text-align:center"><button onclick="speak()">Прослушать</button></div>' : `<div class="prompt">${esc(p)}</div>`}<p class="prompt-sub">${mode===5?'Собери слово из букв':mode===6?'Восстанови слово':mode===11?'Вставь слово в предложение':'Напиши по-английски'}</p><input id="response" autocomplete="off" placeholder="Твой ответ" onkeydown="if(event.key==='Enter')check()"><div style="text-align:center;margin-top:14px"><button onclick="check()">Проверить</button></div>`;
  }
  m.innerHTML = `<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>${modes[mode]}</small><small>${s.i+1} / ${s.ws.length}</small></div><div class="progress"><i style="width:${100*s.i/s.ws.length}%"></i></div>${html}<div id="feedback"></div><p style="margin-top:18px"><button class="ghost" onclick="go('train')">Закрыть главу</button></p>${pageFoot(39)}</article></div>`;
  m.innerHTML += `<div class="foot">The English Word Library by MariNastya</div>`;
}

let daily=null, advanceTimer=null;
try{daily=JSON.parse(localStorage.getItem('word-library-guided-v1'))}catch{}
function persistDaily(){localStorage.setItem(cloudUser?'wl-daily-'+cloudUser.id:'word-library-guided-v1',JSON.stringify(daily));scheduleCloudSave()}
function activeDaily(){return daily&&Array.isArray(daily.queue)&&daily.queue.length&&daily.queue.every(t=>state.words.some(w=>w.id===t.id))}
function startDaily(){
 clearTimeout(advanceTimer);session=null;
 if(!activeDaily()){
 const ws=shuffle(due().length?due():state.words);if(!ws.length){alert('Сначала добавь слова');return}
 daily={ids:ws.map(w=>w.id),queue:ws.map(w=>({id:w.id,stage:w.confidence==null?'rate':w.level>=4?(w.example?.includes('___')?'context':'write'):'recognize'})),done:[],mistakes:0,attempts:0};persistDaily();}
 page='daily';renderNav();showDaily();
}
function dailyWord(){return state.words.find(w=>w.id===daily.queue[0].id)}
function dailyNext(){persistDaily();if(page==='daily')showDaily()}
function rateDaily(n){if(page!=='daily'||daily.queue[0]?.stage!=='rate')return;const w=dailyWord();w.confidence=n;save();daily.queue.shift();daily.queue.push({id:w.id,stage:n===0?'intro':n===1?'recognize':w.example?.includes('___')?'context':'write'});dailyNext()}
function introDaily(){const t=daily.queue.shift();daily.queue.push({id:t.id,stage:'recognize'});dailyNext()}
function dailyAnswer(ok){
 if(page!=='daily'||!daily?.queue.length||daily.locked)return;
 const t=daily.queue[0],w=dailyWord();daily.locked=true;daily.attempts++;
 state.history.push({id:w.id,ok,mode:'guided-'+t.stage,at:Date.now()});w[ok?'correct':'wrong']=(w[ok?'correct':'wrong']||0)+1;
 daily.queue.shift();
 if(!ok){daily.mistakes++;w.level=Math.max(0,(w.level||0)-1);w.due=0;daily.queue.push({id:w.id,stage:t.stage==='write'?'support':'recognize'});}
 else if(t.stage==='recognize'){daily.queue.push({id:w.id,stage:w.example?.includes('___')?'context':'support'});}
 else if(t.stage==='context'){daily.queue.push({id:w.id,stage:'support'});}
 else if(t.stage==='support'){daily.queue.push({id:w.id,stage:'write'});}
 else {daily.done.push(w.id);w.level=Math.min(6,(w.level||0)+1);w.confidence=2;w.due=Date.now()+[0,1,3,7,14,30,90][w.level]*86400000;}
 save();persistDaily();document.querySelectorAll('.exercise-page button,.exercise-page input').forEach(e=>{if(!e.classList.contains('exit-daily'))e.disabled=true});
 if(ok){$('feedback').innerHTML='<div class="feedback ok">✓ Верно</div>';advanceTimer=setTimeout(()=>{if(page==='daily')showDaily()},320)}
 else {$('feedback').innerHTML='<div class="feedback error" role="alert">Ошибка. Правильный ответ: <b>'+esc(w.en)+'</b> — '+esc(w.ru)+'</div><button class="alt" onclick="showDaily()">Продолжить</button>';}
}
function checkDaily(){const a=$('dailyResponse');if(a&&a.value.trim())dailyAnswer(norm(a.value)===norm(dailyWord().en))}
function showDaily(){
 clearTimeout(advanceTimer);if(page!=='daily'||!daily)return;daily.locked=false;persistDaily();
 const m=$('main'),d=daily;
 if(!d.queue.length){m.innerHTML='<div class="exercise-shell"><article class="page exercise-page"><h1 class="page-title">Глава завершена ✧</h1><p>Все '+d.ids.length+' слов успешно написаны самостоятельно.</p><p>Ошибок: '+d.mistakes+'. Следующее повторение запланировано.</p><button onclick="go(\'home\')">К читальному столу</button></article></div>';return}
 const t=d.queue[0],w=dailyWord();let html='',title='';
 if(t.stage==='rate'){title='Знакомство';html='<div class="prompt">'+esc(w.en)+'</div><p class="prompt-sub">Насколько хорошо ты знаешь слово?</p><div class="options"><button class="alt" onclick="rateDaily(0)">Не знаю</button><button class="alt" onclick="rateDaily(1)">Частично знаю</button><button class="alt" onclick="rateDaily(2)">Знаю</button></div>'}
 else if(t.stage==='intro'){title='Запоминаем';html='<button class="study-card" id="introCard" onclick="flipIntro()"><span class="study-term">'+esc(w.en)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span></button><div id="introActions"></div>'}
 else if(t.stage==='recognize'){title='Выбери перевод';const seen=new Set([norm(w.ru)]);const others=shuffle(state.words.filter(x=>x.id!==w.id)).filter(x=>{const k=norm(x.ru);if(seen.has(k))return false;seen.add(k);return true}).slice(0,3);html='<div class="prompt">'+esc(w.en)+'</div><div class="options">'+shuffle([w,...others]).map(x=>'<button class="alt" onclick="dailyAnswer('+ (x.id===w.id)+')">'+esc(x.ru)+'</button>').join('')+'<button class="ghost" onclick="dailyAnswer(false)">Не помню</button></div>'}
 else{title=t.stage==='support'?'Восстанови слово':'Напиши по-английски';html='<div class="prompt">'+esc(w.ru)+'</div>'+(t.stage==='support'?'<p class="prompt-sub">'+esc([...w.en].map((c,i)=>i===0||!/[a-z]/i.test(c)?c:'·').join(' '))+'</p>':'')+'<input id="dailyResponse" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ответ по-английски" onkeydown="if(event.key===\'Enter\')checkDaily()"><div class="page-actions"><button onclick="checkDaily()">Проверить</button><button class="ghost" onclick="dailyAnswer(false)">Не помню</button></div>'}
 m.innerHTML='<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>'+title+'</small><small>'+d.done.length+' / '+d.ids.length+' слов закреплено</small></div><div class="progress"><i style="width:'+100*d.done.length/d.ids.length+'%"></i></div>'+html+'<div id="feedback" aria-live="polite"></div>'+pageFoot(d.attempts+1)+'</article></div>';
}
const originalHome=renderHome;
renderHome=function(m){originalHome(m);const b=m.querySelector('.desk-lesson .right-leaf button');if(b){b.setAttribute('onclick','startDaily()');b.textContent=activeDaily()?'Продолжить урок →':due().length?'Начать урок →':'Повторить слова →';}m.querySelector('.desk-lesson .ink-link')?.remove();const right=m.querySelector('.desk-lesson .right-leaf');if(right){const counts=right.querySelector('.lesson-count');const remaining=activeDaily()?state.words.filter(w=>daily.queue.some(t=>t.id===w.id)):due();const fresh=remaining.filter(w=>!w.correct&&!w.wrong&&w.confidence==null).length;if(counts)counts.innerHTML='<div><b>'+fresh+'</b><small>Новых слов</small></div><div><b>'+(remaining.length-fresh)+'</b><small>На повторение</small></div>';const p=right.querySelector('p');if(p)p.textContent='Осталось сегодня: '+remaining.length+' из '+state.words.length+' в словаре';}const club=m.querySelector('.desk-club .club-line');if(club)club.innerHTML='Ты<b>'+mastered().length+' / '+state.words.length+'</b><small>Освоено во всём словаре</small>';};
const originalGo=go;go=function(p){clearTimeout(advanceTimer);originalGo(p)};
answer=function(ok){if(!session||session.answered)return;const current=session;session.answered=true;const w=session.ws[session.i];record(w,ok);if(ok){$('feedback').innerHTML='<div class="feedback ok">✓ Верно</div>';advanceTimer=setTimeout(()=>{if(session===current&&page==='train')next()},320)}else{$('feedback').innerHTML='<div class="feedback error">Ошибка · <b>'+esc(w.en)+'</b> — '+esc(w.ru)+'</div><button class="alt" onclick="next()">Продолжить</button>';}};


function flipIntro(){if(page!=='daily'||daily.queue[0]?.stage!=='intro')return;const w=dailyWord(),b=$('introCard');if(!b)return;const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';b.innerHTML='<span class="study-term">'+esc(back?w.en:w.ru)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span>';if(!back)$('introActions').innerHTML='<button onclick="introDaily()">Продолжить</button>';}
function answerKey(a){return norm(a).replace(/['’‘ʼ]/g,'').replace(/\s+/g,' ')}
function editDistance(a,b){const x=Array.from(a),y=Array.from(b),d=Array.from({length:x.length+1},(_,i)=>Array.from({length:y.length+1},(_,j)=>i===0?j:j===0?i:0));for(let i=1;i<=x.length;i++)for(let j=1;j<=y.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(x[i-1]!==y[j-1]));if(i>1&&j>1&&x[i-1]===y[j-2]&&x[i-2]===y[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[x.length][y.length]}
function gradeText(a,w){const key=answerKey(a),target=answerKey(w.en);if(key===target)return 'exact';if(target.length>=5&&key.length>=4&&key.split(' ').length===target.split(' ').length&&editDistance(key,target)===1&&!state.words.some(x=>x.id!==w.id&&answerKey(x.en)===key))return 'typo';return 'wrong'}
function typoNotice(w,input,callback){const f=$('feedback');f.innerHTML='<div class="feedback typo">Почти верно — небольшая опечатка. Правильное написание: <b>'+esc(w.en)+'</b>. Попробуй ещё раз.</div>';input.value='';input.focus();callback?.();}
checkDaily=function(){const a=$('dailyResponse');if(!a||!a.value.trim()||daily.locked)return;const w=dailyWord(),g=gradeText(a.value,w);if(g==='typo'){typoNotice(w,a);return}dailyAnswer(g==='exact')};
check=function(){const a=$('response');if(!a||!a.value.trim()||session.answered)return;const w=session.ws[session.i],g=gradeText(a.value,w);if(g==='typo'){typoNotice(w,a);return}answer(g==='exact')};
function focusAnswer(){const a=$('dailyResponse')||$('response');if(a){a.setAttribute('autocapitalize','off');a.setAttribute('spellcheck','false');a.setAttribute('autocomplete','off');a.focus({preventScroll:true})}}
const baseDailyView=showDaily;showDaily=function(){baseDailyView();focusAnswer()};
const baseExerciseView=showExercise;showExercise=function(){baseExerciseView();focusAnswer();if(!session)return;const s=session;if(s.mode===0||s.mode===1){const w=s.ws[s.i];if(w){const p=document.querySelector('.exercise-page .prompt');if(p){p.outerHTML='<button class="study-card" onclick="reveal()"><span class="study-term">'+esc(s.mode===0?w.en:w.ru)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span></button>';const b=document.querySelector('.exercise-page button[onclick="reveal()"]:not(.study-card)');b?.remove()}}}};
reveal=function(){if(!session||session.answered)return;const w=session.ws[session.i],b=document.querySelector('.study-card');if(!b)return;const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';b.innerHTML='<span class="study-term">'+esc((session.mode===0)!==back?w.ru:w.en)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span>';$('feedback').innerHTML='<div class="page-actions"><button class="alt" onclick="answer(false)">Не помню</button><button onclick="answer(true)">Знаю</button></div>'};
function pairSide(id,left){if(!session||session.mode!==4)return;if(left){session.chosen=id;document.querySelectorAll('[data-left]').forEach(e=>e.style.opacity=Number(e.dataset.left)===id?'0.55':'1');return}if(session.chosen!==null)pair(id)}


let marathonTimer=null;
function stopMarathon(){if(marathonTimer!==null){clearInterval(marathonTimer);marathonTimer=null}}
const previousGo=go;go=function(p){stopMarathon();previousGo(p)};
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
renderTrain=function(m){if(session){trainingPageBefore(m);return}const symbols=['EN ⇄ RU','RU ⇄ EN','☑','Aa ✎','◆ ↔ ◆','A B C','A _ C','♫','▦','◷','↻','“…”'];m.innerHTML='<section class="page" style="min-height:0;padding:20px"><h1 class="page-title" style="font-size:28px;margin:0 0 12px">Игровые книги</h1><label for="scope">Какие слова тренировать</label><select id="scope" style="margin-top:8px"><option value="all">Все слова</option><option value="due">Пора повторить</option>'+themes().map((t,i)=>'<option value="t'+i+'">'+esc(t)+'</option>').join('')+'</select></section><section class="practice-shelf">'+modes.map((x,i)=>'<button class="practice-cover" onclick="start('+i+',document.getElementById(\'scope\').value)"><span class="practice-symbol" aria-hidden="true">'+symbols[i]+'</span><h3>'+esc(x)+'</h3><small>Открыть книгу →</small></button>').join('')+'</section>'};
const beforeFocus=focusAnswer;
focusAnswer=function(){const a=$('dailyResponse')||$('response');if(!a||a.hidden)return;a.setAttribute('autocorrect','off');a.setAttribute('autocapitalize','off');a.setAttribute('autocomplete','off');a.setAttribute('spellcheck','false');a.setAttribute('enterkeyhint','go');a.setAttribute('inputmode','text');beforeFocus()};
function dismissKeyboard(){const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))a.blur()}
const oldDailyCheck=checkDaily;checkDaily=function(){const a=$('dailyResponse');if(!a||!a.value.trim()||daily.locked)return;dismissKeyboard();oldDailyCheck()};
const oldManualCheck=check;check=function(){dismissKeyboard();oldManualCheck()};
const oldDailyAnswer=dailyAnswer;dailyAnswer=function(ok){dismissKeyboard();oldDailyAnswer(ok)};
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;if(e.target.tagName==='INPUT'){if((page==='daily'||page==='train')&&!e.target.closest('form'))e.preventDefault();return}if(page==='daily'&&daily?.locked&&$('feedback')?.querySelector('button')){e.preventDefault();showDaily()}else if(page==='train'&&session?.answered&&$('feedback')?.querySelector('button')){e.preventDefault();$('feedback').querySelector('button').click()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&/^(Проверить|Не помню|Продолжить|Сохранить закладку и выйти)$/.test(b.textContent.trim()))dismissKeyboard()},true);
const beforeNavigate=go;go=function(p){dismissKeyboard();beforeNavigate(p);window.scrollTo(0,0)};

