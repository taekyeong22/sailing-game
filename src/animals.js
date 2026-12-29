// 섬의 동물 친구 24종 (ISLANDS 순서): 모양, 저장, 함께하는 움직임
const Animals = (() => {
  const LIST = [['cat', '고양이', '🐱'], ['squirrel', '다람쥐', '🐿️'], ['dog', '강아지', '🐶'], ['turtle', '거북', '🐢'], ['rabbit', '토끼', '🐰'], ['fox', '여우', '🦊'], ['crab', '꽃게', '🦀'], ['gull', '갈매기', '🕊️'],
    ['penguin', '펭귄', '🐧'], ['panda', '판다', '🐼'], ['deer', '사슴', '🦌'], ['parrot', '앵무새', '🦜'], ['fennec', '사막여우', '🦊'], ['hedgehog', '고슴도치', '🦔'], ['otter', '수달', '🦦'], ['monkey', '원숭이', '🐵'],
    ['hamster', '햄스터', '🐹'], ['bear', '아기 곰', '🐻'], ['mouse', '생쥐', '🐭'], ['capybara', '카피바라', '🦫'], ['lamb', '아기 양', '🐑'], ['hermit', '소라게', '🐚'], ['owl', '부엉이', '🦉'], ['frog', '청개구리', '🐸']];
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
    const g = make(LIST[i][0]); g.scale.setScalar(SIZE); g.rotation.order = 'YXZ';
    g.userData.legs = g.children.filter(m => m.userData.leg || (m.position.y < 0.3 && m.position.y > 0)).map(m => ({ m, y: m.position.y, z: m.position.z, k: Math.sign(m.position.x || 1) * Math.sign(m.position.z || 1) }));
    return g;
  };
  const step = (g, phase, k = 1) => { for (const l of g.userData.legs) { const s = Math.sin(phase) * l.k * k; l.m.position.z = l.z + s * 0.12; l.m.position.y = l.y + Math.max(0, s) * 0.06; } };

  // 배와 섬에 있는 동물을 관리한다
  const create = (scene, ship, camp) => {
    const T = THREE;
    let pal = null, palI = -1, wild = null, wildI = -1, aboard = true, stuck = 0, phase = 0, walking = false, stride = 0, face = 0, lift = 0;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    { const x = c.getContext('2d'); x.font = 'bold 52px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#0f4152'; x.strokeText('z', 32, 32); x.fillStyle = '#fff'; x.fillText('z', 32, 32); }
    const tex = new T.CanvasTexture(c), zs = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });
    const drop = g => { if (!g) return; g.removeFromParent(); g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); };
    const ground = (x, z) => World.ground(camp.island, x, z);
    const put = (g, x, z) => { g.position.set(x, ground(x, z), z); };
    const toBoat = () => { if (!pal) return; ship.root.add(pal); pal.position.set(0, 0.85, 2.4); pal.rotation.set(0, 0, 0); step(pal, 0, 0); };
    const toShore = () => {
      if (!pal) return;
      scene.add(pal);
      const m = camp.position, p = ['follow', 'sit'].map(k => [slot(m, camp.heading, k), slot(m, camp.heading, k, -1)]).flat().find(q => camp.canStand(q.x, q.z)) || m;
      put(pal, p.x, p.z); face = camp.heading; walking = false; stride = 0; lift = 0;
    };
    // 섬의 동물은 뱃사공에게서 조금 떨어진 곳에 둔다
    const spawn = i => {
      if (i === palI) return;
      wild = build(i); wildI = i; scene.add(wild);
      const m = camp.position, s = camp.island, a = Math.atan2(s.x - m.x, s.z - m.z);
      let p = null;
      for (const r of [6, 5, 7, 4]) { for (const d of [0.5, -0.5, 1.1, -1.1, 0, 1.8, -1.8, 2.6]) { const x = m.x + Math.sin(a + d) * r, z = m.z + Math.cos(a + d) * r; if (camp.canStand(x, z)) { p = { x, z }; break; } } if (p) break; }
      p = p || m; put(wild, p.x, p.z);
    };
    return {
      setPal(i) {
        if (i === palI) return;
        drop(pal); pal = null; palI = i;
        if (i < 0) zs.forEach(z => { z.visible = false; });
        else { if (i === wildI) { drop(wild); wild = null; wildI = -1; } pal = build(i); if (aboard) toBoat(); else toShore(); }
        if (!aboard && !wild) spawn(camp.island.i);
      },
      land(i) { aboard = false; toShore(); spawn(i); },
      leave() { aboard = true; drop(wild); wild = null; wildI = -1; zs.forEach(z => { z.visible = false; }); toBoat(); },
      // 함께 다니는 친구의 모형과 종류 (꾸미기)
      get pal() { return pal; },
      get palIndex() { return palI; },
      // 함께하기: 섬의 동물이 친구가 된다
      adopt() { if (!wild) return; drop(pal); pal = wild; palI = wildI; wild = null; wildI = -1; },
      // 아직 따라오지 않는 섬 동물까지의 거리
      get wildIndex() { return wildI; },
      get wildPosition() { return wild ? wild.position : null; },
      get palPosition() { return pal && !aboard ? pal.position : null; },
      distance() { return wild ? Math.hypot(wild.position.x - camp.position.x, wild.position.z - camp.position.z) : Infinity; },
      update(t, dt, fishing, bobber) {
        if (wild) {
          const m = camp.position, near = this.distance() < 9;
          // 뱃사공과 겹치지 않게 살짝 비켜선다
          const gx = wild.position.x - m.x, gz = wild.position.z - m.z, gap = Math.hypot(gx, gz);
          if (gap < 1.3) { const ux = gap ? gx / gap : 1, uz = gap ? gz / gap : 0, x = m.x + ux * 1.3, z = m.z + uz * 1.3; if (camp.canStand(x, z)) { wild.position.x = x; wild.position.z = z; } }
          if (near) wild.rotation.y = Math.atan2(m.x - wild.position.x, m.z - wild.position.z);
          wild.position.y = ground(wild.position.x, wild.position.z) + Math.max(0, Math.sin(t * 2.2)) * (near ? 0.18 : 0.04);
        }
        zs.forEach(z => { z.visible = false; });
        if (!pal) return;
        if (aboard) {
          // 낚시할 때는 찌가 있는 뱃전 쪽을 본다
          pal.rotation.y = fishing ? -Math.PI / 2 : Math.sin(t * 0.4) * 0.3;
          pal.position.y = 0.85 + Math.abs(Math.sin(t * 2)) * 0.04;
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
        let moved = false, want = pal.rotation.y, tiltX = 0, tiltZ = 0, up = 0;
        if (walking) {
          const v = pace(d), n = Rest.walk(p, to, dt, camp.canStand, v);
          moved = n.moving;
          if (moved) { want = Math.atan2(n.x - p.x, n.z - p.z); p.x = n.x; p.z = n.z; phase += dt * v * 2.2; }
          // 막혔거나 너무 멀면 곁으로 데려온다
          stuck = moved || d < 0.2 ? 0 : stuck + dt;
          if (stuck > 1.2 || d > 25) { p.x = to.x; p.z = to.z; stuck = 0; }
        }
        stride += ((moved ? 1 : 0) - stride) * soft(8);
        step(pal, phase, stride);
        const y = ground(p.x, p.z);
        if (!walking) {
          if (what === 'follow') want = Math.atan2(m.x - p.x, m.z - p.z);
          else if (what === 'sleep') { want = camp.heading; tiltZ = 1.15; up = 0.22 + Math.sin(t * 1.6) * 0.02; }
          else if (what === 'dance') { want = Math.atan2(m.x - p.x, m.z - p.z) + Math.sin(t * 3) * 0.9; tiltZ = Math.sin(t * 6) * 0.22; up = Math.abs(Math.sin(t * 6)) * 0.45; }
          else if (what === 'watch' && bobber) { want = Math.atan2(bobber.x - p.x, bobber.z - p.z); tiltX = -0.18; up = 0.04; }
          else { want = camp.heading; tiltX = -0.12; up = Math.sin(t * 2) * 0.015; }
        }
        pal.rotation.y = turn(pal.rotation.y, want, soft(9));
        pal.rotation.x += (tiltX - pal.rotation.x) * soft(16); pal.rotation.z += (tiltZ - pal.rotation.z) * soft(16);
        lift += (up - lift) * soft(16);
        p.y = y + lift + Math.abs(Math.sin(phase)) * 0.035 * stride;
        if (what === 'sleep' && !walking) zs.forEach((z, i) => { const k = (t * 0.35 + i / 3) % 1; z.visible = true; z.position.set(p.x + Math.sin(k * 5 + i) * 0.2, y + 0.9 + k * 1.4, p.z); z.scale.setScalar(0.25 + k * 0.35); z.material.opacity = Math.sin(k * Math.PI); });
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

  return { LIST, eul, turn, gait, pace, clean, mode, slot, make, create, pictures };
})();
if (typeof module !== 'undefined') module.exports = Animals;
