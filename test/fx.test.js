const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const FX = require('../src/fx.js');

test('효과는 14가지이고 필름 톤은 없다', () => {
  assert.strictEqual(FX.NAMES.length, 14);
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

test('설정에서 직접 켜면 느려서 끈 단계도 되돌린다', () => {
  const s = FX.ladder();
  s.lower(); s.lower(); s.reset();
  assert.ok(FX.NAMES.every(n => s.has(n)));
});

test('설정 창의 켜기 칸은 효과와 하나씩 맞는다', () => {
  const html = fs.readFileSync(`${__dirname}/../index.html`, 'utf8');
  assert.deepStrictEqual([...html.matchAll(/data-fx="(\w+)"/g)].map(m => m[1]).sort(), [...FX.NAMES].sort());
});

test('모든 스크립트가 문법 오류 없이 읽힌다', () => {
  for (const f of fs.readdirSync(`${__dirname}/../src`).filter(f => f.endsWith('.js'))) {
    assert.doesNotThrow(() => new Function(fs.readFileSync(`${__dirname}/../src/${f}`, 'utf8')), f);
  }
});

test('직접 꺼 둔 효과는 건너뛰고 켜진 것만 끈다', () => {
  const s = FX.ladder();
  s.set(false, 'reflect', 'ao');
  assert.strictEqual(s.lower(), true);
  assert.strictEqual(s.has('shadow'), false);
  assert.strictEqual(s.lower(), false);
  assert.strictEqual(s.left, false);
  assert.strictEqual(s.raise(), true);
  assert.strictEqual(s.raise(), false);
});

test('눈은 오는 동안 서서히 쌓이고 그치면 녹는다', () => {
  const { settle } = require('../src/dressing.js');
  assert.strictEqual(settle(0, true, 20), 0.5);
  assert.strictEqual(settle(0.9, true, 20), 1);
  assert.strictEqual(settle(0.5, false, 15), 0.25);
  assert.strictEqual(settle(0.1, false, 60), 0);
});
