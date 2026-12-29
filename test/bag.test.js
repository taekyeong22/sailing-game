const test = require('node:test');
const assert = require('node:assert');
const Bag = require('../src/bag.js');
const Secrets = require('../src/secrets.js');
const Fishing = require('../src/fishing.js');

const names = Fishing.FISH.map(f => f[0]);
const ctx = (o = {}) => ({ fish: {}, gem: [], names, now: 1000, rnd: () => 0, ...o });

test('예전 저장은 잡은 물고기와 주운 보물을 주머니에 담고, 보물은 10~30분 뒤 다시 생긴다', () => {
  const fish = { [names[0]]: { n: 3, best: 20 } };
  const { bag, back } = Bag.load({}, ctx({ fish, gem: [2, 5] }));
  assert.strictEqual(bag.fish[names[0]], 3);
  assert.deepStrictEqual([bag.gem[2], bag.gem[5], bag.gem[0]], [1, 1, 0]);
  assert.strictEqual(back[2], 1000 + Bag.MIN);
  assert.strictEqual(Bag.load({}, ctx({ gem: [1], rnd: () => 0.999999 })).back[1] <= 1000 + Bag.MAX, true);
});

test('주머니가 있는 저장은 그대로 읽고 잘못된 값은 버린다', () => {
  const s = { bag: { fish: { [names[1]]: 2, 없는것: 9, [names[2]]: -1 }, gem: [4, 'x'] }, back: { 0: 5000, 99: 1, 1: 1e18 } };
  const { bag, back } = Bag.load(s, ctx({ fish: { [names[0]]: { n: 3 } }, gem: [7] }));
  assert.deepStrictEqual(bag.fish, { [names[1]]: 2 });
  assert.deepStrictEqual([bag.gem[0], bag.gem[1], bag.gem[7], bag.gem.length], [4, 0, 0, 16]);
  assert.deepStrictEqual(back, { 0: 5000, 1: 1000 + Bag.MAX });
});

test('선물하면 하나 줄고, 없는 것은 줄 수 없다', () => {
  let bag = Bag.addFish(Bag.addFish(Bag.empty(), '고등어'), '고등어');
  assert.strictEqual(Bag.total(bag, 'fish'), 2);
  bag = Bag.give(Bag.give(bag, 'fish', '고등어'), 'fish', '고등어');
  assert.deepStrictEqual(bag.fish, {});
  assert.strictEqual(Bag.give(bag, 'fish', '고등어'), null);
  assert.strictEqual(Bag.give(bag, 'gem', 3), null);
});

test('주운 보물은 시간이 지나야 다시 주울 수 있다', () => {
  const a = Bag.pick(Bag.empty(), {}, 3, 0, () => 0.5);
  assert.strictEqual(a.bag.gem[3], 1);
  assert.strictEqual(Bag.pick(a.bag, a.back, 3, a.back[3] - 1), null);
  assert.strictEqual(Bag.pick(a.bag, a.back, 3, a.back[3]).bag.gem[3], 2);
});

test('보물과 물고기마다 인사말이 있다', () => {
  Secrets.ITEMS.forEach((_, i) => assert.ok(!Bag.thanks('gem', i).startsWith('undefined')));
  assert.match(Bag.thanks('fish', '고등어'), /고등어네!/);
  assert.match(Bag.thanks('fish', '해삼'), /해삼이네!/);
});
