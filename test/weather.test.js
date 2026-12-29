const test = require('node:test');
const assert = require('node:assert');
const Weather = require('../src/weather.js');

const kst = h => new Date(Date.UTC(2026, 0, 1, h - 9, 0, 0));

test('한국 시간으로 새벽, 아침, 낮, 노을, 밤을 고른다', () => {
  const names = { 0: '밤', 3: '밤', 4: '새벽', 6: '새벽', 7: '아침', 10: '아침', 11: '낮', 16: '낮', 17: '노을', 18: '노을', 19: '밤', 23: '밤' };
  for (const h in names) assert.strictEqual(Weather.phase(kst(+h)).name, names[h], `${h}시`);
  assert.strictEqual(Weather.dayOf(kst(12)), 0.5);
  assert.strictEqual(Weather.dayOf(kst(12)), Weather.dayOf(kst(15)));
});
test('무작위 날씨는 다섯 가지가 모두 나오고 맑음이 가장 많다', () => {
  const count = {};
  for (let i = 0; i < 1000; i++) { const { label } = Weather.pick(i / 1000); count[label] = (count[label] || 0) + 1; }
  assert.deepStrictEqual(Object.keys(count).sort(), ['눈', '맑음', '비', '안개', '흐림']);
  assert.strictEqual(count['맑음'], 500);
  assert.strictEqual(Weather.pick(1).label, '맑음');
});
