// 집 안: 섬마다 벽, 이불, 살림이 다르다. 앞과 오른쪽 벽은 잘라서 안이 보이게 한다.
const Rooms = (() => {
  // [벽, 바닥, 이불·방석, 깔개]. 모래톱섬(6)과 옛터섬(15)에는 집이 없다.
  const STYLE = {
    0: [0xe4e9ec, 0x8a7256, 0x27476e, 0xf2e6c4], 1: [0x8a6238, 0x6f4f30, 0x35603a, 0xb9c98a],
    2: [0xead9b0, 0xb98a52, 0xc4623f, 0xd9b56a], 3: [0x97928a, 0x6e6257, 0x8a5a34, 0xb8ad98],
    4: [0xfbe3e8, 0xc99a6a, 0xe2607d, 0xfff2a8], 5: [0x6b5048, 0x4f3a30, 0xc8442f, 0xe08a3c],
    7: [0xd5e6ee, 0x9a8260, 0x3f7fae, 0xffffff], 8: [0x8e4a3a, 0x8a6a4c, 0x4a78b0, 0xf2f2ee],
    9: [0xc9b46a, 0x8f9a5a, 0x3f5d52, 0xe8dfae], 10: [0xf1e6cc, 0x8a5434, 0xb83a28, 0xe08a2c],
    11: [0x9b7048, 0x6f4a2c, 0x2d2d33, 0xb83a28], 12: [0xe2bd82, 0xb8874e, 0x2a7f8a, 0xc4623f],
    13: [0xfaf0dc, 0x9a7a62, 0x7b5aa6, 0xd8413f], 14: [0x9fc7c4, 0x7a6248, 0x2a8f94, 0xbfe3e8],
  };
  // 걸을 수 있는 곳: 벽 안쪽에서 침대, 상, 오른쪽 살림을 뺀다
  const START = { x: -0.7, z: 2.6 }, HOST = { x: 2.0, z: -1.4 }, DOOR = 2.8;
  const canStand = (x, z) => x >= -4.1 && x <= 4.2 && z >= -3.6 && z <= 3.6 &&
    !(x < -1.7 && z < -0.3) && Math.hypot(x - 0.4, z - 0.2) > 1.4 && !(x > 2.55 && z < 2.3) && !(x > 1.9 && z < -2.4);
  // 살림을 돌아가는 길. 갈 수 없는 곳을 눌렀으면 가장 가까운 데까지 간다.
  const STEP = 0.25;
  const path = (from, to, can = canStand) => {
    const at = (i, j) => ({ x: from.x + i * STEP, z: from.z + j * STEP });
    const seen = new Map([['0,0', null]]), queue = [[0, 0]], far = (i, j) => Math.hypot(from.x + i * STEP - to.x, from.z + j * STEP - to.z);
    let best = [0, 0];
    for (let n = 0; n < queue.length; n++) {
      const [i, j] = queue[n];
      if (far(i, j) < far(...best)) best = [i, j];
      if (far(...best) < STEP * 0.75) break;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const a = i + di, b = j + dj, key = `${a},${b}`, p = at(a, b);
        if (!seen.has(key) && can(p.x, p.z)) { seen.set(key, [i, j]); queue.push([a, b]); }
      }
    }
    const out = [];
    for (let c = best; c && (c[0] || c[1]); c = seen.get(`${c[0]},${c[1]}`)) out.unshift(at(...c));
    if (can(to.x, to.z) && far(...best) < STEP) out.push({ x: to.x, z: to.z });
    return out;
  };
  // 문 앞에 서 있으면 몇 번째 집인지, 아니면 -1
  const doorAt = (doors, p) => {
    let best = -1, near = DOOR;
    doors.forEach((d, k) => { const r = Math.hypot(d.x - p.x, d.z - p.z); if (r < near) { near = r; best = k; } });
    return best;
  };

  const make = (i, night) => {
    const T = THREE, { add, lambert } = World, g = new T.Group(), mats = new Map();
    const L = c => { if (!mats.has(c)) mats.set(c, lambert(c)); return mats.get(c); };
    const box = (c, w, h, d, x, y, z, rx = 0) => add(g, new T.BoxGeometry(w, h, d), L(c), x, y, z, m => { m.rotation.x = rx; });
    const cyl = (c, r0, r1, h, x, y, z, n = 14, rz = 0, rx = 0) => add(g, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => { m.rotation.set(rx, 0, rz); });
    const ball = (c, r, x, y, z, sy = 1) => add(g, new T.SphereGeometry(r, 14, 10), L(c), x, y, z, m => { m.scale.y = sy; });
    const cone = (c, r, h, x, y, z, n = 10) => add(g, new T.ConeGeometry(r, h, n), L(c), x, y, z);
    const ring = (c, r, t, x, y, z) => add(g, new T.TorusGeometry(r, t, 8, 18), L(c), x, y, z, m => { m.rotation.y = Math.PI / 2; });
    const glow = (c, r, x, y, z) => add(g, new T.SphereGeometry(r, 12, 9), new T.MeshBasicMaterial({ color: c }), x, y, z);
    const [wall, floor, quilt, rug] = STYLE[i];
    const W = 9, H = 4.2, WOOD = 0x6b4526, W2 = 0x8a5a34;
    const light = new T.Color(floor).multiplyScalar(1.12).getHex();
    for (let j = 0; j < 9; j++) box(j % 2 ? floor : light, 1, 0.2, 8, -4 + j, -0.1, 0);
    box(wall, W, H, 0.3, 0, H / 2, -4.15); box(wall, 0.3, H, 8, -4.65, H / 2, 0);
    for (const x of [-4.4, 0, 4.4]) box(WOOD, 0.22, H, 0.22, x, H / 2, -3.95);
    box(WOOD, W, 0.25, 0.3, 0, H - 0.12, -3.9); box(WOOD, 0.3, 0.25, 8, -4.4, H - 0.12, 0);
    // 창: 밤에는 어둡게
    box(WOOD, 2, 1.6, 0.12, 2, 2.35, -3.95); add(g, new T.PlaneGeometry(1.72, 1.34), new T.MeshBasicMaterial({ color: night ? 0x1c2a4a : 0x9fd4f2 }), 2, 2.35, -3.88);
    box(night ? 0x14324a : 0x2a7f8a, 1.72, 0.38, 0.02, 2, 1.87, -3.87); box(WOOD, 0.08, 1.4, 0.05, 2, 2.35, -3.84); box(WOOD, 1.8, 0.08, 0.05, 2, 2.35, -3.84);
    // 침대
    box(0x7a5232, 2.2, 0.55, 3.2, -3.2, 0.28, -2.2); box(0xf7f3ea, 2, 0.25, 3, -3.2, 0.68, -2.2); box(quilt, 2.06, 0.28, 2.1, -3.2, 0.72, -1.75); box(0xffffff, 1.4, 0.28, 0.6, -3.2, 0.92, -3.35); box(0x7a5232, 2.2, 1.2, 0.18, -3.2, 0.75, -3.85);
    // 깔개, 상, 방석
    cyl(rug, 2.1, 2.1, 0.05, 0.4, 0.03, 0.2, 28); cyl(W2, 1.05, 1.05, 0.14, 0.4, 0.72, 0.2, 20);
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) cyl(WOOD, 0.08, 0.08, 0.65, 0.4 + dx, 0.34, 0.2 + dz, 8);
    for (const [dx, dz, c] of [[-0.4, 0, 0xf7f3ea], [0.35, -0.3, 0xf7f3ea], [0.25, 0.4, 0x6f9a4a]]) { cyl(c, 0.24, 0.16, 0.16, 0.4 + dx, 0.88, 0.2 + dz); ball(0xe0a040, 0.12, 0.4 + dx, 0.97, 0.2 + dz, 0.6); }
    for (const [x, z] of [[-1.3, 0.7], [2.1, 0.5]]) cyl(quilt, 0.55, 0.55, 0.18, x, 0.12, z, 18);
    // 선반과 등불
    for (const y of [1.55, 2.35]) box(WOOD, 2.2, 0.1, 0.5, -1, y, -3.75);
    for (let j = 0; j < 4; j++) { ball([0x7a4a32, 0x9c6a42, 0xd9d0c0, 0x5d7a3f][j], 0.22, -1.8 + j * 0.52, 1.82, -3.72, 1.15); box([0xc4623f, 0x3f6e9a, 0xf2c14e, 0x5d7a3f][j], 0.18, 0.55, 0.3, -1.6 + j * 0.24, 2.68, -3.75); }
    cyl(0x333333, 0.02, 0.02, 0.9, 0.4, 3.75, -0.8, 6); glow(0xffdf8a, 0.28, 0.4, 3.15, -0.8); cyl(WOOD, 0.34, 0.34, 0.07, 0.4, 3.45, -0.8);

    // ---- 섬마다 다른 살림 (오른쪽 x 3~4, 왼쪽 벽 x -4.45, 뒤쪽 오른편 z -3.3) ----
    const barrel = (x, z, s = 1) => { cyl(W2, 0.5 * s, 0.5 * s, 1.2 * s, x, 0.6 * s, z); for (const y of [0.3, 0.95]) cyl(0x3a3a3a, 0.52 * s, 0.52 * s, 0.09, x, y * s, z); };
    const jar = (c, x, z, s) => { ball(c, 0.62 * s, x, 0.62 * s, z, 1.1); cyl(0x55301f, 0.36 * s, 0.36 * s, 0.14, x, 1.3 * s, z); };
    const pot = (x, z, leaf, flower) => { cyl(0xb0603a, 0.34, 0.26, 0.5, x, 0.25, z); ball(leaf, 0.42, x, 0.75, z, 0.9); if (flower) for (let j = 0; j < 5; j++) ball(flower, 0.11, x + Math.cos(j * 1.26) * 0.3, 0.98, z + Math.sin(j * 1.26) * 0.3); };
    const chest = (c, x, z) => { box(c, 1.5, 0.75, 1, x, 0.38, z); cyl(c, 0.5, 0.5, 1.5, x, 0.75, z, 14, Math.PI / 2); for (const dx of [-0.5, 0.5]) box(0xf2c14e, 0.14, 0.8, 1.04, x + dx, 0.4, z); };
    const stove = () => { cyl(0x33333a, 0.6, 0.66, 1.2, 3.3, 0.6, -3.1); cyl(0x33333a, 0.18, 0.18, 3.2, 3.3, 2.7, -3.3, 10); box(0x222226, 0.6, 0.45, 0.08, 3.3, 0.6, -2.46); glow(0xff8a30, 0.2, 3.3, 0.58, -2.46); };
    const logs = () => { for (let j = 0; j < 6; j++) cyl(W2, 0.17, 0.17, 1, 3.8, 0.18 + (j > 2 ? 0.32 : 0), -1.5 + (j % 3) * 0.36, 8, Math.PI / 2); };
    const hang = c => { for (let j = 0; j < 3; j++) { box(c, 0.42, 0.5, 0.35, -4.3, 2.6, -0.6 + j * 0.9); cyl(0xd9c08a, 0.02, 0.02, 0.6, -4.3, 3.1, -0.6 + j * 0.9, 6); } };
    const board = (c, w, h) => box(c, 0.06, h, w, -4.46, 2.4, 0.6);
    const hearth = () => { box(0xa9927a, 1.9, 1, 1.1, 3.3, 0.5, -3.35); glow(0xff8a30, 0.26, 3.3, 0.35, -2.78); ball(0x2c2c30, 0.6, 3.3, 1.1, -3.35, 0.6); cyl(0x3a3a3e, 0.68, 0.68, 0.08, 3.3, 1.35, -3.35, 18); };
    ({
      0: () => { // 등대: 해도, 망원경, 등불, 구명 튜브
        board(0xf2e6c4, 2, 1.4); for (let j = 0; j < 5; j++) box(0x3f7fae, 0.02, 0.08, 0.3, -4.42, 2 + j * 0.2, 0.1 + j * 0.25);
        for (const a of [-0.3, 0.3]) cyl(WOOD, 0.05, 0.05, 1.5, 3.5 + a, 0.7, -0.4, 6, a * 0.5); cyl(0xc8a040, 0.14, 0.2, 1.3, 3.5, 1.55, -0.4, 12, 0, -1.2);
        cyl(0x27476e, 0.42, 0.42, 0.2, 3.4, 0.1, -3.2); glow(0xffe9a0, 0.3, 3.4, 0.55, -3.2); cone(0x27476e, 0.42, 0.35, 3.4, 1, -3.2);
        ring(0xd8412f, 0.5, 0.16, -4.45, 2.3, -1.4); barrel(3.7, 1.3, 0.8);
      },
      1: () => { // 솔: 장작, 난로, 솔방울 바구니, 작은 소나무
        stove(); logs(); cyl(0xc9a06a, 0.45, 0.35, 0.35, 3.5, 0.18, 0.3); for (let j = 0; j < 6; j++) cone(0x6b4526, 0.13, 0.28, 3.3 + (j % 3) * 0.2, 0.46, 0.2 + (j > 2 ? 0.2 : 0));
        cyl(0xb0603a, 0.3, 0.24, 0.45, 3.6, 0.23, 1.5); for (let j = 0; j < 3; j++) cone(0x35603a, 0.55 - j * 0.12, 0.6, 3.6, 0.8 + j * 0.34, 1.5);
        for (let j = 0; j < 2; j++) cone(0x35603a, 0.3, 0.7, -4.3, 2.5, 0.2 + j * 1);
      },
      2: () => { hearth(); jar(0x6e3f2a, 3.8, 0.2, 1); jar(0x6e3f2a, 3.9, 1.5, 0.75); jar(0x6e3f2a, 3.2, 1.0, 0.55); hang(0xc49a55); },
      3: () => { // 문바위: 돌화로, 돌탑, 족자
        hearth(); for (const [x, z] of [[3.6, 0.2], [3.5, 1.5]]) for (let j = 0; j < 4; j++) ball(j % 2 ? 0x8b8279 : 0x9a948a, 0.45 - j * 0.08, x, 0.25 + j * 0.42, z, 0.65);
        board(0xf2ead4, 1, 2); ring(0x3a3a3a, 0.28, 0.07, -4.42, 2.5, 0.6); box(0x3a3a3a, 0.03, 0.5, 0.1, -4.42, 2, 0.6);
      },
      4: () => { // 꽃: 화분, 꽃병, 말린 꽃
        pot(3.6, -3.1, 0x5fae4a, 0xf25f7a); pot(3.7, -0.4, 0x5fae4a, 0xfff2a8); pot(3.5, 1.2, 0x5fae4a, 0xffffff);
        for (let j = 0; j < 4; j++) { cyl(0x5a7a3a, 0.03, 0.03, 0.7, -4.4, 2.6, -0.7 + j * 0.7, 6); ball([0xf25f7a, 0xfff2a8, 0xb98ae0, 0xffffff][j], 0.2, -4.35, 2.2, -0.7 + j * 0.7); }
        ball(0xf29bb2, 0.3, 0.4, 1.05, -0.2, 0.7);
      },
      5: () => { // 불뫼: 큰 화덕, 고구마, 붉은 돌
        hearth(); glow(0xff5a20, 0.34, 3.3, 1.55, -3.35); logs();
        cyl(0xc9a06a, 0.5, 0.4, 0.3, 3.4, 0.15, 1.2); for (let j = 0; j < 5; j++) ball(0x8a3a5a, 0.18, 3.2 + (j % 3) * 0.2, 0.4, 1.1 + (j > 2 ? 0.2 : 0), 0.7);
        for (let j = 0; j < 3; j++) cone(0xc8202a, 0.16, 0.5 - j * 0.1, -4.3, 1.8 + j * 0.02, j * 0.35, 6); box(WOOD, 0.4, 0.08, 1.2, -4.35, 1.5, 0.35);
      },
      7: () => { // 갈매기: 그물, 낚싯대, 물고기 통, 조개
        for (let j = 0; j < 6; j++) { box(0xd9c9a0, 0.03, 0.03, 2.2, -4.45, 1.7 + j * 0.3, 0.5); box(0xd9c9a0, 0.03, 1.8, 0.03, -4.45, 2.45, -0.5 + j * 0.4); }
        for (let j = 0; j < 3; j++) ball(0x3fae9a, 0.18, -4.35, 2 + j * 0.5, -0.2 + j * 0.6);
        cyl(WOOD, 0.03, 0.05, 3.2, 4, 1.5, -3.2, 6, 0.25); barrel(3.6, 0.2, 0.8); for (let j = 0; j < 3; j++) ball(0x8fb4c8, 0.16, 3.45 + j * 0.15, 1.05, 0.2, 0.5);
        for (let j = 0; j < 4; j++) cone(0xf2e2d0, 0.2, 0.18, 3.2 + (j % 2) * 0.4, 0.09, 1.3 + j * 0.2, 7);
      },
      8: () => { stove(); logs(); for (const z of [0, 0.8]) { ring(WOOD, 0.36, 0.05, -4.45, 2.3, z); box(0xc9a06a, 0.04, 0.05, 0.66, -4.45, 2.3, z); } for (let j = 0; j < 5; j++) ball(0xffffff, 0.09, 1.35 + j * 0.33, 1.62, -3.85, 0.7); },
      9: () => { // 대나무: 대나무 기둥, 죽순 바구니, 발
        for (let j = 0; j < 4; j++) { cyl(0x8fae4a, 0.13, 0.13, 3.6 - j * 0.3, 3.3 + j * 0.3, 1.8 - j * 0.15, -3.4, 8); }
        for (let j = 0; j < 11; j++) cyl(j % 2 ? 0xc9b46a : 0x9bb56a, 0.05, 0.05, 2.2, -4.45, 1.6 + j * 0.15, 0.5, 6, 0, Math.PI / 2);
        cyl(0xc9a06a, 0.55, 0.45, 0.45, 3.5, 0.23, 0.6); for (let j = 0; j < 4; j++) cone(0xd9c9a0, 0.18, 0.6, 3.3 + (j % 2) * 0.35, 0.7, 0.45 + (j > 1 ? 0.3 : 0), 7);
        jar(0x3f5d52, 3.8, 1.7, 0.55);
      },
      10: () => { // 단풍: 감, 단풍 액자, 찻상
        stove(); for (let j = 0; j < 8; j++) ball(0xf08a20, 0.16, -4.3, 3 - (j % 4) * 0.36, j < 4 ? 0 : 0.8); for (const z of [0, 0.8]) cyl(0xd9c08a, 0.02, 0.02, 1.8, -4.35, 2.5, z, 6);
        box(WOOD, 0.08, 1.1, 1.1, -4.44, 2.4, -1.5); for (let j = 0; j < 5; j++) ball([0xd8413f, 0xe08a2c][j % 2], 0.17, -4.38, 2.2 + (j % 3) * 0.22, -1.8 + j * 0.15, 0.6);
        jar(0x7a4a32, 3.7, 0.3, 0.8); jar(0x7a4a32, 3.6, 1.5, 0.6);
      },
      11: () => { // 야자: 보물 상자, 술통, 지도, 앵무새
        chest(0x8a5a2c, 3.3, -3.2); for (let j = 0; j < 12; j++) ball(0xffd34d, 0.11, 2.7 + (j % 6) * 0.22, 0.12, -2.5 + (j % 3) * 0.14, 0.4);
        barrel(3.85, 0.4); barrel(3.85, 1.6);
        board(0xe8d5a0, 2, 1.5); for (let j = 0; j < 6; j++) box(WOOD, 0.03, 0.1, 0.22, -4.42, 2 + j * 0.14, -0.1 + j * 0.25); box(0xc8202a, 0.03, 0.4, 0.1, -4.42, 2.8, 1.3); box(0xc8202a, 0.03, 0.1, 0.4, -4.42, 2.8, 1.3);
        ball(0x2f8a4a, 0.3, 0.3, 3, -3.7, 1.2); ball(0x2f8a4a, 0.2, 0.3, 3.45, -3.6); cyl(0xf2a52a, 0, 0.08, 0.2, 0.3, 3.42, -3.38, 8, 0, Math.PI / 2);
      },
      12: () => { // 사막: 물항아리, 양탄자, 모래시계, 유리등
        jar(0xc4823f, 3.6, -3.1, 1); jar(0xb0603a, 3.8, 0.2, 0.8); jar(0x2a7f8a, 3.5, 1.4, 0.6);
        board(0x9a2f2a, 2.2, 1.8); box(0xf2c14e, 0.03, 1.4, 1.8, -4.44, 2.4, 0.6); box(0x2a7f8a, 0.03, 1, 1.3, -4.42, 2.4, 0.6);
        cone(0xf1dcae, 0.2, 0.3, -0.2, 3.02, -3.72); cone(0xf1dcae, 0.2, -0.3, -0.2, 2.72, -3.72);
        glow(0xffc46a, 0.2, 2.9, 3.4, -2.6); cone(0xc8a040, 0.3, 0.25, 2.9, 3.68, -2.6);
      },
      13: () => { // 버섯: 버섯 의자와 빛나는 버섯
        for (const [x, z, s] of [[3.6, -3.1, 1.2], [3.7, 0.2, 0.8], [3.4, 1.5, 0.55]]) { cyl(0xfaf0dc, 0.22 * s, 0.3 * s, 0.9 * s, x, 0.45 * s, z); ball(0xd8413f, 0.7 * s, x, 0.95 * s, z, 0.55); for (let j = 0; j < 4; j++) ball(0xffffff, 0.1 * s, x + Math.cos(j * 1.6) * 0.4 * s, 1.27 * s, z + Math.sin(j * 1.6) * 0.4 * s); }
        for (let j = 0; j < 5; j++) glow([0x8fffd8, 0xbfa8ff][j % 2], 0.12, -4.3, 1.6 + (j % 3) * 0.6, -0.8 + j * 0.55);
      },
      14: () => { // 폭포: 물레, 물통, 조약돌
        ring(WOOD, 0.8, 0.09, -4.42, 2.3, 0.7); for (let j = 0; j < 4; j++) box(WOOD, 0.08, 1.6, 0.1, -4.42, 2.3, 0.7, j * 0.785);
        barrel(3.7, -0.2); cyl(0x7fd0e8, 0.45, 0.45, 0.06, 3.7, 1.22, -0.2); barrel(3.8, 1.3, 0.7);
        cyl(0x8a6238, 0.5, 0.4, 0.4, 3.4, 0.2, -3.2); for (let j = 0; j < 6; j++) ball([0x6fa8c8, 0x9ab8b0, 0xd9d0c0][j % 3], 0.17, 3.2 + (j % 3) * 0.22, 0.46, -3.3 + (j > 2 ? 0.22 : 0), 0.65);
      },
    })[i]();
    return g;
  };
  return { STYLE, START, HOST, DOOR, canStand, path, doorAt, make };
})();
if (typeof module !== 'undefined') module.exports = Rooms;
