const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const FX = require('../src/fx.js');

test('효과는 11가지이고 필름 톤은 없다', () => {
  assert.strictEqual(FX.NAMES.length, 11);
  assert.ok(!FX.NAMES.includes('aces'));
});

test('하나씩 켜고 끈다', () => {
  const s = FX.ladder();
  s.set(false, 'rim', '없는것');
  assert.strictEqual(s.has('rim'), false);
  assert.strictEqual(s.has('fog'), true);
  assert.strictEqual('없는것' in s.on, false);
  s.set(false);
  assert.ok(FX.NAMES.every(n => !s.has(n)));
});

test('느리면 비침, 구석 그늘, 그림자 순서로 끄고 거꾸로 되살린다', () => {
  const s = FX.ladder(), off = () => FX.NAMES.filter(n => !s.has(n));
  assert.strictEqual(s.raise(), false);
  s.lower(); assert.deepStrictEqual(off(), ['reflect']);
  s.lower(); assert.deepStrictEqual(off(), ['ao', 'reflect']);
  s.lower(); assert.deepStrictEqual(off(), ['shadow', 'ao', 'reflect']);
  assert.strictEqual(s.lower(), false);
  s.raise(); assert.deepStrictEqual(off(), ['ao', 'reflect']);
});

test('fx.js 는 world.js 보다 먼저 읽는다', () => {
  const html = fs.readFileSync(`${__dirname}/../index.html`, 'utf8');
  assert.ok(html.indexOf('src/fx.js') > 0 && html.indexOf('src/fx.js') < html.indexOf('src/world.js'));
});
