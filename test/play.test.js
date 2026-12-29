const test = require('node:test');
const assert = require('node:assert');
const Play = require('../src/play.js');
const Animals = require('../src/animals.js');

test('친밀도는 놀 때 오르고, 같은 놀이는 잠시 뒤에 다시 오르며, 하트 5개에서 멈춘다', () => {
  const last = {};
  let bond = Play.gain({}, last, 0, 'pet', 100000);
  assert.strictEqual(bond[0], 2);
  assert.strictEqual(Play.gain(bond, last, 0, 'pet', 110000), bond);
  assert.strictEqual(Play.gain(bond, last, 0, 'pet', 140000)[0], 4);
  assert.strictEqual(Play.gain(bond, last, 1, 'pet', 110000)[1], 2);
  for (let i = 0; i < 40; i++) bond = Play.gain(bond, last, 0, 'feed', 140000);
  assert.strictEqual(Play.hearts(bond, 0), 5);
  assert.strictEqual(bond[0], Play.MAX);
  assert.strictEqual(Play.row(2), '♥♥♡♡♡');
});

test('특기는 동물 24종에 모두 있고, 재주는 하트에 따라 열린다', () => {
  assert.strictEqual(Play.SPECIALS.length, Animals.LIST.length);
  assert.strictEqual(Play.VOICE.length, Animals.LIST.length);
  assert.deepStrictEqual(Play.TRICKS.map(t => t[2]), [0, 2, 4]);
});

test('선물은 하트가 가득 찼을 때 30분에 한 번만 준다', () => {
  assert.strictEqual(Play.gift({ 0: 40 }, {}, 0, 1000), null);
  const coin = Play.gift({ 0: 50 }, {}, 0, 1000, () => 0);
  assert.strictEqual(coin.coin, 3);
  assert.strictEqual(Play.gift({ 0: 50 }, coin.at, 0, 2000), null);
  const fish = Play.gift({ 0: 50 }, coin.at, 0, 1000 + Play.GIFT_WAIT, () => 0.9);
  assert.ok(Play.GIFT_FISH.includes(fish.fish));
});

test('없던 저장은 0에서 시작하고, 이상한 값은 버린다', () => {
  assert.deepStrictEqual(Play.load({}, 24, 0), { bond: {}, giftAt: {} });
  const got = Play.load({ bond: { 0: 999, 3: -1, 30: 5, x: 2 }, giftAt: { 0: 1e15, 1: 'a' } }, 24, 1000);
  assert.deepStrictEqual(got.bond, { 0: Play.MAX });
  assert.deepStrictEqual(got.giftAt, { 0: 1000 + Play.GIFT_WAIT });
});
