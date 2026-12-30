const test = require('node:test');
const assert = require('node:assert');
const Gestures = require('../src/gestures.js');
global.Newlands = require('../src/newlands.js');
const Interact = require('../src/interact.js');
const Rooms = require('../src/rooms.js');

test('누를 수 있는 곳마다 동작이 하나씩 있다', () => {
  assert.deepStrictEqual(Object.keys(Gestures.HOUSE), Object.keys(Rooms.PLAN));
  for (const [i, list] of Object.entries(Gestures.HOUSE)) assert.strictEqual(list.length, Rooms.PLAN[i].spots.length, `집 ${i}`);
  assert.strictEqual(Gestures.SCENERY.length, Interact.SCENERY.length);
  assert.strictEqual(Gestures.SECRET.length, Interact.SECRET.length);
  for (const n of [...Object.values(Gestures.HOUSE).flat(), ...Gestures.SCENERY, ...Gestures.SECRET]) assert.ok(Gestures.NAMES.includes(n), n);
});

test('눕는 곳에는 눕기 동작만 쓴다', () => {
  for (const [i, p] of Object.entries(Rooms.PLAN)) p.spots.forEach((s, n) => assert.strictEqual(Gestures.HOUSE[i][n] === 'lie', s.pose === 'lie', `집 ${i}-${n}`));
});

test('동작이 보이게 화면 쪽에서 조금만 비켜선다', () => {
  assert.ok(Math.abs(Gestures.face(Math.PI, 0)) <= 1.25 + 1e-9);
  assert.ok(Math.abs(Gestures.face(0, 0)) >= 0.6);
  assert.strictEqual(Gestures.face(-1, 0), -1);
});

test('동작 이름마다 움직임이 있다', () => {
  const code = require('node:fs').readFileSync(require.resolve('../src/gestures.js'), 'utf8');
  for (const n of Gestures.NAMES.slice(Gestures.NAMES.indexOf('ring'))) assert.ok(code.includes(`name === '${n}'`), n);
});

test('모든 동작이 어딘가에 쓰인다', () => {
  const fs = require('node:fs');
  const code = ['../src/homes.js', '../src/huts.js'].map(f => fs.readFileSync(require.resolve(f), 'utf8')).join('');
  const tables = [...Object.values(Gestures.HOUSE).flat(), ...Gestures.SCENERY, ...Gestures.SECRET];
  for (const n of Gestures.NAMES.slice(Gestures.NAMES.indexOf('ring'))) assert.ok(tables.includes(n) || code.includes(`'${n}'`), n);
});

test('물가에 앉으면 볼 물이 있다', () => {
  const Scenery = require('../src/scenery.js'), frame = { x: 10, z: 20, turn: Math.PI };
  const w = Scenery.water(19, frame, 10, 25);
  assert.ok(Math.abs(w.x - 10) < 1e-9 && Math.abs(w.z - 28) < 1e-9);
  assert.ok(Math.abs(w.d + 1) < 1e-9);
  for (const i of [4, 10, 12, 14, 19, 23]) assert.ok(Scenery.water(i, frame, 10, 20), `섬 ${i}`);
  assert.strictEqual(Scenery.water(0, frame, 10, 20), null);
});

test('화면에 있는 물건을 골라 움직인다', () => {
  const part = (x, y, z, r) => ({ x, y, z, r });
  const floor = part(0, 0, 0, 5), bowl = part(1, 1, 1, 0.3), soup = part(1, 1.1, 1, 0.2), far = part(3, 1, 3, 0.2);
  const got = Gestures.choose('eat', [floor, bowl, soup, far], [1, 1.5, 1]);
  assert.strictEqual(got.mode, 'hold');
  assert.deepStrictEqual(new Set(got.list), new Set([bowl, soup]));
  assert.deepStrictEqual(Gestures.choose('dance', [bowl], [1, 1.5, 1]).list, []);
  assert.deepStrictEqual(Gestures.choose('eat', [floor, far], [1, 1.5, 1]).list, []);
  assert.deepStrictEqual(Gestures.choose('hammer', [bowl, far], [0, 0, 0], { hold: [[3, 1, 3]] }).list, [far]);
});
