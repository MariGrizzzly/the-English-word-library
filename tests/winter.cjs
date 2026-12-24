const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../src/design/winter.js'),'utf8');
test('global winter has no toggle or storage dependency',()=>{
 const nodes=[];let enabled=false;
 const document={body:{classList:{toggle(name,on){assert.equal(name,'winter');enabled=on}}},createElement(tag){return {tag,style:{setProperty(){}},children:[],append(x){this.children.push(x)},setAttribute(k,v){this[k]=v}}},getElementById(){return {before(...x){nodes.push(...x)}}}};
 vm.runInNewContext(script,{document});
 assert.equal(enabled,true);assert.equal(nodes.length,1);assert.equal(nodes[0].id,'winter-snow');assert.equal(nodes[0].children.length,12);assert.equal(nodes[0]['aria-hidden'],'true');
});
