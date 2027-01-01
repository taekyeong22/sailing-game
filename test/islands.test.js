const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
global.THREE = require('../vendor/three.min.js');
global.Sim = require('../src/sim.js');
global.Newlands = require('../src/newlands.js');
const World = new Function(fs.readFileSync(`${__dirname}/../src/world.js`, 'utf8') + ';return World;')();

test('섬 32곳과 유리병 91통', () => {
  assert.strictEqual(World.ISLANDS.length, 32);
  assert.strictEqual(World.BOTTLES.length, 91);
  assert.strictEqual(new Set(World.ISLANDS.map(s => s.name)).size, 32);
});
test('섬끼리 겹치지 않고 바다 안에 있다', () => {
  for (const a of World.ISLANDS) {
    assert.ok(Math.hypot(a.x, a.z) + a.r * 1.45 < 1900, a.name);
    for (const b of World.ISLANDS) if (a.i < b.i) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > (a.r + b.r) * 1.45 + 20, `${a.name} ${b.name}`);
  }
});
test('유리병은 바다에 떠 있다', () => {
  for (const b of World.BOTTLES) {
    assert.ok(Math.hypot(b.x, b.z) < 1880, `${b.i}`);
    for (const s of World.ISLANDS) assert.ok(World.inland(s, b.x, b.z) * s.r < -8, `${b.i} ${s.name}`);
  }
});

test('새 이야기는 순서가 빠짐없고, 예전 유리병 번호는 그대로다', () => {
  const series = {};
  for (const b of World.BOTTLES) if (b.series) (series[b.series] = series[b.series] || []).push(b.part);
  assert.deepStrictEqual(Object.values(series).map(p => p.sort().join()).sort(), ['1,2,3,4', '1,2,3,4', '1,2,3,4', '1,2,3,4,5']);
  assert.ok(World.BOTTLES[19].text.startsWith('[옛 비문]'));
});
test('새 섬마다 땅이 있고 윤곽이 둥글지 않다', () => {
  for (const s of World.ISLANDS.slice(16)) {
    const reach = [...Array(36)].map((_, j) => { const a = j / 36 * Math.PI * 2; let r = s.r * 1.45; while (r > 0 && World.inland(s, s.x + Math.cos(a) * r, s.z + Math.sin(a) * r) < 0) r -= 1; return r; });
    assert.ok(Math.max(...reach) - Math.min(...reach) > s.r * 0.2, s.name);
    assert.ok(Math.max(...reach) <= s.r * 1.45, s.name);
  }
});

test('용암은 화산섬 분화구 바닥에만 있다', () => {
  const v = World.ISLANDS.find(s => s.kind === 'volcano');
  assert.strictEqual(World.lavaAt(v, v.x, v.z), true);
  assert.strictEqual(World.lavaAt(v, v.x + 13.5, v.z), false); // 원판 밖
  assert.strictEqual(World.lavaAt(v, v.x + v.r * 0.6, v.z), false); // 산 중턱
  for (const s of World.ISLANDS) if (s !== v) assert.strictEqual(World.lavaAt(s, s.x, s.z), false, s.name);
});

test('유리병 편지는 글이 겹치지 않고, 바깥 섬 둘레에도 넷 이상 떠 있다', () => {
  assert.strictEqual(new Set(World.BOTTLES.map(b => b.text)).size, World.BOTTLES.length);
  const titles = World.BOTTLES.slice(44).filter(b => !b.series).map(b => (b.text.match(/^\[(.*?)\]/) || [b.text])[0]);
  assert.strictEqual(new Set(titles).size, titles.length);
  for (const s of World.ISLANDS) {
    if (Math.hypot(s.x, s.z) < 600) continue;
    assert.ok(World.BOTTLES.filter(b => Math.hypot(b.x - s.x, b.z - s.z) < 300).length >= 4, s.name);
  }
});
