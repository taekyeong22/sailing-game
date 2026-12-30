// 말풍선 대신 보여주는 뱃사공의 동작: 팔과 몸을 움직이고 손에 소품을 든다
const Gestures = (() => {
  // 섬 번호마다 집 안의 세 곳 (Rooms.PLAN 의 spots 순서)
  const HOUSE = {
    0: ['lie', 'scope', 'warm'], 1: ['lie', 'warm', 'music'], 2: ['stretch', 'lie', 'blow'], 3: ['lie', 'warm', 'pour'], 4: ['music', 'sniff', 'water'], 5: ['stretch', 'lie', 'fan'],
    7: ['lie', 'steer', 'read'], 8: ['lie', 'peek', 'warm'], 9: ['lie', 'pour', 'touch'], 10: ['fan', 'drink', 'pick'], 11: ['lie', 'lid', 'scope'], 12: ['stretch', 'shake', 'drink'],
    13: ['lie', 'music', 'clap'], 14: ['turn', 'lie', 'dip'], 16: ['eat', 'knead', 'lie'], 17: ['scope', 'touch', 'lie'], 18: ['wind', 'turn', 'lie'], 19: ['dip', 'eat', 'lie'],
    20: ['grind', 'blow', 'lie'], 21: ['lie', 'knock', 'pick'], 22: ['read', 'pick', 'write'], 23: ['pour', 'peek', 'lie'],
  };
  // 지형지물 (Interact.SCENERY 순서)
  const SCENERY = ['stretch', 'music', 'lid', 'wish', 'sniff', 'warm', 'listen', 'bow', 'snow', 'warm', 'pick', 'listen',
    'dip', 'clap', 'dip', 'sweep', 'eat', 'scope', 'ring', 'dip', 'kite', 'lid', 'read', 'fan'];
  // 비밀 공간 (Interact.SECRET 순서)
  const SECRET = ['read', 'pet', 'pull', 'knock', 'peek', 'fan', 'pet', 'pet', 'hammer', 'wish', 'pick', 'dance',
    'lid', 'knock', 'dip', 'read', 'eat', 'wish', 'turn', 'lantern', 'bow', 'clap', 'read', 'lantern'];
  const NAMES = ['rest', 'lie', 'drink', 'eat', 'warm', 'wish', 'peek', 'read', 'touch', 'turn', 'sniff', 'listen', 'water', 'dip', 'cheer', 'grill',
    'ring', 'pull', 'grind', 'lid', 'wipe', 'stir', 'wind', 'knock', 'pet', 'pick', 'drum', 'paint', 'sweep', 'knit', 'hammer', 'scope', 'shake', 'fan', 'music',
    'dance', 'bow', 'clap', 'stretch', 'bubbles', 'kite', 'steer', 'knead', 'pound', 'chop', 'plant', 'write', 'lantern', 'blow', 'snow', 'hang', 'carry', 'pour'];

  // man: 뱃사공(또는 집 안의 복사본). update(t)를 매 장면 부르고, 끝나면 stop().
  const start = (man, name, lift = 0) => { // lift: 물에 잠겨 앉을 때 물보라를 수면까지 올린다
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
    let step; const base = torso.position.y;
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
      const water = drops(group(upright, 0, lift, 0.8), 8, 0x9fdcff, 0.06);
      step = t => { const w = Math.sin(t * 4) * 0.2; set(L, -0.7 + w, -0.25); set(R, -0.7 - w, 0.25); torso.rotation.x = 0.1; water.forEach((d, i) => { const u = (t * 1.1 + i / 8) % 1, a = i * 0.8; d.position.set(Math.cos(a) * (0.2 + u * 0.5), Math.sin(u * Math.PI) * 0.55 + 0.05, Math.sin(a) * (0.2 + u * 0.5)); d.scale.setScalar(1 - u * 0.6); }); };
    } else if (name === 'cheer') {
      step = t => { const w = Math.sin(t * 7) * 0.22; set(L, -2.7, -0.55 + w); set(R, -2.7, 0.55 + w); torso.rotation.x = -0.1; };
    } else if (name === 'ring') { // 종 줄 당기기
      const g = group(torso); put(g, C(0.025, 0.025, 1.6), 0xc9a860, 0, 2.0, 0.55); const bell = group(g, 0, 2.95, 0.55); put(bell, C(0.1, 0.3, 0.36), 0xf0c040, 0, -0.15, 0);
      step = t => { const k = swing(t, 5); set(L, -2.3 + k * 1.1, 0.4); set(R, -2.3 + k * 1.1, -0.4); torso.rotation.x = k * 0.3; bell.rotation.z = Math.sin(t * 5) * 0.7; };
    } else if (name === 'pull') { // 두레박 올리기
      const g = group(torso, 0, 0, 0.75), rope = put(g, C(0.02, 0.02, 1), 0xc9a860), pail = group(g); put(pail, C(0.2, 0.15, 0.3), 0x8a5a34); put(pail, C(0.18, 0.18, 0.02), 0x9fdcff, 0, 0.16, 0);
      step = t => { const u = swing(t, 2), y = 0.2 + u * 0.8; pail.position.y = y; rope.position.y = y + 0.5; rope.scale.y = 1.3 - y * 0.6; const w = Math.sin(t * 8) * 0.45; set(L, -1.2 + w, 0.45); set(R, -1.2 - w, -0.45); torso.rotation.x = 0.2 - u * 0.2; };
    } else if (name === 'grind') { // 맷돌 돌리기
      const g = group(torso, 0, 0.55, 0.85); put(g, C(0.42, 0.45, 0.22), 0x8b8279); const top = group(g, 0, 0.22, 0); put(top, C(0.36, 0.36, 0.2), 0xa89c90); put(top, C(0.04, 0.04, 0.35), 0x8a5a34, 0.26, 0.25, 0);
      step = t => { top.rotation.y = -t * 3.5; const c = Math.cos(t * 3.5) * 0.4, s = Math.sin(t * 3.5) * 0.3; set(R, -0.9 + s, -0.3 + c); set(L, -0.5, 0.2); torso.rotation.x = 0.28 + s * 0.2; torso.rotation.y = c * 0.4; };
    } else if (name === 'lid') { // 뚜껑 열고 들여다보기
      const g = group(torso, 0, 0.45, 0.85); put(g, C(0.38, 0.28, 0.6), 0x7a4a30); const lid = group(g); put(lid, C(0.42, 0.42, 0.09), 0x5a3420); put(lid, S(0.08), 0x5a3420, 0, 0.1, 0); const puff = drops(g, 3, 0xffffff, 0.08);
      step = t => { const k = swing(t, 2); lid.position.set(0, 0.34 + k * 0.6, 0); lid.rotation.z = k * 0.4; set(L, -0.9 - k * 0.8, 0.4); set(R, -0.9 - k * 0.8, -0.4); torso.rotation.x = 0.2; puff.forEach((p, i) => { const u = (t * 0.8 + i / 3) % 1; p.position.set((i - 1) * 0.12, 0.35 + u * 0.5, 0); p.scale.setScalar(k * (1 - u)); }); };
    } else if (name === 'wipe') { // 천으로 닦기
      const h = hand(R, 1); put(h, B(0.34, 0.26, 0.09), 0xf4f1e8, 0, 0, 0.08); const tw = drops(group(torso), 3, 0xfff2a0, 0.07);
      step = t => { set(R, -1.5 + Math.cos(t * 6) * 0.25, Math.sin(t * 6) * 0.55); set(L, -0.3); torso.rotation.x = 0.12; tw.forEach((s, i) => { s.position.set(0.1 + (i - 1) * 0.35, 1.5 + (i % 2) * 0.3, 0.8); s.scale.setScalar(Math.max(0, Math.sin(t * 3 + i * 2))); }); };
    } else if (name === 'stir') { // 냄비 젓기
      const g = group(torso, 0, 0.6, 0.8); put(g, C(0.4, 0.3, 0.4), 0x4a4a52); put(g, C(0.35, 0.35, 0.02), 0xe0a040, 0, 0.21, 0); const spoon = group(g, 0, 0.25, 0); put(spoon, C(0.035, 0.035, 0.8), 0x8a5a34, 0.14, 0.35, 0, 0, 0, -0.25); const steam = drops(g, 4, 0xffffff, 0.07);
      step = t => { spoon.rotation.y = -t * 4; set(R, -1.15 + Math.sin(t * 4) * 0.25, Math.cos(t * 4) * 0.3 - 0.2); set(L, -0.7, 0.4); torso.rotation.x = 0.2; steam.forEach((s, i) => { const u = (t * 0.6 + i / 4) % 1; s.position.set(Math.sin(u * 6 + i) * 0.15, 0.3 + u * 0.8, 0); s.scale.setScalar(1 - u); }); };
    } else if (name === 'wind') { // 태엽 감기
      const g = group(torso, 0, 1.05, 0.75); const key = group(g); put(key, C(0.04, 0.04, 0.3), 0xf0c040, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) put(key, new T.TorusGeometry(0.13, 0.045, 6, 14), 0xf0c040, s * 0.14, 0, -0.18);
      step = t => { const k = (t * 1.6) % 1, a = k < 0.7 ? k / 0.7 * 3 : (1 - k) / 0.3 * 3; key.rotation.z = -a; set(R, -1.35, -0.35 + (a - 1.5) * 0.12); set(L, -1.35, 0.35 + (a - 1.5) * 0.12); torso.rotation.x = 0.14; };
    } else if (name === 'knock') { // 똑똑 두드리기
      const marks = drops(group(torso), 3, 0xffd84a, 0.08);
      step = t => { const u = (t * 2.2) % 1, hit = u < 0.25; set(R, hit ? -1.55 : -1.15, -0.2); set(L, -0.2); torso.rotation.x = hit ? 0.22 : 0.1; marks.forEach((m, i) => { m.visible = hit; m.position.set(0.2 + (i - 1) * 0.25, 1.5 + (i === 1 ? 0.25 : 0), 0.9); }); };
    } else if (name === 'pet') { // 쓰다듬기
      const g = group(torso, 0, 0.5, 0.85); put(g, S(0.3), 0xf2b0c0).scale.set(1.1, 0.8, 1); const hearts = drops(g, 3, 0xff5a7a, 0.08);
      step = t => { set(R, -0.95 + Math.sin(t * 3) * 0.2, -0.2 + Math.cos(t * 3) * 0.2); set(L, -0.2); torso.rotation.x = 0.45; hearts.forEach((h, i) => { const u = (t * 0.6 + i / 3) % 1; h.position.set(Math.sin(u * 7 + i) * 0.2, 0.35 + u * 0.8, 0); h.scale.setScalar(1 - u); }); };
    } else if (name === 'pick') { // 골라서 들어 보기
      const h = hand(R, 1); const gem = put(h, new T.OctahedronGeometry(0.17), 0x7fe0e8, 0, 0.05, 0.08);
      step = t => { const k = swing(t, 2.4); set(R, -0.7 - k * 2, -0.15); set(L, -0.3, 0.2); torso.rotation.x = 0.45 - k * 0.55; gem.rotation.y = t * 3; };
    } else if (name === 'drum') { // 북 치기
      const g = group(torso, 0, 0.6, 0.8); put(g, C(0.34, 0.3, 0.5), 0xc4432f); put(g, C(0.36, 0.36, 0.06), 0xfff6dc, 0, 0.28, 0);
      step = t => { const a = Math.max(0, Math.sin(t * 9)), b = Math.max(0, -Math.sin(t * 9)); set(L, -0.95 - a * 0.7, 0.3); set(R, -0.95 - b * 0.7, -0.3); torso.rotation.x = 0.15; torso.rotation.z = Math.sin(t * 4.5) * 0.08; };
    } else if (name === 'paint') { // 붓으로 그리기
      const g = group(torso, 0, 1.25, 0.95); put(g, B(0.8, 0.62, 0.05), 0xfffaee); for (const [x, y, c] of [[-0.2, 0.1, 0xd8413f], [0.1, -0.08, 0x3f8ac0], [0.22, 0.15, 0x5a9150]]) put(g, S(0.09), c, x, y, -0.03).scale.z = 0.2;
      const h = hand(R, 1); put(h, C(0.025, 0.025, 0.5), 0x8a5a34, 0, 0.1, 0.15, 1); put(h, S(0.06), 0xd8413f, 0, 0.23, 0.37);
      step = t => { set(R, -1.4 + Math.sin(t * 5) * 0.2, -0.2 + Math.sin(t * 2.3) * 0.35); set(L, -0.6, 0.35); torso.rotation.x = 0.06; };
    } else if (name === 'sweep') { // 빗자루질
      const g = group(torso, 0, 0.9, 0.55); put(g, C(0.035, 0.035, 1.4), 0x9a7048, 0, -0.15, 0.2, -0.5); put(g, C(0.1, 0.28, 0.4), 0xd9b450, 0, -0.8, 0.55, -0.5);
      step = t => { const w = Math.sin(t * 4); g.rotation.y = w * 0.7; set(L, -0.95, 0.45 + w * 0.2); set(R, -0.75, -0.3 + w * 0.2); torso.rotation.x = 0.28; torso.rotation.y = w * 0.3; };
    } else if (name === 'knit') { // 실 잣기, 뜨개질
      const g = group(torso, 0, 1.0, 0.65); for (const s of [-1, 1]) put(g, C(0.02, 0.02, 0.6), 0x8a5a34, s * 0.1, 0.05, 0, 0, 0, s * 0.9); put(g, B(0.4, 0.34, 0.05), 0xd8413f, 0, -0.18, 0); const yarn = put(g, S(0.16), 0xd8413f, 0.45, -0.4, 0);
      step = t => { const w = Math.sin(t * 9) * 0.1; set(L, -0.95 + w, 0.45); set(R, -0.95 - w, -0.45); torso.rotation.x = 0.2; yarn.rotation.z = t * 4; yarn.position.x = 0.45 + Math.sin(t * 2) * 0.08; };
    } else if (name === 'hammer') { // 망치질
      const h = hand(R, 1); put(h, C(0.035, 0.035, 0.45), 0x8a5a34, 0, 0, 0.18, Math.PI / 2); put(h, B(0.3, 0.16, 0.16), 0x8b929a, 0, 0, 0.42);
      const g = group(upright, 0, base + 0.65, 0.85); put(g, B(0.7, 0.16, 0.45), 0x6a6a72); // 받침은 몸을 따라 흔들리지 않는다
      const sp = drops(g, 4, 0xffc23a, 0.05);
      step = t => { const u = (t * 1.8) % 1, a = u < 0.65 ? u / 0.65 : 1 - (u - 0.65) / 0.35; set(R, -0.85 - a * 1.6, -0.2); set(L, -0.7, 0.35); torso.rotation.x = 0.3 - a * 0.2; sp.forEach((s, i) => { s.visible = u < 0.2; s.position.set(Math.cos(i * 1.7) * u * 2, 0.15 + u * 1.5, Math.sin(i * 1.7) * u); }); };
    } else if (name === 'scope') { // 망원경
      const g = group(torso, 0, 1.55, 0.55); g.rotation.x = -0.3; put(g, C(0.1, 0.1, 0.5), 0x3a4a60, 0, 0, 0.1, Math.PI / 2); put(g, C(0.14, 0.14, 0.4), 0x2a3a50, 0, 0, 0.5, Math.PI / 2); put(g, C(0.15, 0.15, 0.06), 0xf0c040, 0, 0, 0.72, Math.PI / 2);
      step = t => { set(L, -2.0, 0.5); set(R, -1.75, -0.45); torso.rotation.x = -0.08; torso.rotation.y = Math.sin(t * 0.9) * 0.6; };
    } else if (name === 'shake') { // 두 손으로 흔들어 보기
      const g = group(torso, 0, 1.15, 0.65); put(g, B(0.4, 0.34, 0.34), 0xc4783a); put(g, B(0.42, 0.07, 0.36), 0xf0c040);
      step = t => { const on = (t % 1.6) < 1, w = on ? Math.sin(t * 22) * 0.14 : 0; g.position.x = w; g.rotation.z = w; set(L, -1.2, 0.4 + w); set(R, -1.2, -0.4 + w); torso.rotation.z = on ? 0 : 0.18; torso.rotation.x = 0.08; };
    } else if (name === 'fan') { // 부채질
      const h = hand(R, 1); const f = group(h, 0, 0.1, 0.1); put(f, C(0.28, 0.28, 0.03), 0xf7e6c0, 0, 0.2, 0, Math.PI / 2); put(f, C(0.03, 0.03, 0.25), 0x8a5a34, 0, -0.1, 0);
      step = t => { set(R, -1.7, -0.25); set(L, -0.25, 0.15); f.rotation.y = Math.sin(t * 9) * 0.8; torso.rotation.x = -0.06; };
    } else if (name === 'music') { // 흥얼거리며 지휘
      const notes = drops(group(torso), 4, 0x9fdcff, 0.09);
      step = t => { set(L, -1.3 + Math.sin(t * 4) * 0.5, -0.4); set(R, -1.3 - Math.sin(t * 4) * 0.5, 0.4); torso.rotation.z = Math.sin(t * 2) * 0.18; torso.rotation.x = -0.05; notes.forEach((n, i) => { const u = (t * 0.5 + i / 4) % 1; n.position.set((i % 2 ? 1 : -1) * (0.45 + u * 0.4), 1.5 + u * 0.9, 0.2); n.scale.setScalar(1 - u * 0.7); }); };
    } else if (name === 'dance') { // 덩실덩실 춤
      step = t => { const w = Math.sin(t * 5); set(L, -2.0 + w * 0.6, -0.9); set(R, -2.0 - w * 0.6, 0.9); torso.rotation.z = w * 0.22; torso.rotation.y = Math.sin(t * 2.5) * 0.7; torso.position.y = base + Math.abs(w) * 0.12; };
    } else if (name === 'bow') { // 꾸벅 인사
      step = t => { const k = Math.max(0, Math.sin(t * 2.2)); set(L, -0.6 - k * 0.3, 0.45); set(R, -0.6 - k * 0.3, -0.45); torso.rotation.x = k * 0.75; };
    } else if (name === 'clap') { // 손뼉
      const sp = drops(group(torso), 4, 0xffd84a, 0.07);
      step = t => { const k = Math.abs(Math.sin(t * 6)); set(L, -1.5, 0.1 + (1 - k) * 0.65); set(R, -1.5, -0.1 - (1 - k) * 0.65); sp.forEach((s, i) => { s.visible = k < 0.3; s.position.set(Math.cos(i * 1.6) * 0.35, 1.35 + Math.sin(i * 1.6) * 0.3, 0.75); }); };
    } else if (name === 'stretch') { // 기지개
      step = t => { const k = swing(t, 1.6); set(L, -1 - k * 2, -0.2 - k * 0.3); set(R, -1 - k * 2, 0.2 + k * 0.3); torso.rotation.x = -0.28 * k; torso.rotation.z = Math.sin(t * 0.8) * 0.15 * k; };
    } else if (name === 'bubbles') { // 비눗방울
      const h = hand(R, 1); put(h, new T.TorusGeometry(0.11, 0.025, 6, 14), 0xf08a3c, 0, 0.14, 0.05); put(h, C(0.02, 0.02, 0.25), 0xf08a3c, 0, -0.06, 0.05); const bs = drops(group(torso), 6, 0xd8f4ff, 0.13);
      step = t => { set(R, -1.75, 0.35); set(L, -0.2); torso.rotation.x = -0.05; bs.forEach((b, i) => { const u = (t * 0.4 + i / 6) % 1; b.position.set(Math.sin(u * 6 + i * 2) * 0.5 * u, 1.55 + u * 1.3, 0.55 + u * 1.1); b.scale.setScalar(0.4 + u * 0.8); }); };
    } else if (name === 'kite') { // 연 날리기
      const g = group(torso), line = put(g, C(0.012, 0.012, 1), 0xf4f1e8), kite = group(g); put(kite, new T.OctahedronGeometry(0.34), 0xe8334a).scale.set(1, 1.3, 0.12); for (let i = 1; i < 4; i++) put(kite, S(0.06), 0xffd84a, 0, -0.4 - i * 0.2, 0);
      const a = new T.Vector3(0, 1.3, 0.55), d = new T.Vector3(), up = new T.Vector3(0, 1, 0);
      step = t => { kite.position.set(Math.sin(t * 1.3) * 0.6, 3 + Math.sin(t * 2.1) * 0.25, 1.2); kite.rotation.z = Math.sin(t * 1.3) * 0.35; d.copy(kite.position).sub(a); line.scale.y = d.length(); line.position.copy(a).addScaledVector(d, 0.5); line.quaternion.setFromUnitVectors(up, d.normalize()); set(L, -1.5, 0.45); set(R, -1.8 + Math.sin(t * 4) * 0.2, -0.45); torso.rotation.x = -0.12; };
    } else if (name === 'steer') { // 키, 큰 바퀴 돌리기
      const g = group(torso, 0, 0.95, 0.75), w = group(g); put(w, new T.TorusGeometry(0.42, 0.05, 8, 20), 0x8a5a34); for (let i = 0; i < 4; i++) { put(w, C(0.025, 0.025, 1.1), 0x8a5a34, 0, 0, 0, 0, 0, i * Math.PI / 4); } put(w, S(0.09), 0xf0c040);
      step = t => { const a = Math.sin(t * 1.8) * 1.1; w.rotation.z = a; set(L, -1.2 + Math.sin(a) * 0.45, 0.3); set(R, -1.2 - Math.sin(a) * 0.45, -0.3); torso.rotation.x = 0.1; torso.rotation.z = -a * 0.1; };
    } else if (name === 'knead') { // 반죽
      const g = group(torso, 0, 0.6, 0.8); put(g, B(0.9, 0.08, 0.55), 0xc49a68); const dough = put(g, S(0.24), 0xfff0d0, 0, 0.14, 0);
      step = t => { const w = Math.sin(t * 5); set(L, -0.95 - Math.max(0, w) * 0.35, 0.4); set(R, -0.95 - Math.max(0, -w) * 0.35, -0.4); torso.rotation.x = 0.3 + Math.abs(w) * 0.08; dough.scale.set(1.2 + Math.abs(w) * 0.35, 0.75 - Math.abs(w) * 0.25, 1); };
    } else if (name === 'pound') { // 떡메치기
      const g = group(upright, 0, base + 0.3, 1.0); put(g, C(0.42, 0.34, 0.5), 0x8a5a34); put(g, S(0.3), 0xfdfbf0, 0, 0.27, 0).scale.y = 0.45; const m = group(torso, 0, 1.3, 0.25); put(m, C(0.035, 0.035, 1.1), 0x9a7048, 0, 0, 0.45, Math.PI / 2); put(m, C(0.17, 0.17, 0.42), 0xc49a68, 0, 0, 1.0, 0, 0, Math.PI / 2);
      step = t => { const u = (t * 1.1) % 1, a = u < 0.65 ? u / 0.65 : 1 - (u - 0.65) / 0.35; m.rotation.x = 0.55 - a * 1.9; set(L, -0.8 - a * 1.6, 0.4); set(R, -0.8 - a * 1.6, -0.4); torso.rotation.x = 0.3 - a * 0.35; };
    } else if (name === 'chop') { // 도끼질
      const g = group(upright, 0, base + 0.3, 0.95); put(g, C(0.28, 0.32, 0.45), 0x8a5a34); put(g, C(0.14, 0.14, 0.34), 0xd9ab74, 0, 0.4, 0); const m = group(torso, 0, 1.25, 0.25); put(m, C(0.035, 0.035, 0.95), 0x9a7048, 0, 0, 0.45, Math.PI / 2); put(m, B(0.07, 0.34, 0.22), 0x8b929a, 0, -0.1, 0.88);
      step = t => { const u = (t * 1.2) % 1, a = u < 0.65 ? u / 0.65 : 1 - (u - 0.65) / 0.35; m.rotation.x = 0.5 - a * 2; set(L, -0.8 - a * 1.7, 0.4); set(R, -0.8 - a * 1.7, -0.4); torso.rotation.x = 0.3 - a * 0.38; };
    } else if (name === 'plant') { // 씨앗 심기
      const g = group(torso, 0, 0.12, 0.85); put(g, C(0.34, 0.26, 0.32), 0xb5653a); put(g, C(0.3, 0.3, 0.02), 0x5a3a22, 0, 0.17, 0); const sp = group(g, 0, 0.18, 0); put(sp, C(0.025, 0.025, 0.35), 0x4f9a4a, 0, 0.17, 0); for (const s of [-1, 1]) put(sp, S(0.1), 0x6fbf5a, s * 0.1, 0.36, 0).scale.set(1.3, 0.4, 0.8);
      step = t => { const k = (t * 0.35) % 1; sp.scale.setScalar(0.3 + k); set(R, -0.55 + Math.sin(t * 7) * 0.12, -0.25); set(L, -0.55 - Math.sin(t * 7) * 0.12, 0.25); torso.rotation.x = 0.55; };
    } else if (name === 'write') { // 편지 쓰기
      const g = group(torso, 0, 1.0, 0.65); g.rotation.x = -0.6; put(g, B(0.5, 0.03, 0.6), 0xfff6dc); const lines = [...Array(4)].map((_, i) => put(g, B(0.34, 0.012, 0.035), 0x3a4a60, 0, 0.022, -0.18 + i * 0.12));
      const h = hand(R, 1); put(h, C(0.015, 0.04, 0.45), 0xffffff, 0.02, 0.12, 0.05, 0.6, 0, -0.3);
      step = t => { const n = (t * 0.8) % 4; lines.forEach((l, i) => { l.visible = i < n; l.scale.x = Math.min(1, Math.max(0.05, n - i)); }); set(R, -1.1 + Math.sin(t * 14) * 0.05, -0.35 + Math.sin(t * 5) * 0.15); set(L, -1.0, 0.4); torso.rotation.x = 0.18; };
    } else if (name === 'lantern') { // 등불 띄우기
      const g = group(torso), l = group(g); put(l, C(0.24, 0.18, 0.4), 0xffb040); put(l, C(0.12, 0.12, 0.05), 0xc4432f, 0, -0.22, 0); put(l, S(0.08), 0xfff2a0, 0, -0.1, 0);
      step = t => { const u = (t * 0.3) % 1, k = Math.min(1, u * 3); l.position.set(Math.sin(u * 8) * 0.2 * u, 1.2 + k * 0.6 + Math.max(0, u - 0.33) * 2.2, 0.75); set(L, -1.0 - k * 1.2, 0.45); set(R, -1.0 - k * 1.2, -0.45); torso.rotation.x = 0.1 - k * 0.22; };
    } else if (name === 'blow') { // 후후 불어 식히기
      const h = hand(L, -1); put(h, C(0.2, 0.13, 0.16), 0xf4f1e8, 0, 0.06, 0); put(h, C(0.18, 0.18, 0.02), 0xe0a040, 0, 0.15, 0); const puff = drops(group(torso), 4, 0xffffff, 0.06);
      step = t => { const on = (t % 1.6) > 0.7; set(L, -1.7, 0.6); set(R, -1.2, -0.5); torso.rotation.x = on ? 0.16 : -0.05; puff.forEach((p, i) => { const u = (t * 2 + i / 4) % 1; p.visible = on; p.position.set((i - 1.5) * 0.08 * u, 1.55 - u * 0.2, 0.45 + u * 0.55); p.scale.setScalar(1 - u); }); };
    } else if (name === 'snow') { // 눈뭉치 굴리기
      const g = group(torso, 0, 0.3, 1.0), ball = put(g, S(0.34), 0xffffff); put(ball, S(0.05), 0xd8e8f0, 0.3, 0.12, 0); put(ball, S(0.05), 0xd8e8f0, -0.1, 0.3, 0.1);
      step = t => { const k = swing(t, 2); g.position.z = 0.8 + k * 0.45; ball.rotation.x = k * 6; ball.scale.setScalar(0.8 + ((t * 0.25) % 1) * 0.5); set(L, -0.7 - k * 0.25, 0.25); set(R, -0.7 - k * 0.25, -0.25); torso.rotation.x = 0.4 + k * 0.15; };
    } else if (name === 'hang') { // 빨래 널기
      const g = group(torso, 0, 2.05, 0.75); put(g, C(0.015, 0.015, 1.8), 0xc9a860, 0, 0, 0, 0, 0, Math.PI / 2); const cloth = put(g, B(0.55, 0.6, 0.03), 0xf4f1e8, 0, -0.3, 0); put(g, B(0.3, 0.45, 0.03), 0x5a86b8, -0.65, -0.22, 0); put(g, B(0.3, 0.4, 0.03), 0xe86a90, 0.65, -0.2, 0);
      step = t => { const k = Math.sin(t * 6) * 0.2; cloth.rotation.x = k; set(L, -2.5 + k * 0.4, 0.15); set(R, -2.5 - k * 0.4, -0.15); torso.rotation.x = -0.06; };
    } else if (name === 'carry') { // 상자 들어 옮기기
      const g = group(torso, 0, 0.9, 0.7); put(g, B(0.65, 0.5, 0.5), 0xb08050); for (const y of [-0.14, 0.14]) put(g, B(0.67, 0.06, 0.52), 0x8a5a34, 0, y, 0);
      step = t => { const w = Math.sin(t * 2); g.position.x = w * 0.22; g.position.y = 0.9 + Math.abs(Math.cos(t * 2)) * 0.12; set(L, -1.1, 0.12 - w * 0.15); set(R, -1.1, -0.12 - w * 0.15); torso.rotation.y = w * 0.45; torso.rotation.x = -0.1; };
    } else if (name === 'pour') { // 차 따르기
      const h = hand(R, 1), pot = group(h, 0, 0.04, 0.1); put(pot, S(0.17), 0x6a8a7a); put(pot, C(0.025, 0.045, 0.28), 0x6a8a7a, -0.2, 0.05, 0, 0, 0, 1.1);
      const g = group(torso, -0.05, 0.75, 0.75); put(g, C(0.13, 0.1, 0.16), 0xf4f1e8); const tea = drops(g, 5, 0xc9a040, 0.035);
      step = t => { const k = swing(t, 1.8); set(R, -1.3, -0.25); set(L, -0.85, 0.45); pot.rotation.z = k * 0.9; torso.rotation.x = 0.18; tea.forEach((d, i) => { const u = (t * 2 + i / 5) % 1; d.visible = k > 0.5; d.position.set(0.04, 0.6 - u * 0.5, 0); }); };
    } else if (name === 'lie') {
      const zs = [0, 1, 2].map(() => { const z = group(lie); put(z, B(0.3, 0.06, 0.05), 0xffffff, 0, 0.14, 0); put(z, B(0.36, 0.06, 0.05), 0xffffff, 0, 0, 0, 0, 0, 0.82); put(z, B(0.3, 0.06, 0.05), 0xffffff, 0, -0.14, 0); return z; });
      step = t => zs.forEach((z, i) => { const u = (t * 0.35 + i / 3) % 1; z.position.set(Math.sin(u * 5 + i) * 0.25, 1 + u * 1.5, -0.8); z.scale.setScalar(Math.sin(u * Math.PI) * (0.6 + u * 0.6)); });
    } else { // rest: 편히 기대어 몸을 천천히 흔든다
      step = t => { set(L, -0.55, 0.2); set(R, -0.55, -0.2); torso.rotation.z = Math.sin(t * 1.4) * 0.06; torso.rotation.x = -0.05; };
    }
    const q = new T.Quaternion();
    const update = t => { armsIdle.visible = true; step(t); for (const [g, arm] of held) g.quaternion.copy(q.copy(arm.quaternion).invert()); };
    const rise = torso.position.y;
    const stop = () => {
      if (name === 'dance') torso.position.y = rise;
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
