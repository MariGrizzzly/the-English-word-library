const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm'),fs=require('node:fs');
const view=name=>vm.runInNewContext(fs.readFileSync('src/ai/librarian.js','utf8')+'\n'+fs.readFileSync('src/design/views/'+name+'.js','utf8')+'\nlibrary'+name[0].toUpperCase()+name.slice(1)+'View',{esc:s=>String(s).replaceAll('<','&lt;')});
const review=view('review'),lesson=view('lesson');
const render=(first,recovered,retry,learned=0,practice=0)=>{
 const groups={};
 for(const [key,n] of Object.entries({first,recovered,retry,learned,practice}))groups[key]=Array(n).fill('example');
 return review.end({recap:{groups,adaptiveReview:true,variant:0},attempts:67,count:19,deferred:1,grammar:{attempts:4}});
};
test('chapter separates recall and repair',()=>{
 const html=render(14,5,1);
 assert.match(html,/20 слов в главе/);
 assert.match(html,/Сразу по памяти<\/span> <b>14/);
 assert.match(html,/На повторение<\/span> <b>6/);
 assert.match(html,/67 заданий со словами · 4 задания по грамматике/);
 assert.doesNotMatch(html,/Завершено слов|recall-track|Подробнее о результате|chapter-levels/);
});
test('mixed and empty chapters',()=>{
 const mixed=render(2,1,1,3,2);
 assert.match(mixed,/9 слов в главе/);
 assert.match(mixed,/Новые слова<\/span> <b>3/);
 assert.match(mixed,/Дополнительная практика<\/span> <b>2/);
 assert.doesNotMatch(render(0,0,0),/chapter-result|NaN/);
 assert.match(render(0,0,1),/1 слово в главе/);
});
test('life situations give the meaning without supplying English',()=>{
 const task=(question,ru)=>lesson.task({stage:'situation',question,ru,en:'set a goal',attempts:15,limit:18,remaining:3});
 const html=task('Друг спрашивает, с чего начать.','поставить цель');
 assert.match(html,/поставить цель/);
 assert.doesNotMatch(html,/set a goal/);
 assert.doesNotMatch(task('Друг спрашивает, с чего начать.','<b>цель'),/<b>цель/);
 assert.equal(task('Передай смысл «поставить цель».','поставить цель').split('поставить цель').length,2);
});
test('actual level changes are exclusive and stable after later reviews',()=>{
 const recap=vm.runInNewContext(fs.readFileSync('src/learning/lesson-note.js','utf8')+'\nlibraryChapterRecap');
 const moves=[[3,4],[4,5],[2,3],[7,7],[4,2],[undefined,4]];
 const words=moves.map((_,id)=>({id,en:'word'+id,level:7}));
 const records=moves.map(([levelBefore,levelAfter])=>({levelBefore,levelAfter}));
 const data=recap({createdAt:100,done:words.map(w=>w.id),records},words,()=>[],{},()=>1,10);
 const html=review.end({recap:data});
 assert.match(html,/Хорошо освоены<\/span> <b>1/);
 assert.match(html,/Уровень вырос<\/span> <b>2/);
 assert.match(html,/Ур. 4 → 2/);
 assert.match(html,/Ур. 7 без изменений/);
 assert.equal((html.match(/<li>/g)||[]).length,6);
});
test('all ten words remain visible with just three level snapshots',()=>{
 const recap=vm.runInNewContext(fs.readFileSync('src/learning/lesson-note.js','utf8')+'\nlibraryChapterRecap');
 const words=Array.from({length:10},(_,id)=>({id,en:'term-'+id,level:2}));
 const records=words.slice(0,3).map(()=>({levelBefore:2,levelAfter:2}));
 const data=recap({createdAt:100,done:words.map(w=>w.id),records},words,w=>{
  const attempt={lessonId:100,mode:'guided-write',ok:true};
  return w.id<6?[attempt]:w.id<9?[{...attempt,ok:false},attempt]:[{...attempt,assisted:true}];
 },{},()=>1,10);
 const html=review.end({recap:data});
 assert.match(html,/10 слов в главе/);
 assert.deepEqual([...html.matchAll(/<b>(\d+)<\/b>/g)].map(m=>Number(m[1])),[6,3,1]);
 assert.equal((html.match(/без изменений/g)||[]).length,3);
 for(const w of words)assert.equal(html.split('>'+w.en+'<').length,2);
 assert.doesNotMatch(html,/data-librarian-aside|<details[^>]*>[^]*?<details[^>]*>[^]*?<\/details>\s*<\/details>/);
});
