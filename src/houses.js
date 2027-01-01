// 주민의 집: 섬마다 다른 모양
const Houses = (() => {
  // [섬 번호, 벽 모양, 벽 색, 지붕 모양, 지붕 색, 장식]
  const KIND = [
    [0, 'box', 0xf7f3ea, 'gable', 0x27476e, 'round'], [1, 'log', 0x8a5a34, 'gable', 0x35603a, 'chimney'],
    [2, 'box', 0xe8d5ae, 'thatch', 0xd1a24e, 'jar'], [3, 'round', 0x9b968d, 'cone', 0x5c5a56, 'stones'],
    [4, 'box', 0xfbdfe6, 'gable', 0xe2607d, 'flowers'], [5, 'box', 0x6b5750, 'gable', 0xc8442f, 'chimney'],
    [7, 'stilt', 0xdfe8ee, 'gable', 0x3f7fae, 'ring'], [8, 'log', 0xa8503c, 'snow', 0xf7fbff, 'chimney'],
    [9, 'stilt', 0xc9b46a, 'cone', 0x6f9a4a, 'bamboo'], [10, 'box', 0xf1e6cc, 'tile', 0x4a5058, 'jar'],
    [11, 'log', 0xb08050, 'thatch', 0x7a9a3f, 'barrel'], [12, 'box', 0xe2bd82, 'dome', 0xf1dcae, 'awning'],
    [13, 'round', 0xfaf0dc, 'mush', 0xd8413f, 'round'], [14, 'log', 0x9a7a55, 'gable', 0x2a8f94, 'wheel'],
    [16], [17], [18], [19], [20], [21], [22], [23], // 새 섬의 집 모양은 newlands.js
    [24], [25], [26], [27], [28], [29], [30], [31],
  ];
  const make = (i, n = 0) => {
    if (typeof Newlands !== 'undefined' && i >= Newlands.BASE) {
      const home = Newlands.house(i - Newlands.BASE), look = n && typeof Farlands !== 'undefined' && Farlands.LOOK[i];
      if (look) { // 둘째 집부터는 문 옆에 주인 옷 색의 깃발을 세운다
        const T = THREE, { add, lambert: L } = World, [top, , , , hat] = look[n - 1];
        add(home, new T.CylinderGeometry(0.07, 0.07, 3.6, 8), L(0x6a4a30), -2.4, 1.8, 2.1);
        add(home, new T.BoxGeometry(1.1, 0.65, 0.06), L(top), -1.82, 3.2, 2.1);
        add(home, new T.BoxGeometry(1.1, 0.16, 0.07), L(hat), -1.82, 3.2, 2.1);
      }
      return home;
    }
    const k = KIND.find(q => q[0] === i); if (!k) return null;
    const [, wall, wc, roof, rc, deco] = k, T = THREE, { add, lambert: L } = World, g = new T.Group();
    const box = (c, w, h, d, x, y, z, ry = 0, rz = 0) => add(g, new T.BoxGeometry(w, h, d), L(c), x, y, z, m => { m.rotation.set(0, ry, rz); });
    const cyl = (c, r0, r1, h, x, y, z, n = 10, rx = 0, rz = 0) => add(g, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => { m.rotation.set(rx, 0, rz); });
    const base = wall === 'stilt' ? 0.9 : 0, H = 2.6;
    box(0x8b8279, 3.7, 2, 3, 0, -0.95, 0); // 비탈에서도 뜨지 않게 하는 받침
    if (wall === 'stilt') { for (const a of [-1.5, 1.5]) for (const b of [-1.2, 1.2]) cyl(0x7a5232, 0.14, 0.14, 1.1, a, 0.5, b); box(0x8a6238, 4, 0.2, 3.4, 0, 0.95, 0); }
    if (wall === 'round') cyl(wc, 1.9, 2, H, 0, H / 2, 0, 14);
    else if (wall === 'log') { for (let j = 0; j < 6; j++) { cyl(wc, 0.24, 0.24, 3.8, 0, base + 0.24 + j * 0.44, 1.35, 8, 0, Math.PI / 2); cyl(wc, 0.24, 0.24, 3.8, 0, base + 0.24 + j * 0.44, -1.35, 8, 0, Math.PI / 2); } box(wc, 3.3, H, 2.6, 0, base + H / 2, 0); }
    else box(wc, 3.6, H, 2.9, 0, base + H / 2, 0);
    const front = wall === 'round' ? 1.98 : wall === 'log' ? 1.62 : 1.47, top = base + H;
    g.userData.door = [-0.5, base + 1.75, front + 0.1]; // 문 바로 위
    box(0x5a3a22, 0.95, 1.6, 0.1, -0.5, base + 0.8, front); box(0xffe2a0, 0.8, 0.8, 0.1, 0.95, base + 1.5, front); box(0x5a3a22, 0.08, 0.8, 0.12, 0.95, base + 1.5, front); box(0x5a3a22, 0.8, 0.08, 0.12, 0.95, base + 1.5, front);
    const gable = (c, rise = 1.5) => { const s = Math.atan2(rise, 2.1), len = Math.hypot(2.1, rise) + 0.3; for (const sg of [-1, 1]) box(c, len, 0.22, 3.7, sg * 1.05, top + rise / 2, 0, 0, -sg * s); const tri = new T.Shape(); tri.moveTo(-1.8, 0); tri.lineTo(1.8, 0); tri.lineTo(0, rise - 0.15); for (const z of [1.4, -1.4]) add(g, new T.ShapeGeometry(tri), new T.MeshLambertMaterial({ color: wc, side: T.DoubleSide }), 0, top, z); };
    if (roof === 'gable') gable(rc);
    else if (roof === 'snow') { gable(0x8a3f30); for (const sg of [-1, 1]) box(rc, 2.5, 0.2, 3.9, sg * 1.05, top + 0.95, 0, 0, -sg * Math.atan2(1.5, 2.1)); }
    else if (roof === 'thatch') add(g, new T.SphereGeometry(2.8, 14, 8, 0, 6.3, 0, 1.5), L(rc), 0, top - 0.25, 0, m => { m.scale.set(1.05, 0.62, 0.95); });
    else if (roof === 'cone') add(g, new T.ConeGeometry(2.8, 2.2, 14), L(rc), 0, top + 1.05, 0);
    else if (roof === 'tile') { add(g, new T.ConeGeometry(3.3, 1.5, 4), L(rc), 0, top + 0.72, 0, m => { m.rotation.y = 0.785; m.scale.set(1.08, 1, 0.92); }); box(0x333940, 2.2, 0.28, 0.35, 0, top + 1.45, 0); }
    else if (roof === 'dome') { box(wc, 4, 0.3, 3.3, 0, top + 0.15, 0); add(g, new T.SphereGeometry(1.3, 14, 8, 0, 6.3, 0, 1.57), L(rc), 0, top + 0.3, 0); }
    else if (roof === 'mush') { add(g, new T.SphereGeometry(3, 16, 8, 0, 6.3, 0, 1.6), L(rc), 0, top - 0.3, 0, m => { m.scale.y = 0.68; }); for (let j = 0; j < 8; j++) add(g, new T.SphereGeometry(0.3, 8, 6), L(0xffffff), Math.cos(j * 0.8) * 2, top + 1.2 + (j % 2) * 0.35, Math.sin(j * 0.8) * 2); }
    if (deco === 'chimney') { box(0x7a6a62, 0.55, 1.6, 0.55, 1.1, top + 1.1, -0.6); add(g, new T.SphereGeometry(0.35, 8, 6), L(0xeeeeee), 1.2, top + 2.3, -0.6); }
    else if (deco === 'round') add(g, new T.TorusGeometry(0.4, 0.09, 8, 16), L(0x5a3a22), 0.95, base + 1.5, front + 0.06);
    else if (deco === 'jar') for (const [x, s] of [[2.3, 1], [2.9, 0.7]]) add(g, new T.SphereGeometry(0.45 * s, 10, 8), L(0x7a4a32), x, 0.45 * s, 1);
    else if (deco === 'stones') for (let j = 0; j < 4; j++) add(g, new T.DodecahedronGeometry(0.42 - j * 0.07), L(0x8b8279), 2.5, 0.3 + j * 0.5, 0.9);
    else if (deco === 'flowers') for (let j = 0; j < 9; j++) add(g, new T.SphereGeometry(0.17, 8, 6), L([0xf25f7a, 0xfff2a8, 0xffffff][j % 3]), -2.2 + j * 0.55, 0.2, front + 0.35);
    else if (deco === 'ring') { add(g, new T.TorusGeometry(0.4, 0.13, 8, 16), L(0xd8412f), -1.45, base + 1.7, front + 0.05); for (let j = 0; j < 3; j++) box(0x8a6238, 1, 0.18, 0.3, -0.5, 0.2 + j * 0.3, 2.4 - j * 0.3); }
    else if (deco === 'bamboo') { for (const x of [2.3, 2.7, 3]) cyl(0x8fae4a, 0.11, 0.11, 3 + x % 1, x, 1.6, 0, 7); for (let j = 0; j < 3; j++) box(0x8a6238, 1, 0.18, 0.3, -0.5, 0.2 + j * 0.3, 2.4 - j * 0.3); }
    else if (deco === 'barrel') { cyl(0x8a5a34, 0.45, 0.45, 1, 2.4, 0.5, 0.9); cyl(0x3a3a3a, 0.47, 0.47, 0.1, 2.4, 0.75, 0.9); }
    else if (deco === 'awning') { box(0x2a9aa8, 1.8, 0.1, 1.1, -0.5, 2.05, front + 0.5); for (const x of [-1.3, 0.3]) cyl(0x7a5232, 0.06, 0.06, 2, x, 1, front + 1); }
    else if (deco === 'wheel') { add(g, new T.TorusGeometry(1.1, 0.14, 8, 18), L(0x6b4a2a), 2.15, 1.1, 0, m => { m.rotation.y = Math.PI / 2; }); for (let j = 0; j < 4; j++) add(g, new T.BoxGeometry(0.15, 2.2, 0.15), L(0x6b4a2a), 2.15, 1.1, 0, m => { m.rotation.x = j * 0.785; }); }
    return g;
  };
  // 섬마다 집 앞(문) 위치
  const fronts = new Map();
  const doors = i => fronts.get(i) || [];
  // 섬 둘레를 돌며 나무, 바위, 건물과 떨어진 평지를 고른다. 난수를 쓰지 않는다.
  const spots = (s, n, height, inland, blocked) => {
    const out = [];
    for (const [gap, slope] of [[5, 0.9], [3.5, 0.9], [2.5, 0.9], [3.5, 1.8], [2.5, 1.8], [1.2, 1.8]]) for (let i = 0; i < 300 && out.length < n; i++) {
      const a = s.i * 1.3 + i * 2.399, r = s.r * (0.25 + (i % 13) * 0.05), x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r, e = inland(s, x, z), y = height(s, x, z);
      if (e < 0.2 || y < 1.2) continue;
      if ([[3, 0], [-3, 0], [0, 3], [0, -3]].some(([dx, dz]) => Math.abs(height(s, x + dx, z + dz) - y) > slope)) continue;
      if (s.kind === 'lotus' && Math.hypot(x - s.x, z - s.z) > s.r * 0.46) continue; // 가운데 섬에만 짓는다
      if (s.kind === 'falls' && Math.abs(x - s.x) < 12 && z < s.z) continue;
      if (s.kind === 'arch' && Math.abs(z - s.z) < 9 && Math.abs(x - s.x) < 24) continue;
      if (blocked.some(o => Math.hypot(o.x - x, o.z - z) < o.r + gap) || out.some(o => Math.hypot(o.x - x, o.z - z) < 10)) continue;
      out.push({ x, y, z });
    }
    return out;
  };
  const place = (G, s, from, trunks, rocks) => {
    const n = typeof Villagers !== 'undefined' && Villagers.of(s.i) ? Villagers.of(s.i)[1] : 0;
    if (!n) return;
    const blocked = [
      ...trunks.map(t => ({ x: t[0], z: t[2], r: t[3] })), ...rocks.map(t => ({ x: t[0], z: t[2], r: Math.max(t[3], t[5]) })),
      ...G.children.slice(from).filter(o => o.isGroup || o.isMesh).map(o => ({ x: o.position.x, z: o.position.z, r: o.userData.r || (o.isGroup ? 5 : 2) })),
    ];
    fronts.set(s.i, spots(s, n, World.smoothGround, World.inland, blocked).map((p, k) => {
      p.y = World.ground(s, p.x, p.z);
      // 문은 물가 쪽을 본다
      const g = make(s.i, k), turn = Math.atan2(p.x - s.x, p.z - s.z);
      g.position.set(p.x, p.y - 0.15, p.z); g.rotation.y = turn; g.userData.r = 2.8; G.add(g);
      const [u, up, v] = g.userData.door, c = Math.cos(turn), n = Math.sin(turn);
      return { x: p.x + n * 3.6, z: p.z + c * 3.6, tag: { x: p.x + u * c + v * n, y: p.y - 0.15 + up, z: p.z - u * n + v * c } };
    }));
  };
  return { KIND, make, place, spots, doors };
})();
if (typeof module !== 'undefined') module.exports = Houses;
