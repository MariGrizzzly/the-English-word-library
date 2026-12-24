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
    getElementById(id) {
      assert.equal(id,'main');
      return {before(...children){nodes.push(...children)}};
    }
  };
  // No cloud, timers, browser storage, requestAnimationFrame or real DOM.
  vm.runInNewContext(source,{document});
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
