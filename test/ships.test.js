const test = require('node:test');
const assert = require('node:assert');
const Ships = require('../src/ships.js');

const sea = { sea: true, busy: false, dist: 30 };

test('배는 20~60초 뒤 한 척만 나타나고, 같은 배가 연달아 오지 않는다', () => {
  const f = Ships.plan(() => 0);
  assert.strictEqual(f.tick(19, sea), null);
  assert.strictEqual(f.tick(2, sea), 'spawn');
  const first = f.ship.kind;
  assert.strictEqual(f.tick(100, sea), null);
  assert.strictEqual(f.tick(1, { ...sea, dist: Ships.FAR + 1 }), 'leave');
  assert.strictEqual(f.tick(21, sea), 'spawn');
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

test('배 8척이 모두 나타나고, 배마다 파는 물건이 6가지다', () => {
  const Bag = require('../src/bag.js'), seen = new Set();
  for (let i = 0; i < 8; i++) { const f = Ships.plan(() => (i + 0.5) / 8); f.tick(61, sea); seen.add(f.ship.kind); }
  for (let k = 0; k < 8; k++) assert.strictEqual(Bag.ITEMS.filter(o => o.ship === k).length, 6);
  assert.strictEqual(seen.size, 8);
});
