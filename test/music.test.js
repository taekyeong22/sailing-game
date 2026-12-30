const test = require('node:test');
const assert = require('node:assert');
const Music = require('../src/music.js');

test('배경음악 6곡은 마디마다 아는 코드를 쓴다', () => {
  assert.strictEqual(Music.TRACKS.length, 6);
  for (const s of Music.TRACKS) {
    assert.ok(s.bar > 0 && s.bars.length === 8, s.name);
    for (const b of s.bars) assert.ok(Music.CHORDS[b.chord] && b.notes.length && b.notes.every(Number.isFinite), `${s.name} ${b.chord}`);
  }
});

test('같은 곡이 연달아 나오지 않고, 모든 곡이 나온다', () => {
  for (let last = -1; last < 6; last++) {
    const got = new Set();
    for (let r = 0; r < 1; r += 0.01) { const i = Music.pick(last, r); assert.ok(i >= 0 && i < 6 && i !== last, `${last} ${r} ${i}`); got.add(i); }
    assert.strictEqual(got.size, last < 0 ? 6 : 5);
  }
});

test('한 곡은 1~2분 안팎이다', () => {
  Music.TRACKS.forEach((s, i) => { const sec = Music.length(i) * s.bar; assert.ok(sec >= 55 && sec <= 120, `${s.name} ${sec}`); });
});
