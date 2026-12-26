/* Stable interfaces for navigation, screen rendering and daily lessons.
   Modules register once; application.js defines their exact order. */
const libraryFlow=(()=>{
 const handlers=new Map();
 let routes=null;
 function register(name,kind,fn){
  if(routes)throw Error('Application flows already configured');
  if(handlers.has(name))throw Error('Duplicate flow handler: '+name);
  if(typeof fn!=='function')throw TypeError('Invalid flow handler: '+name);
  handlers.set(name,{kind,fn});
 }
 function configure(manifest){
  if(routes)throw Error('Application flows already configured');
  const used=new Set(),prepared=new Map();
  // Validate before creating continuations.
  for(const [route,names] of Object.entries(manifest)){
   if(!Array.isArray(names)||!names.length)throw Error('Empty flow: '+route);
   for(const [index,name] of names.entries()){
    if(used.has(name))throw Error('Repeated flow handler: '+name);
    const handler=handlers.get(name);
    if(!handler)throw Error('Missing flow handler: '+name);
    if(handler.kind!==(index===0?'base':'around'))throw Error('Invalid flow order: '+name);
    used.add(name);
   }
  }
  for(const name of handlers.keys())if(!used.has(name))throw Error('Unconfigured flow handler: '+name);
  for(const [route,names] of Object.entries(manifest)){
   let run=handlers.get(names[0]).fn;
   for(const name of names.slice(1)){
    run=handlers.get(name).fn(run);
    if(typeof run!=='function')throw TypeError('Invalid continuation: '+name);
   }
   prepared.set(route,run);
  }
  routes=prepared;
 }
 function run(route,receiver,args){
  const fn=routes?.get(route);
  if(!fn)throw Error('Application flow not configured: '+route);
  return fn.apply(receiver,args);
 }
 return Object.freeze({base:(name,fn)=>register(name,'base',fn),around:(name,fn)=>register(name,'around',fn),configure,run});
})();
function go(){return libraryFlow.run("go",this,arguments)}
function render(){return libraryFlow.run("render",this,arguments)}
function renderHome(){return libraryFlow.run("renderHome",this,arguments)}
function renderNav(){return libraryFlow.run("renderNav",this,arguments)}
function renderStats(){return libraryFlow.run("renderStats",this,arguments)}
function showDaily(){return libraryFlow.run("showDaily",this,arguments)}
function checkDaily(){return libraryFlow.run("checkDaily",this,arguments)}
function dailyAnswer(){return libraryFlow.run("dailyAnswer",this,arguments)}
function finishAdaptive(){return libraryFlow.run("finishAdaptive",this,arguments)}
function startDaily(){return libraryFlow.run("startDaily",this,arguments)}
function showLessonEnd(){return libraryFlow.run("showLessonEnd",this,arguments)}
