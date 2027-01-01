// 섬 주민: 섬마다 다른 옷, 마을 거닐기, 다시 찾아온 손님 반기기
const Villagers = (() => {
  // [섬 번호, 사람 수, 윗옷, 아래옷, 띠, 머리쓰개, 머리쓰개 색]. 모래톱섬(6)과 옛터섬(15)은 무인도.
  const OUT = [
    [0, 1, 0x27476e, 0x1f2f45, 0xf2c14e, 'cap', 0x1f2f45], [1, 2, 0x5d7a3f, 0x6b5238, 0xd9c08a, 'straw', 0xc8a860],
    [2, 4, 0xc4623f, 0xf4efe0, 0x3f6e9a, 'band', 0xf7f3ea], [3, 1, 0x8d8a84, 0x5c5a56, 0x8a5a34, 'hood', 0x77736c],
    [4, 2, 0xf29bb2, 0xfbe3e8, 0xffffff, 'flower', 0xf25f7a], [5, 3, 0xb5432f, 0x3b2a26, 0xf08a30, 'band', 0xd8412f],
    [7, 1, 0xdfe8ee, 0x4a7590, 0xffffff, 'sailor', 0xffffff], [8, 3, 0xc94f4f, 0x4b3a3a, 0xfdf8f0, 'fur', 0xfdf8f0],
    [9, 2, 0x8fbf9f, 0x3f5d52, 0x2f4a40, 'cone', 0x9bb56a], [10, 3, 0xe08a2c, 0x7a3b2a, 0xb83a28, 'beret', 0x9a2f24],
    [11, 2, 0xf2efe6, 0x2d2d33, 0xd8412f, 'pirate', 0x222228], [12, 3, 0xf1e2c0, 0xd9c49a, 0x2a7f8a, 'turban', 0x2a9aa8],
    [13, 1, 0x7b5aa6, 0x3f2f5c, 0xf2c14e, 'mush', 0xd8413f], [14, 3, 0x4fb3c4, 0x2d6a7a, 0xffffff, 'leaf', 0x5fae4a],
    [16, 2, 0xf28cab, 0xfff2e0, 0x8ad0b0, 'cap', 0xfff2e0], [17, 1, 0x3a3f7a, 0x20244a, 0xffe36a, 'cone', 0x4a4fa0],
    [18, 3, 0x6a4a36, 0x3a2a22, 0xd9a02e, 'beret', 0x3a2a22], [19, 3, 0xe8e0f0, 0x6a7aa8, 0x3a4a80, 'band', 0xffffff],
    [20, 3, 0x5a86b8, 0xd9c49a, 0xffffff, 'straw', 0xd9b450], [21, 2, 0xf08070, 0x3a90a0, 0xfff0e0, 'flower', 0xf25f7a],
    [22, 2, 0x6a3a4a, 0x3a2a30, 0xd9a02e, 'hood', 0x8a4a5a], [23, 2, 0xf4f0e4, 0x6a9a8a, 0xf48fb1, 'cone', 0xc9b46a],
    [24, 1, 0x3f6aa8, 0x2a3a5a, 0xf4fbff, 'fur', 0xf4fbff], [25, 3, 0x4f8a4a, 0x6a5238, 0xe8ff70, 'leaf', 0x6aae4a],
    [26, 1, 0x8a929a, 0x4a525c, 0xd9c49a, 'cone', 0xb8b4a0], [27, 3, 0xf4eee8, 0xd8a0a8, 0xe87890, 'straw', 0xf0dca8],
    [28, 1, 0x6a4a9a, 0x35285a, 0x9affe0, 'hood', 0x8a6ac0], [29, 4, 0x2f8a78, 0xd9c49a, 0xf2c14e, 'band', 0xd8603a],
    [30, 5, 0xc4432f, 0x3a2a2a, 0xf2c14e, 'beret', 0xa8301c], [31, 1, 0x5a9a8a, 0x8a7a50, 0xf4efe0, 'turban', 0x6a8a48],
  ];
  const of = i => OUT.find(o => o[0] === i);
  // 방문한 섬. 이 기록이 없는 예전 저장은 발견한 섬을 방문한 것으로 본다.
  const visited = (saved, found) => Array.isArray(saved) ? [...new Set(saved.filter(i => Number.isInteger(i) && i >= 0))] : [...found];

  const mats = new Map(), both = new Map();
  const dry = c => { if (!both.has(c)) { const m = World.lambert(c); m.side = THREE.DoubleSide; both.set(c, m); } return both.get(c); };

  // ---------- 주민의 하루 일 ----------
  // [이름, 하는 섬(없으면 어느 섬에서나)]. stroll 은 도구 없이 거닐기, umbrella 는 비 오는 날.
  const ACTS = {
    fish: [0, 7, 14], sweep: [2, 18, 22], water: [4, 23, 13], chop: [1, 8, 5], basket: [11, 21, 20], tea: [10, 9, 19, 3],
    flute: [9, 17, 12], dance: [16, 4, 11], pot: [2, 16, 19], read: [22], stars: [17, 7, 0, 3], paint: [4, 10, 23],
    kite: [7, 20, 0], laundry: [2, 14, 19], well: [12, 2, 5], farm: [1, 20, 2], grill: [0, 21, 11], snowman: [8],
    drum: [5, 16, 10], sand: [11, 21, 16], hammer: [7, 18, 11], net: [4, 13, 1], feed: [7, 23], hammock: [11, 9, 14],
    icefish: [24], carve: [24], sled: [24], firefly: [25], mulberry: [25], leaffan: [25], lamp: [26], tealeaf: [26], bell: [26],
    rake: [27], sack: [27], saltpile: [27], pick: [28], polish: [28], xylo: [28], mend: [29], row: [29], crab: [29],
    lantern: [30], hanglamp: [30], mooncake: [30], mushroom: [25], glassblow: [25], boil: [27], dye: [27], smoker: [29], carveoar: [29], shells: [29], bamboo: [30], oven: [30], lute: [30], puppet: [30], kelp: [31], scrub: [31], conch: [31],
    stroll: null, nap: null, gym: null,
  };
  // 그 섬에서 지금 할 수 있는 일. 비 오는 날은 모두 우산을 쓰고, 체조는 아침에만 한다.
  const acts = (i, { rain, morning } = {}) => rain ? ['umbrella']
    : Object.keys(ACTS).filter(k => (!ACTS[k] || ACTS[k].includes(i)) && (k !== 'gym' || morning));
  // 같은 섬의 다른 주민이 하는 일과 방금 한 일은 되도록 피한다
  const choose = (i, used, prev, flags, rnd = Math.random) => {
    const all = acts(i, flags), fresh = all.filter(k => k !== prev && !used.includes(k));
    // 섬만의 일은 어디서나 하는 일(거닐기·낮잠·체조)보다 세 배 자주 고른다
    const from = (fresh.length ? fresh : all).flatMap(k => ACTS[k] ? [k, k, k] : [k]);
    return from[Math.min(from.length - 1, Math.floor(rnd() * from.length))];
  };

  // 일마다 필요한 물건과 몸짓. hand 는 손에 든 것(어깨를 축으로 움직인다), set 은 땅에 놓인 것.
  const gear = (id) => {
    const T = THREE, { add } = World, hand = new T.Group(), set = new T.Group(), live = [];
    const L = c => { if (!mats.has(c)) mats.set(c, World.lambert(c)); return mats.get(c); };
    hand.position.y = 1.48;
    // 좌표는 주민의 발밑 기준. 손에 든 것은 어깨 높이만큼 내려 담는다.
    const put = (p, geo, c, x, y, z, rx = 0, rz = 0) => add(p, geo, L(c), x, p === hand ? y - 1.48 : y, z, m => { m.rotation.set(rx, 0, rz); });
    const box = (p, c, w, h, d, x, y, z, rx, rz) => put(p, new T.BoxGeometry(w, h, d), c, x, y, z, rx, rz);
    const cyl = (p, c, r0, r1, h, x, y, z, rx, rz) => put(p, new T.CylinderGeometry(r0, r1, h, 9), c, x, y, z, rx, rz);
    const ball = (p, c, r, x, y, z) => put(p, new T.SphereGeometry(r, 8, 6), c, x, y, z);
    const cone = (p, c, r, h, x, y, z, rx, rz) => put(p, new T.ConeGeometry(r, h, 8), c, x, y, z, rx, rz);
    const stick = (p, c, len, x, y, z, rx, rz, th = 0.035) => cyl(p, c, th, th, len, x, y, z, rx, rz);
    const wood = 0x8a5a34, pale = 0xc9b46a, cloth = 0xfdf8f0, iron = 0x777f88, sand = 0xf0dba2;
    const bob = (m, dy, speed, phase = 0) => { live.push({ m, y: m.position.y, dy, speed, phase }); return m; };
    const stool = () => box(set, 0x9a6a40, 0.9, 0.3, 0.5, 0, 0.15, -0.05);
    const A = (a, b) => (u) => { u.arms[0].rotation.x = a; u.arms[1].rotation.x = b === undefined ? a : b; };
    const sit = u => { u.legs.forEach(l => { l.rotation.x = -1.45; }); u.body.position.y = -0.3; };
    const step = u => { u.legs[0].rotation.x = 0.45; u.legs[1].rotation.x = -0.45; };
    let pose = () => {};
    const G = {
      fish() { stick(hand, wood, 2.2, 0.25, 1.55, 1.2, 1.15); stick(hand, 0xffffff, 1.5, 0.25, 1.3, 2.22, 0, 0, 0.008); cyl(set, 0x3f8fb0, 1.1, 1.1, 0.05, 0, 0.03, 2.2); bob(ball(set, 0xd8412f, 0.08, 0.25, 0.1, 2.22), 0.05, 3); cyl(set, 0x9a6a40, 0.3, 0.25, 0.35, 0.9, 0.18, 0.2);
        pose = (u, t) => { const k = Math.sin(t * 1.3) * 0.06; A(-1 + k)(u); hand.rotation.x = k; }; },
      sweep() { stick(hand, wood, 1.7, 0.1, 0.85, 0.55, 0.65); cone(hand, 0xd9b450, 0.28, 0.4, 0.1, 0.2, 1.05, 0.65);
        for (let i = 0; i < 6; i++) ball(set, [0xe08a2c, 0xb83a28, 0xd9b450][i % 3], 0.07, 0.4 + i * 0.12, 0.06, 1.2 + (i % 3) * 0.15);
        pose = (u, t) => { const k = Math.sin(t * 4); A(-0.8 + k * 0.2, -0.9 + k * 0.2)(u); u.body.rotation.x = 0.12; u.body.rotation.y = hand.rotation.y = k * 0.3; }; },
      water() { cyl(hand, 0x5a86b8, 0.17, 0.2, 0.28, 0.4, 1.05, 0.65); stick(hand, 0x5a86b8, 0.4, 0.4, 1.05, 0.95, 1.2, 0, 0.03);
        for (let i = 0; i < 5; i++) bob(ball(hand, 0x8fd0f0, 0.035, 0.4, 0.9 - i * 0.13, 1.18 + i * 0.03), 0.06, 9, i);
        for (let i = 0; i < 5; i++) { const x = -0.4 + i * 0.25, z = 1.2 + (i % 2) * 0.25; stick(set, 0x5fae4a, 0.35, x, 0.18, z, 0, 0, 0.02); ball(set, [0xf25f7a, 0xfff2a8, 0xf48fb1][i % 3], 0.1, x, 0.4, z); }
        pose = (u, t) => { A(0, -1.2)(u); u.body.rotation.y = hand.rotation.y = Math.sin(t * 1.1) * 0.25; }; },
      chop() { stick(hand, wood, 1.1, 0, 2.35, 0.55, -0.35, 0, 0.05); box(hand, iron, 0.1, 0.3, 0.42, 0, 2.95, 0.55); cyl(set, 0x9a6a40, 0.3, 0.34, 0.5, 0, 0.25, 1.1); for (const x of [-0.8, 0.8]) cyl(set, 0xb5854f, 0.16, 0.16, 0.6, x, 0.16, 0.8, 0, 1.57);
        pose = (u, t) => { const p = (t % 1.8) / 1.8, k = p < 0.7 ? 0 : Math.sin((p - 0.7) / 0.3 * Math.PI); A(-2.3 + k * 1.4)(u); hand.rotation.x = k * 1.4; u.body.rotation.x = k * 0.15; }; },
      basket() { cyl(hand, 0xb5854f, 0.42, 0.3, 0.36, 0, 1.15, 0.66); for (let i = 0; i < 6; i++) ball(hand, [0xf08a30, 0xd8412f, 0xf2c14e][i % 3], 0.12, Math.cos(i) * 0.22, 1.38, 0.66 + Math.sin(i) * 0.18);
        pose = (u, t) => { A(-1.25)(u); step(u); u.body.position.y = Math.abs(Math.sin(t * 2)) * 0.04; }; },
      tea() { cyl(hand, 0xf4f0e4, 0.1, 0.08, 0.14, 0.4, 1.5, 0.72); box(set, wood, 0.9, 0.1, 0.7, 0.9, 0.45, 0.6); for (const x of [0.55, 1.25]) box(set, 0x6b4a2a, 0.08, 0.4, 0.08, x, 0.2, 0.6); cyl(set, 0x4a7590, 0.16, 0.2, 0.25, 0.9, 0.63, 0.6); stool();
        pose = (u, t) => { sit(u); const k = Math.max(0, Math.sin(t * 1.2)) * 0.35; A(0, -1.6 - k)(u); hand.rotation.x = -k * 0.4; }; },
      flute() { stick(hand, pale, 0.9, 0, 1.66, 0.45, 0, 1.57, 0.045); cyl(set, 0x8a8378, 0.45, 0.55, 0.35, 0, 0.17, -0.05);
        for (const [x, y] of [[0.8, 2.1], [1.05, 2.45]]) { bob(ball(set, 0x2f5f9a, 0.09, x, y, 0.2), 0.15, 2, x * 3); bob(stick(set, 0x2f5f9a, 0.35, x + 0.08, y + 0.17, 0.2, 0, 0, 0.018), 0.15, 2, x * 3); }
        pose = (u, t) => { sit(u); A(-1.9)(u); u.arms[0].rotation.z = 0.5; u.arms[1].rotation.z = -0.5; u.body.rotation.z = hand.rotation.z = Math.sin(t * 1.6) * 0.06; }; },
      dance() { for (let i = 0; i < 8; i++) bob(ball(set, [0xf25f7a, 0xf2c14e, 0x5a86b8][i % 3], 0.05, Math.cos(i) * 1.1, 1 + ((i * 7) % 5) * 0.3, Math.sin(i) * 0.5), 0.2, 2.5, i);
        pose = (u, t) => { const k = Math.sin(t * 5); u.arms[0].rotation.z = -2.3 + k * 0.35; u.arms[1].rotation.z = 2.3 + k * 0.35; u.legs[k > 0 ? 0 : 1].rotation.x = -0.6; u.body.rotation.z = k * 0.14; u.body.position.y = Math.abs(k) * 0.18; }; },
      pot() { stick(hand, wood, 0.9, 0.35, 0.85, 0.85, 0.45); cyl(set, 0x333338, 0.42, 0.3, 0.45, 0.35, 0.5, 1.05); cyl(set, 0xe0a060, 0.38, 0.38, 0.04, 0.35, 0.73, 1.05);
        for (let i = 0; i < 3; i++) cone(set, 0xf08a30, 0.12, 0.35, 0.15 + i * 0.2, 0.17, 1.05); for (let i = 0; i < 3; i++) bob(ball(set, 0xeeeeee, 0.08 + i * 0.02, 0.35 + i * 0.08, 1 + i * 0.22, 1.05), 0.14, 2, i);
        pose = (u, t) => { A(0, -1.1 + Math.sin(t * 3) * 0.12)(u); hand.rotation.y = Math.sin(t * 3 + 1.6) * 0.12; }; },
      read() { box(hand, 0x8a4a5a, 0.62, 0.42, 0.06, 0, 1.3, 0.68, -0.5); box(hand, cloth, 0.54, 0.36, 0.04, 0, 1.32, 0.64, -0.5); stool();
        pose = (u, t) => { sit(u); A(-1.15)(u); u.body.rotation.x = Math.sin(t * 0.8) * 0.03; }; },
      stars() { stick(hand, 0x444450, 0.9, 0.1, 1.75, 0.75, 1.15, 0, 0.08); stick(hand, 0xd9a02e, 0.12, 0.1, 1.93, 1.16, 1.15, 0, 0.11); for (let i = 0; i < 6; i++) bob(ball(set, 0xf2c14e, 0.06, -1 + i * 0.4, 2.6 + (i % 3) * 0.25, -0.3), 0.04, 3, i * 2);
        pose = (u, t) => { A(-1.5)(u); u.body.rotation.y = hand.rotation.y = Math.sin(t * 0.5) * 0.3; }; },
      paint() { stick(hand, wood, 0.45, 0.4, 1.35, 0.75, 1.2, 0, 0.025); for (const x of [-0.25, 0.75]) stick(set, wood, 1.6, x, 0.75, 1.15, 0, 0, 0.04); box(set, cloth, 1, 0.75, 0.06, 0.25, 1.15, 1.2);
        ball(set, 0x6fb6e8, 0.18, 0.1, 1.3, 1.16); ball(set, 0x5fae4a, 0.2, 0.4, 1.05, 1.16); ball(set, 0xf2c14e, 0.09, 0.55, 1.38, 1.16);
        pose = (u, t) => { const k = Math.sin(t * 3) * 0.14; A(0, -1.4 + k)(u); hand.rotation.x = k; }; },
      kite() { stick(hand, cloth, 1.7, 0, 2.55, 1.05, 0.75, 0, 0.01); bob(box(set, 0xd8412f, 0.6, 0.6, 0.04, 0, 3.05, 1.6, 0, 0.78), 0.14, 2); bob(box(set, 0xf2c14e, 0.3, 0.3, 0.05, 0, 3.05, 1.6, 0, 0.78), 0.14, 2);
        for (let i = 1; i < 4; i++) bob(ball(set, 0x5a86b8, 0.07, i * 0.12, 2.75 - i * 0.22, 1.6), 0.14, 2, i * 0.6);
        pose = (u, t) => { A(-2.1 + Math.sin(t * 2) * 0.08)(u); }; },
      laundry() { for (const x of [-1.3, 1.3]) stick(set, wood, 2.2, x, 1.1, 0.9, 0, 0, 0.05); stick(set, 0xffffff, 2.6, 0, 2.1, 0.9, 0, 1.57, 0.012);
        for (const [x, c] of [[-0.8, cloth], [0, 0x5a86b8], [0.8, 0xf29bb2]]) box(set, c, 0.5, 0.55, 0.04, x, 1.8, 0.9);
        pose = (u, t) => { const k = Math.sin(t * 2); A(-2 + k * 0.2)(u); u.body.position.y = Math.max(0, k) * 0.07; }; },
      well() { put(set, new T.CylinderGeometry(0.55, 0.6, 0.6, 10, 1, true), 0x8a8378, 0, 0.3, 1.25).material = dry(0x8a8378); cyl(set, 0x3f8fb0, 0.5, 0.5, 0.04, 0, 0.5, 1.25); stick(hand, pale, 0.6, 0, 1.0, 0.8, 0, 0, 0.012); cyl(hand, wood, 0.2, 0.16, 0.24, 0, 0.75, 0.85);
        pose = (u, t) => { const k = Math.sin(t * 2.2); A(-1.3 - k * 0.25)(u); hand.position.y = 1.48 + k * 0.14; u.body.rotation.x = 0.18; }; },
      farm() { stick(hand, wood, 1.6, 0, 0.9, 0.7, 0.8, 0, 0.045); box(hand, iron, 0.4, 0.09, 0.2, 0, 0.3, 1.3);
        for (let i = 0; i < 3; i++) { box(set, wood, 1.5, 0.08, 0.2, 0, 0.05, 1 + i * 0.35); for (let j = 0; j < 4; j++) cone(set, 0x5fae4a, 0.07, 0.2, -0.55 + j * 0.37, 0.18, 1 + i * 0.35); }
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 3)); A(-1.2 - k * 0.5)(u); hand.rotation.x = -k * 0.5; u.body.rotation.x = 0.22 - k * 0.1; }; },
      grill() { stick(hand, pale, 0.9, 0.4, 1.15, 1.0, 1.5, 0, 0.02); const fish = ball(hand, 0x9fb8c8, 0.13, 0.4, 1.18, 1.45); fish.scale.set(1, 0.6, 1.8);
        for (let i = 0; i < 4; i++) bob(cone(set, i % 2 ? 0xf08a30 : 0xd8412f, 0.14, 0.42, 0.2 + i * 0.13, 0.2, 1.45), 0.05, 9, i * 2); for (let i = 0; i < 5; i++) ball(set, 0x8a8378, 0.12, 0.4 + Math.cos(i * 1.26) * 0.45, 0.08, 1.45 + Math.sin(i * 1.26) * 0.35); stool();
        pose = (u, t) => { sit(u); const k = Math.sin(t * 1.5) * 0.08; A(0, -1.25 + k)(u); hand.rotation.x = k; }; },
      gym() { pose = (u, t) => { const k = (Math.sin(t * 2.4) + 1) / 2; u.arms[0].rotation.z = -0.3 - k * 2.3; u.arms[1].rotation.z = 0.3 + k * 2.3; u.legs[0].rotation.z = -0.28 * k; u.legs[1].rotation.z = 0.28 * k; }; },
      snowman() { ball(set, 0xffffff, 0.45, 0, 0.45, 1.3); ball(set, 0xffffff, 0.3, 0, 1.05, 1.3); for (const x of [-0.1, 0.1]) ball(set, 0x222222, 0.04, x, 1.12, 1.02); cone(set, 0xf08a30, 0.06, 0.25, 0, 1.02, 0.95, -1.57); ball(set, 0xffffff, 0.2, 0.85, 0.2, 0.7);
        pose = (u, t) => { const k = Math.sin(t * 3) * 0.2; A(-1.4 + k, -1.4 - k)(u); u.body.rotation.x = 0.15; }; },
      drum() { stick(hand, wood, 0.5, -0.45, 1.45, 0.82, 1.0, 0, 0.03); stick(hand, wood, 0.5, 0.45, 1.0, 0.75, 1.7, 0, 0.03); cyl(set, 0xb83a28, 0.45, 0.45, 0.7, 0, 0.6, 1.05); cyl(set, 0xf4efe0, 0.46, 0.46, 0.06, 0, 0.97, 1.05); for (const x of [-0.3, 0.3]) stick(set, 0x6b4a2a, 0.35, x, 0.14, 1.05, 0, 0, 0.04);
        pose = (u, t) => { const k = Math.sin(t * 8) * 0.3; A(-1.2 + k, -1.2 - k)(u); u.body.position.y = Math.abs(k) * 0.1; }; },
      sand() { cyl(set, 0xe6d8b4, 1.3, 1.35, 0.06, 0, 0.02, 0.8); cyl(set, sand, 0.3, 0.35, 0.4, 0, 0.25, 1.35); for (const x of [-0.4, 0.4]) { cyl(set, sand, 0.15, 0.18, 0.5, x, 0.3, 1.35); cone(set, 0xe8cf90, 0.2, 0.25, x, 0.68, 1.35); } stick(set, wood, 0.45, 0, 0.65, 1.35, 0, 0, 0.015); box(set, 0xd8412f, 0.22, 0.13, 0.02, 0.12, 0.8, 1.35);
        pose = (u, t) => { sit(u); const k = Math.sin(t * 3) * 0.3; A(-0.9 + k, -0.9 - k)(u); u.body.rotation.x = 0.2; }; },
      hammer() { stick(hand, wood, 0.6, 0.45, 1.95, 0.75, 0.3); box(hand, iron, 0.18, 0.18, 0.36, 0.45, 2.25, 0.85); box(set, 0xb5854f, 1.2, 0.5, 0.6, 0, 0.45, 1.1); for (const x of [-0.45, 0.45]) box(set, wood, 0.1, 0.3, 0.5, x, 0.12, 1.1); box(set, 0x9a6a40, 0.9, 0.12, 0.4, 0.05, 0.77, 1.1);
        pose = (u, t) => { const k = Math.abs(Math.sin(t * 3.5)); A(-1, -1.9 + k * 0.9)(u); hand.rotation.x = k * 0.9; }; },
      net() { stick(hand, wood, 1.1, 0.4, 2.2, 0.95, 0.75, 0, 0.025); put(hand, new T.TorusGeometry(0.28, 0.025, 6, 14), 0xf4f0e4, 0.4, 2.65, 1.4);
        for (const [x, y, c] of [[-0.7, 2.3, 0xf2c14e], [-0.3, 2.95, 0xf48fb1]]) for (const [dx, cc, r, z] of [[-0.11, c, 0.13, 1.2], [0.11, c, 0.13, 1.2], [0, 0x333333, 0.04, 1.3]]) bob(ball(set, cc, r, x + dx, y, z), 0.25, 3, x * 5);
        pose = (u, t) => { const k = Math.sin(t * 2.5) * 0.5; A(0, -2.2 + k)(u); hand.rotation.x = k; step(u); }; },
      feed() { cyl(hand, 0xb5854f, 0.18, 0.13, 0.18, -0.45, 0.95, 0.4); for (let i = 0; i < 8; i++) ball(set, 0xf2c14e, 0.035, 0.3 + Math.cos(i * 2) * 0.3, 0.05 + (i < 3 ? 0.5 - i * 0.15 : 0), 1.05 + Math.sin(i * 3) * 0.2);
        for (const [x, z] of [[0.1, 1.4], [0.75, 1.15], [-0.4, 1.25]]) { bob(ball(set, 0xf4f4f4, 0.17, x, 0.22, z), 0.05, 6, x * 4); bob(ball(set, 0xf4f4f4, 0.11, x, 0.42, z - 0.1), 0.09, 6, x * 4); bob(cone(set, 0xf08a30, 0.04, 0.12, x, 0.41, z - 0.23, -1.57), 0.09, 6, x * 4); }
        pose = (u, t) => { A(0, -1 - Math.max(0, Math.sin(t * 2.5)) * 0.6)(u); }; },
      hammock() { for (const x of [-1.55, 1.55]) stick(set, wood, 1.9, x, 0.95, 0.5, 0, 0, 0.08); const bed = box(set, 0xd9c08a, 2.3, 0.08, 0.75, 0, 0.72, 0.5); for (const k of [-1, 1]) stick(set, 0xffffff, 0.85, k * 1.35, 1.05, 0.5, 0, k * 0.75, 0.015);
        pose = (u, t) => { const k = Math.sin(t * 1.4) * 0.14; u.body.rotation.z = 1.45; u.body.position.set(1.05 + k, 1.05, 0.5); bed.position.x = k; }; },
      nap() { box(set, 0xd9b450, 1.2, 0.06, 2.4, 0, 0.03, 0);
        [0, 1, 2].forEach(i => { const x = 0.45 + i * 0.28, y = 1.1 + i * 0.35, w = 0.16 + i * 0.05; for (const m of [box(set, 0x2f5f9a, w, 0.035, 0.03, x, y + w, -0.7), box(set, 0x2f5f9a, w, 0.035, 0.03, x, y, -0.7), stick(set, 0x2f5f9a, w * 1.4, x, y + w / 2, -0.7, 0, -0.8, 0.018)]) bob(m, 0.1, 1.5, -i); });
        pose = (u, t) => { u.body.rotation.x = -1.52; u.body.position.set(0, 0.45 + Math.sin(t * 1.6) * 0.02, 1.1); u.arms[0].rotation.z = -0.3; u.arms[1].rotation.z = 0.3; }; },
      umbrella() { stick(hand, 0x6b4a2a, 1.4, 0.35, 1.95, 0.55, 0, 0, 0.03); cone(hand, 0x5a86b8, 0.95, 0.38, 0.2, 2.75, 0.45); },
      // ---------- 먼바다 섬의 일 ----------
      icefish() { stick(hand, wood, 1.6, 0.2, 1.4, 1.0, 1.25); cyl(set, 0x2a6a9a, 0.55, 0.55, 0.05, 0, 0.03, 2); put(set, new T.TorusGeometry(0.58, 0.07, 6, 18), 0xdcf6ff, 0, 0.06, 2, 1.57);
        const line = stick(set, 0xffffff, 1.3, 0, 0.65, 1.75, 0, 0, 0.012), fish = ball(set, 0x7a98a8, 0.16, 0, 0, 2); fish.scale.set(0.6, 1.6, 0.7); stool();
        pose = (u, t) => { sit(u); const b = Math.max(0, Math.sin(t * 1.6)) ** 2; A(-1 - b * 0.8)(u); hand.rotation.x = -b * 0.35; line.position.y = 0.65 + b * 0.45; fish.position.y = b * 1.2 - 0.2; }; },
      carve() { stick(hand, wood, 0.6, 0.25, 1.75, 0.6, 0.6); box(hand, iron, 0.22, 0.22, 0.34, 0.25, 1.95, 0.85); box(set, 0xbfe6ff, 0.9, 0.5, 0.9, 0, 0.25, 1.25); ball(set, 0xdcf6ff, 0.34, 0, 0.82, 1.25); ball(set, 0xdcf6ff, 0.24, 0, 1.28, 1.25); for (const x of [-0.16, 0.16]) cone(set, 0xbfe6ff, 0.09, 0.22, x, 1.52, 1.25);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 5)); A(-1.2, -2 + k * 0.8)(u); hand.rotation.x = k * 0.8; }; },
      sled() { const g = new T.Group(); set.add(g); box(g, wood, 0.8, 0.12, 1.4, 0, 0.4, 1.2); for (const x of [-0.35, 0.35]) box(g, 0x6a4a30, 0.08, 0.08, 1.7, x, 0.12, 1.2); box(g, 0xc4432f, 0.55, 0.45, 0.5, 0, 0.7, 1.4); box(g, 0x3f6aa8, 0.45, 0.3, 0.4, 0, 0.62, 0.9);
        pose = (u, t) => { const k = Math.sin(t * 5); A(-1.35)(u); u.body.rotation.x = 0.25; u.legs[0].rotation.x = k * 0.5; u.legs[1].rotation.x = -k * 0.5; u.body.position.z = Math.sin(t * 0.9) * 0.3; g.position.z = u.body.position.z; }; },
      firefly() { put(hand, new T.CylinderGeometry(0.24, 0.24, 0.42, 10, 1, true), 0xbfe8f0, 0, 1.9, 0.72).material = dry(0xbfe8f0); cyl(hand, wood, 0.26, 0.26, 0.08, 0, 2.14, 0.72);
        for (let i = 0; i < 6; i++) bob(ball(hand, 0xfff880, 0.05, Math.cos(i * 2.1) * 0.13, 1.78 + (i % 3) * 0.12, 0.9 + Math.sin(i) * 0.05), 0.09, 5, i * 1.7);
        for (let i = 0; i < 9; i++) bob(ball(set, 0xe8ff70, 0.05, Math.cos(i * 2.4) * 1.3, 1 + ((i * 5) % 7) * 0.25, Math.sin(i * 2.4) * 0.8), 0.18, 2, i);
        pose = (u, t) => { A(-1.9)(u); u.body.rotation.z = hand.rotation.z = Math.sin(t * 3) * 0.12; }; },
      mulberry() { cyl(set, 0x6a4a34, 0.2, 0.28, 2.4, 0.5, 1.2, 1.5); for (const [x, y, s] of [[0.2, 2.7, 0.75], [0.95, 2.45, 0.55]]) ball(set, 0x3a7a48, s, x, y, 1.5); for (let i = 0; i < 9; i++) ball(set, 0x6a1a5a, 0.09, -0.1 + ((i * 3) % 8) * 0.14, 2.05 + ((i * 5) % 4) * 0.16, 0.95);
        cyl(set, 0xb5854f, 0.38, 0.28, 0.32, -0.75, 0.16, 0.7); for (let i = 0; i < 5; i++) ball(set, 0x6a1a5a, 0.1, -0.75 + Math.cos(i) * 0.18, 0.36, 0.7 + Math.sin(i) * 0.18);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 2.2)); A(-1, -0.6 - k * 2)(u); }; },
      leaffan() { stick(hand, 0x5a8a3a, 0.55, 0.42, 1.25, 0.62, 0.35); const leaf = ball(hand, 0x6aae4a, 0.4, 0.42, 1.68, 0.8); leaf.scale.set(0.85, 1.1, 0.12); stool();
        pose = (u, t) => { sit(u); const k = Math.sin(t * 5); A(-0.5, -1.5)(u); hand.rotation.z = k * 0.2; u.arms[1].rotation.z = k * 0.2; }; },
      lamp() { cyl(set, 0x8a8c86, 0.3, 0.42, 1.2, 0, 0.6, 1.25); box(set, 0x8a8c86, 0.9, 0.18, 0.9, 0, 1.28, 1.25); box(set, 0xffc860, 0.5, 0.5, 0.5, 0, 1.62, 1.25); cone(set, 0x5a5c58, 0.8, 0.55, 0, 2.15, 1.25); box(hand, 0xf4f0e4, 0.34, 0.3, 0.1, 0.25, 1.3, 0.74);
        pose = (u, t) => { const k = Math.sin(t * 4); A(-0.5, -1.35 + k * 0.2)(u); u.arms[1].rotation.z = k * 0.3; hand.position.y = 1.48 + k * 0.16; hand.position.x = Math.cos(t * 4) * 0.08; }; },
      tealeaf() { for (const [x, z] of [[-0.6, 1.2], [0.25, 1.5], [1, 1.05]]) for (let i = 0; i < 4; i++) ball(set, i % 2 ? 0x4f8a3a : 0x5a9a44, 0.3, x + Math.cos(i * 1.6) * 0.2, 0.32 + (i % 3) * 0.14, z + Math.sin(i * 1.6) * 0.2);
        cyl(hand, 0xb5854f, 0.24, 0.18, 0.3, -0.45, 1.0, 0.55); for (let i = 0; i < 4; i++) ball(hand, 0x9ad060, 0.08, -0.45 + Math.cos(i * 1.6) * 0.11, 1.18, 0.55 + Math.sin(i * 1.6) * 0.11);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 3)); A(-0.6, -0.9 - k * 0.6)(u); u.body.rotation.x = 0.2 + k * 0.18; }; },
      bell() { for (const x of [-0.9, 0.9]) stick(set, 0x8a3a2a, 2.9, x, 1.45, 1.6, 0, 0, 0.11); box(set, 0x8a3a2a, 2.2, 0.22, 0.25, 0, 2.95, 1.6);
        const b = new T.Group(); b.position.set(0, 2.85, 1.6); set.add(b); cyl(b, 0x6a8a70, 0.36, 0.5, 0.85, 0, -0.75, 0); ball(b, 0x6a8a70, 0.36, 0, -0.33, 0); stick(hand, wood, 0.9, 0, 1.6, 0.85, 1.57, 0, 0.08);
        pose = (u, t) => { const k = Math.sin(t * 2.4); A(-1.5)(u); hand.position.z = Math.max(0, k) * 0.22; u.body.rotation.x = Math.max(0, k) * 0.18; b.rotation.x = Math.max(0, -k) * Math.sin(t * 13) * 0.08; }; },
      rake() { stick(hand, wood, 1.9, 0, 0.85, 0.85, 0.95); box(hand, wood, 0.9, 0.18, 0.12, 0, 0.16, 1.62); cyl(set, 0x7fb8e0, 1.1, 1.1, 0.05, 0, 0.03, 1.9); put(set, new T.TorusGeometry(1.1, 0.1, 6, 24), 0xf6f0ea, 0, 0.06, 1.9, 1.57); const pile = cone(set, 0xffffff, 0.3, 0.3, 0.75, 0.18, 1.6);
        pose = (u, t) => { const k = Math.sin(t * 2.4); A(-1)(u); u.body.rotation.x = 0.15 + k * 0.08; hand.position.z = k * 0.25; pile.scale.setScalar(1 + k * 0.15); }; },
      sack() { const s = ball(hand, 0xe8dcc0, 0.45, 0, 2.55, 0.05); s.scale.set(1.3, 0.8, 1); cyl(hand, 0xc4432f, 0.08, 0.1, 0.15, -0.62, 2.55, 0.05, 0, 1.57); for (const x of [-1.3, 1.3]) cone(set, 0xffffff, 0.45, 0.7, x, 0.35, -0.3);
        pose = (u, t) => { const k = Math.sin(t * 5); u.legs[0].rotation.x = k * 0.5; u.legs[1].rotation.x = -k * 0.5; A(-2.7)(u); u.body.rotation.x = 0.1; u.body.position.y = Math.abs(k) * 0.07; hand.position.y = 1.48 + Math.abs(k) * 0.07; }; },
      saltpile() { const pile = cone(set, 0xffffff, 0.75, 1.1, 0, 0.55, 1.4); cone(set, 0xffffff, 0.4, 0.55, 1.2, 0.27, 0.9); stick(hand, wood, 0.9, 0, 1.35, 0.8, 1.1); box(hand, wood, 0.6, 0.1, 0.5, 0, 1.15, 1.25);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 3.5)); A(-1.5 + k * 0.5)(u); hand.position.y = 1.48 + k * 0.3; u.body.rotation.x = 0.25 - k * 0.18; pile.scale.y = k < 0.15 ? 0.94 : 1; }; },
      pick() { stick(hand, wood, 1.1, 0, 2.35, 0.55, -0.35, 0, 0.05); box(hand, iron, 0.1, 0.12, 0.75, 0, 2.9, 0.62);
        for (const [x, h, c, rz] of [[0, 1.2, 0x7ad8ff, 0], [0.5, 0.8, 0xff9ad8, -0.4], [-0.45, 0.65, 0xb98cff, 0.4]]) { cyl(set, c, 0.18, 0.24, h, x, h / 2, 1.35, 0, rz); cone(set, c, 0.18, 0.4, x - Math.sin(rz) * (h / 2 + 0.2), h / 2 + Math.cos(rz) * (h / 2 + 0.2), 1.35, 0, rz); }
        pose = (u, t) => { const p = (t % 1.6) / 1.6, k = p < 0.65 ? 0 : Math.sin((p - 0.65) / 0.35 * Math.PI); A(-2.3 + k * 1.4)(u); hand.rotation.x = k * 1.4; u.body.rotation.x = k * 0.18; }; },
      polish() { const gem = put(hand, new T.OctahedronGeometry(0.3), 0x7ad8ff, -0.2, 1.2, 0.72); gem.scale.y = 1.3; const rag = box(hand, cloth, 0.28, 0.2, 0.08, 0, 1.35, 0.98); stool();
        for (let i = 0; i < 6; i++) bob(ball(set, 0xffffff, 0.04, Math.cos(i) * 0.55, 1.15 + Math.sin(i) * 0.5, 0.85), 0.08, 4, i * 2);
        pose = (u, t) => { sit(u); const k = Math.sin(t * 7); A(-1.15, -1.2 + k * 0.15)(u); rag.position.x = k * 0.2; }; },
      xylo() { const keys = [0xff9ad8, 0xffe080, 0x9affe0, 0x7ad8ff, 0xb98cff].map((c, i) => box(set, c, 0.28, 0.14, 0.9 - i * 0.09, -0.68 + i * 0.34, 0.75, 1.05)); for (const x of [-0.85, 0.85]) stick(set, wood, 0.7, x, 0.35, 1.05);
        for (const x of [-0.45, 0.45]) { stick(hand, wood, 0.55, x, 1.05, 0.8, 1.1, 0, 0.025); ball(hand, 0xf4ead4, 0.09, x, 0.92, 1.05); }
        pose = (u, t) => { const k = Math.sin(t * 5); A(-0.9 - Math.max(0, k) * 0.5, -0.9 - Math.max(0, -k) * 0.5)(u); hand.position.y = 1.48 + Math.abs(k) * 0.1; u.body.rotation.z = k * 0.07; const on = Math.floor(t * 3) % 5; keys.forEach((m, i) => { m.position.y = i === on ? 0.7 : 0.75; }); }; },
      mend() { for (let i = 0; i < 7; i++) for (const s of [-1, 1]) box(set, 0xf4efe0, 0.025, 1.2, 0.025, -0.45 + i * 0.15, 0.65, 1.05, -0.5, s * 0.5); for (let i = 0; i < 4; i++) ball(set, 0x2f8a78, 0.13, -0.45 + i * 0.3, 0.13, 1.5); stool();
        pose = (u, t) => { sit(u); const k = Math.sin(t * 4) * 0.22; A(-1.1 + k, -1.1 - k)(u); u.body.rotation.x = 0.15; }; },
      row() { cyl(set, 0x4f8fa0, 1.5, 1.5, 0.04, 0, 0.02, 0); ball(set, 0x8a5a34, 0.75, 0, 0.18, 0).scale.set(0.85, 0.4, 1.9); box(set, 0x6a4230, 1, 0.06, 2, 0, 0.44, 0); stick(hand, wood, 2, -0.6, 0.95, 0.6, 0.5, -0.7); box(hand, wood, 0.08, 0.5, 0.28, -1.25, 0.2, 1.05);
        pose = (u, t) => { sit(u); u.body.position.y = 0.05; const k = Math.sin(t * 2.4); A(-1.2 + k * 0.4)(u); u.body.rotation.x = k * 0.18; hand.rotation.x = -k * 0.4; hand.position.y = 1.48 + Math.max(0, Math.cos(t * 2.4)) * 0.18; }; },
      crab() { stick(hand, pale, 1.3, 0, 1.1, 0.9, 0.9); cyl(hand, 0xc9a45a, 0.32, 0.2, 0.28, 0, 0.7, 1.45);
        const g = new T.Group(); g.position.set(0.9, 0.18, 1.5); set.add(g); ball(g, 0xe8603a, 0.22, 0, 0, 0).scale.set(1.4, 0.6, 1); for (const s of [-1, 1]) { ball(g, 0xe8603a, 0.1, s * 0.32, 0.1, 0.1); ball(g, 0x1d1d1d, 0.04, s * 0.08, 0.18, 0.12); }
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 2)); A(-1 - k * 0.7)(u); u.body.rotation.x = 0.35 - k * 0.2; g.position.x = 0.7 + Math.sin(t * 3) * 0.5; }; },
      lantern() { box(set, wood, 1.4, 0.12, 0.8, 0, 0.8, 1.05); for (const x of [-0.55, 0.55]) stick(set, wood, 0.75, x, 0.38, 1.05, 0, 0, 0.07); cyl(set, 0xff7050, 0.3, 0.22, 0.55, 0, 1.14, 1.05); cyl(set, 0xf2c14e, 0.12, 0.12, 0.14, 0.5, 0.93, 0.95); stick(hand, 0x2a2018, 0.5, 0.28, 1.35, 0.85, 0.9, 0, 0.025); stool();
        pose = (u, t) => { sit(u); const k = Math.sin(t * 5) * 0.14; A(-1.05, -1.25 + k)(u); hand.position.x = k; }; },
      hanglamp() { stick(set, wood, 3.2, 0.9, 1.6, 1.2, 0, 0, 0.07); box(set, wood, 1.6, 0.1, 0.1, 0.25, 3.15, 1.2); for (const x of [-0.45, 1.25]) bob(cyl(set, 0xff7050, 0.24, 0.17, 0.46, x, 2.7, 1.2), 0.04, 1.5, x * 4); const lamp = cyl(hand, 0xffb050, 0.3, 0.22, 0.55, 0, 1.25, 0.95);
        pose = (u, t) => { const h = (1 - Math.cos(t * 1.6)) / 2; A(-1 - h * 1.6)(u); hand.position.y = 1.48 + h * 1.0; lamp.rotation.z = Math.sin(t * 3) * 0.08; }; },
      mooncake() { box(set, 0x8a5a34, 1.9, 0.15, 0.9, 0, 0.95, 1.05); for (const x of [-0.8, 0.8]) stick(set, wood, 0.9, x, 0.45, 1.05, 0, 0, 0.07); const dough = cyl(set, 0xf0d8a8, 0.24, 0.24, 0.22, 0, 1.12, 1.0); for (const [x, z] of [[-0.65, 1], [0.55, 1.2], [0.7, 0.85]]) cyl(set, 0xd8943c, 0.18, 0.18, 0.14, x, 1.1, z); cyl(hand, 0x9a6a40, 0.22, 0.22, 0.18, 0, 1.3, 0.85);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 3)); A(-1 - k * 0.6)(u); hand.position.y = 1.48 + k * 0.4; u.body.rotation.x = 0.18 * (1 - k); dough.scale.y = k < 0.1 ? 0.65 : 1; }; },
      kelp() { for (const x of [-1.5, 1.5]) stick(set, wood, 2.5, x, 1.25, 1.1, 0, 0, 0.06); stick(set, 0xc9b46a, 3.1, 0, 2.45, 1.1, 0, 1.57, 0.025); for (const x of [-1.05, -0.65, 0.65, 1.05]) bob(box(set, 0x1f5a3a, 0.22, 1, 0.05, x, 1.93, 1.1), 0.04, 2, x * 3); box(hand, 0x2f7a48, 0.24, 0.9, 0.06, 0, 1.05, 0.75);
        pose = (u, t) => { const h = (1 - Math.cos(t * 1.8)) / 2; A(-0.7 - h * 1.7)(u); hand.position.y = 1.48 + h * 1.0; u.body.rotation.x = (1 - h) * 0.2; }; },
      scrub() { cyl(set, 0x8a9a48, 0.95, 1.05, 0.18, 0, 0.09, 1.55); cyl(set, 0x9aaa54, 0.65, 0.75, 0.08, 0, 0.22, 1.55); stick(hand, wood, 1.4, 0, 0.85, 0.75, 0.75); const brush = box(hand, 0xc9a45a, 0.5, 0.24, 0.35, 0, 0.35, 1.25);
        for (let i = 0; i < 7; i++) bob(ball(set, 0xffffff, 0.06 + (i % 3) * 0.02, -0.5 + i * 0.17, 0.5 + (i % 4) * 0.14, 1.5 + Math.sin(i) * 0.3), 0.14, 2.5, i);
        pose = (u, t) => { const k = Math.sin(t * 5); A(-0.9)(u); u.body.rotation.x = 0.35; hand.position.x = k * 0.28; brush.rotation.y = k * 0.2; }; },
      conch() { const horn = cone(hand, 0xf6d0c0, 0.26, 0.72, 0, 1.72, 0.75, -1.57); put(hand, new T.TorusGeometry(0.22, 0.07, 8, 16), 0xffe4d8, 0, 1.72, 1.12);
        const waves = [0, 1, 2].map(i => put(set, new T.TorusGeometry(0.22, 0.02, 6, 20), 0xffffff, 0, 1.75, 1.3));
        pose = (u, t) => { const h = Math.max(0, Math.sin(t * 1.5)); A(-2.1)(u); u.body.rotation.x = -h * 0.16; horn.position.y = 1.72 - 1.48 + h * 0.08; waves.forEach((w, i) => { const q = (t * 0.9 + i / 3) % 1; w.visible = h > 0.2; w.position.z = 1.3 + q * 0.9; w.scale.setScalar(1 + q * 2.4); }); }; },
      // 먼바다 섬의 둘째 집부터 사는 주민들의 일
      mushroom() { for (const [x, z, s] of [[-0.6, 1.3, 1], [0.15, 1.6, 0.7], [0.75, 1.2, 0.85]]) { cyl(set, cloth, 0.08 * s, 0.11 * s, 0.4 * s, x, 0.2 * s, z); ball(set, 0xc8382e, 0.26 * s, x, 0.44 * s, z).scale.y = 0.6; ball(set, cloth, 0.05, x, 0.6 * s, z + 0.1); }
        cyl(hand, 0xb5854f, 0.26, 0.18, 0.28, -0.45, 0.95, 0.5);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 2)); A(-0.7, -1 - k * 0.5)(u); u.body.rotation.x = 0.2 + k * 0.2; }; },
      glassblow() { cyl(set, 0x9a5a40, 0.45, 0.55, 0.8, 0.9, 0.4, 1.3); ball(set, 0xff8a2a, 0.22, 0.9, 0.85, 1.3); stick(hand, iron, 1.1, 0, 1.62, 0.95, 1.57, 0, 0.03); const bulb = ball(hand, 0xa8e8e0, 0.17, 0, 1.62, 1.55);
        pose = (u, t) => { const k = (1 - Math.cos(t * 1.7)) / 2; A(-1.6)(u); u.body.rotation.x = -k * 0.08; bulb.scale.setScalar(0.7 + k * 0.8); }; },
      boil() { cyl(set, 0x8b8279, 0.75, 0.85, 0.4, 0, 0.2, 1.4); cyl(set, 0x44444c, 0.7, 0.5, 0.45, 0, 0.6, 1.4); cyl(set, 0xffffff, 0.62, 0.62, 0.05, 0, 0.83, 1.4); stick(hand, wood, 1.3, 0, 1.25, 0.85, 0.75);
        for (let i = 0; i < 5; i++) bob(ball(set, 0xffffff, 0.09, -0.4 + i * 0.2, 1.2 + (i % 3) * 0.2, 1.4), 0.16, 2, i);
        pose = (u, t) => { const k = t * 2.6; A(-1.15)(u); hand.position.x = Math.cos(k) * 0.22; hand.position.z = Math.sin(k) * 0.14; u.body.rotation.x = 0.12; }; },
      dye() { cyl(set, 0x8a6244, 0.65, 0.55, 0.55, 0, 0.28, 1.35); cyl(set, 0xe86a8a, 0.56, 0.56, 0.05, 0, 0.56, 1.35); const cloth2 = box(hand, 0xf48fb1, 0.6, 0.85, 0.05, 0, 1.1, 1.0);
        for (const x of [-1.5, 1.5]) stick(set, wood, 2.2, x, 1.1, 0.6); box(set, 0xf6a8bc, 0.7, 0.9, 0.04, -0.9, 1.65, 0.6);
        pose = (u, t) => { const h = (1 - Math.cos(t * 2.2)) / 2; A(-0.8 - h * 1.1)(u); hand.position.y = 1.48 + h * 0.55; cloth2.rotation.x = Math.sin(t * 4) * 0.12; u.body.rotation.x = (1 - h) * 0.22; }; },
      smoker() { for (let i = 0; i < 3; i++) cyl(set, i % 2 ? 0xc99159 : 0xb08050, 0.5 - i * 0.08, 0.55 - i * 0.08, 0.3, 0.2, 0.75 + i * 0.28, 1.5); stick(set, wood, 0.65, 0.2, 0.3, 1.5, 0, 0, 0.08); cyl(hand, iron, 0.16, 0.18, 0.34, 0, 1.25, 0.85);
        for (let i = 0; i < 4; i++) bob(ball(hand, 0xe8e8e8, 0.07 + i * 0.015, 0.05 * i, 1.55 + i * 0.16, 1.0 + i * 0.1), 0.08, 3, i);
        for (let i = 0; i < 6; i++) bob(ball(set, 0xf2c14e, 0.05, Math.cos(i * 1.7) * 0.8 + 0.2, 1.2 + (i % 3) * 0.3, 1.5 + Math.sin(i * 1.7) * 0.4), 0.2, 4, i);
        pose = (u, t) => { A(-1.2 + Math.sin(t * 3) * 0.2)(u); }; },
      carveoar() { for (const x of [-0.7, 0.7]) stick(set, wood, 0.7, x, 0.35, 1.2, 0, 0, 0.08); stick(set, pale, 2.4, 0, 0.74, 1.2, 0, 1.57, 0.06); box(set, pale, 0.7, 0.07, 0.34, 1.25, 0.74, 1.2); box(hand, iron, 0.42, 0.1, 0.18, 0, 0.9, 0.85);
        pose = (u, t) => { const k = Math.sin(t * 4); A(-0.9)(u); u.body.rotation.x = 0.28; hand.position.x = k * 0.3; }; },
      shells() { for (let i = 0; i < 9; i++) ball(set, [0xffd0dc, 0xfff6ee, 0x9ad8e8][i % 3], 0.11, -0.8 + (i % 5) * 0.4, 0.07, 1.1 + ((i * 3) % 4) * 0.22).scale.y = 0.5; cyl(hand, 0x4ac0a8, 0.22, 0.17, 0.26, -0.45, 0.9, 0.45);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 2.4)); A(-0.6, -0.8 - k * 0.5)(u); u.body.rotation.x = k * 0.5; u.body.rotation.z = Math.sin(t * 1.2) * 0.08; }; },
      bamboo() { for (let i = 0; i < 4; i++) stick(set, 0x8fae4a, 2, -1.1 + i * 0.13, 0.08, 0.9 + i * 0.1, 1.57, 0, 0.06); stick(set, 0x8fae4a, 1.5, 0.15, 0.75, 1.15, 0, 0.25, 0.08); box(hand, iron, 0.4, 0.22, 0.05, 0.15, 1.55, 1.05);
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 3)); A(-1, -1.8 + k * 0.9)(u); hand.position.y = 1.48 - k * 0.35; u.body.rotation.x = k * 0.18; }; },
      oven() { cyl(set, 0x9a5a40, 0.6, 0.7, 0.9, 0, 0.45, 1.5); ball(set, 0x9a5a40, 0.6, 0, 0.9, 1.5).scale.y = 0.55; box(set, 0xff8a2a, 0.4, 0.3, 0.06, 0, 0.35, 0.85); const fan = box(hand, 0xe8d890, 0.5, 0.55, 0.05, 0.35, 0.8, 0.65);
        pose = (u, t) => { const k = Math.sin(t * 7); A(-0.5, -0.9)(u); u.body.rotation.x = 0.28; fan.rotation.y = k * 0.6; }; },
      lute() { const b = ball(hand, 0xa8603a, 0.34, 0, 1.15, 0.6); b.scale.set(0.9, 1.15, 0.45); stick(hand, wood, 0.85, 0.3, 1.65, 0.6, 0, -0.6, 0.05); stool();
        for (let i = 0; i < 4; i++) bob(ball(set, 0xfff2a0, 0.07, -0.9 + i * 0.55, 2.2 + (i % 2) * 0.3, 0.7), 0.22, 2.4, i * 1.3);
        pose = (u, t) => { sit(u); A(-0.9 + Math.sin(t * 8) * 0.12, -1.3)(u); u.body.rotation.z = Math.sin(t * 1.6) * 0.08; }; },
      puppet() { for (const x of [-0.9, 0.9]) stick(set, wood, 1.7, x, 0.85, 1.5); box(set, cloth, 1.8, 1, 0.04, 0, 1.15, 1.52); for (const s of [-1, 1]) { stick(hand, wood, 0.7, s * 0.35, 1.45, 0.95, 0.6, 0, 0.02); ball(hand, s < 0 ? 0x3a2a30 : 0xc4432f, 0.14, s * 0.35, 1.75, 1.2); }
        pose = (u, t) => { const k = Math.sin(t * 3); A(-1.4 + k * 0.25, -1.4 - k * 0.25)(u); hand.position.y = 1.48 + Math.abs(k) * 0.08; }; },
      stroll() {},
    };
    G[id]();
    return { hand, set, live, pose };
  };
  // 일하는 자리 둘레에 비어 있어야 하는 곳 (주민이 보는 쪽이 +z)
  const ROOM = [[0, 0], [0, 1.2], [0, 2.2], [1.3, 0.6], [-1.3, 0.6], [0, -1]];
  const make = (o, k = 0) => {
    // 둘째 집부터의 주민이 옷이 따로 있으면 그것을 입는다
    const own = k && typeof Farlands !== 'undefined' && Farlands.LOOK[o[0]];
    const [top, bot, trim, hat, hc] = own ? own[k - 1] : o.slice(2), T = THREE, { add } = World, g = new T.Group();
    const L = c => { if (!mats.has(c)) mats.set(c, World.lambert(c)); return mats.get(c); };
    const body = new T.Group(); g.add(body);
    const skin = 0xf0c49a, hair = [0x2a201c, 0x5a3a22, 0x9a9a9a, 0x3a2a20][k % 4];
    const cyl = (p, c, r0, r1, h, x, y, z, rz = 0, n = 10) => add(p, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => { m.rotation.z = rz; });
    const ball = (p, c, r, x, y, z, sy = 1) => add(p, new T.SphereGeometry(r, 12, 9), L(c), x, y, z, m => { m.scale.y = sy; });
    const joint = (x, y) => { const j = new T.Group(); j.position.set(x, y, 0); body.add(j); return j; };
    const legs = [-1, 1].map(s => { const j = joint(s * 0.18, 0.75); cyl(j, bot, 0.16, 0.16, 0.75, 0, -0.37, 0); return j; });
    const arms = [-1, 1].map(s => { const j = joint(s * 0.34, 1.48); cyl(j, top, 0.11, 0.11, 0.75, s * 0.13, -0.31, 0, s * 0.3); ball(j, skin, 0.11, s * 0.24, -0.68, 0); return j; });
    cyl(body, top, 0.3, 0.45, 0.85, 0, 1.12, 0); cyl(body, trim, 0.39, 0.4, 0.12, 0, 0.93, 0);
    ball(body, skin, 0.3, 0, 1.82, 0); add(body, new T.SphereGeometry(0.33, 12, 8, 0, 6.3, 0, 1.5), L(hair), 0, 1.86, -0.04, m => { m.rotation.x = -0.35; });
    for (const s of [-1, 1]) ball(body, 0x222222, 0.035, s * 0.11, 1.84, 0.28);
    if (hat === 'cap') { cyl(body, hc, 0.3, 0.32, 0.18, 0, 2.12, 0); add(body, new T.BoxGeometry(0.35, 0.05, 0.22), L(hc), 0, 2.05, 0.33); cyl(body, trim, 0.33, 0.33, 0.05, 0, 2.06, 0); }
    else if (hat === 'straw') { cyl(body, hc, 0.55, 0.55, 0.05, 0, 2.06, 0, 0, 14); cyl(body, hc, 0.24, 0.3, 0.24, 0, 2.18, 0); }
    else if (hat === 'band') cyl(body, hc, 0.32, 0.32, 0.09, 0, 1.99, 0);
    else if (hat === 'hood') add(body, new T.SphereGeometry(0.39, 12, 8, 0, 6.3, 0, 1.9), L(hc), 0, 1.88, -0.07, m => { m.rotation.x = -0.5; });
    else if (hat === 'flower') for (let i = 0; i < 7; i++) ball(body, i % 2 ? hc : 0xfff2a8, 0.085, Math.cos(i * 0.9) * 0.27, 2.1, Math.sin(i * 0.9) * 0.27);
    else if (hat === 'sailor') { cyl(body, hc, 0.34, 0.27, 0.14, 0, 2.12, 0); cyl(body, 0x2f5f9a, 0.29, 0.29, 0.05, 0, 2.08, 0); }
    else if (hat === 'fur') { cyl(body, hc, 0.37, 0.37, 0.2, 0, 2.08, 0); cyl(body, top, 0.28, 0.34, 0.2, 0, 2.26, 0); cyl(body, hc, 0.36, 0.4, 0.13, 0, 1.52, 0); }
    else if (hat === 'cone') add(body, new T.ConeGeometry(0.62, 0.36, 12), L(hc), 0, 2.24, 0);
    else if (hat === 'beret') { ball(body, hc, 0.34, 0.06, 2.12, 0, 0.4); ball(body, hc, 0.06, 0.06, 2.28, 0); }
    else if (hat === 'pirate') { ball(body, hc, 0.34, 0, 2.08, 0, 0.55); add(body, new T.BoxGeometry(0.8, 0.07, 0.3), L(hc), 0, 2.05, 0); ball(body, 0xffffff, 0.06, 0, 2.15, 0.3); }
    else if (hat === 'turban') { ball(body, hc, 0.35, 0, 2.08, 0, 0.6); ball(body, trim, 0.08, 0, 2.14, 0.3); add(body, new T.BoxGeometry(0.25, 0.7, 0.06), L(hc), 0, 1.75, -0.33); }
    else if (hat === 'mush') { add(body, new T.SphereGeometry(0.46, 14, 7, 0, 6.3, 0, 1.6), L(hc), 0, 2.02, 0, m => { m.scale.y = 0.75; }); for (let i = 0; i < 5; i++) ball(body, 0xffffff, 0.06, Math.cos(i * 1.26) * 0.28, 2.3, Math.sin(i * 1.26) * 0.28); }
    else if (hat === 'leaf') { ball(body, hc, 0.34, 0, 2.12, 0, 0.28); cyl(body, 0x3a6a2a, 0.02, 0.02, 0.2, 0, 2.26, 0); }
    g.userData = { legs, arms, body };
    return g;
  };

  const create = (scene, camp) => {
    let folk = [], at = null, fresh = false;
    const ground = (x, z) => World.ground(camp.island, x, z);
    const drop = o => { o.removeFromParent(); o.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); };
    // 하던 일을 치우고 선 자세로
    const rest = f => {
      const u = f.g.userData;
      u.body.position.set(0, 0, 0); u.body.rotation.set(0, 0, 0);
      for (const l of [...u.legs, ...u.arms]) l.rotation.set(0, 0, 0);
    };
    const stop = f => {
      if (f.kit) { rest(f); drop(f.kit.hand); drop(f.kit.set); f.kit = null; }
      f.prev = f.plan || f.prev; f.plan = f.act = f.work = null;
    };
    const clear = () => { for (const f of folk) { stop(f); drop(f.g); } folk = []; };
    // 집·지형·다른 주민의 자리와 겹치지 않게, 뱃사공 쪽을 바라보는 일터를 고른다
    const workplace = f => {
      const m = camp.position, others = folk.filter(o => o !== f).map(o => o.work || o.home);
      // 문 앞(0)은 마지막에
      for (const r of [2.5, 4, 5.5, 7, 9, 0]) for (let k = 0; k < (r ? 12 : 1); k++) {
        const a = k * 0.5236 + f.k, x = f.home.x + Math.sin(a) * r, z = f.home.z + Math.cos(a) * r;
        if (Math.hypot(x - m.x, z - m.z) < 3 || others.some(o => Math.hypot(o.x - x, o.z - z) < 3.2)) continue;
        const face = Math.atan2(m.x - x, m.z - z);
        for (const d of [0, 0.8, -0.8, 1.7, -1.7, 3.14]) {
          const h = face + d, c = Math.cos(h), n = Math.sin(h);
          if (ROOM.every(([px, pz]) => camp.canStand(x + px * c + pz * n, z - px * n + pz * c))) return { x, z, h };
        }
      }
      return null;
    };
    // 다음 일을 고른다. 자리가 없으면 거닌다.
    const pick = (f, flags) => {
      const used = folk.filter(o => o !== f).map(o => o.plan), id = choose(at, used, f.prev, flags);
      f.plan = id; f.left = 30 + Math.random() * 30; f.walking = 0;
      f.work = id === 'stroll' || id === 'umbrella' ? null : workplace(f);
      if (!f.work && id !== 'umbrella') f.plan = 'stroll';
    };
    const begin = (f) => {
      const kit = gear(f.plan), p = f.g.position, w = f.work;
      f.act = f.plan; f.kit = kit; f.goal = null;
      if (w) { p.x = w.x; p.z = w.z; p.y = ground(w.x, w.z); f.g.rotation.y = w.h; }
      f.g.userData.body.add(kit.hand);
      // 땅에 놓는 것은 비탈을 따라 높이를 맞춘다
      if (w) {
        const c = Math.cos(w.h), n = Math.sin(w.h);
        for (const o of kit.set.children) o.position.y += ground(w.x + o.position.x * c + o.position.z * n, w.z - o.position.x * n + o.position.z * c) - p.y;
        for (const l of kit.live) l.y = l.m.position.y;
        kit.set.position.copy(p); kit.set.rotation.y = w.h; scene.add(kit.set);
      }
    };
    // 내린 자리에서 섬 안쪽으로, 서로 떨어진 집 앞자리를 고른다
    const homes = n => {
      const m = camp.position, s = camp.island, a = Math.atan2(s.x - m.x, s.z - m.z), out = [];
      for (const r of [9, 12, 7, 15, 5, 18]) for (const d of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.7]) {
        if (out.length === n) return out;
        const x = m.x + Math.sin(a + d) * r, z = m.z + Math.cos(a + d) * r;
        if (camp.canStand(x, z) && out.every(p => Math.hypot(p.x - x, p.z - z) > 3)) out.push({ x, z });
      }
      return out;
    };
    return {
      get list() { return folk; },
      // 말을 건 주민이 할 말
      talk(f) { f.hold = 4; f.goal = null; },
      // greet: 전에 왔던 섬이면 다가와 반긴다
      land(i, greet) {
        clear(); at = i;
        const o = of(i);
        if (!o) return;
        // 집이 있으면 문 앞에서 지낸다. 반길 때 집이 멀면 마중 나온 것처럼 가까이에서 시작한다.
        const near = homes(o[1]), doors = Houses.doors(i), m = camp.position;
        folk = near.map((spot, k) => {
          const door = doors[k], home = door && camp.canStand(door.x, door.z) ? door : spot;
          const from = greet && Math.hypot(home.x - m.x, home.z - m.z) > 14 ? spot : home;
          const g = make(o, k); g.position.set(from.x, ground(from.x, from.z), from.z); g.rotation.y = k * 2.3; scene.add(g);
          return { g, home, k, goal: null, rest: 1 + k, greet: greet ? 14 : 0, spot: null, side: null, wave: 0, phase: 0, stuck: 0, hold: 0, plan: null, prev: null, act: null, kit: null, work: null, left: 0, walking: 0 };
        });
        fresh = !greet;
      },
      leave: clear,
      update(t, dt, flags = {}) {
        const m = camp.position, taken = [];
        // 비가 오기 시작하거나 그치면 하던 일을 바꾼다
        for (const f of folk) if (f.plan && (f.plan === 'umbrella') !== !!flags.rain) { stop(f); f.rest = 0; }
        // 처음 내렸을 때는 이미 일하고 있는 모습으로
        if (fresh) { fresh = false; for (const f of folk) { pick(f, flags); if (f.plan) begin(f); } }
        // 반길 때 설 자리는 서로 겹치지 않게 함께 정한다
        const greeting = folk.filter(f => f.greet > 0);
        for (const f of greeting) {
          if (f.spot && Math.hypot(f.spot.x - m.x, f.spot.z - m.z) < 5 && camp.canStand(f.spot.x, f.spot.z)) { taken.push(f.spot); continue; }
          const first = greeting[0];
          if (first.side === null) first.side = Math.atan2(first.g.position.x - m.x, first.g.position.z - m.z);
          const want = first.side + (f.k - (folk.length - 1) / 2) * 0.75;
          f.spot = null;
          for (const r of [3.2, 4.4, 2.6]) {
            for (const d of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) {
              const q = { x: m.x + Math.sin(want + d) * r, z: m.z + Math.cos(want + d) * r };
              if (camp.canStand(q.x, q.z) && taken.every(p => Math.hypot(p.x - q.x, p.z - q.z) > 2)) { f.spot = q; break; }
            }
            if (f.spot) break;
          }
          if (f.spot) taken.push(f.spot);
        }
        for (const f of folk) {
          const p = f.g.position, { legs, arms } = f.g.userData;
          if (f.kit) {
            // 뱃사공이 바짝 다가오면 일을 접고 비켜선다. 말을 거는 동안은 잠시 멈춘다.
            const w = f.work, near = !!w && (Math.hypot(p.x - m.x, p.z - m.z) < 1.5 || Math.hypot(w.x + Math.sin(w.h) * 1.2 - m.x, w.z + Math.cos(w.h) * 1.2 - m.z) < 1.3); // 우산·거닐기는 그대로
            if (near || f.greet > 0 || (f.act !== 'umbrella' && f.act !== 'stroll' && f.hold <= 0 && (f.left -= dt) <= 0)) { stop(f); f.rest = near ? 3 : 0.5; f.goal = null; }
            else if (w) {
              const busy = f.hold <= 0;
              f.kit.set.visible = f.kit.hand.visible = busy;
              rest(f);
              if (busy) {
                f.kit.pose(f.g.userData, t + f.k * 1.7);
                for (const l of f.kit.live) l.m.position.y = l.y + Math.sin((t + f.k) * l.speed + l.phase) * l.dy;
                p.x = w.x; p.z = w.z; f.g.rotation.y = w.h; p.y = ground(p.x, p.z); f.wave = 0; // 밀려나도 도구 곁에
                continue;
              }
            }
          }
          let to = f.goal, speed = 1.4, waving = false;
          if (f.hold > 0) { f.hold -= dt; if (f.greet > 0) f.greet -= dt; to = null; } // 말하는 동안은 서 있는다
          else if (f.greet > 0) {
            f.greet -= dt;
            to = f.spot; speed = 4;
            if (!to || Math.hypot(to.x - p.x, to.z - p.z) < 0.4 || f.stuck > 1) { to = null; waving = true; }
            if (f.greet <= 0) f.goal = f.home;
          } else if (f.work && !f.act) {
            // 일터로 걸어가서 시작한다
            to = f.goal = f.work; f.walking += dt;
            if (Math.hypot(to.x - p.x, to.z - p.z) < 0.4) { begin(f); continue; }
            if (f.walking > 9 || f.stuck > 1.5) { f.work = null; f.plan = 'stroll'; f.goal = to = null; f.stuck = 0; }
          } else if ((!f.plan || (f.plan === 'stroll' && (f.left -= dt) <= 0)) && (f.rest -= dt) <= 0) {
            stop(f); pick(f, flags); f.goal = to = null; // 거닐 때 들고 있던 것도 내려놓아야 새 일을 시작한다
          } else if (!to) {
            if (f.plan && !f.kit) begin(f); // 거닐거나 우산을 들 때
            f.rest -= dt;
            if (f.rest <= 0) { f.rest = 3 + Math.random() * 5; const a = Math.random() * 6.283, q = { x: f.home.x + Math.sin(a) * 2.5, z: f.home.z + Math.cos(a) * 2.5 }; if (camp.canStand(q.x, q.z)) f.goal = to = q; }
          }
          let moving = false;
          if (to) {
            const n = Rest.walk(p, to, dt, camp.canStand, speed);
            moving = n.moving;
            if (moving) { f.g.rotation.y = Animals.turn(f.g.rotation.y, Math.atan2(n.x - p.x, n.z - p.z), 1 - Math.exp(-dt * 9)); p.x = n.x; p.z = n.z; f.phase += dt * speed * 2.2; f.stuck = 0; }
            else { f.stuck += dt; if (f.greet <= 0) f.goal = null; }
          }
          // 뱃사공과 겹치면 비켜선다
          const gx = p.x - m.x, gz = p.z - m.z, gap = Math.hypot(gx, gz);
          if (gap > 0.01 && gap < 1.3) { const x = m.x + gx / gap * 1.3, z = m.z + gz / gap * 1.3; if (camp.canStand(x, z)) { p.x = x; p.z = z; } }
          if (!moving && (waving || f.hold > 0 || gap < 4)) f.g.rotation.y = Animals.turn(f.g.rotation.y, Math.atan2(m.x - p.x, m.z - p.z), 1 - Math.exp(-dt * 6));
          p.y = ground(p.x, p.z);
          const s = moving ? Math.sin(f.phase) * 0.55 : 0;
          legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s;
          // 반길 때는 만세를 하고 폴짝폴짝 뛴다. 말을 거는 동안은 서서 듣는다.
          f.wave += ((f.greet > 0 && f.hold <= 0 ? 1 : 0) - f.wave) * (1 - Math.exp(-dt * 8));
          const hop = Math.abs(Math.sin(t * 7 + f.k * 1.3)) * f.wave, up = f.wave * (2.6 + Math.sin(t * 14 + f.k) * 0.2);
          p.y += hop * 0.7;
          arms[0].rotation.x = -s * (1 - f.wave); arms[1].rotation.x = s * (1 - f.wave);
          arms[0].rotation.z = -up; arms[1].rotation.z = up;
          legs[0].rotation.z = -hop * 0.25; legs[1].rotation.z = hop * 0.25;
          if (f.act === 'umbrella') { arms[1].rotation.x = -1.5; arms[1].rotation.z = 0; }
        }
      },
    };
  };

  return { OUT, ACTS, acts, choose, of, visited, make, create };
})();
if (typeof module !== 'undefined') module.exports = Villagers;
