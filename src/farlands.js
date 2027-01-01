// 먼바다의 새 섬 8곳 (ISLANDS 24번부터): 윤곽, 지형물, 집, 집 안, 비밀 공간, 동물, 특산물
// 번호는 0..7. newlands.js 가 자기 8곳 뒤에 이어 붙인다.
const Farlands = (() => {
  const PI = Math.PI, cl = v => Math.max(0, Math.min(1, v)), sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rnd = k => Math.abs(Math.sin(k * 91.7) * 4375.5) % 1;
  // THREE 와 World 는 부를 때 찾는다 (시험에서는 나중에 생긴다)
  const T = new Proxy({}, { get: (_, k) => THREE[k] }), add = (...a) => World.add(...a), lambert = (c, o) => World.lambert(c, o);
  const circles = (u, v, list) => { let best = -9, k = 0; for (const [cx, cz, r, h] of list) { const q = Math.hypot(u - cx, v - cz) / r, e = 1 - q; if (e > best) best = e; if (q < 1) k = Math.max(k, h * Math.sqrt(1 - q * q)); } return [best, k]; };
  const polar = (u, v) => [Math.hypot(u, v), Math.atan2(v, u)];

  // ---------- 섬 정보 ----------
  const LIST = [
    // 오로라: 초승달
    { name: '오로라섬', x: -200, z: 1650, r: 62, h: 18, kind: 'aurora', pal: ['#e4f1f7', '#f4fafd', '#dcebf5', '#8aa6c0'], text: '밤하늘이 커튼을 친다.',
      shape: (u, v) => { const e = Math.min(1 - Math.hypot(u, v), (Math.hypot(u, v + 0.78) - 0.62) * 1.3); return [e, 0.9 * sm(0, 0.5, e) + 0.5 * sm(0.5, 0.7, v) * sm(0, 0.2, e)]; } },
    { name: '반딧불섬', x: -1250, z: 1050, r: 54, h: 14, kind: 'firefly', pal: ['#b9b48a', '#3f6a45', '#2f5538', '#4a5a48'], text: '작은 불빛들이 길을 안다.',
      shape: (u, v) => { const [q, a] = polar(u, v), e = 1 - q / (0.92 + 0.14 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5)); return [e, 0.8 * sm(0, 0.7, e)]; } },
    { name: '안개섬', x: -1680, z: 80, r: 58, h: 26, kind: 'mist', pal: ['#c8c8bc', '#8a9a8c', '#74877e', '#7a807c'], text: '안개 너머에서 누가 부른다.',
      shape: (u, v) => { let [e, k] = circles(u, v, [[-0.68, 0.1, 0.6, 1.05], [0.68, -0.1, 0.6, 0.85]]); const n = (0.1 - Math.abs(v)) / 0.1 * 0.12; if (Math.abs(u) < 0.4) e = Math.max(e, n); return [e, k]; } },
    { name: '소금섬', x: -1280, z: -1080, r: 56, h: 3, kind: 'salt', pal: ['#dcc6c2', '#d6cbd2', '#e4dce0', '#bda4aa'], text: '하늘이 땅에 내려와 눕는다.',
      shape: (u, v) => { const [q, a] = polar(u, v), s = PI / 3, e = Math.min(1 - q * Math.cos(((a % s) + s) % s - s / 2) / 0.9, (Math.hypot(u - 1.02, v - 0.1) - 0.36) * 1.4); return [e, 0.5 * sm(0.04, 0.12, e)]; } },
    { name: '수정섬', x: -180, z: -1620, r: 60, h: 22, kind: 'crystal', pal: ['#c8c0d8', '#6a5f8a', '#554a75', '#4a4468'], text: '돌 속에서 빛이 자란다.',
      shape: (u, v) => { const [q, a] = polar(u, v), e = 1 - q / (0.74 + 0.42 * Math.pow(Math.abs(Math.cos(a * 3.5)), 3)); return [e, 0.35 * sm(0, 0.3, e) + 0.75 * sm(0.35, 0.8, e)]; } },
    { name: '맹그로브섬', x: 1000, z: -1250, r: 56, h: 6, kind: 'mangrove', pal: ['#c9b98a', '#6f9448', '#5a803c', '#7a6a4a'], text: '나무가 바다를 걸어 다닌다.',
      shape: (u, v) => circles(u, v, [[-0.5, -0.35, 0.52, 0.8], [0.48, -0.42, 0.46, 0.7], [0.55, 0.45, 0.5, 0.9], [-0.42, 0.52, 0.46, 0.7], [0, 0.02, 0.4, 0.5]]) },
    { name: '풍등섬', x: 1660, z: -180, r: 54, h: 12, kind: 'lantern', pal: ['#ecd8b0', '#b8945c', '#9a7a50', '#8a7060'], text: '소원이 하늘로 올라간다.',
      shape: (u, v) => { const [q] = polar(u, v), e = Math.min(1 - q, (Math.hypot(u, v + 0.95) - 0.5) * 1.5); return [e, 0.8 * sm(0.3, 0.36, e) + 0.2 * sm(0, 0.2, e)]; } },
    { name: '거북등섬', x: 1220, z: 1130, r: 66, h: 24, kind: 'turtle', pal: ['#d8cc98', '#7a9a48', '#5f8040', '#6a6a48'], text: '섬이 아주 천천히 숨을 쉰다.',
      shape: (u, v) => { const body = 1 - Math.hypot(u / 0.72, (v + 0.08) / 0.82); let e = body, k = body > 0 ? Math.sqrt(cl(body * (2 - body))) : 0;
        const [h, hk] = circles(u, v, [[0, 0.98, 0.3, 0.45]]); e = Math.max(e, h); k = Math.max(k, hk);
        for (const [cx, cz] of [[-0.78, 0.46], [0.78, 0.46], [-0.72, -0.66], [0.72, -0.66]]) { const f = 1 - Math.hypot(u - cx, v - cz) / 0.27; e = Math.max(e, f); k = Math.max(k, 0.16 * sm(0, 0.5, f)); }
        return [e, k]; } },
  ];

  LIST.forEach((o, i) => { o.far = i; });

  // ---------- 섬 꾸미기 (지형물) ----------
  // 지형지물 앞: 섬 가운데에서 (dx, dz). 반대쪽(-z)에서 다가간다.
  const FRONT = [[0, 16], [0, -10], [24, -10], [-16, -8], [-2, -8], [2, -6], [0, -6], [0, 58]];
  const spot = s => ({ x: s.x + FRONT[s.far][0], z: s.z + FRONT[s.far][1], turn: PI });
  // 지형지물 자리에 놓는 작은 물건. 걸어 지나갈 수 있고, 움직이는 것에는 tag 를 단다 (acts.js)
  const PROP = [
    k => { k.C(0xf4fbff, 1.6, 1.8, 0.16, 0, 0.06, 0, 20); for (const x of [-2, 2]) k.K(0x8fd0f4, 0.3, 1.3, x, 0.65, 0.4, 6); },
    k => { k.C(0x6a4a34, 0.4, 0.5, 0.55, 0, 0.27, 0, 9); k.C(0xbfe8f0, 0.24, 0.24, 0.42, 0, 0.78, 0, 10).material = new THREE.MeshLambertMaterial({ color: 0xbfe8f0, transparent: true, opacity: 0.45 }); k.C(0x8a5a34, 0.26, 0.26, 0.08, 0, 1.04, 0, 10); },
    k => { k.C(0x8a8c86, 0.25, 0.36, 1.2, 0, 0.6, 0, 8); k.B(0x8a8c86, 0.85, 0.16, 0.85, 0, 1.28, 0); k.B(0x6a6a60, 0.48, 0.48, 0.48, 0, 1.6, 0).userData.tag = 'farLamp'; k.K(0x5a5c58, 0.75, 0.5, 0, 2.1, 0, 4); },
    k => { k.C(0x7fb8e0, 1.5, 1.5, 0.08, 0, 0.04, 0, 24, 0, 0, 0x16344a); k.O(0xf6f0ea, 1.5, 0.12, 0, 0.08, 0, Math.PI / 2); },
    k => { for (const [x, h, c, t] of [[0, 1.6, 0x7ad8ff, 0], [0.5, 1.1, 0xff9ad8, -0.35], [-0.5, 0.9, 0xb98cff, 0.35]]) { k.C(c, 0.2, 0.28, h, x, h / 2, 0, 6, 0, t, c); k.K(c, 0.2, 0.45, x - Math.sin(t) * (h / 2 + 0.22), h / 2 + Math.cos(t) * (h / 2 + 0.22), 0, 6, 0, t, c); } },
    k => { for (const x of [-0.75, 0.75]) k.C(0x7a5a40, 0.1, 0.13, 1, x, 0.5, 0, 6); const t = k.group(0, 0.75, 0).g; t.userData.tag = 'farTrap'; const q = World.lambert(0xc9a45a); q.wireframe = true; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 1, 10, 3), q); m.rotation.z = Math.PI / 2; t.add(m); },
    k => { const l = k.group(0, 0, 0).g; l.userData.tag = 'farLantern'; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.85, 10), World.lambert(0xffb050, { emissive: 0xff7a20, emissiveIntensity: 0.7 })); c.position.y = 0.45; l.add(c); k.C(0xc4432f, 0.7, 0.75, 0.08, 0, 0.04, 0, 14); },
    () => {},
  ];
  const stage = (s, G) => {
    const p = spot(s), g = new THREE.Object3D();
    g.position.set(p.x, World.ground(s, p.x, p.z), p.z); g.rotation.y = p.turn; G.add(g);
    PROP[s.far](kit(g));
    // 집과 비밀 입구가 이 자리에 서지 않게 하는 빈 표시 (묶음이 아니라서 걸어 지나갈 수 있다)
    const off = new THREE.Mesh(); off.position.copy(g.position); off.visible = false; Object.assign(off.userData, { r: 5, live: true }); G.add(off);
    g.traverse(m => { if (m.isMesh) m.userData.live = true; }); // 움직일 수 있게 섬 지형과 합치지 않는다
  };
  // 밤에만 보이는 것을 재질별로 합치고, 밤낮에 맞춰 켜고 끄는 함수를 돌려준다
  const nightly = (s, G, from, mats) => {
    const by = new Map(), lit = [];
    for (const root of G.children.slice(from)) {
      root.updateMatrixWorld(true);
      root.traverse(m => {
        if (!m.isMesh || !m.userData.nightOnly) return;
        if (m.geometry.attributes.color) { lit.push(m); return; } // 오로라는 그대로
        const a = m.material, key = [a.type, a.color.getHex(), a.emissive ? a.emissive.getHex() : 0, a.opacity].join();
        if (!by.has(key)) by.set(key, []);
        by.get(key).push(m);
      });
    }
    for (const list of by.values()) {
      const pos = [], nor = [];
      for (const m of list) {
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        g.applyMatrix4(m.matrixWorld);
        for (const v of g.attributes.position.array) pos.push(v);
        for (const v of g.attributes.normal.array) nor.push(v);
        g.dispose(); m.removeFromParent();
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      const one = new T.Mesh(g, list[0].material); one.userData.live = one.userData.nightOnly = true; G.add(one); lit.push(one);
    }
    const shine = [...mats.values()].filter(m => m.userData.nightGlow).map(m => [m, m.userData.nightGlow]);
    let on = null;
    // near: 섬이 보이는 거리 안. 안개에 가린 먼 섬의 밤 풍경은 그리지 않는다
    const set = (n, near) => {
      const want = n > 0.5, show = want && near;
      if (on !== want) { on = want; for (const [m, base] of shine) m.emissiveIntensity = on ? 1.25 : base; }
      for (const m of lit) m.visible = show;
    };
    set(0, false);
    return (t, n, at, sight) => set(n, !at || Math.hypot(s.x - at.x, s.z - at.z) - s.r * 1.6 < sight);
  };
  const decorate = (s, G, trunks, balls) => {
    const from = G.children.length, mats = new Map(), y = (x, z) => World.ground(s, s.x + x, s.z + z);
    // 같은 색은 한 재질을 써서 하나로 합쳐 그린다
    const M = (c, o) => { const k = c + JSON.stringify(o || ''); if (!mats.has(k)) mats.set(k, lambert(c, { side: T.DoubleSide, ...o })); return mats.get(k); };
    const basic = (c, o) => new T.MeshBasicMaterial({ color: c, ...o });
    const node = (x, z, ry = 0, lift, r = 0) => { const g = r ? new T.Group() : new T.Object3D(); if (r) g.userData.r = r; g.position.set(s.x + x, lift !== undefined ? lift : y(x, z), s.z + z); g.rotation.y = ry; G.add(g); return g; };
    const B = (p, c, w, h, d, x, yy, z, ry = 0, rz = 0, o) => add(p, new T.BoxGeometry(w, h, d), M(c, o), x, yy, z, m => m.rotation.set(0, ry, rz));
    const C = (p, c, r0, r1, h, x, yy, z, n = 10, o) => add(p, new T.CylinderGeometry(r0, r1, h, n), M(c, o), x, yy, z);
    const K = (p, c, r, h, x, yy, z, n = 8, o) => add(p, new T.ConeGeometry(r, h, n), M(c, o), x, yy, z);
    const S = (p, c, r, x, yy, z, sx = 1, sy = 1, sz = 1, o) => add(p, new T.SphereGeometry(r, 10, 8), M(c, o), x, yy, z, m => m.scale.set(sx, sy, sz));
    const glow = (p, c, r, x, yy, z, o) => add(p, new T.SphereGeometry(r, 6, 5), basic(c, o), x, yy, z);
    // 땅 위의 자리 n 곳 (물가에서 lo, 가운데에서 hi)
    const spots = (n, lo = 0.15, hi = 2, gap = 5, seed = 1) => {
      const out = [];
      for (let k = 0; k < 900 && out.length < n; k++) {
        const x = (rnd(k * 2 + seed) * 2 - 1) * s.r * 1.3, z = (rnd(k * 2 + 1 + seed * 3) * 2 - 1) * s.r * 1.3, e = World.inland(s, s.x + x, s.z + z);
        if (e > lo && e < hi && !out.some(p => Math.hypot(p[0] - x, p[1] - z) < gap)) out.push([x, z]);
      }
      return out;
    };
    const tree = (x, z, k, colors, j, trunk = '#6a4a34') => {
      const X = s.x + x, Y = y(x, z), Z = s.z + z;
      trunks.push([X, Y + 1.4 * k, Z, k, k * 1.2, k, trunk]);
      for (let q = 0; q < 3; q++) balls.push([X + (rnd(j + q) - 0.5) * 2 * k, Y + (3.4 + rnd(j + q + 5)) * k, Z + (rnd(j + q + 9) - 0.5) * 2 * k, 1.7 * k, 1.4 * k, 1.7 * k, colors[(j + q) % colors.length]]);
    };

    if (s.kind === 'aurora') {
      spots(9, 0.15, 0.8, 11, 2).forEach(([x, z], j) => { const g = node(x, z, j, undefined, 2.4); for (let q = 0; q < 4; q++) { const h = 5 + rnd(j + q) * 8; K(g, q % 2 ? 0xbfe6ff : 0x8fd0f4, 1.1 + rnd(q) * 0.7, h, Math.sin(q * 2.1) * 2, h / 2 - 0.5, Math.cos(q * 2.1) * 2, 6, { emissive: 0x16405a }); } });
      spots(4, 0.3, 2, 14, 7).forEach(([x, z]) => { const g = node(x, z, Math.atan2(-x, -z), undefined, 4.6); add(g, new T.SphereGeometry(4, 14, 8, 0, 6.3, 0, PI / 2), M(0xf4fbff), 0, 0, 0); B(g, 0xdcecf6, 2.4, 2.4, 2.4, 0, 0.9, 3.8); B(g, 0x3a2a22, 1.3, 1.7, 0.2, 0, 0.75, 5.05); glow(g, 0xffc060, 0.4, 0, 1.2, 5.2); });
      // 오로라 커튼 세 겹
      [[0x50ffb0, 0, 38, -6], [0x60d0ff, 1.7, 46, 10], [0xc080ff, 3.1, 54, 26]].forEach(([c, ph, h, off], j) => {
        const pos = [], col = [], base = new T.Color(c), N = 60;
        const pt = (i, top) => { const u = i / N, x = (u - 0.5) * 130, z = off + Math.sin(u * 9 + ph) * 9; return [x, h + Math.sin(u * 6 + ph) * 5 + top * (16 + Math.sin(u * 23 + ph) * 5), z]; };
        const push = (p, a) => { pos.push(...p); col.push(base.r * a, base.g * a, base.b * a); };
        for (let i = 0; i < N; i++) { const f = 0.55 + 0.45 * Math.abs(Math.sin(i * 0.8 + ph)), g0 = f * Math.sin(PI * i / N), g1 = f * Math.sin(PI * (i + 1) / N); push(pt(i, 0), g0); push(pt(i + 1, 0), g1); push(pt(i, 1), 0); push(pt(i + 1, 0), g1); push(pt(i + 1, 1), 0); push(pt(i, 1), 0); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
        const m = new T.Mesh(g, basic(0xffffff, { vertexColors: true, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
        m.position.set(s.x, 0, s.z); m.userData.live = m.userData.nightOnly = true; G.add(m);
      });
    }
    if (s.kind === 'firefly') {
      const old = node(0, 0, 0, undefined, 4.5); C(old, 0x5a4030, 2.6, 4.2, 14, 0, 7, 0, 9); for (let j = 0; j < 5; j++) { const a = j * 1.256; C(old, 0x5a4030, 0.5, 1.4, 8, Math.sin(a) * 3.2, 13, Math.cos(a) * 3.2, 6).rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7); S(old, 0x2f6a40, 6, Math.sin(a) * 7, 17 + (j % 2) * 2, Math.cos(a) * 7, 1, 0.65, 1); } S(old, 0x3a7a48, 8, 0, 21, 0, 1, 0.7, 1);
      glow(old, 0xffe080, 1.1, 0, 3, 4.1);
      spots(34, 0.08, 2, 7, 3).forEach(([x, z], j) => { if (Math.hypot(x, z) > 13) tree(x, z, 0.8 + rnd(j) * 0.6, ['#2f6a40', '#3a7a48', '#285c3a'], j); });
      const lights = node(0, 0, 0, 0);
      for (let j = 0; j < 260; j++) { const a = rnd(j) * 6.283, d = Math.sqrt(rnd(j + 300)) * s.r * 1.05, x = Math.cos(a) * d, z = Math.sin(a) * d; Object.assign(glow(lights, j % 5 ? 0xe8ff70 : 0xffd860, 0.22 + rnd(j + 7) * 0.2, x, y(x, z) + 1.5 + rnd(j + 9) * (j % 4 ? 7 : 22), z).userData, { live: true, nightOnly: true }); }
    }
    if (s.kind === 'mist') {
      const deck = Math.max(y(-26, 3), y(26, -3), 8);
      const br = node(0, 0, 0.1, 0);
      for (let j = -9; j <= 9; j++) { const x = j * 3.2, h = deck * 0.55 + Math.cos(j / 9 * PI / 2) * 9; B(br, 0x9a9a92, 3.3, 1.1, 6, x, h, 0, 0, -Math.sin(j / 9 * PI / 2) * 0.4); for (const e of [-2.8, 2.8]) B(br, 0x7a7c76, 0.5, 1.6, 0.5, x, h + 1.3, e); if (j % 3 === 0) { C(br, 0x74766e, 0.9, 1.1, h + 2, x, h / 2 - 1.4, 0, 7); } }
      spots(12, 0.2, 2, 10, 4).forEach(([x, z], j) => { const g = node(x, z, j, undefined, 1.1); if (j % 2) { C(g, 0x8a8c86, 0.5, 0.7, 3, 0, 1.5, 0, 6); B(g, 0x8a8c86, 1.9, 0.4, 1.9, 0, 3.1, 0); B(g, 0xffb860, 1.2, 1.2, 1.2, 0, 3.9, 0, 0, 0, { emissive: 0xff9030, emissiveIntensity: 0.9 }); K(g, 0x5a5c58, 1.7, 1.2, 0, 5.1, 0, 4); } else { C(g, 0x4a4038, 0.4, 0.8, 9, 0, 4.5, 0, 6); for (let q = 0; q < 3; q++) K(g, 0x4f6a60, 3.4 - q * 0.8, 3, 0, 6 + q * 2.1, 0, 7); } });
      for (let j = 0; j < 46; j++) { const a = rnd(j) * 6.283, d = Math.sqrt(rnd(j + 50)) * s.r * 1.25, x = Math.cos(a) * d, z = Math.sin(a) * d; const g = node(x, z, 0, 1.5 + rnd(j + 3) * 7); S(g, 0xeef2f2, 4 + rnd(j + 5) * 5, 0, 0, 0, 1.6, 0.35, 1.2, { transparent: true, opacity: 0.17, depthWrite: false, emissive: 0x667070 }); }
    }
    const night = m => { Object.assign(m.userData, { live: true, nightOnly: true }); return m; };
    if (s.kind === 'mist') {
      const deck = Math.max(y(-26, 3), y(26, -3), 8), br = node(0, 0, 0.1, 0);
      for (let j = -9; j <= 9; j += 2) { const x = j * 3.2, h = deck * 0.55 + Math.cos(j / 9 * PI / 2) * 9; for (const e of [-2.8, 2.8]) night(glow(br, 0xffc050, 0.6, x, h + 2.4, e)); }
    }
    if (s.kind === 'salt') {
      [[-16, 10, 15], [18, -12, 12], [6, 22, 8], [-12, -20, 9]].forEach(([x, z, r], q) => { const g = node(x, z); for (let j = 0; j < r * 2.2; j++) { const a = rnd(j + q * 40) * 6.283, d = Math.sqrt(rnd(j + q * 40 + 7)) * r * 0.9; night(glow(g, j % 4 ? 0xeaf4ff : 0xfff2a0, 0.14 + rnd(j) * 0.18, Math.cos(a) * d, 0.3, Math.sin(a) * d)); } });
    }
    if (s.kind === 'mangrove') {
      const g = node(0, 0, 0, 0); for (let k = 0, n = 0; k < 3000 && n < 120; k++) { const x = (rnd(k + 9) * 2 - 1) * s.r * 1.3, z = (rnd(k + 5009) * 2 - 1) * s.r * 1.3, e = World.inland(s, s.x + x, s.z + z); if (e > -0.14 && e < -0.03) { n++; night(glow(g, 0x50e8ff, 0.2 + rnd(k) * 0.25, x, 0.35, z)); } }
      const hut = node(4, 6, 2.4, 3.4); night(add(hut, new T.BoxGeometry(1.2, 1.1, 0.25), basic(0xffd060), 1.7, 4.4, 2.3)); night(glow(hut, 0xffb040, 0.6, -1.7, 5.2, 2.5));
    }
    if (s.kind === 'turtle') {
      const g = node(0, 0, 0, 0); for (let j = 0; j < 170; j++) { const x = (rnd(j) * 2 - 1) * s.r * 0.66, z = -6 + (rnd(j + 300) * 2 - 1) * s.r * 0.7; if (World.inland(s, s.x + x, s.z + z) < 0.1) continue; night(glow(g, j % 3 ? 0x60ffc0 : 0xb0ff70, 0.3, x, y(x, z) + 0.5, z)); }
    }
    if (s.kind === 'salt') {
      // 하늘이 비치는 얕은 소금 거울
      [[-16, 10, 15], [18, -12, 12], [6, 22, 8], [-12, -20, 9]].forEach(([x, z, r]) => { const g = node(x, z); const wet = new T.Mesh(); wet.position.copy(g.position); wet.visible = false; Object.assign(wet.userData, { r, live: true }); G.add(wet); C(g, 0x7fb8e0, r, r, 0.12, 0, 0.1, 0, 28, { emissive: 0x16344a }); add(g, new T.TorusGeometry(r, 0.35, 5, 30), M(0xe8dde2), 0, 0.15, 0, m => { m.rotation.x = PI / 2; }); });
      spots(26, 0.1, 2, 7, 5).filter(([x, z]) => ![[-16, 10, 17], [18, -12, 14], [6, 22, 10], [-12, -20, 11]].some(([a, b, r]) => Math.hypot(x - a, z - b) < r)).forEach(([x, z], j) => { const h = 2 + rnd(j) * 3, g = node(x, z, j, undefined, h * 0.75); K(g, j % 3 ? 0xece6ea : 0xe9bcc6, h * 0.8, h, 0, h / 2, 0, 9); });
      const g = node(20, 12, -0.6, undefined, 4); for (const a of [-3, 3]) for (const b of [-2.4, 2.4]) C(g, 0x8a6a4a, 0.25, 0.25, 4, a, 2, b, 6); B(g, 0xb89870, 7.4, 0.4, 6, 0, 4, 0); K(g, 0xd9a0a0, 5.4, 2.6, 0, 5.5, 0, 4).rotation.y = PI / 4; S(g, 0xffffff, 1.6, -0.6, 0.6, 0, 1, 0.7, 1); B(g, 0x8a6a4a, 0.2, 5, 0.2, 3.9, 2, 1, 0, 0.4);
    }
    if (s.kind === 'crystal') {
      const col = [0xb98cff, 0x7ad8ff, 0xff9ad8, 0x9affe0];
      const cluster = (x, z, k, j) => { const g = node(x, z, j, undefined, k * 2.4); for (let q = 0; q < 6; q++) { const h = k * (q ? 2.5 + rnd(j + q) * 4 : 8), a = q * 1.256, d = q ? k * 1.9 : 0, c = col[(j + (q > 3)) % 4]; const p = new T.Group(); p.position.set(Math.sin(a) * d, 0, Math.cos(a) * d); p.rotation.set(q ? Math.cos(a) * 0.45 : 0, 0, q ? -Math.sin(a) * 0.45 : 0); g.add(p); for (const m of [C(p, c, k * 0.7, k * 0.85, h, 0, h / 2, 0, 6, { emissive: c, emissiveIntensity: 0.35 }), K(p, c, k * 0.7, k * 1.8, 0, h + k * 0.9, 0, 6, { emissive: c, emissiveIntensity: 0.45 })]) m.material.userData.nightGlow = m.material.emissiveIntensity; } };
      cluster(0, 0, 2.7, 1);
      spots(13, 0.15, 2, 13, 6).forEach(([x, z], j) => { if (Math.hypot(x, z) > 14) cluster(x, z, 0.7 + rnd(j) * 0.8, j); });
    }
    if (s.kind === 'mangrove') {
      const coast = [];
      for (let k = 0; k < 2600 && coast.length < 30; k++) { const x = (rnd(k) * 2 - 1) * s.r * 1.25, z = (rnd(k + 4000) * 2 - 1) * s.r * 1.25, e = World.inland(s, s.x + x, s.z + z); if (e > -0.06 && e < 0.08 && !coast.some(p => Math.hypot(p[0] - x, p[1] - z) < 9)) coast.push([x, z]); }
      coast.concat(spots(10, 0.2, 2, 11, 8)).forEach(([x, z], j) => {
        const k = 0.9 + rnd(j) * 0.6, g = node(x, z, j, Math.max(0, y(x, z)), 1.2 * k);
        for (let q = 0; q < 6; q++) { const a = q * 1.047; add(g, new T.TorusGeometry(2.2 * k, 0.22 * k, 5, 12, PI / 2), M(0x7a5a40), 0, 0.2, 0, m => { m.rotation.set(0, a, 0); m.position.set(0, 0.2, 0); }); }
        C(g, 0x7a5a40, 0.45 * k, 0.6 * k, 4 * k, 0, 3.8 * k, 0, 6);
        for (let q = 0; q < 3; q++) S(g, [0x4f8a3a, 0x66a046, 0x3f7a34][(j + q) % 3], 2.7 * k, Math.sin(q * 2.1) * 1.8 * k, (6.4 + q * 0.4) * k, Math.cos(q * 2.1) * 1.8 * k, 1, 0.55, 1);
      });
      const walk = node(0, 0, 0.7, 0); for (let j = -14; j <= 14; j++) B(walk, j % 2 ? 0x9a7048 : 0x8a6240, 2.3, 0.35, 4, j * 2.4, 3.3, Math.sin(j / 4) * 3, -Math.cos(j / 4) * 0.28); for (let j = -14; j <= 14; j += 3) for (const e of [-1.8, 1.8]) C(walk, 0x6a4a30, 0.25, 0.25, 5, j * 2.4, 1.4, Math.sin(j / 4) * 3 + e, 6);
      const hut = node(4, 6, 2.4, 3.4, 4); for (const a of [-3, 3]) for (const b of [-2.4, 2.4]) C(hut, 0x6a4a30, 0.3, 0.3, 6, a, -0.5, b, 6); B(hut, 0xb89060, 7.5, 0.5, 6, 0, 2.5, 0); B(hut, 0xd9b880, 5.6, 3, 4.4, 0, 4.2, 0); K(hut, 0x9a8a48, 5.4, 3, 0, 7.2, 0, 4).rotation.y = PI / 4; B(hut, 0x4a3424, 1.3, 2, 0.2, 0, 3.7, 2.25);
    }
    if (s.kind === 'lantern') {
      const stage = node(0, 4, 0, undefined, 10); C(stage, 0xc8a878, 11, 12, 1.2, 0, 0.4, 0, 8); for (const a of [-1, 1]) for (const b of [-1, 1]) C(stage, 0xc4432f, 0.6, 0.6, 9, a * 6, 5.4, b * 5, 8); B(stage, 0xc4432f, 14, 0.8, 12, 0, 10, 0); K(stage, 0x3a4a5a, 12, 4.5, 0, 12.6, 0, 4).rotation.y = PI / 4; K(stage, 0x3a4a5a, 6, 3, 0, 15.6, 0, 4).rotation.y = PI / 4;
      spots(12, 0.2, 2, 12, 9).forEach(([x, z], j) => { if (Math.hypot(x, z - 4) < 15) return; if (j % 2) tree(x, z, 0.9, ['#d8783a', '#e09a40', '#c4603a'], j); else { const g = node(x, z, Math.atan2(-x, -z), undefined, 3.4); B(g, 0xeadfc4, 5, 3, 4, 0, 1.5, 0); K(g, 0x8a3a30, 4.4, 2.4, 0, 4.2, 0, 4).rotation.y = PI / 4; B(g, 0xffc060, 1.2, 1.2, 0.2, 1.2, 1.6, 2.05, 0, 0, { emissive: 0xff9a30, emissiveIntensity: 0.8 }); } });
      const sky = node(0, 0, 0, 0);
      for (let j = 0; j < 80; j++) { const a = rnd(j) * 6.283, d = Math.sqrt(rnd(j + 80)) * s.r * 1.2, h = 16 + rnd(j + 160) * 48, k = 0.8 + rnd(j + 240) * 0.7, x = Math.cos(a) * d, z = Math.sin(a) * d; C(sky, 0xffb050, 1.1 * k, 0.75 * k, 2.1 * k, x, h, z, 8, { emissive: 0xff7a20, emissiveIntensity: 0.85 }); glow(sky, 0xfff0a0, 0.35 * k, x, h - 1.2 * k, z); sky.children.slice(-2).forEach(m => Object.assign(m.userData, { live: true, nightOnly: true })); }
    }
    if (s.kind === 'turtle') {
      // 등딱지 무늬: 육각 돌판
      const plates = [[0, -6]].concat([0, 1, 2, 3, 4, 5].map(j => [Math.sin(j * PI / 3) * 16, -6 + Math.cos(j * PI / 3) * 16]), [...Array(10)].map((_, j) => [Math.sin(j * PI / 5 + 0.3) * 31, -6 + Math.cos(j * PI / 5 + 0.3) * 34]));
      plates.forEach(([x, z], j) => { if (World.inland(s, s.x + x, s.z + z) < 0.08) return; const g = node(x, z, PI / 6), r = j < 7 ? 8 : 6; C(g, 0x6a5a38, r, r + 0.6, 0.5, 0, 0, 0, 6); C(g, j % 2 ? 0x8a9a48 : 0x9aaa54, r * 0.72, r * 0.8, 0.2, 0, 0.3, 0, 6); if (j % 3 === 1) tree(x, z, 0.9, ['#4f8a3a', '#6aa048'], j); });
      const hz = s.r * 0.98, head = node(0, hz, 0, undefined, 8); for (const a of [-1, 1]) { S(head, 0xf6f2e0, 2, a * 5, 6.4, 7); S(head, 0x202018, 1.1, a * 5.4, 6.6, 8.6); } S(head, 0x8aa858, 9, 0, 2.5, 3, 1, 0.75, 1.15);
      for (const [a, b] of [[-0.78, 0.46], [0.78, 0.46], [-0.72, -0.66], [0.72, -0.66]]) { const g = node(a * s.r, b * s.r, Math.atan2(a, b)); S(g, 0x8aa858, 8, 0, 0.4, 0, 0.8, 0.28, 1.35); }
    }
    return nightly(s, G, from, mats);
  };

  const kit = p => {
    const M = (c, e, i = 0.8) => lambert(c, { side: T.DoubleSide, ...(e ? { emissive: e, emissiveIntensity: i } : {}) });
    const k = {
      g: p,
      B: (c, w, h, d, x, y, z, ry = 0, rz = 0, rx = 0, e) => add(p, new T.BoxGeometry(w, h, d), M(c, e), x, y, z, m => m.rotation.set(rx, ry, rz)),
      C: (c, r0, r1, h, x, y, z, n = 14, rx = 0, rz = 0, e) => add(p, new T.CylinderGeometry(r0, r1, h, n), M(c, e), x, y, z, m => m.rotation.set(rx, 0, rz)),
      K: (c, r, h, x, y, z, n = 10, rx = 0, rz = 0, e) => add(p, new T.ConeGeometry(r, h, n), M(c, e), x, y, z, m => m.rotation.set(rx, 0, rz)),
      S: (c, r, x, y, z, sx = 1, sy = 1, sz = 1, e) => add(p, new T.SphereGeometry(r, 14, 10), M(c, e), x, y, z, m => m.scale.set(sx, sy, sz)),
      D: (c, r, x, y, z, sx = 1, sy = 1, sz = 1, e) => add(p, new T.DodecahedronGeometry(r), M(c, e), x, y, z, m => { m.scale.set(sx, sy, sz); m.rotation.set(x, z, y); }),
      O: (c, r, t, x, y, z, rx = 0, ry = 0, arc = 6.283, rz = 0, e) => add(p, new T.TorusGeometry(r, t, 8, 24, arc), M(c, e), x, y, z, m => m.rotation.set(rx, ry, rz)),
      G: (c, r, x, y, z, o = 1) => add(p, new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 }), x, y, z),
      group: (x, y, z, ry = 0, s = 1) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g); return kit(g); },
      put: (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(s); p.add(o); return o; },
    };
    return k;
  };
  const eyes = (k, y, z, d = 0.13, r = 0.05) => { for (const s of [-1, 1]) k.S(0x1d1d1d, r, s * d, y, z); };
  // ---------- 주민 집 (바깥) ----------
  const door = (k, z, c = 0x6a4a30, w = 1.1) => { k.B(c, w, 1.8, 0.14, 0, 0.9, z); k.S(0xf2c14e, 0.07, 0.35, 0.9, z + 0.1); };
  const lamp = (k, x, y, z, c = 0xffc860) => { k.B(0x3a3430, 0.1, 0.35, 0.1, x, y + 0.3, z); k.S(c, 0.17, x, y, z, 1, 1.15, 1, c); };
  const win = (k, x, y, z, c = 0xffd880) => { k.B(0x6a4a30, 0.85, 0.85, 0.08, x, y, z); k.B(c, 0.65, 0.65, 0.1, x, y, z + 0.02, 0, 0, 0, c); k.B(0x6a4a30, 0.07, 0.7, 0.13, x, y, z + 0.02); };
  const roof = (k, c, y, w, h, d = 3.4) => { const sl = Math.atan2(h, w / 2), len = Math.hypot(h, w / 2) + 0.3; for (const s of [-1, 1]) k.B(c, len, 0.24, d, s * w / 4, y + h / 2, 0, 0, -s * sl); };
  const ground = () => {}; // 땅은 섬이 맡는다
  const HOUSE = [
    k => { ground(k, 0xeef6fb); k.B(0x8a6244, 3.4, 2.2, 2.8, 0, 1.1, 0); for (let j = 0; j < 5; j++) k.B(0x74503a, 3.5, 0.08, 2.9, 0, 0.3 + j * 0.45, 0); k.K(0x8a6244, 1.9, 1.5, 0, 2.9, 0, 4, 0, 0); roof(k, 0xf4fbff, 2.2, 4, 1.7); door(k, 1.45); win(k, -1.15, 1.25, 1.43, 0x9affd0); win(k, 1.15, 1.25, 1.43, 0x9affd0); k.C(0x8b8279, 0.3, 0.3, 1.2, 1.2, 3.6, -0.5); for (let j = 0; j < 6; j++) k.K(0xbfe6ff, 0.08, 0.4 + rnd(j) * 0.3, -1.8 + j * 0.72, 2.1, 1.72, 5, PI); for (const s of [-1, 1]) k.K(0x8fd0f4, 0.45, 1.8, s * 2.7, 0.9, 0.4, 6); },
    k => { ground(k, 0x3f6a45); k.C(0x6a4a34, 1.9, 2.4, 2.6, 0, 1.3, 0, 12); for (let j = 0; j < 7; j++) { const a = j * 0.9; k.C(0x5a3a28, 0.12, 0.35, 1.4, Math.sin(a) * 2.2, 0.3, Math.cos(a) * 2.2, 6, Math.cos(a) * 1.1, -Math.sin(a) * 1.1); } k.S(0x3a7a48, 2.6, 0, 3.4, 0, 1, 0.62, 1); k.S(0x4a8a50, 1.6, 0.6, 4.5, 0, 1, 0.65, 1); door(k, 2.15, 0x8a5a34); k.O(0x8a5a34, 0.55, 0.12, 0, 1.8, 2.16, 0, 0, PI); win(k, -1.25, 1.6, 1.75, 0xe8ff90); lamp(k, 1.15, 1.7, 2.05, 0xe8ff70); for (let j = 0; j < 14; j++) k.G(0xe8ff70, 0.06, -3 + rnd(j) * 6, 0.6 + rnd(j + 1) * 4, 1 + rnd(j + 2) * 2.4); },
    k => { ground(k, 0x8a9a8c); for (let j = 0; j < 9; j++) k.D(0x8a8c86, 0.5, -2 + j * 0.5, 0.25, 1.5, 1, 0.7, 0.8); k.B(0xd8d4c4, 3.6, 2.2, 2.6, 0, 1.4, 0); for (const x of [-1.8, -0.62, 0.62, 1.8]) k.B(0x4a4038, 0.18, 2.3, 0.18, x, 1.4, 1.32); roof(k, 0x4a525c, 2.5, 4.4, 1.3, 3.6); k.B(0x2a3038, 0.4, 0.25, 3.7, 0, 3.85, 0); k.K(0xd8d4c4, 1.9, 1.15, 0, 3.05, 0, 4); door(k, 1.34); win(k, -1.2, 1.4, 1.34); win(k, 1.2, 1.4, 1.34); lamp(k, -0.85, 2.15, 1.7); lamp(k, 0.85, 2.15, 1.7); },
    k => { ground(k, 0xdcc6c2); k.B(0xf6f0ea, 3.4, 2.4, 2.8, 0, 1.2, 0); k.B(0xe9bcc6, 3.7, 0.3, 3.1, 0, 2.55, 0); k.S(0xf6f0ea, 1.2, -0.5, 2.6, -0.2, 1, 0.8, 1); k.B(0xe9bcc6, 1.4, 0.2, 0.9, 0, 2.05, 1.7, 0, 0, 0.25); door(k, 1.45, 0x7fb8e0); win(k, -1.15, 1.35, 1.43); win(k, 1.15, 1.35, 1.43); for (let j = 0; j < 3; j++) { k.C(0xc8a878, 0.3, 0.24, 0.5, 2.2 + (j % 2) * 0.3, 0.25, 1.4 - j * 0.7); k.K(0xffffff, 0.28, 0.3, 2.2 + (j % 2) * 0.3, 0.65, 1.4 - j * 0.7); } },
    k => { ground(k, 0x6a5f8a); k.C(0x8a8298, 1.9, 2.1, 2.2, 0, 1.1, 0, 10); k.S(0x554a75, 2.05, 0, 2.2, 0, 1, 0.75, 1); for (const [x, z, h, c, t] of [[0, 0, 2.2, 0x7ad8ff, 0], [0.9, -0.2, 1.3, 0xff9ad8, -0.5], [-0.9, 0.2, 1.4, 0xb98cff, 0.5]]) { k.C(c, 0.32, 0.38, h, x, 3.4 + h / 2 - Math.abs(x) * 0.4, z, 6, 0, t, c); k.K(c, 0.32, 0.6, x - Math.sin(t) * (h / 2 + 0.28), 3.4 + h + 0.2 - Math.abs(x) * 0.4, z, 6, 0, t, c); } door(k, 2.05, 0x4a4468); win(k, -1.2, 1.4, 1.65, 0xb98cff); win(k, 1.2, 1.4, 1.65, 0x7ad8ff); },
    k => { ground(k, 0x4f8fa0); for (const x of [-1.8, 0, 1.8]) for (const z of [-1.2, 1.2]) k.C(0x6a4a30, 0.16, 0.16, 1.8, x, 0.8, z, 8); k.B(0x9a7048, 4.8, 0.25, 3.6, 0, 1.7, 0.2); k.B(0xd9b880, 3.4, 2, 2.4, 0, 2.8, -0.3); for (let j = 0; j < 8; j++) k.B(0xc4a268, 0.08, 2, 2.45, -1.6 + j * 0.46, 2.8, -0.3); k.K(0x9a8a48, 2.9, 1.8, 0, 4.7, -0.3, 4).rotation.y = PI / 4; k.B(0x4a3424, 1, 1.6, 0.12, 0, 2.6, 0.95); win(k, 1.1, 2.9, 0.95); lamp(k, -1, 3.2, 1.2); for (let j = 0; j < 5; j++) k.B(0x8a6240, 0.9, 0.1, 0.35, 0, 0.3 + j * 0.3, 3.5 - j * 0.36); },
    k => { ground(k, 0xb8945c); k.B(0x8b8279, 4.2, 0.4, 3.2, 0, 0.2, 0); k.B(0xf0e4cc, 3.4, 2.2, 2.5, 0, 1.5, 0); for (const x of [-1.75, 1.75]) k.C(0xc4432f, 0.15, 0.15, 2.3, x, 1.5, 1.35, 10); roof(k, 0x3a4a5a, 2.6, 4.6, 1.2, 3.5); k.B(0x2a2f38, 0.4, 0.28, 3.7, 0, 3.85, 0); k.K(0xf0e4cc, 1.8, 1.05, 0, 3.1, 0, 4); door(k, 1.3, 0xa8301c); win(k, -1.15, 1.6, 1.28); win(k, 1.15, 1.6, 1.28); for (const x of [-2.1, -0.85, 0.85, 2.1]) { k.S(0xd8412f, 0.28, x, 2.25, 1.75, 1, 0.85, 1, 0xff5a20); k.B(0xf2c14e, 0.08, 0.3, 0.08, x, 1.9, 1.75); } },
    k => { ground(k, 0x7a9a48); add(k.g, new T.SphereGeometry(2.4, 18, 10, 0, 2 * PI, 0, PI / 2), lambert(0x6a7a40), 0, 0, 0, m => { m.scale.y = 1.4; }); for (const [x, y, z] of [[0, 3.2, 0], [1.3, 2.5, 0.7], [-1.3, 2.5, 0.7], [1.7, 2.1, -0.8], [-1.7, 2.1, -0.8], [0, 2.2, 1.7]]) k.C(0x9aaa54, 0.55, 0.75, 0.3, x, y, z, 6, Math.atan2(z, y) , Math.atan2(-x, y)); k.B(0x8a6a48, 1.7, 2, 0.5, 0, 1, 2.25); door(k, 2.55); k.O(0xd8cc98, 0.65, 0.16, 0, 1.8, 2.52, 0, 0, PI); win(k, -1.45, 1.3, 2.0); win(k, 1.45, 1.3, 2.0); for (let j = 0; j < 6; j++) k.D(0xd8cc98, 0.3, -2.4 + j, 0.15, 3.1, 1, 0.6, 1); },
  ];
  // ---------- 집 안 ----------
  const shell = (k, floor, wall, o = {}) => {
    k.B(floor, 9, 0.3, 7.6, 0, -0.15, 0); k.B(wall, 9, 3.6, 0.25, 0, 1.8, -3.7); k.B(wall, 0.25, 3.6, 7.6, -4.4, 1.8, 0);
    if (o.plank) for (let j = 1; j < 9; j++) k.B(o.plank, 0.05, 0.02, 7.6, -4.5 + j, 0.005, 0);
    if (o.beam) { for (const x of [-4.25, 0, 4.4]) k.B(o.beam, 0.22, 3.6, 0.22, x, 1.8, -3.55); k.B(o.beam, 9, 0.22, 0.22, 0, 3.55, -3.55); }
    k.B(0x8a5a34, 1.9, 0.06, 0.9, -0.7, 0.03, 3.3);
  };
  const bed = (k, x, z, frame, quilt, pillow = 0xfff6ee) => { k.B(frame, 2.6, 0.5, 1.7, x, 0.25, z); k.B(quilt, 1.8, 0.24, 1.75, x + 0.35, 0.6, z); k.B(pillow, 0.6, 0.26, 1.2, x - 0.9, 0.62, z); k.B(frame, 0.18, 1.2, 1.8, x - 1.35, 0.6, z); };
  const table = (k, x, z, c, r = 0.9, h = 0.75) => { k.C(c, r, r, 0.14, x, h, z, 18); k.C(c, 0.16, 0.24, h, x, h / 2, z, 8); };
  const shelf = (k, x, y, z, cols) => { k.B(0x8a5a34, 2.2, 0.12, 0.5, x, y, z); cols.forEach((c, j) => k.C(c, 0.16, 0.2, 0.4 + rnd(j) * 0.2, x - 0.8 + j * 0.4, y + 0.3, z, 10)); };
  const bigwin = (k, x, y, sky, extra) => { k.B(0x6a4a30, 2.3, 1.7, 0.1, x, y, -3.56); k.B(sky, 2.05, 1.45, 0.12, x, y, -3.55, 0, 0, 0, sky); if (extra) extra(); k.B(0x6a4a30, 0.08, 1.5, 0.18, x, y, -3.52); };
  const rug = (k, x, z, r, c1, c2) => { k.C(c1, r, r, 0.04, x, 0.03, z, 24); k.C(c2, r * 0.65, r * 0.65, 0.05, x, 0.04, z, 24); };
  const hearth = (k, x, z, stone) => { k.B(stone, 1.7, 1.6, 1, x, 0.8, z); k.B(0x1d1410, 0.9, 0.8, 0.1, x, 0.5, z + 0.5); k.K(0xff8a2a, 0.28, 0.6, x, 0.5, z + 0.56, 8, 0, 0, 0xff6a10); k.K(0xffd040, 0.16, 0.38, x + 0.12, 0.4, z + 0.6, 8, 0, 0, 0xffb020); k.B(stone, 0.6, 2.2, 0.6, x, 2.6, z - 0.15); };
  const INSIDE = [
    k => { shell(k, 0x9a7048, 0x8a6244, { plank: 0x7a5232, beam: 0x5e3e2a }); bed(k, -2.6, -2.4, 0x6a4a30, 0xf4fbff, 0x3f6aa8); for (let j = 0; j < 9; j++) k.S(0xe8e0d4, 0.24, -2.9 + rnd(j) * 1.6, 0.74, -2.9 + rnd(j + 5) * 1, 1.3, 0.5, 1); hearth(k, 2.6, -3, 0x8b8279); bigwin(k, 0, 2.1, 0x16294a, () => { for (let j = 0; j < 3; j++) k.O([0x50ffb0, 0x60d0ff, 0xc080ff][j], 0.7, 0.07, -0.1 + j * 0.1, 1.5 + j * 0.25, -3.47, 0, 0, PI * 0.8, PI * 0.1, [0x30c080, 0x3090c0, 0x8050c0][j]); }); rug(k, 0.2, 0.2, 1.7, 0x3f6aa8, 0xdcecf6); const s = k.group(3, 0, 0.6, -0.9); s.B(0x8a5a34, 1.4, 0.2, 0.5, 0, 0.5, 0); for (const x of [-0.6, 0.6]) s.B(0x6a4a30, 0.14, 0.5, 0.4, x, 0.25, 0); k.C(0xd9a02e, 0.14, 0.2, 1.1, -3.4, 1.4, 0.8, 8, 0, 0.9); for (const z of [0.55, 1.05]) k.C(0x5a3a28, 0.06, 0.06, 1.2, -3.2, 0.55, z, 6, (z - 0.8) * 1.2); },
    k => { shell(k, 0x7a5a3a, 0x6a4a34, { plank: 0x5e4430 }); for (let j = 0; j < 22; j++) k.S(j % 2 ? 0x4a8a50 : 0x3a7a48, 0.42, -4.3 + rnd(j) * 8.4, 3.4 + rnd(j + 2) * 0.4, -3.5, 1.2, 0.7, 0.6); const h = k.group(-2.3, 1, -2.2); h.S(0xd9c49a, 1.25, 0, 0, 0, 1.2, 0.35, 0.7); h.S(0x8fbf6a, 0.8, 0.1, 0.22, 0, 1.25, 0.35, 0.75); for (const s of [-1, 1]) h.C(0xc9b46a, 0.04, 0.04, 1.8, s * 2, 0.7, 0, 6, 0, s * 0.85); table(k, 1.8, -1.4, 0x9a7048, 1.1, 0.7); for (const [x, z] of [[0.4, -1], [3.2, -1]]) { k.C(0xf2e8d5, 0.2, 0.26, 0.4, x, 0.2, z); k.S(0xd8603a, 0.48, x, 0.5, z, 1, 0.55, 1); } for (const [x, y] of [[1.3, 1.1], [2.2, 1.05]]) { k.C(0xbfe8f0, 0.28, 0.28, 0.55, x, y, -1.4, 12); for (let j = 0; j < 5; j++) k.G(0xf4ff80, 0.07, x - 0.15 + rnd(j + x) * 0.3, y - 0.2 + rnd(j + 7) * 0.45, -1.1); k.C(0x8a5a34, 0.3, 0.3, 0.1, x, y + 0.32, -1.4); } bigwin(k, 0.6, 2.1, 0x1a3050, () => { for (let j = 0; j < 14; j++) k.G(0xe8ff70, 0.05, -0.2 + rnd(j) * 1.6, 1.6 + rnd(j + 3) * 1.1, -3.46); }); shelf(k, 3.1, 1.6, -3.3, [0xc8301c, 0x7a62d8, 0xd9b450, 0x4a7590, 0xd8603a]); rug(k, -0.3, 0.8, 1.5, 0x4a6a3a, 0x8aaa58); k.C(0x6a4a34, 0.7, 0.8, 0.6, -3.5, 0.3, 1.4, 10); },
    k => { shell(k, 0xa8946a, 0xd8d4c4, { beam: 0x4a4038 }); for (let j = 0; j < 4; j++) k.B(0x8a7a54, 2.2, 0.02, 7.4, -3.2 + j * 2.25, 0.008, 0); const sc = k.group(-2.2, 0, -2.4, 0.15); for (let j = 0; j < 4; j++) { sc.B(0x4a4038, 0.9, 2.1, 0.1, -1.35 + j * 0.9, 1.05, j % 2 * 0.25, j % 2 ? 0.28 : -0.28); sc.B(0xf0e8d4, 0.74, 1.9, 0.14, -1.35 + j * 0.9, 1.08, j % 2 * 0.25, j % 2 ? 0.28 : -0.28); } for (let j = 0; j < 4; j++) sc.S(0x6a8a8a, 0.35, -1.3 + j * 0.9, 0.7, 0.35, 1.3, 0.8, 0.1); table(k, 0.8, -1, 0x6a4a30, 1.1, 0.5); k.C(0x5a8a7a, 0.26, 0.2, 0.36, 0.6, 0.76, -1); for (const x of [1.1, 1.45]) k.C(0xf4f0e4, 0.13, 0.1, 0.18, x, 0.66, -0.7); for (const [x, z] of [[-0.6, -0.7], [2.2, -0.9]]) k.C(0x4a6a8a, 0.55, 0.55, 0.18, x, 0.09, z, 8); k.C(0x5a5c58, 0.55, 0.4, 0.5, 2.8, 0.25, 1); k.S(0xff7a30, 0.35, 2.8, 0.52, 1, 1, 0.3, 1, 0xff5010); bigwin(k, 1.6, 2.2, 0xb8c8cc, () => { k.S(0x8a9a8c, 0.55, 1.2, 1.75, -3.48, 1.4, 0.8, 0.1); for (let j = 0; j < 3; j++) k.S(0xeef2f2, 0.35, 1 + j * 0.5, 2.0 + j * 0.15, -3.45, 2, 0.4, 0.1); }); for (const x of [-4, 4]) { k.C(0x4a4038, 0.07, 0.07, 1.5, x * 0.93, 0.75, -2.6); k.B(0xffd890, 0.5, 0.6, 0.5, x * 0.93, 1.75, -2.6, 0, 0, 0, 0xffa840); k.K(0x4a4038, 0.5, 0.3, x * 0.93, 2.2, -2.6, 4); } },
    k => { shell(k, 0xdcc6c2, 0xf6f0ea, { beam: 0xc8a878 }); bed(k, -2.6, -2.4, 0xc8a878, 0xe9bcc6); table(k, 1.4, -0.8, 0xc8a878, 0.9, 0.6); k.D(0xf0a8b8, 0.34, 1.4, 1, -0.8, 1, 1.2, 1, 0xd86078); for (let j = 0; j < 3; j++) { const x = 2.4 + j * 0.7; k.S(0xc8a878, 0.34, x, 0.38, -3.1, 1, 1.2, 1); k.C(0xa8885a, 0.18, 0.22, 0.14, x, 0.82, -3.1); } shelf(k, 2.6, 1.7, -3.3, [0xffffff, 0xe9bcc6, 0x7fb8e0, 0xffffff, 0xf2c14e]); bigwin(k, -0.2, 2.2, 0x9fd0f0, () => { k.B(0xf6eef0, 2, 0.4, 0.06, -0.2, 1.7, -3.47); }); rug(k, -0.4, 0.6, 1.6, 0x7fb8e0, 0xf6f0ea); const r = k.group(3.6, 0, 0.6, -PI / 2); r.C(0x8a6a4a, 0.05, 0.05, 2.2, 0, 1.1, 0, 6, 0, 0.25); r.B(0x8a6a4a, 1.2, 0.12, 0.12, -0.27, 0.1, 0, 0, 0.25); for (let j = 0; j < 6; j++) r.B(0x8a6a4a, 0.08, 0.25, 0.08, -0.75 + j * 0.2, 0, 0); k.K(0xffffff, 0.7, 0.8, -3.4, 0.4, 1.4, 10); },
    k => { shell(k, 0x8a8298, 0x6a6080, { plank: 0x787088 }); bed(k, -2.6, -2.4, 0x4a4468, 0x8a6ac0); table(k, 1.6, -1.4, 0x6a4a36, 1.2, 0.8); k.D(0x7ad8ff, 0.32, 1.2, 1.2, -1.4, 1, 1.3, 1, 0x3090d0); k.D(0xff9ad8, 0.2, 2, 1.06, -1.1, 1, 1, 1, 0xc04090); k.B(0x8a929a, 0.5, 0.1, 0.12, 1.9, 0.93, -1.75, 0.5); k.C(0x8a5a34, 0.05, 0.05, 0.6, 2.05, 0.92, -1.6, 6, PI / 2, 0.5); for (const [x, c] of [[0.4, 0xb98cff], [3.6, 0x9affe0]]) { k.C(0x4a4468, 0.35, 0.45, 0.5, x, 0.25, -3); for (const [dx, h, t] of [[0, 1.2, 0], [0.22, 0.7, -0.45], [-0.22, 0.6, 0.45]]) { k.C(c, 0.13, 0.16, h, x + dx, 0.5 + h / 2, -3, 6, 0, t, c); k.K(c, 0.13, 0.3, x + dx - Math.sin(t) * (h / 2 + 0.14), 0.5 + h + 0.13, -3, 6, 0, t, c); } } bigwin(k, -0.6, 2.25, 0x2a2450, () => { for (let j = 0; j < 12; j++) k.G(0xffffff, 0.04, -1.4 + rnd(j) * 1.6, 1.7 + rnd(j + 3) * 1.1, -3.46); }); shelf(k, 2.6, 2, -3.3, [0xb98cff, 0x7ad8ff, 0xff9ad8, 0x9affe0, 0xb98cff]); rug(k, -0.2, 0.7, 1.6, 0x35285a, 0x8a6ac0); },
    k => { shell(k, 0xb08858, 0xd9b880, { plank: 0x8a6240, beam: 0x8a6240 }); const h = k.group(-2.3, 1, -2.2); h.S(0xd8603a, 1.25, 0, 0, 0, 1.2, 0.3, 0.7); h.S(0xf2c14e, 0.5, -0.9, 0.15, 0, 1, 0.5, 1); for (const s of [-1, 1]) h.C(0xc9b46a, 0.04, 0.04, 1.8, s * 2, 0.7, 0, 6, 0, s * 0.85); const net = k.group(1.4, 2.2, -3.5); for (let j = 0; j < 9; j++) { net.B(0xf4efe0, 0.03, 2, 0.03, -1 + j * 0.25, 0, 0, 0, 0.5); net.B(0xf4efe0, 0.03, 2, 0.03, -1 + j * 0.25, 0, 0, 0, -0.5); } for (const [x, y] of [[-0.6, 0.4], [0.7, -0.2], [0.1, 0.7]]) net.S(0x2f8a78, 0.17, x, y, 0.08); for (const [x, z] of [[2.6, -2.6], [3.5, -1.7]]) { k.C(0xc9a45a, 0.45, 0.6, 0.9, x, 0.45, z, 10); for (const y of [0.2, 0.6]) k.O(0x8a6a30, 0.57 - y * 0.15, 0.04, x, y, z, PI / 2); } table(k, 0.4, -0.8, 0x8a6240, 1, 0.5); k.S(0xe8603a, 0.28, 0.2, 0.72, -0.8, 1.3, 0.6, 1); k.C(0xf4ead4, 0.22, 0.16, 0.24, 0.9, 0.7, -0.6); const rod = k.group(-4, 0, 0.6); rod.C(0x8a5a34, 0.04, 0.05, 3, 0, 1.5, 0, 6, 0.25); bigwin(k, -1.2, 2.5, 0x8fd0e8, () => { for (let j = 0; j < 3; j++) k.S(0x4f8a3a, 0.35, -1.8 + j * 0.6, 2.2, -3.47, 1, 0.7, 0.1); }); rug(k, -0.2, 1, 1.5, 0xd9b450, 0x2f8a78); },
    k => { shell(k, 0x8a5a3a, 0xf0e4cc, { plank: 0x74462c, beam: 0xa8301c }); bed(k, -2.6, -2.4, 0xa8301c, 0xf2c14e); table(k, 1.5, -1, 0x6a3424, 1.3, 0.65); k.B(0xfff6e0, 0.8, 0.02, 0.6, 1.2, 0.74, -0.8, 0.3); k.C(0x2a2018, 0.1, 0.1, 0.16, 1.9, 0.8, -0.7); k.C(0x8a5a34, 0.03, 0.03, 0.6, 2.05, 1, -0.7, 6, 0, -0.5); k.C(0xffb050, 0.34, 0.24, 0.65, 1.8, 1.06, -1.4, 10, 0, 0, 0xff7a20); for (let j = 0; j < 8; j++) { const x = -3.4 + j * 1; const y = 3 - (j % 3) * 0.25; k.C(0x4a3424, 0.015, 0.015, 3.6 - y, x, (3.6 + y) / 2, -2.9, 4); k.C(j % 2 ? 0xffb050 : 0xff7050, 0.26, 0.18, 0.5, x, y - 0.2, -2.9, 10, 0, 0, j % 2 ? 0xff7a20 : 0xd83010); } shelf(k, 3, 1.5, -3.3, [0xc4432f, 0xf2c14e, 0x3a4a5a, 0xf0e4cc, 0xc4432f]); for (const x of [-0.2, 2.9]) k.C(0xc4432f, 0.5, 0.5, 0.2, x, 0.1, x < 1 ? -0.4 : -0.6, 12); rug(k, -0.5, 0.9, 1.6, 0xa8301c, 0xf2c14e); },
    k => { shell(k, 0xa89060, 0x8a7a50, {}); for (let r = 0; r < 3; r++) for (let j = 0; j < 7; j++) k.C((r + j) % 2 ? 0x9aaa54 : 0x8a9a48, 0.68, 0.68, 0.1, -3.6 + j * 1.2 + (r % 2) * 0.6, 0.6 + r * 1.05, -3.55, 6, PI / 2); const b = k.group(-2.5, 0, -2.2); b.S(0xf6d0c0, 1.3, 0, 0.3, 0, 1.2, 0.35, 0.85); b.S(0x7ac0b0, 0.9, 0.2, 0.62, 0, 1.2, 0.3, 0.9); for (let j = 0; j < 7; j++) b.S(j % 2 ? 0xf6d0c0 : 0xffe4d8, 0.55, -1.1 + Math.sin(j * PI / 6 - PI / 2) * 0.5, 1 + Math.cos(j * PI / 6 - PI / 2) * 0.55, -0.55, 0.7, 1.3, 0.4); k.C(0x8a6a48, 1.1, 1.3, 0.8, 1.5, 0.4, -1.2, 9); k.C(0xd8cc98, 1.1, 1.1, 0.06, 1.5, 0.83, -1.2, 9); k.O(0xa88a58, 0.7, 0.04, 1.5, 0.87, -1.2, PI / 2); k.C(0x5a9a8a, 0.24, 0.18, 0.32, 1.3, 1.03, -1); k.S(0xffe0a0, 0.18, 2, 1.05, -1.4, 1, 1, 1, 0xffc040); for (const [x, z] of [[0.2, -0.4], [2.9, -0.8]]) { k.C(0x6a4a34, 0.4, 0.45, 0.45, x, 0.22, z, 9); k.C(0x2f8a78, 0.38, 0.38, 0.1, x, 0.5, z, 12); } bigwin(k, 1.9, 2.3, 0x9fd0f0, () => { k.S(0x4f9aa8, 0.9, 1.9, 1.5, -3.48, 1.1, 0.4, 0.1); }); for (const [x, z] of [[3.6, -2.8], [-3.7, 1.3]]) { k.C(0xb8603a, 0.35, 0.25, 0.45, x, 0.22, z); k.K(0x4f9a4a, 0.4, 1, x, 0.95, z, 7); } rug(k, -0.5, 0.9, 1.6, 0x2f8a78, 0xd8cc98); },
  ];
  // ---------- 비밀 공간 입구 ----------
  const rocks = (k, c1, c2, r = 1.5, h = 2.2) => { for (let j = 0; j <= 8; j++) { const a = j / 8 * PI; k.D(j % 2 ? c1 : c2, 0.6, Math.cos(a) * r, Math.sin(a) * h, -0.15); } };
  const hole = (k, c = 0x140c0a, s = 1, z = 0.02) => add(k.g, new T.CircleGeometry(1.15 * s, 20, 0, PI), new T.MeshBasicMaterial({ color: c }), 0, 0, z, m => { m.scale.y = 1.55; });
  const mound = (k, c, c2) => { for (const [x, y, z, r] of [[0, 0.9, -1.5, 1.9], [-1.6, 0.4, -0.9, 1.2], [1.6, 0.4, -1, 1.25]]) k.D(c, r, x, y, z); if (c2) k.S(c2, 1.4, 0, 2.15, -1.6, 1.15, 0.55, 1); };
  const MOUTH = [
    k => { ground(k, 0xeef6fb); mound(k, 0xbfe6ff, 0xffffff); hole(k, 0x0c2438); rocks(k, 0xdcf2ff, 0x8fd0f4); for (let j = 0; j < 5; j++) k.K(0xdcf2ff, 0.12, 0.5 + rnd(j) * 0.4, -0.8 + j * 0.4, 1.6 + Math.sin(j / 4 * PI) * 0.5, 0.2, 6, PI); k.G(0x50ffb0, 0.22, 0, 0.45, 0.1); },
    k => { ground(k, 0x3f6a45); k.C(0x6a4a34, 2, 2.6, 4.4, 0, 2.2, -1.9, 11); k.S(0x3a7a48, 2.4, 0, 4.8, -1.9, 1, 0.6, 1); hole(k, 0x1a1208, 1, 0.5); k.O(0x5a3a28, 1.15, 0.28, 0, 0.05, 0.45, 0, 0, PI); for (const s of [-1, 1]) k.C(0x5a3a28, 0.18, 0.5, 1.8, s * 1.6, 0.3, 0.3, 7, 0, s * 1.1); k.S(0xffe080, 0.25, 0, 0.4, 0.55, 1, 1.2, 1, 0xffc040); for (let j = 0; j < 14; j++) k.G(0xe8ff70, 0.06, -2 + rnd(j) * 4, 0.3 + rnd(j + 4) * 3, 0.6 + rnd(j + 8)); },
    k => { ground(k, 0x8a9a8c); mound(k, 0x7a807c, 0x6f8a68); hole(k, 0x101a1c); for (const x of [-1.35, 1.35]) { k.B(0x9a9a92, 0.55, 2.6, 0.6, x, 1.3, 0.15); k.C(0x8a8c86, 0.18, 0.24, 1.2, x * 1.85, 0.6, 0.8); k.B(0xffc860, 0.42, 0.42, 0.42, x * 1.85, 1.4, 0.8, 0, 0, 0, 0xff9030); k.K(0x5a5c58, 0.5, 0.35, x * 1.85, 1.8, 0.8, 4); } k.B(0x7a7c76, 3.8, 0.5, 0.8, 0, 2.75, 0.15); for (let j = 0; j < 6; j++) k.S(0xeef2f2, 0.5, -1.4 + j * 0.55, 0.15, 0.6, 1.4, 0.4, 0.8); },
    k => { ground(k, 0xdcc6c2); for (const [x, h, r, t] of [[-1.5, 2.4, 0.9, 0.2], [1.5, 2.1, 0.9, -0.2], [0, 3.2, 1.3, 0], [-2.5, 1.2, 0.7, 0.3], [2.5, 1.3, 0.7, -0.3]]) k.K(x ? 0xe9bcc6 : 0xf6f0ea, r, h, x, h / 2, -1, 7, 0, t); hole(k, 0x4a2a30, 0.85); for (const x of [-1, 1]) k.B(0x8a6a4a, 0.22, 2, 0.3, x, 1, 0.15); k.B(0x8a6a4a, 2.5, 0.25, 0.4, 0, 2.05, 0.15); lamp(k, 0.75, 1.55, 0.45, 0xffa0a0); for (const s of [-0.35, 0.35]) k.B(0x6a6a70, 0.08, 0.06, 2, s, 0.03, 1.1); },
    k => { ground(k, 0x6a5f8a); mound(k, 0x4a4468); hole(k, 0x120a22); rocks(k, 0x554a75, 0x6a5f8a); for (const [x, y, c, t, h] of [[-1.55, 1.2, 0xb98cff, 0.5, 1.3], [1.6, 1, 0x7ad8ff, -0.55, 1.5], [-0.5, 2.3, 0xff9ad8, 0.15, 0.9], [0.7, 2.2, 0x9affe0, -0.2, 0.8], [-2.1, 0.3, 0x9affe0, 0.8, 0.8], [2.2, 0.3, 0xb98cff, -0.8, 0.8]]) { k.C(c, 0.17, 0.22, h, x, y, 0.35, 6, 0, t, c); k.K(c, 0.17, 0.4, x - Math.sin(t) * (h / 2 + 0.19), y + Math.cos(t) * (h / 2 + 0.19), 0.35, 6, 0, t, c); } k.G(0xb98cff, 0.22, 0, 0.45, 0.1); },
    k => { ground(k, 0x4f8fa0); k.S(0x6f9448, 2.2, 0, 1.2, -1.8, 1.2, 0.9, 1); hole(k, 0x08221c, 1, 0.05); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) k.O(0x7a5a40, 1.5 + j * 0.45, 0.16 - j * 0.02, s * j * 0.12, 0, 0.25 - j * 0.3, 0, 0, PI / 2, s > 0 ? 0 : PI / 2); k.C(0x7a5a40, 0.35, 0.5, 1.4, 0, 2.4, -0.4, 8); for (const [x, y] of [[0, 3.6], [-1, 3.1], [1, 3.2]]) k.S(0x4f8a3a, 1.1, x, y, -0.5, 1, 0.6, 1); for (let j = 0; j < 7; j++) k.G(0x70e8ff, 0.07, -1 + rnd(j) * 2, 0.1 + rnd(j + 2) * 0.4, 0.5 + rnd(j + 4) * 1.4); const b = k.group(1.9, 0, 1.6, -0.5); b.S(0x8a5a34, 0.9, 0, 0.1, 0, 1.4, 0.3, 0.6); },
    k => { ground(k, 0xb8945c); k.B(0x7a6250, 4.6, 2.6, 2.2, 0, 1.3, -1.2); k.B(0x9a8068, 5, 0.3, 2.6, 0, 2.75, -1.2); hole(k, 0x2a1008, 0.95, -0.05); for (const x of [-1.25, 1.25]) { k.C(0xc4432f, 0.2, 0.22, 2.4, x, 1.2, 0.15, 10); k.S(0xffb050, 0.3, x * 1.55, 1.9, 0.35, 1, 1.25, 1, 0xff7a20); } k.B(0xc4432f, 3.3, 0.3, 0.45, 0, 2.35, 0.15); k.B(0x3a4a5a, 3.7, 0.22, 0.7, 0, 2.65, 0.15); k.B(0xf0e4cc, 1.2, 0.45, 0.12, 0, 2.35, 0.42); for (let j = 0; j < 3; j++) k.B(0x8b8279, 2.6 - j * 0.3, 0.15, 0.4, 0, 0.07, 1.3 - j * 0.4); },
    k => { ground(k, 0x7a9a48); k.S(0x6a7a40, 2.8, 0, 0, -2, 1.1, 1.1, 1); for (const [x, y, z] of [[0, 3, -2], [1.7, 2.1, -1], [-1.7, 2.1, -1]]) k.C(0x9aaa54, 0.75, 0.95, 0.3, x, y, z, 6, Math.atan2(z + 2, y), Math.atan2(-x, y)); hole(k, 0x08201c, 1, 0.55); k.O(0xd8cc98, 1.2, 0.24, 0, 0, 0.55, 0, 0, PI); for (let j = 0; j < 7; j++) k.D(0x8a9a48, 0.24, Math.cos(j / 6 * PI) * 1.2, Math.sin(j / 6 * PI) * 1.2, 0.72); k.S(0x60e0c0, 0.22, 0, 0.4, 0.6, 1, 1, 1, 0x30c0a0); },
  ];
  // ---------- 비밀 공간 ----------
  const disc = (k, c, r = 5) => { k.C(c, r, r * 0.9, 0.6, 0, -0.3, 0, 36); };
  const ring = (k, c1, c2, r = 4.7, n = 15, h = 1.6) => { for (let j = 0; j < n; j++) { const a = PI * 0.55 + j / (n - 1) * PI * 1.15, s = 0.9 + rnd(j) * 0.6; k.D(j % 2 ? c1 : c2, s, Math.sin(a) * r, h * 0.5 + rnd(j + 3) * 0.5, Math.cos(a) * r, 1, h * (0.8 + rnd(j) * 0.5), 1); } };
  // 받침 위에 보물을 올린다. 반짝이는 테두리는 보물과 함께 사라진다.
  const prize = (k, x, y, z, o, s = 1.5) => { k.C(0xd9d0c0, 0.75, 0.95, 0.8, x, y + 0.4, z, 10); kit(o).G(0xfff6c0, 0.62, 0, 0.28, 0, 0.16); k.put(o, x, y + 0.85, z, 0, s); for (let j = 0; j < 6; j++) k.G(0xffffff, 0.06, x + Math.cos(j) * 1, y + 1 + rnd(j) * 1.2, z + Math.sin(j) * 0.8); };
  const SPACE = [
    (k, loot) => { disc(k, 0xcfe8f6); ring(k, 0xbfe6ff, 0x8fc4e0); k.C(0x2a6a9a, 2, 2, 0.08, -1.2, 0.03, 0.6, 28, 0, 0, 0x104060); for (let j = 0; j < 9; j++) { const a = j * 0.9 + 2, x = Math.sin(a) * 3.6, z = Math.cos(a) * 3.2 - 0.5; if (z > 1.5) continue; k.K(0xdcf6ff, 0.35, 1.4 + rnd(j) * 1.6, x, 0.9, z, 6, 0, 0, 0x2080b0); } for (let j = 0; j < 3; j++) k.O([0x50ffb0, 0x60d0ff, 0xc080ff][j], 2.6 + j * 0.3, 0.09, 0, 1.4 + j * 0.35, -3.4, 0, 0, PI * 0.75, PI * 0.12, [0x30e090, 0x30a0e0, 0x9050e0][j]); prize(k, 1.6, 0, -1.4, loot); const f = k.group(-1.4, 0.12, 0.8, 0.8); f.S(0xf2a060, 0.25, 0, 0, 0, 1.8, 0.4, 0.8); },
    (k, loot) => { disc(k, 0x5a4030); for (let j = 0; j < 17; j++) { const a = PI * 0.55 + j / 16 * PI * 1.15; k.C(j % 2 ? 0x6a4a34 : 0x5a3a28, 0.62, 0.8, 4.4, Math.sin(a) * 4.7, 2, Math.cos(a) * 4.7, 8); } for (let j = 0; j < 10; j++) { const a = 3.9 + j * 0.24; k.B(0x9a7048, 1.3, 0.18, 0.6, Math.sin(a) * 3.6, 0.25 + j * 0.34, Math.cos(a) * 3.6, a); } for (const [x, z, s] of [[2.6, 0.4, 1.2], [-2.8, 1.2, 0.8], [1.4, -2.8, 0.9]]) { k.C(0xf2e8d5, 0.2 * s, 0.3 * s, s, x, s / 2, z); k.S(0x5fffd0, 0.65 * s, x, s, z, 1, 0.55, 1, 0x20a080); } prize(k, 0, 0, -0.8, loot, 1.7); for (let j = 0; j < 55; j++) k.G(j % 4 ? 0xe8ff70 : 0xffd860, 0.06 + rnd(j) * 0.05, -4 + rnd(j + 1) * 8, 0.5 + rnd(j + 2) * 4, -3.5 + rnd(j + 3) * 5.5); },
    (k, loot) => { disc(k, 0x5a646a); ring(k, 0x7a807c, 0x5f6a66); for (const x of [-2, 2]) { k.C(0x8a3a2a, 0.22, 0.26, 4, x, 2, -2, 10); } k.B(0x8a3a2a, 5, 0.35, 0.5, 0, 4.1, -2); k.C(0x6a8a70, 0.9, 1.25, 1.9, 0, 2.65, -2, 16); k.S(0x6a8a70, 0.9, 0, 3.6, -2, 1, 0.55, 1); for (const y of [2, 3.1]) k.O(0xd9a860, 1.25 - (y - 1.7) * 0.22, 0.07, 0, y, -2, PI / 2); k.C(0x9a7048, 0.22, 0.22, 2.4, -2.3, 1.9, -0.4, 10, 0, PI / 2); for (let j = 0; j < 7; j++) k.D(0x8a8c86, 0.45, -1.8 + j * 0.6, 0.12, 2.2 - j * 0.5, 1.2, 0.35, 1); prize(k, 2.3, 0, 0.2, loot); for (let j = 0; j < 22; j++) k.S(0xeef2f2, 0.4 + rnd(j) * 0.5, -4 + rnd(j + 1) * 8, 0.2 + rnd(j + 2) * 0.3, -3 + rnd(j + 3) * 5, 1.5, 0.35, 1.2); for (const x of [-3.2, 3.2]) lamp(k, x, 2, -2.6); },
    (k, loot) => { disc(k, 0xd8b0b8); ring(k, 0xe9bcc6, 0xd89aa8, 4.7, 15, 2); for (const s of [-0.5, 0.5]) k.B(0x6a6a70, 0.1, 0.08, 7, -1.6 + s, 0.05, 0, 0.35); for (let j = 0; j < 9; j++) k.B(0x8a6a4a, 1.5, 0.06, 0.22, -1.6 + (j - 4) * 0.26, 0.02, (j - 4) * 0.72, 0.35); const c = k.group(-1.1, 0, 1.1, 0.35); c.B(0x8a6a4a, 1.3, 0.7, 1.6, 0, 0.7, 0); for (let j = 0; j < 7; j++) c.D(0xf4a8b8, 0.3, -0.4 + rnd(j) * 0.8, 1.15, -0.5 + rnd(j + 2), 1, 1, 1, 0x903048); for (const x of [-0.7, 0.7]) for (const z of [-0.5, 0.5]) c.C(0x3a3a40, 0.26, 0.26, 0.14, x, 0.3, z, 12, 0, PI / 2); for (const [x, z] of [[-3.4, -1.6], [0.2, -3.4], [3.4, -2]]) for (let j = 0; j < 4; j++) k.K(0xff9ab0, 0.3, 1.1 + rnd(j + x) * 1.2, x + (j - 1.5) * 0.4, 0.6, z + (j % 2) * 0.3, 6, 0, (j - 1.5) * -0.25, 0xa02848); for (const x of [-2.6, 2.6]) { k.B(0x8a6a4a, 0.3, 3.4, 0.3, x, 1.7, -2.8); lamp(k, x, 2.6, -2.5); } k.B(0x8a6a4a, 5.8, 0.3, 0.3, 0, 3.5, -2.8); prize(k, 1.7, 0, -0.9, loot); },
    (k, loot) => { disc(k, 0x3a3458); ring(k, 0x4a4468, 0x35285a, 4.7, 15, 2.1); for (let j = 0; j < 20; j++) { const a = PI * 0.6 + j / 19 * PI * 1.05, x = Math.sin(a) * 3.7, z = Math.cos(a) * 3.7, h = 0.7 + rnd(j) * 2, c = [0xb98cff, 0x7ad8ff, 0xff9ad8, 0x9affe0][j % 4], t = (rnd(j + 5) - 0.5) * 0.9; k.C(c, 0.2, 0.26, h, x, h / 2, z, 6, 0, t, c); k.K(c, 0.2, 0.5, x - Math.sin(t) * (h / 2 + 0.24), h / 2 + Math.cos(t) * (h / 2 + 0.24), z, 6, 0, t, c); } for (let j = 0; j < 5; j++) k.C([0x7ad8ff, 0xb98cff][j % 2], 0.55, 0.55, 0.22, -2.4 + j * 0.65, 0.12 + j * 0.05, 1.8 - j * 0.8, 6, 0, 0, [0x206090, 0x503090][j % 2]); prize(k, 1.2, 0, -1.2, loot, 1.8); for (let j = 0; j < 30; j++) k.G(0xffffff, 0.04, -4 + rnd(j) * 8, 1 + rnd(j + 1) * 3.6, -3.6 + rnd(j + 2) * 2); },
    (k, loot) => { k.B(0x0f4a58, 11, 0.4, 9.5, 0, -0.35, 0); for (const [x, z, r] of [[-4.2, -2, 1.8], [4.3, -1.6, 1.7], [-1.5, -4, 1.6], [2, -4, 1.7]]) k.S(0x6f9448, r, x, -0.1, z, 1, 0.45, 1); for (const [x, z] of [[-4, -2], [-1.6, -3.8], [1.8, -3.9], [4.2, -1.6], [4.3, 2]]) { for (let q = 0; q < 5; q++) k.O(0x7a5a40, 0.9, 0.11, x, 0.1, z, 0, q * 1.256, PI / 2); k.C(0x7a5a40, 0.24, 0.34, 3, x, 2.4, z, 8); for (let q = 0; q < 3; q++) k.S(0x3f7a34, 1.2, x + Math.sin(q * 2) * 0.7, 3.9 + q * 0.2, z + Math.cos(q * 2) * 0.7, 1, 0.55, 1); } const b = k.group(-1, 0, 0.8, 0.5); b.S(0x8a5a34, 1.2, 0, 0.05, 0, 1.6, 0.38, 0.75); b.B(0x6a4230, 2.6, 0.08, 0.9, 0, 0.45, 0); b.C(0x9a7048, 0.06, 0.06, 2.4, 0.3, 0.6, 0.7, 6, 1.2, 0.5); const cl = k.group(1.8, 0, -1.2); for (const s of [-1, 1]) cl.S(0xd8c8e0, 0.85, 0, 0.35 + s * 0.28 + 0.1, s < 0 ? 0 : -0.3, 1, 0.25, 0.9).rotation.x = s > 0 ? -0.7 : 0; kit(loot).G(0xbff6ff, 0.65, 0, 0.25, 0, 0.18); cl.put(loot, 0, 0.5, 0.05, 0, 1.5); for (let j = 0; j < 40; j++) k.G(0x70e8ff, 0.05 + rnd(j) * 0.05, -5 + rnd(j + 1) * 10, -0.05 + (j % 5 === 0 ? rnd(j) * 2.5 : 0), -3.5 + rnd(j + 2) * 7.5); },
    (k, loot) => { disc(k, 0x8a5a3a); for (let j = 0; j < 14; j++) { const a = PI * 0.55 + j / 13 * PI * 1.15; k.B(j % 2 ? 0x7a4a34 : 0x6a3a2a, 1.4, 3.6, 0.4, Math.sin(a) * 4.7, 1.7, Math.cos(a) * 4.7, a); } for (let j = 0; j < 34; j++) { const x = -4 + rnd(j) * 8, y = 2.3 + rnd(j + 1) * 2.8, z = -3.6 + rnd(j + 2) * 3.6, c = [0xffb050, 0xff7050, 0xffd860][j % 3]; k.C(c, 0.28, 0.2, 0.55, x, y, z, 9, 0, 0, [0xff7a20, 0xd83010, 0xe0a010][j % 3]); } table(k, -2.4, -0.6, 0x6a3424, 1.2, 0.7); k.B(0xfff6e0, 0.9, 0.03, 0.7, -2.6, 0.8, -0.4, 0.4); k.C(0xc4432f, 0.3, 0.3, 0.2, -2, 0.88, -0.8); for (const [x, z, c] of [[2.9, -1.6, 0xc4432f], [3.4, -0.2, 0xf2c14e], [-3.4, 1.4, 0x3a4a5a]]) { k.C(0xf0e4cc, 0.5, 0.4, 0.7, x, 0.35, z, 10); k.O(c, 0.46, 0.06, x, 0.55, z, PI / 2); } rug(k, 0.4, -0.6, 1.8, 0xa8301c, 0xf2c14e); prize(k, 0.4, 0, -1, loot); },
    (k, loot) => { disc(k, 0x3a6a5a); for (let j = 0; j < 7; j++) { const z = -3.6 + j * 0.55, r = 4.6 - Math.abs(j - 2) * 0.22; k.O(j % 2 ? 0xe8dcb4 : 0xd8cc98, r, 0.2 - j * 0.012, 0, -0.1, z - (j > 4 ? 1 : 0), 0, 0, PI); if (j > 2) break; } for (let r = 0; r < 3; r++) for (let j = 0; j < 7; j++) { const a = 0.35 + j * 0.4 + r * 0.2, R = 4.9; k.C((r + j) % 2 ? 0x6a8a48 : 0x5a7a40, 0.85, 0.85, 0.12, Math.cos(a) * R * (1 - r * 0.22), Math.sin(a) * R * (1 - r * 0.22), -3.9, 6, PI / 2); } k.S(0x60e0c0, 0.75, 0, 3.4, -3.2, 1, 1.15, 0.5, 0x20a080); for (let j = 0; j < 3; j++) k.O(0x60e0c0, 1.1 + j * 0.45, 0.04, 0, 3.4, -3.25, 0, 0, 6.283, 0, 0x108060); for (const [x, z] of [[-3, -0.6], [3, -0.8], [-2.2, 1.8], [2.5, 1.5]]) { for (let j = 0; j < 4; j++) k.K(0x2f8a58, 0.14, 1 + rnd(j + x) * 0.9, x + (j - 1.5) * 0.24, 0.6, z + (j % 2) * 0.2, 6, 0, (j - 1.5) * -0.2); } const t = k.group(-2.2, 0, -1.4, 0.5); t.S(0x7a9a48, 0.6, 0, 0.35, 0, 1, 0.6, 1.2); t.S(0x9ac068, 0.3, 0, 0.4, 0.8); eyes(t, 0.5, 1.05, 0.12, 0.05); prize(k, 0.6, 0, -0.8, loot, 1.7); for (let j = 0; j < 26; j++) k.O(0xbff6ff, 0.07 + rnd(j) * 0.08, 0.015, -4 + rnd(j + 1) * 8, 0.5 + rnd(j + 2) * 4, -3 + rnd(j + 3) * 4); },
  ];
  // 비밀 공간의 보물
  const LOOT = [
    k => { k.S(0x80ffd0, 0.3, 0, 0.35, 0, 1, 1, 1, 0x30c090); k.O(0xc080ff, 0.4, 0.035, 0, 0.35, 0, 1.2, 0, 6.283, 0, 0x8050c0); },
    k => { k.C(0xbfe8f0, 0.26, 0.26, 0.5, 0, 0.3, 0); k.C(0x8a5a34, 0.28, 0.28, 0.1, 0, 0.6, 0); for (let j = 0; j < 6; j++) k.G(0xfff880, 0.06, Math.cos(j * 2) * 0.16, 0.15 + j * 0.07, 0.24); },
    k => { k.S(0xd9a860, 0.3, 0, 0.36, 0, 1, 1, 1, 0x705020); k.B(0x2a1a10, 0.36, 0.05, 0.05, 0, 0.3, 0.28); k.O(0xc4432f, 0.09, 0.03, 0, 0.7, 0); },
    k => { for (const [x, h, t] of [[0, 0.65, 0], [0.2, 0.4, -0.5], [-0.2, 0.42, 0.5]]) k.K(0xff9ab0, 0.17, h, x, h / 2, 0, 6, 0, t, 0xb02850); },
    k => { for (const [x, h, t, c] of [[0, 0.7, 0, 0x9affe0], [0.2, 0.45, -0.5, 0xb98cff], [-0.2, 0.42, 0.5, 0xff9ad8]]) { k.C(c, 0.11, 0.13, h, x, h / 2, 0, 6, 0, t, c); k.K(c, 0.11, 0.2, x - Math.sin(t) * (h / 2 + 0.09), h + 0.05, 0, 6, 0, t, c); } },
    k => { k.S(0xffffff, 0.24, 0, 0.28, 0, 1, 1, 1, 0x80a0b0); k.G(0xffffff, 0.05, -0.08, 0.38, 0.22); },
    k => { k.C(0xff7050, 0.26, 0.18, 0.5, 0, 0.35, 0, 8, 0, 0, 0xe03818); for (const y of [0.08, 0.62]) k.C(0xf2c14e, 0.17, 0.17, 0.07, 0, y, 0); k.B(0xf2c14e, 0.05, 0.22, 0.05, 0, 0.75, 0); },
    k => { k.C(0x7a9a48, 0.34, 0.4, 0.14, 0, 0.35, 0, 6, PI / 2, 0, 0x304818); k.C(0xd8e090, 0.18, 0.18, 0.18, 0, 0.35, 0.02, 6, PI / 2, 0, 0x809030); },
  ];
  const build = f => { const g = new T.Group(); f(kit(g)); return g; };
  // ---------- 동물 ----------
  const feet = (k, c, d, dz, r = 0.1) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.C(c, r, r, 0.28, a * d, 0.14, b * dz, 8).userData.leg = true; };
  const ANIMAL = [
    // 북극여우
    k => { k.S(0xf6f8fc, 0.34, 0, 0.5, -0.1, 0.95, 0.9, 1.35); k.S(0xf6f8fc, 0.3, 0, 0.9, 0.32); k.K(0xf6f8fc, 0.16, 0.34, 0, 0.84, 0.62, 8, PI / 2); k.S(0x2a2a30, 0.055, 0, 0.84, 0.8); for (const s of [-1, 1]) { k.K(0xf6f8fc, 0.13, 0.3, s * 0.18, 1.2, 0.28, 4); k.K(0xbfd0e0, 0.07, 0.18, s * 0.18, 1.18, 0.33, 4); } eyes(k, 0.97, 0.57); k.S(0xf6f8fc, 0.24, 0, 0.62, -0.68, 0.9, 0.9, 1.7); k.S(0xbfe0f4, 0.16, 0, 0.72, -1.04); feet(k, 0xdce4ec, 0.18, 0.25); },
    // 고슴도치
    k => { k.S(0xc8a070, 0.38, 0, 0.42, 0, 1, 0.85, 1.2); for (let j = 0; j < 70; j++) { const a = rnd(j) * 6.283, b = rnd(j + 100) * 1.3, x = Math.cos(a) * Math.sin(b) * 0.38, y = 0.46 + Math.cos(b) * 0.36, z = Math.sin(a) * Math.sin(b) * 0.46 - 0.08; if (z > 0.22) continue; k.K(j % 3 ? 0x6a4a34 : 0x8a6a48, 0.06, 0.24, x, y, z, 5, z * 1.8, -x * 2); } k.S(0xe8c89a, 0.24, 0, 0.42, 0.42); k.K(0xe8c89a, 0.11, 0.22, 0, 0.4, 0.66, 8, PI / 2); k.S(0x2a2018, 0.05, 0, 0.4, 0.79); eyes(k, 0.5, 0.62, 0.11, 0.04); feet(k, 0xa88058, 0.2, 0.22, 0.08); },
    // 두루미
    k => { for (const s of [-1, 1]) { k.C(0x4a4038, 0.035, 0.035, 0.8, s * 0.13, 0.4, 0, 6).userData.leg = true; k.B(0x4a4038, 0.08, 0.04, 0.24, s * 0.13, 0.02, 0.08).userData.leg = true;
      // 춤출 때만 펴는 날개. 평소에는 몸속에 아주 작게 숨긴다.
      const w = k.B(0xfafaf6, 1.1, 0.07, 0.5, s * 0.05, 0.9, -0.1); w.scale.setScalar(0.001); Object.assign(w.userData, { wing: s, open: new T.Vector3(1, 1, 1) }); } k.S(0xfafaf6, 0.32, 0, 0.95, -0.1, 0.9, 0.85, 1.35); k.S(0x2a2a30, 0.2, 0, 0.98, -0.58, 0.9, 0.7, 1.3); k.C(0xfafaf6, 0.07, 0.1, 0.75, 0, 1.38, 0.3, 8, 0.35); k.C(0x2a2a30, 0.075, 0.075, 0.25, 0, 1.52, 0.35, 8, 0.35); k.S(0xfafaf6, 0.15, 0, 1.78, 0.46); k.S(0xd8303c, 0.09, 0, 1.92, 0.44, 1, 0.5, 1); k.K(0xd9a860, 0.05, 0.42, 0, 1.75, 0.76, 6, PI / 2); eyes(k, 1.81, 0.58, 0.08, 0.03); },
    // 홍학
    k => { k.C(0xf08098, 0.035, 0.035, 0.85, 0.08, 0.43, 0, 6); k.C(0xf08098, 0.035, 0.035, 0.5, -0.1, 0.6, 0.1, 6, 1); k.B(0xf08098, 0.1, 0.04, 0.22, 0.08, 0.02, 0.08); k.S(0xf8a0b4, 0.32, 0, 1, -0.05, 0.9, 0.85, 1.3); for (const s of [-1, 1]) k.S(0xf07890, 0.22, s * 0.24, 1.02, -0.1, 0.4, 0.8, 1.4); k.O(0xf8a0b4, 0.28, 0.065, 0, 1.4, 0.35, 0, PI / 2, PI, -PI / 2); k.C(0xf8a0b4, 0.065, 0.07, 0.3, 0, 1.2, 0.35, 8); k.S(0xf8a0b4, 0.14, 0, 1.68, 0.4); k.K(0xf4e0c0, 0.08, 0.2, 0, 1.65, 0.58, 8, PI / 2); k.K(0x2a2a30, 0.06, 0.2, 0, 1.55, 0.7, 8, 2.4); eyes(k, 1.73, 0.5, 0.09, 0.03); },
    // 두더지
    k => { k.S(0x6a5a70, 0.4, 0, 0.5, -0.05, 1, 1.05, 1.1); k.S(0xb8a8bc, 0.26, 0, 0.42, 0.22); k.K(0xf0a8b0, 0.14, 0.3, 0, 0.68, 0.52, 10, PI / 2); k.S(0xf07888, 0.07, 0, 0.68, 0.68); eyes(k, 0.8, 0.34, 0.13, 0.035); for (const s of [-1, 1]) { k.S(0xf0a8b0, 0.15, s * 0.4, 0.3, 0.24, 1, 0.55, 1.2); for (let j = 0; j < 3; j++) k.K(0xfff0e8, 0.03, 0.12, s * (0.33 + j * 0.07), 0.27, 0.43, 5, PI / 2); } k.S(0x7ad8ff, 0.12, 0, 0.98, 0.05, 1, 0.8, 1, 0x3090c0); k.O(0xd9a02e, 0.3, 0.045, 0, 0.86, 0.02, PI / 2); feet(k, 0xf0a8b0, 0.2, 0.18, 0.08); },
    // 아기 악어
    k => { k.S(0x5a9a48, 0.34, 0, 0.34, -0.1, 1, 0.65, 1.5); k.S(0x5a9a48, 0.26, 0, 0.45, 0.48, 1.05, 0.8, 1); k.B(0x6aae52, 0.3, 0.13, 0.48, 0, 0.42, 0.82); k.B(0xd8e090, 0.26, 0.06, 0.46, 0, 0.32, 0.8); for (const s of [-1, 1]) { k.S(0x5a9a48, 0.1, s * 0.13, 0.66, 0.5); k.S(0xffffff, 0.06, s * 0.13, 0.68, 0.57); k.S(0x1d1d1d, 0.035, s * 0.13, 0.68, 0.62); k.S(0x3a6a30, 0.03, s * 0.07, 0.5, 1.04); } for (let j = 0; j < 6; j++) k.K(0x3f7a34, 0.07, 0.15, 0, 0.6 - j * 0.035, 0.15 - j * 0.2, 4); k.K(0x5a9a48, 0.19, 0.75, 0, 0.3, -0.95, 8, -PI / 2); feet(k, 0x4a8a3c, 0.32, 0.28, 0.09); },
    // 레서판다
    k => { k.S(0xc8562c, 0.36, 0, 0.5, -0.1, 1, 0.95, 1.2); k.S(0xc8562c, 0.34, 0, 0.98, 0.24, 1.1, 0.95, 0.95); for (const s of [-1, 1]) { k.K(0xc8562c, 0.15, 0.28, s * 0.27, 1.32, 0.2, 4); k.K(0xfff4e4, 0.08, 0.16, s * 0.27, 1.3, 0.26, 4); k.S(0xfff4e4, 0.12, s * 0.17, 0.9, 0.5, 1, 0.9, 0.5); k.S(0xfff4e4, 0.06, s * 0.16, 1.14, 0.52, 1.4, 0.6, 0.5); } k.S(0xfff4e4, 0.12, 0, 0.88, 0.54); k.S(0x2a1a14, 0.045, 0, 0.92, 0.66); eyes(k, 1.03, 0.54, 0.14, 0.045); for (let j = 0; j < 5; j++) k.S(j % 2 ? 0xf0b878 : 0xc8562c, 0.2 - j * 0.012, 0, 0.5 + j * 0.09, -0.52 - j * 0.19); feet(k, 0x3a2018, 0.2, 0.24); },
    // 아기 거북
    k => { k.S(0x6a7a40, 0.46, 0, 0.46, -0.05, 1, 0.7, 1.15); for (const [x, y, z] of [[0, 0.79, -0.05], [0.24, 0.72, 0.14], [-0.24, 0.72, 0.14], [0.24, 0.7, -0.28], [-0.24, 0.7, -0.28]]) k.C(0x9aaa54, 0.13, 0.16, 0.08, x, y, z, 6, (z + 0.05) * 1.2, -x * 1.2); k.O(0xd8cc98, 0.47, 0.06, 0, 0.42, -0.05, PI / 2); k.S(0x9ac068, 0.24, 0, 0.6, 0.6); eyes(k, 0.68, 0.8, 0.11, 0.05); k.S(0xf0a0a0, 0.045, 0.16, 0.57, 0.77); k.S(0xf0a0a0, 0.045, -0.16, 0.57, 0.77); for (const a of [-1, 1]) for (const b of [-1, 1]) k.S(0x9ac068, 0.16, a * 0.46, 0.18, b * 0.36 - 0.05, 1.3, 0.55, 0.9); },
  ];
  // ---------- 동물 바꾸기 (겹치는 것) ----------
  // 아기 물범
  ANIMAL[0] = k => { k.S(0xe8eef2, 0.42, 0, 0.38, -0.2, 1, 0.85, 1.6); k.S(0xe8eef2, 0.36, 0, 0.75, 0.32); k.S(0xffffff, 0.2, 0, 0.66, 0.6, 1.3, 0.8, 0.8); k.S(0x2a2a30, 0.06, 0, 0.72, 0.77); for (const s of [-1, 1]) { k.S(0xcfd8e0, 0.17, s * 0.42, 0.16, 0.12, 1.5, 0.3, 0.9); k.S(0xcfd8e0, 0.16, s * 0.18, 0.12, -0.92, 0.8, 0.3, 1.5); k.S(0xf0a8b0, 0.05, s * 0.24, 0.66, 0.6); for (let j = 0; j < 2; j++) k.B(0x8a929a, 0.26, 0.012, 0.012, s * 0.24, 0.66 - j * 0.05, 0.7, 0, s * (j * 0.25 - 0.1)); } eyes(k, 0.86, 0.62, 0.15, 0.07); };
  // 너구리
  ANIMAL[1] = k => { k.S(0x8a7a68, 0.36, 0, 0.5, -0.1, 1, 0.95, 1.2); k.S(0xc8b8a0, 0.22, 0, 0.44, 0.22); k.S(0x8a7a68, 0.34, 0, 0.96, 0.24, 1.15, 0.9, 0.95); for (const s of [-1, 1]) { k.S(0x3a2a20, 0.14, s * 0.18, 0.98, 0.5, 1.2, 0.8, 0.5); k.S(0x3a2a20, 0.12, s * 0.27, 1.26, 0.18); k.S(0xc8b8a0, 0.07, s * 0.27, 1.26, 0.26); } k.S(0xe8dcc8, 0.15, 0, 0.86, 0.52); k.S(0x1d1410, 0.055, 0, 0.9, 0.67); for (const s of [-1, 1]) { k.S(0xffffff, 0.055, s * 0.17, 1.01, 0.57); k.S(0x1d1d1d, 0.032, s * 0.17, 1.01, 0.62); } for (let j = 0; j < 5; j++) k.S(j % 2 ? 0x3a2a20 : 0x8a7a68, 0.2 - j * 0.014, 0, 0.44 + j * 0.06, -0.52 - j * 0.18); feet(k, 0x3a2a20, 0.2, 0.24); };
  // 아기 호랑이
  ANIMAL[6] = k => { k.S(0xe89030, 0.36, 0, 0.5, -0.1, 1, 0.95, 1.25); k.S(0xfff0d8, 0.22, 0, 0.44, 0.24); k.S(0xe89030, 0.36, 0, 0.98, 0.24); for (const s of [-1, 1]) { k.S(0xe89030, 0.13, s * 0.26, 1.3, 0.2); k.S(0xfff0d8, 0.07, s * 0.26, 1.29, 0.3); k.S(0xfff0d8, 0.13, s * 0.1, 0.86, 0.53); for (let j = 0; j < 2; j++) k.B(0x3a2018, 0.16, 0.04, 0.05, s * 0.3, 1.0 - j * 0.11, 0.46, s * 0.6); for (let j = 0; j < 3; j++) k.B(0x3a2018, 0.05, 0.24, 0.09, s * 0.34, 0.62, 0.06 - j * 0.2); } for (let j = -1; j <= 1; j++) k.B(0x3a2018, 0.045, 0.16, 0.05, j * 0.1, 1.24, 0.5); k.S(0xd8606a, 0.05, 0, 0.93, 0.66); eyes(k, 1.04, 0.57, 0.14, 0.05); for (let j = 0; j < 6; j++) k.S(j % 2 ? 0x3a2018 : 0xe89030, 0.1, 0, 0.5 + j * 0.1, -0.54 - Math.sin(j * 0.5) * 0.28); feet(k, 0xe89030, 0.2, 0.26, 0.12); };
  // 아기 코끼리
  ANIMAL[7] = k => { k.S(0x9aa4b0, 0.46, 0, 0.62, -0.15, 1, 0.95, 1.2); k.S(0x9aa4b0, 0.38, 0, 0.98, 0.34); for (const s of [-1, 1]) { k.S(0x9aa4b0, 0.34, s * 0.44, 1.02, 0.22, 0.85, 1.05, 0.22); k.S(0xf0b8c0, 0.23, s * 0.45, 1.02, 0.28, 0.85, 1.05, 0.15); k.S(0xf0a8b0, 0.06, s * 0.22, 0.86, 0.66); k.K(0xfff6e0, 0.045, 0.2, s * 0.13, 0.7, 0.68, 6, 2.4); } for (let j = 0; j < 5; j++) k.S(0x9aa4b0, 0.14 - j * 0.015, 0, 0.88 - j * 0.14, 0.7 + j * 0.07 + (j > 3 ? 0.08 : 0)); eyes(k, 1.08, 0.68, 0.16, 0.05); feet(k, 0x8a94a0, 0.25, 0.3, 0.15); k.C(0x8a94a0, 0.025, 0.04, 0.45, 0, 0.55, -0.74, 6, 0.5); for (let j = 0; j < 14; j++) { const d = k.S(0x9fdcff, 0.07, 0, 0.6, 0); d.scale.setScalar(0.001); d.userData.spray = j; } };
  // ---------- 특산물 ----------
  const dish = k => { k.C(0x8a6a48, 0.55, 0.45, 0.08, 0, 0.04, 0, 24); };
  const ITEM = [
    k => { dish(k); for (const [x, z, s, c] of [[-0.18, 0, 1, 0x8ad8f0], [0.2, 0.08, 0.85, 0xc0a0ff], [0, -0.18, 0.7, 0x9affd0]]) { k.C(0xf4ead4, 0.025, 0.025, 0.4 * s, x, 0.25 * s, z, 6); k.D(c, 0.16 * s, x, 0.52 * s, z, 1, 1.15, 1, 0x305060); } },
    k => { dish(k); for (let j = 0; j < 3; j++) { const x = (j - 1) * 0.22; for (let q = 0; q < 14; q++) k.S(q % 4 ? 0x5a1a4a : 0x8a2a5a, 0.065, x + Math.cos(q * 2.4) * 0.07, 0.14 + (q % 7) * 0.04, Math.sin(q * 2.4) * 0.07 + (j % 2) * 0.1); k.C(0x5a8a3a, 0.015, 0.015, 0.15, x, 0.46, (j % 2) * 0.1, 5); } k.S(0x4f9a44, 0.2, 0.3, 0.14, -0.2, 1.4, 0.15, 0.9); },
    k => { dish(k); k.C(0xd8c8a0, 0.22, 0.16, 0.42, -0.12, 0.3, 0, 12); k.S(0x5a7a3a, 0.2, -0.12, 0.52, 0, 1, 0.35, 1); k.C(0xf4f0e4, 0.14, 0.11, 0.2, 0.27, 0.18, 0.1, 12); k.C(0x9ac06a, 0.12, 0.12, 0.03, 0.27, 0.27, 0.1, 12); for (let j = 0; j < 5; j++) k.S(0x4f9a44, 0.07, 0.15 + rnd(j) * 0.3, 0.1, -0.25 + rnd(j + 1) * 0.15, 1.6, 0.25, 0.7); },
    k => { dish(k); k.S(0xe8dcc0, 0.3, 0, 0.32, 0, 1, 0.95, 1); k.C(0xd8c8a8, 0.1, 0.2, 0.16, 0, 0.62, 0, 10); k.O(0xc4432f, 0.13, 0.03, 0, 0.56, 0, PI / 2); for (let j = 0; j < 9; j++) k.D(j % 3 ? 0xffffff : 0xf4b8c4, 0.055, 0.25 + rnd(j) * 0.25, 0.11, 0.05 + rnd(j + 1) * 0.3); },
    k => { dish(k); for (let j = 0; j < 5; j++) { const a = j * 1.256, x = Math.cos(a) * 0.2, z = Math.sin(a) * 0.18, c = [0xb98cff, 0x7ad8ff, 0xff9ad8, 0x9affe0, 0xffe080][j]; k.D(c, 0.13, x, 0.19, z, 1, 1.3, 1, 0x302040); } k.C(0xf4ead4, 0.02, 0.02, 0.5, 0, 0.42, 0, 5, 0, 0.4); k.D(0xd0a0ff, 0.15, -0.1, 0.68, 0, 1, 1.2, 1, 0x503080); },
    k => { dish(k); k.S(0xd8603a, 0.26, 0, 0.3, 0, 1.4, 0.6, 1); for (const s of [-1, 1]) { k.S(0xd8603a, 0.13, s * 0.4, 0.34, 0.22, 1, 0.7, 1.2); k.K(0xb8401c, 0.05, 0.16, s * 0.43, 0.36, 0.4, 5, PI / 2); for (let j = 0; j < 3; j++) k.C(0xb8401c, 0.025, 0.025, 0.26, s * 0.38, 0.17, -0.14 + j * 0.12, 5, 0, s * 0.9); k.C(0xd8603a, 0.02, 0.02, 0.16, s * 0.08, 0.5, 0.18, 5); k.S(0x1d1d1d, 0.04, s * 0.08, 0.59, 0.18); } },
    k => { dish(k); for (const [x, y, z] of [[-0.2, 0.18, 0.05], [0.22, 0.18, 0.08], [0.02, 0.38, -0.05]]) { k.C(0xd8943c, 0.24, 0.24, 0.18, x, y, z, 18); k.C(0xe8ac50, 0.19, 0.19, 0.03, x, y + 0.1, z, 18); k.O(0xa8642c, 0.1, 0.018, x, y + 0.118, z, PI / 2); } },
    k => { dish(k); for (let j = 0; j < 9; j++) { const x = (j % 3 - 1) * 0.16, z = (j % 2) * 0.14 - 0.07; k.O(j % 2 ? 0x1f5a3a : 0x2f7a48, 0.14, 0.04, x, 0.15 + (j % 3) * 0.09, z, 0.5 + j * 0.3, j, 4.2); } k.B(0xd9c49a, 0.5, 0.08, 0.1, 0, 0.2, 0.22); },
  ];
  // 맹그로브섬 특산물: 꽃게(동물과 겹침) 대신 맹그로브 꿀
  ITEM[5] = k => { dish(k); k.C(0xe8a828, 0.27, 0.24, 0.45, -0.05, 0.3, 0, 14); k.C(0xd9c49a, 0.3, 0.3, 0.1, -0.05, 0.57, 0, 14); k.O(0x8a5a34, 0.28, 0.025, -0.05, 0.5, 0, PI / 2); k.C(0x8a5a34, 0.025, 0.025, 0.6, 0.36, 0.3, 0.1, 6, 0, -0.6); k.S(0xc8862c, 0.1, 0.2, 0.12, 0.1, 1, 1.2, 1); k.S(0x4f9a44, 0.18, -0.35, 0.12, 0.15, 1.4, 0.15, 0.8); };

  // ---------- 밖에서 쓰는 모양 ----------
  const made = f => { const g = new T.Group(); f(kit(g)); return g; };
  const animal = i => made(ANIMAL[i]);
  const item = i => { const g = made(ITEM[i]); g.scale.setScalar(0.85); return g; };
  const mouth = i => made(MOUTH[i]);
  const house = i => {
    const g = made(k => { k.B(0x8b8279, 3.7, 2, 3, 0, -0.95, 0); HOUSE[i](k); });
    g.userData.door = [0, i === 5 ? 3.6 : 2.15, [1.55, 2.25, 1.44, 1.55, 2.15, 1.05, 1.4, 2.65][i]]; // 문 바로 위
    return g;
  };
  // 집 안: 누르는 곳과 막힌 곳은 rooms.js 의 PLAN
  const room = i => { const g = made(INSIDE[i]); g.userData.parts = {}; return g; };

  // ---------- 비밀 공간: 정해진 길, 보물, 누르는 곳 ----------
  const WAY = [
    [[0, 0, 4.4], [1.4, 0, 2], [1.6, 0, 0]],
    [[0, 0, 4.4], [1, 0, 2], [0, 0, 0.8]],
    [[0, 0, 4.4], [-0.4, 0, 2.6], [1.4, 0, 1.4]],
    [[0, 0, 4.4], [1.2, 0, 2], [1.4, 0, 0.4]],
    [[0, 0, 4.4], [1, 0, 2.2], [1.1, 0, 0.3]],
    [[1.5, 0, 4.4], [1.6, 0, 2], [1.7, 0, 0.2]],
    [[0, 0, 4.4], [0.8, 0, 2], [0.6, 0, 0.4]],
    [[0, 0, 4.4], [0.6, 0, 2], [0.6, 0, 0.6]],
  ];
  const track = i => WAY[i];
  const LOOTS = [[1.6, 1.4, -1.4], [0, 1.4, -0.8], [2.3, 1.4, 0.2], [1.7, 1.4, -0.9], [1.2, 1.4, -1.2], [1.8, 1.1, -1.15], [0.4, 1.4, -1], [0.6, 1.4, -0.8]];
  const TOUCH = [
    { at: [-1.2, 0.5, 0.6], s: 1, say: '얼음 밑으로 물고기가 지나가요' }, { at: [2.6, 1.2, 0.4], s: 1, say: '버섯이 초록빛으로 깜빡여요' },
    { at: [0, 2.6, -2], s: 2, say: '청동 종이 은은하게 울려요' }, { at: [-1.1, 1.4, 1.1], s: 1, say: '수레 가득 분홍 소금이에요' },
    { at: [-2.4, 0.8, 1.8], s: 1, say: '수정을 밟으니 맑은 소리가 나요' }, { at: [-1, 0.9, 0.8], s: 1, say: '쪽배가 삐걱 흔들려요' },
    { at: [-2.4, 1.2, -0.6], s: 1, say: '소원 종이가 팔랑거려요' }, { at: [-2.2, 1, -1.4], s: 2, say: '아기 거북이 눈을 껌뻑여요' },
  ];
  const VIEWS = [...Array(8)].map(() => ({ y: [0, 4.6], x: [-5.4, 5.4], z: [-4.6, 4.8] }));
  const space = i => {
    const g = new T.Group(), held = made(LOOT[i]), k = kit(g);
    held.userData.keep = true;
    SPACE[i](k, held);
    // 물 위를 걷는 곳에는 널빤지를 깐다
    if (i === 5) for (let n = 1; n < WAY[i].length; n++) {
      const [a, , b] = WAY[i][n - 1], [c, , d] = WAY[i][n], len = Math.hypot(c - a, d - b);
      for (let q = 0; q <= len / 0.45; q++) { const t = Math.min(1, q * 0.45 / len); k.B(q % 2 ? 0x9a7048 : 0x8a6240, 1.1, 0.1, 0.4, a + (c - a) * t, -0.05, b + (d - b) * t, Math.atan2(c - a, d - b)); }
    }
    g.userData.loot = held;
    // 나가는 발판
    const [x, y, z] = WAY[i][0];
    k.C(0xf0a030, 0.62, 0.62, 0.08, x, y + 0.05, z, 20); k.O(0xfff0c0, 0.62, 0.06, x, y + 0.1, z, PI / 2);
    return g;
  };
  // 지형지물 곁의 나무는 치운다
  const arrange = (s, G, trunks, balls) => {
    const f = decorate(s, G, trunks, balls), p = spot(s);
    for (const list of [trunks, balls]) for (let j = list.length - 1; j >= 0; j--) if (Math.hypot(list[j][0] - p.x, list[j][2] - p.z) < 5) list.splice(j, 1);
    stage(s, G);
    return f;
  };
  return { LIST, TOUCH, LOOTS, VIEWS, track, spot, decorate: arrange, animal, item, mouth, house, room, space };
})();
if (typeof module !== 'undefined') module.exports = Farlands;
