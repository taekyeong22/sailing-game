const test = require('node:test');
const assert = require('node:assert');
const Secrets = require('../src/secrets.js');
const Rooms = require('../src/rooms.js');

test('열여섯 섬마다 아이템과 공간이 있다', () => {
  assert.strictEqual(Secrets.ITEMS.length, 16);
  assert.strictEqual(Secrets.LOOK.length, 16);
  assert.strictEqual(new Set(Secrets.ITEMS.map(i => i[0])).size, 16);
});

test('모든 공간에서 들어간 자리부터 아이템 곁까지 걸어간다', () => {
  for (let i = 0; i < 16; i++) {
    const can = (x, z) => Secrets.canStand(i, x, z), to = { x: Secrets.LOOT.x, z: Secrets.LOOT.z + 1.1 };
    assert.ok(can(Secrets.START.x, Secrets.START.z), `${i} 시작`);
    const way = Rooms.path(Secrets.START, to, can), end = way[way.length - 1];
    assert.ok(Math.hypot(end.x - Secrets.LOOT.x, end.z - Secrets.LOOT.z) < 2.6, `${i}: ${end.x},${end.z}`);
    assert.ok(way.every(p => can(p.x, p.z)));
  }
});

test('저장에서 읽은 보물은 올바른 것만 한 번씩 남는다', () => {
  assert.deepStrictEqual(Secrets.clean([0, 3, 3, 99, -1, 'a', 1.5]), [0, 3]);
  assert.deepStrictEqual(Secrets.clean(undefined), []);
});
