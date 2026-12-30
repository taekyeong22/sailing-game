const test = require('node:test');
const assert = require('node:assert');
const SeaEvents = require('../src/seaevents.js');

const env = { sea: true, busy: false, night: 0, cloud: 0, fall: null, fog: 0, dist: 0 };
const spawn = (s, e) => { for (let k = 0; k < 200; k++) if (s.tick(1, e) === 'spawn') return s.now.id; return null; };
const all = e => { const seen = new Set(); for (let i = 0; i < 100; i++) seen.add(spawn(SeaEvents.plan(() => i / 100), e)); return seen; };

test('40~90초 뒤에 하나가 나타나 20~40초 머문다', () => {
  const s = SeaEvents.plan(() => 0);
  assert.strictEqual(s.tick(39, env), null);
  assert.strictEqual(s.tick(2, env), 'spawn');
  assert.strictEqual(s.tick(19, env), null);
  assert.strictEqual(s.tick(2, env), 'leave');
  assert.strictEqual(s.now, null);
});

test('낮과 밤, 날씨에 맞는 것만 나타난다. 11가지가 모두 나올 수 있다', () => {
  const noon = all(env), night = all({ ...env, night: 1 }), rain = all({ ...env, night: 1, fall: 'rain', cloud: 0.85 });
  assert.ok(noon.has('rainbow') && !noon.has('star') && !noon.has('jelly') && !noon.has('lantern'));
  assert.ok(night.has('star') && night.has('jelly') && night.has('lantern') && !night.has('rainbow'));
  assert.ok(rain.has('jelly') && !rain.has('star') && !rain.has('lantern'));
  assert.strictEqual(new Set([...noon, ...night]).size, 11);
});

test('낚시 중에는 새로 나타나지 않고, 섬에 내리면 사라진다', () => {
  const s = SeaEvents.plan(() => 0);
  for (let k = 0; k < 200; k++) assert.strictEqual(s.tick(1, { ...env, busy: true }), null);
  spawn(s, env);
  assert.strictEqual(s.tick(1, { ...env, busy: true }), null); // 이미 나온 것은 그대로
  assert.strictEqual(s.tick(1, { ...env, sea: false }), 'leave');
});

test('같은 것이 연달아 나오지 않고, 일찍 보낼 수 있다', () => {
  const s = SeaEvents.plan(() => 0), first = spawn(s, env);
  s.hurry(2);
  assert.strictEqual(s.tick(3, env), 'leave');
  assert.notStrictEqual(spawn(s, env), first);
});
