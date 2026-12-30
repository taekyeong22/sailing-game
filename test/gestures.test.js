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
