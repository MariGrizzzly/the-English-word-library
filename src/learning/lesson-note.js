/* Only the current chapter contributes words. Previous attempts supply context. */
function libraryChapterRecap(d,words,events,ledger,day,goal){
 const groups={first:[],learned:[],recovered:[],retry:[],practice:[]};
 const items=[];
 const fresh=new Set(d.newIds||[]),done=new Set(d.done||[]),later=new Set(d.deferred||[]);
 const ids=new Set(d.ids||[...done,...later]);
 const recall=h=>h.mode==='guided-write'&&h.ok===true&&!h.assisted&&!h.selfAssessed&&!h.diagnostic;
 const end=new Date(d.completedAt||d.createdAt);
 const todayStart=new Date(end.getFullYear(),end.getMonth(),end.getDate());
 const since=new Date(todayStart);since.setDate(since.getDate()-3);
 const tomorrow=new Date(todayStart);tomorrow.setDate(tomorrow.getDate()+1);
 const dueTomorrow=new Set();
 let comeback='',errors=0,longest=0,remembered='';
 for(const w of words){
  if(!ids.has(w.id)||!w.en)continue;
  const rows=events(w),current=rows.filter(h=>h.lessonId===d.createdAt);
  const work=current.filter(h=>typeof h.ok==='boolean'&&h.rating!=='partial'&&!h.diagnostic);
  const last=work.filter(h=>h.mode==='guided-write').at(-1);
  const name=String(w.en).trim();
  const recordForWord=d.records?.[w.id];
  const from=recordForWord?.levelBefore,to=recordForWord?.levelAfter;
  function add(group){
   groups[group].push(name);
   items.push({name,group,from,to,level:w.level});
  }
  if(w.due&&day(w.due)===day(tomorrow))dueTomorrow.add(name);
  const recovered=last&&recall(last);
  const lastError=current.findLastIndex(h=>h.diagnostic==='spelling'||h.ok===false&&h.rating!=='partial');
  const trouble=lastError>=0;
  if(d.reviewVersion===1&&later.has(w.id)){add('retry');continue}
  if(!recovered){
   if(trouble||later.has(w.id))add('retry');
   else if(work.length||done.has(w.id)||recordForWord?.used?.length)add('practice');
   continue;
  }
  if(trouble){
   add(current.lastIndexOf(last)>lastError?'recovered':'retry');
  }else if(!done.has(w.id)||later.has(w.id))add('retry');
  else if(fresh.has(w.id))add('learned');
  else if(!recall(work[0])||current.some(h=>h.diagnostic||h.selfAssessed||h.assisted&&typeof h.ok==='boolean'))add('practice');
  else{
   add('first');
   const previous=rows.findLast(h=>h.at<d.createdAt&&h.mode==='guided-write'&&typeof h.ok==='boolean'&&!h.selfAssessed);
   const mistakes=rows.filter(h=>h.at>=since.getTime()&&h.at<todayStart.getTime()&&h.at<d.createdAt&&h.mode==='guided-write'&&h.ok===false&&!h.assisted&&!h.diagnostic&&!h.selfAssessed&&h.rating!=='partial').length;
   if(mistakes>errors){comeback=name;errors=mistakes}
   else if(previous?.ok===false&&!comeback)comeback=name;
   const gap=previous&&Math.floor((d.createdAt-previous.at)/86400000);
   if(gap>=7&&gap>longest){longest=gap;remembered=name}
  }
 }
 const key=day(d.completedAt||d.createdAt),entry=ledger[key]||{};
 const today=new Set([...(entry.review||[]),...(entry.fresh||[])]);
 const before=[...today].filter(id=>!done.has(id)).length;
 const totals=Object.entries(ledger).filter(([date])=>date<key).map(([,row])=>new Set([...(row.review||[]),...(row.fresh||[])]).size);
 const record=today.size>=5&&totals.length>=3&&totals.every(n=>n<today.size)&&before<today.size;
 return {adaptiveReview:d.reviewVersion===1,groups,items,comeback,errors,dueTomorrow,longest,remembered,record,total:today.size,goal:goal>0&&before<goal&&today.size>=goal,
  variant:Math.abs(Number(d.createdAt)+(Number(d.attempts)||0)),grammar:d.grammarStats};
}
