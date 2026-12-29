const test = require('node:test');
const assert = require('node:assert');
const Weather = require('../src/weather.js');

test('시각을 게임의 하루로 바꾼다', () => {
  assert.strictEqual(Weather.dayOf(new Date(2026, 0, 1, 0, 0, 0)), 0);
  assert.strictEqual(Weather.dayOf(new Date(2026, 0, 1, 6, 0, 0)), 0.25);
  assert.strictEqual(Weather.dayOf(new Date(2026, 0, 1, 12, 0, 0)), 0.5);
});
test('날씨 코드를 비, 눈, 안개로 바꾼다', () => {
  assert.strictEqual(Weather.look(0).fall, null);
  assert.strictEqual(Weather.look(63).fall, 'rain');
  assert.strictEqual(Weather.look(73).fall, 'snow');
  assert.strictEqual(Weather.look(45).fog, 1);
  assert.strictEqual(Weather.look(1234), null);
});
test('잘못된 응답은 버린다', () => {
  assert.deepStrictEqual(Weather.parse({ current: { temperature_2m: 3.5, weather_code: 3 } }), { code: 3, temp: 3.5 });
  for (const bad of [null, {}, { current: {} }, { current: { temperature_2m: '3', weather_code: 3 } }, { current: { temperature_2m: 3, weather_code: 999 } }])
    assert.strictEqual(Weather.parse(bad), null);
});
