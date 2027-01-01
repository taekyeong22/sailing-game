// 바다에서 마주치는 배 8척(한 번에 한 척)과 꾸미기 모양
const Ships = (() => {
  const STAY = 180, FAR = 170, GONE = 90;
  const later = rnd => 20 + rnd() * 40; // 다음 배까지 20~60초

  // ---------- 나타나고 떠나기 ----------
  // sea: 바다에 있는가, busy: 인사나 거래 중인가, dist: 배까지 거리. 'spawn' | 'leave' | null 을 돌려준다.
  const plan = (rnd = Math.random) => {
    const s = { ship: null, last: -1, wait: later(rnd) };
    const drop = () => { s.ship = null; s.wait = later(rnd); return 'leave'; };
    s.tick = (dt, { sea, busy, dist }) => {
      if (!sea) return s.ship ? drop() : null;
      if (!s.ship) {
        if ((s.wait -= dt) > 0) return null;
        const kinds = [0, 1, 2, 3, 4, 5, 6, 7].filter(k => k !== s.last);
        s.last = kinds[Math.floor(rnd() * kinds.length)];
        s.ship = { kind: s.last, age: 0, leaving: false };
        return 'spawn';
      }
      if (busy) return null;
      s.ship.age += dt;
      if (s.ship.age > STAY) s.ship.leaving = true; // 눈앞에서 사라지지 않고 멀어진 뒤에 없앤다
      return dist > FAR || (s.ship.leaving && (dist > GONE || s.ship.age > STAY + 60)) ? drop() : null;
    };
    s.retry = () => { s.ship = null; s.wait = 5; };
    s.reset = () => { s.ship = null; s.last = -1; s.wait = later(rnd); };
    return s;
  };

  // ---------- 배 모형 ----------
  const mat = (c, o) => World.lambert(c, { side: THREE.DoubleSide, ...o });
  const add = (p, g, c, x, y, z, f) => World.add(p, g, typeof c === 'number' ? mat(c) : c, x, y, z, f);
  const box = (p, w, h, d, c, x, y, z, f) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z, f);
  const cyl = (p, a, b, h, c, x, y, z, f, n = 10) => add(p, new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, f);
  const ball = (p, r, c, x, y, z) => add(p, new THREE.SphereGeometry(r, 10, 8), c, x, y, z);
  const cone = (p, r, h, c, x, y, z, f, n = 12) => add(p, new THREE.ConeGeometry(r, h, n), c, x, y, z, f);

  const hull = (g, body, trim, W = 1) => {
    const ST = [[-4.2, 1.2, 0.1, 1.5], [-3, 1.6, -0.5, 1.15], [-1, 1.9, -0.8, 0.95], [1, 1.85, -0.8, 0.95], [2.8, 1.35, -0.6, 1.2], [4.4, 0.35, 0.4, 1.9]];
    const strip = (rows, c) => {
      const p = [], n = rows[0].length;
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) p.push(...rows[i][j], ...rows[i + 1][j], ...rows[i][j + 1], ...rows[i][j + 1], ...rows[i + 1][j], ...rows[i + 1][j + 1]);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.computeVertexNormals();
      add(g, geo, c, 0, 0, 0);
    };
    for (const k of [1, -1]) {
      strip(ST.map(([z, w, b, t]) => [[0, b, z], [w * 0.65 * k * W, b, z], [w * k * W, t, z]]), body);
      strip(ST.map(([z, w, , t]) => [[(w + 0.08) * k * W, t - 0.04, z], [(w + 0.08) * k * W, t + 0.16, z], [(w - 0.18) * k * W, t + 0.16, z]]), trim);
    }
    strip(ST.map(([z, w, , t]) => [[-w * W * 0.96, t - 0.4, z], [w * W * 0.96, t - 0.4, z]]), 0xb57c48);
    box(g, 2.5 * W, 1.4, 0.18, body, 0, 0.85, -4.2);
  };
  const person = (g, shirt, x, y, z, ry = 0) => {
    const m = new THREE.Group(); m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
    cyl(m, 0.3, 0.46, 1.1, shirt, 0, 0.55, 0); ball(m, 0.32, 0xe0a878, 0, 1.36, 0);
    for (const k of [1, -1]) ball(m, 0.045, 0x2b2018, k * 0.11, 1.4, 0.29);
    cyl(m, 0.09, 0.09, 0.8, shirt, 0.44, 1.2, 0, o => { o.rotation.z = -0.7; }, 6);
    cyl(m, 0.09, 0.09, 0.75, shirt, -0.38, 0.72, 0, o => { o.rotation.z = -0.3; }, 6);
    return m;
  };
  const mast = (g, h, z) => cyl(g, 0.09, 0.16, h, 0x5e3820, 0, h / 2, z);
  const sail = (g, w, h, colors, y, z) => {
    const n = colors.length;
    colors.forEach((c, i) => {
      const geo = new THREE.PlaneGeometry(w / n, h, 1, 6), p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) { const u = (i + p.getX(k) / (w / n) + 0.5) / n; p.setZ(k, Math.sin(u * Math.PI) * 0.9 * (0.6 + 0.4 * Math.cos(p.getY(k) / h * 2))); }
      geo.computeVertexNormals();
      add(g, geo, c, -w / 2 + (i + 0.5) * w / n, y, z);
    });
    for (const k of [1, -1]) cyl(g, 0.06, 0.06, w + 0.3, 0x5e3820, 0, y + k * h / 2, z, o => { o.rotation.z = Math.PI / 2; }, 6);
  };
  const lantern = (g, x, y, z, c = 0xe8603c) => { cyl(g, 0.02, 0.02, 0.35, 0x39414a, x, y + 0.4, z, null, 4); add(g, new THREE.SphereGeometry(0.24, 10, 8), mat(c, { emissive: c, emissiveIntensity: 0.55 }), x, y, z, o => { o.scale.y = 1.25; }); };
  const bud = (p, r, c, x, y, z) => add(p, new THREE.SphereGeometry(r, 5, 4), c, x, y, z); // 꽃은 많아서 면을 줄인다
  const blossom = (g, x, y, z, r, c) => { for (let i = 0; i < 5; i++) bud(g, r, c, x + Math.cos(i * 1.257) * r * 1.2, y, z + Math.sin(i * 1.257) * r * 1.2); bud(g, r * 0.8, 0xffd84a, x, y + r * 0.6, z); };

  const KINDS = [
    { name: '상인선', say: ['안녕하세요! 비단 구경하고 가세요.', '먼 나라에서 왔어요. 보물은 후하게 쳐 드리지요.'], build: make => { hull(make, 0x8a4a2a, 0xd9a85a, 1.1); mast(make, 8.6, 0.6); sail(make, 4.6, 5, [0xc8382e, 0xd9a02e, 0xc8382e, 0xd9a02e, 0xc8382e], 5, 0.8);
      for (const [x, z, c] of [[-0.8, 2, 0x2f7f8a], [0.7, 2.3, 0xb8407a], [0.1, 1.2, 0x5a8a3a]]) box(make, 0.9, 0.7, 0.9, c, x, 0.95, z, o => { o.rotation.y = x; });
      for (const [x, z] of [[1.9, -2], [-1.9, -2], [1.7, 2], [-1.7, 2]]) lantern(make, x, 1.6, z); person(make, 0x7a3a8a, 0, 0.6, -2.4); } },
    { name: '해적선', say: ['어이! 우린 착한 해적이야. 구경할래?', '보물 냄새가 나는걸? 하하, 농담이야.'], build: make => { hull(make, 0x2e2622, 0x8a2f28, 1.15); mast(make, 9, 0.6); sail(make, 4.8, 5.2, [0x2f3136, 0x26282c, 0x2f3136], 5.2, 0.8);
      ball(make, 0.7, 0xf2eee0, 0, 5.8, 1.85); for (const k of [1, -1]) { ball(make, 0.17, 0x1c1c20, k * 0.24, 5.9, 2.5); box(make, 2, 0.2, 0.08, 0xf2eee0, 0, 4.6, 1.85, o => { o.rotation.z = k * 0.45; }); }
      box(make, 1.3, 0.8, 0.05, 0x1c1c20, 0.7, 9.2, 0.6); ball(make, 0.18, 0xf2eee0, 0.7, 9.2, 0.66);
      for (const z of [-1.5, 0.8]) for (const k of [1, -1]) cyl(make, 0.2, 0.24, 0.9, 0x39414a, k * 2.1, 0.55, z, o => { o.rotation.z = Math.PI / 2; });
      box(make, 1, 0.6, 0.7, 0x8a5a2a, 0.3, 0.9, 2.3); box(make, 1.05, 0.14, 0.75, 0xf0c040, 0.3, 1.2, 2.3);
      const m = person(make, 0x8a2f28, 0, 0.6, -2.4); cyl(m, 0.42, 0.5, 0.18, 0x1c1c20, 0, 1.62, 0); cyl(m, 0.24, 0.3, 0.3, 0x1c1c20, 0, 1.8, 0); box(m, 0.16, 0.12, 0.05, 0x1c1c20, 0.11, 1.41, 0.32); } },
    { name: '어선', say: ['많이 잡았나? 물고기는 내가 잘 쳐주지.', '오늘 물때가 좋구먼.'], build: make => { hull(make, 0x2f6f9a, 0xf2eee0); box(make, 2, 1.7, 1.8, 0xf2eee0, 0, 1.5, -1.6); box(make, 2.3, 0.2, 2.1, 0xd8412f, 0, 2.45, -1.6); box(make, 1.4, 0.6, 0.08, 0x7fc4e0, 0, 1.75, -0.68);
      mast(make, 5.4, 1.4); box(make, 0.05, 0.05, 4.2, 0x5e3820, 0, 4.6, 0, o => { o.rotation.x = 0.2; });
      for (let i = 0; i < 7; i++) box(make, 0.04, 2.2, 0.04, 0x5a7a6a, -1.2 + i * 0.4, 2.6, 2.6); for (let i = 0; i < 4; i++) box(make, 2.5, 0.04, 0.04, 0x5a7a6a, 0, 1.8 + i * 0.55, 2.6);
      for (const z of [-2.6, -0.4, 1.8]) { ball(make, 0.34, 0xf07a2a, 2, 0.6, z); ball(make, 0.34, 0xf07a2a, -2, 0.6, z); }
      const m = person(make, 0xe8c030, 0.4, 0.6, 0.6); cyl(m, 0.36, 0.5, 0.26, 0xe8c030, 0, 1.66, 0); } },
    { name: '꽃배', say: ['꽃향기 따라오셨나요?', '바다 위에도 봄은 온답니다.'], build: make => { hull(make, 0xd98aa0, 0xfdf0e0); mast(make, 7.4, 0.6); sail(make, 3.8, 4, [0xfbe3ea, 0xf7c8d8, 0xfbe3ea], 4.6, 0.8);
      const C = [0xf06a8a, 0xffffff, 0xc58ae0, 0xffb040, 0xf04a4a];
      for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.3 + (i % 5) * 0.28; const x = Math.cos(a) * r * 1.1, z = 1.9 + Math.sin(a) * r * 1.3; cyl(make, 0.03, 0.03, 0.5, 0x4a8a3a, x, 0.85, z, null, 4); blossom(make, x, 1.15 + (i % 3) * 0.1, z, 0.11, C[i % 5]); }
      for (let i = 0; i < 12; i++) blossom(make, (i % 2 ? 1 : -1) * 1.85, 1.2, -3 + Math.floor(i / 2) * 1.05, 0.13, C[i % 5]);
      const m = person(make, 0x6fae6a, 0, 0.6, -2.4); for (let i = 0; i < 8; i++) ball(m, 0.09, C[i % 5], Math.cos(i * 0.785) * 0.3, 1.64, Math.sin(i * 0.785) * 0.3); } },
    { name: '서커스배', say: ['짜잔! 바다 위 서커스에 오신 걸 환영해요!', '웃으면 덤을 드려요. 마음만요!'], build: make => { hull(make, 0x4a3a9a, 0xffd030); mast(make, 8.4, 0.6); sail(make, 4.6, 4.8, [0xe83a3a, 0xffd030, 0x2aa0e0, 0x4ac060, 0xc050c0], 4.9, 0.8);
      for (let i = 0; i < 9; i++) cone(make, 0.2, 0.45, [0xe83a3a, 0xffd030, 0x2aa0e0, 0x4ac060][i % 4], -2.4 + i * 0.6, 7.7 - Math.sin(i / 8 * Math.PI) * 0.5, 0.7, o => { o.rotation.x = Math.PI; }, 4);
      cone(make, 1.2, 1.4, 0xe83a3a, 0, 2.7, -2.9, null, 8); cyl(make, 0.95, 0.95, 1.4, 0xf7f1e3, 0, 1.3, -2.9, null, 8);
      for (const [x, c] of [[-1.3, 0xe83a3a], [0, 0x2aa0e0], [1.3, 0xffd030]]) { ball(make, 0.42, c, x, 3.4 + Math.abs(x) * -0.3, 2.7); cyl(make, 0.015, 0.015, 2.2, 0xf7f1e3, x, 2, 2.7, null, 3); }
      const m = person(make, 0x2aa0e0, 0.2, 0.6, 1.2); ball(m, 0.09, 0xe83a3a, 0, 1.34, 0.33); cone(m, 0.28, 0.7, 0xffd030, 0, 1.95, 0); ball(m, 0.1, 0xe83a3a, 0, 2.34, 0); } },
    { name: '과일배', say: ['달콤한 과일 사세요!', '먼 남쪽 섬에서 방금 따 왔어요.'], build: make => { hull(make, 0x6a9a3a, 0xffe08a, 1.1); mast(make, 7.6, 0.6); sail(make, 4.2, 4.4, [0xff9a3a, 0xfff2cf, 0xff9a3a, 0xfff2cf, 0xff9a3a], 4.8, 0.8);
      const F = [0xff8c1a, 0xe8334a, 0xffd030, 0x7ac043, 0x8a4ab0];
      [[-0.9, 2], [0.8, 2.4], [0, 1], [-0.6, -0.6]].forEach(([x, z], k) => { cyl(make, 0.6, 0.45, 0.6, 0xb8874e, x, 0.9, z); for (let i = 0; i < 9; i++) ball(make, 0.22, F[k], x + Math.cos(i * 2.4) * 0.34 * (i % 3) / 2, 1.3 + (i % 3) * 0.1, z + Math.sin(i * 2.4) * 0.34 * (i % 3) / 2); });
      ball(make, 0.65, 0x3a8a3a, 1.1, 1.1, 0); for (let i = 0; i < 5; i++) ball(make, 0.3, 0xff8c1a, -1.7 + i * 0.85, 8, 0.65);
      const m = person(make, 0xe8603c, 0, 0.6, -2.4); cyl(m, 0.3, 0.62, 0.3, 0xd9b05a, 0, 1.68, 0); ball(m, 0.13, 0xe8334a, 0, 1.92, 0); } },
    { name: '찻배', say: ['따뜻한 차 한 잔 하고 가시게.', '바람도 쉬어 가는 배라네.'], build: make => { hull(make, 0x5e4a36, 0x8fae6a); mast(make, 6.6, 1.6); sail(make, 3.4, 3.6, [0xe9e2c8, 0xd8d0b0, 0xe9e2c8], 4.2, 1.8);
      for (const [x, z] of [[-1.1, -2.6], [1.1, -2.6], [-1.1, -0.4], [1.1, -0.4]]) cyl(make, 0.07, 0.07, 2, 0x7a4a2a, x, 1.6, z, null, 6); box(make, 2.9, 0.18, 2.9, 0x55752c, 0, 2.65, -1.5); cone(make, 2.1, 0.8, 0x6e8a3a, 0, 3.1, -1.5, o => { o.rotation.y = Math.PI / 4; }, 4);
      cyl(make, 0.55, 0.55, 0.25, 0x7a4a2a, 0, 0.85, -1.5); ball(make, 0.3, 0x5a8a8a, 0, 1.25, -1.5); cyl(make, 0.05, 0.09, 0.4, 0x5a8a8a, 0.35, 1.32, -1.5, o => { o.rotation.z = -0.9; }, 6); for (const k of [-0.4, 0.4]) cyl(make, 0.11, 0.08, 0.14, 0xf2eee0, k, 1.05, -1.1);
      for (const [x, z] of [[1.45, -0.2], [-1.45, -0.2]]) lantern(make, x, 1.9, z, 0xf0b040); person(make, 0x8a9a6a, 0, 0.6, -2.5); } },
    { name: '악단배', say: ['뚱땅뚱땅! 한 곡 듣고 가요.', '노래는 공짜, 물건은 조금만 받아요.'], build: make => { hull(make, 0xa8324a, 0xf7f1e3, 1.1); mast(make, 8, 0.6); sail(make, 4.4, 4.6, [0x2a5aa0, 0xf7f1e3, 0x2a5aa0], 4.8, 0.8);
      for (let i = 0; i < 11; i++) cone(make, 0.17, 0.4, [0xe83a3a, 0xffd030, 0x2aa0e0, 0x4ac060][i % 4], -2 + i * 0.4, 7.6 - Math.sin(i / 10 * Math.PI) * 0.6, 0.75, o => { o.rotation.x = Math.PI; }, 3);
      cyl(make, 0.75, 0.75, 0.7, 0xd8412f, 0.7, 1.1, 2.2); cyl(make, 0.78, 0.78, 0.08, 0xf7f1e3, 0.7, 1.5, 2.2);
      ball(make, 0.55, 0xb8742a, -0.9, 1.1, 1.4); ball(make, 0.42, 0xb8742a, -0.9, 1.75, 1.4); box(make, 0.14, 1.3, 0.1, 0x6b4526, -0.9, 2.5, 1.4); ball(make, 0.16, 0x2a1a10, -0.9, 1.15, 1.92);
      for (const [x, z, c] of [[0, -2.4, 0x2a5aa0], [1, -0.8, 0xe8a030]]) { const m = person(make, c, x, 0.6, z); cyl(m, 0.24, 0.28, 0.3, c, 0, 1.72, 0); ball(m, 0.08, 0xffd030, 0, 1.95, 0); }
      cone(make, 0.34, 0.8, 0xf0c040, 1.5, 1.9, -0.6, o => { o.rotation.x = -Math.PI / 2; }); } },
  ];
  // 조각이 많아 한 덩어리로 구워 그리는 횟수를 줄인다
  const bake = from => {
    from.updateMatrixWorld(true);
    const pos = [], nor = [], col = [], out = new THREE.Group(), inv = from.matrixWorld.clone().invert();
    from.traverse(m => {
      if (!m.isMesh) return;
      if (m.material.emissiveIntensity > 0.3 && m.material.emissive.getHex()) { const c = m.clone(); m.matrixWorld.decompose(c.position, c.quaternion, c.scale); out.add(c); return; }
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(inv.clone().multiply(m.matrixWorld)); g.computeVertexNormals();
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
      const c = m.material.color; for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
      g.dispose();
    });
    const geo = new THREE.BufferGeometry();
    for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); mesh.castShadow = true; out.add(mesh);
    return out;
  };
  const make = k => { const g = new THREE.Group(); KINDS[k].build(g); return bake(g); };


  // ---------- 꾸미기 ----------
  const clear = list => list.forEach(o => { o.removeFromParent(); o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); });
  const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.deco = true; p.add(g); return g; };
  const ring = (p, r, t, c, x, y, z, rx = Math.PI / 2) => add(p, new THREE.TorusGeometry(r, t, 8, 18), c, x, y, z, o => { o.rotation.x = rx; });
  const HATS = {
    pirateHat: h => { cyl(h, 0.46, 0.52, 0.16, 0x1c1c20, 0, -0.08, 0); cyl(h, 0.24, 0.32, 0.36, 0x1c1c20, 0, 0.14, 0); ball(h, 0.08, 0xf2eee0, 0, 0.1, 0.3); },
    rainHat: h => { cyl(h, 0.34, 0.54, 0.2, 0xe8c030, 0, -0.08, 0); ball(h, 0.3, 0xe8c030, 0, 0.02, 0); },
    wreath: h => { ring(h, 0.3, 0.05, 0x4a8a3a, 0, -0.1, 0); for (let i = 0; i < 9; i++) ball(h, 0.09, [0xf06a8a, 0xffffff, 0xc58ae0, 0xffb040][i % 4], Math.cos(i * 0.698) * 0.3, -0.06, Math.sin(i * 0.698) * 0.3); },
    fruitHat: h => { cyl(h, 0.3, 0.62, 0.24, 0xd9b05a, 0, -0.06, 0); for (const [x, c] of [[-0.17, 0xe8334a], [0.02, 0xff8c1a], [0.19, 0x8a4ab0]]) ball(h, 0.14, c, x, 0.14, 0); ball(h, 0.07, 0x3a8a3a, 0, 0.3, 0); },
    teaHat: h => { cone(h, 0.66, 0.38, 0x6e8a3a, 0, 0.02, 0); ball(h, 0.08, 0xa8d060, 0, 0.24, 0); },
    bandana: h => { add(h, new THREE.SphereGeometry(0.33, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xd02f2a, 0, -0.27, 0); ball(h, 0.09, 0xd02f2a, 0, -0.2, -0.33); for (const k of [1, -1]) cone(h, 0.07, 0.32, 0xd02f2a, k * 0.09, -0.34, -0.4, o => { o.rotation.z = k * 0.5; o.rotation.x = 0.5; }, 4); for (let i = 0; i < 5; i++) ball(h, 0.03, 0xf7f1e3, Math.cos(i * 1.26) * 0.23, -0.05, Math.sin(i * 1.26) * 0.23); },
    featherHat: h => { cyl(h, 0.46, 0.46, 0.07, 0x2a5aa0, 0, -0.08, 0); cyl(h, 0.24, 0.3, 0.34, 0x2a5aa0, 0, 0.12, 0); cone(h, 0.1, 0.7, 0xe83a3a, 0.2, 0.46, -0.08, o => { o.rotation.z = -0.5; }); },
    topHat: h => { cyl(h, 0.44, 0.44, 0.07, 0x1c1c28, 0, -0.08, 0); cyl(h, 0.27, 0.27, 0.55, 0x1c1c28, 0, 0.22, 0); cyl(h, 0.28, 0.28, 0.12, 0xc8382e, 0, 0.02, 0); },
  };
  // 몸에 걸치는 것. 원점은 삿갓 자리(몸 가운데는 약 1.1 아래)
  // 몸에 붙는 납작한 띠: 점들을 지나며, 넓은 면이 몸통(위에서는 어깨)을 향한다
  const strap = (b, c, pts) => {
    const path = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), pos = [], idx = [], N = 40;
    for (let i = 0; i <= N; i++) {
      const p = path.getPointAt(i / N), top = p.y > -0.62, out = top ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(p.x, 0, p.z).normalize();
      const side = path.getTangentAt(i / N).cross(out).normalize().multiplyScalar(0.042);
      pos.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    add(b, g, c, 0, 0, 0);
  };
  // 등짐의 두 어깨끈: 어깨를 넘어 앞가슴으로 내려와, 겨드랑이 밑을 지나 짐에 닿는다
  const straps = (b, c) => { for (const k of [1, -1]) strap(b, c, [[0.2, -0.75, -0.36], [0.2, -0.595, -0.27], [0.2, -0.585, 0], [0.2, -0.595, 0.26], [0.2, -0.72, 0.31], [0.2, -0.95, 0.34], [0.23, -1.12, 0.35], [0.34, -1.2, 0.24], [0.42, -1.22, 0], [0.34, -1.2, -0.28]].map(([x, y, z]) => [x * k, y, z])); };
  const BODY = {
    cape: b => { add(b, new THREE.CylinderGeometry(0.37, 0.66, 0.96, 16, 1, true, Math.PI * 0.55, Math.PI * 0.9), 0x8a2f6a, 0, -1.1, -0.04); ring(b, 0.34, 0.05, 0xf0c030, 0, -0.64, 0); ball(b, 0.08, 0xf0c030, 0, -0.66, 0.36); },
    creel: b => { cyl(b, 0.34, 0.25, 0.7, 0xb8874e, 0, -1.0, -0.55); ring(b, 0.34, 0.045, 0x7a4a2a, 0, -0.65, -0.55); for (const [x, r] of [[-0.14, 0.4], [0.02, -0.1], [0.17, -0.45]]) { add(b, new THREE.SphereGeometry(0.1, 8, 6), 0x7fb0d0, x, -0.56, -0.55, o => { o.scale.y = 2.3; o.rotation.z = r; }); cone(b, 0.11, 0.18, 0x5a8aa8, x - Math.sin(r) * 0.28, -0.3, -0.55, o => { o.rotation.z = r + Math.PI; }, 4); } straps(b, 0x5e3820); },
    melonBag: b => { add(b, new THREE.SphereGeometry(0.4, 14, 10), 0x2f8a3a, 0, -1.0, -0.55); for (let i = 0; i < 7; i++) add(b, new THREE.TorusGeometry(0.4, 0.025, 5, 24), 0x1d5a28, 0, -1.0, -0.55, o => { o.rotation.y = i * Math.PI / 7; }); cyl(b, 0.03, 0.05, 0.14, 0x6b4526, 0, -0.56, -0.55); straps(b, 0xd8412f); },
    // 도롱이: 짚을 촘촘히 엮어 어깨에 두르고, 아래 끝은 풀어 늘어뜨린다. 엉덩이까지 내려온다
    strawCoat: b => {
      const at = (a, r, y) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), OPEN = Math.PI * 0.27, ARC = Math.PI * 2 - OPEN * 2;
      const straw = (p, q, r, c) => { const d = q.clone().sub(p), m = add(b, new THREE.CylinderGeometry(r * 0.45, r, d.length(), 4), c, 0, 0, 0); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); };
      const tone = [0xcfb06a, 0xbd9a52, 0xd9bd7a, 0xa8864a], jit = i => (i * 37 % 11) / 11;
      add(b, new THREE.CylinderGeometry(0.35, 0.53, 0.68, 24, 1, true, OPEN, ARC), 0xb59452, 0, -0.97, 0); // 엮은 바탕
      for (let i = 0; i < 56; i++) { const a = OPEN + (i + 0.5) / 56 * ARC; straw(at(a, 0.36, -0.64), at(a + (jit(i) - 0.5) * 0.05, 0.55 + jit(i + 3) * 0.02, -1.26 - jit(i + 5) * 0.1), 0.016, tone[i % 4]); } // 바탕의 짚 결
      for (let i = 0; i < 64; i++) { const a = OPEN + (i + 0.5) / 64 * ARC; straw(at(a, 0.53, -1.22), at(a + (jit(i + 2) - 0.5) * 0.09, 0.57 + jit(i) * 0.06, -1.52 - jit(i + 7) * 0.2), 0.013, tone[(i + 1) % 4]); } // 풀어 늘어뜨린 끝
      for (const [y, r] of [[-0.8, 0.42], [-1.0, 0.475], [-1.2, 0.53]]) add(b, new THREE.TorusGeometry(r, 0.016, 5, 36, ARC), 0x8a6a34, 0, y, 0, o => { o.rotation.set(Math.PI / 2, 0, OPEN - Math.PI * 1.5); }); // 엮은 새끼줄
      ring(b, 0.35, 0.055, 0x9a7a3e, 0, -0.63, 0); // 목둘레
      for (const k of [1, -1]) straw(new THREE.Vector3(k * 0.03, -0.65, 0.38), new THREE.Vector3(k * 0.11, -0.93, 0.4), 0.018, 0x8a6a34); // 앞에서 매는 끈
    },
    backGuitar: b => { const g = group(b, 0, -0.95, -0.52); g.rotation.z = 0.7; const disc = (r, y) => cyl(g, r, r, 0.16, 0xc8823c, 0, y, 0, o => { o.rotation.x = Math.PI / 2; }, 18); disc(0.36, -0.2); disc(0.27, 0.2); cyl(g, 0.11, 0.11, 0.18, 0x3a2414, 0, -0.04, 0, o => { o.rotation.x = Math.PI / 2; }); box(g, 0.11, 0.9, 0.08, 0x3a2414, 0, 0.8, 0); box(g, 0.2, 0.2, 0.09, 0x3a2414, 0, 1.3, 0); strap(b, 0x2a5aa0, [[-0.2, -0.75, -0.36], [-0.2, -0.595, -0.27], [-0.2, -0.585, 0], [-0.19, -0.595, 0.26], [-0.12, -0.75, 0.33], [0.06, -0.95, 0.37], [0.24, -1.13, 0.35], [0.37, -1.2, 0.2], [0.42, -1.22, -0.06], [0.28, -1.2, -0.38]]); },
    lei: b => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, f = Math.cos(a); ball(b, 0.1, [0xff5a8a, 0xffd030, 0xffffff, 0xff8c1a][i % 4], Math.sin(a) * 0.36, -0.52 - Math.max(0, f) * 0.24, f * 0.42); } },
    redNose: b => { ball(b, 0.11, 0xe81c1c, 0, -0.34, 0.31); },
  };
  // 삿갓(반지름 0.68 원뿔)이 있는 사람 모두에게 입힌다
  const dressMan = (root, worn) => {
    const hats = [], old = [];
    root.traverse(o => { if (o.userData.deco === 'man') old.push(o); if (o.isMesh && o.geometry.type === 'ConeGeometry' && o.geometry.parameters.radius === 0.68) hats.push(o); });
    clear(old);
    const hat = worn.find(id => HATS[id]);
    for (const m of hats) {
      m.visible = !hat;
      const lying = Math.abs(m.rotation.x) > 0.1, mark = g => { g.userData.deco = 'man'; return g; };
      if (hat) { const h = mark(group(m.parent, m.position.x, m.position.y, m.position.z)); h.rotation.copy(m.rotation); HATS[hat](h); }
      for (const id of worn) {
        const make = BODY[id]; if (!make) continue;
        const b = mark(group(m.parent, m.position.x, m.position.y - (lying ? 0.14 : 0), m.position.z - (lying ? 0.14 : 0)));
        if (lying) { if (id !== 'lei' && id !== 'redNose') continue; b.rotation.x = -Math.PI / 2; }
        const loose = new THREE.Group(); make(loose); b.add(bake(loose)); // 한 덩어리로 구워 가볍게
        loose.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      }
      if (worn.includes('scarf')) {
        const n = mark(group(m.parent, m.position.x, m.position.y - (lying ? 0.14 : 0.6), m.position.z + (lying ? 0.38 : 0)));
        if (lying) n.rotation.x = Math.PI / 2;
        ring(n, 0.29, 0.09, 0xc8382e, 0, 0, 0); box(n, 0.16, 0.5, 0.07, 0xc8382e, 0.14, -0.22, 0.36);
      }
    }
  };
  // 내 배: cloth(돛), flag(깃발)는 boat.js 가 알려 준다
  const dressBoat = (root, worn, deco = []) => {
    clear(root.children.filter(o => o.userData.deco === 'boat'));
    const { cloth, flag, skins } = root.userData, has = id => worn.includes(id);
    const dyed = has('blueSail') ? [['#2f6fb8', '#285f9f'], 0x123a66] : has('pinkSail') ? [['#ffb7c9', '#f7a3b9'], 0x8a4a5c] : null;
    const tone = has('rainbowSail') ? ['#e83a3a', '#ff9030', '#ffd030', '#4ac060', '#2aa0e0', '#8a5ad0'] : dyed ? dyed[0] : ['#dd742d', '#d46c27'];
    (skins || []).forEach((m, i) => { const inner = i === 1 || i === 2, rain = has('rainbowSail'); // 황토빛은 황포돛일 때만
      m.emissive.set(rain ? 0x8a744c : dyed ? dyed[1] : 0x7a3410); m.emissiveIntensity = rain ? (inner ? 0.12 : 0.25) : (inner ? 0.55 : 0.42); });
    const col = cloth.geometry.attributes.color, per = cloth.geometry.parameters.widthSegments + 1;
    for (let i = 0; i < col.count; i++) { const c = new THREE.Color(tone[has('rainbowSail') ? Math.min(tone.length - 1, Math.floor((i % per) / per * tone.length)) : Math.floor(i / per) % 2 ? 1 : 0]); col.setXYZ(i, c.r, c.g, c.b); }
    col.needsUpdate = true;
    clear(flag.children.slice());
    flag.material.color.set(has('skullFlag') ? 0x1c1c20 : 0xd8412f);
    if (has('skullFlag')) for (const side of [0.04, -0.04]) { ball(flag, 0.13, 0xf2eee0, 0, 0, side); for (const k of [1, -1]) box(flag, 0.46, 0.05, 0.02, 0xf2eee0, 0, -0.02, side, o => { o.rotation.z = k * 0.5; }); }
    const g = new THREE.Group(), at = (i, x) => (i % 2 ? 1 : -1) * x;
    if (has('lantern')) for (const z of [-2.6, -0.8, 1, 2.6]) for (const k of [1, -1]) lantern(g, k * 1.95, 1.55, z, k > 0 ? 0x3a90d0 : 0xe8603c);
    if (has('buoy')) for (let i = 0; i < 6; i++) add(g, new THREE.TorusGeometry(0.28, 0.11, 8, 14), i % 4 < 2 ? 0xf07a2a : 0xf7f1e3, at(i, 1.98), 0.72, -2.2 + Math.floor(i / 2) * 1.8, o => { o.rotation.y = Math.PI / 2; });
    if (has('flowers')) for (let i = 0; i < 16; i++) blossom(g, at(i, 1.72), 1.3, -3.3 + Math.floor(i / 2) * 0.9, 0.12, [0xf06a8a, 0xffffff, 0xc58ae0, 0xffb040][i % 4]);
    if (has('fruitBasket')) for (let i = 0; i < 4; i++) { const x = at(i, 1.85), z = -2 + Math.floor(i / 2) * 2.4; cyl(g, 0.3, 0.22, 0.3, 0xb8874e, x, 1.35, z); [0xff8c1a, 0xe8334a, 0xffd030].forEach((c, k) => ball(g, 0.15, c, x + (k - 1) * 0.13, 1.58, z + (k % 2) * 0.1)); }
    if (has('chime')) for (const z of [-1.4, -0.25, 1.8]) for (const k of [1, -1]) { cyl(g, 0.02, 0.02, 0.5, 0x39414a, k * 1.95, 1.8, z, null, 4); cyl(g, 0.12, 0.17, 0.22, 0x5aa8a0, k * 1.95, 1.5, z); box(g, 0.02, 0.3, 0.16, 0xf7f1e3, k * 1.95, 1.2, z); }
    if (has('bunting')) for (const k of [1, -1]) for (let i = 0; i < 16; i++) cone(g, 0.16, 0.34, [0xe83a3a, 0xffd030, 0x2aa0e0, 0x4ac060][i % 4], k * (2.02 - 0.055 * (-3.4 + i * 0.45 + 0.3) ** 2), 1.15, -3.4 + i * 0.45, o => { o.rotation.x = Math.PI; }, 3);
    if (has('cannon')) { cyl(g, 0.24, 0.33, 1.5, 0x2a2a30, 0, 1.95, 3.45, o => { o.rotation.x = Math.PI / 2 - 0.12; }, 14); ring(g, 0.24, 0.06, 0x8a8a96, 0, 2.04, 4.19, 0); for (const k of [1, -1]) cyl(g, 0.36, 0.36, 0.14, 0x7a4a2a, k * 0.4, 1.6, 3.3, o => { o.rotation.z = Math.PI / 2; }); box(g, 0.66, 0.55, 0.9, 0x5e3820, 0, 1.4, 3.3); for (const [x, z] of [[-0.75, 3.1], [-0.95, 2.75]]) ball(g, 0.2, 0x2a2a30, x, 0.95, z); }
    if (has('traps')) { for (const [x, y, z] of [[-1.05, 0.95, -1.5], [-1.0, 1.5, -1.6]]) { for (const dz of [-0.4, 0, 0.4]) ring(g, 0.33, 0.035, 0x8a6a3a, x, y, z + dz, 0); for (let i = 0; i < 8; i++) cyl(g, 0.025, 0.025, 0.85, 0xb8874e, x + Math.cos(i * 0.785) * 0.33, y + Math.sin(i * 0.785) * 0.33, z, o => { o.rotation.x = Math.PI / 2; }, 4); } for (const [x, y, z, c] of [[1.15, 0.95, -1.3, 0x3ab0b0], [1.2, 0.9, -1.9, 0x4a8ad0], [1.0, 1.3, -1.6, 0x6ad0a0]]) { ball(g, 0.3, c, x, y, z); ring(g, 0.3, 0.03, 0x8a6a3a, x, y, z); ring(g, 0.3, 0.03, 0x8a6a3a, x, y, z, 0); } }
    if (has('teaTable')) { const t = group(g, 0, 0, -0.9); box(t, 1.3, 0.1, 0.9, 0x7a4a2a, -0.55, 1.0, -0.7); for (const x of [-1.1, 0]) for (const z of [-1.05, -0.35]) box(t, 0.1, 0.5, 0.1, 0x5e3820, x, 0.72, z); ball(t, 0.2, 0x5a9a9a, -0.7, 1.24, -0.7); ball(t, 0.06, 0x5a9a9a, -0.7, 1.47, -0.7); cyl(t, 0.03, 0.06, 0.28, 0x5a9a9a, -0.45, 1.3, -0.7, o => { o.rotation.z = -0.9; }, 6); for (const z of [-0.95, -0.45]) cyl(t, 0.1, 0.07, 0.13, 0xf7f1e3, -0.15, 1.12, z); for (const x of [-1.0]) cyl(t, 0.16, 0.16, 0.06, 0xf7f1e3, x, 1.08, -0.4); for (let i = 0; i < 3; i++) ball(t, 0.06, [0xf06a8a, 0x8fae6a, 0xf7f1e3][i], -1.08 + i * 0.09, 1.15, -0.4); box(t, 0.6, 0.12, 0.6, 0xc8382e, 0.55, 0.62, -0.7); }
    if (has('palmPot')) { const p = group(g, 0, 0, 0.2); cyl(p, 0.34, 0.24, 0.55, 0xc8643c, 1.05, 0.95, 0.1); for (let i = 0; i < 5; i++) cyl(p, 0.08, 0.1, 0.34, 0x8a6a3a, 1.05 + i * 0.025, 1.3 + i * 0.3, 0.1); for (let i = 0; i < 7; i++) { const a = i * 0.898; add(p, new THREE.SphereGeometry(0.2, 8, 6), i % 2 ? 0x3a9a3a : 0x55b044, 1.16 + Math.cos(a) * 0.45, 2.72, 0.1 + Math.sin(a) * 0.45, o => { o.scale.set(2.9, 0.3, 1); o.rotation.y = -a; o.rotation.z = -0.35; }); } for (let i = 0; i < 3; i++) ball(p, 0.13, 0x7a4a2a, 1.16 + Math.cos(i * 2.1) * 0.14, 2.55, 0.1 + Math.sin(i * 2.1) * 0.14); }
    if (has('drum')) { const d = group(g, 0, 0, 0.45); cyl(d, 0.6, 0.6, 0.75, 0xc8382e, 0.95, 1.15, -0.2, null, 18); for (const y of [1.52, 0.78]) { cyl(d, 0.63, 0.63, 0.08, 0xf0c040, 0.95, y, -0.2, null, 18); } cyl(d, 0.55, 0.55, 0.06, 0xf4ead4, 0.95, 1.57, -0.2, null, 18); for (let i = 0; i < 10; i++) box(d, 0.035, 0.75, 0.035, 0xf7f1e3, 0.95 + Math.cos(i * 0.628) * 0.61, 1.15, -0.2 + Math.sin(i * 0.628) * 0.61, o => { o.rotation.z = i % 2 ? 0.35 : -0.35; }); for (const k of [1, -1]) { cyl(d, 0.03, 0.03, 0.8, 0xc99159, 0.95 + k * 0.1, 1.65, -0.2, o => { o.rotation.set(Math.PI / 2, 0, k * 0.5); }, 5); } }
    if (has('balloons')) [0xe83a3a, 0x2aa0e0, 0xffd030, 0x4ac060, 0xf06ab0].forEach((c, i) => { const x = 1.6 + Math.cos(i * 1.7) * 0.5, y = 3.4 + (i % 3) * 0.45, z = -3.4 + Math.sin(i * 1.7) * 0.5; add(g, new THREE.SphereGeometry(0.36, 14, 10), c, x, y, z, o => { o.scale.y = 1.25; }); const dx = x - 1.5, dy = y - 0.45 - 1.3, dz = z + 3.4, len = Math.hypot(dx, dy, dz); add(g, new THREE.CylinderGeometry(0.012, 0.012, len, 3), 0xf7f1e3, 1.5 + dx / 2, 1.3 + dy / 2, -3.4 + dz / 2, o => { o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); }); });
    // 답례 선물과 지도의 보물(32번부터): 가운데 판 위에, 뒤에서 보는 눈을 향해. 첫 것은 뱃사공에게 가리지 않게 옆자리부터
    deco.forEach((i, n) => { const m = i >= Bag.GEMS ? Treasure.model(i - Bag.GEMS) : Keepsakes.model(i); m.scale.setScalar(0.95); m.position.set([1.15, -1.15, 0][n], 0.93, -0.72); m.rotation.y = Math.PI; g.add(m); });
    if (g.children.length) { const b = bake(g); b.userData.deco = 'boat'; root.add(b); }
  };
  // 동물마다 [머리 위 높이, 머리 앞뒤, 목 높이, 목 앞뒤, 눈 높이, 눈 앞뒤, 눈 간격, 목 굵기]
  const HEAD = [[1.22, 0.45, 0.68, 0.45, 0.99, 0.75, 0.14, 0.24], [1.06, 0.1, 0.64, 0.1, 0.9, 0.32, 0.1, 0.19], [1.24, 0.45, 0.66, 0.45, 0.99, 0.74, 0.14, 0.24], [0.66, 0.78, 0.42, 0.66, 0.52, 0.98, 0.1, 0.19],
    [1.12, 0.22, 0.65, 0.17, 0.92, 0.48, 0.13, 0.22], [1.22, 0.45, 0.68, 0.45, 0.99, 0.74, 0.14, 0.24], [0.62, 0, 0.36, 0, 0.82, 0.28, 0.14, 0.46], [1.04, 0.3, 0.68, 0.24, 0.92, 0.48, 0.1, 0.17],
    [1.46, 0.04, 0.98, 0.05, 1.23, 0.33, 0.09, 0.27], [1.5, 0.12, 0.88, 0.1, 1.19, 0.51, 0.15, 0.36], [1.7, 0.58, 1.26, 0.45, 1.56, 0.8, 0.11, 0.15], [1.2, 0.08, 0.8, 0.07, 1.05, 0.33, 0.14, 0.2],
    [1.2, 0.45, 0.68, 0.45, 0.99, 0.72, 0.14, 0.22], [0.72, 0.3, 0.26, 0.36, 0.42, 0.55, 0.1, 0.24], [0.94, 0.42, 0.52, 0.38, 0.8, 0.64, 0.11, 0.22], [1.38, 0.04, 0.8, 0.04, 1.1, 0.36, 0.09, 0.24],
    [1.16, 0.2, 0.62, 0.18, 0.93, 0.5, 0.13, 0.28], [1.44, 0.1, 0.82, 0.1, 1.19, 0.41, 0.13, 0.28], [0.9, 0.28, 0.5, 0.24, 0.73, 0.5, 0.1, 0.2], [1.2, 0.4, 0.78, 0.36, 1.06, 0.66, 0.22, 0.26],
    [1.26, 0.42, 0.72, 0.36, 0.98, 0.66, 0.1, 0.22], [0.82, 0.34, 0.42, 0.3, 0.76, 0.38, 0.11, 0.22], [1.44, 0.08, 0.86, 0.08, 1.16, 0.5, 0.15, 0.32], [0.92, 0.22, 0.46, 0.2, 0.88, 0.44, 0.19, 0.28],
    // 먼바다: 물범, 너구리, 두루미, 홍학, 두더지, 악어, 아기 호랑이, 아기 코끼리
    [0.9, 0.5, 0.5, 0.35, 0.68, 0.72, 0.11, 0.3], [1.17, 0.46, 0.68, 0.4, 0.96, 0.74, 0.14, 0.24], [1.62, 0.52, 1.1, 0.4, 1.44, 0.72, 0.1, 0.1], [1.75, 0.5, 1.2, 0.38, 1.55, 0.7, 0.1, 0.1],
    [0.72, 0.28, 0.4, 0.26, 0.56, 0.6, 0.1, 0.28], [0.72, 0.75, 0.34, 0.5, 0.7, 0.82, 0.14, 0.3], [1.25, 0.42, 0.68, 0.42, 0.98, 0.72, 0.14, 0.24], [1.5, 0.45, 0.8, 0.35, 1.18, 0.78, 0.2, 0.34]];
  const dressPet = (pet, kind, worn) => {
    clear(pet.children.filter(o => o.userData.deco));
    const has = id => worn.includes(id), [top, hz, ny, nz, ey, ez, dx, nr] = HEAD[kind], g = group(pet);
    if (has('berryHat')) { cone(g, 0.19, 0.3, 0xe8334a, 0, top + 0.12, hz); ball(g, 0.19, 0xe8334a, 0, top, hz); ball(g, 0.06, 0x3a8a3a, 0, top + 0.3, hz); }
    if (has('leafNeck')) { ring(g, nr, 0.035, 0x55752c, 0, ny, nz); for (const k of [-1, 0, 1]) cone(g, 0.07, 0.2, 0x7ac043, k * 0.11, ny - 0.11, nz + nr, o => { o.rotation.x = Math.PI; }); }
    if (has('headset')) { const hy = kind === 6 ? top + 0.35 : kind === 7 ? top + 0.08 : top; ring(g, dx + 0.17, 0.035, 0x2a2a30, 0, hy - 0.25, hz, 0); for (const k of [1, -1]) ball(g, 0.11, 0xe83a3a, k * (dx + 0.17), hy - 0.25, hz); }
    if (has('clownHat')) { cone(g, 0.17, 0.42, 0xffd030, 0, top + 0.17, hz); ball(g, 0.075, 0xe83a3a, 0, top + 0.41, hz); }
    if (has('bell')) { ring(g, nr, 0.045, 0xc8382e, 0, ny, nz); ball(g, 0.1, 0xf0c030, 0, ny - 0.07, nz + nr); }
    if (has('vest')) { const by = ny - 0.14, bz = nz - 0.2; add(g, new THREE.CylinderGeometry(nr + 0.08, nr + 0.14, 0.3, 16, 1, true), 0x8a2f6a, 0, by, bz); ring(g, nr + 0.08, 0.025, 0xf0c030, 0, by + 0.15, bz); ring(g, nr + 0.14, 0.025, 0xf0c030, 0, by - 0.15, bz); for (const k of [0, 1]) ball(g, 0.035, 0xf0c030, 0, by + 0.06 - k * 0.11, bz + nr + 0.12); }
    if (has('wings')) for (const k of [1, -1]) { for (const [r, x, y, c] of [[0.24, 0.3, 0.14, 0xff9ac0], [0.17, 0.24, -0.16, 0x9ad0ff]]) { add(g, new THREE.CircleGeometry(r, 16), c, k * (x + nr * 0.4), ny + y, nz - 0.36, o => { o.rotation.y = k * 0.5; o.rotation.z = k * 0.4; o.scale.x = 1.2; }); ball(g, 0.045, 0xffffff, k * (x + nr * 0.4 + 0.07), ny + y + 0.03, nz - 0.34); } }
    if (has('petPirate')) { cyl(g, 0.2, 0.23, 0.07, 0x1c1c20, 0, top + 0.02, hz); cyl(g, 0.11, 0.15, 0.17, 0x1c1c20, 0, top + 0.13, hz); ball(g, 0.045, 0xf2eee0, 0, top + 0.12, hz + 0.14); cone(g, 0.04, 0.3, 0xd02f2a, 0.12, top + 0.28, hz, o => { o.rotation.z = -0.5; }); }
    if (has('bananaHat')) for (let i = 0; i < 3; i++) add(g, new THREE.TorusGeometry(0.16, 0.05, 6, 10, Math.PI * 0.8), 0xffd838, -0.06 + i * 0.06, top + 0.02 + i * 0.01, hz, o => { o.rotation.set(0, -0.5 + i * 0.5, 0.3); });
    if (has('cupHat')) { cyl(g, 0.24, 0.24, 0.04, 0xf7f1e3, 0, top + 0.01, hz); cyl(g, 0.16, 0.11, 0.22, 0xf7f1e3, 0, top + 0.14, hz); cyl(g, 0.14, 0.14, 0.02, 0xa8682a, 0, top + 0.255, hz); add(g, new THREE.TorusGeometry(0.07, 0.022, 6, 12), 0xf7f1e3, 0.19, top + 0.14, hz); ring(g, 0.15, 0.015, 0x2a5aa0, 0, top + 0.17, hz); }
    if (has('fishNeck')) { ring(g, nr, 0.025, 0x8a6a3a, 0, ny, nz); add(g, new THREE.SphereGeometry(0.13, 10, 8), 0x3ab0e0, 0, ny - 0.12, nz + nr + 0.04, o => { o.scale.set(1.6, 1, 0.6); }); cone(g, 0.11, 0.16, 0x2a80b0, -0.27, ny - 0.12, nz + nr + 0.04, o => { o.rotation.z = -Math.PI / 2; }, 4); ball(g, 0.03, 0x1c1c20, 0.11, ny - 0.09, nz + nr + 0.12); }
    if (has('ruff')) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(g, new THREE.SphereGeometry(0.09, 8, 6), i % 2 ? 0xf7f1e3 : 0xe83a3a, Math.sin(a) * (nr + 0.05), ny, nz + Math.cos(a) * (nr + 0.05), o => { o.scale.y = 0.55; }); }
    if (has('starGlasses')) { for (const k of [1, -1]) { for (let i = 0; i < 5; i++) cone(g, 0.04, 0.11, 0xffc820, k * dx + Math.sin(i * 1.257) * 0.09, ey + Math.cos(i * 1.257) * 0.09, ez + 0.06, o => { o.rotation.z = -i * 1.257; }, 4); ring(g, 0.07, 0.022, 0xffc820, k * dx, ey, ez + 0.06, 0); } box(g, dx, 0.025, 0.025, 0xffc820, 0, ey, ez + 0.06); }
    if (has('ribbon')) { for (const k of [1, -1]) cone(g, 0.11, 0.22, 0xe8305a, k * 0.12, ny, nz + nr, o => { o.rotation.z = k * Math.PI / 2; }); ball(g, 0.06, 0xe8305a, 0, ny, nz + nr); }
    if (has('eyepatch')) { ball(g, 0.085, 0x1c1c20, dx, ey, ez + 0.03); box(g, dx * 2 + 0.14, 0.03, 0.03, 0x1c1c20, 0, ey + 0.07, ez, o => { o.rotation.z = 0.25; }); }
    if (has('goggles')) { for (const k of [1, -1]) ring(g, 0.085, 0.028, 0x2aa0c0, k * dx, ey, ez + 0.05, 0); box(g, dx, 0.03, 0.03, 0x2aa0c0, 0, ey, ez + 0.05); }
  };
  return { STAY, FAR, plan, get KINDS() { return KINDS; }, make, dressMan, dressBoat, dressPet };
})();
if (typeof module !== 'undefined') module.exports = Ships;
