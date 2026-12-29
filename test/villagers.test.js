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
test('주민은 섬에 맞는 일과 어디서나 하는 일을 하고, 비가 오면 우산을 쓴다', () => {
  for (const o of Villagers.OUT) {
    const list = Villagers.acts(o[0], { morning: true });
    assert.ok(list.filter(k => Villagers.ACTS[k]).length >= 2, `${o[0]}번 섬`);
    for (const k of ['stroll', 'nap', 'gym']) assert.ok(list.includes(k));
    assert.ok(!Villagers.acts(o[0]).includes('gym'));
    assert.deepStrictEqual(Villagers.acts(o[0], { rain: true }), ['umbrella']);
  }
  assert.strictEqual(Object.keys(Villagers.ACTS).length + 1, 28);
});
test('같은 섬의 주민은 되도록 다른 일을 한다', () => {
  const used = [];
  for (let k = 0; k < 4; k++) used.push(Villagers.choose(2, used, null, {}, () => 0));
  assert.strictEqual(new Set(used).size, 4);
  assert.notStrictEqual(Villagers.choose(6, [], 'nap', {}, () => 0.99), 'nap');
  assert.strictEqual(Villagers.choose(2, ['umbrella'], 'umbrella', { rain: true }), 'umbrella');
});
test('한참 지나도 주민이 빈손으로 멈춰 서지 않고, 우산은 가까이 가도 계속 쓴다', () => {
  // 평평한 땅 위에서 실제 코드를 그대로 돌린다
  global.THREE = require('../vendor/three.min.js');
  global.World = { ground: () => 1, lambert: c => new THREE.MeshLambertMaterial({ color: c }),
    add: (p, geo, mat, x, y, z, f) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (f) f(m); p.add(m); return m; } };
  global.Houses = { doors: () => [] };
  global.Animals = { turn: (a, b) => b };
  global.Rest = { walk: (p, to, dt, can, speed) => { const d = Math.hypot(to.x - p.x, to.z - p.z), k = Math.min(1, speed * dt / (d || 1)); return { x: p.x + (to.x - p.x) * k, z: p.z + (to.z - p.z) * k, moving: d > 0.15 }; } };
  const camp = { island: { x: 0, z: 40 }, position: { x: 0, y: 1, z: 0 }, canStand: () => true };
  const folk = Villagers.create(new THREE.Scene(), camp);
  folk.land(2, false);
  for (let i = 0; i < 12000; i++) {
    folk.update(i * 0.05, 0.05);
    for (const f of folk.list) assert.ok(!(f.act === 'stroll' && f.work), `${i}번째 장면에서 멈춤`);
  }
  folk.update(600, 0.05, { rain: true });
  for (let i = 0; i < 100; i++) folk.update(601 + i * 0.05, 0.05, { rain: true });
  const f = folk.list[0];
  camp.position = { x: f.g.position.x + 1, y: 1, z: f.g.position.z };
  for (let i = 0; i < 100; i++) { folk.update(610 + i * 0.05, 0.05, { rain: true }); assert.strictEqual(f.act, 'umbrella'); }
  folk.leave();
  for (const k of ['THREE', 'World', 'Houses', 'Animals', 'Rest']) delete global[k];
});
