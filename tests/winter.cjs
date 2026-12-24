const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const script = fs.readFileSync(path.join(__dirname, '../src/design/winter.js'), 'utf8');

function mount(localStorage) {
  const view = {};
  const document = {
    body: {classList: {toggle(name, on) {view[name] = on}}},
    createElement() {
      return {style:{}, children:[], append(child){this.children.push(child)},
        setAttribute(name, value){this[name] = value}};
    },
    getElementById(id) {
      assert.equal(id, 'main');
      return {before(toggle, snow){Object.assign(view, {toggle, snow})}};
    }
  };
  vm.runInNewContext(script, {document, localStorage});
  return view;
}

test('winter preference survives reload without changing progress', () => {
  const data = new Map([['progress', 'saved']]);
  const storage = {getItem:data.get.bind(data), setItem:data.set.bind(data)};
  const view = mount(storage);
  assert.equal(view.winter, true);
  assert.equal(view.snow['aria-hidden'], 'true');
  view.toggle.onclick();
  assert.equal(view.toggle['aria-pressed'], 'false');
  assert.equal(mount(storage).winter, false);
  assert.equal(data.get('progress'), 'saved');
  assert.equal(data.size, 2);
});

test('blocked storage allows toggling without extra flakes', () => {
  const view = mount(null);
  for (let i=0; i<10; i++) view.toggle.onclick();
  assert.equal(view.winter, true);
  assert.equal(view.snow.children.length, 12);
});
