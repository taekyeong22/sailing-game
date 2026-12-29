const test = require('node:test');
const assert = require('node:assert');
const Rooms = require('../src/rooms.js');
const Villagers = require('../src/villagers.js');

test('주민이 있는 섬에는 방이 있고 무인도에는 없다', () => {
  assert.deepStrictEqual(Object.keys(Rooms.STYLE).map(Number), Villagers.OUT.map(o => o[0]));
});

test('손님과 주인이 설 자리는 비어 있고, 침대와 상과 살림은 지나갈 수 없다', () => {
  for (const p of [Rooms.START, Rooms.HOST]) assert.ok(Rooms.canStand(p.x, p.z));
  for (const [x, z] of [[-3.2, -2], [0.4, 0.2], [3.5, 0], [3.3, -3.2], [-5, 0], [0, 5]]) assert.ok(!Rooms.canStand(x, z), `${x},${z}`);
});

test('문 앞에 있을 때만 가장 가까운 집을 고른다', () => {
  const doors = [{ x: 0, z: 0 }, { x: 4, z: 0 }];
  assert.strictEqual(Rooms.doorAt(doors, { x: 3, z: 0 }), 1);
  assert.strictEqual(Rooms.doorAt(doors, { x: 0, z: 2 }), 0);
  assert.strictEqual(Rooms.doorAt(doors, { x: 20, z: 0 }), -1);
  assert.strictEqual(Rooms.doorAt([], { x: 0, z: 0 }), -1);
});

test('살림을 돌아 방 뒤쪽까지 간다', () => {
  const host = (x, z) => Rooms.canStand(x, z) && Math.hypot(x - Rooms.HOST.x, z - Rooms.HOST.z) > 0.9;
  for (const [a, b] of [[{ x: 3.5, z: 3.2 }, { x: -0.1, z: -3.2 }], [{ x: -0.1, z: -3.2 }, { x: 3.5, z: 3.2 }], [Rooms.START, { x: 1.2, z: -3 }]]) {
    const way = Rooms.path(a, b, host), end = way[way.length - 1];
    assert.ok(Math.hypot(end.x - b.x, end.z - b.z) < 0.3);
    assert.ok(way.every(p => host(p.x, p.z)));
  }
  const near = Rooms.path(Rooms.START, { x: 0.4, z: 0.2 }, host); // 상 위를 누르면 곁까지
  assert.ok(near.length && near.every(p => host(p.x, p.z)));
});
