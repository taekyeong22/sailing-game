// 넓은 바다의 새 섬 8곳 (ISLANDS 16번부터): 윤곽, 지형물, 집, 집 안, 비밀 공간, 동물
const Newlands = (() => {
  const PI = Math.PI, BASE = 16;
  const kit = p => {
    const T = THREE, { add, lambert: L } = World;
    const mat = (c, o) => L(c, { side: T.DoubleSide, ...o });
    return {
      g: p,
      B: (c, w, h, d, x, y, z, ry = 0, rz = 0, rx = 0) => add(p, new T.BoxGeometry(w, h, d), mat(c), x, y, z, m => m.rotation.set(rx, ry, rz)),
      C: (c, r0, r1, h, x, y, z, n = 12, rx = 0, rz = 0) => add(p, new T.CylinderGeometry(r0, r1, h, n), mat(c), x, y, z, m => m.rotation.set(rx, 0, rz)),
      S: (c, r, x, y, z, sx = 1, sy = 1, sz = 1) => add(p, new T.SphereGeometry(r, r < 0.4 ? 8 : 14, r < 0.4 ? 6 : 10), mat(c), x, y, z, m => m.scale.set(sx, sy, sz)),
      K: (c, r, h, x, y, z, n = 10, rz = 0, rx = 0) => add(p, new T.ConeGeometry(r, h, n), mat(c), x, y, z, m => m.rotation.set(rx, 0, rz)),
      R: (c, x, y, z, sx, sy = sx, sz = sx) => add(p, new T.DodecahedronGeometry(1), mat(c), x, y, z, m => { m.scale.set(sx, sy, sz); m.rotation.set(x, z, y); }),
      O: (c, r, t, x, y, z, rx = 0, ry = 0, arc = 6.283) => add(p, new T.TorusGeometry(r, t, 8, 26, arc), mat(c), x, y, z, m => m.rotation.set(rx, ry, 0)),
      G: (c, r, x, y, z, o = 1) => add(p, new T.SphereGeometry(r, r < 0.4 ? 6 : 10, r < 0.4 ? 4 : 8), new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 }), x, y, z),
      group: (x, y, z, ry = 0, k = 1) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); p.add(g); return g; },
    };
  };
  const rnd = k => Math.abs(Math.sin(k * 91.7) * 4375.5) % 1;

  const lollipop = (k, x, y, z, c, s = 1) => { k.C(0xfff6ee, 0.16 * s, 0.2 * s, 3 * s, x, y + 1.5 * s, z, 8); k.C(c, 1.2 * s, 1.2 * s, 0.35 * s, x, y + 3.6 * s, z, 22, PI / 2); k.O(0xfff6ee, 0.7 * s, 0.11 * s, x, y + 3.6 * s, z - 0.2 * s); k.O(0xfff6ee, 0.3 * s, 0.09 * s, x, y + 3.6 * s, z - 0.2 * s); };
  const cane = (k, x, y, z, s = 1) => { for (let j = 0; j < 7; j++) k.C(j % 2 ? 0xe8334a : 0xfff6ee, 0.22 * s, 0.22 * s, 0.6 * s, x, y + (0.3 + j * 0.6) * s, z, 8); k.O(0xe8334a, 0.6 * s, 0.22 * s, x + 0.6 * s, y + 4.2 * s, z, 0, 0, PI); };
  const star = (k, x, y, z, r, c = 0xffe36a) => { for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283; k.G(c, r * 0.3, x + Math.sin(a) * r * 0.55, y + Math.cos(a) * r * 0.55, z); k.G(c, r * 0.16, x + Math.sin(a) * r, y + Math.cos(a) * r, z); } k.G(c, r * 0.45, x, y, z); };
  const lotus = (k, x, y, z, s = 1, c = 0xf48fb1) => { k.C(0x4f9a4a, 0.8 * s, 0.8 * s, 0.06, x, y, z, 14); for (let j = 0; j < 8; j++) { const a = j * 0.785; k.K(c, 0.18 * s, 0.7 * s, x + Math.cos(a) * 0.28 * s, y + 0.34 * s, z + Math.sin(a) * 0.28 * s, 5, -Math.cos(a) * 0.6, Math.sin(a) * 0.6); } k.S(0xffe36a, 0.16 * s, x, y + 0.3 * s, z); };
  const windmill = (k, x, y, z, s = 1, turn = 0.4) => { k.C(0xf2eadc, 1.5 * s, 2.4 * s, 7 * s, x, y + 3.5 * s, z, 12); k.K(0xc4563a, 2 * s, 2.2 * s, x, y + 8.1 * s, z, 12); k.B(0x6b4a2a, 1.1 * s, 2 * s, 0.2, x, y + 1 * s, z - 2.3 * s);
    k.S(0x5e3820, 0.35 * s, x, y + 6.2 * s, z - 2 * s); for (let j = 0; j < 4; j++) { const a = turn + j * PI / 2; k.B(0x8a5a34, 0.18 * s, 5 * s, 0.12, x + Math.sin(a) * 2.5 * s, y + 6.2 * s + Math.cos(a) * 2.5 * s, z - 2.15 * s, 0, -a); k.B(0xfff6e0, 1 * s, 3.6 * s, 0.06, x + Math.sin(a) * 3.1 * s + Math.cos(a) * 0.55 * s, y + 6.2 * s + Math.cos(a) * 3.1 * s - Math.sin(a) * 0.55 * s, z - 2.2 * s, 0, -a); } };
  const coral = (k, x, y, z, c, s = 1) => { const br = (px, py, pz, len, tilt, spin, d) => { const dx = Math.sin(tilt) * Math.cos(spin), dy = Math.cos(tilt), dz = Math.sin(tilt) * Math.sin(spin); const m = k.C(c, len * 0.09, len * 0.13, len, px + dx * len / 2, py + dy * len / 2, pz + dz * len / 2, 7); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz)); const ex = px + dx * len, ey = py + dy * len, ez = pz + dz * len; if (d > 0) for (let j = 0; j < 3; j++) br(ex, ey, ez, len * 0.68, 0.35 + rnd(j + d) * 0.5, spin + j * 2.1, d - 1); else k.S(c, len * 0.16, ex, ey, ez); }; br(x, y, z, 1.6 * s, 0.05, 0, 2); };
  const books = (k, x, y, z, n, s = 1, ry = 0) => { let h = 0; for (let j = 0; j < n; j++) { const t = (0.22 + rnd(j + x) * 0.14) * s; k.B([0xb8323a, 0x2f6f9a, 0x4a8a5a, 0xd9a02e, 0x7a4a9a][j % 5], (1.5 + rnd(j) * 0.4) * s, t, 1.1 * s, x, y + h + t / 2, z, ry + (rnd(j + 3) - 0.5) * 0.5); k.B(0xfaf0d8, (1.4 + rnd(j) * 0.4) * s, t * 0.7, 1.12 * s, x + 0.08 * s, y + h + t / 2, z, ry + (rnd(j + 3) - 0.5) * 0.5); h += t; } };
  const gear = (k, c, x, y, z, r) => { k.C(c, r, r, 0.22, x, y, z, 18, PI / 2); k.C(0x5e3820, r * 0.3, r * 0.3, 0.26, x, y, z, 10, PI / 2); for (let j = 0; j < 10; j++) { const a = j * 0.628; k.B(c, r * 0.28, r * 0.28, 0.22, x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08, z, 0, a); } };
  const clock = (k, x, y, z, r) => { k.C(0xfff6e0, r, r, 0.2, x, y, z, 28, PI / 2); k.O(0xc9962e, r, r * 0.09, x, y, z - 0.1); for (let j = 0; j < 12; j++) { const a = j * PI / 6; k.B(0x2a2018, r * 0.06, r * 0.16, 0.05, x + Math.sin(a) * r * 0.82, y + Math.cos(a) * r * 0.82, z - 0.14, 0, -a); } k.B(0x2a2018, r * 0.07, r * 0.55, 0.05, x, y + r * 0.26, z - 0.16); k.B(0x2a2018, r * 0.07, r * 0.4, 0.05, x + r * 0.17, y - r * 0.1, z - 0.17, 0, 1.05); };
  // 한 입 베어 문 납작한 원: +x 쪽이 잇자국 모양으로 파였다
  const bitten = (c, r, h, y) => {
    const T = THREE, shape = new T.Shape(), D = r, R = r * 0.62;
    for (let n = 0; n <= 96; n++) {
      const a = n / 96 * 6.283, s = D * Math.sin(a), root = R * R - s * s;
      let d = r; if (Math.cos(a) > 0 && root > 0) d = Math.min(r, D * Math.cos(a) - Math.sqrt(root) + Math.abs(Math.sin(a * 11)) * r * 0.09);
      shape[n ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d);
    }
    const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, y + h / 2, 0);
    return new T.Mesh(geo, World.lambert(c, { side: T.DoubleSide }));
  };
  const tub = (k, x, y, z, r, rim = 0x8a5a34) => { k.C(rim, r + 0.2, r + 0.1, 0.8, x, y + 0.4, z, 16); k.C(0x8fd8d8, r, r, 0.06, x, y + 0.82, z, 16); for (let j = 0; j < 5; j++) k.G(0xffffff, 0.22 + j * 0.09, x + Math.sin(j * 2.4) * r * 0.5, y + 1.2 + j * 0.45, z + Math.cos(j * 2.4) * r * 0.5, 0.3); };

  // ---------- 섬 정보 ----------
  const LIST = [
    { name: '사탕섬', x: -420, z: 900, r: 50, h: 12, kind: 'candy', pal: ['#ffe6ea', '#f7b6c8', '#c9ecd8', '#d9a0b0'], text: '바람에서 달콤한 냄새가 난다.', animal: '햄스터', item: '별사탕 병', secret: '과자 창고', feature: '막대사탕 숲', icon: '🍭', out: [0, 0, 0xf28cab, 0xfff2e0, 0x8ad0b0, 'cap', 0xfff2e0], house: [0xd9975a, 0xf7f0ea, 'gable'] },
    { name: '별빛섬', x: -1100, z: 130, r: 50, h: 18, kind: 'star', pal: ['#8d8fb8', '#3f4f86', '#2f3d70', '#565a80'], text: '낮에도 별 하나가 지지 않는다.', animal: '아기 곰', item: '별 조각', secret: '별똥별 웅덩이', feature: '천문대', icon: '⭐', out: [0, 0, 0x3a3f7a, 0x20244a, 0xffe36a, 'cone', 0x4a4fa0], house: [0x4a5090, 0xffe36a, 'dome'] },
    { name: '시계탑섬', x: -620, z: -760, r: 50, h: 12, kind: 'clock', pal: ['#ded0b0', '#9aa870', '#87935f', '#8a8378'], text: '종소리가 파도를 세어 준다.', animal: '생쥐', item: '금 태엽', secret: '태엽 방', feature: '큰 시계탑', icon: '⚙️', out: [0, 0, 0x6a4a36, 0x3a2a22, 0xd9a02e, 'beret', 0x3a2a22], house: [0xc9a878, 0x6a4a36, 'gable'] },
    { name: '온천섬', x: 130, z: -1130, r: 52, h: 14, kind: 'onsen', pal: ['#e6d8b4', '#8aa878', '#6f8f68', '#a89c90'], text: '김이 모락모락, 겨울도 쉬어 간다.', animal: '카피바라', item: '온천 달걀', secret: '비밀 노천탕', feature: '계단 온천', icon: '🥚', out: [0, 0, 0xe8e0f0, 0x6a7aa8, 0x3a4a80, 'band', 0xffffff], house: [0x9a7048, 0x3a4a60, 'tile'] },
    { name: '풍차섬', x: 960, z: -560, r: 54, h: 16, kind: 'mill', pal: ['#ead9a8', '#a8c060', '#d9b850', '#9a9184'], text: '바람이 여기서 일을 한다.', animal: '아기 양', item: '바람개비', secret: '밀밭 미로', feature: '풍차 언덕', icon: '🌾', out: [0, 0, 0x5a86b8, 0xd9c49a, 0xffffff, 'straw', 0xd9b450], house: [0xf2eadc, 0xc4563a, 'gable'] },
    { name: '산호섬', x: 1180, z: 240, r: 48, h: 7, kind: 'coral', pal: ['#fbe8d0', '#f6cdb0', '#eeb8a0', '#d89890'], text: '바닷속 정원이 뭍으로 올라왔다.', animal: '소라게', item: '분홍 산호 가지', secret: '바닷속 정원', feature: '산호 숲과 큰 조개', icon: '🪸', out: [0, 0, 0xf08070, 0x3a90a0, 0xfff0e0, 'flower', 0xf25f7a], house: [0xf6d0c0, 0xf08070, 'shell'] },
    { name: '도서관섬', x: 680, z: 1040, r: 50, h: 13, kind: 'books', pal: ['#e0d2b0', '#86a060', '#6f8a52', '#8a8378'], text: '책장 넘기는 소리가 파도 같다.', animal: '부엉이', item: '마법 책', secret: '숨은 서재', feature: '도서관과 책 더미', icon: '📖', out: [0, 0, 0x6a3a4a, 0x3a2a30, 0xd9a02e, 'hood', 0x8a4a5a], house: [0xa8503c, 0x2f4a5a, 'gable'] },
    { name: '연꽃섬', x: -860, z: 860, r: 52, h: 9, kind: 'lotus', pal: ['#e6dcb4', '#86b860', '#68a058', '#8a8378'], text: '진흙 속에서 가장 고운 것이 핀다.', animal: '청개구리', item: '연꽃 등불', secret: '달빛 연못', feature: '연못 정자', icon: '🪷', out: [0, 0, 0xf4f0e4, 0x6a9a8a, 0xf48fb1, 'cone', 0xc9b46a], house: [0xc4432f, 0x2a6a5a, 'tile'] },
  ];

  const clamp01 = v => Math.max(0, Math.min(1, v)), sm = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const circles = (u, v, list) => { let best = -9, k = 0; for (const [cx, cz, r, h] of list) { const q = Math.hypot(u - cx, v - cz) / r, e = 1 - q; if (e > best) best = e; if (q < 1) k = Math.max(k, h * Math.sqrt(1 - q * q)); } return [best, k]; };
  const SHAPES = [
    // 사탕: 아이스크림 세 덩이
    (u, v) => circles(u, v, [[-0.55, -0.28, 0.6, 1.2], [0.55, -0.22, 0.56, 0.9], [0.02, 0.55, 0.66, 1.7]]),
    // 별빛: 다섯 갈래 별
    (u, v) => { const a = Math.atan2(v, u) - Math.PI / 2, e = 1 - Math.hypot(u, v) / (0.45 + 0.85 * Math.pow(Math.abs(Math.cos(a * 2.5)), 5)); return [e, Math.pow(clamp01(e), 1.4)]; },
    // 시계탑: 톱니바퀴 모양의 2단 고원
    (u, v) => { const e = 1 - Math.hypot(u, v) / (0.96 + 0.16 * Math.max(-1, Math.min(1, 4 * Math.sin(Math.atan2(v, u) * 10)))); return [e, 0.55 * sm(0.22, 0.25, e) + 0.55 * sm(0.55, 0.58, e)]; },
    // 온천: 길쭉한 계단 지형
    (u, v) => { const e = 1 - Math.hypot(u / 1.3, v / 0.82), t = clamp01((v + 0.55) / 1.05) * 3, step = (Math.floor(t) + sm(0.82, 1, t % 1)) / 3; return [e, sm(0.06, 0.12, e) * (0.12 + 1.1 * step)]; },
    // 풍차: 세 봉우리가 이어진 굽은 능선
    (u, v) => circles(u, v, [[-0.82, 0.22, 0.5, 0.9], [-0.42, -0.02, 0.4, 0.45], [0, -0.14, 0.52, 1.25], [0.42, -0.02, 0.4, 0.45], [0.82, 0.22, 0.5, 0.75]]),
    // 산호: 앞이 트인 고리 모양과 안쪽 바다
    (u, v) => { const q = Math.hypot(u, v), gap = Math.abs(Math.atan2(u, -v)); let e = (0.32 - Math.abs(q - 0.82)) / 0.32; e = Math.min(e, (gap - 0.5) * 2.2); return [e, 0.9 * sm(0, 0.8, e)]; },
    // 도서관: 펼쳐 놓은 책
    (u, v) => { const d = Math.min(1.14 - Math.abs(u), 0.78 - Math.abs(v)), x = clamp01(Math.abs(u) / 1.14); return [d * 1.4, sm(0, 0.05, d) * (0.12 + 1.0 * Math.sin(Math.PI * (0.06 + 0.82 * x)))]; },
    // 연꽃: 가운데 섬과 좁은 길로 이어진 꽃잎 섬 다섯
    (u, v) => { let [e, k] = circles(u, v, [[0, 0, 0.5, 0.5]]); for (let j = 0; j < 5; j++) { const a = j * 1.2566 + 0.63, cx = Math.sin(a), cz = Math.cos(a), p = u * cx + v * cz, side = Math.abs(u * cz - v * cx); e = Math.max(e, 1 - Math.hypot(p - 0.98, side) / 0.31); if (p > 0.3 && p < 0.9) e = Math.max(e, (0.085 - side) / 0.085 * 0.3); if (p > 0.75) k = Math.max(k, 0.35 * clamp01(1 - Math.hypot(p - 0.98, side) / 0.31)); } return [e, k]; },
  ];
  // ---------- 동물 8종 ----------
  const animal = i => {
    const g = new THREE.Group(), k = kit(g), eyes = (y, z, d = 0.13, r = 0.05) => { for (const s of [-1, 1]) k.S(0x1d1d1d, r, s * d, y, z); };
    const feet = (c, d, dz) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.C(c, 0.1, 0.1, 0.24, a * d, 0.12, b * dz, 8); };
    if (i === 0) { k.S(0xe8a860, 0.4, 0, 0.45, 0, 1, 0.95, 1.1); k.S(0xfff4e0, 0.3, 0, 0.36, 0.18); k.S(0xe8a860, 0.32, 0, 0.86, 0.22); for (const s of [-1, 1]) { k.S(0xfff4e0, 0.15, s * 0.19, 0.76, 0.4); k.S(0xc98a48, 0.11, s * 0.24, 1.14, 0.16); } eyes(0.93, 0.5); k.S(0xf08a9a, 0.045, 0, 0.83, 0.55); feet(0xf0c090, 0.2, 0.24); }
    else if (i === 1) { k.S(0x7a5238, 0.42, 0, 0.55, 0, 1, 1.05, 1); k.S(0xd9b48a, 0.26, 0, 0.5, 0.24); k.S(0x7a5238, 0.34, 0, 1.12, 0.1); k.S(0xd9b48a, 0.15, 0, 1.03, 0.4); k.S(0x1d1d1d, 0.055, 0, 1.08, 0.54); for (const s of [-1, 1]) k.S(0x7a5238, 0.14, s * 0.27, 1.42, 0.08); eyes(1.19, 0.4); feet(0x6a4530, 0.24, 0.2); }
    else if (i === 2) { k.S(0xb8b4bc, 0.3, 0, 0.36, 0, 0.9, 0.85, 1.2); k.S(0xb8b4bc, 0.24, 0, 0.66, 0.3); k.K(0xb8b4bc, 0.12, 0.24, 0, 0.62, 0.54, 10, 0, PI / 2); k.S(0xf08a9a, 0.05, 0, 0.62, 0.68); for (const s of [-1, 1]) { k.C(0xb8b4bc, 0.17, 0.17, 0.05, s * 0.2, 0.93, 0.24, 16, PI / 2); k.C(0xf2b6c0, 0.11, 0.11, 0.06, s * 0.2, 0.93, 0.25, 16, PI / 2); } eyes(0.73, 0.5, 0.1, 0.04); k.O(0xf2b6c0, 0.28, 0.035, 0, 0.3, -0.48, 0, PI / 2, 4); feet(0xf2b6c0, 0.14, 0.2); }
    else if (i === 3) { k.S(0xa87848, 0.45, 0, 0.58, -0.05, 0.95, 0.9, 1.3); k.B(0xa87848, 0.42, 0.4, 0.55, 0, 0.98, 0.45); k.B(0x8a5f38, 0.34, 0.26, 0.14, 0, 0.92, 0.74); for (const s of [-1, 1]) { k.S(0x6a4528, 0.08, s * 0.16, 1.22, 0.3); k.S(0x1d1d1d, 0.045, s * 0.22, 1.06, 0.66); k.S(0x1d1d1d, 0.025, s * 0.08, 0.96, 0.82); } feet(0x6a4528, 0.25, 0.32); k.S(0xffa030, 0.12, 0, 1.3, 0.45); }
    else if (i === 4) { for (let j = 0; j < 14; j++) { const a = j * 2.4, y = (j / 14) * 0.5; k.S(0xfaf6ee, 0.2, Math.cos(a) * 0.27, 0.45 + y, Math.sin(a) * 0.38 - 0.08); } k.S(0xfaf6ee, 0.38, 0, 0.62, -0.05, 1, 1, 1.2); k.S(0x4a3a34, 0.24, 0, 0.92, 0.45, 0.9, 1.1, 0.9); k.S(0xfaf6ee, 0.15, 0, 1.17, 0.42); for (const s of [-1, 1]) k.S(0x4a3a34, 0.09, s * 0.29, 0.98, 0.4, 1.6, 0.6, 0.8); for (const s of [-1, 1]) { k.S(0xffffff, 0.055, s * 0.1, 0.97, 0.64); k.S(0x1d1d1d, 0.032, s * 0.1, 0.97, 0.69); } feet(0x4a3a34, 0.22, 0.26); }
    else if (i === 5) { k.S(0xf0a878, 0.42, -0.02, 0.6, -0.22, 1, 1, 0.9); for (let j = 0; j < 4; j++) k.O(0xd8785a, 0.34 - j * 0.08, 0.05, 0, 0.66 + j * 0.09, -0.26 - j * 0.04, PI / 2); k.K(0xd8785a, 0.14, 0.3, 0.02, 1.08, -0.34, 10, -0.25); k.S(0xf06a4a, 0.24, 0, 0.34, 0.24, 1.2, 0.8, 1); for (const s of [-1, 1]) { k.C(0xf06a4a, 0.035, 0.035, 0.28, s * 0.11, 0.6, 0.36, 6); k.S(0x1d1d1d, 0.065, s * 0.11, 0.76, 0.36); k.S(0xf06a4a, 0.13, s * 0.36, 0.3, 0.42, 1, 0.8, 1.2); for (let j = 0; j < 2; j++) k.C(0xd8503a, 0.035, 0.035, 0.3, s * (0.34 + j * 0.06), 0.14, 0.12 - j * 0.14, 6, 0, s * 0.7); } }
    else if (i === 6) { k.S(0x8a6a4a, 0.4, 0, 0.62, 0, 1, 1.25, 0.9); k.S(0xe8d4b0, 0.28, 0, 0.52, 0.18, 1, 1.2, 0.8); k.S(0x8a6a4a, 0.34, 0, 1.12, 0.08, 1.15, 0.95, 0.95); for (const s of [-1, 1]) { k.S(0xf4ead4, 0.15, s * 0.15, 1.16, 0.32); k.S(0x1d1d1d, 0.07, s * 0.15, 1.16, 0.46); k.K(0x6a4a30, 0.09, 0.24, s * 0.26, 1.46, 0.08, 4, -s * 0.4); k.S(0x6a4a30, 0.12, s * 0.38, 0.62, 0, 0.6, 2, 1.2); k.S(0xf0a030, 0.09, s * 0.14, 0.07, 0.18, 1, 0.5, 1.4); } k.K(0xf0a030, 0.07, 0.16, 0, 1.05, 0.46, 4, 0, PI * 0.65); }
    else { k.S(0x5ab850, 0.36, 0, 0.36, 0, 1.15, 0.8, 1.1); k.S(0xeaf6b8, 0.26, 0, 0.3, 0.2, 1, 0.8, 0.9); k.S(0x5ab850, 0.28, 0, 0.62, 0.22, 1.25, 0.8, 1); for (const s of [-1, 1]) { k.S(0x5ab850, 0.14, s * 0.19, 0.86, 0.26); k.S(0xffffff, 0.09, s * 0.19, 0.88, 0.36); k.S(0x1d1d1d, 0.05, s * 0.19, 0.88, 0.44); k.S(0x4a9a42, 0.16, s * 0.4, 0.2, -0.05, 0.8, 0.8, 1.6); k.S(0x4a9a42, 0.08, s * 0.22, 0.07, 0.34, 1.3, 0.5, 1.3); k.S(0xf48fb1, 0.05, s * 0.22, 0.61, 0.46); } k.B(0x2a6a2a, 0.24, 0.02, 0.02, 0, 0.57, 0.5); }
    return g;
  };

  LIST.forEach((o, i) => { o.shape = SHAPES[i]; });
  // 먼바다 섬(farlands.js)은 이 8곳 뒤에 이어 붙인다. 8번부터는 아래 함수들이 그쪽에 맡긴다.
  const far = typeof Farlands !== 'undefined' ? Farlands : require('./farlands.js');
  const OWN = LIST.length;
  LIST.push(...far.LIST);
  // ---------- 집 ----------
  const house = i => {
    const [wc, rc, roof] = LIST[i].house, out = new THREE.Group(), g = new THREE.Group(), k = kit(g);
    out.add(g); g.rotation.y = PI;
    k.B(0x8b8279, 3.9, 1.6, 3.2, 0, -0.75, 0);
    if (roof === 'dome') { k.C(wc, 1.9, 2, 2.4, 0, 1.2, 0, 16); k.S(0x2f3560, 2, 0, 2.4, 0, 1, 0.85, 1); for (let j = 0; j < 7; j++) star(k, Math.sin(j * 1.7) * 1.55, 3 + rnd(j) * 0.8, -Math.abs(Math.cos(j * 1.7)) * 1.55, 0.14); }
    else if (roof === 'shell') { k.C(wc, 1.8, 2, 2.2, 0, 1.1, 0, 14); for (let j = 0; j < 9; j++) k.S(j % 2 ? rc : 0xffd0c0, 0.75, Math.sin(j * PI / 8 - PI / 2) * 1.5, 2.3 + Math.cos(j * PI / 8 - PI / 2) * 1.1, 0, 0.55, 1.5, 2.2); }
    else { k.B(wc, 3.6, 2.6, 2.9, 0, 1.3, 0); const sl = Math.atan2(1.5, 2.1); for (const s of [-1, 1]) k.B(rc, 2.85, 0.24, 3.7, s * 1.05, 3.35, 0, 0, -s * sl); if (roof === 'tile') k.B(0x2a2f38, 0.4, 0.3, 3.9, 0, 4.15, 0); k.K(wc, 2.1, 1.4, 0, 3.2, 0, 4, 0); }
    const f = roof === 'dome' || roof === 'shell' ? -1.98 : -1.47;
    out.userData.door = [-0.5, 1.75, 0.1 - f]; // 문 바로 위
    k.B(0x5a3a22, 0.95, 1.6, 0.1, 0.5, 0.8, f); k.B(0xffe2a0, 0.8, 0.8, 0.1, -0.95, 1.5, f);
    if (i === 0) { for (let j = 0; j < 8; j++) k.S([0xe8334a, 0x8ad0b0, 0xffd84a][j % 3], 0.18, -1.6 + j * 0.46, 2.55, f - 0.1); cane(k, 1.9, 0, f, 0.45); cane(k, -2.3, 0, f, 0.45); }
    if (i === 2) clock(k, 0, 3.2, -1.75, 0.55);
    if (i === 3) tub(k, -2.8, 0, -1, 0.7);
    if (i === 4) { for (let j = 0; j < 4; j++) { const a = 0.5 + j * PI / 2; k.B(0xfff6e0, 0.35, 1.5, 0.06, Math.sin(a) * 0.8, 3.4 + Math.cos(a) * 0.8, -2.05, 0, -a); } k.S(0x5e3820, 0.16, 0, 3.4, -2.05); }
    if (i === 6) { books(k, -2.4, 0, -1.2, 5, 0.6); books(k, 2.4, 0, -1.4, 3, 0.6, 0.6); }
    if (i === 7) { for (const s of [-1, 1]) { k.S(0xd8362e, 0.28, s * 1.9, 2.1, -1.8, 1, 1.25, 1); lotus(k, s * 2.6, 0.05, -1.6, 0.8); } }
    return out;
  };

  // ---------- 섬 꾸미기 (지형물) ----------
  const spots = new Map();
  // 지형물 앞. turn 만큼 돌린 +z 쪽에서 다가간다.
  const spot = i => spots.get(i) || null;
  const decorate = (s, G, trunks, balls) => {
    const T = THREE, i = s.i - BASE, y = (x, z) => World.ground(s, s.x + x, s.z + z);
    // 땅 위의 묶음. solid > 0 이면 지나갈 수 없다.
    const node = (x, z, solid = 0, sink = 0, ry = 0) => {
      const g = solid ? new T.Group() : new T.Object3D(); if (solid) g.userData.r = solid;
      g.position.set(s.x + x, y(x, z) - sink, s.z + z); g.rotation.y = ry; G.add(g); return kit(g);
    };
    const feature = (x, z) => spots.set(s.i, { x: s.x + x, z: s.z + z, turn: PI });
    const scatter = (n, lo, hi, f, seed = 0) => {
      let m = 0;
      for (let t = 0; t < n * 12 && m < n; t++) {
        const a = rnd(t + seed + i) * 6.283, r = Math.sqrt(rnd(t * 3 + seed)) * s.r, x = Math.cos(a) * r, z = Math.sin(a) * r, e = World.inland(s, s.x + x, s.z + z);
        if (e > lo && e < hi && !(z < -s.r * 0.25 && Math.abs(x) < 12)) { f(x, z, m); m++; }
      }
    };
    const tree = (x, z, color, trunk = '#7a5638', tall = 1) => {
      const h = y(x, z), wx = s.x + x, wz = s.z + z;
      trunks.push([wx, h + 1.2 * tall, wz, tall, tall, tall, trunk]); balls.push([wx, h + 3.6 * tall, wz, 2 * tall, 1.8 * tall, 2 * tall, color]);
    };
    if (i === 0) {
      scatter(26, 0.15, 0.9, (x, z, m) => lollipop(node(x, z, 0.8), 0, 0, 0, [0xe8334a, 0x8ad0b0, 0xffb040, 0xc58ae0, 0xf28cab][m % 5], 0.8 + rnd(m) * 0.7));
      scatter(14, 0.15, 0.8, (x, z) => cane(node(x, z, 0.5), 0, 0, 0, 0.8), 7);
      scatter(30, 0.1, 0.9, (x, z, m) => node(x, z).S([0xff6a8a, 0x8ad0f0, 0xffd84a, 0xa0e080][m % 4], 0.9, 0, 0, 0, 1, 0.85, 1), 19);
      const x = 0.02 * s.r, z = 0.55 * s.r; lollipop(node(x, z, 2, 0.8), 0, 0, 0, 0xf28cab, 3.2); feature(x, z - 3);
    }
    if (i === 1) {
      scatter(30, 0.18, 0.95, (x, z, m) => tree(x, z, ['#34508a', '#4a3f8a', '#2a6a80'][m % 3], '#4a4060', 0.7 + rnd(m) * 0.5));
      scatter(40, 0.1, 0.9, (x, z, m) => star(node(x, z), 0, 1.2 + rnd(m) * 3, 0, 0.35), 5);
      const k = node(0, 0, 8.6);
      k.C(0xd8dcf0, 7, 8, 7, 0, 2.5, 0, 16); k.S(0x5a66a8, 7, 0, 6, 0, 1, 0.9, 1); k.C(0xc9ccd8, 1.1, 1.5, 9, 0, 11.5, -4, 12, -0.8); k.O(0xffe36a, 7.1, 0.25, 0, 6, 0, PI / 2); k.B(0x2a2f50, 2.4, 3.6, 0.3, 0, 1.6, -7.7); star(k, 0, 18, 0, 1.6);
      feature(0, -10);
    }
    if (i === 2) {
      scatter(34, 0.18, 0.95, (x, z, m) => tree(x, z, m % 2 ? '#6f9a55' : '#86ad4e', '#7a5638', 0.8));
      const k = node(0, 0, 6.4, 1);
      k.B(0xd9c49a, 8, 20, 8, 0, 10, 0); k.B(0xc4a878, 9.4, 1, 9.4, 0, 20.4, 0); k.B(0xd9c49a, 7, 7, 7, 0, 24, 0); clock(k, 0, 24, -3.65, 3); k.K(0x8a3f30, 6, 8, 0, 31.5, 0, 4); k.B(0x5a3a22, 2.6, 4.4, 0.3, 0, 2.6, -4.1); for (const h of [9, 15]) k.B(0xffe2a0, 1.6, 2.4, 0.3, 0, h, -4.1); k.S(0xf0c040, 1, 0, 36, 0);
      feature(0, -8);
    }
    if (i === 3) {
      scatter(28, 0.3, 0.95, (x, z, m) => tree(x, z, m % 3 ? '#5f8f58' : '#d87a40', '#6b4c38', 0.8));
      [[-10, -6, 6], [5, 2, 5], [-2, 12, 4.4], [12, -12, 3.6]].forEach(([px, pz, r], n) => {
        const k = node(px, pz, r + 0.4);
        for (let j = 0; j < 16; j++) k.R(j % 2 ? 0x8b8279 : 0xa89c90, Math.cos(j * 0.393) * r, 0.3, Math.sin(j * 0.393) * r, 1.3, 1, 1.3);
        k.C(0x8fd8d8, r, r, 1.2, 0, 0.1, 0, 24); for (let j = 0; j < 6; j++) k.G(0xffffff, 0.9 + j * 0.45, Math.sin(j * 2.4) * 1.5, 2.5 + j * 2, Math.cos(j * 2.4) * 1.5, 0.28);
        if (!n) feature(px, pz - r - 2);
      });
    }
    if (i === 4) {
      scatter(160, 0.12, 0.85, (x, z) => { const k = node(x, z); k.C(0xc9a840, 0.06, 0.1, 1.4, 0, 0.7, 0, 5); k.S(0xf0c850, 0.3, 0, 1.5, 0, 0.7, 1.6, 0.7); });
      [[0, -0.14, 2, 1.0, 0.4], [-0.82, 0.22, 1.4, 0.9, 1.1], [0.82, 0.22, 1.4, 0.9, 0.1]].forEach(([u, v, sc, pad, turn]) => windmill(node(u * s.r, v * s.r, 2.4 * sc + pad, 0.5), 0, 0, 0, sc, turn));
      scatter(8, 0.3, 0.9, (x, z) => tree(x, z, '#6fa04a'), 41);
      feature(0, -0.14 * s.r - 7.5);
    }
    if (i === 5) {
      scatter(34, 0.12, 0.9, (x, z, m) => coral(node(x, z, 0.8, 0.2), 0, 0, 0, [0xf08070, 0xf7a0c0, 0xffa050, 0xc58ae0, 0x50c0c0][m % 5], 0.9 + rnd(m) * 0.9));
      scatter(30, 0.08, 0.9, (x, z, m) => node(x, z).R(m % 2 ? 0xf6d0c0 : 0xfff0e0, 0, 0, 0, 0.6, 0.4, 0.6), 11);
      const bz = 0.82 * s.r, k = node(0, bz, 6);
      feature(0, bz - 7.5);
      // 큰 조개: 아래 껍데기에 진주가 담겨 있고, 윗껍데기는 뒤 경첩으로 앞쪽(나)을 향해 벌어진다
      const lam = c => new T.MeshLambertMaterial({ color: c, emissive: 0x4a2432, flatShading: true, side: T.DoubleSide });
      const RX = 4.2, RZ = 3.3, HIGH = 1.5;
      // 껍데기 한 짝: 부채살 골과 물결 가장자리. up = 1 윗짝, -1 아랫짝
      const half = (p, up, deep, y0, z, live) => {
        const add = (geo, c, x, y, mz, f) => { const m = new T.Mesh(geo, lam(c)); m.position.set(x, y, mz); if (f) f(m); if (live) m.userData.live = true; p.add(m); };
        const geo = new T.SphereGeometry(1, 36, 7, 0, PI * 2, up > 0 ? 0 : PI / 2, PI / 2), v = geo.attributes.position;
        for (let j = 0; j < v.count; j++) { // 부챗살처럼 골을 낸다
          const x = v.getX(j), y = v.getY(j), zz = v.getZ(j), flat = Math.hypot(x, zz), f = 1 + 0.07 * Math.abs(Math.sin(Math.atan2(x, zz - 1) * 14)) * Math.min(1, flat * 1.5);
          v.setXYZ(j, x * f, y * f, zz * f);
        }
        geo.computeVertexNormals();
        add(geo, 0xf29fba, 0, y0, z, m => m.scale.set(RX, deep, RZ));
        for (let j = 0; j < 30; j++) { const a = j * PI / 15; add(new T.SphereGeometry(0.3, 8, 6), j % 2 ? 0xfff0f4 : 0xffd3e0, Math.sin(a) * RX, y0, z + Math.cos(a) * RZ, m => m.scale.y = 0.6); }
      };
      half(k.g, -1, HIGH - 0.1, HIGH, 0, false);
      k.C(0xffe8ef, 3.3, 2.6, 0.3, 0, HIGH - 0.55, 0, 28); // 속살
      k.S(0xfdfbff, 1.15, 0, HIGH + 0.55, -0.3);
      const lid = new T.Group(); lid.position.set(0, HIGH + 0.1, RZ); lid.rotation.x = 0.2; k.g.add(lid);
      half(lid, 1, 2.1, 0, -RZ, true);
      lid.userData.tag = 'clamLid';
    }
    if (i === 6) {
      scatter(36, 0.18, 0.95, (x, z, m) => tree(x, z, m % 2 ? '#5a9150' : '#86ad4e'));
      const lx = -0.55 * s.r, lz = 0.1 * s.r, q = kit(node(lx, lz, 9.5, 0.5).group(0, 0, 0, 0, 0.85));
      if (typeof Huts !== 'undefined') Huts.register(Huts.LIBRARY, s.x + lx, s.z + lz, PI, 10.8); // 기둥 사이 문으로 들어간다
      q.B(0xe8d8b8, 18, 9, 11, 0, 3.5, 2); q.B(0xc4a878, 20, 1, 13, 0, 8.4, 2); q.K(0x8a3f30, 13, 6, 0, 11.8, 2, 4, 0); for (let j = -3; j <= 3; j += 2) q.C(0xfaf4e4, 0.6, 0.7, 7.4, j * 2.6, 3.2, -4.4, 12); q.B(0x5a3a22, 3, 4.6, 0.3, 0, 1.8, -3.6); for (const wx of [-5.6, 5.6]) q.B(0xffe2a0, 2.4, 3, 0.3, wx, 3.6, -3.6);
      [[0.42, -0.1, 7, 2.6], [0.75, 0.3, 5, 2.6], [0.5, 0.42, 4, 2]].forEach(([u, v, n, sc], j) => { books(node(u * s.r, v * s.r, sc * 1.1, 0.2), 0, 0, 0, n, sc); if (!j) feature(u * s.r, v * s.r - sc * 1.1 - 2); });
      for (let j = -7; j <= 7; j++) node(0, j * 0.1 * s.r).B(0x8a3f4a, 1.6, 0.6, 0.1 * s.r + 0.2, 0, 0.2, 0);
    }
    if (i === 7) {
      scatter(16, 0.3, 0.95, (x, z, m) => { if (Math.hypot(x, z) > 18) tree(x, z, m % 2 ? '#6fa04a' : '#9ab868', '#7a5638', 0.9); });
      const k = node(0, 0, 9.6, -0.5);
      k.g.userData.pavilion = 1.95; k.C(0x5ab0b8, 9.6, 9.6, 1.6, 0, -0.7, 0, 32); for (let j = 0; j < 30; j++) { const a = j * 2.4, r = 6 + rnd(j) * 3; lotus(k, Math.cos(a) * r, 0.2, Math.sin(a) * r, 1 + rnd(j + 4), j % 3 ? 0xf48fb1 : 0xfff0f4); }
      k.C(0xc9b46a, 5, 5.4, 1.2, 0, 0.4, 0, 6); for (let j = 0; j < 6; j++) k.C(0xc4432f, 0.35, 0.35, 5, Math.cos(j * 1.047) * 4.3, 3.4, Math.sin(j * 1.047) * 4.3, 8); k.K(0x2a6a5a, 7, 3.4, 0, 7.4, 0, 6); k.S(0xf0c040, 0.6, 0, 9.4, 0);
      for (let j = 0; j < 8; j++) k.B(0x9a5f35, 2.6, 0.3, 2.2, 0, 0.7 + Math.sin(j / 7 * PI) * 1.2, -5.5 - j * 2);
      feature(0, -13);
    }
  };

  // 같은 색 조각을 하나로 합쳐 그리는 횟수를 줄인다
  const merge = (G, keep) => { // keep: 따로 남길 조각
    const T = THREE, kinds = new Map();
    G.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(G.matrixWorld).invert(), list = [];
    const walk = o => { for (const c of [...o.children]) { if (c.userData.keep) continue; if (c.isMesh) { if (!(keep && keep(c))) list.push(c); } else walk(c); } };
    walk(G);
    for (const m of list) {
      const a = m.material, key = [a.type, a.color.getHex(), a.opacity, a.transparent, a.depthWrite].join();
      if (!kinds.has(key)) kinds.set(key, []);
      kinds.get(key).push(m);
    }
    for (const same of kinds.values()) {
      const pos = [], nor = [];
      for (const m of same) {
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
        for (const v of g.attributes.position.array) pos.push(v);
        for (const v of g.attributes.normal.array) nor.push(v);
        g.dispose(); m.geometry.dispose(); m.removeFromParent();
      }
      const all = new T.BufferGeometry();
      all.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); all.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      same.slice(1).forEach(m => m.material.dispose());
      G.add(new T.Mesh(all, same[0].material));
    }
    return G;
  };

  // ---------- 집 안 ----------
  const room = (i, keep) => {
    const g = new THREE.Group(), k = kit(g);
    const floor = c => k.B(c, 8.6, 0.3, 7, 0, -0.15, 0);
    const walls = (c, h = 3.4) => { k.B(c, 8.6, h, 0.2, 0, h / 2, -3.5); k.B(c, 0.2, h, 7, -4.3, h / 2, 0); };
    const disc = (c, r = 4.3) => k.C(c, r, r, 0.3, 0, -0.15, 0, 40);
    const curve = (c, r, h, n = 18, f) => { for (let j = 0; j < n; j++) { const a = PI * 0.6 + j / (n - 1) * PI * 1.25; k.B(typeof c === 'function' ? c(j) : c, r * 0.25, h, 0.22, Math.sin(a) * r, h / 2, Math.cos(a) * r, a); f && f(j, a); } };
    const bed = (x, z, frame, quilt) => { k.B(frame, 1.5, 0.5, 2.3, x, 0.25, z); k.B(quilt, 1.4, 0.18, 1.7, x, 0.58, z + 0.25); k.B(0xfff8ec, 1.1, 0.22, 0.45, x, 0.6, z - 0.85); };
    const table = (x, z, c, r = 0.8) => { k.C(c, r, r, 0.14, x, 0.75, z, 20); k.C(c, 0.14, 0.2, 0.75, x, 0.37, z, 8); };
    if (i === 0) { floor(0xf7d9a8); for (let a = 0; a < 8; a++) for (let b = 0; b < 6; b++) if ((a + b) % 2) k.B(0xf2b6c8, 1.06, 0.02, 1.14, -3.75 + a * 1.07, 0.01, -2.9 + b * 1.16); walls(0xc98a54); for (let j = 0; j < 17; j++) k.S(0xfff6ee, 0.24, -4 + j * 0.5, 3.45, -3.45); for (let j = 0; j < 14; j++) k.S(0xfff6ee, 0.24, -4.25, 3.45, -3.2 + j * 0.5);
      bed(-3, -1.8, 0x8a5a34, 0xf28cab); for (let j = 0; j < 3; j++) k.S(0xe8334a, 0.13, -3 + j * 0.4 - 0.4, 0.75, -1.5); table(0.4, -0.6, 0xfff0e0, 1); k.C(0xf7c8d8, 0.5, 0.55, 0.4, 0.4, 1.02, -0.6); k.C(0xfff6ee, 0.35, 0.4, 0.3, 0.4, 1.36, -0.6); k.S(0xe8334a, 0.14, 0.4, 1.62, -0.6); k.B(0x8a4a34, 1.8, 2.2, 0.9, 2.8, 1.1, -3); k.B(0x2a1810, 1, 0.8, 0.1, 2.8, 0.7, -2.5); k.G(0xff8a30, 0.28, 2.8, 0.55, -2.5); for (let j = 0; j < 3; j++) { k.C(0xbfe8f0, 0.3, 0.3, 0.55, -1.5 + j * 0.8, 1.9, -3.25); k.S([0xff6a8a, 0xffd84a, 0xa0e080][j], 0.22, -1.5 + j * 0.8, 1.9, -3.25); } k.B(0x8a5a34, 2.6, 0.12, 0.5, -0.7, 1.55, -3.3); lollipop(k, -3.6, 0, 1.6, 0x8ad0b0, 0.55); }
    if (i === 1) { disc(0x2f3560); curve(0x3a427a, 4.3, 3.6, 20, (j, a) => { if (j % 2) star(k, Math.sin(a) * 4.1, 2 + rnd(j) * 1.4, Math.cos(a) * 4.1, 0.14); }); k.O(0xffe36a, 2.6, 0.05, 0, 0.03, 0, PI / 2);
      k.C(0x8a90a8, 0.5, 0.7, 0.9, 0.2, 0.45, -2); k.C(0xd9a02e, 0.28, 0.42, 2.8, 0.2, 1.8, -2.3, 14, -0.75); bed(-2.6, -0.6, 0x4a5090, 0x2f3a80); star(k, -2.6, 0.85, -0.2, 0.3); table(2.3, -0.8, 0x6a5a9a); k.S(0x2a6ab0, 0.45, 2.3, 1.4, -0.8); k.O(0xd9a02e, 0.55, 0.04, 2.3, 1.4, -0.8, 1.1); for (let j = 0; j < 5; j++) { k.C(0xc9ccd8, 0.01, 0.01, 1.2, -2 + j, 3.4 - rnd(j) * 0.3, -1 + rnd(j + 2), 4); star(k, -2 + j, 2.75 - rnd(j) * 0.3, -1 + rnd(j + 2), 0.2); } k.S(0x8a6ac0, 0.5, 2.6, 0.28, 1.2, 1.2, 0.5, 1.2); }
    if (i === 2) { floor(0x9a7048); walls(0xc9a878, 4); clock(kit(k.group(-1.4, 2.9, -3.32, PI)), 0, 0, 0, 0.95); gear(k, 0xd9a02e, 1.3, 2.6, -3.3, 0.8); gear(k, 0xb8862e, 2.45, 1.8, -3.3, 0.55); gear(k, 0xd9a02e, 3.2, 2.7, -3.3, 0.4);
      k.B(0x6a4a36, 0.8, 2.8, 0.7, -3.6, 1.4, -2.4); clock(kit(k.group(-3.6, 2.3, -2.02, PI)), 0, 0, 0, 0.3); k.S(0xf0c040, 0.18, -3.6, 0.9, -2.75); k.B(0x8a5a34, 2.6, 0.16, 1.1, 1.6, 0.9, -1.6); for (const x of [0.5, 2.7]) k.B(0x5e3820, 0.16, 0.9, 0.9, x, 0.45, -1.6); for (let j = 0; j < 4; j++) gear(k, 0xd9a02e, 0.9 + j * 0.5, 1.15, -1.6, 0.14); bed(-2.8, 0.8, 0x6a4a36, 0x8a3f30); table(1.8, 1.2, 0xb08050, 0.6); k.C(0xfff6e0, 0.18, 0.14, 0.25, 1.8, 0.95, 1.2); k.C(0x5e3820, 0.45, 0.45, 0.45, 0.6, 0.22, 1.4); }
    if (i === 3) { floor(0xb89870); walls(0x8a6a4a, 2.8); for (let j = 0; j < 14; j++) k.B(0x6b4c38, 0.12, 2.8, 0.06, -4 + j * 0.62, 1.4, -3.38);
      k.B(0x8b8279, 4.2, 0.7, 2.8, 1.6, 0.35, -1.6); k.B(0x8fd8d8, 3.7, 0.06, 2.3, 1.6, 0.72, -1.6); for (let j = 0; j < 8; j++) k.G(0xffffff, 0.22 + rnd(j) * 0.2, 0.2 + rnd(j + 1) * 3, 1.1 + rnd(j) * 1.4, -2.3 + rnd(j + 2) * 1.4, 0.3); k.S(0xffd84a, 0.2, 1, 0.82, -1.2); k.S(0xffa030, 0.09, 1.12, 0.96, -1.1);
      k.B(0xd8412f, 1.6, 1.1, 0.06, -1.9, 2, -3.36); k.B(0xfff6e0, 0.7, 0.7, 0.07, -1.9, 2, -3.34); k.B(0x9a7048, 0.7, 0.5, 2.6, -3.7, 0.25, -0.4); for (let j = 0; j < 3; j++) k.C(0xfff6e0, 0.22, 0.22, 0.55, -3.7, 0.68, -1.2 + j * 0.8, 10, PI / 2); table(-1.8, 1.2, 0x8a5a34, 0.65); for (let j = 0; j < 3; j++) k.S(0xfff4e0, 0.14, -2 + j * 0.2, 0.96, 1.2, 1, 1.25, 1); k.C(0x9a7048, 0.45, 0.38, 0.6, 2.8, 0.3, 1.4); }
    if (i === 4) { disc(0xc9a878); curve(0xf2eadc, 4.3, 3.4); for (let j = 0; j < 3; j++) k.C(0x8a5a34, 0.2, 0.2, 5, -0.5 + j * 0.01, 3.6 + j * 0.01, -3 + j * 0.8, 8, 0, PI / 2);
      k.C(0x8b8279, 1.2, 1.3, 0.55, 1.4, 0.28, -1.6, 18); k.C(0xa89c90, 1.05, 1.05, 0.4, 1.4, 0.76, -1.6, 18); k.C(0x6b4a2a, 0.14, 0.14, 2.8, 1.4, 2.2, -1.6, 8); gear(k, 0x8a5a34, 1.4, 3.1, -2.2, 0.7);
      bed(-2.7, -1.2, 0xb08050, 0x5a86b8); for (const [x, z, s] of [[-0.6, -3.2, 1], [0.2, -2.9, 0.8], [3.2, -0.2, 0.9]]) { k.S(0xe8dcc0, 0.5 * s, x, 0.45 * s, z, 1, 1.2, 1); k.C(0xc9b48a, 0.18 * s, 0.26 * s, 0.25, x, 1.05 * s, z, 8); } table(-1.2, 1.2, 0x9a7048); k.S(0xd9a860, 0.4, -1.2, 1, 1.2, 1.4, 0.7, 0.9); for (let j = 0; j < 8; j++) k.C(0xf0c850, 0.03, 0.03, 1.4, 3.4 + rnd(j) * 0.3, 0.7, 1.2 + rnd(j + 1) * 0.4, 4, rnd(j) * 0.2); }
    if (i === 5) { disc(0xfbe8d0); curve(j => (j % 2 ? 0xf6c8b8 : 0xfbd8c8), 4.3, 2.6, 22, (j, a) => k.S(j % 2 ? 0xf6c8b8 : 0xfbd8c8, 0.55, Math.sin(a) * 4.3, 2.6, Math.cos(a) * 4.3, 1, 1.1, 1));
      for (let j = 0; j < 9; j++) { const a = j * PI / 8 - PI / 2; k.S(j % 2 ? 0xf7a0c0 : 0xffc8da, 0.6, -2.3 + Math.sin(a) * 1.1, 0.6 + Math.cos(a) * 1.1, -2.6, 0.5, 1.6, 0.5); } k.S(0xfff0f6, 1, -2.3, 0.35, -1.7, 1.2, 0.35, 1); k.S(0xfdfbff, 0.3, -2.3, 0.8, -2.2);
      coral(k, 3, 0, -2, 0xf08070, 0.75); coral(k, -3.6, 0, 0.6, 0x50c0c0, 0.6); table(0.8, -0.6, 0xffd0c0, 0.9); k.S(0xfdfbff, 0.22, 0.8, 1.05, -0.6); k.S(0x3a90a0, 0.5, 2.4, 0.3, 0.8, 1.2, 0.55, 1.2); k.C(0xbfe8f0, 0.75, 0.55, 1.1, 1.2, 0.75, -3, 20); for (let j = 0; j < 4; j++) k.S([0xffa030, 0xf08070][j % 2], 0.13, 0.9 + j * 0.22, 0.6 + rnd(j) * 0.5, -2.4, 1.5, 0.8, 0.6); }
    if (i === 6) { floor(0x7a5238); k.B(0x8a3f4a, 4.6, 0.02, 3.6, 0.3, 0.02, 0.2); walls(0x5a3a30, 4.4);
      const shelf = (x, z, ry) => { const s = kit(k.group(x, 0, z, ry)); s.B(0x8a5a34, 2.6, 4, 0.5, 0, 2, 0); for (let r = 0; r < 4; r++) for (let j = 0; j < 11; j++) s.B([0xb8323a, 0x2f6f9a, 0x4a8a5a, 0xd9a02e, 0x7a4a9a, 0xfaf0d8][(j * 5 + r * 3) % 6], 0.17, 0.6 + rnd(j + r * 11) * 0.2, 0.2, -1.1 + j * 0.22, 0.55 + r * 0.95, 0.24); };
      shelf(-2.6, -3.15, 0); shelf(0.1, -3.15, 0); shelf(2.8, -3.15, 0); shelf(-3.95, -0.8, PI / 2); for (let j = 0; j < 8; j++) k.B(0x9a7048, 0.9, 0.08, 0.1, -3.4, 0.4 + j * 0.45, 1.2); for (const z of [0.8, 1.6]) k.B(0x9a7048, 0.08, 4, 0.08, -3.4 - (z > 1 ? 0 : 0), 2, z);
      table(1, -0.4, 0x8a5a34, 1); k.B(0xfaf0d8, 0.9, 0.08, 0.6, 1, 0.86, -0.4, 0.2); k.C(0x2a6a4a, 0.15, 0.3, 0.3, 1.6, 1.35, -0.6); k.G(0xffe2a0, 0.14, 1.6, 1.2, -0.6); k.S(0x2f5f8a, 0.7, -0.7, 0.45, 0.4, 1, 0.7, 1); k.B(0x2f5f8a, 1.2, 1.2, 0.3, -0.7, 0.9, -0.05); books(k, 2.8, 0, 1.2, 6, 0.6); }
    if (i === 7) { floor(0x9a5f35); for (const [x, z] of [[-4.1, -3.3], [0, -3.3], [4.1, -3.3], [-4.1, 0], [-4.1, 3.3]]) k.C(0xc4432f, 0.2, 0.2, 3.4, x, 1.7, z, 10); k.B(0x2a6a5a, 8.8, 0.35, 0.5, 0, 3.5, -3.3); k.B(0x2a6a5a, 0.5, 0.35, 7.2, -4.1, 3.5, 0); for (let j = 0; j < 20; j++) { k.B(0xc4432f, 0.08, 0.7, 0.08, -3.9 + j * 0.41, 0.35, -3.3); k.B(0xc4432f, 0.08, 0.7, 0.08, -4.1, 0.35, -3.1 + j * 0.33); } k.B(0xc4432f, 8.4, 0.1, 0.14, 0, 0.74, -3.3); k.B(0xc4432f, 0.14, 0.1, 6.8, -4.1, 0.74, 0);
      k.C(0x5ab0b8, 3.6, 3.6, 0.04, -1, -0.28, -6.4, 24); for (let j = 0; j < 7; j++) lotus(k, -3 + j * 1.1, -0.2, -4.6 - rnd(j), 0.8);
      table(0.2, -0.6, 0x8a3f30, 0.9); k.C(0xf4f0e4, 0.2, 0.16, 0.3, 0, 0.97, -0.6); for (let j = 0; j < 2; j++) k.C(0xf4f0e4, 0.11, 0.09, 0.14, 0.45 + j * 0.25, 0.89, -0.4); for (const x of [-1.2, 1.6]) k.C(0xf48fb1, 0.5, 0.5, 0.18, x, 0.09, -0.4, 18); bed(2.9, -1.6, 0xc4432f, 0x6a9a8a); for (const x of [-3, 3]) { k.C(0x2a2018, 0.01, 0.01, 0.5, x, 3.1, -3.2, 4); k.S(0xd8362e, 0.3, x, 2.65, -3.2, 1, 1.2, 1); } k.B(0x6b4a2a, 2, 0.14, 0.5, -2.6, 0.4, 0.9, 1.3); }
    g.userData.parts = {}; return merge(g, keep);
  };

  // ---------- 비밀 공간의 걷는 길 ----------
  const MAZE = ['###########', '#    #   X#', '# ## # ####', '# #  #    #', '# # #### ##', '# #    #  #', '# #### ## #', '#    #    #', '#### # ## #', '#      #  #', '##### #####'];
  const cell = (c, r) => [-4.9 + c * 0.98, 0, -4.9 + r * 0.98];
  // 미로의 입구(아래 뚫린 곳)에서 X 까지
  const solve = () => {
    const start = [MAZE[10].indexOf(' '), 10], seen = new Map([[start.join(), null]]), queue = [start];
    for (let n = 0; n < queue.length; n++) {
      const [c, r] = queue[n];
      if (MAZE[r][c] === 'X') { const out = []; for (let q = queue[n]; q; q = seen.get(q.join())) out.unshift(cell(...q)); return out; }
      for (const [a, b] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) if (MAZE[b] && MAZE[b][a] && MAZE[b][a] !== '#' && !seen.has(`${a},${b}`)) { seen.set(`${a},${b}`, [c, r]); queue.push([a, b]); }
    }
    return [];
  };
  const page = x => Math.sin(PI * (0.08 + Math.max(0, Math.abs(x) - 0.3) / 0.56 / 10 * 0.8)) * 0.75;
  // 바닥의 점들. 첫 점이 나가는 발판, 마지막 점이 아이템 곁이다.
  const track = i => {
    if (i >= OWN) return far.track(i - OWN);
    if (i === 0) return [[0.6, 0, 3], ...[...Array(14)].map((_, j) => { const a = 0.2 + j * 0.45; return [Math.sin(a) * 3, 0.42 + j * 0.42, -1 + Math.cos(a) * 3]; }), [0, 6.4, 0.5]];
    if (i === 1) return [[-4, 0.48, 3.6], [-2.2, 0.88, 2.2], [0, 1.28, 2.6], [2.2, 1.78, 1.4], [1.4, 2.28, -0.8], [-1, 2.78, -1.2], [-2.6, 3.38, -3], [-0.4, 3.98, -4], [1.6, 4.58, -3.6]];
    if (i === 2) return [[-2, 0, 1], [-4.2, 0, 0.45], [-4.2, 2.55, 0.3], [-2, 2.55, -0.4], [-0.4, 2.55, 0.3], [-0.4, 4.55, 0.3], [1, 4.55, 0.3], [1, 6.55, 0.3], [-2.2, 6.55, -0.5]];
    if (i === 3) return [...[...Array(17)].map((_, j) => { const t = j / 16; return [Math.sin(t * PI * 2) * 1.8, Math.sin(t * PI) * 1.1 + 0.11, 5 - t * 8.4]; }), [0, 0.2, -3.8]];
    if (i === 4) return solve();
    if (i === 5) {
      const c = Math.cos(0.35), q = Math.sin(0.35);
      return [[-1, -0.35, 4.2], [-1, 1.05, 1.7], [-1, 1.05, 0.8], [1.4, 1.05, 0.8], [2.4, 1.05, 0.95]].map(([x, y, z]) => [x * c + z * q, y, -x * q + z * c]);
    }
    if (i === 6) return [[-4.5, page(4.5), 3.1], [1.5, 0.8, 1.9], [0, 0.8, 1.2], [-1.4, page(-1.4), 0.7], [-2.2, page(-2.2), 0.4]];
    return [[-3.8, 0.17, 4.2], [-1.4, 0.17, 3], [-3, 0.17, 1], [-0.8, 0.17, -0.4], [-2.4, 0.17, -2.4], [0.2, 0.17, -3.4], [1, 0.22, -2.8]];
  };
  // 걷는 길을 0.2 간격의 점으로 잘게 나눈다. stops[k] 는 k번째 꺾이는 점의 번호.
  const walkway = i => {
    const t = track(i), out = [t[0]], stops = [0];
    for (let n = 1; n < t.length; n++) {
      const a = t[n - 1], b = t[n], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.max(1, Math.ceil(len / 0.2));
      for (let j = 1; j <= m; j++) out.push([0, 1, 2].map(c => a[c] + (b[c] - a[c]) * j / m));
      stops.push(out.length - 1);
    }
    return { points: out.map(([x, y, z]) => ({ x, y, z })), stops };
  };
  // 아이템이 떠 있는 곳
  const LOOTS = [[0, 6.8, -1], [2.4, 5.7, -3.6], [-2.8, 7.2, -0.8], [0, 0.75, -4.4], [3.92, 1.75, -3.92], [1.43, 2.4, -1.6], [-2.2, 1.9, -0.6], [2.8, 1.55, -2.6]];
  // 비밀 공간에서 눌러 보는 것. at 보이는 곳, s 걸어가 서는 길의 점
  const TOUCH = [
    { at: [3, 1.4, -0.94], s: 4, say: '마카롱 한 입, 바삭하고 달콤해요' }, { at: [-5, 4.6, -4], s: 6, say: '고리별에 소원을 빌었어요' },
    { at: [2.4, 1.6, -1.6], s: 0, say: '톱니바퀴가 드르륵 돌아가요' }, { at: [1.2, 2.2, 0.2], s: 9, say: '다리 등불이 환해졌어요' },
    { at: [0, 2.4, -0.98], s: 11, say: '허수아비가 모자를 까딱해요' }, { at: [-3.2, 3, 1], s: 2, say: '물고기들이 먹이를 먹으러 모였어요' },
    { at: [1.5, 3.6, 0], s: 1, say: '큰 책장을 넘기면 종이 성이 일어서요' }, { at: [-3, 0.6, -2.4], s: 4, say: '연꽃등이 물 위를 둥실 떠가요' },
  ];
  // 화면에 담을 범위
  const VIEWS = [
    { y: [0, 7.6], x: [-5, 5], z: [-4.5, 4.5] }, { y: [0, 6.6], x: [-6.2, 5.6], z: [-4.6, 4.4] }, { y: [0, 9], x: [-5.6, 5.6], z: [-2, 2] }, { y: [-1, 3.8], x: [-5.4, 5.4], z: [-5.4, 5.4] },
    { y: [0, 3], x: [-6, 5.4], z: [-5.4, 5.6] }, { y: [-0.4, 5.6], x: [-5.6, 5.6], z: [-3.6, 4.6] }, { y: [0, 5], x: [-6, 6], z: [-4.2, 4.2] }, { y: [0, 5.2], x: [-5.4, 5.6], z: [-5, 5] },
  ];

  // ---------- 비밀 공간 ----------
  const space = (i, keep) => {
    const g = new THREE.Group(), k = kit(g), held = new THREE.Group(), item = kit(held);
    held.userData.keep = true; g.add(held); g.userData.loot = held;
    const loot = (x, y, z) => item.G(0xfff6c0, 0.85, x, y, z, 0.25);
    const candy = [0xff6a8a, 0x8ad0f0, 0xffd84a, 0xa0e080, 0xc58ae0];
    if (i === 0) { // 올라가는 구조: 마카롱 계단을 빙글빙글 올라 탑 꼭대기
      k.C(0xfff0e0, 6, 6.2, 0.4, 0, -0.2, 0, 40); k.C(0xd9975a, 1.3, 1.6, 6, 0, 3, -1, 16); for (let j = 0; j < 6; j++) k.O(0xfff6ee, 1.55 - j * 0.05, 0.16, 0, 0.6 + j, -1, PI / 2);
      for (let j = 0; j < 14; j++) { const a = 0.2 + j * 0.45, x = Math.sin(a) * 3, z = -1 + Math.cos(a) * 3, y = 0.3 + j * 0.42; const q = j === 3 ? kit(k.group(x, y, z)) : k, [ox, oy, oz] = j === 3 ? [0, 0, 0] : [x, y, z];
        q.C(candy[j % 5], 0.75, 0.75, 0.24, ox, oy, oz, 18); q.C(0xfff6ee, 0.68, 0.68, 0.14, ox, oy - 0.18, oz, 18); q.C(candy[j % 5], 0.75, 0.75, 0.2, ox, oy - 0.34, oz, 18);
        if (j === 3) { Object.assign(q.g.userData, { tag: 'whole', keep: true }); const b = k.group(x, y, z); Object.assign(b.userData, { tag: 'bitten', keep: true }); b.visible = false; b.rotation.y = -2.5;
          for (const [c, r, h, dy] of [[candy[j % 5], 0.75, 0.24, 0], [0xfff6ee, 0.68, 0.14, -0.18], [candy[j % 5], 0.75, 0.2, -0.34]]) b.add(bitten(c, r, h, dy)); } }
      k.C(0xf28cab, 2, 1.4, 0.4, 0, 6.2, -1, 20); item.C(0xbfe8f0, 0.36, 0.36, 0.75, 0, 6.8, -1, 14); for (let j = 0; j < 6; j++) star(item, Math.sin(j * 2) * 0.18, 6.55 + j * 0.1, -0.62, 0.11, candy[j % 3]); item.C(0xf28cab, 0.4, 0.4, 0.16, 0, 7.25, -1, 14); loot(0, 6.9, -1);
      lollipop(k, -4.2, 0, -0.5, 0xe8334a, 1); cane(k, 4, 0, -2, 0.8); }
    if (i === 1) { // 바닥이 없는 구조: 밤하늘에 떠 있는 별 징검다리
      const path = [[-4, 0.2, 3.6], [-2.2, 0.6, 2.2], [0, 1, 2.6], [2.2, 1.5, 1.4], [1.4, 2, -0.8], [-1, 2.5, -1.2], [-2.6, 3.1, -3], [-0.4, 3.7, -4], [2.4, 4.3, -3.6]];
      path.forEach(([x, y, z], j) => { const last = j === path.length - 1, r = last ? 1.6 : 0.8; k.C(0x8d8fb8, r, r * 0.3, 0.5, x, y, z, 5); k.C(0xffe36a, r * 0.8, r * 0.8, 0.08, x, y + 0.28, z, 5); if (j) { const [px, py, pz] = path[j - 1]; for (let q = 1; q < 6; q++) k.G(0xbfc8ff, 0.07, px + (x - px) * q / 6, py + (y - py) * q / 6 + 0.3, pz + (z - pz) * q / 6); } });
      star(item, 2.4, 5.7, -3.6, 0.8); loot(2.4, 5.7, -3.6);
      for (let j = 0; j < 70; j++) star(k, -8 + rnd(j) * 16, -2 + rnd(j + 1) * 10, -6 - rnd(j + 2) * 3, 0.08 + rnd(j + 3) * 0.14);
      const planet = kit(k.group(-5, 4.6, -4)); Object.assign(planet.g.userData, { tag: 'planet', keep: true }); planet.S(0xf2d0a0, 1.4, 0, 0, 0); const ring = planet.group(0, 0, 0); ring.userData.tag = 'ring'; kit(ring).O(0xc58ae0, 2.2, 0.14, 0, 0, 0, 1.2); kit(ring).S(0xfff2a8, 0.26, 2.2, 0, 0); k.G(0xfff6d0, 0.9, 5.2, 1.2, -4); }
    if (i === 2) { // 세워 놓은 구조: 거대한 벽시계 속, 층층이 선 발판과 사다리
      k.B(0x6a4a36, 11, 0.4, 4, 0, -0.2, 0); k.B(0x7a5a3a, 11, 9, 0.3, 0, 4.5, -2);
      for (const [x, y, w] of [[-3, 2.4, 4], [2.6, 4.4, 4.4], [-2, 6.4, 4]]) { k.B(0xb08050, w, 0.3, 2.2, x, y, -0.8); for (const s of [-1, 1]) k.B(0x5e3820, 0.2, 0.9, 0.2, x + s * (w / 2 - 0.2), y - 0.55, -1.6, 0, s * 0.6); }
      for (const [x, y0, y1] of [[-4.2, 0, 2.4], [-0.4, 2.4, 4.4], [1, 4.4, 6.4]]) { for (const s of [-0.35, 0.35]) k.B(0xd9a02e, 0.1, y1 - y0 + 0.8, 0.1, x + s, (y0 + y1) / 2 + 0.3, 0.2); for (let h = y0 + 0.3; h < y1 + 0.5; h += 0.4) k.B(0xd9a02e, 0.7, 0.08, 0.08, x, h, 0.2); }
      for (const [c, x, y, r] of [[0xd9a02e, 2.4, 1.6, 1.5], [0xb8862e, 4.3, 2.8, 0.8], [0xb8862e, -4, 4.6, 1.1], [0xd9a02e, 4, 7.4, 1]]) { const w = k.group(x, y, -1.7); Object.assign(w.userData, { tag: 'gear', keep: true, r0: r }); gear(kit(w), c, 0, 0, 0, r); } clock(kit(k.group(0, 8, -1.7, PI)), 0, 0, 0, 1.3);
      k.C(0xc9962e, 0.05, 0.05, 2.6, 0.6, 2.6, -1.4, 6); k.C(0xf0c040, 0.55, 0.55, 0.2, 0.6, 1.2, -1.4, 20, PI / 2); gear(item, 0xffd040, -2.8, 7.2, -0.8, 0.45); item.O(0xffd040, 0.24, 0.07, -2.8, 7.85, -0.8); loot(-2.8, 7.3, -0.8); }
    if (i === 3) { // 가로지르는 구조: 김 나는 골짜기 위 긴 나무다리와 끝의 작은 사당
      k.B(0x8fd8d8, 12, 0.1, 12, 0, -1.6, -0.5); for (const s of [-1, 1]) for (let j = 0; j < 12; j++) k.R(j % 2 ? 0x8b8279 : 0xa89c90, s * (5.4 + rnd(j)), -0.6 + rnd(j + s) * 2, -5.5 + j, 1.2, 1.6 + rnd(j) * 1.6, 1.1);
      for (let j = 0; j < 17; j++) { const t = j / 16, z = 5 - t * 8.4, x = Math.sin(t * PI * 2) * 1.8, y = Math.sin(t * PI) * 1.1; k.B(0x9a5f35, 2.2, 0.22, 0.56, x, y, z, Math.cos(t * PI * 2) * -0.5); if (j % 2 === 0) for (const s of [-1.05, 1.05]) { k.C(0xc4432f, 0.08, 0.08, 1, x + s, y + 0.55, z, 6); k.S(0xffb040, 0.16, x + s, y + 1.14, z); } }
      k.B(0x8b8279, 3.6, 1.8, 2.4, 0, -0.7, -4.6); for (const s of [-1.2, 1.2]) k.C(0xc4432f, 0.16, 0.16, 2.2, s, 1.3, -4.6, 8); k.K(0x3a4a60, 2.6, 1.2, 0, 3, -4.6, 4); item.S(0xfff4e0, 0.34, 0, 0.75, -4.4, 1, 1.35, 1); item.O(0xd9a860, 0.3, 0.09, 0, 0.36, -4.4, PI / 2); loot(0, 0.8, -4.4);
      for (let j = 0; j < 26; j++) k.G(0xffffff, 0.25 + rnd(j) * 0.55, -4.5 + rnd(j + 1) * 9, -1.2 + rnd(j + 2) * 2.2, -4 + rnd(j + 3) * 8, 0.18); }
    if (i === 4) { // 네모난 구조: 생울타리 미로, 보물은 구석
      k.B(0xc9a860, 11, 0.4, 11, 0, -0.2, 0);
      MAZE.forEach((row, r) => [...row].forEach((ch, c) => { const x = -4.9 + c * 0.98, z = -4.9 + r * 0.98; if (ch === '#' && !(c === 5 && r === 4)) for (let q = 0; q < 6; q++) { const rx = x + Math.sin(q * 2.4 + c) * 0.34, rz = z + Math.cos(q * 2.4 + r) * 0.34, h = 0.8 + ((q * 7 + c * 3 + r) % 5) * 0.13; k.C(q % 2 ? 0x8fae4a : 0xb9b45a, 0.025, 0.04, h, rx, h / 2, rz, 5); if (q % 3 === 0) k.C(0x8a5a34, 0.08, 0.08, 0.3, rx, h + 0.1, rz, 6); else k.K(0xc9b46a, 0.07, 0.34, rx, h + 0.12, rz, 5); } if (ch === 'X') { item.C(0x8a5a34, 0.07, 0.07, 1.6, x, 0.8, z, 6); for (let j = 0; j < 4; j++) { const a = j * PI / 2; item.K([0xe8334a, 0xffd84a, 0x4ac0e0, 0x8ad060][j], 0.34, 0.75, x + Math.sin(a) * 0.36, 1.75 + Math.cos(a) * 0.36, z + 0.1, 3, -a + 0.6); } item.S(0xffffff, 0.12, x, 1.75, z + 0.2); loot(x, 1.75, z); } }));
      const crow = kit(k.group(0, 0, -0.98)); Object.assign(crow.g.userData, { tag: 'crow', keep: true }); crow.C(0x8a5a34, 0.08, 0.08, 2.2, 0, 1.1, 0, 6); crow.S(0xd9b48a, 0.35, 0, 2.4, 0); crow.K(0xd9b450, 0.65, 0.35, 0, 2.75, 0, 12); crow.B(0x5a86b8, 1.4, 0.6, 0.25, 0, 1.7, 0); for (const s of [-0.13, 0.13]) crow.G(0x2a2018, 0.05, s, 2.45, 0.33); }
    if (i === 5) { // 배 구조: 바닥에 가라앉은 배의 갑판
      k.B(0xfbe8c8, 13, 0.3, 11, 0, -0.5, 0); const deck = kit(k.group(0, 0, 0, 0.35)); const t = (c, ...a) => deck.B(c, ...a);
      t(0x9a7048, 8, 0.3, 3.6, -0.3, 0.9, 0); for (let j = 0; j < 8; j++) t(0x7a5232, 0.06, 0.32, 3.6, -3.8 + j, 0.92, 0);
      for (const s of [-1, 1]) { t(0x6a4230, 8, 1.2, 0.3, -0.3, 0.4, s * 1.9, 0, 0, s * 0.3); t(0x8a5a34, 8, 0.14, 0.14, -0.3, 1.6, s * 1.75); for (let j = 0; j < 9; j++) t(0x8a5a34, 0.12, 0.6, 0.12, -4 + j * 0.92, 1.3, s * 1.75); }
      deck.K(0x6a4230, 1.9, 2.4, 4.9, 0.5, 0, 4, -PI / 2); t(0x6a4230, 2.2, 1.6, 3.6, -3.4, 1.8, 0); t(0x8a5a34, 2.5, 0.2, 3.9, -3.4, 2.7, 0); for (const s of [-0.8, 0.8]) deck.G(0xffe2a0, 0.24, -2.25, 1.9, s);
      deck.C(0x7a5232, 0.18, 0.22, 5, 0.8, 3.4, 0, 8, 0, 0.18); deck.B(0x8a5a34, 0.16, 0.16, 3.4, 0.4, 5, 0); t(0xe8e0d0, 0.06, 2, 2.4, 0.45, 3.9, 0.2, 0, 0.18);
      t(0x8a5a34, 1.2, 0.6, 0.8, 2.4, 1.35, 0); t(0xd9a02e, 1.3, 0.14, 0.9, 2.4, 1.7, 0); const hand = deck.group(0, 0, 0); hand.userData.keep = true; coral(kit(hand), 2.4, 1.75, 0, 0xff6a9a, 0.42); kit(hand).G(0xfff6c0, 0.85, 2.4, 2.4, 0, 0.25); g.userData.loot = hand;
      for (const [x, z, c] of [[-5, -3, 0xf08070], [4.6, -3.4, 0x50c0c0], [5, 2.6, 0xc58ae0], [-4.4, 3.4, 0xffa050]]) coral(k, x, -0.4, z, c, 1.2);
      for (let j = 0; j < 12; j++) { const x = -4.5 + rnd(j) * 9, y = 2.4 + rnd(j + 1) * 3.6, z = -3 + rnd(j + 2) * 4, c = [0xffa030, 0x4a90e0, 0xffd84a][j % 3]; const f = kit(k.group(x, y, z)); Object.assign(f.g.userData, { tag: 'fish', keep: true }); f.S(c, 0.22, 0, 0, 0, 1.5, 0.9, 0.5); f.K(c, 0.18, 0.3, -0.4, 0, 0, 4, -PI / 2); f.G(0x222222, 0.045, 0.2, 0.05, 0.11); } for (let j = 0; j < 30; j++) k.G(0xd8f8ff, 0.05 + rnd(j) * 0.1, -5 + rnd(j) * 10, rnd(j + 1) * 6, -3 + rnd(j + 2) * 5, 0.6); }
    if (i === 6) { // 거대한 펼친 책 위: 종이로 솟은 성
      k.B(0x5a2a7a, 12, 0.5, 8.4, 0, -0.45, 0);
      for (const s of [-1, 1]) for (let j = 0; j < 10; j++) { const x = s * (0.3 + j * 0.56), y = Math.sin(PI * (0.08 + j / 10 * 0.8)) * 0.75; k.B(0xfaf0d8, 0.6, 0.3 + y, 7.8, x, (0.3 + y) / 2 - 0.3, 0); if (j > 1 && j < 8) for (let q = 0; q < 8; q++) if (s > 0 || q > 3) k.B(0x8a7a6a, 0.42, 0.02, 0.09, x, y + 0.02, -1 + q * 0.55); }
      // 책장을 넘기기 전에는 성이 납작하게 접혀 있다
      const pop = kit(k.group(0, 0.35, -2.2)); Object.assign(pop.g.userData, { tag: 'pop', keep: true }); pop.g.scale.y = 0.04;
      for (const [x, h, w] of [[-3.6, 3, 1.1], [-2.3, 2.1, 1.6], [-1, 3.6, 1]]) { pop.B(0xfff6e0, w, h, 0.14, x, 0.15 + h / 2, 0); pop.K(0xc4563a, w * 0.75, 1, x, 0.15 + h + 0.45, 0, 4); pop.B(0x5a3a22, 0.3, 0.5, 0.16, x, 0.15 + h * 0.6, 0.02); }
      for (let j = 0; j < 4; j++) { const x = 1 + j * 1.2, h = 1.2 + rnd(j) * 1.4; pop.C(0xfff6e0, 0.08, 0.08, 0.5, x, 0.55, -0.2, 6); pop.K(0x6a9a5a, 0.55, h, x, 0.65 + h / 2, -0.2, 4); }
      // 넘기는 큰 책장: 가운데를 축으로 돈다
      const leaf = kit(k.group(0, 0.76, 0)); Object.assign(leaf.g.userData, { tag: 'leaf', keep: true });
      leaf.B(0xfff3d6, 5.2, 0.05, 6.8, 2.6, 0, 0); for (let q = 0; q < 10; q++) leaf.B(0x8a7a6a, 3.6, 0.02, 0.1, 2.7, 0.04, -2.4 + q * 0.5); leaf.B(0xd8362e, 0.14, 0.08, 6.8, 5.16, 0.02, 0);
      k.C(0xd9a02e, 0.5, 0.65, 0.5, -2.2, 1.1, -0.6, 10); item.B(0x5a2a7a, 0.9, 0.2, 0.7, -2.2, 1.7, -0.6, 0.3, 0.15); item.B(0xfaf0d8, 0.85, 0.14, 0.66, -2.17, 1.7, -0.6, 0.3, 0.15); star(item, -2.2, 2.35, -0.6, 0.22); loot(-2.2, 1.9, -0.6);
      const birds = kit(k.group(0, 0, 0)); Object.assign(birds.g.userData, { tag: 'birds', keep: true }); birds.g.visible = false;
      for (let j = 0; j < 12; j++) { const x = -4 + rnd(j) * 8, y = 3.4 + rnd(j + 1) * 2.4; for (const s of [-1, 1]) birds.B(0xfaf0d8, 0.5, 0.05, 0.65, x + s * 0.22, y, -1 + rnd(j + 2) * 2, 0.4, s * 0.45); }
      k.C(0x2a2018, 0.16, 0.16, 3.6, 5, 0.5, 2, 8, 0, 1.2); k.K(0xfaf0d8, 0.5, 1.8, 3.9, 1, 2, 4, 1.2); }
    if (i === 7) { // 지그재그 구조: 큰 연잎 징검다리 끝에서 열리는 거대한 연꽃
      k.B(0x2f6a90, 13, 0.2, 12, 0, -0.1, -0.5);
      for (const [x, z, r] of [[-3.8, 4.2, 1.1], [-1.4, 3, 0.95], [-3, 1, 1.05], [-0.8, -0.4, 0.95], [-2.4, -2.4, 1.1], [0.2, -3.4, 0.9]]) { k.C(0x4f9a4a, r, r, 0.14, x, 0.1, z, 9); k.B(0x2f6a90, 0.14, 0.16, r, x + r * 0.3, 0.11, z + r * 0.4, 0.65); }
      k.C(0x3f8a42, 2.4, 2.4, 0.2, 2.8, 0.12, -2.6, 14); for (let ring = 0; ring < 2; ring++) for (let j = 0; j < 9; j++) { const a = j * 0.698 + ring * 0.35, r = 1.8 - ring * 0.7; k.K(ring ? 0xfff0f4 : 0xf48fb1, 0.55 - ring * 0.1, 2.2 - ring * 0.3, 2.8 + Math.cos(a) * r, 1 + ring * 0.2, -2.6 + Math.sin(a) * r, 6, -Math.cos(a) * 0.55, Math.sin(a) * 0.55); }
      item.C(0xfff0b0, 0.34, 0.34, 0.6, 2.8, 1.5, -2.6, 8); item.K(0xc4432f, 0.5, 0.3, 2.8, 1.95, -2.6, 8); loot(2.8, 1.55, -2.6);
      for (const [x, z] of [[4.6, 2.4], [3, 3.8], [-4.8, -1], [1.6, 1.4], [5, -0.4]]) lotus(k, x, 0.05, z, 1);
      k.G(0xfff6d0, 1.1, -3.6, 5, -5); k.G(0xfff6d0, 1.5, -3.6, 5, -5.1, 0.25); for (let j = 0; j < 24; j++) k.G(0xe8ff90, 0.08, -5 + rnd(j) * 10, 0.6 + rnd(j + 1) * 3, -4 + rnd(j + 2) * 7); }
    const [x, y0, z] = track(i)[0];
    k.C(0xf0a030, 0.62, 0.62, 0.08, x, y0 + 0.05, z, 20); k.O(0xfff0c0, 0.62, 0.06, x, y0 + 0.1, z, PI / 2);
    merge(g.userData.loot); return merge(g, keep);
  };
  LOOTS.push(...far.LOOTS); TOUCH.push(...far.TOUCH); VIEWS.push(...far.VIEWS);
  const pick = (own, f) => (i, ...a) => i < OWN ? own(i, ...a) : f(i - OWN, ...a);
  return {
    BASE, LIST, spot, track, walkway, LOOTS, TOUCH, VIEWS,
    mouth: i => far.mouth(i - OWN), item: i => far.item(i - OWN), // 먼바다 섬만
    animal: pick(animal, far.animal), house: pick(house, far.house),
    room: pick(room, (i, keep) => merge(far.room(i), keep)),
    space: pick(space, (i, keep) => { const g = far.space(i); merge(g.userData.loot); return merge(g, keep); }),
    // 지형물을 세운다. 밤낮에 따라 움직이는 것이 있으면 그 함수를 돌려준다.
    decorate: (s, G, trunks, balls) => {
      if (s.i < BASE + OWN) return decorate(s, G, trunks, balls);
      spots.set(s.i, far.spot(s));
      return far.decorate(s, G, trunks, balls);
    },
  };
})();
if (typeof module !== 'undefined') module.exports = Newlands;
