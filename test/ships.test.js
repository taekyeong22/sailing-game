const test = require('node:test');
const assert = require('node:assert');
const Ships = require('../src/ships.js');

const sea = { sea: true, busy: false, dist: 30 };

test('배는 1~3분 뒤 한 척만 나타나고, 같은 배가 연달아 오지 않는다', () => {
  const f = Ships.plan(() => 0);
  assert.strictEqual(f.tick(59, sea), null);
  assert.strictEqual(f.tick(2, sea), 'spawn');
  const first = f.ship.kind;
  assert.strictEqual(f.tick(100, sea), null);
  assert.strictEqual(f.tick(1, { ...sea, dist: Ships.FAR + 1 }), 'leave');
  assert.strictEqual(f.tick(61, sea), 'spawn');
  assert.notStrictEqual(f.ship.kind, first);
});

test('시간이 지나면 멀어진 뒤에 떠나고, 거래 중에는 떠나지 않는다', () => {
  const f = Ships.plan(() => 0.5);
  f.tick(200, sea);
  assert.strictEqual(f.tick(500, { ...sea, busy: true }), null);
  assert.strictEqual(f.tick(Ships.STAY + 1, sea), null);
  assert.strictEqual(f.ship.leaving, true);
  assert.strictEqual(f.tick(1, { ...sea, dist: 95 }), 'leave');
});

test('섬에 내리면 배가 없어지고 시간이 흐르지 않는다', () => {
  const f = Ships.plan(() => 0);
  f.tick(61, sea);
  assert.strictEqual(f.tick(1, { ...sea, sea: false }), 'leave');
  assert.strictEqual(f.tick(999, { ...sea, sea: false }), null);
  assert.strictEqual(f.ship, null);
});
