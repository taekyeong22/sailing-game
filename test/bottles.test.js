const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const Letters = require('../src/bottles.js');

// Apps Script 서비스를 흉내 내어 Code.gs를 그대로 실행한다.
const server = () => {
  const rows = [], cache = {};
  const sheet = {
    appendRow: r => rows.push(r.map(v => typeof v === 'string' && v.startsWith("'") ? v.slice(1) : v)),
    getLastRow: () => rows.length,
    getRange: (r, c, n) => n ? { getValues: () => rows.slice(r - 1, r - 1 + n) } : { getValue: () => rows[r - 1][c - 1], setValue: v => { rows[r - 1][c - 1] = v; } },
  };
  let made = false, id = 0;
  const box = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => made ? sheet : null, insertSheet: () => { made = true; return sheet; } }) },
    ContentService: { MimeType: {}, createTextOutput: s => ({ setMimeType: () => JSON.parse(s) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k], put: (k, v) => { cache[k] = v; } }) },
    Utilities: { getUuid: () => `id${++id}` },
  };
  vm.runInNewContext(fs.readFileSync(`${__dirname}/../apps-script/Code.gs`, 'utf8'), box);
  const http = async (url, o) => ({ json: async () => o ? box.doPost({ postData: { contents: o.body } }) : box.doGet() });
  return { rows, client: Letters.create('x', http), post: b => box.doPost({ postData: { contents: b } }) };
};

test('띄운 편지를 다른 사람이 받는다', async () => {
  const { client } = server();
  const id = await client.send('  안녕\n바다 ', 10, 20);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(await client.list())), [{ id, x: 10, z: 20, text: '안녕 바다' }]);
});
test('수식처럼 보이는 글은 글자 그대로 남는다', async () => {
  const { client } = server();
  await client.send('=1+1', 0, 0);
  assert.strictEqual((await client.list())[0].text, '=1+1');
});
test('빈 편지와 긴 편지, 깨진 요청은 받지 않는다', async () => {
  const { client, post } = server();
  await assert.rejects(client.send('   ', 0, 0));
  assert.strictEqual(post(JSON.stringify({ action: 'add', text: 'a'.repeat(101), x: 0, z: 0 })).ok, false);
  assert.strictEqual(post('{').ok, false);
});
test('1분에 10통까지만 받는다', async () => {
  const { client } = server();
  for (let i = 0; i < 10; i++) await client.send('a', 0, 0);
  await assert.rejects(client.send('a', 0, 0), /busy/);
});
test('신고가 세 번 쌓이면 숨긴다', async () => {
  const { client } = server();
  const id = await client.send('나쁜 말', 0, 0);
  await client.report(id); await client.report(id);
  assert.strictEqual((await client.list()).length, 1);
  await client.report(id);
  assert.strictEqual((await client.list()).length, 0);
});
test('내 편지, 주운 편지, 잘못된 값은 바다에 띄우지 않는다', () => {
  const l = id => ({ id, x: 0, z: 0, text: 't' });
  assert.deepStrictEqual(Letters.afloat([l('a'), l('b'), l('c'), { id: 'd' }], ['a'], [{ id: 'b' }]), [l('c')]);
});
test('먼바다에서 띄운 병은 갈 수 있는 곳으로 당긴다', () => assert.ok(Math.hypot(...Object.values(Letters.spot(900, 900))) <= 591));
test('연습 모드는 이 기기에서 띄우고 줍고 신고한다', async () => {
  const data = {}, box = Letters.practiceBox(() => ({ getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; } }));
  const id = await box.send('연습', 0, 0);
  assert.strictEqual((await box.list())[0].text, '연습');
  await box.report(id);
  assert.deepStrictEqual(await box.list(), []);
});
