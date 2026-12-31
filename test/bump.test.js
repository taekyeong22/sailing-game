const test = require('node:test');
const assert = require('node:assert');
const Bump = require('../src/bump.js');

test('멀리 있으면 안 부딪히고, 겹치면 배를 밀어내 떼어 놓는다', () => {
  const boat = { x: 0, z: 0, heading: 0, speed: 8 };
  assert.strictEqual(Bump.hit(boat, [{ x: 20, z: 0, r: 2 }]), null);
  const solid = [{ x: 0, z: 5, r: 2 }], s = Bump.create(), r = s.resolve(boat, Bump.hit(boat, solid), 1);
  assert.ok(r.fresh && r.power > 0.5 && boat.speed < 4);
  assert.ok(!Bump.hit(boat, solid) || Bump.hit(boat, solid).depth < 0.05);
});

test('천천히 닿으면 떼어 놓기만 하고, 붙어 있는 동안에는 다시 튕기지 않는다', () => {
  const solid = [{ x: 0, z: 5, r: 2 }], slow = { x: 0, z: 0, heading: 0, speed: 0.5 }, s = Bump.create();
  assert.ok(!s.resolve(slow, Bump.hit(slow, solid), 1).fresh);
  assert.strictEqual(s.vz, 0);
  const push = Bump.create(), boat = { x: 0, z: 0, heading: 0, speed: 8 }, contact = { depth: 0.1, nx: 0, nz: -1 };
  let n = 0; for (let i = 0; i < 100; i++) { boat.speed = 8; if (push.resolve(boat, contact, 1).fresh) n++; push.step(boat, 0.05); }
  assert.strictEqual(n, 1);
});

test('튕김과 흔들림은 곧 가라앉고, 연달아 부딪혀도 효과는 한 번씩만 난다', () => {
  const boat = { x: 0, z: 0, heading: 0, speed: 8 }, s = Bump.create(), solid = [{ x: 0, z: 5, r: 2 }];
  s.resolve(boat, Bump.hit(boat, solid), 1);
  assert.ok(!s.resolve(boat, { depth: 0.1, nx: 0, nz: -1 }, 1).fresh);
  let roll = 0; for (let i = 0; i < 200; i++) roll = s.step(boat, 0.05);
  assert.ok(Math.abs(roll) < 0.001 && boat.z < 0 && boat.z > -5);
});
