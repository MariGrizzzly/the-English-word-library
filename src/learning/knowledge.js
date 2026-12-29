/* Shared vocabulary knowledge model. Derived from the existing personal answer journal. */
function createLibraryKnowledge(){
 const DAY=86400000;
 const labels={meaning:'Значение',recall:'Написание',listening:'Аудирование',dictation:'Диктант',context:'Контекст',unknown:'Нужна проверка'};
 const map={
  0:'meaning',1:'recall',2:'meaning',3:'recall',4:'meaning',5:'recall',6:'recall',7:'dictation',8:'meaning',9:'meaning',10:'meaning',11:'context',
  'guided-meaning':'meaning','guided-scene':'context','guided-rate':'meaning','guided-recognize':'meaning','guided-recognition':'meaning','guided-similar':'meaning','guided-reversecard':'meaning',
  'guided-write':'recall','guided-support':'recall','guided-recall':'recall','guided-dictation':'dictation','guided-listenMeaning':'listening',
  'listening-meaning':'listening','listening-context':'listening','guided-context':'context','guided-reading':'context','guided-cloze':'context',
  'guided-story':'context','guided-dialogue':'context','guided-compose':'context','guided-translation':'context','guided-paraphrase':'context','guided-situation':'context'
 };
 const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const skill=h=>h.diagnostic==='spelling'?'recall':map[h.mode]||'unknown';
 const graded=h=>typeof h.ok==='boolean'&&h.rating!=='partial'&&!h.diagnostic;
 const failure=h=>(graded(h)&&h.ok===false)||h.diagnostic==='spelling';
 const positive=h=>{
  if(!graded(h)||!h.ok||h.alternative)return false;
  if([0,1,5,6,'guided-rate','guided-reversecard','guided-support','guided-intro','guided-relearn','guided-correction'].includes(h.mode))return false;
  if([2,4,8,9,10].includes(h.mode))return true;
  return !h.assisted&&skill(h)!=='unknown';
 };
 const index=history=>{const m=new Map();for(const h of history||[]){if(!h||!Number.isFinite(Number(h.at)))continue;const k=String(h.id);if(!m.has(k))m.set(k,[]);m.get(k).push(h)}for(const a of m.values())a.sort((x,y)=>Number(x.at)-Number(y.at));return m};
 function profile(w,events,now=Date.now()){
  const byMode={},skills={},rows=events||[];
  const bucket=k=>skills[k]||(skills[k]={key:k,attempts:0,correct:0,wrong:0,partial:0,typos:0,lastAt:0,lastError:0,ever:false,days:[],recent:0,active:false});
  for(const h of rows){
   const k=skill(h),at=Number(h.at),m=String(h.mechanic??h.mode),b=bucket(k);
   const v=byMode[m]||(byMode[m]={attempts:0,correct:0,wrong:0,partial:0,typos:0,lastAt:0});
   b.lastAt=Math.max(b.lastAt,at);v.lastAt=Math.max(v.lastAt,at);
   if(graded(h)){b.attempts++;v.attempts++;const p=h.ok?'correct':'wrong';b[p]++;v[p]++}
   else if(h.diagnostic==='spelling'){b.typos++;v.typos++}
   else if(h.rating==='partial'){b.partial++;v.partial++}
   if(failure(h)){b.ever=true;b.lastError=at;b.days=[];b.recent+=Math.max(0,1-(now-at)/(14*DAY))}
   else if(positive(h)&&b.ever){const d=day(at);if(!b.days.includes(d))b.days.push(d)}
   // Independent recall also demonstrates that the Russian cue was understood.
   if(k==='recall'&&positive(h)&&skills.meaning?.ever){const b=skills.meaning,d=day(at);if(!b.days.includes(d))b.days.push(d)}
   if(['recall','context','dictation'].includes(k)&&positive(h)&&skills.unknown?.ever){const b=skills.unknown,d=day(at);if(!b.days.includes(d))b.days.push(d)}
  }
  if(Number(w.wrong)>0&&!Object.values(skills).some(b=>b.ever)){
   const b=bucket('unknown');b.ever=true;b.wrong=Number(w.wrong);b.days=[...new Set(rows.filter(h=>positive(h)&&['recall','context','dictation'].includes(skill(h))).map(h=>day(Number(h.at))))];
  }
  for(const b of Object.values(skills)){b.active=b.ever&&b.days.length<2;b.score=(b.active?8:0)+b.recent*3+(b.wrong+b.typos)/Math.max(1,b.attempts+b.typos)*2+(b.active?Math.max(0,2-b.days.length):0)}
  const active=Object.values(skills).filter(b=>b.active).sort((a,b)=>b.score-a.score||b.lastError-a.lastError);
  const recent=rows.filter(h=>graded(h)||h.diagnostic==='spelling').slice(-5),recentErrors=recent.filter(failure).length;
  const lastAt=rows.length?Number(rows[rows.length-1].at):0,firstAt=rows.length?Number(rows[0].at):0;
  const due=Number(w.due)||0;
  const score=active.reduce((a,b)=>a+b.score,0)+recentErrors*2+(7-Math.min(7,Number(w.level)||0))*1.2+Math.min(7,Math.max(0,(now-due)/DAY))+(lastAt?Math.min(5,(now-lastAt)/DAY):1);
  return {word:w,byMode,skills,active,ever:Object.values(skills).some(b=>b.ever),score,firstAt,lastAt,events:rows};
 }
 const rank=ps=>ps.slice().sort((a,b)=>b.active.length-a.active.length||b.score-a.score||a.lastAt-b.lastAt||String(a.word.id).localeCompare(String(b.word.id)));
 function reviews(ps,now=Date.now(),limit=10){
  const today=day(now),scheduled=ps.filter(p=>(Number(p.word.due)||0)<=now).sort((a,b)=>(Number(a.word.due)||0)-(Number(b.word.due)||0));
  const priority=rank(ps.filter(p=>p.active.length&&((Number(p.word.due)||0)<=now||!p.lastAt||day(p.lastAt)!==today))).slice(0,Math.min(3,limit));
  const ids=new Set(priority.map(p=>String(p.word.id)));
  return [...priority,...scheduled.filter(p=>!ids.has(String(p.word.id)))];
 }
 function selection(ps,kind,count,now=Date.now()){
  let result;
  if(kind==='errors')result=rank(ps.filter(p=>p.active.length));
  else if(kind==='recent')result=ps.filter(p=>p.firstAt&&p.firstAt>=now-5*DAY).sort((a,b)=>b.firstAt-a.firstAt||b.score-a.score);
  else if(kind==='memory')result=ps.filter(p=>p.lastAt&&p.lastAt<=now-7*DAY).sort((a,b)=>a.lastAt-b.lastAt||b.score-a.score);
  else result=rank(ps);
  return result.slice(0,Math.max(0,Number(count)||0));
 }
 function target(p,options){
  if(!p.active.length)return null;
  const last=p.word.lastMechanic;
  // Rotate between active skills when their priority is similar.
  const sorted=p.active.slice().sort((a,b)=>b.score-a.score);
  if(sorted.length>1&&sorted[0].score-sorted[1].score<3&&map['guided-'+last]===sorted[0].key)sorted.push(sorted.shift());
  for(const b of sorted){
   if(b.key==='meaning'&&options.includes('recognize'))return 'recognize';
   if((b.key==='recall'||b.key==='unknown')&&options.includes('write'))return 'write';
   if(b.key==='context'&&options.includes('cloze'))return 'cloze';
   if(b.key==='listening'&&options.includes('listenMeaning'))return 'listenMeaning';
   if(b.key==='dictation'){
    const since=p.events.filter(h=>Number(h.at)>b.lastError&&positive(h));
    if(options.includes('listenMeaning')&&!since.some(h=>skill(h)==='listening'))return 'listenMeaning';
    if(options.includes('write')&&!since.some(h=>skill(h)==='recall'))return 'write';
    if(options.includes('dictation'))return 'dictation';
   }
  }
  return null;
 }
 function alreadyPromoted(events,ledger,id,now=Date.now()){
  const d=day(now),key=String(id),today=ledger?.[d];
  return (events||[]).some(h=>String(h.id)===key&&day(Number(h.at))===d&&h.promoted===true)||[...(today?.fresh||[]),...(today?.review||[])].some(x=>String(x)===key);
 }
 function alreadyDemoted(events,id,now=Date.now()){return (events||[]).some(h=>String(h.id)===String(id)&&day(Number(h.at))===day(now)&&h.demoted===true)}
 function canPromote(w,events,ledger,now=Date.now()){return !alreadyPromoted(events,ledger,w.id,now)&&((Number(w.level)||0)===0||(Number(w.due)||0)<=now)}
 return {DAY,labels,day,skill,graded,failure,positive,index,profile,rank,reviews,selection,target,alreadyPromoted,alreadyDemoted,canPromote};
}
const libraryKnowledge=createLibraryKnowledge();
