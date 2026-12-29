const fs=require('node:fs'),vm=require('node:vm');
// A deliberately small DOM double. Does not emulate layout, observers or CSS.
function fixture(root='.') {
 const store=new Map(),routeStore=new Map(),ids=new Map(),requests=[],warnings=[],timers=new Map();
 let id=0;
 const storage=map=>({getItem:key=>map.get(key)??null,setItem:(key,v)=>map.set(key,String(v)),removeItem:key=>map.delete(key)});
 class Element {
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.classes=new Set();this.style={setProperty(){}};this.dataset={};this.children=[];this.value='';this.markup='';this.textContent='';this.isConnected=true;
   this.classList={add:(...ns)=>ns.forEach(n=>this.classes.add(n)),remove:(...ns)=>ns.forEach(n=>this.classes.delete(n)),contains:n=>this.classes.has(n),toggle:(n,v)=>v?this.classes.add(n):this.classes.delete(n)};}
  set innerHTML(v){this.markup=String(v);if(this===main){for(const k of [...ids.keys()])if(!['main','nav'].includes(k))ids.delete(k)}for(const [,tag,key] of this.markup.matchAll(/<([a-z]+)[^>]*\sid=["']([^"']+)["']/gi)){const e=new Element(tag);e.id=key;ids.set(key,e)}if(this.id==='feedback')this.children=Array.from(this.markup.matchAll(/<button\b([^>]*)>/g),m=>{const e=new Element('button');e.attributes=m[1];return e})}
  get innerHTML(){return this.markup}
  insertAdjacentHTML(where,v){this.markup+=String(v)}
  append(...els){this.children.push(...els)}
  appendChild(el){this.append(el);return el}
  prepend(...els){this.children.unshift(...els)}
  replaceChildren(...els){this.children=els;this.markup=''}
  querySelector(s){if(s.startsWith('#'))return ids.get(s.slice(1))||null;return this.querySelectorAll(s)[0]||null}
  querySelectorAll(s){if(s==='button')return this.children.filter(x=>x.tagName==='BUTTON');if(/^\[data-sentence-[a-z]+\]$/.test(s))return this.children.filter(x=>x.attributes?.includes(s.slice(1,-1)));return []}
  closest(s){return s==='form'?new Element('form'):null}
  setAttribute(k,v){this[k]=v}
  addEventListener(){}
  remove(){}
  before(){}
  after(){}
  getContext(){return null} // No canvas rendering in the DOM double.
  focus(){}
  select(){}
  blur(){}
  matches(){return false}
 }
 const main=new Element('main'),nav=new Element('nav');main.id='main';nav.id='nav';ids.set('main',main);ids.set('nav',nav);
 const document={body:new Element('body'),head:new Element('head'),documentElement:new Element('html'),activeElement:null,hidden:false,
  createElement:tag=>new Element(tag),getElementById:key=>ids.get(key)||null,querySelector:s=>main.querySelector(s),querySelectorAll:s=>main.querySelectorAll(s),addEventListener(){},removeEventListener(){}};
 const query=(table,mode='select')=>{
  requests.push([table,mode]);const chain={select(){return chain},eq(){return chain},in(){return chain},order(){return chain},limit(){return chain},gte(){return chain},range(){return chain},upsert(){return chain},insert(){return chain},update(){return chain},maybeSingle:async()=>({data:null}),single:async()=>({data:null}),then(resolve,reject){return Promise.resolve({data:[]}).then(resolve,reject)}};return chain;
 };
 const cloud={auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){},getUser:async()=>({data:{user:{id:'test'}}})},from:query,rpc:async()=>({data:[]})};
 const ctx=vm.createContext({document,console:{warn:(...a)=>warnings.push(a),error:(...a)=>warnings.push(a),log(){}},localStorage:storage(store),sessionStorage:storage(routeStore),location:{search:'',hash:'',origin:'https://test.invalid',pathname:'/'},navigator:{onLine:false},URLSearchParams,URL,
  Date:class extends Date{constructor(...a){super(...(a.length?a:[1767258000000]))}static now(){return 1767258000000}},
  performance:{now:()=>1},setTimeout:(fn,delay)=>{timers.set(++id,{fn,delay});return id},clearTimeout:n=>timers.delete(n),setInterval:()=>++id,clearInterval(){},
  requestAnimationFrame:()=>++id,cancelAnimationFrame(){},MutationObserver:class{observe(){}disconnect(){}},matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){},scrollTo(){},supabase:{createClient:()=>cloud},crypto:require('node:crypto').webcrypto,
  SpeechSynthesisUtterance:class{},speechSynthesis:{cancel(){},getVoices:()=>[],addEventListener(){},speak(){}},alert(){},confirm:()=>false});
 ctx.window=ctx;
 const run=source=>vm.runInContext(source,ctx);
 run('Math.random=()=>0.42');
 const files=[...fs.readFileSync(root+'/index.html','utf8').matchAll(/src="(src\/[^?"]+\.js)\?/g)].map(m=>m[1]);
 let publicEntries={};
 for(const file of files){
  vm.runInContext(fs.readFileSync(root+'/'+file,'utf8'),ctx,{filename:file});
  if(file==='src/core/flows.js')publicEntries=Object.fromEntries('go render renderHome renderNav renderStats startDaily showDaily checkDaily dailyAnswer finishAdaptive showLessonEnd'.split(' ').map(name=>[name,ctx[name]]));
 }
 function signIn(){
  run("cloudUser={id:'test',email:'test@example.invalid'};cloudReady=true;checkingEntrance=false;recoveryPending=false;club=null;clubMembers=[];state=seedState();daily=null;page='home';");
 }
 return {ctx,run,main,nav,document,ids,store,routeStore,requests,warnings,timers,signIn,files,publicEntries};
}
module.exports={fixture};
