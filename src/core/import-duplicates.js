/* Conservative duplicate detection for bulk vocabulary imports. No AI calls. */
const importPlain=s=>String(s||'').normalize('NFKC').toLowerCase().trim().replace(/[’‘ʼ]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ');
const importApostropheRisk=new Set(['well','were','ill','hell','shell','shed','wed','id','its','lets','cant','wont','shes','hes','im','ill','weve','were','whos']);
const importVariants={
 children:'child',people:'person',men:'man',women:'woman',feet:'foot',teeth:'tooth',mice:'mouse',geese:'goose',
 went:'go',gone:'go',was:'be',were:'be',been:'be',had:'have',did:'do',done:'do',took:'take',taken:'take',made:'make',saw:'see',seen:'see',caught:'catch',held:'hold',threw:'throw',thrown:'throw',bought:'buy',brought:'bring',found:'find',thought:'think',wrote:'write',written:'write',ran:'run',gave:'give',given:'give',got:'get',gotten:'get',left:'leave',felt:'feel',kept:'keep',slept:'sleep',spoke:'speak',spoken:'speak',said:'say',told:'tell',lost:'lose',met:'meet',paid:'pay',stood:'stand',sat:'sit',ate:'eat',eaten:'eat',drank:'drink',drunk:'drink',sang:'sing',sung:'sing',drove:'drive',driven:'drive',
 colour:'color',colours:'colors',favourite:'favorite',favourites:'favorites',centre:'center',centres:'centers',theatre:'theater',theatres:'theaters',licence:'license',organise:'organize',organised:'organized',organisation:'organization',travelling:'traveling',travelled:'traveled',traveller:'traveler',neighbour:'neighbor',neighbourhood:'neighborhood',honour:'honor',behaviour:'behavior',grey:'gray',programme:'program',recognise:'recognize',realise:'realize',apologise:'apologize',defence:'defense',offence:'offense',labour:'labor'
};
const importSpelling=new Set('colour colours favourite favourites centre centres theatre theatres licence organise organised organisation travelling travelled traveller neighbour neighbourhood honour behaviour grey programme recognise realise apologise defence offence labour'.split(' '));
const importProtected=new Set('goods glasses works news means species series scissors trousers pants shorts clothes physics mathematics politics economics ethics savings earnings surroundings customs manners arms quarters contents damages remains stairs premises ashes scales headquarters'.split(' '));
const importParticles=new Set('in on at of for from to with by up down out off over under after before into onto through around about away back across along against between'.split(' '));
const importRussian=s=>String(s||'').toLowerCase().replace(/ё/g,'е').trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
const importMeanings=s=>String(s||'').split(/[;,/]/).map(x=>x.trim()).filter(Boolean);
function importOverlap(a,b){const keys=new Set(importMeanings(a).map(importRussian));return importMeanings(b).some(x=>keys.has(importRussian(x)))}
function importStemForms(word){
 const out=new Set([word]);if(importProtected.has(word))return out;
 if(importVariants[word])out.add(importVariants[word]);
 if(word.length>3&&word.endsWith('ies'))out.add(word.slice(0,-3)+'y');
 if(word.length>3&&/(ches|shes|xes|zes|sses|oes)$/.test(word))out.add(word.slice(0,-2));
 if(word.length>3&&word.endsWith('s')&&!/(ss|us|is)$/.test(word))out.add(word.slice(0,-1));
 for(const suffix of ['ing','ed'])if(word.length>suffix.length+2&&word.endsWith(suffix)){
  const root=word.slice(0,-suffix.length);out.add(root);out.add(root+'e');
  if(/([^aeiou])\1$/.test(root))out.add(root.slice(0,-1));
  if(suffix==='ed'&&root.endsWith('i'))out.add(root.slice(0,-1)+'y');
 }
 return out;
}
function importSpellingKey(s){return s.split(' ').map(w=>importSpelling.has(w)?importVariants[w]:w).join(' ')}
function importGrammarKey(s){return importSpellingKey(s).replace(/^(?:a|an|the|to|be) /,'')}
function importRelation(a,b){
 const x=importPlain(a.en),y=importPlain(b.en);if(x===y)return {level:1,reason:'Совпадает написание'};
 const ax=x.replace(/'/g,''),ay=y.replace(/'/g,'');
 if(ax===ay){const risky=ax.split(' ').some((w,i)=>importApostropheRisk.has(w)&&x.split(' ')[i]!==y.split(' ')[i]);return {level:risky?3:1,reason:'Различие в апострофе'}}
 const sx=importSpellingKey(x),sy=importSpellingKey(y);
 if(sx===sy)return {level:2,reason:'Вариант написания'};
 const gx=importGrammarKey(x),gy=importGrammarKey(y),overlap=importOverlap(a.ru,b.ru);
 if(gx===gy){
  const prefix=[sx,sy].find(v=>v!==gx);
  const safe=/^(?:a|an|to|be) /.test(prefix||'')&&!/^(?:a few|a little|a lot|a bit|to and fro|be going to)\b/.test(prefix||'');
  return {level:safe&&overlap?2:3,reason:'Артикль или начальная форма'};
 }
 const xt=gx.split(' '),yt=gy.split(' ');
 if(xt.length===yt.length&&xt.slice(1).join(' ')===yt.slice(1).join(' ')){
  const f=importStemForms(xt[0]),g=importStemForms(yt[0]);
  if(f.has(yt[0])||g.has(xt[0])||[...f].some(v=>g.has(v)&&v.length>=3)){
   return {level:overlap&&!importProtected.has(xt[0])&&!importProtected.has(yt[0])?2:3,reason:'Возможная форма одного слова'};
  }
 }
 if(xt[0]===yt[0]&&overlap&&(xt.slice(1).some(w=>importParticles.has(w))||yt.slice(1).some(w=>importParticles.has(w))))return {level:3,reason:'Похожая конструкция с предлогом'};
 if(x.length>=5&&y.length>=5&&overlap&&typeof editDistance==='function'&&editDistance(x,y)===1)return {level:3,reason:'Возможная опечатка'};
 return null;
}
function importMerge(target,row,source,theme){
 const oldKeys=new Set(importMeanings(target.ru).map(importRussian));
 const extra=importMeanings(row.ru).filter(x=>{const k=importRussian(x);if(oldKeys.has(k))return false;oldKeys.add(k);return true});
 if(extra.length)target.ru+=(target.ru?'; ':'')+extra.join('; ');
 target.sources=Array.isArray(target.sources)?target.sources.slice():[];
 if(!target.sources.includes(source))target.sources.push(source);
 if(!target.theme)target.theme=theme;
 if(row.context)target.notes=wordNotesWithContext(target.notes,[...wordContextHints(target.notes),row.context]);
 return extra.length>0;
}
let duplicateImportDraft=null;
function importCatalogSignature(){return JSON.stringify(state.words.map(w=>[w.id,w.en,w.ru,w.theme,w.sources,w.notes]))}
function beginDuplicateImport(){
 const source=$('source')?.value.trim(),manual=$('theme')?.value.trim()||'',raw=$('bulk')?.value||'',msg=$('msg');
 if(!msg)return;
 if(!source){msg.textContent='Укажи источник';return}
 const rows=[];let bad=0;
 for(const l of raw.split(/\n/)){
  if(!l.trim())continue;
  const pipe=l.indexOf('|'),context=pipe<0?'':l.slice(pipe+1).trim();
  const entry=pipe<0?l:l.slice(0,pipe);
  const a=entry.split(/\s+[—–-]\s+|\t|\s*;\s*(?=[А-Яа-яЁё])/);
  if(a.length<2||!a[0].trim()||!a[1].trim()){bad++;continue}
  rows.push({en:a.shift().trim(),ru:a.join('; ').trim(),context});
 }
 if(!rows.length){msg.textContent='Нет слов для добавления. Нераспознанных строк: '+bad;return}
 duplicateImportDraft={source,manual,theme:manual||'Новые поступления',raw,rows,bad,at:0,added:0,duplicates:0,updated:0,skipped:0,signature:importCatalogSignature(),user:typeof cloudUser==='undefined'?null:cloudUser?.id,clubId:typeof club==='undefined'?null:club?.id,words:state.words.map(w=>({...w,sources:[...(w.sources||[])]})),newWords:[],changed:new Map(),pending:null,kept:new Set()};
 advanceDuplicateImport();
}
function importPairKey(a,b){return [importPlain(a.en),importPlain(b.en)].sort().join('|')}
function importDraftMerge(d,w,row){
 d.duplicates++;if(importMerge(w,row,d.source,d.theme))d.updated++;
 if(w.id!==undefined)d.changed.set(w.id,w);
}
function importDraftAdd(d,row){
 const w={en:row.en,ru:row.ru,theme:d.theme,sources:[d.source],notes:wordNotesWithContext('',[row.context]),example:'',level:0,due:0,correct:0,wrong:0};
 d.words.push(w);d.newWords.push(w);d.added++;
}
function advanceDuplicateImport(){
 const d=duplicateImportDraft;if(!d)return;
 while(d.at<d.rows.length){
  const row=d.rows[d.at],matches=d.words.map(w=>({w,r:importRelation(w,row)})).filter(x=>x.r&&(x.r.level===1||!d.kept.has(importPairKey(x.w,row)))).sort((a,b)=>a.r.level-b.r.level);
  const exact=matches.filter(x=>x.r.level===1);
  if(exact.length===1){importDraftMerge(d,exact[0].w,row);d.at++;continue}
  if(!exact.length&&matches.length===1&&matches[0].r.level===2){importDraftMerge(d,matches[0].w,row);d.at++;continue}
  if(matches.length){d.pending={row,matches};renderDuplicateReview();return}
  importDraftAdd(d,row);d.at++;
 }
 finishDuplicateImport();
}
function renderDuplicateReview(){
 const d=duplicateImportDraft,msg=$('msg');if(!d?.pending||!msg)return;
 $('duplicateImportReview')?.remove();msg.textContent='Проверено '+d.at+' из '+d.rows.length+' строк. Найдено неоднозначное совпадение.';
 const p=d.pending;
 msg.insertAdjacentHTML('afterend','<section id="duplicateImportReview" class="mini-page" style="margin-top:12px;padding:16px;overflow-wrap:anywhere"><div class="eyebrow">CATALOG · REVIEW</div><h3>Возможный дубль</h3><p><small>Добавляемое слово</small><br><strong>'+esc(p.row.en)+'</strong> — '+esc(p.row.ru)+'</p>'+p.matches.map((m,i)=>'<div class="hr"></div><p><small>'+esc(m.r.reason)+' · уже в словаре или списке</small><br><strong>'+esc(m.w.en)+'</strong> — '+esc(m.w.ru)+'</p><button class="alt" onclick="resolveDuplicateImport(\'merge\','+i+')">Объединить с этим словом</button>').join('')+'<div class="page-actions" style="flex-wrap:wrap"><button onclick="resolveDuplicateImport(\'keep\')">Оставить отдельно</button><button class="alt" onclick="resolveDuplicateImport(\'skip\')">Пропустить новое</button><button class="ghost" onclick="cancelDuplicateImport()">Отмена импорта</button></div></section>');
}
function resolveDuplicateImport(action,index){
 const d=duplicateImportDraft,p=d?.pending;if(!p)return;
 if(action==='merge'&&p.matches[index])importDraftMerge(d,p.matches[index].w,p.row);
 else if(action==='keep'){for(const m of p.matches)d.kept.add(importPairKey(m.w,p.row));importDraftAdd(d,p.row)}
 else if(action==='skip'){d.skipped++}else return;
 d.pending=null;d.at++;$('duplicateImportReview')?.remove();advanceDuplicateImport();
}
function cancelDuplicateImport(){duplicateImportDraft=null;$('duplicateImportReview')?.remove();if($('msg'))$('msg').textContent='Импорт отменён. Словарь не изменён.'}
function finishDuplicateImport(){
 const d=duplicateImportDraft;if(!d)return;
 if((typeof cloudUser==='undefined'?null:cloudUser?.id)!==d.user||(typeof club==='undefined'?null:club?.id)!==d.clubId||importCatalogSignature()!==d.signature||$('bulk')?.value!==d.raw||$('source')?.value.trim()!==d.source||($('theme')?.value.trim()||'')!==d.manual){cancelDuplicateImport();if($('msg'))$('msg').textContent='Словарь или список изменился. Нажми «Добавить» ещё раз для актуальной проверки.';return}
 for(const w of state.words){const v=d.changed.get(w.id);if(v){w.ru=v.ru;w.sources=v.sources;w.theme=v.theme;w.notes=v.notes}}
 const ids=[];for(const w of d.newWords){w.id=makeWordId();state.words.push(w);ids.push(w.id)}
 duplicateImportDraft=null;$('duplicateImportReview')?.remove();save();render();
 if($('msg'))$('msg').textContent='Добавлено новых: '+d.added+' · Совпадений объединено: '+d.duplicates+' · Дополнены переводы: '+d.updated+' · Пропущено: '+d.skipped+' · Нераспознанных строк: '+d.bad+'.';
 if(ids.length&&!d.manual&&typeof sortWordsAI==='function')sortWordsAI(ids);
}
// Override the existing bulk importer after all earlier wrappers are loaded.
importWords=beginDuplicateImport;
