/* Catalog and practice selection presentation; filtering and exercise selection stay in controllers. */
const libraryCatalogView=(()=>{
 function pageFoot(n){return `<div class="page-number">${String(n).padStart(2,'0')}</div>`;}
function volume({theme,index,words,masteredCount,progress,sources}){
 return `<div class="volume-top"><button class="alt" onclick="go('home')">← Библиотека</button></div><section class="open-book volume-book"><article class="leaf left-leaf"><div class="eyebrow">VOL. ${String(index+1).padStart(2,'0')}</div><div class="ornament">❦</div><h1 class="page-title">${esc(theme)}</h1><p>${words.length} слов · ${masteredCount} освоено</p><div class="progress"><i style="width:${progress}%"></i></div><button onclick="start(2,'t${index}')">Учить слова этой книги</button><div class="hr"></div><h3>Источники</h3>${sources.map(x=>`<p>${esc(x)}</p>`).join('')}<div class="folio">01</div></article><article class="leaf right-leaf"><div class="ribbon"></div><div class="eyebrow">VOCABULARY</div><h2>Содержание</h2>${words.map((w,i)=>`<div class="volume-entry"><small>${String(i+1).padStart(2,'0')}</small><div><b>${esc(w.en)}</b><div>${esc(w.ru)}</div><small>${esc(w.sources.join(' · '))}</small></div><button class="ghost" onclick="editWord(${w.id})" aria-label="Редактировать">✎</button></div>`).join('')}<div class="folio">02</div></article></section>`;
}

function catalog(themes,sources){
  return `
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
          <textarea id="bulk" style="margin-top:12px" placeholder="word — перевод\nword — перевод | контекстная подсказка"></textarea>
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
          ${themes.map(t=>`<option>${esc(t)}</option>`).join('')}
        </select>
        <select id="filterSource" onchange="listWords()">
          <option value="">Все источники</option>
          ${sources.map(s=>`<option>${esc(s)}</option>`).join('')}
        </select>
      </div>
      <label class="catalog-stage-filter" for="filterStage">Стадия изучения
        <select id="filterStage" onchange="listWords()">
          <option value="">Все стадии</option>
          <option value="new">Ещё не начаты</option>
          <option value="learning">В процессе изучения</option>
          <option value="first">Первично закреплены</option>
          <option value="repeat">Закрепляются</option>
          <option value="mastered">Хорошо освоены</option>
        </select>
      </label>
      ${pageFoot(11)}
    </section>

    <section id="wordlist" class="wordlist"></section>`;
}

function words(ws){
 return ws.map(w=>`<article class="catalog-card catalog-compact"><div class="catalog-top"><div class="catalog-term"><b>${esc(w.en)}</b><span class="catalog-audio-slot"></span></div><span>${esc(w.ru)}</span><button class="alt catalog-edit" onclick="editWord(${Number(w.id)})" aria-label="Редактировать ${esc(w.en)}" title="Редактировать">✎</button></div><div class="catalog-meta"><span>${esc(w.stageLabel||'')}</span><span>${esc(w.theme||'General Collection')}</span><span>${esc(w.reviewLabel||'')}</span></div></article>`).join('')||'<div class="empty">Ничего не найдено</div>';
}

function editor(w){
 const field=(id,label,value,multi=false)=>`<label for="${id}">${label}${multi?`<textarea id="${id}" rows="2">${esc(value)}</textarea>`:`<input id="${id}" value="${esc(value)}" ${['editEn','editRu'].includes(id)?'required':''}>`}</label>`;
 return `<dialog id="wordEditor" class="catalog-editor" aria-labelledby="wordEditorTitle"><form onsubmit="event.preventDefault();saveWordEdit()"><h2 id="wordEditorTitle">Редактировать слово</h2>${field('editEn','Английское слово',w.en)}${field('editRu','Переводы через точку с запятой',w.ru)}${field('editTheme','Тема / книга',w.theme)}${field('editSources','Источники через точку с запятой',w.sources)}${field('editNote','Заметка',w.note,true)}${field('editContext','Контекстные подсказки через |',w.context,true)}${field('editExample','Предложение с пропуском ___',w.example,true)}<p id="editMessage" role="status"></p><div class="catalog-editor-actions"><button type="button" class="alt" onclick="closeWordEdit()">Отмена</button><button type="submit">Сохранить</button></div></form></dialog>`;
}

function recommendation(r){
 return r?`<div class="practice-recommendation"><p><strong>Совет для следующей тренировки по ошибкам из всей библиотеки</strong></p><p>${r.count} слов · ${esc(r.label)}</p><button class="alt" onclick="startRecommendedPractice()">${esc(r.action)} →</button></div>`:'';
}

function practice(themes,modes){
const symbols=['EN ⇄ RU','RU ⇄ EN','☑','Aa ✎','◆ ↔ ◆','A B C','A _ C','♫','▦','◷','↻','“…”'];return '<section class="page" style="min-height:0;padding:20px"><h1 class="page-title" style="font-size:28px;margin:0 0 12px">Игровые книги</h1><label for="scope">Какие слова тренировать</label><select id="scope" style="margin-top:8px"><option value="all">Все слова</option><option value="due">Пора повторить</option>'+themes.map((t,i)=>'<option value="t'+i+'">'+esc(t)+'</option>').join('')+'</select></section><section class="practice-shelf">'+modes.map((x,i)=>'<button class="practice-cover" onclick="start('+i+',document.getElementById(\'scope\').value)"><span class="practice-symbol" aria-hidden="true">'+symbols[i]+'</span><h3>'+esc(x)+'</h3><small>Открыть книгу →</small></button>').join('')+'</section>';
}
 return Object.freeze({volume,catalog,words,editor,practice,recommendation});
})();
