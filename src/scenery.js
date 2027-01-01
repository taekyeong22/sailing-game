// 섬마다의 지형지물. 난수를 쓰지 않는다.
// 지나갈 수 없는 것은 userData.r 을 가진 Group, 지나갈 수 있는 것은 Object3D 로 놓는다.
const Scenery = (() => {
  // [이름, 차지하는 반지름]
  const LIST = [
    ['갯바위 계단', 6], ['큰 그루터기', 4.5], ['돌담과 장독대', 6], ['소원 돌탑', 5], ['꽃길과 연못', 7], ['용암 바위', 5.5], ['조개 언덕', 5], ['갈매기 절벽', 7],
    ['얼음 기둥', 5.5], ['대나무 숲길', 7], ['낙엽 언덕과 개울', 7], ['해골 바위', 5.5], ['오아시스', 7], ['버섯 고리', 5], ['징검다리 개울', 7], ['석상과 무너진 담', 6],
    ['막대사탕 숲', 3], ['천문대', 3], ['큰 시계탑', 3], ['계단 온천', 3], ['풍차 언덕', 3], ['산호 숲과 큰 조개', 3], ['도서관과 책 더미', 3], ['연못 정자', 3],
    ['눈밭', 3], ['반딧불 그루터기', 3], ['불 꺼진 석등', 3], ['소금밭', 3], ['노래하는 수정', 3], ['통발 자리', 3], ['풍등 마당', 3], ['잠든 거북 머리', 3],
  ];
  const spot = new Map();
  const at = i => spot.get(i) || null;
  const build = (i, G, cx, cz, ground, turn) => {
    const T = THREE, { add, lambert } = World, mats = new Map();
    const L = (c, o) => { const k = c + JSON.stringify(o || ''); if (!mats.has(k)) mats.set(k, lambert(c, o)); return mats.get(k); };
    const rnd = k => Math.abs(Math.sin(k * 91.7 + i) * 4375.5) % 1;
    const ct = Math.cos(turn), st = Math.sin(turn);
    // 가운데에서 (dx, dz) 떨어진 땅 위의 묶음. solid > 0 이면 지나갈 수 없다.
    const node = (dx, dz, solid = 0) => {
      const x = cx + dx * ct + dz * st, z = cz - dx * st + dz * ct, g = solid ? new T.Group() : new T.Object3D();
      g.position.set(x, ground(x, z), z); g.rotation.y = turn; if (solid) g.userData.r = solid; G.add(g); return g;
    };
    const rock = (p, c, x, y, z, sx, sy = sx, sz = sx, k = 0) => add(p, new T.DodecahedronGeometry(1), L(c), x, y, z, m => { m.scale.set(sx, sy, sz); m.rotation.set(rnd(k) * 3, rnd(k + 1) * 3, 0); });
    const cyl = (p, c, r0, r1, h, x, y, z, n = 10, o) => add(p, new T.CylinderGeometry(r0, r1, h, n), L(c, o), x, y, z);
    const ball = (p, c, r, x, y, z, sy = 1, o) => add(p, new T.SphereGeometry(r, 10, 8), L(c, o), x, y, z, m => { m.scale.y = sy; });
    const cone = (p, c, r, h, x, y, z, n = 8, o) => add(p, new T.ConeGeometry(r, h, n), L(c, o), x, y, z);
    // 같이 노는 갈매기: 날아다닐 수 있게 한 묶음으로 두고 합치지 않는다
    const playGull = (p, y) => {
      const b = new T.Group(); b.position.set(0, y, 0); p.add(b);
      ball(b, 0xffffff, 0.4, 0, 0, 0, 0.75); ball(b, 0xffffff, 0.23, 0, 0.3, 0.26); cone(b, 0xf0a030, 0.1, 0.3, 0, 0.3, 0.55).rotation.x = 1.57; cone(b, 0xdfe4e8, 0.18, 0.42, 0, 0.04, -0.48).rotation.x = -1.57;
      for (const k of [-1, 1]) ball(b, 0x222222, 0.04, k * 0.12, 0.37, 0.44);
      const wings = [1, -1].map(k => { const w = new T.Group(); w.position.set(k * 0.3, 0.08, 0); w.rotation.z = -k * 1.2; b.add(w); box(w, 0xc9d0d8, 0.62, 0.06, 0.32, k * 0.28, 0, -0.04); return w; });
      b.traverse(m => { if (m.isMesh) m.userData.live = true; });
      b.userData.playGull = b.position.clone(); b.userData.wings = wings;
    };
    const box = (p, c, w, h, d, x, y, z, ry = 0, rz = 0) => add(p, new T.BoxGeometry(w, h, d), L(c), x, y, z, m => m.rotation.set(0, ry, rz));
    // 묶음 g 안의 (x, z) 자리 땅 높이
    const low = (g, x, z) => ground(g.position.x + x * ct + z * st, g.position.z - x * st + z * ct) - g.position.y;
    // 땅 모양을 따라 덮는 둥근 판 (물, 용암, 바닥 돌)
    const drape = (g, r, mat, lift, ox = 0, oz = 0) => {
      const pos = [], N = 24, M = Math.max(2, Math.ceil(r)), vert = (m, n) => {
        const a = n / N * 6.2832, x = ox + Math.cos(a) * r * m / M, z = oz + Math.sin(a) * r * m / M;
        return [x, low(g, x, z) + lift, z];
      };
      for (let m = 0; m < M; m++) for (let n = 0; n < N; n++) {
        const a = vert(m, n), b = vert(m + 1, n), c = vert(m, n + 1), d = vert(m + 1, n + 1);
        pos.push(...a, ...c, ...b);
        pos.push(...b, ...c, ...d);
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
      add(g, geo, mat, 0, 0, 0);
    };
    const water = c => L(c, { side: T.DoubleSide, emissive: 0x0a3a4a });
    const flat = (dx, dz, c, r, lift = 0.18) => { const g = node(dx, dz); drape(g, r, L(c, { side: T.DoubleSide }), lift); return g; };
    const pond = (dx, dz, r, c = 0x4fb8d4) => { const g = node(dx, dz, r * 0.9); drape(g, r, water(c), 0.25); for (let k = 0; k < 16; k++) { const x = Math.cos(k * 0.393) * r, z = Math.sin(k * 0.393) * r; rock(g, k % 2 ? 0x8a8478 : 0x9a948a, x, low(g, x, z) + 0.2, z, 0.55, 0.38, 0.55, k); } return g; };
    // 땅을 따라 흐르는 물줄기. path(t)는 t=0..1 에서의 [dx, dz]
    const river = (path, width) => {
      const g = node(0, 0), pos = [], N = 64, M = 6;
      const vert = (t, k) => {
        const [x0, z0] = path(Math.max(0, t - 0.01)), [x1, z1] = path(Math.min(1, t + 0.01)), [x, z] = path(t), d = Math.hypot(x1 - x0, z1 - z0) || 1;
        const w = width * (0.35 + 0.65 * Math.sin(Math.PI * (0.06 + t * 0.88))) * (k / M - 0.5) * 2, lx = x - (z1 - z0) / d * w, lz = z + (x1 - x0) / d * w;
        return [lx, ground(cx + lx * ct + lz * st, cz - lx * st + lz * ct) - g.position.y + 0.25, lz];
      };
      for (let n = 0; n < N; n++) for (let k = 0; k < M; k++) {
        const a = vert(n / N, k), b = vert(n / N, k + 1), c = vert((n + 1) / N, k), d = vert((n + 1) / N, k + 1);
        pos.push(...a, ...c, ...b, ...b, ...c, ...d);
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
      add(g, geo, L(0x4fb8d4, { side: T.DoubleSide, emissive: 0x0a3a4a }), 0, 0, 0);
    };
    const LEAF = [0xd8413f, 0xe08a2c, 0xc8301c, 0xf2b03a], BLOOM = [0xf25f7a, 0xfff2a8, 0xb98ae0, 0xffffff];
    [
      () => { for (let k = 0; k < 6; k++) { const a = k * 0.55, h = 0.5 + k * 0.55, g = node(Math.cos(a) * 2.8, Math.sin(a) * 2.8, 1.2); cyl(g, 0x8b929a, 1.1, 1.2, h + 0.8, 0, h / 2 - 0.4, 0, 7); } rock(node(0, 0, 2), 0x757c84, 0, 1.8, 0, 2, 2.6, 2, 3); for (const [x, z] of [[-3.8, -2], [3.6, -3], [-2, 3.6]]) rock(node(x, z, 1.2), 0x8b929a, 0, 0.5, 0, 1.2, 0.8, 1.2, x); },
      () => { const g = node(0, 0, 3.2); cyl(g, 0x8a5a34, 2.4, 2.9, 2.8, 0, 0.6, 0, 14); cyl(g, 0xd9ab74, 2.3, 2.3, 0.14, 0, 2.05, 0, 14); for (const r of [0.6, 1.2, 1.8]) add(g, new T.TorusGeometry(r, 0.06, 6, 24), L(0xa87442), 0, 2.14, 0, m => { m.rotation.x = Math.PI / 2; }); for (let k = 0; k < 5; k++) { const a = k * 1.256; cyl(g, 0x6b4526, 0.25, 0.6, 1.8, Math.cos(a) * 3, 0.25, Math.sin(a) * 3, 6).rotation && 0; } box(g, 0x8a8f96, 0.9, 0.55, 0.14, 0.7, 2.9, 0, 0.3); box(g, 0x6b4526, 0.14, 1.5, 0.14, 0.4, 2.7, 0, 0, 0.6); for (const [x, z] of [[-3.4, 1.6], [2.8, 2.4]]) { const y = low(g, x, z); cyl(g, 0xf2e2c0, 0.2, 0.26, 0.7, x, y + 0.35, z); ball(g, 0xd8602a, 0.55, x, y + 0.75, z, 0.6); } },
      () => { for (let k = 0; k < 9; k++) { const g = node(-6 + k * 1.5, -3 + Math.sin(k * 0.7) * 0.7, 0.9); for (let j = 0; j < 3; j++) rock(g, (k + j) % 2 ? 0x8b8279 : 0x9d948a, (j % 2) * 0.3, 0.35 + j * 0.55, 0, 0.85, 0.36, 0.55, k * 3 + j); } const g = node(0.5, 1.5, 2.6); cyl(g, 0xa9a498, 2.6, 2.8, 1.25, 0, -0.18, 0, 8); for (const [x, z, s] of [[-1.2, 0, 1], [0.5, -0.8, 1.15], [1.4, 0.7, 0.8], [-0.2, 1.2, 0.7]]) { ball(g, 0x5e3424, 0.75 * s, x, 0.45 + 0.75 * s, z, 1.15); { const lid = new T.Group(); lid.position.set(x, 0.45 + 1.6 * s, z); g.add(lid); cyl(lid, 0x3f2318, 0.45 * s, 0.45 * s, 0.18, 0, 0, 0); ball(lid, 0x3f2318, 0.12, 0, 0.14, 0); lid.traverse(m => { m.userData.live = true; }); lid.userData.tag = 'jarLid'; } } },
      () => { for (const [dx, dz, n, s] of [[0, 0, 7, 1.2], [-3, 1.5, 5, 0.9], [2.8, 2, 4, 0.8]]) { const g = node(dx, dz, 1.4 * s); let y = 0; for (let j = 0; j < n; j++) { const r = (1.25 - j * 0.14) * s; rock(g, j % 2 ? 0x8b8279 : 0xb0a698, 0, y + r * 0.35, 0, r, r * 0.45, r, j + n); y += r * 0.72; } } const g = node(0, -3.2, 0.5); cyl(g, 0x8a5a34, 0.14, 0.14, 3.4, 0, 1.7, 0, 6); [0xd8412f, 0xf2c14e, 0x2f7fd0, 0xf7f1e3].forEach((c, k) => box(g, c, 0.25, 1.1 - k * 0.12, 0.06, -0.45 + k * 0.3, 2.6, 0.18)); },
      () => { for (let k = 0; k < 10; k++) { const dz = 6 - k * 1.35, dx = Math.sin(k * 0.6) * 1.2 - 2; flat(dx, dz, 0xe4d6b4, 0.75); for (const s of [-1, 1]) { const g = node(dx + s * 1.5, dz); for (let j = 0; j < 3; j++) { cyl(g, 0x3f8a3a, 0.05, 0.05, 0.6, j * 0.4 - 0.4, 0.3, (j % 2) * 0.4, 5); ball(g, BLOOM[(k + j) % 4], 0.3, j * 0.4 - 0.4, 0.7, (j % 2) * 0.4, 0.7); } } } for (let n = 0; n < 12; n++) { const a = n * 0.524 + 0.2, f = node(3.4 + Math.cos(a) * 3.75, -1 + Math.sin(a) * 3.75); for (let j = 0; j < 2; j++) { cyl(f, 0x3f8a3a, 0.05, 0.05, 0.8, j * 0.3 - 0.15, 0.4, j * 0.2, 5); ball(f, BLOOM[(n + j) % 4], 0.27, j * 0.3 - 0.15, 0.9, j * 0.2, 0.7); } f.traverse(m => { if (m.isMesh) m.userData.live = true; }); f.userData.tag = 'sway'; } const g = pond(3.4, -1, 3); for (const [x, z] of [[-1, 0.5], [0.8, -1], [1.2, 1.1]]) { const y = low(g, x, z); cyl(g, 0x3f8a3a, 0.6, 0.6, 0.08, x, y + 0.34, z); ball(g, 0xf29bb2, 0.28, x, y + 0.5, z, 0.8); } },
      () => { for (const [dx, dz, s] of [[-2.5, -1, 1.7], [1.5, -2.5, 2.2], [2.8, 1.8, 1.3], [-1, 2.8, 1]]) { const g = node(dx, dz, s); rock(g, 0x2e2422, 0, s * 0.7, 0, s, s * 1.15, s, s * 7); for (let k = 0; k < 4; k++) add(g, new T.BoxGeometry(0.14, s * 0.9, 0.14), new T.MeshBasicMaterial({ color: 0xff7a20 }), Math.cos(k * 1.7) * s * 0.86, s * 0.7, Math.sin(k * 1.7) * s * 0.86, m => m.rotation.set(rnd(k) - 0.5, 0, rnd(k + 2) - 0.5)); } for (const [dx, dz, r] of [[0.2, 0.3, 1.5], [-1.2, -0.4, 0.9]]) { const g = node(dx, dz, r); drape(g, r, new T.MeshBasicMaterial({ color: 0xff6a1a, side: T.DoubleSide }), 0.2); drape(g, r * 0.55, new T.MeshBasicMaterial({ color: 0xffc23a, side: T.DoubleSide }), 0.26, 0.2, 0); } },
      () => { const g = node(0, 0, 3.4); cone(g, 0xf1dcae, 3.6, 1.8, 0, 0.9, 0, 16); const C = [0xfff0e0, 0xf2c8b0, 0xf4dce6, 0xf2a98a]; for (let k = 0; k < 44; k++) { const a = k * 2.4, r = 0.3 + rnd(k) * 3, y = 1.8 * (1 - r / 3.6) + 0.15; const m = cone(g, C[k % 4], 0.38, 0.4, Math.cos(a) * r, y, Math.sin(a) * r, 9); m.rotation.set(rnd(k + 1) - 0.5, a, rnd(k + 2) - 0.5); } for (let j = 0; j < 5; j++) cone(g, j % 2 ? 0xf29b8a : 0xfbd0c0, 1.1 - j * 0.18, 0.55, 0, 2 + j * 0.36, 0, 10).rotation.y = j; for (const [x, z] of [[4, 1], [-3.6, 2.6], [2, -4]]) for (let k = 0; k < 5; k++) { const m = cone(g, 0xf2803a, 0.24, 0.9, x + Math.sin(k * 1.257) * 0.45, 0.18, z + Math.cos(k * 1.257) * 0.45, 5); m.rotation.set(Math.cos(k * 1.257) * Math.PI / 2, 0, -Math.sin(k * 1.257) * Math.PI / 2); } },
      () => { for (const [dx, dz, w, h, k] of [[0, 0, 3, 11, 1], [-3, 1, 2.4, 7, 2], [2.8, 1.4, 2.2, 8.5, 3], [1, -2.8, 2, 6, 4], [-2, -2.4, 1.8, 4, 5]]) {
        const g = node(dx, dz, w);
        rock(g, 0xd6d1c6, 0, h * 0.3, 0, w, h * 0.42, w, k);
        const head = rock(g, 0xc4beb0, 0, h * 0.68, 0, w * 0.75, h * 0.32, w * 0.75, k + 7);
        // 바위마다 돌아간 모양이 달라 꼭대기 높이가 다르다. 실제 면을 재서 둥지를 얹는다
        g.updateMatrixWorld(true);
        const hit = new T.Raycaster(new T.Vector3(g.position.x, g.position.y + h * 2, g.position.z), new T.Vector3(0, -1, 0)).intersectObject(head)[0];
        const top = hit ? hit.point.y - g.position.y : h * 0.95;
        add(g, new T.TorusGeometry(0.6, 0.22, 6, 14), L(0x8a6238), 0, top + 0.1, 0, m => { m.rotation.x = Math.PI / 2; });
        playGull(g, top + 0.4);
      } },
      () => { [[0, 0, 1.2, 9], [-2.4, 1.2, 0.9, 6], [2.2, 0.8, 1, 7], [0.8, -2.4, 0.8, 5], [-1.6, -2, 0.7, 3.5], [3.2, -1.4, 0.55, 3], [-3.6, -0.6, 0.5, 2.6]].forEach(([dx, dz, r, h], k) => { const g = node(dx, dz, r); if (!k) g.userData.ice = true; const o = { emissive: 0x1a5a7a, transparent: true, opacity: 0.85 }; cyl(g, 0xbfe8ff, r * 0.7, r, h * 0.75, 0, h * 0.375, 0, 6, o); cone(g, 0xe4f6ff, r * 0.7, h * 0.25, 0, h * 0.875, 0, 6, o); g.rotation.z = (rnd(k) - 0.5) * 0.12; }); },
      () => { for (let k = 0; k < 9; k++) { const dz = 6 - k * 1.5, dx = Math.sin(k * 0.5) * 0.8; flat(dx, dz, 0xb8b4a4, 0.8); for (const s of [-1, 1]) { const g = node(dx + s * 2.2, dz, 0.45); if (k === 4 && s === 1) g.userData.climb = 7; for (let j = 0; j < 2; j++) { const h = 7 + rnd(k * 2 + j) * 3, x = s * j * 0.55, z = j * 0.6; cyl(g, j ? 0x6f9438 : 0x8fae4a, 0.2, 0.24, h, x, h / 2, z, 7); for (let y = 1.4; y < h; y += 1.5) cyl(g, 0x55752c, 0.27, 0.27, 0.1, x, y, z, 7); ball(g, 0x9bc45a, 0.9, x - s * 0.8, h - 0.2, z, 0.35); } } } const g = node(3.4, 6, 0.6); cyl(g, 0xa8a496, 0.3, 0.4, 1.3, 0, 0.65, 0, 8); box(g, 0xa8a496, 1, 0.7, 1, 0, 1.65, 0); add(g, new T.SphereGeometry(0.24, 8, 6), new T.MeshBasicMaterial({ color: 0xffd87a }), 0, 1.65, 0.52); cone(g, 0x8a867a, 1, 0.6, 0, 2.3, 0, 4); },
      () => { river(t => [-1 + Math.sin(t * 6.05) * 1.3, 6.8 - t * 13], 1.3); for (let k = 0; k < 12; k++) for (const s of [-1, 1]) { const g = node(-1 + Math.sin(k * 0.55) * 1.3 + s * 1.3, 6.6 - k * 1.15); rock(g, 0x9a948a, 0, 0.1, 0, 0.35, 0.22, 0.35, k + s); } const b = node(0.2, 0.8);
        // 다리의 각 조각은 그 자리 땅 높이를 따른다
        const lift = (x, z) => low(b, x, z);
        for (let j = -3; j <= 3; j++) box(b, 0xc4432f, 0.56, 0.12, 2.6, j * 0.62, lift(j * 0.62, 0) + 0.2, 0);
        for (const z of [-1.4, 1.4]) for (const x of [-1.8, -0.6, 0.6, 1.8]) {
          box(b, 0x8a2f22, 0.16, 0.9, 0.16, x, lift(x, z) + 0.45, z); node(0.2 + x, 0.8 + z, 0.45);
          if (x < 1.8) box(b, 0x8a2f22, 1.25, 0.12, 0.12, x + 0.6, (lift(x, z) + lift(x + 1.2, z)) / 2 + 0.85, z, 0, Math.atan2(lift(x + 1.2, z) - lift(x, z), 1.2));
        }
      for (const [dx, dz, r] of [[4, -1, 2.2], [3.6, 3.6, 1.4], [-4.6, -3, 1.7]]) { const g = node(dx, dz, r); ball(g, 0xc8602a, r, 0, 0, 0, 0.42); for (let k = 0; k < 40; k++) { const a = k * 2.4, d = rnd(k) * r * 1.25; cyl(g, LEAF[k % 4], 0.28, 0.28, 0.07, Math.cos(a) * d, Math.max(low(g, Math.cos(a) * d, Math.sin(a) * d), d < r ? 0.42 * r * Math.sqrt(1 - (d / r) ** 2) : -9) + 0.08, Math.sin(a) * d, 5); } } },
      () => { const g = node(0, 0, 4.2); rock(g, 0xd8d0bc, 0, 3.2, 0, 3.6, 3.4, 3, 2); rock(g, 0xc8c0ac, 0, 1, 1, 2.4, 1.2, 2, 5); for (const x of [-1.25, 1.25]) ball(g, 0x1c1814, 0.85, x, 3.6, 2.45, 1.1); cone(g, 0x1c1814, 0.45, 0.8, 0, 2.4, 2.9, 3); for (let k = -3; k <= 3; k++) box(g, 0xf4ecd8, 0.45, 0.7, 0.4, k * 0.55, 1.15, 2.75); for (const [x, z] of [[-4, 2], [4.2, 1]]) { const m = cyl(g, 0xf4ecd8, 0.2, 0.2, 2, x, 0.2, z, 6); m.rotation.z = 1.57; for (const s of [-1, 1]) ball(g, 0xf4ecd8, 0.32, x + s, 0.2, z); } },
      () => { pond(0, 0, 4.2); for (let k = 0; k < 26; k++) { const a = k * 0.72, g = node(Math.cos(a) * 5.2, Math.sin(a) * 5.2); for (let j = 0; j < 3; j++) cone(g, j ? 0x6fa04a : 0x5a9150, 0.2, 0.9 + rnd(k + j), j * 0.3 - 0.3, 0.45, (j % 2) * 0.3, 5); } for (const [dx, dz, t] of [[-4.6, -2.6, 0.12], [3.8, -4, -0.1], [5.4, 1, -0.16]]) { const g = node(dx, dz, 0.8); for (let q = 0; q < 6; q++) cyl(g, 0x9a7048, 0.3, 0.38, 1.4, q * q * 0.05 * Math.sign(t), 0.6 + q * 1.2, 0, 6); for (let q = 0; q < 7; q++) { const h = new T.Object3D(); h.position.set(1.25 * Math.sign(t), 7.2, 0); h.rotation.y = q * 0.898; g.add(h); const m = cone(h, q % 2 ? 0x5a9150 : 0x6fa04a, 0.7, 3.8, 1.8, -0.4, 0, 4); m.rotation.z = -Math.PI / 2 - 0.35; m.scale.z = 0.25; } } },
      () => { for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, g = node(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 0.45); const s = 0.8 + rnd(k) * 0.5; g.userData.hop = 1.05 * s + 0.45 * s; const c = [0x5fffd0, 0xb48aff, 0x6fd8ff, 0xff8ad8][k % 4]; cyl(g, 0xf2e8d5, 0.16 * s, 0.24 * s, 1.1 * s, 0, 0.55 * s, 0); add(g, new T.SphereGeometry(0.62 * s, 12, 6, 0, 6.3, 0, 1.6), L(c, { emissive: c, emissiveIntensity: 0.55 }), 0, 1.05 * s, 0, m => { m.scale.y = 0.75; }); } flat(0, 0, 0x6a5a8a, 2.4, 0.3); },
      () => { river(t => [Math.sin(t * 5) * 1.2, 7 - t * 14], 2); for (let k = 0; k < 6; k++) { const g = node(-3 + k * 1.2, Math.sin(k) * 0.4); cyl(g, 0xb4b0a2, 0.55, 0.65, 0.25, 0, 0.18, 0, 8); } for (let k = 0; k < 11; k++) for (const s of [-1, 1]) { const g = node(Math.sin(k * 0.5) * 1.2 + s * 2.1, 6.5 - k * 1.3); rock(g, 0x7a8a80, 0, 0.18, 0, 0.55, 0.36, 0.55, k + s * 3); if (k % 3 === 0) for (let j = 0; j < 3; j++) cone(g, 0x5fae7a, 0.16, 1.1, s * 0.6 + j * 0.25, 0.55, j * 0.2, 5); } },
      () => { const g = node(0, 0, 2.6); box(g, 0x8a877c, 4, 0.8, 3.6, 0, 0.4, 0); box(g, 0xa5a296, 2.6, 4.6, 2.2, 0, 3.1, 0); box(g, 0x8a877c, 2.9, 0.6, 2.5, 0, 4.7, 0); box(g, 0xb4b0a2, 0.55, 1.7, 0.6, 0, 3.4, 1.3); for (const x of [-0.62, 0.62]) box(g, 0x45423a, 0.62, 0.34, 0.2, x, 4.1, 1.12); box(g, 0x45423a, 1.2, 0.24, 0.2, 0, 2.1, 1.12); cyl(g, 0x8fa06a, 1.1, 1.1, 0.25, -0.3, 5.1, 0, 7); for (let k = 0; k < 7; k++) { const w = node(-6 + k * 1.7, -4.2, 1), h = 1 + rnd(k) * 2.2; box(w, k % 2 ? 0xc9c2b2 : 0xb4ae9e, 1.6, h, 0.9, 0, h / 2, 0); } for (const [dx, dz] of [[-4, 1], [4.2, -1.4], [3.4, 3]]) { const r = node(dx, dz, 0.9); box(r, 0xc9c2b2, 1.4, 0.7, 1.1, 0, 0.35, 0, dx, 0.12); } },
    ][i]();
  };
  // 집, 입구를 피해 평평하고 트인 곳을 고른다
  const place = (G, s, from, trunks, rocks, pines = [], balls = []) => {
    if (s.shape) { spot.set(s.i, Newlands.spot(s.i)); return; } // 새 섬의 지형물은 Newlands.decorate 가 놓았다
    const R = LIST[s.i][1];
    const hard = G.children.slice(from).filter(o => o.isGroup || o.isMesh).map(o => ({ x: o.position.x, z: o.position.z, r: o.userData.r || (o.isGroup ? 5 : 2) }));
    if (s.kind === 'light') hard.push({ x: s.x, z: s.z, r: 8 });
    if (s.kind === 'ruins' || s.kind === 'volcano' || s.kind === 'desert') hard.push({ x: s.x, z: s.z, r: 14 });
    const doors = [...(typeof Houses !== 'undefined' ? Houses.doors(s.i) : []), typeof Secrets !== 'undefined' && Secrets.door(s.i)].filter(Boolean);
    hard.push(...doors.map(d => ({ x: d.x, z: d.z, r: 2.5 })));
    const soft = [...trunks.map(t => ({ x: t[0], z: t[2] })), ...rocks.map(t => ({ x: t[0], z: t[2] }))];
    let best = null, score = Infinity;
    for (let k = 0; k < 600; k++) {
      const a = s.i * 2.1 + k * 2.399, d = s.r * (0.18 + (k % 17) * 0.038), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d, y = (World.smoothGround || World.ground)(s, x, z);
      if (World.inland(s, x, z) < 0.15 || y < 1.3) continue;
      if (s.kind === 'falls' && Math.abs(x - s.x) < 16 && z < s.z) continue;
      if (hard.some(o => Math.hypot(o.x - x, o.z - z) < o.r + R * 0.8)) continue;
      let rough = 0;
      for (let j = 0; j < 8; j++) { const h = (World.smoothGround || World.ground)(s, x + Math.cos(j * 0.785) * R, z + Math.sin(j * 0.785) * R); rough = Math.max(rough, Math.abs(h - y)); if (h < 0.8) rough += 10; }
      const v = rough * 6 + soft.filter(o => Math.hypot(o.x - x, o.z - z) < R).length;
      if (v < score) { score = v; best = { x, z, a: Math.atan2(x - s.x, z - s.z) }; }
    }
    if (!best) return;
    // 가리는 나무와 바위는 치운다
    const clear = R + (s.i === 13 ? 6 : 1), cut = trunks.filter(t => Math.hypot(t[0] - best.x, t[2] - best.z) < clear);
    const drop = (list, gone) => { for (let j = list.length - 1; j >= 0; j--) if (gone(list[j])) list.splice(j, 1); };
    // 줄기와 그 나무의 잎을 함께 치운다
    const gone = new Set(cut), owner = l => trunks.reduce((a, t) => Math.hypot(l[0] - t[0], l[2] - t[2]) < Math.hypot(l[0] - a[0], l[2] - a[2]) ? t : a);
    if (gone.size) for (const leaves of [pines, balls]) drop(leaves, l => gone.has(owner(l)));
    drop(trunks, t => cut.includes(t));
    drop(rocks, t => Math.hypot(t[0] - best.x, t[2] - best.z) < R);
    spot.set(s.i, { x: best.x, z: best.z, turn: best.a });
    build(s.i, G, best.x, best.z, (x, z) => World.ground(s, x, z), best.a);
  };
  // 지형지물의 물: 섬 번호 -> [dx, dz, 반지름] (지형지물 앞 기준). 개울은 점을 이어서 적는다.
  const stream = (x, half) => [...Array(29)].map((_, k) => [x(k / 28), 7 - k / 2, half]);
  const WATER = {
    4: [[3.4, -1, 3]], 10: stream(u => -1 + Math.sin((u - 0.2 / 14) * 6.51) * 1.3, 0.65), 12: [[0, 0, 4.2]],
    14: stream(u => Math.sin(u * 5) * 1.2, 1), 19: [[0, -8, 4]], 23: [[0, -13, 9.6]],
  };
  // (x, z) 에서 가장 가까운 물. {x, z, d: 물가까지의 거리}, 물이 없는 섬이면 null
  const water = (i, frame, x, z) => {
    let best = null;
    for (const [dx, dz, r] of WATER[i] || []) {
      const px = frame.x + dx * Math.cos(frame.turn) + dz * Math.sin(frame.turn), pz = frame.z - dx * Math.sin(frame.turn) + dz * Math.cos(frame.turn);
      const d = Math.hypot(px - x, pz - z) - r;
      if (!best || d < best.d) best = { x: px, z: pz, d };
    }
    return best;
  };
  // 화면이 가려지지 않게 자리를 따로 정한 지형지물 (Interact.SCENERY 에 덮어쓴다)
  const CLEAR = { 10: { at: [3.2, 1.6, 1.2], seat: [3.2, 0.02, 1.2] } };
  return { LIST, at, place, water, CLEAR };
})();
if (typeof module !== 'undefined') module.exports = Scenery;
