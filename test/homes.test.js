const test = require('node:test');
const assert = require('node:assert');
global.Newlands = require('../src/newlands.js');
const Rooms = require('../src/rooms.js');
const Homes = require('../src/homes.js');
const Huts = require('../src/huts.js');
const Villagers = require('../src/villagers.js');
const Gestures = require('../src/gestures.js');

// 섬마다 둘째 집부터의 방
const all = [];
for (let i = 0; i < 24; i++) for (let k = 1; k < (Villagers.of(i) || [0, 0])[1]; k++) all.push({ i, k, r: Homes.at(i, k) });

test('둘째 집부터는 모두 방이 있고 이름과 벽이 지나는 모양이 겹치지 않는다', () => {
  assert.strictEqual(all.length, 27);
  for (const { i, k, r } of all) assert.ok(r, `${i}번 섬 ${k + 1}번째 집`);
  const names = [...all.map(a => a.r.name), ...Huts.LIST.map(r => r.name)];
  assert.strictEqual(new Set(names).size, names.length);
  assert.strictEqual(new Set(all.map(a => a.r.build.toString())).size, 27);
  assert.strictEqual(Homes.at(1, 0), null); // 첫째 집은 Rooms 의 방
});

test('누를 곳 셋까지 시작 자리에서 걸어갈 수 있고 동작이 맞다', () => {
  for (const { r } of all) {
    // 게임처럼 벽 안쪽이고 주인에게서 0.9 넘게 떨어진 곳
    const can = (x, z) => Rooms.canStand(r, x, z) && Homes.within(r.path, x, z) && Math.hypot(x - r.host[0], z - r.host[1]) > 0.9;
    assert.ok(Rooms.path(Rooms.START, Rooms.MAT, can).some(p => Math.hypot(p.x - Rooms.MAT.x, p.z - Rooms.MAT.z) < 0.4), `${r.name} 발판`);
    assert.ok(can(Rooms.START.x, Rooms.START.z), `${r.name} 시작 자리`);
    assert.strictEqual(r.spots.length, 3, r.name);
    for (const s of r.spots) {
      const way = Rooms.path(Rooms.START, { x: s.from[0], z: s.from[1] }, can), end = way[way.length - 1];
      assert.ok(end && Math.hypot(end.x - s.from[0], end.z - s.from[1]) < 1, `${r.name} ${s.motion}`);
      assert.ok(Gestures.NAMES.includes(s.motion), `${r.name} ${s.motion}`);
      assert.strictEqual(s.motion === 'lie', s.pose === 'lie', r.name);
      if (s.pose !== 'stand') assert.ok(s.seat, r.name);
    }
  }
});
