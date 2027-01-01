const test = require('node:test');
const assert = require('node:assert');
global.Newlands = require('../src/newlands.js');
const Secrets = require('../src/secrets.js');
const Rooms = require('../src/rooms.js');

test('열여섯 섬마다 아이템과 공간이 있다', () => {
  assert.strictEqual(Secrets.ITEMS.length, 32);
  assert.strictEqual(Secrets.LOOK.length, 32);
  assert.strictEqual(new Set(Secrets.ITEMS.map(i => i[0])).size, 32);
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

test('새 섬의 비밀 공간은 끊기지 않은 길로 아이템 곁까지 이어지고, 누를 곳이 길 위에 있다', () => {
  for (let k = 0; k < 16; k++) {
    const { points, stops } = Newlands.walkway(k);
    for (let n = 1; n < points.length; n++) assert.ok(Math.hypot(points[n].x - points[n - 1].x, points[n].y - points[n - 1].y, points[n].z - points[n - 1].z) <= 0.21, `${k}-${n}`);
    assert.ok(stops[Newlands.TOUCH[k].s] !== undefined, `${k} 누를 곳`);
    const end = points[points.length - 1], [x, , z] = Newlands.LOOTS[k];
    assert.ok(Math.hypot(end.x - x, end.z - z) < 3, `${k} 아이템`);
    assert.ok(points.every(p => Secrets.canStand(16 + k, p.x, p.z)));
  }
});

test('입구 언덕은 문 앞을 막지 않고, 겹치거나 물에 걸치지 않는 자리를 고른다', () => {
  const front = { x: 0, z: 3.2 };
  for (let i = 0; i < 32; i++) for (const [x, z, r] of Secrets.mounds(i)) assert.ok(Math.hypot(x - front.x, z - front.z) > r + 2, `${i}`);
  assert.strictEqual(Secrets.mounds(2).length, 0); // 우물
  const parts = Secrets.mounds(0), dry = () => 3;
  assert.strictEqual(Secrets.fit(0, 0, 0, parts, [], dry), 0);
  assert.ok(Secrets.fit(0, 0, 0, parts, [{ x: 0, z: -3, r: 2 }], dry) > 0); // 언덕이 겹침
  assert.ok(Secrets.fit(0, 0, 0, parts, [{ x: 0, z: 5.5, r: 0.5 }], dry) > 0); // 문 앞 나무
  assert.ok(Secrets.fit(0, 0, 0, parts, [], (x, z) => z < -1 ? 0 : 3) > 0); // 물
  assert.ok(Secrets.fit(0, 0, 0, parts, [], (x, z) => x < -3.5 ? 1 : 4) > 0); // 낭떠러지
});

test('입구를 옮길 자리가 없으면 그대로 두고, 모르는 섬은 문제가 없다', () => {
  assert.deepStrictEqual(Secrets.spotsFor(99), []);
  Secrets.shuffle(99, () => 0);
  assert.strictEqual(Secrets.door(99), null);
});
