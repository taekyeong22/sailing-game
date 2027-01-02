const test = require('node:test');
const assert = require('node:assert');
const Huts = require('../src/huts.js');
const Gestures = require('../src/gestures.js');
global.Newlands = require('../src/newlands.js');
const Rooms = require('../src/rooms.js');

test('주인 없는 집 12채(초가 11, 도서관 1)는 이름이 서로 다르고 누를 곳이 셋씩이다', () => {
  assert.strictEqual(Huts.LIST.length, 12);
  assert.strictEqual(new Set(Huts.LIST.map(r => r.name)).size, 12);
  for (const r of Huts.LIST) assert.strictEqual(r.spots.length, 3, r.name);
});

test('누르는 곳의 동작이 있고, 눕는 곳에는 눕기만 쓴다', () => {
  for (const r of Huts.LIST) for (const s of r.spots) {
    assert.ok(Gestures.NAMES.includes(s.motion), `${r.name} ${s.motion}`);
    assert.strictEqual(s.motion === 'lie', s.pose === 'lie', r.name);
    if (s.pose !== 'stand') assert.ok(s.seat, r.name);
  }
});

test('들어온 자리에서 누르는 곳과 나가는 발판까지 걸어갈 수 있다', () => {
  for (const r of Huts.LIST) {
    const can = (x, z) => Rooms.canStand(r, x, z);
    for (const [x, z] of [[Rooms.START.x, Rooms.START.z], [Rooms.MAT.x, Rooms.MAT.z]]) assert.ok(can(x, z), `${r.name} 입구`);
    for (const [x, z] of [...r.spots.map(s => s.from), [Rooms.MAT.x, Rooms.MAT.z]]) {
      assert.ok(can(x, z), `${r.name} ${x},${z} 막힘`);
      const way = Rooms.path(Rooms.START, { x, z }, can), end = way[way.length - 1] || Rooms.START;
      assert.ok(Math.hypot(end.x - x, end.z - z) < 0.3, `${r.name} ${x},${z} 길 없음`);
    }
  }
});

test('초가섬에만 문이 있다', () => {
  Huts.register(0, 10, 20, 0);
  assert.deepStrictEqual(Huts.doors(Huts.ISLAND)[0], { x: 10, z: 24.4, hx: 10, hz: 20, hut: 0 });
  assert.deepStrictEqual(Huts.doors(0), []);
});

test('도서관 문은 도서관섬에만 있고, 초가섬 문에는 섞이지 않는다', () => {
  Huts.register(Huts.LIBRARY, 100, 200, Math.PI, 10.8);
  assert.strictEqual(Huts.doors(Huts.LIBRARY_ISLAND).length, 1);
  assert.strictEqual(Huts.doors(Huts.LIBRARY_ISLAND)[0].hut, Huts.LIBRARY);
  assert.ok(Huts.doors(Huts.ISLAND).every(d => d.hut !== Huts.LIBRARY));
  assert.strictEqual(Newlands.BASE + 6, Huts.LIBRARY_ISLAND);
  assert.strictEqual(Huts.LIST[Huts.LIBRARY].name, '큰 도서관');
});
