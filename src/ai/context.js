let sortBusy=false;
async function libraryAI(mode,payload){
 if(!cloudReady||!cloudUser||!club)throw Error('Для практики с ИИ необходимо вступить в клуб.');
 const user=cloudUser.id;
 const result=await cloud.auth.getSession();if(result.error||!result.data.session)throw Error('Войди заново');
 const response=await fetch('https://awlgsvjjmdqbrqldxajd.supabase.co/functions/v1/library-ai',{method:'POST',headers:{Authorization:'Bearer '+result.data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({mode,...payload}),signal:AbortSignal.timeout(45000)});
 const body=await response.json();if(!response.ok||body.error)throw Error(body.error||'Ошибка сервера '+response.status);if(cloudUser?.id!==user)throw Error('Аккаунт изменился');return body.result;
}
const oldImportWords=importWords;
importWords=function(){const ids=new Set(state.words.map(w=>w.id));const manual=$('theme')?.value.trim();oldImportWords();const added=state.words.filter(w=>!ids.has(w.id));if(added.length&&!manual)sortWordsAI(added.map(w=>w.id));};
function sortStatus(t){const e=$('aiSortStatus');if(e)e.textContent=t}
async function sortWordsAI(ids){
 if(sortBusy)return;
 const user=cloudUser?.id,cid=club?.id;if(!user||!cid){sortStatus('Слова сохранены. Для автосортировки нужен клуб.');return}
 let candidates=state.words.filter(w=>ids.includes(w.id)&&w.theme==='Новые поступления');if(!candidates.length){sortStatus('Нет нераспределённых слов');return}
 sortBusy=true;let done=0;sortStatus('Распределяем слова по книгам…');
 try{
 await flushCloud();
 for(let i=0;i<candidates.length;i+=15){
 const batch=candidates.slice(i,i+15),result=await libraryAI('sort',{words:batch.map(w=>({id:w.id,en:w.en,ru:w.ru})),themes:themes().filter(t=>t!=='Новые поступления')});
 if(!Array.isArray(result?.items))throw Error('Некорректный ответ ИИ');
 if(cloudUser?.id!==user||club?.id!==cid)return;
 for(const item of result.items){const w=state.words.find(x=>x.id===item.id&&batch.some(b=>b.id===x.id)&&x.theme==='Новые поступления');if(!w||typeof item.theme!=='string'||!item.theme.trim()||item.theme.length>70)continue;w.theme=item.theme.trim();if(typeof item.example==='string'&&item.example.length<=240&&item.example.split('___').length===2&&!w.example)w.example=item.example;done++}
 save();await flushCloud();sortStatus('Распределено '+done+' из '+candidates.length);
 }
 if(page==='words')listWords();sortStatus('Готово: '+done+' из '+candidates.length+' слов распределено. Остальные можно обработать повторно.');
 }catch(e){sortStatus('Слова сохранены. Автосортировка: '+e.message+'. Можно повторить.')}finally{sortBusy=false}
}
const oldWordsAI=renderWords;renderWords=function(m){oldWordsAI(m);$('msg')?.insertAdjacentHTML('afterend','<div class="page-actions"><button class="alt" onclick="sortWordsAI(state.words.filter(w=>w.theme===&quot;Новые поступления&quot;).map(w=>w.id))">Разложить новые слова по книгам</button></div><p id="aiSortStatus" role="status">'+(sortBusy?'Распределяем слова…':'')+'</p>')};
let contextSentence='',lookupToken=0;
function clickableSentence(w){
 const parts=w.example.split('___');contextSentence=parts.join(w.en);
 function tokens(t){return t.split(/([A-Za-z]+(?:['’\-][A-Za-z]+)*)/g).map((part,i)=>i%2?'<button type="button" class="context-token" data-word="'+esc(part)+'" onclick="lookupContext(this.dataset.word)">'+esc(part)+'</button>':esc(part)).join('')}
 return tokens(parts[0])+'<strong class="context-target">'+esc(w.en)+'</strong>'+tokens(parts[1]);
}

function ruKey(t){return norm(t).replace(/[.,!?;:]+$/,'').replace(/\s+/g,' ')}

let lookupDraft=null;
async function lookupContext(word,sentenceOverride){
 const panel=$('lookupPanel');if(!panel)return;const request=++lookupToken,uid=cloudUser?.id,sentence=sentenceOverride||contextSentence;
 lookupDraft=null;panel.innerHTML='<div class="lookup-card">Ищем значение '+esc(word)+'… <button class="ghost" onclick="closeLookup()">Закрыть</button></div>';
 try{
 const existing=state.words.find(w=>answerKey(w.en)===answerKey(word));
 const item=await libraryAI('lookup',{word,sentence,themes:themes()}).catch(e=>{if(existing)return {...existing,explanation:existing.notes||'',context_ru:''};throw e});
 if(request!==lookupToken||$('lookupPanel')!==panel||cloudUser?.id!==uid)return;
 if(typeof item.en!=='string'||typeof item.ru!=='string'||!item.en.trim()||!item.ru.trim())throw Error('Не удалось определить перевод');
 lookupDraft={en:item.en,ru:item.ru,theme:item.theme,example:item.example,sentence,explanation:typeof item.explanation==='string'?item.explanation.slice(0,600):''};
 const known=state.words.some(w=>answerKey(w.en)===answerKey(item.en));
 const detail=(typeof item.context_ru==='string'&&item.context_ru.trim()?'<p class="lookup-context-meaning"><b>В этом предложении:</b> '+esc(item.context_ru)+'</p>':'')+(lookupDraft.explanation?'<p class="lookup-usage"><b>Как употреблять:</b> '+esc(lookupDraft.explanation)+'</p>':'');
 panel.innerHTML='<div class="lookup-card"><div class="lookup-title"><strong>'+esc(item.en)+'</strong><button class="ghost" onclick="closeLookup()">×</button></div><label>Перевод<input id="lookupTranslation" value="'+esc(item.ru)+'"></label>'+detail+(known?'<p>Уже в общей библиотеке</p>':'<button onclick="addLookupWord()">Добавить в общий словарь</button>')+'</div>';
 }catch(e){if(request===lookupToken&&$('lookupPanel')===panel)panel.innerHTML='<div class="lookup-card">'+esc(e.message)+' <button class="alt" onclick="closeLookup()">Закрыть</button></div>'}
}
function closeLookup(){lookupToken++;lookupDraft=null;const panel=$('lookupPanel');if(panel)panel.replaceChildren();focusAnswer()}
async function addLookupWord(){
 const item=lookupDraft,panel=$('lookupPanel'),uid=cloudUser?.id;if(!item||!panel||!club)return;
 const ru=$('lookupTranslation')?.value.trim();if(!ru)return;const existing=state.words.find(w=>answerKey(w.en)===answerKey(item.en));if(existing){panel.textContent='Уже в общей библиотеке';return}
 const w={id:makeWordId(),en:item.en,ru,theme:item.theme||'Новые поступления',sources:['Контекстное упражнение: '+item.sentence],notes:item.explanation||'',example:typeof item.example==='string'&&item.example.split('___').length===2?item.example:'',level:0,due:0,correct:0,wrong:0};
 state.words.push(w);save();lookupDraft=null;panel.textContent='Сохраняем…';
 try{await flushCloud();if(cloudUser?.id===uid){if($('lookupPanel')===panel)panel.replaceChildren();showWordAddedToast(w.en)}}catch(e){if($('lookupPanel')===panel)panel.textContent='Сохранено локально. Облачная синхронизация: '+e.message}
}

