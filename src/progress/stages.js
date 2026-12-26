/* Visible learning stages: progress starts at first contact, not at mastery. */
const progressStages=[
 {key:'new',label:'Ещё не начаты',description:'Слова ждут первого знакомства.',color:'#ded5c0'},
 {key:'learning',label:'В процессе изучения',description:'Знакомство началось, но ещё нужно потренироваться.',color:'#b79561'},
 {key:'first',label:'Первично закреплены',description:'Первый этап пройден. Следующее повторение проверит, сохранилось ли слово в памяти.',color:'#9aa67a'},
 {key:'repeat',label:'Закрепляются',description:'Слова уже на следующих этапах интервального повторения.',color:'#66866c'},
 {key:'mastered',label:'Хорошо освоены',description:'Слова достигли уровня 4 или выше. Периодические повторения сохраняются.',color:'#294438'}
];
function progressStage(w){
 const level=Number(w.level)||0;
 if(level>=4)return 'mastered';
 if(level>=2)return 'repeat';
 if(level===1)return 'first';
 const rec=daily?.records?.[w.id];
 if(!newWord(w)||rec?.used?.length)return 'learning';
 return 'new';
}
function progressGroups(words=state.words){return progressStages.map(stage=>({...stage,words:words.filter(w=>progressStage(w)===stage.key)}))}
function progressStarted(){return state.words.filter(w=>progressStage(w)!=='new').length}
let selectedProgressStage=null;
function setProgressStage(key){selectedProgressStage=selectedProgressStage===key?null:key;renderStats($('main'))}
function nextReviewLabel(w){
 if(progressStage(w)==='new')return 'Первое знакомство';
 if(daily?.queue?.some(t=>t.id===w.id)&&progressStage(w)==='learning')return 'В текущем уроке';
 if(!w.due||w.due<=Date.now())return 'Пора повторить';
 const today=localDay(),tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
 return localDay(w.due)===localDay(tomorrow)?'Завтра':new Date(w.due).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
}
libraryFlow.base("progress/stages:progress-stages",function(m){
 const groups=progressGroups(),total=state.words.length,started=progressStarted(),today=todayLearning(),graded=state.history.filter(h=>h.rating!=='partial'),ok=graded.filter(h=>h.ok).length;
 const wordRow=w=>({en:w.en,ru:w.ru,reviewLabel:nextReviewLabel(w),wrong:w.wrong});
 const themeRows=themes().map((theme,index)=>{const words=state.words.filter(w=>(w.theme||'General Collection')===theme);return {theme,index,started:words.filter(w=>progressStage(w)!=='new').length,total:words.length,groups:progressGroups(words).map(g=>({label:g.label,color:g.color,count:g.words.length}))}});
 m.innerHTML=libraryProgressView.layout({groups:groups.map(g=>({...g,count:g.words.length,words:g.words.slice().sort((a,b)=>(a.due||0)-(b.due||0)).map(wordRow)})),total,started,today,graded:graded.length,ok,themeRows,attention:state.words.filter(w=>w.wrong).sort((a,b)=>b.wrong-a.wrong).slice(0,8).map(wordRow)});
});

libraryFlow.around("progress/stages:memory-strip",memoryHomeBefore=>function(m){
 memoryHomeBefore(m);libraryHomeView.memory(m,progressStarted(),state.words.length);
});
