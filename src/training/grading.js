/* Regression fixes: contractions and complete sentence feedback. */
function gradingTokens(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[’‘ʼ＇]/g,"'").replace(/[.!?,;:]+/g,' ').trim().split(/\s+/).filter(Boolean);
}
const contractionForms={"i'm":["i am"],"you're":["you are"],"we're":["we are"],"they're":["they are"],"he's":["he is","he has"],"she's":["she is","she has"],"it's":["it is","it has"],"that's":["that is","that has"],"what's":["what is","what has"],"who's":["who is","who has"],"there's":["there is","there has"],"here's":["here is"],"let's":["let us"],"i've":["i have"],"you've":["you have"],"we've":["we have"],"they've":["they have"],"i'll":["i will","i shall"],"you'll":["you will"],"he'll":["he will"],"she'll":["she will"],"we'll":["we will"],"they'll":["they will"],"it'll":["it will"],"i'd":["i would","i had"],"you'd":["you would","you had"],"he'd":["he would","he had"],"she'd":["she would","she had"],"we'd":["we would","we had"],"they'd":["they would","they had"],"it'd":["it would","it had"],"don't":["do not"],"doesn't":["does not"],"didn't":["did not"],"isn't":["is not"],"aren't":["are not"],"wasn't":["was not"],"weren't":["were not"],"can't":["can not"],"couldn't":["could not"],"won't":["will not"],"wouldn't":["would not"],"shouldn't":["should not"],"haven't":["have not"],"hasn't":["has not"],"hadn't":["had not"],"mustn't":["must not"],"needn't":["need not"],"mightn't":["might not"],"shan't":["shall not"],"could've":["could have"],"would've":["would have"],"should've":["should have"],"might've":["might have"],"must've":["must have"]};
const ambiguousBare=new Set(['were','well','ill','hell','shell','its','wed','id','shed','hell','lets','whos']);
function gradingEdges(tokens,i,expected){
 const t=tokens[i],out=[[t,i+1]];
 if(t==='cannot')out.push(['can not',i+1]);
 for(const [short,forms] of Object.entries(contractionForms)){
 const bare=short.replace(/'/g,'');
 if(t===short||t===bare&&(!ambiguousBare.has(t)||!expected))for(const f of forms)out.push([f,i+1]);
 if(forms.some(f=>f===tokens.slice(i,i+2).join(' ')))out.push([tokens.slice(i,i+2).join(' '),i+2]);
 }
 return out;
}
function equivalentAnswer(a,b){
 const x=gradingTokens(a),y=gradingTokens(b),memo=new Map();
 function match(i,j){
 if(i===x.length||j===y.length)return i===x.length&&j===y.length;
 const k=i+','+j;if(memo.has(k))return memo.get(k);
 const ok=gradingEdges(x,i,false).some(([v,ii])=>gradingEdges(y,j,true).some(([w,jj])=>v===w&&match(ii,jj)));
 memo.set(k,ok);return ok;
 }
 // Omitted apostrophes in the expected spelling are accepted, except when the
 // learner explicitly inserts an apostrophe into a different expected bare word.
 if(x.length===y.length&&x.every((t,i)=>t===y[i]||y[i].includes("'")&&t===y[i].replace(/'/g,'')))return true;
 return match(0,0);
}
function incidentalArticleMatch(a,b){
 const articles=new Set(['a','an','the']),x=gradingTokens(a),y=gradingTokens(b);
 const core=t=>t.filter(v=>!articles.has(v));
 if(!core(x).length||!core(y).length||x.length===core(x).length&&y.length===core(y).length)return false;
 return equivalentAnswer(core(x).join(' '),core(y).join(' '));
}
function vocabularyRecallStage(){
 return (page==='daily'&&['write','support'].includes(daily?.queue[0]?.stage))||(page==='train'&&session?.mode===3);
}
function likelyWordFormChange(a,b){
 const x=String(a).split(' '),y=String(b).split(' ');
 if(x.length!==y.length)return false;
 return x.some((v,i)=>{
  const z=y[i];if(v===z)return false;
  const [short,long]=v.length<z.length?[v,z]:[z,v];
  return /^(s|es|d|ed|ing|er|est|ly|y|n|en|tion|ment|ness)$/.test(long.slice(short.length))&&long.startsWith(short);
 });
}
function gradeTextStrict(a,w){
 if(equivalentAnswer(a,w.en))return 'exact';
 if(vocabularyRecallStage()&&incidentalArticleMatch(a,w.en))return 'exact';
 const key=answerKey(a),target=answerKey(w.en);
 if(key!==target&&!likelyWordFormChange(key,target)&&target.length>=5&&key.length>=4&&key.split(' ').length===target.split(' ').length&&editDistance(key,target)===1&&!state.words.some(x=>x.id!==w.id&&answerKey(x.en)===key))return 'typo';
 return 'wrong';
}
gradeText=gradeTextStrict;

libraryFlow.around("training/grading:sentence-feedback",(answerBeforeSentenceFeedback)=>async function(ok){
 const d=daily,t=d?.queue[0],w=t&&dailyWord();
 if(ok!==false||!w||!['translation','paraphrase','compose'].includes(t.stage))return answerBeforeSentenceFeedback(ok);
 if(d.locked)return;
 const known=t.stage==='translation'&&answerKey(w.en)==='whatever'&&ruKey(t.prompt)===ruKey('Возьми то, что тебе нравится.')?'Take whatever you like.':'';
 if(known){finishAdaptive(false,'Вариант ответа: '+known);return}
 const uid=cloudUser?.id;d.locked=true;
 const f=$('feedback');if(f)f.textContent='Подбираем пример предложения…';
 const q=t.stage==='translation'?'Translate into natural English using '+w.en+': '+t.prompt:t.stage==='paraphrase'?'Paraphrase using '+w.en+': '+t.prompt:'Write one natural English sentence using '+w.en+' in the sense '+w.ru;
 let example='';
 try{
 const g=await libraryAI('grade',{question:q+'. Return a complete correct English sentence in example.',answer:'I do not know. Please provide the correct full English sentence.'});
 if(typeof g?.example==='string'&&g.example.trim().split(/\s+/).length>=3&&containsTerm(g.example,w.en))example=g.example.trim();
 }catch(e){}
 if(page!=='daily'||daily!==d||d.queue[0]!==t||cloudUser?.id!==uid)return;
 d.locked=false;
 finishAdaptive(false,example?'Вариант ответа: '+example:'Не удалось получить пример целого предложения. Слово: '+w.en+' — '+w.ru);
});

