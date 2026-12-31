// 항해 중에 가끔 생기는 바다 이벤트 11가지: 나오는 순서, 모양, 움직임
const SeaEvents = (() => {
  const GAP = [40, 90], DUR = [20, 40];
  const day = e => e.night < 0.3, dark = e => e.night > 0.6, clear = e => !e.fall && !e.fog;
  // [이름, 나올 수 있는 때]
  const LIST = [
    ['fish', () => true], ['dolphin', () => true], ['gull', () => true], ['whale', () => true], ['crate', () => true],
    ['turtle', () => true], ['penguin', () => true], ['rainbow', e => day(e) && clear(e)], ['jelly', dark],
    ['star', e => dark(e) && clear(e) && !e.cloud], ['lantern', e => dark(e) && clear(e)],
  ];
  // env: sea(바다에 있다), busy(낚시 중), night, cloud, fall, fog, dist(이벤트까지의 거리)
  const plan = (rnd = Math.random) => {
    const between = ([a, b]) => a + rnd() * (b - a);
    const s = { now: null, wait: between(GAP), last: null };
    const drop = () => { s.now = null; s.wait = between(GAP); return 'leave'; };
    s.tick = (dt, env) => {
      if (s.now) {
        if (!env.sea) return drop();
        s.now.age += dt;
        return s.now.age >= s.now.dur || env.dist > 150 ? drop() : null;
      }
      if (!env.sea || env.busy) return null;
      if ((s.wait -= dt) > 0) return null;
      const can = LIST.filter(([id, when]) => id !== s.last && when(env));
      s.last = can[Math.floor(rnd() * can.length)][0];
      s.now = { id: s.last, age: 0, dur: between(DUR) };
      return 'spawn';
    };
    s.retry = () => { s.now = null; s.wait = 5; };
    // 곧 떠나게 한다
    s.hurry = (left = 2) => { if (s.now) s.now.dur = Math.min(s.now.dur, s.now.age + left); };
    return s;
  };

  // ---------- 모양 ---------- (앞이 +z)
  let T = null;
  const boot = () => { T = THREE; };
  const m = c => new T.MeshLambertMaterial({ color: c, flatShading: true });
  const add = (p, g, c, x, y, z, f) => { const o = new T.Mesh(g, m(c)); o.position.set(x, y, z); if (f) f(o); p.add(o); return o; };
  const ell = (p, c, x, y, z, sx, sy, sz, f) => add(p, new T.SphereGeometry(1, 10, 8), c, x, y, z, o => { o.scale.set(sx, sy, sz); if (f) f(o); });
  const cone = (p, c, x, y, z, r, h, f, n = 4) => add(p, new T.ConeGeometry(r, h, n), c, x, y, z, f);
  const drops = (p, x, z, n, r, up) => { for (let i = 0; i < n; i++) { const a = i * 2.4, k = r * (0.3 + (i % 5) / 5); ell(p, 0xeaf6ff, x + Math.cos(a) * k, 0.1 + (i % 4) * up, z + Math.sin(a) * k, 0.07, 0.09, 0.07); } };
  // 앞이 +z
  const fish = c => { const g = new T.Group(); ell(g, c, 0, 0, 0, 0.16, 0.26, 0.55); cone(g, c, 0, 0, -0.66, 0.26, 0.36, o => { o.rotation.x = Math.PI / 2; o.scale.x = 0.25; }); ell(g, 0xf4f8fa, 0, -0.1, 0.05, 0.14, 0.15, 0.42); for (const k of [1, -1]) ell(g, 0x1c1c20, k * 0.14, 0.07, 0.34, 0.04, 0.04, 0.04); return g; };
  const dolphin = () => { const g = new T.Group(), c = 0x6f8fa8; ell(g, c, 0, 0, 0, 0.42, 0.48, 1.5); ell(g, 0xdfe9ee, 0, -0.17, 0.15, 0.34, 0.32, 1.15); ell(g, c, 0, -0.08, 1.5, 0.14, 0.13, 0.45);
    cone(g, c, 0, 0.62, -0.1, 0.34, 0.65, o => { o.rotation.x = -0.6; o.scale.x = 0.25; }); for (const k of [1, -1]) { cone(g, c, k * 0.5, -0.22, 0.35, 0.2, 0.75, o => { o.rotation.z = -k * 2; o.scale.z = 0.3; }); ell(g, 0x1c1c20, k * 0.34, 0.08, 1.05, 0.06, 0.06, 0.06); ell(g, c, k * 0.3, 0, -1.72, 0.34, 0.06, 0.2, o => { o.rotation.y = k * 0.5; }); } return g; };
  const bird = () => { const g = new T.Group(); ell(g, 0xf6f4ee, 0, 0.3, 0, 0.24, 0.23, 0.38); ell(g, 0xf6f4ee, 0, 0.62, 0.22, 0.17, 0.17, 0.17); cone(g, 0xf0a020, 0, 0.6, 0.46, 0.06, 0.2, o => { o.rotation.x = Math.PI / 2; });
    for (const k of [1, -1]) { ell(g, 0x8a96a4, k * 0.22, 0.34, -0.08, 0.07, 0.17, 0.34).userData.wing = k; ell(g, 0x1c1c20, k * 0.14, 0.66, 0.31, 0.03, 0.03, 0.03); add(g, new T.CylinderGeometry(0.025, 0.025, 0.14, 5), 0xf0a020, k * 0.08, 0.05, 0); } cone(g, 0x55606c, 0, 0.32, -0.45, 0.13, 0.28, o => { o.rotation.x = -Math.PI / 2; o.scale.z = 0.3; }); return g; };
  const whale = () => { const g = new T.Group(), c = 0x3d5878; ell(g, c, 0, -0.5, 0, 2.6, 2, 5.5); ell(g, c, 0, -0.2, -6.2, 0.55, 0.5, 1.6); for (const k of [1, -1]) { ell(g, c, k * 1.3, 0.7, -7.8, 1.5, 0.2, 0.75, o => { o.rotation.y = k * 0.5; }); ell(g, 0x101820, k * 2.3, 0.3, 3, 0.18, 0.18, 0.18); }
    const spout = new T.Group(); spout.userData.spout = true; g.add(spout); for (let i = 0; i < 26; i++) { const a = i * 2.4, h = i / 26, r = 0.15 + h * h * 1.6; ell(spout, 0xeaf6ff, Math.cos(a) * r, 1.5 + Math.sin(h * Math.PI * 0.75) * 4.2, 2.4 + Math.sin(a) * r, 0.22, 0.3, 0.22); } return g; };
  const crate = () => { const g = new T.Group(); add(g, new T.BoxGeometry(1.3, 0.8, 0.95), 0x9a6234, 0, 0.3, 0); add(g, new T.CylinderGeometry(0.48, 0.48, 1.3, 10, 1, false, 0, Math.PI), 0xb07440, 0, 0.7, 0, o => { o.rotation.z = Math.PI / 2; });
    for (const x of [-0.45, 0.45]) { add(g, new T.BoxGeometry(0.14, 0.84, 1), 0x4a4038, x, 0.3, 0); add(g, new T.TorusGeometry(0.49, 0.06, 5, 10, Math.PI), 0x4a4038, x, 0.7, 0, o => { o.rotation.y = Math.PI / 2; }); } add(g, new T.BoxGeometry(0.24, 0.26, 0.08), 0xf0c040, 0, 0.62, 0.5); return g; };
  const ring = (p, x, z, r) => add(p, new T.RingGeometry(r * 0.8, r, 24), 0xdcefff, x, 0.16, z, o => { o.rotation.x = -Math.PI / 2; o.material.transparent = true; o.material.opacity = 0.55; });
  const glow = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1, fog: false });
  const lit = (p, g, c, x, y, z, o) => { const q = new T.Mesh(g, glow(c, o)); q.position.set(x, y, z); p.add(q); return q; };
  const turtle = () => { const g = new T.Group(), skin = 0x7aa860; ell(g, 0x5a7a3a, 0, 0.25, 0, 0.95, 0.5, 1.15); for (const [x, z] of [[0, 0], [0.45, 0.45], [-0.45, 0.45], [0.45, -0.45], [-0.45, -0.45]]) ell(g, 0x8a9a48, x, 0.62 - Math.abs(x) * 0.2, z, 0.3, 0.14, 0.34);
    ell(g, skin, 0, 0.3, 1.35, 0.3, 0.28, 0.4); for (const k of [1, -1]) { ell(g, 0x1c1c20, k * 0.22, 0.42, 1.55, 0.05, 0.05, 0.05); ell(g, skin, k * 1.1, 0.12, 0.6, 0.65, 0.09, 0.25, o => { o.rotation.y = -k * 0.5; }); ell(g, skin, k * 0.75, 0.1, -0.95, 0.4, 0.08, 0.2, o => { o.rotation.y = k * 0.6; }); } return g; };
  const penguin = () => { const g = new T.Group(); add(g, new T.CylinderGeometry(2, 1.6, 0.6, 7), 0xe4f4ff, 0, 0.2, 0);
    for (const [x, z, s] of [[-0.6, 0.2, 1], [0.7, -0.3, 0.75]]) { const q = new T.Group(); ell(q, 0x222a36, 0, 0.55, 0, 0.38, 0.55, 0.34); ell(q, 0xf4f6f8, 0, 0.48, 0.14, 0.27, 0.42, 0.24); ell(q, 0x222a36, 0, 1.2, 0, 0.28, 0.27, 0.27); cone(q, 0xf0a020, 0, 1.15, 0.34, 0.08, 0.2, o => { o.rotation.x = Math.PI / 2; });
      for (const k of [1, -1]) { ell(q, 0xffffff, k * 0.1, 1.27, 0.23, 0.06, 0.06, 0.05); ell(q, 0x101014, k * 0.1, 1.27, 0.28, 0.03, 0.03, 0.02); ell(q, 0x222a36, k * 0.42, 0.62, 0, 0.09, 0.32, 0.16, o => { o.rotation.z = k * 0.6; }); ell(q, 0xf0a020, k * 0.14, 0.02, 0.18, 0.12, 0.05, 0.18); }
      q.position.set(x, 0.5, z); q.scale.setScalar(s); g.add(q); } return g; };
  const rainbow = () => { const g = new T.Group(); [0xff5a5a, 0xffa040, 0xffe050, 0x6ad070, 0x50b0f0, 0x5a70e0, 0x9a60d0].forEach((c, i) => lit(g, new T.TorusGeometry(60 - i * 1.7, 0.85, 4, 64, Math.PI), c, 0, -4, 0, 0.42)); return g; };
  const jelly = () => { const g = new T.Group(); for (let i = 0; i < 9; i++) { const x = Math.cos(i * 2.4) * (0.8 + (i % 4)), z = Math.sin(i * 2.4) * (0.8 + (i % 3) * 1.3), s = 0.6 + (i % 3) * 0.2, c = [0x7ae8ff, 0xd0a0ff, 0xff9ad0][i % 3];
      const h = lit(g, new T.SphereGeometry(0.5 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), c, x, 0.2, z, 0.9); lit(g, new T.RingGeometry(0.55 * s, 1.1 * s, 20), c, x, 0.18, z, 0.22).rotation.x = -Math.PI / 2; for (let k = 0; k < 4; k++) lit(g, new T.CylinderGeometry(0.02, 0.02, 0.5 * s, 4), c, x + (k - 1.5) * 0.18 * s, 0.05, z, 0.7); } return g; };
  const star = () => { const g = new T.Group(); for (const [dx, dy, s] of [[0, 0, 1], [-20, 9, 0.6]]) { lit(g, new T.OctahedronGeometry(0.9 * s), 0xfff8d0, dx, dy, 0); for (let i = 1; i < 16; i++) lit(g, new T.SphereGeometry(0.45 * s * (1 - i / 17), 6, 4), 0xfff0b0, dx + i * 0.8, dy + i * 0.38, 0, 1 - i / 17); } return g; };
  // 풍등 200개가 배 둘레에 뜬다: 밝은 종이 몸통과 속불, 더해지는 빛무리, 반짝이. 빛무리와 반짝이는 세 무리가 번갈아 반짝인다
  const lanterns = () => { const g = new T.Group();
    const shine = (mesh, j) => { mesh.material.blending = T.AdditiveBlending; mesh.material.depthWrite = false; mesh.material.transparent = true; mesh.material.userData.twinkle = j; };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 200; i++) {
      // 줄지어 보이지 않게 방향, 거리, 높이, 크기를 모두 흩뿌린다
      const a = rnd() * Math.PI * 2, r = 13 + rnd() * 52, x = Math.cos(a) * r, y = 1.5 + Math.pow(rnd(), 1.4) * 26, z = Math.sin(a) * r, j = Math.floor(rnd() * 3), s = 0.7 + Math.pow(rnd(), 2) * 1.5;
      lit(g, new T.CylinderGeometry(0.4 * s, 0.29 * s, 0.66 * s, 8), [0xffc45a, 0xffb048, 0xffd878][j], x, y, z);
      lit(g, new T.SphereGeometry(0.2 * s, 5, 4), 0xfffbe0, x, y - 0.26 * s, z);
      shine(lit(g, new T.SphereGeometry(0.72 * s, 8, 6), [0xff9a30, 0xff8a28, 0xffaa38][j], x, y, z, 0.34), j);
      shine(lit(g, new T.SphereGeometry(1.35 * s, 8, 6), [0xff7018, 0xff6010, 0xff8020][j], x, y, z, 0.12), j);
      const star = lit(g, new T.OctahedronGeometry(0.3 * s), [0xfff6b8, 0xfff0a0, 0xfffad0][j], x + (rnd() - 0.5) * 2.4, y + (rnd() - 0.3) * 1.8, z, 0.95); star.scale.set(0.35, 1.6, 0.35); shine(star, j);
    }
    return g; };

  // 나타날 때와 사라질 때 0~1
  const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const free = g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });

  // 같은 색 조각을 한 덩어리로 합쳐 휴대폰에서 그리는 횟수를 줄인다
  const merge = g => {
    const same = new Map();
    for (const c of g.children.slice()) {
      if (!c.isMesh) { merge(c); continue; }
      if (c.userData.wing) continue; // 날갯짓하는 것은 따로 둔다
      const m = c.material, key = `${m.type} ${m.color.getHex()} ${m.opacity}`;
      if (!same.has(key)) same.set(key, []);
      same.get(key).push(c);
    }
    for (const list of same.values()) {
      if (list.length < 2) continue;
      const pos = [];
      list.forEach((c, i) => {
        c.updateMatrix();
        const geo = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
        geo.applyMatrix4(c.matrix); for (const v of geo.attributes.position.array) pos.push(v);
        geo.dispose(); c.geometry.dispose(); if (i) c.material.dispose(); g.remove(c);
      });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
      g.add(new T.Mesh(geo, list[0].material));
    }
  };

  // at: 생길 때의 배 { x, z, heading, speed }. wide: 화면이 좁으면 1보다 작다. 배 기준으로 +z 가 뱃머리, +x 가 왼쪽
  const make = (id, at, wide, rnd = Math.random) => {
    boot();
    const g = new T.Group(), side = rnd() < 0.5 ? 1 : -1, parts = [];
    // 빠르게 달릴 때는 떠오르기 전에 지나치지 않게 더 앞에 둔다
    const lead = Math.max(0, at.speed || 0) * 4;
    const near = Math.max(wide, 0.75), sn = Math.sin(at.heading), cs = Math.cos(at.heading);
    const toWorld = (x, z) => ({ x: at.x + x * cs + z * sn, z: at.z - x * sn + z * cs });
    const piece = (o, x, z, extra = {}) => { g.add(o); o.rotation.order = 'YXZ'; const p = { o, x, z, ...extra }; parts.push(p); return p; };
    const splash = r => { const s = new T.Group(); ring(s, 0, 0, r); drops(s, 0, 0, 9, r * 0.9, 0.15); g.add(s); return s; };
    const foam = (p, r) => { const s = new T.Group(); ring(s, 0, 0, r); g.add(s); p.foam = s; };
    let follow = false, anchor = toWorld(0, 0);
    if (id === 'fish') { follow = true; [[4.2, 0], [5.4, -2.4], [3.6, 2.6], [-4.4, -1.2], [-3.8, 2], [5.8, 3.6]].forEach(([x, z], i) => piece(fish([0x3f8fc0, 0xf08a40, 0x6ab0a0][i % 3]), x * near, z, { off: i * 0.37, high: 1.6, size: 1.3, splash: splash(0.8) })); }
    if (id === 'dolphin') { follow = true; [[5.6, 0, 1.1], [7.6, 4, 0.9], [-6, 2, 1]].forEach(([x, z, k], i) => piece(dolphin(), x * near, z, { off: i * 0.41, high: 3, size: k, splash: splash(1.3) })); }
    if (id === 'jelly') { follow = true; piece(jelly(), 7 * near, 6, { off: 0, size: 1.15 }); piece(jelly(), -6 * near, 3, { off: 2, size: 0.9 }); }
    if (id === 'gull') { follow = true; piece(bird(), 0, 0, { size: 1.5 }); }
    if (id === 'turtle') { foam(piece(turtle(), side * 9 * Math.max(wide, 0.9), 16 + lead, { size: 1.4 }), 2.4); foam(piece(turtle(), side * 13 * Math.max(wide, 0.8), 21 + lead, { size: 0.9 }), 1.5); }
    if (id === 'penguin') foam(piece(penguin(), side * 13 * wide, 24 + lead, { size: 1.2 }), 3);
    if (id === 'crate') { const p = piece(crate(), side * 9 * Math.max(wide, 0.65), 16 + lead * 1.5, { size: 1.6 }); foam(p, 2);
      for (let i = 0; i < 3; i++) lit(p.o, new T.OctahedronGeometry(0.11), 0xfff2a0, (i - 1) * 0.5, 1.5 + (i % 2) * 0.35, 0); }
    if (id === 'whale') foam(piece(whale(), side * 24 * wide, 40 + lead, { size: 1.25 }), 8);
    if (id === 'lantern') { follow = true; piece(lanterns(), 0, 0, { size: 1 }); }
    if (id === 'rainbow') { follow = true; const p = piece(rainbow(), 0, 120, { size: wide }); p.o.scale.setScalar(Math.max(wide, 0.7)); }
    if (id === 'star') { follow = true; piece(star(), 6 * side * wide, 90, { size: 1 }); }
    // 배를 따라다니지 않는 것은 생긴 자리를 기준으로 둔다
    const spots = follow ? [] : parts.map(p => toWorld(p.x, p.z));
    merge(g);
    let ctxDt = 0;
    const mats = []; if (id === 'rainbow' || id === 'star' || id === 'lantern') g.traverse(o => { if (o.material) { o.material.transparent = true; mats.push([o.material, o.material.opacity]); } });

    // ctx: t, age, dur, boat, water(x, z), open(x, z), perch(out)
    const update = ({ t, age, dur, boat, water, open, perch }) => {
      const k = ease(Math.min(age / 2.5, (dur - age) / 2.5));
      const bs = Math.sin(boat.heading), bc = Math.cos(boat.heading);
      const byBoat = (x, z) => ({ x: boat.x + x * bc + z * bs, z: boat.z - x * bs + z * bc });
      parts.forEach((p, i) => {
        const o = p.o;
        // 배에 받혀 밀려나고 까딱거린다
        if (p.hit !== undefined) { p.hit += ctxDt; const d = Math.exp(-ctxDt * 1.4), x = spots[i].x + p.vx * ctxDt, z = spots[i].z + p.vz * ctxDt; if (open(x, z)) { spots[i].x = x; spots[i].z = z; } p.vx *= d; p.vz *= d; }
        if (id === 'fish' || id === 'dolphin') {
          const w = byBoat(p.x, p.z), q = ((t * (id === 'fish' ? 0.7 : 0.45) + p.off) % 1) / 0.55, up = q < 1;
          o.position.set(w.x, water(w.x, w.z) + (up ? Math.sin(q * Math.PI) * p.high * k - 0.5 : -3), w.z);
          o.rotation.set(up ? -Math.cos(q * Math.PI) * 0.9 : 0, boat.heading, 0); o.scale.setScalar(p.size);
          o.visible = k > 0.05 && open(w.x, w.z);
          p.splash.position.set(w.x, water(w.x, w.z), w.z); p.splash.visible = o.visible && (q < 0.2 || (q > 0.8 && q < 1.25));
        } else if (id === 'jelly') {
          const w = byBoat(p.x, p.z);
          o.position.set(w.x, water(w.x, w.z) - 1.2 + k * 1.2 + Math.sin(t * 1.3 + p.off) * 0.25, w.z); o.rotation.set(0, boat.heading + Math.sin(t * 0.2 + p.off) * 0.4, 0); o.scale.setScalar(p.size); o.visible = open(w.x, w.z);
        } else if (id === 'gull') {
          // 날아와 돛에 앉았다가 날아간다
          const seat = perch(new T.Vector3()), gone = 1 - ease(Math.min(age / 2.5, (dur - age) / 2.5));
          o.position.set(seat.x + side * gone * 14 * bc, seat.y + gone * 8, seat.z - side * gone * 14 * bs);
          o.rotation.set(0, boat.heading + (gone > 0.05 ? -side * Math.PI / 2 * (age < dur / 2 ? 1 : -1) : 1.9), 0); o.scale.setScalar(p.size);
          o.children.forEach(c => { if (c.userData.wing) { c.rotation.z = gone > 0.05 ? c.userData.wing * (1.1 + Math.sin(t * 16) * 0.8) : 0; c.position.x = c.userData.wing * (gone > 0.05 ? 0.42 : 0.22); } });
        } else if (id === 'lantern') {
          // 배를 따라 떠가며 천천히 돌고 올라간다
          o.position.set(boat.x, water(boat.x, boat.z) + age * 0.25 - (1 - k) * 2, boat.z); o.rotation.set(0, at.heading + age * 0.015, 0); o.scale.setScalar(p.size);
          mats.forEach(([m, full]) => { const j = m.userData.twinkle; m.opacity = full * k * (j === undefined ? 1 : 0.68 + 0.32 * Math.sin(t * 3.2 + j * 2.1)); });
        } else if (id === 'rainbow' || id === 'star') {
          // 하늘의 것은 뱃머리를 돌려도 처음 보인 방향에 남는다
          const x = boat.x + p.x * cs + p.z * sn, z = boat.z - p.x * sn + p.z * cs;
          o.rotation.set(0, at.heading, 0);
          if (id === 'rainbow') o.position.set(x, -4 * o.scale.y, z);
          else { const q = (age % 4) / 1.4; o.visible = q < 1; o.position.set(x + (8 - q * 22) * cs, 34 - q * 10.5, z - (8 - q * 22) * sn); }
          mats.forEach(([m, full]) => { m.opacity = full * k; });
        } else {
          const s = spots[i];
          if (id === 'turtle' || id === 'penguin') { const v = id === 'turtle' ? 1.2 : 0.6; s.x -= cs * side * v * ctxDt; s.z += sn * side * v * ctxDt; } // 천천히 가로질러 지나간다
          const h = water(s.x, s.z), sink = (1 - k) * (id === 'whale' ? 5 : 3);
          let y = h + (id === 'whale' ? 1 : id === 'penguin' ? 0.1 : id === 'crate' ? 0.1 : 0.15) - sink;
          o.position.set(s.x, y, s.z); o.scale.setScalar(p.size);
          o.rotation.set(id === 'crate' ? Math.sin(t * 1.4) * 0.08 : 0, at.heading + (id === 'whale' ? -side * 1.9 : id === 'turtle' ? -side * 1.5 : id === 'penguin' ? Math.PI - side * 0.5 : side * 0.5), id === 'crate' ? Math.sin(t * 1.1) * 0.08 : 0);
          o.visible = open(s.x, s.z);
          p.solid = o.visible && k > 0.6;
          if (p.hit !== undefined) { const w = Math.exp(-p.hit * 1.6) * Math.sin(p.hit * 12); if (id === 'whale') o.position.y -= Math.exp(-p.hit) * Math.sin(Math.min(Math.PI, p.hit * 2)) * 1.2; else { o.rotation.z += w * 0.45; o.rotation.x = w * 0.25; o.position.y += Math.abs(w) * 0.5; } if (id === 'turtle') { p.yaw = (p.yaw || 0) + p.spin * ctxDt * 2 * Math.exp(-p.hit * 2); o.rotation.y += p.yaw; } } // 돈 만큼은 남겨 두어 다시 받혀도 튀지 않는다
          mats.forEach(([m, full]) => { m.opacity = full * k; });
          if (p.foam) { p.foam.position.set(s.x, h, s.z); p.foam.visible = o.visible && k > 0.5; }
          if (id === 'whale') o.children.forEach(c => { if (c.userData.spout) c.visible = k > 0.9 && (age % 5 < 2.2 || p.hit < 2.5); }); // 받히면 놀라서 물을 뿜는다
        }
      });
    };
    // 터치할 수 있는 것: 갈매기와 상자
    const target = id === 'gull' || id === 'crate' ? parts[0].o : null;
    let prev = null;
    // 배가 부딪힐 수 있는 것: 원 모양 덩어리들. heading 은 고래처럼 긴 것에 쓴다
    const SHAPE = { whale: [[-7.8, 1], [-5.5, 1.6], [-1.5, 3], [2, 3], [4, 1.5]], turtle: [[0.2, 1.3]], penguin: [[0, 2]], crate: [[0, 0.8]] };
    const solids = () => !SHAPE[id] ? [] : parts.map((p, i) => p.solid && { i, x: spots[i].x, z: spots[i].z, heading: p.o.rotation.y, parts: SHAPE[id].map(([d, r]) => [d * p.size, r * p.size]) }).filter(Boolean);
    // 밀어낸다. 고래는 너무 커서 밀리지 않는다
    // 밀려난 자리가 섬에 가까우면 옮기지 않는다
    const shift = (i, push, open) => { const x = spots[i].x + push.x, z = spots[i].z + push.z; if (!open || open(x, z)) { spots[i].x = x; spots[i].z = z; } };
    const knock = (i, push, nx, nz, power, open) => {
      const p = parts[i]; p.hit = 0; p.spin = Math.random() < 0.5 ? 1.2 : -1.2;
      const v = id === 'whale' ? 0 : 2 + power * 5; p.vx = nx * v; p.vz = nz * v;
      if (id !== 'whale') shift(i, push, open);
    };
    return { id, group: g, target, spots, solids, knock, shift, update: c => { ctxDt = prev === null ? 0 : c.t - prev; prev = c.t; update(c); }, dispose: () => free(g) };
  };
  return { LIST, GAP, DUR, plan, make };
})();
if (typeof module !== 'undefined') module.exports = SeaEvents;
