const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const Acts = require('../src/acts.js');

test('집 동작은 섬과 누르는 곳으로 찾는다', () => {
  for (const [i, n] of [[2, 2], [5, 2], [7, 1], [8, 1], [8, 2], [9, 2], [10, 2], [12, 1], [16, 0], [16, 1], [18, 0], [18, 1], [19, 1], [21, 1], [0, 2]]) assert.ok(Acts.hasHouse(i, n), `${i}:${n}`);
  assert.ok(!Acts.hasHouse(1, 0));
});

test('비밀 공간 동작이 있는 곳', () => {
  for (const i of [2, 3, 5, 7, 8, 9, 11, 12, 16, 17, 18, 20, 21]) assert.ok(Acts.hasSecret(i), String(i));
  assert.ok(!Acts.hasSecret(0));
});

test('acts.js 는 main.js 보다 먼저 불러온다', () => {
  const html = fs.readFileSync(`${__dirname}/../index.html`, 'utf8');
  assert.ok(html.indexOf('src/acts.js') > 0 && html.indexOf('src/acts.js') < html.indexOf('src/main.js'));
});
