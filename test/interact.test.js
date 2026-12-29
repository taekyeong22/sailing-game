const test = require('node:test');
const assert = require('node:assert');
const Interact = require('../src/interact.js');
global.Newlands = require('../src/newlands.js');
const Secrets = require('../src/secrets.js');
const Scenery = require('../src/scenery.js');
const Rooms = require('../src/rooms.js');

test('열여섯 지형지물과 비밀 공간마다 할 일이 하나씩 있다', () => {
  assert.strictEqual(Interact.SCENERY.length, Scenery.LIST.length);
  assert.strictEqual(Interact.SECRET.length, Secrets.ITEMS.length);
  for (const a of [...Interact.SCENERY, ...Interact.SECRET]) assert.ok(a.say && ['stand', 'sit'].includes(a.pose));
});

test('비밀 공간의 물건 곁과 나가는 발판까지 걸어갈 수 있다', () => {
  // 새 섬은 정해진 길로 걷는다 (secrets.test.js)
  Interact.SECRET.slice(0, 16).forEach((a, i) => {
    const can = (x, z) => Secrets.canStand(i, x, z);
    for (const to of [{ x: a.from[0], z: a.from[1] }, Secrets.MAT]) {
      assert.ok(can(to.x, to.z), `${i}: ${to.x},${to.z}`);
      const way = Rooms.path(Secrets.START, to, can), end = way[way.length - 1];
      assert.ok(end && Math.hypot(end.x - to.x, end.z - to.z) < 0.3, `${i}: 닿지 않음`);
    }
  });
});

test('누른 곳에서 가장 가까운 것만 고른다', () => {
  const list = [{ x: 0, y: 0, reach: 40 }, { x: 60, y: 0, reach: 40 }];
  assert.strictEqual(Interact.pick(list, 50, 0), list[1]);
  assert.strictEqual(Interact.pick(list, 10, 5), list[0]);
  assert.strictEqual(Interact.pick(list, 200, 0), null);
});

test('설 수 있는 가장 가까운 곳으로 다가간다', () => {
  const can = (x, z) => Math.hypot(x, z) > 2.1;
  const p = Interact.approach({ x: 0, z: 0 }, { x: 5, z: 0 }, can);
  assert.ok(can(p.x, p.z) && p.x > 1.5 && Math.abs(p.z) < 1);
  assert.strictEqual(Interact.approach({ x: 0, z: 0 }, { x: 5, z: 0 }, () => false), null);
});

test('지형지물의 앞을 기준으로 자리를 옮긴다', () => {
  const p = Interact.local({ x: 10, z: 20, turn: Math.PI / 2 }, 0, 3);
  assert.ok(Math.abs(p.x - 13) < 1e-9 && Math.abs(p.z - 20) < 1e-9);
});
