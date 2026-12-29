const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
global.THREE = require('../vendor/three.min.js');
global.Sim = require('../src/sim.js');
const World = new Function(fs.readFileSync(`${__dirname}/../src/world.js`, 'utf8') + ';return World;')();

test('섬 16곳과 유리병 20통', () => {
  assert.strictEqual(World.ISLANDS.length, 16);
  assert.strictEqual(World.BOTTLES.length, 20);
  assert.strictEqual(new Set(World.ISLANDS.map(s => s.name)).size, 16);
});
test('섬끼리 겹치지 않고 바다 안에 있다', () => {
  for (const a of World.ISLANDS) {
    assert.ok(Math.hypot(a.x, a.z) + a.r * 1.45 < 1080, a.name);
    for (const b of World.ISLANDS) if (a.i < b.i) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > (a.r + b.r) * 1.45 + 20, `${a.name} ${b.name}`);
  }
});
test('유리병은 바다에 떠 있다', () => {
  for (const b of World.BOTTLES) {
    assert.ok(Math.hypot(b.x, b.z) < 1060, `${b.i}`);
    for (const s of World.ISLANDS) assert.ok(World.inland(s, b.x, b.z) * s.r < -8, `${b.i} ${s.name}`);
  }
});
