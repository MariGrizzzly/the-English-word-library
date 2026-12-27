const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {snapshots}=require('./helpers/presentation-scenarios.cjs');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const freeze=o=>{for(const v of Object.values(o))if(v&&typeof v==='object')freeze(v);return Object.freeze(o)};
function isolated(name,variable){
 const c=vm.createContext({esc});
 // No store, queue, account, clock adapter, document, network, or controller globals.
 vm.runInContext(fs.readFileSync('src/design/views/'+name+'.js','utf8'),c);
 return vm.runInContext(variable,c);
}
test('daily view renders all question types with only explicit frozen input; escapes words and prompts',()=>{
 const view=isolated('lesson','libraryLessonView');
 const en='<img src=x onerror=alert(1)>',ru='<script>bad</script>',example='Choose ___ today.';
 for(const stage of ['intro','reversecard','recognize','similar','context','cloze','story','dialogue','reading','situation','paraphrase','translation','compose','dictation','support','write']){
  const model=freeze({stage,en,ru,example,question:ru,choices:[{text:ru,ok:true}],attempts:1,limit:10,remaining:2});
  const context=view.context(example,en,['context','reading'].includes(stage));
  const html=view.task(model,context);
  assert.match(html,/id="feedback"/);assert.ok(!html.includes('<script>'));assert.ok(!html.includes('<img src=x'));
  assert.match(html,/2 \/ 3 заданий/);
  if(['cloze','support','write','compose','dictation'].includes(stage))assert.match(html,/id="dailyResponse"/);
 }
 assert.match(view.correction(en,ru,'Исправь'),/Пропустить/);
 assert.match(view.audio(freeze({recovery:true,example,en,attempts:1,remaining:2})),/recoveryCard/);
 assert.match(view.audio(freeze({recovery:false,choices:[{text:ru,ok:true}],attempts:0,remaining:1})),/dailyAnswer\(true\)/);
 assert.match(view.dispute(true,ru,en),/&lt;script&gt;/);
});
test('other view modules can render without learner data globals; user-provided text is escaped',()=>{
 const h=isolated('home','libraryHomeView'),cat=isolated('catalog','libraryCatalogView'),p=isolated('progress','libraryProgressView'),r=isolated('review','libraryReviewView'),cl=isolated('club','libraryClubView'),g=isolated('grammar','libraryGrammarView');
 const evil='<img src=x onerror=alert(1)>';
 const html=h.layout(freeze({date:'1 января',pendingCount:1,fresh:1,repeats:0,errors:0,latest:evil,latestCount:1,masteredCount:0,total:1,books:[{theme:evil,wordCount:1,masteredCount:0,progress:0}]}));
 assert.equal(html.split('&lt;img').length-1,2);assert.ok(!html.includes(evil));
 assert.match(cat.words(freeze([{id:1,en:evil,ru:evil}])),/&lt;img/);
 assert.match(p.layout(freeze({groups:[],total:0,started:0,today:{total:0,streak:0},graded:0,ok:0,themeRows:[],attention:[]})),/Пока нет ошибок/);
 assert.match(r.end(freeze({reviewKind:'errors',remaining:0,available:1,grammar:{attempts:1},attempts:3,count:2,deferred:1})),/2 слова закреплено/);
 assert.match(r.errors(freeze({n:0,counts:[],max:1,verb:'сопротивляются',active:false})),/Лексические вредители пока притихли/);
 assert.match(cl.loading(evil),/&lt;img/);
 assert.match(g.book(freeze([{chapter:'time',title:evil,explain:evil,examples:['Meet ___ noon.'],answer:['at'],progress:{stage:0,level:0}}])),/&lt;img/);
});
test('real controllers drive separated views through home, lesson, review, grammar and club scenarios',async()=>{
 const s=await snapshots('.');
 assert.equal(Object.keys(s).length,50);
 assert.match(s['home-review'].extra.lessonButton.text,/Начать повторение/);
 assert.match(s['home-active'].extra.lessonButton.text,/Продолжить работу над ошибками/);
 assert.match(s['home-grammar'].extra.right.markup,/Остались задания по грамматике/);
 assert.match(s['home-done'].extra.right.markup,/На сегодня всё повторено/);
 for(const [name,x] of Object.entries(s))if(name.startsWith('task-')){
  assert.equal(x.daily.queue[0].stage,name.slice(5),name+' must actually render the requested stage');
  assert.equal(x.daily.attempts,2);assert.match(x.markup,/id="feedback"/);
 }
 assert.match(s['task-compose'].markup,/Составь своё предложение/);
 assert.match(s['task-listenMeaning'].markup,/Аудирование/);
 assert.match(s['end-extra'].extra.root,/Дополнительная глава завершена/);
 assert.match(s['grammar-book'].markup,/At a time/);
 assert.match(s['grammar-choice-feedback'].extra.feedback,/Верно!/);
 assert.match(s['grammar-complete'].markup,/Грамматическая глава завершена/);
 assert.match(s['club-loaded'].markup,/Reader &lt;A&gt;/);
 assert.match(s['club-filtered'].markup,/За 1 янв/);
 assert.match(s['club-preview'].extra.club.markup,/БИТВА НЕДЕЛИ/);
});

test('positive feedback shows the verdict once and preserves detail, negative feedback and escaping',()=>{
 const view=isolated('lesson','libraryLessonView');
 for(const [input,expected] of [
  ['Верно! Ответ засчитан.','✓ Верно · Ответ засчитан.'],
  ['Верно! Обрати внимание на артикль: the book','✓ Верно · Обрати внимание на артикль: the book'],
  ['✓ Верно. Отличное предложение.','✓ Верно · Отличное предложение.'],
  ['Верно','✓ Верно'],
  ['Ответ засчитан.','✓ Верно · Ответ засчитан.'],
  ['','✓ Верно'],
  ['Верное употребление слова','✓ Верно · Верное употребление слова']
 ]){
  const html=view.ladderFeedback(true,input,'word','слово',false);
  assert.ok(html.includes('>'+expected+'</div>'),input);
 }
 assert.match(view.ladderFeedback(false,'Не тот вариант','word','слово',false),/Не тот вариант/);
 assert.match(view.ladderFeedback(true,'Верно! <script>bad<\/script>','word','слово',false),/&lt;script&gt;/);
});
