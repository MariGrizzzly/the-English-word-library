const test=require('node:test'),assert=require('node:assert/strict');
const {fixture}=require('./helpers/application-fixture.cjs');
const json=x=>JSON.parse(JSON.stringify(x));
test('catalog remains import-first, filters by actual stage, and restores selected filters',()=>{
 const f=fixture();f.signIn();
 f.run("state.words=seedState().words.slice(0,3);state.words[0].level=4;state.words[1].level=2;page='words';renderWords($('main'))");
 assert.ok(f.main.markup.indexOf('id="bulk"')<f.main.markup.indexOf('id="search"'));
 assert.doesNotMatch(f.main.markup,/Экспорт CSV/);
 assert.match(f.main.markup,/id="filterStage"/);
 f.run("$('filterStage').value='mastered';listWords()");
 assert.match(f.ids.get('wordlist').markup,/whatever/);
 assert.doesNotMatch(f.ids.get('wordlist').markup,/blanket/);
 assert.match(f.ids.get('wordlist').markup,/Хорошо освоены/);
 f.run("renderWords($('main'))");
 assert.equal(f.ids.get('filterStage').value,'mastered');
 f.run("$('search').value='nothing to match';listWords()");
 assert.match(f.ids.get('wordlist').markup,/Ничего не найдено/);
 f.run("cloudUser={id:'different-user'};renderWords($('main'))");
 assert.equal(f.ids.get('search').value,'');
 assert.equal(f.ids.get('filterStage').value,'');
});
test('word edit validation normalizes editable fields only, leaving learning state and identity intact',()=>{
 const f=fixture();f.signIn();
 const result=json(f.run(`(()=>{const word={id:42,level:4,due:12345,correct:10,wrong:2}; const fields={en:' test ',ru:' тест ',theme:' ',sources:'a; b ;',note:'note',context:'one | two',example:' ___ '}; const data=wordEditValues(fields);Object.assign(word,data);return {word,bad:wordEditValues({...fields,en:'  '}),markup:libraryCatalogView.editor({...data,sources:'a;b',context:'</textarea><script>bad</script>'})}})()`));
 assert.deepEqual(result.word,{id:42,level:4,due:12345,correct:10,wrong:2,en:'test',ru:'тест',theme:'General Collection',sources:['a','b'],notes:'note\nКонтекст: one\nКонтекст: two',example:'___'});
 assert.equal(result.bad,null);
 assert.doesNotMatch(result.markup,/<script>/);assert.match(result.markup,/&lt;\/textarea&gt;/);
});
test('practice recommendation ranks distinct active error words and excludes unavailable audio or context',()=>{
 const f=fixture();f.signIn();
 const profiles=[{word:{example:''},active:[{key:'recall'},{key:'listening'}]},{word:{example:''},active:[{key:'recall'},{key:'listening'},{key:'context'}]},{word:{example:''},active:[{key:'listening'},{key:'context'}]}];
 f.ctx.profilesForTest=profiles;
 assert.equal(f.run("practiceRecommendation(profilesForTest,false,w=>false).mode"),3);
 assert.equal(f.run("practiceRecommendation(profilesForTest,true,w=>false).mode"),'listen');
 assert.equal(f.run("practiceRecommendation([],true,w=>true)"),null);
});
test('progress explicitly distinguishes mastered, in study and unstarted; book links and empty state are actionable',()=>{
 const f=fixture();f.signIn();
 const result=f.run(`libraryProgressView.layout({groups:[{key:'mastered',count:2,words:[],label:'m',color:'#294438'},{key:'new',count:3,words:[],label:'n',color:'#ded5c0'}],total:10,started:7,today:{total:0,streak:0},graded:0,ok:0,themeRows:[{theme:'Test',index:4,started:2,total:3,groups:[]}],attention:[]})`);
 assert.match(result,/2 <small>\/ 10<\/small>/);
 assert.match(result,/5 в изучении · 3 ещё не начаты/);
 assert.match(result,/openTheme\(4\)/);
 assert.match(f.run('libraryReviewView.emptyLibrary()'),/Добавить слова/);
 assert.match(f.run("libraryReviewView.attention([{en:'word',ru:'слово',labels:'Написание',reviewLabel:'Завтра'}])"),/openErrors\(\)/);
});
