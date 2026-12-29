// Output: min/max first run, tails of 3+, longest tail, min/max tasks, adjacent duplicates.
const {fixture}=require('./application-fixture.cjs');
const f=fixture(process.argv[2]||'.');f.signIn();
f.run(`
const DAYR=86400000;
function simulate(level,n,fail,mode,seed=5){
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 state=seedState();daily=null;
 state.words=Array.from({length:Math.max(n,4)},(_,i)=>({id:i+1,en:'word'+i,ru:'слово'+i,level,correct:1,due:i<n?0:Date.now()+20*DAYR,example:'An ___ appeared.'}));
 state.history=[];
 if(mode==='heard'||mode==='compose')for(const w of state.words){
 state.history.push({id:w.id,ok:true,at:Date.now()-4*DAYR,mode:'guided-dictation'});
 if(mode==='compose')state.history.push({id:w.id,ok:null,at:Date.now()-3*DAYR,mode:'guided-situation',appropriate:false});
 }
 beginSelectedLesson(0);
 let tasks=[],by={};
 while(daily.queue.length&&tasks.length<120){
 const t=daily.queue[0];showDaily();let seq=by[t.id]??=[];seq.push(t.stage);tasks.push(t.stage+t.id);
 if(t.stage==='write'&&mode==='typo'&&seq.length===1)t.typoNeutral=true;
 if(t.stage==='write'&&mode==='hint'&&seq.length===1)t.hintLevel=1;
 let ok=t.stage==='relearn'?null:t.typoNeutral?false:t.stage==='write'?seq.length>fail:mode==='badAudio'?false:mode==='skip'?null:true;
 finishAdaptive(ok);
 }
 return {tasks,by,done:daily.done.length,later:daily.deferred.length,level:state.words[0].level,due:(state.words[0].due-Date.now())/DAYR,errors:daily.mistakes,proof:mastery.evidence(libraryKnowledgeRuntime.events(state.words[0]))}
}
`);
for(const [l,fail,mode] of [[2,0,''],[2,1,''],[2,0,'compose'],[4,0,'']]){
 console.log(l,fail,mode,f.run(`(()=>{
 let end=[],length=[],start=[],repeats=0;
 for(let i=1;i<=100;i++){
 let r=simulate(${l},10,${fail},'${mode}',Math.imul(i,2654435761)),stages=r.tasks.map(s=>s.replace(/\\d+$/,''));let a=1,b=1;
 while(stages[a]===stages[0])a++;while(stages.at(-b-1)===stages.at(-1))b++;
 start.push(a);end.push(b);length.push(stages.length);
 repeats+=r.tasks.some((s,j)=>j>0&&s.match(/\\d+/)[0]===r.tasks[j-1].match(/\\d+/)[0])?1:0;
 }
 return [Math.min(...start),Math.max(...start),end.filter(x=>x>=3).length,Math.max(...end),Math.min(...length),Math.max(...length),repeats]
 })()`))
}
