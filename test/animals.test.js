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
test('몸짓: 걸으면 통통 뛰고, 자면 낮게 엎드리고, 앉으면 엉덩이를 붙인다', () => {
  assert.ok(Animals.pose('walk', 1, Math.PI / 2).y > 0.05);
  assert.strictEqual(Animals.pose('walk', 1, 0).y, 0);
  const sleep = Animals.pose('sleep', 1, 0);
  assert.ok(sleep.tuck === 1 && sleep.y < 0 && sleep.rz === 0); // 옆으로 쓰러지지 않는다
  assert.ok(Animals.pose('sit', 1, 0).sit === 1 && Animals.pose('sit', 1, 0).rx < Animals.pose('sit', 1, 0, 'up').rx);
});
test('몸짓은 24종에 모두 값이 있고, 바뀔 때 이어진다', () => {
  for (const [kind] of Animals.LIST) for (const what of ['walk', 'idle', 'sit', 'sleep', 'dance'])
    assert.ok(Object.values(Animals.pose(what, 2.3, 1.1, Animals.body(kind))).every(Number.isFinite), `${kind} ${what}`);
  const a = Animals.pose('idle', 1, 0), b = Animals.pose('sleep', 1, 0);
  assert.strictEqual(Animals.fade(a, b, 0).y, a.y);
  assert.strictEqual(Animals.fade(a, b, 1).y, b.y);
});
test('섬의 동물 24종은 모두 자기 행동이 있다', () => {
  for (const [kind] of Animals.LIST) {
    const [dur, speed] = Animals.HABIT[kind] || [];
    assert.ok(dur > 0 && speed > 0, kind);
  }
});
