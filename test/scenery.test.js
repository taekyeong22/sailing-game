const test = require('node:test');
const assert = require('node:assert');
global.THREE = require('../vendor/three.min.js');
const mats = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
global.World = {
  lambert: mats, inland: () => 0.5, ground: () => 2,
  add: (p, geo, mat, x, y, z, f) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (f) f(m); p.add(m); return m; },
};
const Scenery = require('../src/scenery.js');

test('열여섯 섬마다 다른 지형지물이 놓인다', () => {
  assert.strictEqual(new Set(Scenery.LIST.map(l => l[0])).size, 24);
  for (let i = 0; i < 16; i++) {
    const G = new THREE.Group(), s = { i, x: 0, z: 0, r: 40, kind: '' };
    Scenery.place(G, s, 0, [], [], [], []);
    assert.ok(Scenery.at(i), `${i}`);
    assert.ok(G.children.length > 0, `${i}`);
  }
});

test('치운 나무는 줄기와 잎이 함께 없어지고 먼 나무는 남는다', () => {
  const s = { i: 1, x: 0, z: 0, r: 40, kind: '' }, trunks = [], pines = [], rocks = [];
  for (let x = -40; x <= 40; x += 4) for (let z = -40; z <= 40; z += 4) { trunks.push([x, 3.2, z, 1, 1, 1]); pines.push([x, 4.6, z, 2, 2, 2]); rocks.push([x, 2, z, 1, 1, 1]); }
  const all = trunks.length;
  Scenery.place(new THREE.Group(), s, 0, trunks, rocks, pines, []);
  const { x, z } = Scenery.at(1), R = Scenery.LIST[1][1];
  assert.ok(trunks.length < all && trunks.length > all / 2);
  assert.strictEqual(pines.length, trunks.length);
  for (const list of [trunks, pines, rocks]) assert.ok(list.every(t => Math.hypot(t[0] - x, t[2] - z) >= R));
});
