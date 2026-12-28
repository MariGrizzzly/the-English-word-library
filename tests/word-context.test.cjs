const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let id=10,saves=0,persists=0,inserted='',position='',cue,button,anchor,root;
const fields={source:{value:'Гарри Поттер и философский камень'},theme:{value:'Книга'},bulk:{value:''},msg:{textContent:'',insertAdjacentHTML(){}}};
function dom(){
 inserted='';button={};cue={querySelector:s=>s==='button'&&inserted.includes('<button')?button:null,setAttribute(){},innerHTML:''};
 anchor={insertAdjacentHTML(where,html){position=where;inserted=html}};
 root={querySelector:s=>s==='#wordContextCue'?null:anchor};
}
dom();
const c=vm.createContext({
 state:{words:[]},page:'words',daily:null,cloudUser:null,club:null,showDaily(){},importWords(){},
 $:id=>id==='wordContextCue'?cue:fields[id],flipAdaptiveCard(){},
 libraryFlow:{around(name,wrap){if(name.endsWith('repair-lesson-context'))c.showDaily=wrap(c.showDaily)}},
 document:{createElement:()=>({}),head:{appendChild(){}},querySelector:()=>root},
 dailyWord(){return c.state.words.find(w=>w.id===c.daily.queue[0].id)},
 esc:s=>String(s).replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[x])),
 save(){saves++},render(){},persistDaily(){persists++},makeWordId(){return id++}
});
vm.runInContext(src('src/core/import-duplicates.js')+'\n'+src('src/core/word-context.js'),c);
const run=s=>vm.runInContext(s,c);
const arr=s=>JSON.parse(JSON.stringify(run(s)));
const importList=raw=>{fields.bulk.value=raw;c.page='words';run('importWords()')};
importList('pretend — притворяться | Миссис Дурсль скрывала существование сестры.\nneck — шея\nbear — выносить; терпеть | Не могла вынести мысли — секрет раскроется.');
assert.equal(c.state.words.length,3);
const w=c.state.words[0];
assert.equal(w.ru,'притворяться');
assert.deepEqual(arr('wordContextHints(state.words[0].notes)'),['Миссис Дурсль скрывала существование сестры.']);
assert.equal(c.state.words[1].notes,'');
assert.equal(c.state.words[2].ru,'выносить; терпеть');
assert.ok(c.state.words[2].notes.includes('— секрет'));
assert.deepEqual(Array.from(w.sources),[fields.source.value]);
w.notes='Старая заметка\n'+w.notes;w.level=3;w.correct=10;w.due=12345;
importList('pretend — делать вид | Ещё одна ассоциация\npretend — делать вид | Ещё одна ассоциация');
assert.equal(c.state.words.length,3);
assert.equal(w.level,3);assert.equal(w.correct,10);assert.equal(w.due,12345);
assert.equal(w.ru,'притворяться; делать вид');
assert.equal(run('wordOrdinaryNotes(state.words[0].notes)'),'Старая заметка');
assert.equal(arr('wordContextHints(state.words[0].notes)').length,2);
assert.equal(run("wordNotesWithContext('Обычная заметка',[])"),'Обычная заметка');
// Two in-batch entries collapse into one card with both contexts.
importList('tabby — полосатая кошка | Кошка Макгонагалл\ntabby — полосатая кошка | Полосатая кошка на стене');
assert.equal(c.state.words.length,4);assert.equal(arr('wordContextHints(state.words[3].notes)').length,2);
function task(stage,level=0,extra={}){
 dom();w.level=level;c.page='daily';c.daily={queue:[{id:w.id,stage,...extra}],locked:false};run('showDaily()');
}
// Illustrated scenes take precedence. Generic entries retain their imported cues.
task('intro');assert.match(inserted,/Петунья/);
w.sources=[];
task('intro');assert.match(inserted,/Миссис Дурсль/);assert.equal(position,'afterend');assert.ok(!inserted.includes(fields.source.value));assert.ok(!c.daily.queue[0].hintLevel);
task('recognize');assert.match(inserted,/Вспомнить контекст/);assert.ok(!inserted.includes('Миссис'));button.onclick();assert.match(cue.innerHTML,/Миссис/);assert.equal(c.daily.queue[0].hintLevel,1);assert.equal(persists,1);
task('write',0,{contextHintShown:true,hintLevel:1});assert.match(inserted,/Миссис/);
task('write',2);assert.equal(inserted,'');
task('cloze',0);assert.equal(inserted,'');
task('dictation',0);assert.equal(inserted,'');
task('relearn',4);assert.match(inserted,/Миссис/);
task('recognize');c.daily.locked=true;button.onclick();assert.ok(!c.daily.queue[0].hintLevel);
w.notes='general';task('intro');assert.equal(inserted,'');
w.notes='Контекст: <script>test</script>';task('intro');assert.match(inserted,/&lt;script&gt;/);
c.daily=null;assert.doesNotThrow(()=>run('showDaily()'));
console.log('Word context: import, deduplication, notes, progression, restored cue, escaping and missing lesson checks passed.');
