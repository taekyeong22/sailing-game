const test = require('node:test');
const assert = require('node:assert');
const Specialty = require('../src/specialty.js');
const Bag = require('../src/bag.js');

const rnd = () => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const isle = { x: 100, z: 50, r: 20 };

test('특산물은 24가지이고 이름이 겹치지 않는다', () => {
  assert.strictEqual(new Set(Specialty.NAMES).size, 24);
});

test('생기는 자리는 걸어갈 수 있고, 곧장 갈 수 있고, 문과 뱃사공에게서 떨어져 있다', () => {
  // 가운데를 세로로 막은 벽 너머는 곧장 갈 수 없다
  const ok = (x, z) => Math.hypot(x - 100, z - 50) < 18 && !(Math.abs(x - 100) < 1 && z < 60);
  const from = { x: 90, z: 45 }, door = { x: 85, z: 55 }, r = rnd();
  for (let n = 0; n < 50; n++) {
    const p = Specialty.spot(isle, from, ok, [door], r);
    assert.ok(ok(p.x, p.z) && Specialty.straight(from, p, ok));
    assert.ok(Math.hypot(p.x - from.x, p.z - from.z) >= 3 && Math.hypot(p.x - door.x, p.z - door.z) >= 2.5);
  }
  assert.strictEqual(Specialty.spot(isle, from, () => false, [], r), null);
});

test('주우면 하나 늘고 5~20분 뒤에 다시 생긴다', () => {
  const got = Bag.gather(Bag.empty(), {}, 3, 1000, () => 0);
  assert.strictEqual(got.bag.local[3], 1);
  assert.strictEqual(got.grow[3], 1000 + Bag.GROW_MIN);
  assert.strictEqual(Bag.gather(got.bag, got.grow, 3, 1000 + Bag.GROW_MIN - 1), null);
  assert.strictEqual(Bag.gather(got.bag, got.grow, 3, 1000 + Bag.GROW_MIN).bag.local[3], 2);
});

test('선물하면 줄고, 12개에 팔고 꽃배는 18개를 준다', () => {
  const bag = Bag.gather(Bag.empty(), {}, 0, 1000).bag;
  assert.strictEqual(Bag.give(bag, 'local', 0).local[0], 0);
  assert.strictEqual(Bag.give(Bag.empty(), 'local', 0), null);
  assert.deepStrictEqual([0, 2, 3].map(k => Bag.price('local', 0, k)), [12, 12, 18]);
  assert.strictEqual(Bag.sell({ bag, coin: 1 }, 'local', 0, 3).coin, 19);
});

test('예전 저장은 특산물 0개에서 시작하고, 저장한 것은 그대로 읽는다', () => {
  const ctx = { fish: {}, gem: [], names: [], now: 1000 };
  assert.strictEqual(Bag.total(Bag.load({ bag: { fish: {}, gem: [1] } }, ctx).bag, 'local'), 0);
  assert.strictEqual(Bag.total(Bag.load({}, ctx).bag, 'local'), 0);
  const { bag, grow } = Bag.load({ bag: { local: [0, 3, -1, 'x'] }, grow: { 1: 1e18, 99: 5 } }, ctx);
  assert.deepStrictEqual(bag.local.slice(0, 4), [0, 3, 0, 0]);
  assert.deepStrictEqual(grow, { 1: 1000 + Bag.GROW_MAX });
});

test('비탈이 심한 곳에는 놓지 않는다', () => {
  assert.strictEqual(Specialty.flat(0, 0, () => 2), true);
  assert.strictEqual(Specialty.flat(0, 0, x => x), false);
  const p = Specialty.spot(isle, { x: 90, z: 45 }, () => true, [], rnd(), x => x > 100);
  assert.ok(p.x > 100);
});

test('곧장 못 가도 돌아서 갈 수 있으면 섬 반대쪽에도 놓는다', () => {
  const wall = (x, z) => !(Math.abs(x - 100) < 1 && Math.abs(z - 45) < 5);
  const r = rnd(), seen = [];
  for (let n = 0; n < 50; n++) seen.push(Specialty.spot(isle, { x: 90, z: 45 }, wall, [], r, () => true, () => true));
  assert.ok(seen.some(p => p.x > 105) && seen.some(p => p.x < 95));
});
