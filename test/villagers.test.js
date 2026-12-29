const test = require('node:test');
const assert = require('node:assert');
const Villagers = require('../src/villagers.js');

test('모래톱섬과 옛터섬은 무인도이고, 나머지 22곳에는 1~4명이 산다', () => {
  assert.strictEqual(Villagers.OUT.length, 22);
  assert.strictEqual(Villagers.of(6), undefined);
  assert.strictEqual(Villagers.of(15), undefined);
  for (const o of Villagers.OUT) assert.ok(o[1] >= 1 && o[1] <= 4);
});
test('섬마다 옷이 다르다', () => {
  assert.strictEqual(new Set(Villagers.OUT.map(o => [o[2], o[3], o[5]].join())).size, Villagers.OUT.length);
});
test('방문 기록이 없는 예전 저장은 발견한 섬을 방문한 것으로 본다', () => {
  assert.deepStrictEqual(Villagers.visited(undefined, [0, 3]), [0, 3]);
  assert.deepStrictEqual(Villagers.visited([], [0, 3]), []);
  assert.deepStrictEqual(Villagers.visited([2, 2, 'x', -1], []), [2]);
});
test('주민이 사는 섬에는 모두 할 말이 있다', () => {
  for (const o of Villagers.OUT) assert.ok(Villagers.line(o[0], 0) && Villagers.line(o[0], 1) !== Villagers.line(o[0], 0));
});
test('주민이 사는 섬에는 모두 집 모양이 있다', () => {
  const Houses = require('../src/houses.js');
  assert.deepStrictEqual(Houses.KIND.map(k => k[0]), Villagers.OUT.map(o => o[0]));
});
