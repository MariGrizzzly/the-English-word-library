/* Small checked vocabulary sets. Only use entries matching the saved sense. */
const libraryReviewMaterial=(()=>{
 const sets=[
  ['Погода',[['rain','дождь','Вода, которая падает с неба каплями.'],['snow','снег','Белые хлопья, падающие с неба зимой.'],['wind','ветер','Движение воздуха, от которого качаются деревья.'],['fog','туман','Облако у самой земли, из-за которого плохо видно дорогу.']]],
  ['Животные',[['cat','кошка','Домашнее животное, которое мурлычет.'],['dog','собака','Домашнее животное, которое лает.'],['horse','лошадь','Крупное животное, на котором ездят верхом.'],['rabbit','кролик','Зверёк с длинными ушами, которого разводят дома.']]],
  ['Фрукты',[['apple','яблоко','Круглый плод яблони.'],['pear','груша','Сочный плод, узкий у черенка и широкий внизу.'],['banana','банан','Длинный изогнутый плод в жёлтой кожуре.'],['lemon','лимон','Кислый жёлтый цитрус, который кладут в чай.']]],
  ['Мебель',[['chair','стул','Сиденье со спинкой для одного человека, обычно на четырёх ножках.'],['table','стол','Предмет мебели с плоской поверхностью, за которым едят.'],['bed','кровать','Предмет мебели с матрасом для сна.'],['sofa','диван','Мягкое сиденье со спинкой для нескольких человек.']]]
 ];
 const entries=new Map();
 for(const [category,items] of sets)for(const [en,ru,definition] of items)entries.set(en,{category,ru,definition});
 for(const [en,ru,definition] of [
  ['shadow','тень','Тёмный силуэт, который появляется, когда предмет загораживает свет.'],
  ['oversleep','проспать','Проснуться позже, чем собиралась, и из-за этого опоздать.'],
  ['embarrassed','смущённый','Такой человек чувствует неловкость, например из-за своей оговорки.'],
  ['reliable','надёжный','Так говорят о человеке, на которого можно положиться.']
 ])entries.set(en,{ru,definition});
 function item(w){
  const found=entries.get(answerKey(w.en));
  return found&&libraryWordPractice.matches(found.ru,w.ru)?found:null;
 }
 function cue(w){
  const personal=[...wordContextHints(w.notes),wordBookScene(w)?.[2]].find(x=>x&&x.length<=240&&/[а-яё]/iu.test(x)&&!containsTerm(x,w.en));
  if(personal)return {prompt:personal,caption:'Вспомни слово по контексту'};
  const definition=item(w)?.definition;
  if(definition)return {prompt:definition,caption:'Вспомни слово по определению'};
  return null;
 }
 function odd(w,available){
  const category=item(w)?.category;
  if(!category)return;
  const peers=new Set([w.en]),others=[];
  for(const x of available){
   const group=item(x)?.category;
   if(!group)continue;
   if(group===category)peers.add(x.en);else others.push(x.en);
  }
  if(peers.size<3||!others.length)return;
  const other=shuffle(others)[0];
  return {stage:'odd',prompt:'Тема «'+category+'». Какое слово лишнее?',solution:other,
   choices:shuffle([...peers].slice(0,3).concat(other).map(text=>({text,ok:text===other})))};
 }
 function contrast(w,other){
  if(!other||!other.ru||equivalentAnswer(w.en,other.en)||String(other.ru).split(/[;,/]/).some(x=>libraryWordPractice.matches(x,w.ru)))return;
  return {stage:'contrastPair',prompt:'Какое из двух слов значит «'+w.ru+'»?',solution:w.en+' — '+w.ru+' · '+other.en+' — '+other.ru,
   choices:shuffle([{text:w.en,ok:true},{text:other.en,ok:false}])};
 }
 function mask(term,value){
  const a=term.toLowerCase(),b=value.trim().toLowerCase();
  if(!/^[a-z]{4,60}$/.test(a)||!b)return;
  let i=0,j=0;
  while(i<a.length&&a[i]===b[i])i++;
  while(j<Math.min(a.length,b.length)-i&&a.at(-j-1)===b.at(-j-1))j++;
  if(a.length-i-j>3||i===a.length)return;
  return [...term].map((c,k)=>k>=i&&k<Math.max(i+1,a.length-j)?'·':c).join(' ');
 }
 return {cue,odd,contrast,mask};
})();
