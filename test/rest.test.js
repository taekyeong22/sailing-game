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
