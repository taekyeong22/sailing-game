const test = require('node:test');
const assert = require('node:assert');
const Fishing = require('../src/fishing.js');
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('기다리면 입질이 오고, 그때 당기면 잡는다', () => {
  const f = Fishing.create(seq(0, 0, 0.5));
  assert.strictEqual(f.tick(2.9), 'wait');
  assert.strictEqual(f.tick(0.2), 'bite');
  assert.strictEqual(f.pull(), 'caught');
  assert.deepStrictEqual(f.fish, { name: '고등어', size: 32 });
});
test('일찍 당기거나 늦으면 놓친다', () => {
  assert.strictEqual(Fishing.create().pull(), 'early');
  const f = Fishing.create(() => 0);
  f.tick(3.1);
  assert.strictEqual(f.tick(Fishing.BITE + 0.1), 'missed');
  assert.strictEqual(f.pull(), 'missed');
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
