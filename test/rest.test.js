const test = require('node:test');
const assert = require('node:assert');
const Rest = require('../src/rest.js');

const go = (from, to, canStand, secs = 10) => {
  let p = from;
  for (let i = 0; i < secs * 60; i++) p = Rest.walk(p, to, 1 / 60, canStand);
  return p;
};

test('갈 수 있는 곳은 도착해서 멈춘다', () => {
  const p = go({ x: 0, z: 0 }, { x: 6, z: 8 }, () => true);
  assert.ok(Math.hypot(p.x - 6, p.z - 8) < 0.2);
  assert.strictEqual(p.moving, false);
});
test('바다로는 걸어 나가지 않는다', () => {
  const p = go({ x: 0, z: 0 }, { x: 20, z: 0 }, x => x < 5);
  assert.ok(p.x < 5 && p.x > 4.8);
  assert.strictEqual(p.moving, false);
});
test('비스듬히 막히면 가장자리를 따라 미끄러진다', () => {
  const p = go({ x: 0, z: 0 }, { x: 10, z: 10 }, x => x < 3);
  assert.ok(p.x < 3 && p.z > 9.8);
});
test('막힌 곳 앞에서 제자리걸음하지 않는다', () => {
  let p = { x: 0, z: 0 }, n = 0;
  do p = Rest.walk(p, { x: 20, z: 0.5 }, 1 / 60, x => x < 5); while (p.moving && ++n < 600);
  assert.ok(n < 100, `${n}`);
});
test('둥근 것에 정면으로 막히면 돌아서 지나간다', () => {
  const p = go({ x: 0, z: 0 }, { x: 10, z: 0 }, (x, z) => Math.hypot(x - 5, z) >= 1.2);
  assert.ok(Math.hypot(p.x - 10, p.z) < 0.2, `${p.x},${p.z}`);
});
test('겹친 사람과 동물은 서로 떨어지고, 뱃사공은 밀리지 않는다', () => {
  const man = { p: { x: 0, z: 0 }, r: 0.55, w: 0 }, a = { p: { x: 0.2, z: 0 }, r: 0.6, w: 1 }, b = { p: { x: 0.2, z: 0 }, r: 0.6, w: 1 };
  for (let i = 0; i < 20; i++) Rest.apart([man, a, b], () => true);
  const gap = (m, n) => Math.hypot(m.p.x - n.p.x, m.p.z - n.p.z);
  assert.deepStrictEqual(man.p, { x: 0, z: 0 });
  assert.ok(gap(man, a) > 1.1 && gap(man, b) > 1.1 && gap(a, b) > 1.15);
});

test('물체를 돌아갈 때 방향이 좌우로 뒤집히며 떨지 않는다', () => {
  for (const ok of [(x, z) => Math.hypot(x - 5, z - 0.3) > 2, (x, z) => Math.hypot(x - 10, z) > 2]) {
    let p = { x: 0, z: 0 }, prev = null, last = 0, flips = 0, max = 0;
    for (let n = 0; n < 900; n++) {
      const w = Rest.walk(p, { x: 10, z: 0 }, 1 / 60, ok);
      if (!w.moving) break;
      const h = Math.atan2(w.x - p.x, w.z - p.z), d = prev === null ? 0 : Math.atan2(Math.sin(h - prev), Math.cos(h - prev));
      max = Math.max(max, Math.abs(d));
      if (Math.abs(d) > 0.2) { if (last && Math.sign(d) !== last) flips++; last = Math.sign(d); }
      prev = h; p = { x: w.x, z: w.z, way: w.way };
    }
    assert.ok(flips <= 2 && max < 0.8, `뒤집힘 ${flips}, 최대 ${max}`);
  }
});
