/* Adaptive lesson engine v3. A finite task budget, not a chain of every mechanism. */
const LESSON_CAP=24, NEW_CAP=5;
let exerciseBank=new Map(),bankOwner='',bankLoading=false,bankGeneration=false,bankMessage='';
function bankKey(w){return answerKey(w.en)+'|'+norm(w.ru)+'|v2'}
// A blank represents the entire dictionary entry, never just one of its words.
function validLessonBlank(example,term){
 if(typeof example!=='string'||typeof term!=='string')return false;
 const parts=example.split('___');if(parts.length!==2||!parts.join('').trim())return false;
 const tokens=value=>(value.toLowerCase().replace(/[’‘ʼ]/g,"'").match(/[a-z0-9]+(?:['-][a-z0-9]+)*/g)||[]);
 const target=tokens(term),left=tokens(parts[0]),right=tokens(parts[1]);
 if(!target.length)return false;
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const contains=(a,b)=>a.some((_,i)=>equal(a.slice(i,i+b.length),b));
 // Disallow a revealed full answer and a repeated portion immediately around the blank.
 if(contains(left,target)||contains(right,target))return false;
 for(let n=1;n<target.length;n++){
  if(equal(left.slice(-n),target.slice(0,n))||equal(right.slice(0,n),target.slice(-n)))return false;
 }
 return true;
}
/* Conservative ambiguity guard for interchangeable movement/action verbs.
   Ambiguous cloze prompts fall back to direct recall, never an arbitrary single-answer guess. */
const CONTEXT_CONTRAST_GROUPS=[
 ['bring','take','get','pick up','fetch','collect','grab','carry'],
 ['make','do'],['say','tell','speak','talk'],['look','see','watch'],
 ['put','place','leave','keep','hold'],['go','come','arrive','get']
];
function ambiguousLessonContext(example,term){
 if(!validLessonBlank(example,term))return true;
 const key=String(term).trim().toLowerCase().replace(/\\s+/g,' ');
 const group=CONTEXT_CONTRAST_GROUPS.find(g=>g.includes(key));
 if(!group)return false;
 const sentence=example.replace('___',key).toLowerCase();
 // Only use context clozes when the target is unambiguously specified.
 // A deterministic local filter cannot certify natural-language uniqueness.
 return true;
}
function safeLessonContext(example,term){return validLessonBlank(example,term)&&!ambiguousLessonContext(example,term)}
function validatedBank(data,w){
 const b={...data},valid=v=>safeLessonContext(v,w.en);
 b.contexts=(Array.isArray(b.contexts)?b.contexts:[]).filter(valid);
 for(const k of ['story','dialogue'])if(!valid(b[k]))delete b[k];
 if(b.similar&&(!valid(b.similar.prompt)||!safeSimilar(b.similar,w.en)))delete b.similar;
 return b;
}
function validateLessonTask(t,w){
 const contextual=['context','cloze','story','dialogue','reading','similar','intro','reversecard','relearn'];
 if(!contextual.includes(t.stage)||safeLessonContext(t.example,w.en))return;
 delete t.example;delete t.prefetchedExample;delete t.clozeCue;delete t.sentenceRu;delete t.hintLevel;
 if(t.stage!=='similar')t.example=lessonContext(w,t);
 if(!t.example&&!['intro','reversecard','relearn'].includes(t.stage)){
  t.stage='write';delete t.choices;delete t.explanation;
 }
}
function bankData(w){const b=exerciseBank.get(w.id);if(b?.word_key!==bankKey(w))return null;const data=validatedBank(b.data,w);delete data.contrast;return data}
function cleanBank(raw,w){
 const b={},txt=(v,n=420)=>typeof v==='string'&&v.trim()&&v.length<=n?v.trim():'',blank=v=>{const t=txt(v,600);return t&&t.split('___').length===2?t:''};
 b.contexts=Array.isArray(raw.contexts)?[...new Set(raw.contexts.map(blank).filter(Boolean))].slice(0,3):[];
 for(const k of ['story','dialogue'])b[k]=blank(raw[k]);
 for(const k of ['situation','association','paraphrase','translation'])b[k]=txt(raw[k]);
 const similar=raw.similar;if(similar&&blank(similar.prompt)&&txt(similar.other,80)&&txt(similar.explanation,400))b.similar={prompt:blank(similar.prompt),other:txt(similar.other,80),explanation:txt(similar.explanation,400)};
 return validatedBank(b,w);
}
async function loadExerciseBank(){
 if(!club||!cloudReady||bankLoading)return;
 const uid=cloudUser.id,cid=club.id;bankLoading=true;
 try{const rows=unwrap(await cloud.from('library_exercise_bank').select('word_id,word_key,data').eq('club_id',cid));if(cloudUser?.id!==uid||club?.id!==cid)return;exerciseBank=new Map(rows.map(r=>[Number(r.word_id),r]));bankOwner=cid}
 catch(e){bankMessage='Банк заданий недоступен: '+e.message}finally{bankLoading=false}
}
async function warmExerciseBank(ids){
 if(!club||!cloudReady||bankGeneration)return;bankGeneration=true;
 const uid=cloudUser.id,cid=club.id;
 try{
 if(bankOwner!==cid)await loadExerciseBank();
 if(cloudUser?.id!==uid||club?.id!==cid)return;
 const candidates=state.words.filter(w=>ids.includes(w.id)&&!bankData(w)).slice(0,10);
 if(!candidates.length)return;
 await flushCloud();
 for(let i=0;i<candidates.length;i+=5){
 const batch=candidates.slice(i,i+5);bankMessage='Готовим новые варианты упражнений…';
 const result=await libraryAI('bank',{words:batch.map(w=>({id:w.id,en:w.en,ru:w.ru,theme:w.theme}))});
 if(cloudUser?.id!==uid||club?.id!==cid)return;
 const rows=(Array.isArray(result?.items)?result.items:[]).flatMap(item=>{
 const w=batch.find(x=>x.id===item.id);if(!w)return [];const data=cleanBank(item,w);if(!data.contexts.length)return [];
 return [{club_id:cid,word_id:w.id,word_key:bankKey(w),data}];
 });
 if(rows.length){unwrap(await cloud.from('library_exercise_bank').upsert(rows,{onConflict:'club_id,word_id'}));rows.forEach(row=>exerciseBank.set(row.word_id,row))}
 }bankMessage='';
 }catch(e){bankMessage='Новые варианты пока недоступны. Урок работает с сохранёнными заданиями.';console.warn(e)}finally{bankGeneration=false}
}
const accountBeforeBank=loadAccount;loadAccount=async function(user){exerciseBank=new Map();bankOwner='';await accountBeforeBank(user);if(club){await loadExerciseBank();warmExerciseBank(due().slice(0,10).map(w=>w.id))}};
function newWord(w){return !w.level&&!w.correct&&!w.wrong&&w.confidence==null}
function planWords(words){
 const now=Date.now(),eligible=words.filter(w=>(w.due||0)<=now);
 const old=eligible.filter(w=>!newWord(w)).sort((a,b)=>(a.due||0)-(b.due||0));
 const fresh=eligible.filter(newWord);
 // Preserve room for reviews, even with a large influx of new vocabulary.
 const ns=fresh.slice(0,Math.min(NEW_CAP,Math.floor((LESSON_CAP-Math.min(old.length,12))/3)));
 const reviews=old.slice(0,Math.min(LESSON_CAP-ns.length*3,old.length,12));
 const queue=[];
 for(let i=0;i<Math.max(ns.length,reviews.length);i++){if(reviews[i])queue.push({id:reviews[i].id,kind:'review'});if(ns[i])queue.push({id:ns[i].id,kind:'intro'})}
 for(const w of ns)queue.push({id:w.id,kind:'recognition'});
 for(const w of ns)queue.push({id:w.id,kind:'recall'});
 return {ids:[...ns,...reviews].map(w=>w.id),queue,newIds:ns.map(w=>w.id)};
}
function availableStages(w,kind){
 const b=bankData(w),context=!!(b?.contexts?.length||safeLessonContext(w.example,w.en));
 const choices=state.words.filter(x=>x.id!==w.id&&norm(x.ru)!==norm(w.ru)).length>=2;
 if(kind==='intro')return ['intro'];
 if(kind==='recognition')return [...(choices?['recognize']:[]),...(context?['context']:[]),...(b?.similar&&answerKey(b.similar.other)!==answerKey(w.en)?['similar']:[]),'reversecard'];
 if(kind==='retry')return [...(context?['cloze','context']:[]),...(choices?['recognize']:[]),'support','write'];
 const a=['write','support','reversecard'];
 if(context)a.push('context','cloze');
 if(b?.story)a.push('story','reading');if(b?.similar&&answerKey(b.similar.other)!==answerKey(w.en))a.push('similar');if(b?.dialogue)a.push('dialogue');if(b?.situation)a.push('situation');
 if(b?.paraphrase)a.push('paraphrase');if(b?.translation)a.push('translation');
 if(b)a.push('compose');if(window.speechSynthesis&&typeof SpeechSynthesisUtterance!=='undefined')a.push('dictation');
 if(kind==='recall')return a.filter(x=>!['reversecard','context','similar','reading'].includes(x));
 return a;
}
function selectStage(w,t){
 const used=daily.records?.[w.id]?.used||[],last=w.lastMechanic;
 let choices=availableStages(w,t.kind).filter(x=>!used.includes(x)&&x!==last);
 if(!choices.length)choices=availableStages(w,t.kind).filter(x=>!used.includes(x));
 if(!choices.length)choices=availableStages(w,t.kind);
 if(t.kind==='recall'&&(daily.records?.[w.id]?.errors||daily.records?.[w.id]?.initialRating===0))choices=choices.filter(x=>['support','cloze','story','dialogue','write','situation'].includes(x));
 if(!choices.length)choices=['write'];
 // Give fresh context questions an opportunity to appear without forcing every word through them.
 return shuffle(choices)[0];
}
function lessonContext(w,t){if(t.prefetchedExample?.stage===t.stage&&safeLessonContext(t.prefetchedExample.example,w.en))return t.prefetchedExample.example;const b=bankData(w),options=[...(b?.contexts||[]),w.example].filter(v=>safeLessonContext(v,w.en));if(t.stage==='story'||t.stage==='reading')return b?.story||options[0]||'';if(t.stage==='dialogue')return b?.dialogue||options[0]||'';const alternatives=options.filter(v=>v!==w.lastContext);const pool=alternatives.length?alternatives:options,ready=pool.filter(x=>window.libraryCachedSentenceTranslation?.(x.replace('___',w.en)));return shuffle(ready.length?ready:pool)[0]||''}
function adaptTask(t,w){
 if(t.stage)return;
 t.stage=selectStage(w,t);
 if(['context','cloze','story','dialogue','intro','reading'].includes(t.stage))t.example=lessonContext(w,t);
 const b=bankData(w);
 if(t.stage==='intro')t.association=b?.association||'';
 if(['situation','paraphrase','translation'].includes(t.stage))t.prompt=b?.[t.stage]||'';
 if(t.stage==='similar'){t.example=b.similar.prompt;t.choices=shuffle([{text:w.en,ok:true},{text:b.similar.other,ok:false}]);t.explanation=b.similar.explanation}
 if(t.stage==='recognize'){
 const seen=new Set([norm(w.ru)]);t.choices=shuffle(state.words.filter(x=>x.id!==w.id)).filter(x=>{const k=norm(x.ru);if(seen.has(k))return false;seen.add(k);return true}).slice(0,3).map(x=>({text:x.ru,ok:false}));t.choices=shuffle([...t.choices,{text:w.ru,ok:true}]);
 }
}
function createLesson(){
 const plan=planWords(state.words);
 if(!plan.queue.length)return null;
 return {...plan,version:3,done:[],deferred:[],records:{},mistakes:0,attempts:0,locked:false,limit:LESSON_CAP,createdAt:Date.now()};
}
const priorActiveDaily=activeDaily;activeDaily=function(){return !!(daily&&Array.isArray(daily.queue)&&daily.queue.some(t=>state.words.some(w=>w.id===t.id)))};
startDaily=function(){
 clearTimeout(advanceTimer);session=null;
 if(activeDaily()&&daily.version!==3){
 // Keep prior answers and completed words; migrate only the remaining words to short reviews.
 const remaining=[...new Set(daily.queue.map(t=>t.id))].filter(id=>state.words.some(w=>w.id===id)).slice(0,LESSON_CAP);
 const done=(daily.done||[]).filter(id=>state.words.some(w=>w.id===id));
 daily={version:3,ids:[...new Set([...done,...remaining])],newIds:[],queue:remaining.map(id=>({id,kind:'review'})),done,deferred:[],records:{},mistakes:0,attempts:0,limit:LESSON_CAP,locked:false};
 }
 if(!activeDaily())daily=createLesson();
 if(!daily){page='daily';renderNav();showDaily();return}
 daily.queue=daily.queue.filter(t=>state.words.some(w=>w.id===t.id));
 page='daily';renderNav();showDaily();warmExerciseBank(daily.ids);
};
const dailyLabels={intro:'Знакомство',recognize:'Выбери перевод',context:'Значение в контексте',cloze:'Слово в предложении',story:'История с пропуском',dialogue:'Закончи диалог',situation:'Слово по ситуации',similar:'Похожие слова',reading:'Мини-история',paraphrase:'Перефразируй',translation:'Переведи предложение',compose:'Составь предложение',reversecard:'Вспомни значение',dictation:'На слух',support:'Восстанови слово',write:'Напиши по-английски'};
function tokenMarkup(text){return text.split(/([A-Za-z]+(?:['’\-][A-Za-z]+)*)/g).map((part,i)=>i%2?'<button type="button" class="context-token" data-word="'+esc(part)+'" onclick="lookupContext(this.dataset.word)">'+esc(part)+'</button>':esc(part)).join('')}
function taskContext(t,w,showWord){
 const p=t.example.split('___');contextSentence=p.join(showWord?w.en:'[пропуск]');
 return '<div class="context-sentence">'+tokenMarkup(p[0])+(showWord?'<strong class="context-target">'+esc(w.en)+'</strong>':'<strong class="context-target">____</strong>')+tokenMarkup(p[1].replace(/\.\s*$/,''))+'</div><div id="lookupPanel" aria-live="polite"></div>';
}
function lessonInput(placeholder='Ответ по-английски'){return '<form onsubmit="event.preventDefault();checkDaily()"><input id="dailyResponse" maxlength="400" autocomplete="off" placeholder="'+esc(placeholder)+'"><div class="page-actions"><button type="submit">Проверить</button><button type="button" class="ghost" onclick="dailyAnswer(false)">Не помню</button></div></form>'}
function showLessonEnd(){
 const d=daily,done=d?.done?.length||0,remaining=d?.deferred?.length||0;
 $('main').innerHTML='<div class="exercise-shell"><article class="page exercise-page"><h1 class="page-title">'+(d?'Глава завершена':'На сегодня всё повторено')+'</h1>'+(d?'<p>'+d.attempts+' заданий · '+done+' слов закреплено</p><p>'+remaining+' слов вернутся на следующем повторении.</p>':'<p>Следующее повторение появится по расписанию.</p>')+'<button onclick="go(\'home\')">К читальному столу</button></article></div>';
}
showDaily=function(){
 clearTimeout(advanceTimer);lookupToken++;lookupDraft=null;if(page!=='daily')return;
 if(!daily||!daily.queue.length){showLessonEnd();return}
 const d=daily,t=d.queue[0],w=dailyWord();if(!w){d.queue.shift();showDaily();return}
 d.locked=false;adaptTask(t,w);validateLessonTask(t,w);persistDaily();let html='',stage=t.stage;
 // The question never waits for a network request. Freeze its available cue now.
 if(['cloze','story','dialogue'].includes(stage)&&t.example)libraryFreezeClozeCue(t,w);
 if(stage==='intro'||stage==='reversecard'){
 html='<button class="study-card" id="introCard" onclick="flipAdaptiveCard()"><span class="study-term">'+esc(w.en)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span></button><div id="introActions"></div>';
 }else if(stage==='recognize'||stage==='similar'){
 html=(stage==='similar'?'<p class="prompt-sub">Выбери слово, подходящее по смыслу</p>'+taskContext(t,w,false):'<div class="prompt">'+esc(w.en)+'</div>')+'<div class="options">'+t.choices.map((x,i)=>'<button class="alt" onclick="dailyAnswer('+x.ok+')">'+esc(x.text)+'</button>').join('')+'<button class="ghost" onclick="dailyAnswer(false)">Не помню</button></div>';
 }else if(['context','cloze','story','dialogue','reading'].includes(stage)&&t.example){
 html= (['context','reading'].includes(stage)?'<p class="prompt-sub">Прочитай и напиши перевод выделенного слова</p>':'')+taskContext(t,w,['context','reading'].includes(stage))+lessonInput(['context','reading'].includes(stage)?'Ответ по-русски':'Ответ по-английски');
 }else if(stage==='situation'){
 html='<div class="prompt">'+esc(t.prompt)+'</div>'+lessonInput();
 }else if(['paraphrase','translation','compose'].includes(stage)){
 const prompt=stage==='compose'?'Составь своё предложение со словом '+w.en:stage==='paraphrase'?'Перефразируй, используя '+w.en+': '+t.prompt:t.prompt;
 html='<div class="prompt">'+esc(prompt)+'</div>'+lessonInput('Напиши предложение по-английски');
 }else if(stage==='dictation'){
 html='<p class="prompt-sub">Послушай и напиши слово</p><button class="alt" onclick="playDailyWord()">🔊 Прослушать</button>'+lessonInput();
 }else{
 html='<div class="prompt">'+esc(w.ru)+'</div>'+(stage==='support'?'<p class="prompt-sub">'+w.en.trim().split(/\s+/).map((word,j)=>'<span style="display:inline-block;margin:0 .28em;white-space:nowrap">'+esc([...word].map((c,i)=>j===0&&i===0||!/[a-z]/i.test(c)?c:'·').join(' '))+'</span>').join(' ')+'</p>':'')+lessonInput();
 }
 $('main').innerHTML='<div class="exercise-shell"><article class="page exercise-page"><div class="exercise-header"><small>'+esc(dailyLabels[stage]||'Повторение')+'</small><small>'+Math.min(d.attempts+1,d.limit)+' / '+Math.min(d.attempts+d.queue.length,d.limit)+' заданий</small></div><div class="progress"><i style="width:'+100*d.attempts/Math.max(1,d.attempts+d.queue.length)+'%"></i></div>'+html+'<div id="feedback" aria-live="polite"></div></article></div>';
 focusAnswer();
};
function playDailyWord(){try{const u=new SpeechSynthesisUtterance(dailyWord().en);u.lang='en-US';speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){$('feedback').textContent='Озвучка недоступна. Можно пропустить.'}}
function flipAdaptiveCard(){
 const b=$('introCard'),t=daily.queue[0],w=dailyWord();if(!b||daily.locked)return;
 const back=b.dataset.back==='1';b.dataset.back=back?'0':'1';b.innerHTML='<span class="study-term">'+esc(back?w.en:w.ru)+'</span><span class="study-caption">Нажми, чтобы перевернуть</span>';
 if(!back){$('introActions').innerHTML=(t.example?taskContext(t,w,true):'')+(t.association?'<p class="prompt-sub">Ассоциация: '+esc(t.association)+'</p>':'')+(t.kind==='intro'?'<button onclick="finishIntro()">Продолжить</button>':'<div class="page-actions"><button onclick="dailyAnswer(true)">Знала</button><button class="alt" onclick="dailyAnswer(false)">Не помню</button></div>')}
 else $('introActions').replaceChildren();
}
function lessonRecord(w){return daily.records[w.id]||(daily.records[w.id]={used:[],errors:0,correct:0})}
function finishIntro(){if(daily.queue[0]?.kind!=='intro'||daily.locked)return;finishAdaptive(null)}
function finishAdaptive(ok,feedback=''){
 const d=daily,t=d?.queue[0],w=t&&dailyWord();if(page!=='daily'||!w||d.locked)return;
 d.locked=true;d.attempts++;const rec=lessonRecord(w);rec.used.push(t.stage);d.queue.shift();
 if(t.example)w.lastContext=t.example;if(ok!==null){w.lastMechanic=t.stage;state.history.push({id:w.id,ok,mode:'guided-'+t.stage,at:Date.now()});w[ok?'correct':'wrong']=(w[ok?'correct':'wrong']||0)+1;if(ok)rec.correct++;else{rec.errors++;d.mistakes++}}
 if(ok===false&&t.kind==='review'&&d.attempts+d.queue.length<d.limit)d.queue.push({id:w.id,kind:'retry'});
 if(!d.queue.some(x=>x.id===w.id)){
 const success=rec.correct>0&&ok===true;
 if(success){w.level=rec.errors?Math.max(1,w.level||0):Math.min(6,(w.level||0)+1);w.confidence=2;w.due=Date.now()+((rec.errors||rec.assisted)?1:[0,1,3,7,14,30,90][w.level])*86400000;d.done.push(w.id)}
 else{w.level=Math.max(0,(w.level||0)-1);w.confidence=1;w.due=Date.now()+86400000;d.deferred.push(w.id)}
 }
 save();persistDaily();document.querySelectorAll('.exercise-page button,.exercise-page input').forEach(e=>{if(!e.classList.contains('exit-daily'))e.disabled=true});
 if(ok===null||ok===true&&!feedback){$('feedback').innerHTML=ok===true?'<div class="feedback ok">✓ Верно</div>':'';advanceTimer=setTimeout(()=>{if(page==='daily')showDaily()},ok===null?30:300)}
 else $('feedback').innerHTML='<div class="feedback '+(ok?'ok':'error')+'">'+esc(ok===true?'✓ Верно':feedback||('Правильный ответ: '+w.en+' — '+w.ru))+'</div><button class="alt" onclick="showDaily()">Продолжить</button>';
}
dailyAnswer=function(ok){const t=daily?.queue[0];finishAdaptive(ok,t?.explanation||'')};
checkDaily=async function(){
 const d=daily,t=d?.queue[0],w=t&&dailyWord(),input=$('dailyResponse');if(!input?.value.trim()||d.locked||!w)return;
 const value=input.value.trim(),stage=t.stage;
 if(!['context','reading','paraphrase','translation','compose'].includes(stage)){
 const g=gradeText(value,w);if(g==='typo'&&!t.typoUsed){t.typoUsed=true;typoNotice(w,input);persistDaily();return}finishAdaptive(g==='exact');return
 }
 if(['context','reading'].includes(stage)){
 const variants=w.ru.split(/[;,/]/).map(ruKey).filter(Boolean),a=ruKey(value);if(variants.includes(a)){finishAdaptive(true);return}
 if(!t.typoUsed&&variants.some(v=>v.length>=5&&editDistance(v,a)===1)){t.typoUsed=true;$('feedback').textContent='Небольшая опечатка. Попробуй ещё раз: '+w.ru;input.value='';input.focus();persistDaily();return}
 }
 const uid=cloudUser?.id;d.locked=true;input.disabled=true;$('feedback').textContent='Проверяем ответ…';
 const question=['context','reading'].includes(stage)?'Переведи только '+w.en+' на русский в контексте '+t.example.replace('___',w.en)+'. Допустимые значения: '+w.ru:stage==='compose'?'Проверь, что предложение естественное и использует слово '+w.en+' в значении '+w.ru:stage==='paraphrase'?'Перефразируй '+t.prompt+' с использованием '+w.en: 'Переведи '+t.prompt+' на английский, употребив '+w.en;
 try{const g=await libraryAI('grade',{question,answer:value});if(page!=='daily'||daily!==d||d.queue[0]!==t||cloudUser?.id!==uid)return;d.locked=false;if(typeof g?.correct!=='boolean')throw Error('Не удалось проверить');finishAdaptive(g.correct,(g.correct?'✓ ':'')+(g.feedback||'')+(g.example?' · '+g.example:''))}
 catch(e){if(page==='daily'&&daily===d&&d.queue[0]===t&&cloudUser?.id===uid){d.locked=false;input.disabled=false;$('feedback').innerHTML='<div class="feedback">ИИ недоступен. Словарный перевод: '+esc(w.ru)+'</div><button class="alt" onclick="finishAdaptive(null)">Отложить без ошибки</button>'}}
};
const homeBeforeAdaptive=renderHome;renderHome=function(m){homeBeforeAdaptive(m);const right=m.querySelector('.desk-lesson .right-leaf');if(!right)return;const plan=activeDaily()?null:planWords(state.words);const ids=plan?plan.ids:daily.queue.map(t=>t.id);const remaining=state.words.filter(w=>ids.includes(w.id));const fresh=remaining.filter(w=>plan?plan.newIds.includes(w.id):daily.newIds?.includes(w.id));const counts=right.querySelector('.lesson-count');if(counts)counts.innerHTML='<div><b>'+fresh.length+'</b><small>Новых слов</small></div><div><b>'+(remaining.length-fresh.length)+'</b><small>На повторение</small></div>';const p=right.querySelector('p');if(p)p.textContent=remaining.length?'В уроке: '+(plan?plan.queue.length:daily.queue.length)+' заданий · до 24 за урок':'На сегодня всё повторено';const b=right.querySelector('button');if(b)b.textContent=activeDaily()?'Продолжить урок →':remaining.length?'Начать урок →':'Урок завершён';if(b&&!remaining.length)b.disabled=true};

