const test = require('node:test');
const assert = require('node:assert');
global.Newlands = require('../src/newlands.js');
const Talk = require('../src/talk.js');
global.Farlands = require('../src/farlands.js');
const Homes = require('../src/homes.js');
const Villagers = require('../src/villagers.js');
const Weather = require('../src/weather.js');
const Bag = require('../src/bag.js');

const lines = v => typeof v === 'string' ? [v] : Object.values(v).flatMap(lines);
const isles = Villagers.OUT.map(o => o[0]);

test('대사는 비거나 겹치지 않고 말풍선에 들어갈 길이다', () => {
  const all = ['ISLAND', 'TIME', 'WEATHER', 'ACT', 'ROOM', 'PET', 'STORY', 'RUMOR', 'FIRST', 'AGAIN', 'WEAR', 'BAG']
    .flatMap(k => lines(k === 'RUMOR' ? Talk.RUMOR.map(r => r[1]) : Talk[k]));
  assert.ok(all.length > 900);
  assert.strictEqual(new Set(all).size, all.length);
  for (const s of all) assert.ok(s.length > 1 && s.length <= 40 && !s.includes('<'), s);
});

test('섬, 방, 일, 시간, 날씨, 동물마다 할 말이 있다', () => {
  for (const i of isles) {
    assert.strictEqual(Talk.ISLAND[i].length, 15, `${i}`);
    assert.strictEqual(Talk.STORY[i].length, 4, `${i}`);
    assert.ok(Talk.ROOM[i], `${i} 첫째 집`);
    for (let k = 1; k < Villagers.of(i)[1]; k++) assert.ok(Talk.ROOM[Homes.at(i, k).name], Homes.at(i, k).name);
  }
  for (const k in Villagers.ACTS) assert.ok(Talk.ACT[k], k);
  for (const [, name] of Weather.PHASES) assert.ok(Talk.TIME[name], name);
  for (const [w] of Weather.LOOKS) assert.ok(Talk.WEATHER[w.label], w.label);
  assert.strictEqual(Talk.PET.length, 32);
  for (const t of Object.keys(Bag.empty())) assert.ok(Talk.BAG[t], t);
});

test('같은 말을 바로 되풀이하지 않고, 세 번째에는 이야기를 끝까지 들려준다', () => {
  const t = Talk.create(), o = { i: 0, time: '낮', weather: '맑음', act: 'fish' };
  const said = [];
  for (let n = 0; n < 30; n++) said.push(t.say(`0:${n}`, o, n * 60000));
  assert.strictEqual(new Set(said).size, 30);
  const u = Talk.create(), got = [];
  for (let n = 0; n < 7; n++) got.push(u.say('0:0', o, n * 1000));
  assert.deepStrictEqual(got.slice(2, 6), Talk.STORY[0]);
  assert.ok(!Talk.STORY[0].includes(got[6]));
});

test('날씨와 때와 곳에 어긋나는 말, 다른 말투의 말은 하지 않는다', () => {
  for (const [i, o, bad] of [
    [0, { time: '낮', weather: '비' }, ['볕이 좋네요.', '빨래 널기 좋은 아침이에요.']],
    [0, { time: '밤', weather: '맑음' }, ['햇볕 냄새가 나요.', '하늘이 바다보다 파래요.']],
    [0, { time: '낮', weather: '비', room: 0 }, ['우산 없이 왔어요?', '처마 밑으로 들어와요, 다 젖겠어요.']],
  ]) {
    const t = Talk.create();
    for (let n = 0; n < 300; n++) assert.ok(!bad.includes(t.say(`${i}:${n}`, { i, ...o }, n * 60000)));
  }
  for (const i of [3, 11]) {
    const t = Talk.create(), mine = new Set([...Talk.ISLAND[i], ...Talk.ROOM[i]]);
    for (let n = 0; n < 100; n++) assert.ok(mine.has(t.say(`${i}:${n}`, { i, time: '낮', weather: '맑음', act: 'fish' }, n * 60000)));
  }
});

test('상황 정보가 없거나 낯선 값이어도 말한다', () => {
  const t = Talk.create(() => 0.999999);
  for (const i of isles) assert.ok(t.say(`${i}:0`, { i, pet: -1, weather: undefined, act: null, bag: [] }));
});
