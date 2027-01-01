// 섬의 동물 친구 32종 (ISLANDS 순서): 모양, 저장, 함께하는 움직임
const Animals = (() => {
  const LIST = [['cat', '고양이', '🐱'], ['squirrel', '다람쥐', '🐿️'], ['dog', '강아지', '🐶'], ['turtle', '거북', '🐢'], ['rabbit', '토끼', '🐰'], ['fox', '여우', '🦊'], ['crab', '꽃게', '🦀'], ['gull', '갈매기', '🕊️'],
    ['penguin', '펭귄', '🐧'], ['panda', '판다', '🐼'], ['deer', '사슴', '🦌'], ['parrot', '앵무새', '🦜'], ['fennec', '사막여우', '🦊'], ['hedgehog', '고슴도치', '🦔'], ['otter', '수달', '🦦'], ['monkey', '원숭이', '🐵'],
    ['hamster', '햄스터', '🐹'], ['bear', '아기 곰', '🐻'], ['mouse', '생쥐', '🐭'], ['capybara', '카피바라', '🦫'], ['lamb', '아기 양', '🐑'], ['hermit', '소라게', '🐚'], ['owl', '부엉이', '🦉'], ['frog', '청개구리', '🐸'],
    ['seal', '아기 물범', '🦭'], ['raccoon', '너구리', '🦝'], ['crane', '두루미', '🕊️'], ['flamingo', '홍학', '🦩'], ['mole', '두더지', '🐾'], ['croc', '아기 악어', '🐊'], ['tiger', '아기 호랑이', '🐯'], ['elephant', '아기 코끼리', '🐘']];
  const SIZE = 0.75;

  // 받침이 있으면 '을', 없으면 '를'
  const eul = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를';
  // 방향은 가까운 쪽으로 조금씩 돌린다
  const turn = (a, to, k) => a + Math.atan2(Math.sin(to - a), Math.cos(to - a)) * k;
  // 걷기 시작하는 거리와 멈추는 거리를 달리해 섰다 가다를 반복하지 않는다
  const gait = (walking, d, far) => d > (walking ? 0.2 : far);
  // 멀수록 빨리 걷는다
  const pace = d => d > 4 ? 8 : Math.min(6.5, Math.max(1.2, d * 4));
  // 저장에서 읽은 친구 목록을 정리한다
  const clean = (pals, pal) => {
    const got = [...new Set((Array.isArray(pals) ? pals : []).filter(i => Number.isInteger(i) && i >= 0 && i < LIST.length))];
    return { pals: got, pal: got.includes(pal) ? pal : -1 };
  };
  // 뱃사공이 하는 일에 따라 친구가 할 일
  const mode = (pose, fishing, moving) => moving ? 'follow' : fishing ? 'watch' : pose === 'stand' ? 'follow' : pose === 'lie' ? 'sleep' : pose === 'guitar' ? 'dance' : 'sit';
  // 뱃사공 기준 [옆, 앞] 자리
  const SLOT = { follow: [1.1, -1.3], sleep: [1.3, 0], dance: [-1.6, 0.4], watch: [-1.3, 0.3], sit: [1.4, 0.3] };
  const slot = (man, heading, m, flip = 1) => {
    const [side, fwd] = SLOT[m], s = Math.sin(heading), c = Math.cos(heading);
    return { x: man.x + c * side * flip + s * fwd, z: man.z - s * side * flip + c * fwd };
  };

  const make = kind => {
    const n = LIST.findIndex(a => a[0] === kind);
    if (typeof Newlands !== 'undefined' && n >= Newlands.BASE) return Newlands.animal(n - Newlands.BASE);
    const T = THREE, { add, lambert: L } = World, g = new T.Group();
    const ball = (c, x, y, z, sx, sy = sx, sz = sx, p = g) => add(p, new T.IcosahedronGeometry(1, 1), L(c), x, y, z, m => m.scale.set(sx, sy, sz));
    const cone = (c, r, h, x, y, z, rx = 0, rz = 0, n = 6) => add(g, new T.ConeGeometry(r, h, n), L(c), x, y, z, m => m.rotation.set(rx, 0, rz));
    const rod = (c, r, h, x, y, z, rx = 0, rz = 0) => add(g, new T.CylinderGeometry(r, r, h, 7), L(c), x, y, z, m => m.rotation.set(rx, 0, rz));
    const eyes = (y, z, dx = 0.13, r = 0.05) => { for (const k of [-1, 1]) ball(0x1d1d1d, k * dx, y, z, r); };
    const legs = (c, dx, dz, h = 0.3, r = 0.09) => { for (const a of [-1, 1]) for (const b of [-1, 1]) rod(c, r, h, a * dx, h / 2, b * dz).userData.leg = true; };
    // 네발 동물의 기본 몸 (앞쪽이 +z)
    const quad = (c, belly, head = 0.32) => { ball(c, 0, 0.5, 0, 0.33, 0.3, 0.52); ball(belly, 0, 0.42, 0.12, 0.26, 0.22, 0.36); legs(c, 0.2, 0.3); ball(c, 0, 0.92, 0.45, head); ball(belly, 0, 0.83, 0.68, head * 0.55, head * 0.4, head * 0.45); ball(0x2a2a2a, 0, 0.88, 0.83, 0.05); eyes(0.99, 0.73, 0.14); };
    const ears = (c, h, r, dx = 0.2, y = 1.2, lean = 0.2) => { for (const k of [-1, 1]) cone(c, r, h, k * dx, y, 0.42, 0, -k * lean, 4); };
    if (kind === 'cat') { quad(0xf2a14c, 0xfff0d8); ears(0xf2a14c, 0.3, 0.13); rod(0xf2a14c, 0.07, 0.7, 0, 0.85, -0.55, -0.45); ball(0xfff0d8, 0, 1.18, -0.7, 0.09); }
    else if (kind === 'dog') { quad(0xc98d55, 0xfbefd9, 0.34); for (const k of [-1, 1]) ball(0x8a5a34, k * 0.33, 0.9, 0.4, 0.1, 0.24, 0.12); rod(0xc98d55, 0.08, 0.45, 0, 0.75, -0.55, -0.8); ball(0xd8413f, 0, 0.66, 0.42, 0.2, 0.06, 0.2); }
    else if (kind === 'fox') { quad(0xe4662c, 0xfff6e8); ears(0x5a2a1a, 0.36, 0.14); ball(0xe4662c, 0, 0.62, -0.75, 0.2, 0.2, 0.4); ball(0xfff6e8, 0, 0.66, -1.08, 0.14, 0.14, 0.18); }
    else if (kind === 'fennec') { quad(0xead3a0, 0xfff8e8, 0.29); ears(0xe2bd82, 0.62, 0.2, 0.25, 1.36, 0.45); ball(0xead3a0, 0, 0.55, -0.72, 0.16, 0.16, 0.34); ball(0x6b4a2a, 0, 0.58, -1.02, 0.09); }
    else if (kind === 'deer') { legs(0xa8703f, 0.2, 0.3, 0.75, 0.07); ball(0xb87d48, 0, 0.9, 0, 0.3, 0.3, 0.52); ball(0xfff0d8, 0, 0.82, 0.15, 0.2, 0.2, 0.3); rod(0xb87d48, 0.11, 0.55, 0, 1.22, 0.42, 0.5); ball(0xb87d48, 0, 1.5, 0.58, 0.2, 0.2, 0.28); ball(0x2a2a2a, 0, 1.47, 0.86, 0.05); eyes(1.56, 0.78, 0.11); for (const k of [-1, 1]) { rod(0x6b4a2a, 0.035, 0.5, k * 0.16, 1.88, 0.5, 0, -k * 0.35); rod(0x6b4a2a, 0.03, 0.25, k * 0.3, 1.94, 0.5, 0, -k * 1.1); cone(0xa8703f, 0.08, 0.25, k * 0.24, 1.66, 0.5, 0, -k * 0.9, 4); } for (let i = 0; i < 6; i++) ball(0xfff0d8, (i % 2 ? 0.27 : -0.27), 1 + (i % 3) * 0.06, -0.3 + i * 0.1, 0.05); }
    else if (kind === 'panda') { ball(0xf7f5ee, 0, 0.55, 0, 0.45, 0.48, 0.4); for (const k of [-1, 1]) { ball(0x222222, k * 0.32, 0.18, 0.28, 0.17, 0.17, 0.26); ball(0x222222, k * 0.42, 0.66, 0.16, 0.14, 0.26, 0.14); ball(0x222222, k * 0.28, 1.46, 0.08, 0.13); ball(0x222222, k * 0.15, 1.18, 0.42, 0.1, 0.13, 0.07); } ball(0xf7f5ee, 0, 1.15, 0.12, 0.38); eyes(1.19, 0.49, 0.15, 0.035); ball(0x222222, 0, 1.03, 0.49, 0.06, 0.045, 0.05); rod(0x7fae4a, 0.05, 0.8, 0.3, 0.68, 0.46, 0, 0.9); }
    else if (kind === 'rabbit') { ball(0xf7f3ea, 0, 0.42, -0.05, 0.32, 0.34, 0.4); legs(0xf7f3ea, 0.18, 0.2, 0.2, 0.1); ball(0xf7f3ea, 0, 0.86, 0.22, 0.27); for (const k of [-1, 1]) { ball(0xf7f3ea, k * 0.13, 1.32, 0.12, 0.08, 0.34, 0.06); ball(0xf2a9b4, k * 0.13, 1.32, 0.17, 0.04, 0.25, 0.02); } eyes(0.92, 0.46); ball(0xf2a9b4, 0, 0.82, 0.49, 0.05); ball(0xffffff, 0, 0.5, -0.45, 0.14); }
    else if (kind === 'squirrel') { ball(0xa9622f, 0, 0.42, 0, 0.24, 0.32, 0.26); ball(0xf6dfb8, 0, 0.38, 0.14, 0.17, 0.24, 0.16); legs(0x8a4e24, 0.14, 0.12, 0.16); ball(0xa9622f, 0, 0.84, 0.1, 0.23); ears(0x8a4e24, 0.22, 0.08, 0.14, 1.08); eyes(0.9, 0.3, 0.1); ball(0x2a2a2a, 0, 0.82, 0.34, 0.04); ball(0xb87035, 0, 0.55, -0.38, 0.17, 0.3, 0.18); ball(0xc88045, 0, 0.98, -0.44, 0.2, 0.3, 0.2); ball(0x7a5030, 0, 0.48, 0.34, 0.09, 0.11, 0.09); }
    else if (kind === 'turtle') { ball(0x4f7a4a, 0, 0.36, 0, 0.55, 0.32, 0.65); for (let i = 0; i < 5; i++) ball(0x6f9a55, Math.cos(i * 1.26) * 0.28, 0.6, Math.sin(i * 1.26) * 0.3, 0.17, 0.08, 0.17); for (const a of [-1, 1]) for (const b of [-1, 1]) ball(0x9fc27a, a * 0.5, 0.14, b * 0.42, 0.2, 0.1, 0.15); ball(0x9fc27a, 0, 0.45, 0.78, 0.22); eyes(0.52, 0.96, 0.1); }
    else if (kind === 'crab') { ball(0xe0533c, 0, 0.38, 0, 0.5, 0.24, 0.34); for (const k of [-1, 1]) { for (let i = 0; i < 3; i++) rod(0xc0402e, 0.04, 0.45, k * 0.55, 0.2, -0.2 + i * 0.18, 0, k * 0.8); rod(0xe0533c, 0.06, 0.35, k * 0.5, 0.52, 0.22, 0, -k * 0.7); ball(0xe0533c, k * 0.66, 0.72, 0.26, 0.18, 0.2, 0.12); rod(0xe0533c, 0.03, 0.24, k * 0.14, 0.68, 0.2); ball(0x1d1d1d, k * 0.14, 0.82, 0.2, 0.07); } }
    else if (kind === 'gull') { ball(0xffffff, 0, 0.5, 0, 0.24, 0.26, 0.42); for (const k of [-1, 1]) { ball(0xaab4bb, k * 0.24, 0.54, -0.06, 0.07, 0.18, 0.36); rod(0xf0a030, 0.035, 0.26, k * 0.1, 0.13, 0); } ball(0xffffff, 0, 0.86, 0.3, 0.2); eyes(0.92, 0.46, 0.1, 0.035); cone(0xf0a030, 0.07, 0.3, 0, 0.83, 0.6, Math.PI / 2); cone(0x39414a, 0.12, 0.35, 0, 0.55, -0.52, -Math.PI / 2); }
    else if (kind === 'penguin') { ball(0x27333f, 0, 0.62, 0, 0.36, 0.55, 0.32); ball(0xffffff, 0, 0.56, 0.12, 0.27, 0.43, 0.24); ball(0x27333f, 0, 1.2, 0.04, 0.27); ball(0xffffff, 0, 1.17, 0.18, 0.18, 0.17, 0.13); eyes(1.23, 0.31, 0.09, 0.035); cone(0xf0a030, 0.08, 0.24, 0, 1.13, 0.38, Math.PI / 2); for (const k of [-1, 1]) { ball(0x27333f, k * 0.4, 0.62, 0, 0.07, 0.32, 0.14); ball(0xf0a030, k * 0.18, 0.06, 0.14, 0.14, 0.06, 0.2); } }
    else if (kind === 'parrot') { ball(0xd8362e, 0, 0.55, 0, 0.24, 0.36, 0.26); ball(0xd8362e, 0, 1.0, 0.08, 0.22); for (const k of [-1, 1]) { ball(0x2f7fd0, k * 0.24, 0.55, -0.06, 0.08, 0.32, 0.18); ball(0xf2c14e, k * 0.27, 0.7, -0.02, 0.07, 0.13, 0.15); rod(0x555555, 0.035, 0.2, k * 0.09, 0.13, 0.02); ball(0xffffff, k * 0.13, 1.05, 0.24, 0.07); ball(0x1d1d1d, k * 0.14, 1.05, 0.3, 0.035); } cone(0xf2c14e, 0.09, 0.25, 0, 0.96, 0.34, 2.2); cone(0x2f7fd0, 0.11, 0.7, 0, 0.2, -0.38, -2.3); }
    else if (kind === 'hedgehog') { ball(0x7a5a40, 0, 0.36, -0.08, 0.38, 0.34, 0.46); for (let i = 0; i < 46; i++) { const u = (i * 0.618) % 1, a = u * 6.283, y = (i % 9) / 9, r = Math.sqrt(1 - y * y * 0.8); const x = Math.cos(a) * r * 0.36, z = Math.sin(a) * r * 0.42 - 0.12; if (z > 0.22) continue; const m = cone(0x5a4030, 0.05, 0.22, x, 0.4 + y * 0.32, z, 0, 0, 4); m.lookAt(x * 3, 0.4 + y * 2, (z + 0.1) * 3); m.rotateX(Math.PI / 2); } ball(0xf0d9b5, 0, 0.34, 0.34, 0.22, 0.2, 0.22); ball(0xf0d9b5, 0, 0.3, 0.55, 0.11, 0.09, 0.13); ball(0x1d1d1d, 0, 0.32, 0.69, 0.05); eyes(0.42, 0.52, 0.1, 0.04); legs(0xc9a880, 0.18, 0.18, 0.1); }
    else if (kind === 'otter') { ball(0x8a5f3e, 0, 0.36, -0.1, 0.25, 0.24, 0.58); ball(0xe8d2b0, 0, 0.31, 0.12, 0.19, 0.18, 0.4); legs(0x6b4830, 0.18, 0.3, 0.16); ball(0x8a5f3e, 0, 0.72, 0.42, 0.26, 0.23, 0.25); ball(0xe8d2b0, 0, 0.64, 0.6, 0.17, 0.12, 0.13); ball(0x2a2a2a, 0, 0.69, 0.73, 0.05); eyes(0.8, 0.62, 0.11, 0.04); for (const k of [-1, 1]) ball(0x6b4830, k * 0.2, 0.92, 0.36, 0.07); cone(0x8a5f3e, 0.14, 0.85, 0, 0.24, -0.95, -1.75); }
    else if (kind === 'monkey') { ball(0x8a5a38, 0, 0.55, 0, 0.27, 0.34, 0.24); ball(0xe8c49a, 0, 0.52, 0.13, 0.17, 0.23, 0.14); ball(0x8a5a38, 0, 1.08, 0.04, 0.3); ball(0xe8c49a, 0, 1.03, 0.2, 0.22, 0.2, 0.14); for (const k of [-1, 1]) { ball(0xe8c49a, k * 0.31, 1.12, 0, 0.11); rod(0x8a5a38, 0.07, 0.55, k * 0.33, 0.56, 0.1, -0.3, k * 0.35); rod(0x8a5a38, 0.08, 0.3, k * 0.15, 0.16, 0.06); } eyes(1.1, 0.34, 0.09, 0.04); ball(0x5a3a22, 0, 0.98, 0.34, 0.08, 0.035, 0.03); add(g, new T.TorusGeometry(0.3, 0.05, 6, 14, 4.4), L(0x8a5a38), 0, 0.62, -0.45, m => m.rotation.y = Math.PI / 2); ball(0xf2c14e, 0.44, 0.35, 0.22, 0.06, 0.17, 0.06); }
    return g;
  };
  // 다리(낮은 곳의 조각)를 기억해 두고 걸을 때 흔든다
  const build = i => {
    const g = make(LIST[i][0]); g.scale.setScalar(SIZE); g.rotation.order = 'YXZ'; g.userData.kind = LIST[i][0];
    g.userData.legs = g.children.filter(m => m.userData.leg || (m.position.y < 0.3 && m.position.y > 0 && m.geometry.type !== 'ConeGeometry')).map(m => ({ m, y: m.position.y, z: m.position.z, k: Math.sign(m.position.x || 1) * Math.sign(m.position.z || 1) }));
    g.children.forEach(remember);
    return g;
  };
  const step = (g, phase, k = 1) => { for (const l of g.userData.legs) { const s = Math.sin(phase) * l.k * k; l.m.position.z = l.z + s * 0.12; l.m.position.y = l.y + Math.max(0, s) * 0.06; } };

  // ---------- 몸짓: 몸, 머리, 꼬리, 귀, 다리를 따로 움직인다 ----------
  // 납작한 동물과 서 있는 동물은 앉고 눕는 모양이 다르다
  const LOW = ['turtle', 'crab', 'hermit', 'frog', 'croc'], UPRIGHT = ['gull', 'penguin', 'parrot', 'owl', 'panda', 'monkey', 'bear', 'crane', 'flamingo'];
  const body = kind => LOW.includes(kind) ? 'low' : UPRIGHT.includes(kind) ? 'up' : 'four';
  // 이 높이와 앞쪽을 넘는 조각이 머리다. [9, 9] 는 머리를 따로 움직이지 않는다.
  const CUT = { gull: [0.8, -9], otter: [0.6, 0.05], mouse: [0.6, 0.05], frog: [0.5, 0.15], deer: [1.15, 0.05], lamb: [0.7, 0.35], hedgehog: [9, 9], hermit: [9, 9], crab: [9, 9], crane: [1.4, 0.1], flamingo: [1.2, 0.15], mole: [9, 9] };
  const cut = kind => CUT[kind] || ({ low: [0.3, 0.4], up: [0.86, -9], four: [0.7, 0.05] })[body(kind)];
  // 잠깐씩 하는 짓: every 초마다 len 초 동안 0 → 1 → 0
  const burst = (t, every, len) => { const u = t % every; return u < len ? Math.sin(u / len * Math.PI) : 0; };
  const STILL = { y: 0, rx: 0, rz: 0, sy: 1, sxz: 1, hx: 0, hy: 0, hz: 0, hdy: 0, hdz: 0, tx: 0, ty: 0, ear: 0, tuck: 0, sit: 0, walk: 0, step: 0 };
  // what: walk, idle, sit, sleep, dance. phase 는 걸음걸이. shape 은 body() 의 값.
  const pose = (what, t, phase, shape = 'four') => {
    const o = { ...STILL, step: phase }, low = shape === 'low', up = shape === 'up';
    if (what === 'walk') {
      const s = Math.sin(phase), b = Math.abs(s);
      Object.assign(o, { walk: 1, y: b * (low ? 0.05 : 0.11), rz: s * (up ? 0.14 : 0.08), rx: low ? 0 : Math.sin(phase * 2) * 0.045, sy: 0.96 + b * 0.07, sxz: 1.025 - b * 0.04,
        hdy: -Math.cos(phase * 2) * 0.04, hz: -s * 0.07, ty: s * 0.7, ear: -b * 0.3 });
    } else if (what === 'idle') {
      Object.assign(o, { sy: 1 + Math.sin(t * 2.6) * 0.03, sxz: 1 - Math.sin(t * 2.6) * 0.012, hy: Math.sin(t * 1.3) * 0.5, hz: burst(t, 3.2, 1.4) * 0.26, ty: Math.sin(t * 7) * 0.55, ear: burst(t + 1, 1.6, 0.3) * 0.5 });
    } else if (what === 'sit') {
      Object.assign(o, { sit: 1, rx: low ? -0.1 : up ? -0.08 : -0.34, y: up ? -0.06 : -0.02, hx: low ? 0.05 : up ? 0.08 : 0.3, hy: Math.sin(t * 1.1) * 0.35,
        ty: Math.sin(t * 5) * 0.7, tx: -0.5, sy: (low ? 0.94 : 1) + Math.sin(t * 2.6) * 0.025, ear: burst(t, 2.1, 0.3) * 0.45 });
    } else if (what === 'sleep') {
      const br = Math.sin(t * 1.8);
      Object.assign(o, { tuck: 1, y: low ? -0.07 : -0.15, sy: (low ? 0.84 : 0.9) + br * 0.055, sxz: 1.06 - br * 0.02, hdy: low ? -0.12 : up ? -0.17 : -0.3, hdz: low ? 0 : 0.09,
        hx: (low ? 0.15 : 0.28) + br * 0.03, hz: 0.28, tx: -0.55, ty: 0.9 + burst(t, 3, 0.6) * 0.5, ear: burst(t, 2.4, 0.3) * 0.5 });
    } else if (what === 'dance') {
      const s = Math.sin(t * 6), b = Math.abs(s);
      Object.assign(o, { walk: 1, step: t * 12, y: b * 0.5, rz: s * 0.22, sy: 0.84 + b * 0.27, sxz: 1.14 - b * 0.2, hz: -s * 0.3, hx: -b * 0.15, ty: Math.sin(t * 12) * 0.8, ear: (1 - b) * 0.5 });
    }
    return o;
  };
  // 엎드렸을 때 땅에 묻히거나 뜨지 않게 동물마다 맞춘다
  const BED = { squirrel: 0.06, rabbit: 0.08, fox: 0.08, penguin: 0.09, panda: 0.09, deer: -0.27, fennec: 0.06, hedgehog: 0.12, otter: 0.05, parrot: 0.15, hamster: 0.1, bear: 0.06, mouse: 0.07, owl: 0.05 };
  // 자세가 바뀔 때 뚝 끊기지 않게, 바뀌기 직전의 모양에서 옮겨 간다
  const fade = (from, to, k) => { const o = {}; for (const key in to) o[key] = key === 'step' ? to[key] : from[key] + (to[key] - from[key]) * k; return o; };
  // 동물의 조각들 (꾸민 것 포함). 처음 본 모양을 기억해 두고 거기에서 움직인다.
  const pieces = g => g.children.flatMap(c => (c.userData.deco ? c.children : [c]));
  const remember = m => m.userData.rest || (m.userData.rest = { p: m.position.clone(), q: m.quaternion.clone(), s: m.scale.clone() });
  const restore = m => { const r = m.userData.rest; if (r) { m.position.copy(r.p); m.quaternion.copy(r.q); m.scale.copy(r.s); } };
  const rest = g => { pieces(g).forEach(restore); g.userData.anim = { what: null, k: 0, from: STILL, last: STILL }; g.scale.setScalar(SIZE); g.rotation.x = g.rotation.z = 0; };
  // 한 장면의 몸짓을 입힌다. 몸의 높이, 기울기를 돌려준다.
  const move = (g, what, t, phase, dt) => {
    const T = THREE, u = g.userData, shape = body(u.kind), legs = new Set(u.legs.map(l => l.m));
    const a = u.anim || (u.anim = { what, k: 1, from: STILL, last: STILL });
    if (a.what !== what) { a.what = what; a.k = 0; a.from = a.last; }
    a.k = Math.min(1, a.k + dt * 4);
    const o = a.last = fade(a.from, pose(what, t, phase, shape), a.k);
    const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
    const headQ = E(o.hx, o.hy, o.hz), tailQ = E(o.tx, o.ty, 0);
    const neck = shape === 'low' ? new T.Vector3(0, 0.4, 0.4) : shape === 'up' ? new T.Vector3(0, 0.88, 0) : new T.Vector3(0, 0.72, 0.28), root = new T.Vector3(0, 0.55, -0.42);
    const around = (m, pivot, q) => { m.position.sub(pivot).applyQuaternion(q).add(pivot); m.quaternion.premultiply(q); };
    for (const m of pieces(g)) {
      remember(m); restore(m);
      const p = m.userData.rest.p;
      if (legs.has(m)) {
        const k = Math.sign(p.x || 1) * Math.sign(p.z || 1), s = Math.sin(o.step) * k * o.walk, front = p.z > 0;
        m.position.z += s * 0.15; m.position.y += Math.max(0, s) * 0.1; m.quaternion.premultiply(E(-s * 0.4, 0, 0));
        // 엎드리면 앞다리는 앞으로 뻗고, 뒷다리는 몸 밑에 접는다
        m.scale.y *= 1 - 0.55 * o.tuck; m.position.z += (u.kind === 'deer' ? (front ? 0.06 : 0.04) : front ? 0.24 : -0.02) * o.tuck; m.position.y += 0.06 * o.tuck;
        if (front && shape === 'four') m.quaternion.premultiply(E(Math.PI / 2 * o.tuck + 0.34 * o.sit, 0, 0));
        // 앉으면 뒷다리를 눕혀 엉덩이를 붙인다. 다리가 긴 사슴은 잘 때도 눕힌다.
        else if (!front && shape === 'four') { m.scale.y *= 1 - 0.5 * o.sit; m.quaternion.premultiply(E(Math.PI / 2 * (o.sit + (u.kind === 'deer' ? o.tuck : 0)), 0, 0)); m.position.z += 0.16 * o.sit; m.position.y += 0.06 * o.sit; }
        continue;
      }
      const [cy, cz] = cut(u.kind), head = p.y > cy && p.z > cz;
      if (head) {
        // 뾰족한 귀는 따로 쫑긋거린다
        if (shape === 'four' && p.y > 1.05 && m.geometry && m.geometry.type === 'ConeGeometry' && !m.parent.userData.deco) m.quaternion.multiply(E(-o.ear, 0, (p.x < 0 ? 1 : -1) * o.ear * 0.6));
        around(m, neck, headQ); m.position.y += o.hdy; m.position.z += o.hdz;
      } else if (p.z < -0.45) around(m, root, u.kind === 'otter' ? E(o.tx * 0.1, o.ty * 0.5, 0) : tailQ); // 수달의 긴 꼬리는 바닥에 둔다
    }
    g.scale.set(SIZE * o.sxz, SIZE * o.sy, SIZE * o.sxz);
    g.rotation.x = o.rx; g.rotation.z = o.rz;
    return { ...o, y: o.y + (BED[u.kind] || 0) * o.tuck };
  };

  // 어떤 몸짓에서도 땅에 묻히지 않게: 몸의 점 가운데 바닥보다 가장 깊이 들어간 만큼 올린다
  const hulls = new WeakMap();
  const hull = geo => {
    let h = hulls.get(geo);
    if (!h) {
      const p = geo.attributes.position, seen = new Set(); h = [];
      for (let n = 0; n < p.count; n++) {
        const v = [p.getX(n), p.getY(n), p.getZ(n)], key = v.map(x => x.toFixed(3)).join();
        if (!seen.has(key)) { seen.add(key); h.push(v); }
      }
      hulls.set(geo, h);
    }
    return h;
  };
  // local 이면 흔들리는 배처럼 부모를 기준으로 잰다. 몸은 통째로, 땅에 닿는 다리는 다리만 올린다.
  const settle = (g, floor, local) => {
    const v = new THREE.Vector3(), legs = new Set((g.userData.legs || []).map(l => l.m));
    for (const m of legs) { // 지난 장면에 올린 만큼은 되돌린다
      const u = m.userData.up;
      if (u && m.position.y === u.y) m.position.y -= u.by;
      delete m.userData.up;
    }
    const back = local ? new THREE.Matrix4() : null;
    const depth = (m, top) => {
      let d = 0;
      for (const [x, y, z] of hull(m.geometry)) {
        v.set(x, y, z).applyMatrix4(m.matrixWorld);
        if (back) v.applyMatrix4(back);
        if (v.y < top) d = Math.max(d, floor(v.x, v.z) - v.y);
      }
      return d;
    };
    const look = () => { g.updateWorldMatrix(true, true); if (back) back.copy(g.parent.matrixWorld).invert(); };
    look();
    // 구르거나 뒤집힌 동안에는 다리도 몸과 함께 올린다. 기우는 동안 툭 튀지 않게 서서히 바꾼다.
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(g.quaternion).y, w = Math.max(0, Math.min(1, (up - 0.75) / 0.15));
    let body = 0, feet = 0;
    const top = g.position.y + 0.8;
    g.traverse(m => { if (!m.isMesh) return; if (legs.has(m)) feet = Math.max(feet, depth(m, top)); else body = Math.max(body, depth(m, top)); });
    const both = Math.max(body, feet), deep = both + (body - both) * w;
    g.position.y += deep;
    look();
    for (const m of w > 0 ? legs : []) {
      const d = depth(m, g.position.y + 0.8);
      if (d > 1e-3) { const by = d / g.scale.y; m.position.y += by; m.userData.up = { y: m.position.y, by }; }
    }
    return deep;
  };

  // ---------- 섬에 사는 동물의 각자 행동 ----------
  // [행동 시간(초), 거니는 빠르기]
  const HABIT = {
    cat: [6, 1.1], squirrel: [5, 1.8], dog: [4, 1.6], turtle: [9, 0.4], rabbit: [4.5, 1.6], fox: [4, 1.4], crab: [5, 0.8], gull: [7, 0.9],
    penguin: [4, 0.7], panda: [4, 0.7], deer: [7, 0.9], parrot: [4, 0.9], fennec: [5, 1.4], hedgehog: [5, 0.6], otter: [4.5, 1.2], monkey: [4, 1.5],
    hamster: [6, 1.3], bear: [8, 0.8], mouse: [4, 2.4], capybara: [9, 0.7], lamb: [7, 0.8], hermit: [6, 0.5], owl: [5, 0.6], frog: [4.5, 1],
    seal: [5, 0.7], raccoon: [5, 1.2], crane: [5, 0.8], flamingo: [7, 0.7], mole: [5, 0.6], croc: [5, 0.6], tiger: [4, 1.5], elephant: [6, 0.8],
  };
  // 행동 s 초째의 모습을 입힌다. 시작한 자리에서 옮길 거리(dx, dz), 떠 있는 높이(lift), 방향(yaw)을 돌려준다.
  const habit = (g, kind, s, t, dt) => {
    const T = THREE, P = Math.PI, dur = HABIT[kind][0], u = Math.min(1, s / dur);
    const env = Math.min(1, s * 2, (dur - s) * 2), k = Math.max(0, env); // 시작과 끝을 부드럽게
    const hop = (n, h) => Math.abs(Math.sin(u * P * n)) * h * k;
    const out = { dx: 0, dz: 0, lift: 0, yaw: 0 };
    let what = 'idle', phase = 0;
    if (kind === 'cat' || kind === 'hamster' || kind === 'bear' || kind === 'squirrel') what = 'sit';
    if (kind === 'turtle' || kind === 'capybara') what = 'sleep';
    if (['dog', 'crab', 'mouse', 'deer', 'lamb'].includes(kind)) { what = 'walk'; phase = s * (kind === 'deer' || kind === 'lamb' ? 2 : 14); }
    if (kind === 'squirrel' && u < 0.35) what = 'idle';
    const o = move(g, what, t, phase, dt), shape = body(kind);
    const legs = new Set(g.userData.legs.map(l => l.m)), neck = shape === 'low' ? new T.Vector3(0, 0.4, 0.4) : shape === 'up' ? new T.Vector3(0, 0.88, 0) : new T.Vector3(0, 0.72, 0.28);
    const head = (x, y, z) => {
      const q = new T.Quaternion().setFromEuler(new T.Euler(x * k, y * k, z * k, 'YXZ')), [cy, cz] = cut(kind);
      for (const m of pieces(g)) { const p = m.userData.rest.p; if (!legs.has(m) && p.y > cy && p.z > cz) { m.position.sub(neck).applyQuaternion(q).add(neck); m.quaternion.premultiply(q); } }
    };
    const paws = fn => { for (const m of legs) { const p = m.userData.rest.p; if (p.z > 0) fn(m, Math.sign(p.x || 1)); } };
    const squash = (sy, sxz) => g.scale.set(g.scale.x * (1 + (sxz - 1) * k), g.scale.y * (1 + (sy - 1) * k), g.scale.z * (1 + (sxz - 1) * k));
    // 몸 가운데(높이 h)를 축으로 굴러도 땅에 묻히지 않게
    const spin = (axis, a, h) => { g.rotation[axis] += a; out.lift += h * (1 - Math.cos(a)); };
    const lick = 0.5 + 0.5 * Math.sin(s * 6);
    if (kind === 'cat') { head(0.3 + lick * 0.25, 0.25, 0.25); paws((m, side) => { if (side > 0) { m.position.y += (0.3 + lick * 0.08) * k; m.position.z += 0.2 * k; m.rotation.x -= 1.7 * k; } }); }
    if (kind === 'squirrel') { if (u < 0.35) out.lift += hop(4 / 0.35, 0.35); else head(0.3 + lick * 0.15, 0, 0); }
    if (kind === 'dog') { const a = s * 5; out.yaw = a; out.dx = Math.sin(a) * 0.3 * k; out.dz = Math.cos(a) * 0.3 * k; head(0, -0.6, 0); }
    if (kind === 'rabbit') { out.lift += hop(7, 0.5); out.dx = Math.sin(u * P * 2) * 0.7 * k; out.yaw = Math.cos(u * P * 2) > 0 ? 1.2 : -1.2; }
    if (kind === 'fox') { const j = u < 0.35 ? 0 : Math.max(0, Math.sin(Math.min(1, (u - 0.35) / 0.35) * P)); if (u < 0.35) squash(0.8, 1.08); out.lift += j * 0.8; const dive = Math.max(0, Math.min(1, (u - 0.52) / 0.07, (0.88 - u) / 0.07)); g.rotation.x += (dive * 0.8 - j * 0.3 * (1 - dive)) * k; }
    if (kind === 'crab') out.dx = Math.sin(s * 2.4) * 0.8 * k;
    if (kind === 'gull') { const a = u * P * 4, up = Math.max(0, Math.min(1, s, (dur - s) * 0.8)); out.dx = Math.sin(a) * 1.3 * up; out.dz = (Math.cos(a) - 1) * 0.8 * up; out.lift += up * (1.3 + Math.sin(a * 2) * 0.15); out.yaw = a + P / 2 * up; g.rotation.z += 0.25 * up; for (const m of legs) { m.scale.y *= 1 - 0.7 * up; m.position.y += 0.15 * up; } }
    if (kind === 'penguin') { const j = Math.min(1, s * 2, (dur - s) * 2); g.rotation.x += 1.35 * j; out.lift += 0.2 * j; out.dz = Math.sin(u * P) * 1.1; }
    if (kind === 'panda') spin('x', Math.min(1, u * 1.2) * P * 4, 0.42);
    if (kind === 'otter') spin('z', Math.min(1, u * 1.2) * P * 4, 0.25);
    if (kind === 'monkey') { const j = Math.max(0, Math.min(1, (u * 3) % 1.5)); if (u < 1) { out.lift += Math.sin(j * P) * 0.8; spin('x', -j * P * 2, 0.42); } }
    if (kind === 'deer' || kind === 'lamb') { head(kind === 'deer' ? 1.1 : 0.7, Math.sin(s * 1.3) * 0.2, 0); }
    if (kind === 'parrot') { out.lift += hop(10, 0.3); g.rotation.z += Math.sin(s * 14) * 0.25 * k; }
    if (kind === 'fennec') { head(0.55, 0, 0); paws((m, side) => { const d = Math.max(0, Math.sin(s * 14) * side); m.position.y += d * 0.15 * k; m.position.z += (0.12 + d * 0.1) * k; m.rotation.x -= d * 1.2 * k; }); g.rotation.x += 0.15 * k; }
    if (kind === 'hedgehog') { squash(1.15, 0.8); g.rotation.x += 0.5 * k; }
    if (kind === 'hamster') { head(0.15 + lick * 0.1, 0, 0); squash(1, 1 + Math.abs(Math.sin(s * 7)) * 0.14); }
    if (kind === 'bear') head(0.35 + Math.sin(s * 1.5) * 0.15, 0, 0.2);
    if (kind === 'mouse') { out.dx = Math.max(-1, Math.min(1, Math.sin(s * 3) * 2)) * 0.6 * k; out.yaw = Math.cos(s * 3) > 0 ? P / 2 : -P / 2; }
    if (kind === 'hermit') { squash(0.7, 1.05); out.lift -= 0.12 * k; }
    if (kind === 'owl') head(0, u * P * 4 / (k || 1), 0);
    if (kind === 'frog') { if (u < 0.6) out.lift += hop(5, 0.5); else squash(1 + Math.sin(s * 12) * 0.12, 1.08); }
    // 한 점을 축으로 조건에 맞는 조각만 돌린다
    const swing = (test, pivot, x, y = 0, z = 0) => {
      const q = new T.Quaternion().setFromEuler(new T.Euler(x * k, y * k, z * k)), at = new T.Vector3(...pivot);
      for (const m of pieces(g)) if (test(m.userData.rest.p, m)) { m.position.sub(at).applyQuaternion(q).add(at); m.quaternion.premultiply(q); }
    };
    if (kind === 'seal') { // 배로 미끄러진 뒤 지느러미로 짝짝
      if (u < 0.45) out.dz = Math.sin(u / 0.45 * P / 2) * 1.2 * k;
      else { out.dz = 1.2 * k; const c = Math.max(0, Math.sin(s * 11)); for (const side of [1, -1]) swing(p => p.x * side > 0.3 && p.y < 0.25, [side * 0.25, 0.2, 0.1], 0, -side * c * 1.1, side * 0.5); head(-0.25, 0, 0); }
    }
    if (kind === 'raccoon') { head(0.28 + Math.sin(s * 8) * 0.05, 0, 0); paws((m, side) => { m.position.y += (0.28 + Math.sin(s * 9) * side * 0.05) * k; m.position.z += 0.22 * k; m.position.x += Math.sin(s * 9) * 0.04 * k; m.rotation.x -= 1.4 * k; }); g.rotation.x -= 0.1 * k; }
    if (kind === 'crane') { // 날개를 펴고 폴짝폴짝 춤
      out.lift += hop(6, 0.6); out.yaw = Math.sin(u * P * 4) * 0.8 * k;
      const flap = Math.abs(Math.sin(u * P * 6));
      for (const m of pieces(g)) if (m.userData.wing && k > 0) { const side = m.userData.wing; m.scale.copy(m.userData.open).multiplyScalar(k); m.position.set(side * (0.25 + 0.5 * k), 1.02 + (flap - 0.2) * 0.45 * k, -0.1); m.rotation.z = side * (flap - 0.2) * 0.95; }
      head(-0.4 * flap, 0, 0);
    }
    if (kind === 'flamingo') swing(p => p.y > 1.12 && p.z > 0.15, [0, 1.12, 0.28], 2.35 + Math.sin(s * 14) * 0.08);
    if (kind === 'mole') { // 땅에 쏙 들어갔다가 튀어 나온다
      const down = u < 0.2 ? u / 0.2 : u < 0.55 ? 1 : u < 0.65 ? 1 - (u - 0.55) / 0.1 : 0;
      g.scale.y *= 1 - 0.75 * down; out.lift += u > 0.62 && u < 0.85 ? Math.sin((u - 0.62) / 0.23 * P) * 0.5 : 0;
      if (u < 0.2) out.yaw = s * 14;
    }
    if (kind === 'croc') { const open = Math.sin(u * P); swing(p => p.z > 0.6 && p.y > 0.38 && p.y < 0.55, [0, 0.38, 0.58], -0.75 * open); swing(p => p.z < -0.7, [0, 0.3, -0.6], 0, Math.sin(s * 5) * 0.35); }
    if (kind === 'tiger') { // 웅크렸다가 덮친다
      if (u < 0.45) { squash(0.78, 1.1); out.yaw = Math.sin(s * 14) * 0.12; }
      else { const j = Math.min(1, (u - 0.45) / 0.3); out.lift += Math.sin(j * P) * 0.9; out.dz = j * 1.3 * k; g.rotation.x -= Math.cos(j * P) * 0.35 * (j < 1 ? 1 : 0); }
    }
    if (kind === 'elephant') { // 코를 치켜들고 물을 뿜는다
      const up = Math.min(1, Math.sin(u * P) * 1.6);
      swing(p => p.z > 0.66 && Math.abs(p.x) < 0.01 && p.y < 0.95, [0, 0.93, 0.66], -2.1 * up);
      swing(p => Math.abs(p.x) > 0.4, [0, 1.02, 0.22], 0, Math.sin(s * 5) * 0.12);
      if (up > 0.85) for (const m of pieces(g)) if (m.userData.spray !== undefined) { const j = m.userData.spray, q = (s * 0.9 + j / 14) % 1; m.scale.setScalar(0.5 + (j % 3) * 0.3); m.position.set(Math.sin(j * 2.4) * q * 0.4, 1.45 + Math.sin(q * P * 0.85) * 0.8 - q * 0.2, 0.9 - q * 1.5); }
    }
    out.y = o.y; out.rx = o.rx; out.rz = o.rz;
    return out;
  };

  // 배와 섬에 있는 동물을 관리한다
  const create = (scene, ship, camp) => {
    const T = THREE, { lerp } = Sim;
    let act = null, props = [], parts = null;
    let pal = null, palI = -1, wild = null, wildI = -1, aboard = true, stuck = 0, phase = 0, walking = false, face = 0;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    { const x = c.getContext('2d'); x.font = 'bold 52px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#0f4152'; x.strokeText('z', 32, 32); x.fillStyle = '#fff'; x.fillText('z', 32, 32); }
    const tex = new T.CanvasTexture(c), zs = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });
    const drop = g => { if (!g) return; g.removeFromParent(); g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); };
    const ground = (x, z) => World.ground(camp.island, x, z);
    const put = (g, x, z) => { g.position.set(x, ground(x, z), z); };
    const toBoat = () => { if (!pal) return; rest(pal); ship.root.add(pal); pal.position.set(0, 0.85, 2.4); pal.rotation.set(0, 0, 0); step(pal, 0, 0); };
    const toShore = () => {
      if (!pal) return;
      scene.add(pal);
      const m = camp.position, p = ['follow', 'sit'].map(k => [slot(m, camp.heading, k), slot(m, camp.heading, k, -1)]).flat().find(q => camp.canStand(q.x, q.z)) || m;
      put(pal, p.x, p.z); face = camp.heading; walking = false;
    };
    // 섬 동물이 지금 하는 일: 거닐기와 제 행동을 번갈아 한다. home 둘레를 벗어나지 않는다.
    let life = null;
    const roam = (t, dt) => {
      const m = camp.position, q = wild.position, kind = wild.userData.kind, [dur, speed] = HABIT[kind], soft = r => 1 - Math.exp(-dt * r);
      const d = Math.hypot(q.x - m.x, q.z - m.z);
      const closing = life.d - d > 0.01 && d < 30;
      life.wait = closing ? 0.6 : Math.max(0, life.wait - dt); life.d = d;
      life.met = d < (life.met ? 6 : 4.4);
      if (life.met || life.wait > 0) { // 뱃사공이 가까우면 멈추고 쳐다본다
        const o = move(wild, 'idle', t + 2, 0, dt);
        life.lift *= Math.exp(-dt * 6); life.rx *= Math.exp(-dt * 6); life.rz *= Math.exp(-dt * 6); life.mode = 'rest'; life.s = 0;
        wild.rotation.x += life.rx; wild.rotation.z += life.rz;
        wild.rotation.y = turn(wild.rotation.y, Math.atan2(m.x - q.x, m.z - q.z), soft(9));
        q.y = ground(q.x, q.z) + o.y + life.lift + Math.max(0, Math.sin(t * 2.2)) * 0.12;
        return;
      }
      life.s += dt;
      if (life.mode === 'act' && life.s >= dur) { life.mode = 'rest'; life.s = 0; life.rx = life.rz = 0; }
      if (life.mode === 'rest' && life.s > 0.8) { // 새로 거닐 곳
        for (let n = 0; n < 8; n++) {
          const a = Math.random() * Math.PI * 2, r = 1 + Math.random() * 2, x = life.home.x + Math.sin(a) * r, z = life.home.z + Math.cos(a) * r;
          if (camp.canStand(x, z)) { life.goal = { x, z }; life.mode = 'walk'; life.s = 0; delete q.way; break; }
        }
      }
      if (life.mode === 'walk') {
        const n = Rest.walk(q, life.goal, dt, camp.canStand, speed);
        if (n.moving) { wild.rotation.y = turn(wild.rotation.y, Math.atan2(n.x - q.x, n.z - q.z), soft(9)); q.x = n.x; q.z = n.z; life.phase += dt * speed * 6; }
        else { life.mode = 'act'; life.s = 0; life.at = { x: q.x, z: q.z, ry: wild.rotation.y }; }
      }
      if (life.mode === 'act') {
        const h = habit(wild, kind, life.s, t, dt), at = life.at;
        const c = Math.cos(at.ry), s = Math.sin(at.ry), x = at.x + h.dx * c + h.dz * s, z = at.z - h.dx * s + h.dz * c;
        if (camp.canStand(x, z)) { q.x = x; q.z = z; }
        // 토끼와 생쥐는 방향을 바꿀 때 돌아서고, 나머지는 그대로 돈다
        wild.rotation.y = kind === 'rabbit' || kind === 'mouse' ? turn(wild.rotation.y, at.ry + h.yaw, soft(15)) : at.ry + h.yaw;
        life.lift = h.lift;
        // 하다가 멈추면 이 기울기에서 서서히 선다
        life.rx = turn(0, wild.rotation.x - h.rx, 1); life.rz = turn(0, wild.rotation.z - h.rz, 1);
        q.y = ground(q.x, q.z) + h.y + h.lift;
        return;
      }
      const o = move(wild, life.mode === 'walk' ? 'walk' : 'idle', t + 2, life.phase, dt);
      life.lift *= Math.exp(-dt * 6);
      q.y = ground(q.x, q.z) + o.y + life.lift;
    };
    // 섬의 동물은 뱃사공에게서 조금 떨어진 곳에 둔다
    const spawn = i => {
      if (i === palI) return;
      wild = build(i); wildI = i; scene.add(wild);
      const m = camp.position, s = camp.island, a = Math.atan2(s.x - m.x, s.z - m.z);
      let p = null;
      for (const r of [6, 5, 7, 4]) { for (const d of [0.5, -0.5, 1.1, -1.1, 0, 1.8, -1.8, 2.6]) { const x = m.x + Math.sin(a + d) * r, z = m.z + Math.cos(a + d) * r; if (camp.canStand(x, z)) { p = { x, z }; break; } } if (p) break; }
      p = p || m; put(wild, p.x, p.z);
      life = { home: { x: p.x, z: p.z }, mode: 'rest', s: 0, phase: 0, lift: 0, goal: null, at: null, met: false, rx: 0, rz: 0, d: 0, wait: 0 };
    };
    // ---------- 눌러서 하는 동작과 특기 ----------
    // 계속 이어지는 동작: 그만둘 때까지 걷거나 앉아도 유지된다
    const KEEP = ['hold', 'shoulder', 'hat', 'ride'];
    const LONG = { joy: 2.1, pet: 1.8, eat: 2.6, sit: 2.5, spin: 1.3, jump: 1, found: 1.4, lap: 7, paw: 2.5, hop3: 2.4, pounce: 2.2, sidestep: 4, fly: 5, slide: 3, roll: 3, mimic: 3, dig: 3.5, curl: 3, fetch: 5.5, flip: 1.3, puff: 3, hug: 4, onsen: 9, pillow: 9, shell: 3, head: 3, chorus: 4, call: 12, hide: Infinity, ball: 14 };
    // 뱃사공의 자세를 바꾸는 특기
    const POSE = { lap: 'sit', onsen: 'sit', pillow: 'lie' };
    const prop = () => { const g = new T.Group(); scene.add(g); props.push(g); return g; };
    const bit = (g, geo, color, x, y, z, opt) => World.add(g, geo, World.lambert(color, opt), x, y, z);
    const stop = () => {
      if (!act) { if (pal) pal.scale.setScalar(SIZE); return; } // 숨 쉬던 크기를 되돌린다 (집 안의 친구가 베껴 간다)
      const a = act; act = null;
      camp.carry(false); camp.mount(0);
      if (POSE[a.name] && camp.pose === POSE[a.name]) camp.set('stand');
      for (const g of props) { g.removeFromParent(); g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); }
      props = [];
      if (parts) { for (const o of parts) { o.m.position.copy(o.p); o.m.quaternion.copy(o.q); } parts = null; }
      if (!pal) return;
      pal.scale.setScalar(SIZE); pal.rotation.x = pal.rotation.z = 0;
      if (!aboard && !camp.canStand(pal.position.x, pal.position.z)) toShore();
    };
    const start = (name, data = {}) => {
      if (!pal) return false;
      stop();
      if (!aboard) rest(pal); // 특기는 처음 모양에서 시작한다
      if (!aboard && POSE[name]) camp.set(POSE[name]);
      act = { name, t: 0, dur: LONG[name] || Infinity, ...data };
      if (name === 'hold') camp.carry(true);
      if (name === 'ride') camp.mount(act.seat);
      if (aboard) return true;
      const m = camp.position, h = camp.heading, f = { x: Math.sin(h), z: Math.cos(h) };
      act.from = { x: pal.position.x, z: pal.position.z };
      // 뱃사공에게 가려지지 않게 화면(eye) 쪽 곁에서 한다
      const eye = act.eye, to0 = eye ? Math.atan2(eye.x - m.x, eye.z - m.z) : h;
      act.front = [0.9, -0.9, 1.4, -1.4, 0.4, -0.4, 2.2, -2.2, 3.14].map(b => ({ x: m.x + Math.sin(to0 + b) * 1.7, z: m.z + Math.cos(to0 + b) * 1.7 })).find(q => camp.canStand(q.x, q.z)) || { x: m.x, z: m.z };
      // 어깨는 화면에 보이는 쪽
      act.side = eye && (eye.x - m.x) * f.z - (eye.z - m.z) * f.x < 0 ? -1 : 1;
      if (name === 'eat') { const g = prop(); bit(g, new T.SphereGeometry(0.22, 10, 8), 0x7fa8c8, 0, 0, 0).scale.set(1.5, 0.6, 0.5); bit(g, new T.ConeGeometry(0.14, 0.22, 4), 0x7fa8c8, -0.4, 0, 0).rotation.z = -Math.PI / 2; act.food = g; }
      if (name === 'ball') {
        const g = prop(); bit(g, new T.SphereGeometry(0.24, 14, 10), 0xd8412f, 0, 0, 0); bit(g, new T.TorusGeometry(0.24, 0.05, 6, 20), 0xfff3d6, 0, 0, 0); act.ball = g;
        const to = [7, 5.5, 4, 2.5].flatMap(d => [0, 0.5, -0.5, 1.2, -1.2, 2.2, -2.2, 3.14].map(b => ({ x: m.x + Math.sin(h + b) * d, z: m.z + Math.cos(h + b) * d }))).find(q => camp.canStand(q.x, q.z));
        act.to = to || act.front; act.phase = 'fly';
      }
      if (name === 'fetch') {
        const s = camp.island; let a = Math.atan2(m.x - s.x, m.z - s.z), r = Math.hypot(m.x - s.x, m.z - s.z);
        while (r < s.r * 2 && World.ground(s, s.x + Math.sin(a) * r, s.z + Math.cos(a) * r) > -0.6) r += 0.5;
        act.sea = { x: s.x + Math.sin(a) * (r + 1), z: s.z + Math.cos(a) * (r + 1) };
        const g = prop(); bit(g, new T.SphereGeometry(0.24, 10, 8), 0x9fc4dd, 0, 0, 0).scale.set(1.5, 0.55, 0.45); g.visible = false; act.fish = g;
      }
      if (name === 'onsen') {
        const g = prop(); g.position.set(m.x, ground(m.x, m.z), m.z);
        for (let i = 0; i < 14; i++) bit(g, new T.DodecahedronGeometry(0.38), 0x8b8279, Math.cos(i * 0.449) * 2.1, 0.2, Math.sin(i * 0.449) * 2.1);
        bit(g, new T.CylinderGeometry(2, 2, 0.12, 28), 0x9fe4e0, 0, 0.5, 0, { transparent: true, opacity: 0.72 });
        act.steam = [0, 1, 2, 3, 4].map(() => bit(g, new T.SphereGeometry(0.22, 8, 6), 0xffffff, 0, 0, 0, { transparent: true, opacity: 0.4 }));
      }
      if (name === 'dig') act.sand = [0, 1, 2, 3, 4, 5].map(() => bit(prop(), new T.DodecahedronGeometry(0.12), 0xe2c98a, 0, 0, 0));
      if (name === 'head') parts = pal.children.flatMap(c => (c.userData.deco ? c.children : [c])).filter(c => c.position.y > 0.72).map(c => ({ m: c, p: c.position.clone(), q: c.quaternion.clone() }));
      return true;
    };
    const axis = new THREE.Vector3(0, 1, 0), spinQ = new THREE.Quaternion(), pivot = new THREE.Vector3();
    // 한 장면만큼 동작을 진행한다
    const drive = dt => {
      const a = act; a.t += dt;
      const m = camp.position, p = pal.position, h = camp.heading, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h), k = Math.min(1, a.t / a.dur), t = a.t;
      const up = camp.pose === 'stand' || camp.moving ? 0.75 : camp.pose === 'lie' ? 0 : Interact.SIT; // 뱃사공 몸의 높이. 앉으면 SIT 만큼 내려간다
      const toMan = () => Math.atan2(m.x - p.x, m.z - p.z), near = Math.min(1, t * 4);
      const aside = { x: lerp(a.from.x, a.front.x, near), z: lerp(a.from.z, a.front.z, near) };
      const lying = camp.pose === 'lie' && !camp.moving; // 누운 동안에는 낮은 자리에 둔다
      // 뱃사공 기준 [옆, 높이, 앞] 자리에 올린다
      const on = (side, y, fwd, size) => { p.set(m.x + rx * side + fx * fwd, m.y + y, m.z + rz * side + fz * fwd); pal.rotation.set(0, h, 0); if (size) pal.scale.setScalar(size); };
      const at = (q, lift2 = 0) => { p.set(q.x, ground(q.x, q.z) + lift2, q.z); };
      // 걸어가기. 막히면 곧장 옮긴다.
      const go = (q, v) => {
        const n = Rest.walk(p, q, dt, camp.canStand, v);
        if (n.moving) { pal.rotation.y = Math.atan2(n.x - p.x, n.z - p.z); p.x = n.x; p.z = n.z; phase += dt * v * 2.2; step(pal, phase, 1); }
        p.y = ground(p.x, p.z) + Math.abs(Math.sin(phase)) * 0.05;
        return !n.moving;
      };
      // 제자리에서 하는 동작의 바탕: 뱃사공을 본다
      const face2 = () => { at(aside); pal.rotation.set(0, toMan(), 0); step(pal, 0, 0); };
      switch (a.name) {
        case 'pet': case 'found': face2(); pal.rotation.z = Math.sin(t * 9) * 0.14; p.y += Math.abs(Math.sin(t * 6)) * (a.name === 'found' ? 0.6 : 0.12); break;
        case 'eat': at(a.front); pal.rotation.set(Math.max(0, Math.sin(t * 8)) * 0.28, toMan(), 0); a.food.position.set(p.x + (m.x - p.x) * 0.4, ground(p.x, p.z) + 0.3, p.z + (m.z - p.z) * 0.4); a.food.scale.setScalar(Math.max(0.01, 1 - k)); break;
        case 'sit': face2(); pal.rotation.x = -0.45 * Math.min(1, t * 4); break;
        case 'spin': face2(); pal.rotation.y += k * 12.566; break;
        // 친구가 된 날: 세 번 폴짝 뛰며 한 바퀴 돈다
        case 'joy': face2(); p.y += Math.abs(Math.sin(k * 3 * Math.PI)) * 0.9; pal.rotation.y += Math.max(0, Math.min(1, k * 3 - 1)) * 6.283; pal.rotation.z = Math.sin(t * 14) * 0.12; break;
        case 'jump': face2(); p.y += Math.sin(k * Math.PI) * 1.4; break;
        case 'paw': face2(); pal.rotation.x = -0.4; pal.rotation.z = Math.sin(t * 7) * 0.18; break;
        case 'hop3': { face2(); const n = Math.min(2, Math.floor(k * 3)); p.y += Math.abs(Math.sin(k * 3 * Math.PI)) * (0.6 + n * 0.7); break; }
        case 'pounce': { at({ x: lerp(a.from.x, a.front.x, Math.min(1, k * 1.8)), z: lerp(a.from.z, a.front.z, Math.min(1, k * 1.8)) }, k < 0.55 ? Math.sin(k / 0.55 * Math.PI) * 2 : -0.25); pal.rotation.set(k < 0.55 ? k * 2.6 : 1.5, toMan(), 0); break; }
        case 'sidestep': { const s = Math.sin(t * 3) * 1.1; at({ x: a.front.x + rx * s, z: a.front.z + rz * s }, Math.abs(Math.sin(t * 9)) * 0.2); pal.rotation.set(0, h + Math.PI, Math.sin(t * 6) * 0.25); step(pal, t * 14, 1); break; }
        case 'fly': { const b = t * 3; p.set(m.x + Math.sin(b) * 1.8, m.y + 2.4 + up + Math.sin(t * 5) * 0.25, m.z + Math.cos(b) * 1.8); pal.rotation.set(0, b + Math.PI / 2, -0.4); break; }
        case 'slide': { const s = Math.sin(k * Math.PI), q = { x: a.front.x + fx * s * 4, z: a.front.z + fz * s * 4 }; at(camp.canStand(q.x, q.z) ? q : a.front, 0.1); pal.rotation.set(1.35, k < 0.5 ? h : h + Math.PI, 0); break; }
        case 'roll': { const s = Math.sin(k * 6.283) * 2, q = { x: a.front.x + rx * s, z: a.front.z + rz * s }; if (camp.canStand(q.x, q.z)) at(q, 0.35); pal.rotation.set(0, h + Math.PI, -s * 3.1); break; }
        case 'mimic': face2(); pal.rotation.z = Math.sin(t * 8) * 0.2; p.y += Math.abs(Math.sin(t * 8)) * 0.15; break;
        case 'dig': at(a.front); pal.rotation.set(0.55 + Math.sin(t * 18) * 0.15, h, 0); a.sand.forEach((s, i) => { const u = (t * 1.8 + i / 6) % 1; s.position.set(p.x - fx * u * 1.3 + rx * (i - 2.5) * 0.16, ground(p.x, p.z) + Math.sin(u * Math.PI) * 0.9, p.z - fz * u * 1.3 + rz * (i - 2.5) * 0.16); }); break;
        case 'curl': face2(); { const c = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2); pal.scale.set(SIZE, SIZE * (1 - 0.3 * c), SIZE * (1 - 0.3 * c)); pal.rotation.x = k > 0.3 && k < 0.8 ? (k - 0.3) * 12.566 : 0; p.y += 0.2; } break;
        case 'flip': face2(); p.y += Math.sin(k * Math.PI) * 2; pal.rotation.x = -k * 6.283; break;
        case 'puff': { face2(); const s = 1 + Math.abs(Math.sin(t * 5)) * 0.45; pal.scale.set(SIZE * s, SIZE * (2 - s * 0.95), SIZE * s); break; }
        case 'shell': { face2(); const s = k < 0.25 ? 1 - k * 2.6 : k < 0.75 ? 0.35 : 0.35 + (k - 0.75) * 2.6; pal.scale.set(SIZE, SIZE * s, SIZE); break; }
        case 'head': {
          face2();
          spinQ.setFromAxisAngle(axis, Math.sin(k * 6.283) * 2.8);
          // 머리 조각만 목을 축으로 돌린다
          let z = 0; for (const o of parts) z += o.p.z; pivot.set(0, 0, z / (parts.length || 1));
          for (const o of parts) { o.m.position.copy(o.p).sub(pivot).applyQuaternion(spinQ).add(pivot); o.m.quaternion.copy(spinQ).multiply(o.q); }
          break;
        }
        case 'chorus': face2(); pal.scale.set(SIZE * (1 + Math.abs(Math.sin(t * 7)) * 0.2), SIZE, SIZE); p.y += Math.abs(Math.sin(t * 3.5)) * 0.35; break;
        case 'lap': on(0, 0.3, 0.55, SIZE * 0.8); pal.rotation.set(0, h + Math.PI / 2, Math.sin(t * 2.4) * 0.05); break;
        case 'hug': on(0, up > 0 ? 0.35 : 0, 0.85, SIZE * 1.5); pal.rotation.set(-0.15, h + Math.PI, Math.sin(t * 2) * 0.1); break;
        case 'onsen': on(1.15, 0.05, 0.1); p.y = ground(m.x, m.z) + 0.25 + Math.sin(t * 2) * 0.04; pal.rotation.y = h - 0.3; a.steam.forEach((s, i) => { const u = (t * 0.35 + i / 5) % 1; s.position.set(Math.sin(i * 2.5) * 1.3, 0.7 + u * 2, Math.cos(i * 2.5) * 1.3); s.scale.setScalar(Math.sin(u * Math.PI)); }); break;
        case 'pillow': on(0, 0, -1.55, SIZE * 1.2); pal.rotation.set(0, h + Math.PI / 2, 0); pal.scale.y = SIZE * (0.75 + Math.sin(t * 1.6) * 0.03); break;
        case 'hold': on(0, lying ? 0.7 : 0.55 + up, lying ? 0 : 0.6, SIZE * 0.7); pal.rotation.y = h + 0.6; p.y += Math.sin(t * 2) * 0.03; break;
        case 'shoulder': on(0.55 * a.side, lying ? 0.3 : 1.35 + up, lying ? -0.8 : 0.05, SIZE * 0.55); p.y += Math.abs(Math.sin(t * 2)) * 0.05; break;
        case 'hat': on(0, lying ? 0.85 : 2.12 + up, lying ? -1.02 : 0, SIZE * 0.45); pal.rotation.y = h + Math.sin(t * 1.4) * 0.7; break;
        case 'ride': { on(0, -camp.position.y + ground(m.x, m.z), a.fwd, a.size); if (camp.moving) { phase += dt * 9; step(pal, phase, 1); p.y += Math.abs(Math.sin(phase)) * 0.05; } else step(pal, 0, 0); break; }
        case 'ball': {
          const b = a.ball.position;
          if (a.phase === 'fly') {
            const u = Math.min(1, t / 0.8);
            b.set(lerp(m.x, a.to.x, u), lerp(m.y + 1.8, ground(a.to.x, a.to.z) + 0.24, u) + Math.sin(u * Math.PI) * 2.2, lerp(m.z, a.to.z, u));
            if (go(a.to, 7) && u >= 1) a.phase = 'back';
            if (t > 6) a.phase = 'back';
          } else {
            const near = Math.hypot(m.x - p.x, m.z - p.z) < 1.7, stuck2 = go(a.front, 6);
            b.set(p.x + Math.sin(pal.rotation.y) * 0.65, p.y + 0.6, p.z + Math.cos(pal.rotation.y) * 0.65);
            if (near || stuck2) { a.done = true; a.dur = a.t; }
          }
          break;
        }
        case 'fetch': {
          // 물가로 달려가 뛰어들고, 물고기를 물고 돌아온다
          const out = Math.min(1, t / 2), back = Math.max(0, Math.min(1, (t - 3) / 2.2)), u = out - back;
          const x = lerp(a.from.x, a.sea.x, u), z = lerp(a.from.z, a.sea.z, u), wet = World.ground(camp.island, x, z) < 0;
          pal.rotation.set(wet && t > 2 && t < 3 ? 0.9 : 0, Math.atan2(a.sea.x - a.from.x, a.sea.z - a.from.z) + (back > 0 ? Math.PI : 0), 0);
          p.set(x, Math.max(World.ground(camp.island, x, z), -0.25) + (t > 2 && t < 3 ? Math.sin((t - 2) * Math.PI) * 0.9 : 0), z);
          phase += dt * 14; step(pal, phase, t < 2 || t > 3 ? 1 : 0);
          a.fish.visible = t > 3; a.fish.position.set(p.x + Math.sin(pal.rotation.y) * 0.6, p.y + 0.55, p.z + Math.cos(pal.rotation.y) * 0.6); a.fish.rotation.y = pal.rotation.y + Math.PI / 2;
          if (k >= 1) a.done = true;
          break;
        }
        case 'call': {
          const there = go(a.to, 8);
          if (there) pal.rotation.y = toMan();
          if (there && (Math.hypot(m.x - p.x, m.z - p.z) < 3.2 || !camp.moving)) a.dur = Math.min(a.dur, a.t + 0.6);
          break;
        }
        case 'hide': p.set(a.x, ground(a.x, a.z), a.z); pal.rotation.set(0, toMan(), Math.sin(t * 5) * (Math.hypot(m.x - a.x, m.z - a.z) < 6 ? 0.12 : 0)); step(pal, 0, 0); break;
      }
      // 걷거나 자세를 바꾸면 제자리 동작은 그만둔다
      const busy = !KEEP.includes(a.name) && !['ball', 'call', 'hide', 'fetch', 'joy'].includes(a.name) && (camp.moving || (POSE[a.name] && camp.pose !== POSE[a.name]));
      if (a.t >= a.dur || busy) { const done = a.onEnd, ok = a.done || a.t >= a.dur; stop(); if (done && ok) done(); }
    };
    return {
      start, stop,
      get doing() { return act ? act.name : ''; },
      get keeping() { return !!act && KEEP.includes(act.name); },
      setPal(i) {
        if (i === palI) return;
        stop();
        drop(pal); pal = null; palI = i;
        if (i < 0) zs.forEach(z => { z.visible = false; });
        else { if (i === wildI) { drop(wild); wild = null; wildI = -1; } pal = build(i); if (aboard) toBoat(); else toShore(); }
        if (!aboard && !wild) spawn(camp.island.i);
      },
      land(i) { stop(); aboard = false; toShore(); spawn(i); },
      leave() { stop(); aboard = true; drop(wild); wild = null; wildI = -1; zs.forEach(z => { z.visible = false; }); toBoat(); },
      // 함께 다니는 친구의 모형과 종류 (꾸미기)
      get pal() { return pal; },
      get palIndex() { return palI; },
      // 함께하기: 섬의 동물이 친구가 된다
      adopt() { if (!wild) return; stop(); rest(wild); drop(pal); pal = wild; palI = wildI; wild = null; wildI = -1; },
      // 아직 따라오지 않는 섬 동물까지의 거리
      get wildIndex() { return wildI; },
      get wildPosition() { return wild ? wild.position : null; },
      get palPosition() { return pal && !aboard ? pal.position : null; },
      distance() { return wild ? Math.hypot(wild.position.x - camp.position.x, wild.position.z - camp.position.z) : Infinity; },
      update(t, dt, fishing, bobber) {
        if (wild) {
          const m = camp.position;
          // 뱃사공과 겹치지 않게 살짝 비켜선다
          const gx = wild.position.x - m.x, gz = wild.position.z - m.z, gap = Math.hypot(gx, gz);
          if (gap < 1.3) { const ux = gap ? gx / gap : 1, uz = gap ? gz / gap : 0, x = m.x + ux * 1.3, z = m.z + uz * 1.3; if (camp.canStand(x, z)) { wild.position.x = x; wild.position.z = z; } }
          roam(t, dt);
          settle(wild, ground);
        }
        zs.forEach(z => { z.visible = false; });
        if (!pal) return;
        if (act && !aboard) { drive(dt); settle(pal, ground); return; }
        if (aboard) {
          if (act) { act.t += dt; if (act.t >= act.dur) stop(); }
          // 낚시할 때는 찌가 있는 뱃전 쪽을 본다
          pal.rotation.y = fishing ? -Math.PI / 2 : Math.sin(t * 0.4) * 0.3;
          const o = move(pal, fishing ? 'sit' : 'idle', t, 0, dt);
          pal.position.y = 0.85 + o.y + (act ? Math.abs(Math.sin(t * 8)) * 0.16 : 0);
          pal.rotation.x = o.rx; pal.rotation.z = act ? Math.sin(t * 9) * 0.14 : o.rz;
          settle(pal, () => 0.85, true);
          return;
        }
        const m = camp.position, p = pal.position, soft = r => 1 - Math.exp(-dt * r);
        const what = mode(camp.pose, fishing, camp.moving);
        // 따라갈 때는 뱃사공이 홱 돌아도 자리가 천천히 돌아간다
        face = what === 'follow' ? turn(face, camp.heading, soft(3)) : camp.heading;
        let to = slot(m, face, what);
        if (!camp.canStand(to.x, to.z)) to = slot(m, face, what, -1);
        if (!camp.canStand(to.x, to.z)) to = { x: m.x, z: m.z };
        const d = Math.hypot(to.x - p.x, to.z - p.z);
        walking = gait(walking, d, what === 'follow' ? 0.9 : 0.35);
        let moved = false, want = pal.rotation.y;
        if (walking) {
          const v = pace(d), n = Rest.walk(p, to, dt, camp.canStand, v);
          moved = n.moving;
          if (moved) { want = Math.atan2(n.x - p.x, n.z - p.z); p.x = n.x; p.z = n.z; phase += dt * v * 2.2; }
          // 막혔거나 너무 멀면 곁으로 데려온다
          stuck = moved || d < 0.2 ? 0 : stuck + dt;
          if (stuck > 1.2 || d > 25) { p.x = to.x; p.z = to.z; stuck = 0; }
        }
        const y = ground(p.x, p.z);
        let doing = moved ? 'walk' : 'idle';
        if (!walking) {
          if (what === 'follow') want = Math.atan2(m.x - p.x, m.z - p.z);
          else if (what === 'sleep') { doing = 'sleep'; want = camp.heading; }
          else if (what === 'dance') { doing = 'dance'; want = Math.atan2(m.x - p.x, m.z - p.z) + Math.sin(t * 3) * 0.9; }
          else if (what === 'watch' && bobber) { doing = 'sit'; want = Math.atan2(bobber.x - p.x, bobber.z - p.z); }
          else { doing = 'sit'; want = camp.heading; }
        }
        const o = move(pal, doing, t, phase, dt);
        pal.rotation.y = turn(pal.rotation.y, want, soft(9));
        pal.rotation.x = o.rx; pal.rotation.z = o.rz;
        p.y = y + o.y;
        settle(pal, ground);
        if (what === 'sleep' && !walking) zs.forEach((z, i) => { const k = (t * 0.35 + i / 3) % 1; z.visible = true; z.position.set(p.x + Math.sin(k * 5 + i) * 0.2, y + 0.8 + k * 1.4, p.z); z.scale.setScalar(0.25 + k * 0.35); z.material.opacity = Math.sin(k * Math.PI); });
      },
    };
  };

  // 친구들 창에 쓸 그림. 만난 동물만 한 번씩 그린다. 못 그리면 빠진 채로 돌려준다.
  const pics = {};
  const pictures = want => {
    const todo = want.filter(i => !pics[i]);
    if (!todo.length) return pics;
    const T = THREE;
    let r;
    try {
      r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setSize(150, 130);
      const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 150 / 130, 0.1, 50), d = new T.DirectionalLight(0xffffff, 1.6);
      d.position.set(3, 5, 4); cam.position.set(2.6, 2.1, 3.9); cam.lookAt(0, 0.78, 0); sc.add(new T.HemisphereLight(0xffffff, 0x8a7a60, 2.2), d);
      for (const i of todo) { const g = make(LIST[i][0]); sc.add(g); r.render(sc, cam); pics[i] = r.domElement.toDataURL(); sc.remove(g); g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); }
    } catch {} finally { if (r) { r.dispose(); r.forceContextLoss(); } }
    return pics;
  };

  return { LIST, eul, turn, gait, pace, clean, mode, slot, body, pose, fade, move, HABIT, habit, settle, make, create, pictures };
})();
if (typeof module !== 'undefined') module.exports = Animals;
