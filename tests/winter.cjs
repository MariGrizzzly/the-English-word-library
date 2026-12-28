const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'src/design/winter.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/design/winter.css'), 'utf8');

function mount(source = script) {
  const nodes = [], classes = [];
  const document = {
    body: {classList: {add(name) {classes.push(name)}}},
    createElement(tag) {
      return {tag, style:{setProperty(key, value){this[key] = value}}, children:[],
        append(child){this.children.push(child)}, setAttribute(key,value){this[key] = value}};
    },
    addEventListener(){},
    getElementById(id) {
      assert.equal(id,'main');
      return {before(...children){nodes.push(...children)},querySelector(){return null}};
    }
  };
  // No cloud, timers, browser storage, requestAnimationFrame or real DOM.
  vm.runInNewContext(source,{document,window:{}});
  return {nodes,classes};
}

test('winter creates one non-interactive layer of exactly 24 flakes without external dependencies', () => {
  const {nodes,classes} = mount();
  assert.deepEqual(classes,['winter']);
  assert.equal(nodes.length,1);
  const snow = nodes[0];
  assert.equal(snow.id,'winter-snow');
  assert.equal(snow['aria-hidden'],'true');
  assert.equal(snow.children.length,24);
  for (const flake of snow.children) {
    const duration = parseFloat(flake.style.animationDuration);
    const delay = parseFloat(flake.style.animationDelay);
    assert.ok(duration >= 12 && duration <= 30);
    assert.ok(delay <= 0 && delay >= -duration);
    assert.ok(parseFloat(flake.style.opacity) >= .33 && parseFloat(flake.style.opacity) <= .75);
    assert.ok(parseFloat(flake.style.left) >= 0 && parseFloat(flake.style.left) <= 100);
  }
  const mobileInterior = snow.children.slice(6,16).map(f => parseFloat(f.style.left));
  assert.ok(mobileInterior.some(x => x < 20) && mobileInterior.some(x => x > 80));
  assert.ok(snow.children.slice(0,6).every(f => parseFloat(f.style.left) <= 8 || parseFloat(f.style.left) >= 92));
});

test('global switch disables all decorations and snow creation', () => {
  assert.deepEqual(mount(script.replace('const enabled = true','const enabled = false')), {nodes:[],classes:[]});
});

test('CSS protects lessons and reduced motion; only lesson screens receive the top illustration', () => {
  assert.match(css,/prefers-reduced-motion:no-preference/);
  assert.match(css,/pointer-events:none/);
  assert.match(css,/input:focus,textarea:focus/);
  assert.match(css,/nth-child\(n\+17\)/);
  assert.match(css,/nth-child\(n\+7\)/);
  assert.match(css,/#main:has\(> :is\(\.exercise-shell,\.lesson-picker\)\)::before/);
  assert.doesNotMatch(css,/#main:has\([^\n]*\.desk-scene[^\n]*\)::before/);
  for (const [,asset] of css.matchAll(/url\("([^"?]+)(?:\?[^"]*)?"\)/g)) {
    assert.ok(fs.existsSync(path.join(root,'src/design',asset)),asset);
  }
});

test('loader snow is bounded, responds to pointer, and releases every frame and listener on exit',()=>{
 const active=new Map(), listeners=new Map(), canvases=[];
 let id=0, renderArcs=0, removed=false;
 const context={setTransform(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){},arc(){renderArcs++}};
 const main={before(node){if(node.tag==='canvas')canvases.push(node)},querySelector(){return {}}};
 const document={body:{classList:{add(){}}},addEventListener(){},getElementById(){return main},createElement(tag){
  return {tag,style:{setProperty(){}},setAttribute(){},append(){},getContext(){return context},remove(){removed=true}};
 }};
 const window={innerWidth:390,innerHeight:844,devicePixelRatio:3,matchMedia(){return {matches:false}},
  addEventListener(name,fn){listeners.set(name,fn)},removeEventListener(name,fn){assert.equal(listeners.get(name),fn);listeners.delete(name)}};
 vm.runInNewContext(script,{document,window,performance:{now:()=>33},
  requestAnimationFrame(fn){active.set(++id,fn);return id},cancelAnimationFrame(n){active.delete(n)}});
 assert.equal(canvases.length,1);assert.equal(canvases[0].width,585);assert.equal(active.size,1);
 window.libraryWinter.loading(true);assert.equal(canvases.length,1);
 listeners.get('pointermove')({clientX:40,clientY:100});
 const [frame,fn]=active.entries().next().value;active.delete(frame);fn(33);
 assert.equal(renderArcs,36);assert.equal(active.size,1);
 window.libraryWinter.loading(false);
 assert.equal(active.size,0);assert.equal(listeners.size,0);assert.equal(removed,true);
});
test('loader respects reduced motion, and runs before external auth dependency',()=>{
 const main={before(){},querySelector(){return {}}};
 const document={body:{classList:{add(){}}},getElementById(){return main},createElement(tag){assert.notEqual(tag,'canvas');return {style:{setProperty(){}},append(){},setAttribute(){}}},addEventListener(){}};
 const window={matchMedia(){return {matches:true}}};
 vm.runInNewContext(script,{document,window});
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.ok(html.indexOf('class="page account-page entrance-page entrance-loading"')<html.indexOf('src/design/winter.js'));
 assert.ok(html.indexOf('src/design/winter.js')<html.indexOf('@supabase/supabase-js'));
 assert.match(fs.readFileSync(path.join(root,'src/auth/access.js'),'utf8'),/libraryWinter\?\.loading\(checkingEntrance\)/);
 assert.match(fs.readFileSync(path.join(root,'src/auth/session.js'),'utf8'),/libraryWinter\?\.loading\(false\)/);
});

test('tree lights only today, resets next day and updates without rebuilding the heading',()=>{
 const today=Date.parse('2026-12-25T09:00:00Z');
 let now=today, heading,caption,tree, treeCreated=0;
 function element(tag){
  const n={tag,style:{setProperty(){}},children:[],classList:{toggle(name,v){n[name]=v}},
   setAttribute(){},append(...nodes){n.children.push(...nodes)},after(node){n.nextElementSibling=node;caption=node},
   querySelector(){return tree}};
  if(tag==='span'){tree=n;treeCreated++}
  return n;
 }
 const title={before(node){heading=node}};
 const main={before(){},querySelector(sel){return sel==='.winter-lesson-heading'?heading:null}};
 const home={querySelector(sel){return sel==='.winter-lesson-heading'?heading:title}};
 let visible;
 const document={hidden:false,body:{classList:{add(){}}},getElementById(){return main},
  createElement:element,addEventListener(name,fn){visible=fn}};
 const window={};
 const ctx={document,window,cloudUser:{id:'a'},cloudReady:true,state:{lastDailyCompletedAt:today},
  daily:null,libraryFinishedChapterTime:()=>0,localDay:(t=now)=>new Date(t).toISOString().slice(0,10)};
 vm.runInNewContext(script,ctx);
 const base=treeCreated;
 window.libraryWinter.decorateHome(home);
 assert.equal(tree['is-lit'],true);assert.equal(caption.textContent,'Ты сегодня зажгла огни на ёлке!');
 window.libraryWinter.decorateHome(home);assert.equal(treeCreated,base+1);
 now+=86400000;visible();
 assert.equal(tree['is-lit'],false);assert.equal(caption.textContent,'Пройди урок и зажги ёлку');
 ctx.state={lastDailyCompletedAt:now};visible();assert.equal(tree['is-lit'],true);
 ctx.state={};ctx.cloudUser={id:'b'};visible();assert.equal(tree['is-lit'],false);
});

test('reduced motion devices can opt into seasonal snow locally, then turn it off',()=>{
 const flags=new Set(),prefs=new Map();let toggle;
 const main={before(){},querySelector(){return null}};
 const document={body:{classList:{add:k=>flags.add(k),toggle:(k,on)=>on?flags.add(k):flags.delete(k)}},
  getElementById:()=>main,addEventListener(){},querySelector:s=>s==='body > header'?{append:b=>toggle=b}:null,
  createElement:()=>({style:{setProperty(){}},setAttribute(){},append(){}})};
 const window={matchMedia:()=>({matches:true}),localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)}};
 vm.runInNewContext(script,{document,window});
 assert.equal(flags.has('winter-motion'),false);
 toggle.onclick();assert.ok(flags.has('winter-motion'));assert.equal(prefs.get('winter-snow-opt-in'),'yes');
 toggle.onclick();assert.equal(flags.has('winter-motion'),false);
});
