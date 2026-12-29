const test = require('node:test');
const assert = require('node:assert');
const Rooms = require('../src/rooms.js');
const Villagers = require('../src/villagers.js');

const homes = Object.keys(Rooms.PLAN).map(Number);
const free = i => { const [hx, hz] = Rooms.PLAN[i].host; return (x, z) => Rooms.canStand(i, x, z) && Math.hypot(x - hx, z - hz) > 0.9; };
const reach = (i, to, name) => {
  const can = free(i), way = Rooms.path(Rooms.START, to, can), end = way[way.length - 1];
  assert.ok(can(to.x, to.z), `${name}: 설 수 없는 곳`);
  assert.ok(end && Math.hypot(end.x - to.x, end.z - to.z) < 0.3, `${name}: 닿지 않음`);
  assert.ok(way.every(p => can(p.x, p.z)));
};

test('주민이 있는 섬에는 방이 있고 무인도에는 없다', () => {
  assert.deepStrictEqual(homes, Villagers.OUT.map(o => o[0]));
});

test('방마다 들어선 자리, 나가는 발판, 가구 세 곳에 걸어갈 수 있다', () => {
  for (const i of homes) {
    const { spots } = Rooms.PLAN[i];
    assert.ok(free(i)(Rooms.START.x, Rooms.START.z), `${i} 들어선 자리`);
    reach(i, Rooms.MAT, `${i} 발판`);
    assert.strictEqual(spots.length, 3);
    spots.forEach((s, k) => {
      reach(i, { x: s.from[0], z: s.from[1] }, `${i}-${k}`);
      assert.ok(s.say && ['stand', 'sit', 'lie'].includes(s.pose));
      if (s.pose !== 'stand') assert.ok(s.seat, `${i}-${k} 앉거나 눕는 곳`);
    });
  }
});

test('문 앞에 있을 때만 가장 가까운 집을 고른다', () => {
  const doors = [{ x: 0, z: 0 }, { x: 4, z: 0 }];
  assert.strictEqual(Rooms.doorAt(doors, { x: 3, z: 0 }), 1);
  assert.strictEqual(Rooms.doorAt(doors, { x: 0, z: 2 }), 0);
  assert.strictEqual(Rooms.doorAt(doors, { x: 20, z: 0 }), -1);
  assert.strictEqual(Rooms.doorAt([], { x: 0, z: 0 }), -1);
});
