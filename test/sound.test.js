const test = require('node:test');
const assert = require('node:assert');
const Sound = require('../src/sound.js');

test('기타 곡은 8개이고 20~40초 길이다', () => {
  assert.strictEqual(Sound.SONGS.length, 8);
  for (const s of Sound.SONGS) {
    const len = s.bar * s.bars.length;
    assert.ok(len >= 20 && len <= 40, `${s.name} ${len}초`);
    for (const b of s.bars) { assert.ok(b.chord, s.name); assert.strictEqual(b.notes.length, 4, s.name); assert.ok(b.notes.every(n => n === 0 || (n >= 60 && n <= 96)), s.name); }
  }
});

test('바로 전 곡은 다시 고르지 않고 나머지는 모두 나온다', () => {
  for (let last = -1; last < 8; last++) {
    const got = new Set(Array.from({ length: 100 }, (_, i) => Sound.pick(last, i / 100)));
    assert.ok(!got.has(last));
    assert.strictEqual(got.size, last < 0 ? 8 : 7);
  }
});
