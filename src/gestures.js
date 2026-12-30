// 말풍선 대신 보여주는 뱃사공의 동작: 팔과 몸을 움직이고 손에 소품을 든다
const Gestures = (() => {
  // 섬 번호마다 집 안의 세 곳 (Rooms.PLAN 의 spots 순서)
  const HOUSE = {
    0: ['lie', 'peek', 'warm'], 1: ['lie', 'warm', 'rest'], 2: ['rest', 'lie', 'eat'], 3: ['lie', 'warm', 'drink'], 4: ['rest', 'sniff', 'water'], 5: ['rest', 'lie', 'warm'],
    7: ['lie', 'turn', 'read'], 8: ['lie', 'peek', 'warm'], 9: ['lie', 'drink', 'touch'], 10: ['rest', 'drink', 'peek'], 11: ['lie', 'cheer', 'peek'], 12: ['rest', 'turn', 'drink'],
    13: ['lie', 'rest', 'peek'], 14: ['turn', 'lie', 'dip'], 16: ['eat', 'sniff', 'lie'], 17: ['peek', 'touch', 'lie'], 18: ['turn', 'turn', 'lie'], 19: ['dip', 'eat', 'lie'],
    20: ['turn', 'eat', 'lie'], 21: ['lie', 'peek', 'cheer'], 22: ['read', 'read', 'rest'], 23: ['drink', 'peek', 'lie'],
  };
  // 지형지물 (Interact.SCENERY 순서)
  const SCENERY = ['rest', 'rest', 'sniff', 'wish', 'sniff', 'warm', 'listen', 'cheer', 'peek', 'warm', 'rest', 'listen',
    'dip', 'rest', 'dip', 'touch', 'eat', 'peek', 'turn', 'dip', 'turn', 'touch', 'read', 'rest'];
  // 비밀 공간 (Interact.SECRET 순서)
  const SECRET = ['read', 'touch', 'turn', 'touch', 'peek', 'peek', 'touch', 'touch', 'touch', 'peek', 'rest', 'cheer',
    'peek', 'touch', 'dip', 'read', 'eat', 'wish', 'turn', 'touch', 'cheer', 'touch', 'read', 'touch'];
  const NAMES = ['rest', 'lie', 'drink', 'eat', 'warm', 'wish', 'peek', 'read', 'touch', 'turn', 'sniff', 'listen', 'water', 'dip', 'cheer', 'grill'];

  // man: 뱃사공(또는 집 안의 복사본). update(t)를 매 장면 부르고, 끝나면 stop().
  const start = (man, name) => {
    const T = THREE, [upright, lie] = man.children, torso = upright.children[0];
    const armsIdle = torso.children.find(c => c.isGroup && c.children.length === 2 && c.children.every(g => g.isGroup));
    const [L, R] = armsIdle.children, props = [], mats = new Map();
    const M = c => { if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c })); return mats.get(c); };
    const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); props.push(g); return g; };
    const put = (parent, geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, M(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m; };
    const S = r => new T.SphereGeometry(r, 10, 8), C = (a, b, h) => new T.CylinderGeometry(a, b, h, 12), B = (a, b, c) => new T.BoxGeometry(a, b, c);
    // 손에 드는 것은 팔이 돌아도 바로 서 있게 한다
    const held = [];
    const hand = (arm, k) => { const g = group(arm, k * 0.16, -0.68, 0.14); held.push([g, arm]); return g; };
    const set = (arm, x, z = 0) => arm.rotation.set(x, 0, z);
    const drops = (parent, n, c, r = 0.05) => [...Array(n)].map(() => put(parent, S(r), c));
    const swing = (t, speed) => (1 - Math.cos(t * speed)) / 2; // 0 에서 1 사이를 오간다
    let step;
    if (name === 'drink') {
      const h = hand(L, -1); put(h, C(0.17, 0.13, 0.26), 0xf4f1e8, 0, 0.08, 0); put(h, C(0.15, 0.15, 0.02), 0x8fae4a, 0, 0.22, 0);
      const steam = drops(h, 3, 0xffffff, 0.04);
      step = t => { const k = swing(t, 2); set(L, -1 - k * 1.1, 0.55); set(R, -0.4); torso.rotation.x = -0.1 * k; steam.forEach((s, i) => { const u = (t * 0.7 + i / 3) % 1; s.position.set(Math.sin(u * 7) * 0.05, 0.32 + u * 0.4, 0); s.scale.setScalar(1 - u); }); };
    } else if (name === 'eat') {
      const h = hand(L, -1); put(h, S(0.14), 0x8a3a4a, 0.04, 0.06, 0).scale.set(1.8, 0.9, 0.9); put(h, S(0.11), 0xffc845, 0.26, 0.08, 0);
      step = t => { const k = swing(t, 4); set(L, -1.3 - k * 0.55, 0.5); set(R, -1.1, -0.5); torso.rotation.x = 0.08 * k; };
    } else if (name === 'grill') {
      // 두 손으로 꼬치를 불 위에 내밀고 천천히 돌린다
      const g = group(torso, 0, 0.95, 0.55); g.rotation.x = 0.12;
      put(g, C(0.025, 0.025, 1.3), 0x8a5a34, 0, 0, 0.45, Math.PI / 2);
      const food = group(g, 0, 0, 1.05); put(food, S(0.13), 0xd98a3d).scale.set(0.9, 0.9, 1.8); put(food, C(0.135, 0.135, 0.05), 0x8a4a22, 0, 0, -0.06, Math.PI / 2); put(food, C(0.12, 0.12, 0.05), 0x8a4a22, 0, 0, 0.1, Math.PI / 2);
      const steam = drops(g, 3, 0xffffff, 0.045);
      step = t => { set(L, -0.95, 0.42); set(R, -0.95, -0.42); torso.rotation.x = 0.12; food.rotation.z = t * 1.8; steam.forEach((s, i) => { const u = (t * 0.6 + i / 3) % 1; s.position.set(Math.sin(u * 6 + i) * 0.08, 0.15 + u * 0.6, 1.05); s.scale.setScalar(Math.sin(u * Math.PI) + 0.2); }); };
    } else if (name === 'warm') {
      step = t => { const w = Math.sin(t * 7) * 0.12; set(L, -1.3, 0.12 + w); set(R, -1.3, -0.12 - w); torso.rotation.x = 0.18; };
    } else if (name === 'wish') {
      const g = group(torso), stars = [[-0.5, 2.4, 0.4], [0.55, 2.6, 0.3], [0.1, 2.85, 0.4]].map(q => put(g, new T.OctahedronGeometry(0.11), 0xfff2a0, ...q));
      step = t => { set(L, -1.45, 0.72); set(R, -1.45, -0.72); torso.rotation.x = 0.2 + swing(t, 1.6) * 0.3; stars.forEach((s, i) => { s.rotation.y = t * 3; s.scale.setScalar(0.5 + swing(t + i * 0.7, 3)); }); };
    } else if (name === 'peek') {
      step = t => { set(R, -2.55, -0.5); set(L, -0.9, 0.3); torso.rotation.x = 0.22 + swing(t, 1.5) * 0.2; torso.rotation.y = Math.sin(t * 0.9) * 0.25; };
    } else if (name === 'read') {
      const g = group(torso, 0, 1.14, 0.62); g.rotation.x = -0.7;
      for (const k of [-1, 1]) { put(g, B(0.34, 0.03, 0.44), 0x8a2f3a, k * 0.17, 0, 0, 0, 0, k * 0.22); put(g, B(0.3, 0.02, 0.4), 0xfff6dc, k * 0.165, 0.025, 0, 0, 0, k * 0.22); }
      const leaf = group(g, 0, 0.06, 0); put(leaf, B(0.28, 0.01, 0.38), 0xfffaee, 0.14, 0, 0);
      step = t => { set(L, -1.15, 0.35); set(R, -1.15, -0.35); torso.rotation.x = 0.14; const u = (t * 0.5) % 1; leaf.visible = u < 0.4; leaf.rotation.z = Math.min(1, u / 0.4) * Math.PI; };
    } else if (name === 'touch') {
      step = t => { set(R, -1.45 - Math.sin(t * 6) * 0.3, -0.15); set(L, -0.2); torso.rotation.x = 0.2; };
    } else if (name === 'turn') {
      step = t => { set(R, -1.35 + Math.sin(t * 4) * 0.45, Math.cos(t * 4) * 0.45); set(L, -1.35 + Math.sin(t * 4 + Math.PI) * 0.45, Math.cos(t * 4 + Math.PI) * 0.45); torso.rotation.x = 0.16; };
    } else if (name === 'sniff') {
      step = t => { const k = swing(t, 2.2); set(R, -1.1 - Math.sin(t * 8) * 0.2, -0.35); set(L, 0.35, -0.2); torso.rotation.x = 0.25 + k * 0.35; };
    } else if (name === 'listen') {
      const h = hand(R, 1); put(h, new T.ConeGeometry(0.14, 0.34, 8), 0xf2c9a8, 0, -0.33, 0, 0, 0, 1.4);
      const notes = drops(group(torso), 3, 0x9fdcff);
      step = t => { set(R, -0.2, 2.75); set(L, -0.3); torso.rotation.z = -0.1 + Math.sin(t * 2) * 0.05; notes.forEach((n, i) => { const u = (t * 0.6 + i / 3) % 1; n.position.set(0.75 + u * 0.5, 1.7 + Math.sin(u * 9) * 0.15, 0.1); n.scale.setScalar(1 - u); }); };
    } else if (name === 'water') {
      const h = hand(R, 1); put(h, C(0.17, 0.2, 0.32), 0x4f8fb0, 0, -0.05, 0.05, 0.35); put(h, C(0.035, 0.05, 0.4), 0x4f8fb0, 0, 0.02, 0.33, 1.2);
      const water = drops(h, 7, 0x9fdcff, 0.04);
      step = t => { set(R, -1.05 - Math.sin(t * 2) * 0.1, -0.1); set(L, -0.2); torso.rotation.x = 0.2; water.forEach((d, i) => { const u = (t * 1.3 + i / 7) % 1; d.position.set((i % 3 - 1) * 0.07, -0.1 - u * u * 0.8, 0.55 + u * 0.25); }); };
    } else if (name === 'dip') {
      const water = drops(group(upright, 0, 0, 0.8), 8, 0x9fdcff, 0.06);
      step = t => { const w = Math.sin(t * 4) * 0.2; set(L, -0.7 + w, -0.25); set(R, -0.7 - w, 0.25); torso.rotation.x = 0.1; water.forEach((d, i) => { const u = (t * 1.1 + i / 8) % 1, a = i * 0.8; d.position.set(Math.cos(a) * (0.2 + u * 0.5), Math.sin(u * Math.PI) * 0.55 + 0.05, Math.sin(a) * (0.2 + u * 0.5)); d.scale.setScalar(1 - u * 0.6); }); };
    } else if (name === 'cheer') {
      step = t => { const w = Math.sin(t * 7) * 0.22; set(L, -2.7, -0.55 + w); set(R, -2.7, 0.55 + w); torso.rotation.x = -0.1; };
    } else if (name === 'lie') {
      const zs = [0, 1, 2].map(() => { const z = group(lie); put(z, B(0.3, 0.06, 0.05), 0xffffff, 0, 0.14, 0); put(z, B(0.36, 0.06, 0.05), 0xffffff, 0, 0, 0, 0, 0, 0.82); put(z, B(0.3, 0.06, 0.05), 0xffffff, 0, -0.14, 0); return z; });
      step = t => zs.forEach((z, i) => { const u = (t * 0.35 + i / 3) % 1; z.position.set(Math.sin(u * 5 + i) * 0.25, 1 + u * 1.5, -0.8); z.scale.setScalar(Math.sin(u * Math.PI) * (0.6 + u * 0.6)); });
    } else { // rest: 편히 기대어 몸을 천천히 흔든다
      step = t => { set(L, -0.55, 0.2); set(R, -0.55, -0.2); torso.rotation.z = Math.sin(t * 1.4) * 0.06; torso.rotation.x = -0.05; };
    }
    const q = new T.Quaternion();
    const update = t => { armsIdle.visible = true; step(t); for (const [g, arm] of held) g.quaternion.copy(q.copy(arm.quaternion).invert()); };
    const stop = () => {
      for (const g of props) { g.removeFromParent(); g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); }
      mats.forEach(m => m.dispose());
      set(L, 0); set(R, 0); torso.rotation.set(0, 0, 0);
    };
    update(0);
    return { name, man, update, stop };
  };

  // 앞에 있는 것을 보되, 동작이 보이게 화면 쪽에서 0.6~1.25 만큼만 비켜선다
  const face = (toThing, toCamera) => {
    const d = Math.atan2(Math.sin(toThing - toCamera), Math.cos(toThing - toCamera));
    return toCamera + (d < 0 ? -1 : 1) * Math.max(0.6, Math.min(1.25, Math.abs(d)));
  };
  return { HOUSE, SCENERY, SECRET, NAMES, start, face };
})();
if (typeof module !== 'undefined') module.exports = Gestures;
