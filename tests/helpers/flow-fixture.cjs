// Build isolated subsets of the real composition root; replace missing bases only.
const fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync('src/'+p+'.js','utf8');
let manifest;
vm.runInNewContext(read('core/application'),{libraryFlow:{configure:m=>{manifest=m}}});
function fixtureFlows(ctx,source){
 const loaded=new Set([...source.matchAll(/libraryFlow\.(?:base|around)\("([^"]+)"/g)].map(m=>m[1]));
 const stubs=Object.fromEntries(Object.keys(manifest).map(route=>[route,typeof ctx[route]==='function'?ctx[route]:()=>{}]));
 vm.runInContext(read('core/flows'),ctx);
 ctx.fixtureBases=stubs;
 vm.runInContext(source,ctx);
 const sub={};
 for(const [route,names] of Object.entries(manifest)){
  const present=names.filter(name=>loaded.has(name));
  if(!present.includes(names[0])){
   const id='fixture:'+route;
   vm.runInContext('libraryFlow.base('+JSON.stringify(id)+',fixtureBases['+JSON.stringify(route)+'])',ctx);
   present.unshift(id);
  }
  sub[route]=present;
 }
 ctx.fixtureManifest=sub;
 vm.runInContext('libraryFlow.configure(fixtureManifest)',ctx);
}
module.exports={fixtureFlows,read};
