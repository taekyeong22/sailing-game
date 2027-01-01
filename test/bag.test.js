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
  assert.deepStrictEqual([bag.gem[0], bag.gem[1], bag.gem[7], bag.gem.length], [4, 0, 0, 32]);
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

test('팔면 동전이 늘고, 사면 줄며, 같은 물건은 두 번 살 수 없다', () => {
  let purse = { bag: Bag.addFish(Bag.empty(), '고등어'), coin: 0, own: [], wear: [] };
  purse = { ...purse, ...Bag.sell(purse, 'fish', '고등어', 1) };
  assert.strictEqual(purse.coin, 5);
  assert.strictEqual(Bag.sell(purse, 'fish', '고등어', 1), null);
  assert.strictEqual(Bag.buy(purse, 'scarf'), null);
  purse = { ...purse, ...Bag.buy({ ...purse, coin: 100 }, 'scarf') };
  assert.deepStrictEqual([purse.coin, purse.own], [40, ['scarf']]);
  assert.strictEqual(Bag.buy({ ...purse, coin: 999 }, 'scarf'), null);
  assert.strictEqual(Bag.price('gem', 0, 0), 45);
  assert.strictEqual(Bag.price('fish', '고등어', 2), 8);
  names.forEach(n => assert.ok(Bag.price('fish', n, 1) >= 1));
});

test('같은 자리의 꾸미기는 하나만 착용한다', () => {
  const own = ['rainHat', 'topHat', 'scarf'];
  let wear = Bag.toggle(own, [], 'rainHat');
  wear = Bag.toggle(own, Bag.toggle(own, wear, 'scarf'), 'topHat');
  assert.deepStrictEqual(wear, ['scarf', 'topHat']);
  assert.deepStrictEqual(Bag.toggle(own, wear, 'topHat'), ['scarf']);
  assert.deepStrictEqual(Bag.toggle(own, wear, 'wreath'), wear);
});

test('동전과 산 것은 저장에서 읽고, 없던 저장은 0개에서 시작한다', () => {
  const old = Bag.load({}, ctx());
  assert.deepStrictEqual([old.coin, old.own, old.wear], [0, [], []]);
  const s = Bag.load({ bag: {}, coin: 12, own: ['bell', 'ribbon', '없는것', 'bell'], wear: ['bell', 'ribbon', 'topHat'] }, ctx());
  assert.deepStrictEqual([s.coin, s.own, s.wear], [12, ['bell', 'ribbon'], ['ribbon']]);
});

test('섬이 16곳이던 저장의 보물은 그대로이고 새 섬 자리는 비어 있다', () => {
  const { bag } = Bag.load({ bag: { fish: {}, gem: [1, 2, ...Array(14).fill(0)] } }, ctx());
  assert.deepStrictEqual([bag.gem[0], bag.gem[1], bag.gem[16], bag.gem[23], bag.gem.length], [1, 2, 0, 0, 32]);
});

test('한 섬에 세 번 선물할 때마다 답례 선물을 받고, 저장에서 되읽는다', () => {
  let s = { bag: Bag.empty(), given: {} };
  const backs = [];
  for (let k = 0; k < 6; k++) { s = Bag.repay(s.bag, s.given, 2); backs.push(s.back); }
  assert.deepStrictEqual(backs, [false, false, true, false, false, true]);
  assert.strictEqual(s.bag.rare[2], 2);
  assert.strictEqual(Bag.repay(s.bag, s.given, 3).back, false); // 섬마다 따로 센다
  assert.strictEqual(Bag.load({ bag: s.bag }, { fish: {}, gem: [], names: [], now: 0 }).bag.rare[2], 2);
  assert.deepStrictEqual(Bag.gifts({ given: { 2: 6, 99: 1, x: 2 } }), { 2: 6 });
  assert.strictEqual(Bag.load({ bag: { fish: {} } }, { fish: {}, gem: [], names: [], now: 0 }).bag.rare.length, 32); // 예전 저장
});

test('답례 선물은 특산물보다 조금 비싸게 팔고, 꽃배는 1.5배로 산다', () => {
  assert.strictEqual(Bag.price('rare', 0, 0), 15);
  assert.strictEqual(Bag.price('rare', 0, 3), 23);
  const bag = { ...Bag.empty() };
  bag.rare = bag.rare.map((_, i) => (i === 4 ? 1 : 0));
  const sold = Bag.sell({ bag, coin: 0 }, 'rare', 4, 0);
  assert.deepStrictEqual([sold.coin, sold.bag.rare[4]], [15, 0]);
  assert.deepStrictEqual(Bag.shelf([4], sold.bag), []); // 다 팔면 배에서 내려간다
});

test('답례 선물은 가진 것만 배에 3개까지 올리고, 저장에서 되읽는다', () => {
  const bag = Bag.empty();
  bag.rare = bag.rare.map((_, i) => (i < 4 ? 1 : 0));
  let deco = [];
  for (const i of [0, 1, 2, 3, 9]) deco = Bag.decorate(deco, bag, i);
  assert.deepStrictEqual(deco, [0, 1, 2]);
  assert.deepStrictEqual(Bag.decorate(deco, bag, 1), [0, 2]);
  const s = Bag.load({ bag, deco: [2, 2, 9, 'x', 0] }, { fish: {}, gem: [], names: [], now: 0 });
  assert.deepStrictEqual(s.deco, [2, 0]);
  assert.deepStrictEqual(Bag.load({ bag }, { fish: {}, gem: [], names: [], now: 0 }).deco, []); // 예전 저장
});

test('답례 선물은 섬마다 이름과 모형이 다르다', () => {
  global.THREE = require('../vendor/three.min.js');
  const Keepsakes = require('../src/keepsakes.js');
  assert.strictEqual(new Set(Keepsakes.NAMES).size, 32);
  for (let i = 0; i < 32; i++) assert.ok(Keepsakes.model(i).children.length, Keepsakes.NAMES[i]);
});

test('지도를 주운 섬에만 보물이 묻혀 있고, 파고 나면 없어진다', () => {
  const Treasure = require('../src/treasure.js');
  assert.deepStrictEqual([Treasure.NAMES.length, Treasure.MAPS.length, new Set(Treasure.MAPS.map(m => m[1])).size], [9, 9, 9]);
  assert.strictEqual(Treasure.buried([], [], 5), -1); // 지도를 줍기 전
  assert.strictEqual(Treasure.buried([91], [], 5), 1);
  assert.strictEqual(Treasure.buried([91], [], 6), -1);
  assert.strictEqual(Treasure.buried([91], [1], 5), -1);
  assert.deepStrictEqual(Treasure.clean([1, 1, 99, 'x', 8]), [1, 8]);
  global.THREE = require('../vendor/three.min.js');
  for (let i = 0; i < 9; i++) assert.ok(Treasure.model(i).children.length && Treasure.chest(i).children.length, Treasure.NAMES[i]);
  assert.ok(Treasure.cross().children.length);
});

test('지도의 보물은 40개(상인선 60개)에 팔고, 답례 선물과 합쳐 3개까지 전시한다', () => {
  assert.deepStrictEqual([Bag.price('loot', 0, 1), Bag.price('loot', 0, 0)], [40, 60]);
  const bag = Bag.empty();
  bag.loot[2] = 1; bag.rare[0] = 1; bag.rare[1] = 1; bag.rare[3] = 1;
  let deco = [];
  for (const d of [34, 0, 1, 3]) deco = Bag.decorate(deco, bag, d);
  assert.deepStrictEqual(deco, [34, 0, 1]);
  const sold = Bag.sell({ bag, coin: 0 }, 'loot', 2, 1);
  assert.deepStrictEqual([sold.coin, Bag.shelf(deco, sold.bag)], [40, [0, 1]]);
  const s = Bag.load({ bag, deco }, { fish: {}, gem: [], names: [], now: 0 });
  assert.deepStrictEqual([s.bag.loot[2], s.deco], [1, [34, 0, 1]]);
  assert.strictEqual(Bag.load({ bag: { fish: {} } }, { fish: {}, gem: [], names: [], now: 0 }).bag.loot.length, 9); // 예전 저장
});

test('지도가 든 병은 보물지도라고 적혀 있다', () => {
  const Treasure = require('../src/treasure.js');
  const text = require('fs').readFileSync(require('path').join(__dirname, '../src/world.js'), 'utf8');
  assert.strictEqual((text.match(/'\[보물지도/g) || []).length, Treasure.MAPS.length);
});

test('그림을 못 그리는 곳에서도 주머니의 그림 모음은 오류 없이 빈 목록이다', () => {
  global.THREE = require('../vendor/three.min.js');
  global.Specialty = require('../src/specialty.js');
  for (const m of [global.Specialty, require('../src/keepsakes.js'), require('../src/treasure.js')]) assert.deepStrictEqual(m.icons(), []);
});
