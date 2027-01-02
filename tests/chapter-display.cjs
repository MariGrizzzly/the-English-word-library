const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm'),fs=require('node:fs');
const view=name=>vm.runInNewContext(fs.readFileSync('src/design/views/'+name+'.js','utf8')+'\nlibrary'+name[0].toUpperCase()+name.slice(1)+'View',{esc:s=>String(s).replaceAll('<','&lt;')});
const review=view('review'),lesson=view('lesson');
const render=(first,recovered,retry,learned=0,practice=0)=>{
 const groups={};
 for(const [key,n] of Object.entries({first,recovered,retry,learned,practice}))groups[key]=Array(n).fill('example');
 return review.end({recap:{groups,adaptiveReview:true,variant:0},attempts:67,count:19,deferred:1,grammar:{attempts:4}});
};
test('chapter separates recall and repair',()=>{
 const html=render(14,5,1);
 for(const label of ['14 из 20','6 из 20','Вспомнила после ошибки · 5','Ещё потренируем · 1','67 заданий со словами · 4 задания по грамматике'])assert.ok(html.includes(label),label);
 assert.doesNotMatch(html,/Завершено слов/);
});
test('mixed and empty chapters',()=>{
 const mixed=render(2,1,1,3,2);
 assert.match(mixed,/2 из 4/);
 assert.match(mixed,/Новые слова · 3/);
 assert.match(mixed,/Дополнительно разобрали · 2/);
 assert.doesNotMatch(render(0,0,0,3),/из 0|NaN|Вспомнила самостоятельно/);
 assert.match(render(0,0,1),/0 из 1/);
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
 assert.deepEqual(JSON.parse(JSON.stringify(data.changes)),{mastered:['word0'],up:['word1','word2'],same:['word3'],down:['word4']});
 const html=review.end({recap:data});
 assert.match(html,/Перешли в «Хорошо освоены» · 1/);
 assert.match(html,/Повысили уровень · 2/);
});
