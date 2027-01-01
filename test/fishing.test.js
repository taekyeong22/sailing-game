const test = require('node:test');
const assert = require('node:assert');
const Fishing = require('../src/fishing.js');
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

// 표시가 초록 칸 가운데를 따라가도록 눌렀다 뗀다
const reel = f => { if (f.pos + f.vel * 0.25 < f.zone + Fishing.ZONE / 2 - 0.04) f.tap(); return f.tick(0.05); };

test('입질 뒤 초록 칸에 3초 머물면 잡는다', () => {
  const f = Fishing.create(seq(0, 0.3, 0, 0.5));
  assert.strictEqual(f.tick(2.9), 'wait');
  assert.strictEqual(f.tick(0.2), 'bite');
  let t = 0;
  while (f.state === 'bite') { reel(f); t += 0.05; }
  assert.strictEqual(f.state, 'caught');
  assert.ok(t >= 3 && t < Fishing.TIME, `${t}`);
  assert.deepStrictEqual(f.fish, { name: '고등어', size: 32 });
});
test('칸을 벗어나면 처음부터 다시 세고, 시간이 다 되면 놓친다', () => {
  const f = Fishing.create(() => 0.5);
  f.tick(20);
  while (f.held < 1) reel(f);
  while (f.inside()) f.tick(0.05, false);
  assert.strictEqual(f.held, 0);
  while (f.state === 'bite') f.tick(0.05, false);
  assert.strictEqual(f.state, 'missed');
});
test('모든 물고기가 나올 수 있고 크기가 범위 안이다', () => {
  for (let i = 0; i < 1000; i++) {
    const got = Fishing.pick(seq(i / 1000, 0.999));
    const [, , lo, hi] = Fishing.FISH.find(f => f[0] === got.name);
    assert.ok(got.size >= lo && got.size <= hi);
  }
  assert.strictEqual(Fishing.pick(() => 0.999999).name, '황금 잉어');
});
test('기록은 마릿수와 가장 큰 크기를 남긴다', () => {
  let b = Fishing.record({}, { name: '우럭', size: 30 });
  b = Fishing.record(b, { name: '우럭', size: 25 });
  assert.deepStrictEqual(b, { 우럭: { n: 2, best: 30 } });
});
test('물고기는 24종이고 모두 그림이 있다', () => {
  assert.strictEqual(Fishing.FISH.length, 24);
  for (const [name] of Fishing.FISH) assert.ok(Fishing.LOOK[name], name);
});
