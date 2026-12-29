const test = require('node:test');
const assert = require('node:assert');
const Animals = require('../src/animals.js');

test('저장한 친구 목록을 정리한다', () => {
  assert.deepStrictEqual(Animals.clean(undefined, undefined), { pals: [], pal: -1 });
  assert.deepStrictEqual(Animals.clean([2, 2, 99, 'x', 4], 4), { pals: [2, 4], pal: 4 });
  assert.deepStrictEqual(Animals.clean([2], 5), { pals: [2], pal: -1 });
});
test('뱃사공의 행동에 맞춰 할 일을 고른다', () => {
  assert.strictEqual(Animals.mode('lie', false, false), 'sleep');
  assert.strictEqual(Animals.mode('guitar', false, false), 'dance');
  assert.strictEqual(Animals.mode('sit', true, false), 'watch');
  assert.strictEqual(Animals.mode('sit', false, false), 'sit');
  assert.strictEqual(Animals.mode('guitar', false, true), 'follow');
});
test('자리는 뱃사공 곁이고, 뒤집으면 반대편이다', () => {
  const man = { x: 10, z: 20 };
  for (const m of ['follow', 'sleep', 'dance', 'watch', 'sit']) assert.ok(Math.hypot(Animals.slot(man, 1.2, m).x - 10, Animals.slot(man, 1.2, m).z - 20) < 2);
  assert.ok(Math.abs(Animals.slot(man, 0, 'sleep').x - 11.3) < 1e-9);
  assert.ok(Math.abs(Animals.slot(man, 0, 'sleep', -1).x - 8.7) < 1e-9);
});
test('이름의 받침에 맞춰 조사를 붙인다', () => {
  assert.deepStrictEqual(['거북', '펭귄', '사슴', '수달', '고양이', '여우'].map(Animals.eul), ['을', '을', '을', '을', '를', '를']);
});
test('곧게 걷는 뱃사공을 따라갈 때 섰다 가다를 반복하지 않는다', () => {
  let man = 0, pal = -1.3, walking = false, starts = 0;
  for (let i = 0; i < 300; i++) {
    man += 5 / 60;
    const d = man - 1.3 - pal, was = walking;
    walking = Animals.gait(walking, d, 0.9);
    if (walking && !was) starts++;
    if (walking) pal += Math.min(d, Animals.pace(d) / 60);
  }
  assert.strictEqual(starts, 1);
});
test('방향은 가까운 쪽으로 돈다', () => {
  assert.ok(Math.abs(Animals.turn(3, -3, 1) - 3) < 0.3);
  assert.strictEqual(Animals.turn(0, 1, 0.5), 0.5);
});
