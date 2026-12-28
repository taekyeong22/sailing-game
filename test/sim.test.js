const test = require('node:test');
const assert = require('node:assert');
const Sim = require('../src/sim.js');

const sail = (heading, input, secs = 20) => {
  const b = { x: 0, z: 0, heading, speed: 0, turn: 0, sail: input.up ?? 1 };
  for (let i = 0; i < secs * 60; i++) Sim.step(b, { steer: 0, sail: 0, ...input }, { angle: 0, power: 1 }, 1 / 60);
  return b;
};

test('옆바람이 뒤바람보다, 뒤바람이 맞바람보다 빠르다', () => {
  const run = sail(0, {}).speed, reach = sail(Math.PI / 2, {}).speed, head = sail(Math.PI, {}).speed;
  assert.ok(reach > run && run > head * 3, `${reach} ${run} ${head}`);
});
test('맞바람에서도 완전히 멈추지는 않는다', () => assert.ok(sail(Math.PI, {}).speed > 1));
test('돛을 내리면 나아가지 않는다', () => assert.ok(sail(0, { up: 0 }).speed < 0.01));
test('오른쪽 키는 오른쪽(-x)으로 돈다', () => assert.ok(sail(0, { steer: 1 }, 1).x < 0));
test('좌우 대칭이다', () => assert.ok(Math.abs(Sim.sailForce(1.2) - Sim.sailForce(-1.2)) < 1e-9));
