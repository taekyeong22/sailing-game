const test = require('node:test');
const assert = require('node:assert');
global.Newlands = require('../src/newlands.js');
global.Farlands = require('../src/farlands.js');
const Rooms = require('../src/rooms.js');
const Homes = require('../src/homes.js');
const Huts = require('../src/huts.js');
const Villagers = require('../src/villagers.js');
const Gestures = require('../src/gestures.js');

// 섬마다 둘째 집부터의 방
const all = [];
for (let i = 0; i < 32; i++) for (let k = 1; k < (Villagers.of(i) || [0, 0])[1]; k++) all.push({ i, k, r: Homes.at(i, k) });

test('둘째 집부터는 모두 방이 있고 이름과 벽이 지나는 모양이 겹치지 않는다', () => {
  assert.strictEqual(all.length, 38);
  for (const { i, k, r } of all) assert.ok(r, `${i}번 섬 ${k + 1}번째 집`);
  const names = [...all.map(a => a.r.name), ...Huts.LIST.map(r => r.name)];
  assert.strictEqual(new Set(names).size, names.length);
  assert.strictEqual(new Set(all.map(a => a.r.build ? a.r.build.toString() : a.r.spots[0].play)).size, 38);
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
      assert.ok(s.play || Gestures.NAMES.includes(s.motion), `${r.name} ${s.motion}`);
      assert.strictEqual(s.motion === 'lie', s.pose === 'lie', r.name);
      if (s.pose !== 'stand') assert.ok(s.seat, r.name);
    }
  }
});

test('주민이 여럿인 먼바다 섬은 상호작용 문구와 옷이 모두 다르다', () => {
  assert.deepStrictEqual([25, 27, 29, 30].map(i => Villagers.of(i)[1]), [3, 3, 4, 5]);
  const says = [25, 27, 29, 30].flatMap(i => [Rooms.PLAN[i], ...Farlands.HOMES[i]].flatMap(r => r.spots.map(s => s.say)));
  assert.strictEqual(says.length, 45);
  assert.strictEqual(new Set(says).size, 45);
  for (const i of [25, 27, 29, 30]) {
    assert.strictEqual(Farlands.PLAY[i].length, 3);
    assert.strictEqual(Farlands.HOMES[i].length, Villagers.of(i)[1] - 1);
    assert.strictEqual(Farlands.LOOK[i].length, Villagers.of(i)[1] - 1);
  }
});

test('제본실은 세 곳 모두 움직임과 설명 글이 있다', () => {
  const room = Homes.at(22, 1);
  assert.strictEqual(room.name, '제본실');
  for (const s of room.spots) {
    assert.strictEqual(typeof s.play, 'function');
    assert.strictEqual(s.say.length, 2);
    assert.ok(s.say.every(t => t.length > 0));
  }
  assert.strictEqual(new Set(room.spots.map(s => s.say[0])).size, 3);
});
