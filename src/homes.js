// 주민의 둘째 집부터: 집마다 다른 바닥 모양, 벽, 살림
const Homes = (() => {
  const PI = Math.PI;
  const S = (at, from, motion, pose = 'stand', seat = null) => ({ at, from, motion, pose, seat, fx: null });
  const sit = (at, from, motion, x, z, dir, y = 0.02) => S(at, from, motion, 'sit', [x, y, z, dir]);
  // 벽이 지나가는 점들 (왼쪽 앞에서 오른쪽 뒤로). 바닥은 여기에 앞쪽 두 점을 이어 만든다.
  const RECT = [[-4.5, 3.9], [-4.5, -4.1], [4.5, -4.1]];
  const BAY = [[-4.5, 3.9], [-4.5, -2.4], [-2.6, -4.1], [2.6, -4.1], [4.5, -2.4]];
  const HEX = [[-3.6, 3.9], [-4.8, 0], [-2.6, -4.1], [2.6, -4.1], [4.8, -0.8]];
  const ROUND = [...Array(13)].map((_, n) => { const a = 2.35 + n * 0.33; return [+(Math.cos(a) * 4.9).toFixed(2), +(Math.sin(a) * 4.4).toFixed(2)]; });
  const SLANT = [[-4.5, 3.9], [-4.5, -2], [4.6, -4.3]];
  const NOTCH = [[-4.5, 3.9], [-4.5, -1.6], [-2.2, -1.6], [-2.2, -4.1], [4.5, -4.1]];
  const POINT = [[-4.5, 3.9], [-4.5, -0.8], [0, -4.6], [4.5, -1.2]];
  const HULL = [[-3.4, 3.9], [-4.6, 1], [-4.4, -2], [-3, -3.9], [0, -4.4], [3, -3.9], [4.6, -2]];
  const STEPS = [[-4.5, 3.9], [-4.5, -2.6], [-1.8, -2.6], [-1.8, -3.5], [1.6, -3.5], [1.6, -4.2], [4.5, -4.2]];
  const FRONT = [[4.5, 3.9]];

  // 방 하나: 이름, 벽 길, 벽 모양, 벽 높이, [바닥, 벽, 테두리], 주인 자리, 막힌 곳, 누르는 곳 셋, 살림
  const R = (name, path, style, h, colors, host, block, spots, build) =>
    ({ name, path, style, h, colors, host, block: [...block, [host[0], host[1], 0.45]], spots, build, box: [-3.9, 3.9, -3.4, 3.6] });

  // 벽 안쪽인가. 앞쪽은 발판까지 열려 있고, 벽에서는 0.3 떨어져야 한다.
  const within = (path, x, z) => {
    const poly = [...path, [4.5, 6], [path[0][0], 6]];
    let inside = false;
    for (let n = 0, m = poly.length - 1; n < poly.length; m = n++) {
      const [ax, az] = poly[n], [bx, bz] = poly[m];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
    }
    return inside && path.slice(1).every(([bx, bz], n) => {
      const [ax, az] = path[n], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - ax - dx * t, z - az - dz * t) >= 0.3;
    });
  };

  const HOMES = {
    1: [R('나무 공방', HEX, 'log', 3.6, [0x8a6a45, 0x8a6238, 0x5c3f26], [0.4, -0.8],
      [[-2.9, -2.9, -0.5, -1.6], [2, -2.2, 0.9], [-3.6, 0.6, 0.8]],
      [S([-1.7, 1.3, -2.2], [-1.6, -0.8], 'touch'), S([2, 1.2, -2.2], [1.2, -1.2], 'turn'), S([-3.4, 1.2, 0.6], [-2.2, 0.8], 'sniff')],
      k => { k.box(k.W2, 2.4, 0.2, 1.1, -1.7, 0.9, -2.2); for (const x of [-2.7, -0.7]) k.box(k.WOOD, 0.18, 0.85, 0.9, x, 0.43, -2.2); k.box(0xc8c8cc, 1.2, 0.04, 0.22, -2, 1.03, -2.1, 0.3); k.box(k.WOOD, 0.3, 0.22, 0.2, -1.3, 1.1, -1.9, 0.3);
        k.cyl(0x8a6238, 0.7, 0.8, 0.6, 2, 0.3, -2.2, 10); k.ball(0xc9a36a, 0.3, 2, 0.95, -2.2); k.cone(0xc9a36a, 0.16, 0.4, 2, 1.35, -2.2);
        for (let n = 0; n < 9; n++) k.cyl(n % 2 ? 0x9a6b3e : 0x7a5530, 0.2, 0.2, 1.2, -3.6, 0.2 + Math.floor(n / 3) * 0.38, 0.2 + (n % 3) * 0.4, 9, 0, PI / 2);
        for (let n = 0; n < 4; n++) k.ring(0xc9a36a, 0.16, 0.05, -0.4 + n * 0.6, 0.08, -1); })],
    2: [R('떡방', NOTCH, 'plank', 3.4, [0xc9ad7a, 0xead9b0, 0x8a5a34], [0.2, -1.2],
      [[-3.6, -0.6, 0.8], [1.6, -3.9, 4.2, -2.6], [2.2, 0.4, 1.1]],
      [S([-3.5, 1.2, -0.6], [-2.2, -0.5], 'touch'), S([2.9, 1.8, -3.2], [2.6, -1.9], 'warm'), sit([2.2, 1.1, 0.4], [0.7, 0.4], 'eat', 0.85, 0.45, PI / 2)],
      k => { k.cyl(k.WOOD, 0.65, 0.5, 0.9, -3.5, 0.45, -0.6); k.ball(0xf7f3ea, 0.45, -3.5, 0.92, -0.6, 0.4); k.cyl(k.W2, 0.09, 0.09, 1.6, -3.1, 1.2, -0.3, 8, 0, 0.9);
        k.box(0x8b8279, 2.4, 0.9, 1.1, 2.9, 0.45, -3.3); k.glow(0xff8a30, 0.24, 2.9, 0.4, -2.72); for (let n = 0; n < 3; n++) k.cyl(0xd9b26a, 0.7 - n * 0.04, 0.7 - n * 0.04, 0.34, 2.9, 1.08 + n * 0.36, -3.3);
        k.table(2.2, 0.4, 1.1, 0.55); for (let n = 0; n < 9; n++) k.ball([0xf7f3ea, 0x8fbf6a, 0xf2a6b8][n % 3], 0.17, 1.75 + (n % 3) * 0.45, 0.72, 0 + Math.floor(n / 3) * 0.4, 0.7); }),
      R('짚신방', SLANT, 'stone', 3, [0xb99a68, 0x9d948a, 0x77736c], [1.6, -0.6],
      [[-3.3, -1.8, -1.5, -0.2], [0.4, -3.6, 2.8, -2.7], [3, 1.4, 0.8]],
      [sit([-2.4, 1, -1], [-0.9, -0.8], 'knit', -1.1, -1, -PI / 2), S([1.6, 2.2, -3.2], [1.6, -2], 'pick'), sit([3, 1, 1.4], [1.6, 1.5], 'wind', 1.9, 1.4, PI / 2)],
      k => { k.box(0xd9c08a, 1.8, 0.14, 1.6, -2.4, 0.07, -1); for (let n = 0; n < 6; n++) k.cyl(0xe0b96a, 0.06, 0.06, 1.5, -3.1 + n * 0.28, 0.2, -1, 5, PI / 2); k.ring(0xc4a870, 0.4, 0.12, -2.2, 0.3, -0.7);
        k.box(k.WOOD, 2.4, 0.1, 0.1, 1.6, 2.7, -3.55); for (let n = 0; n < 5; n++) { k.ball(0xc4a870, 0.22, 0.7 + n * 0.45, 2.2, -3.5, 1.5); k.cyl(k.WOOD, 0.02, 0.02, 0.4, 0.7 + n * 0.45, 2.55, -3.5); }
        k.box(k.W2, 1.6, 0.5, 0.8, 1.6, 0.25, -3.1); k.cyl(0x8a7a50, 0.7, 0.5, 0.6, 3, 0.3, 1.4, 12); for (let n = 0; n < 7; n++) k.cyl(0xe0b040, 0.05, 0.05, 1.2, 2.7 + (n % 4) * 0.2, 0.9, 1.2 + (n % 3) * 0.2, 5, 0.2, (n - 3) * 0.12); }),
      R('누에방', STEPS, 'drape', 3.2, [0x9a8250, 0xf1e6cc, 0x6f9a4a], [-0.2, 0.6],
      [[-4.2, -2.4, -2.8, 0.8], [1.6, -3.6, 0.9], [2.4, -0.2, 4.2, 1.4]],
      [S([-3.5, 1.8, -0.8], [-2.2, -0.8], 'pick'), S([1.6, 1.6, -3.4], [1.3, -2.2], 'stir'), S([3.2, 1.3, 0.6], [1.7, 0.7], 'hang')],
      k => { for (const x of [-4, -3]) for (const z of [-2.3, 0.7]) k.cyl(k.WOOD, 0.08, 0.08, 2.4, x, 1.2, z, 6); for (let t = 0; t < 4; t++) { k.box(0xd9b26a, 1.3, 0.08, 3.1, -3.5, 0.4 + t * 0.6, -0.8); for (let n = 0; n < 6; n++) k.ball(0x6f9a4a, 0.17, -3.5 + (n % 2) * 0.4 - 0.2, 0.52 + t * 0.6, -2 + n * 0.45, 0.4); }
        k.cyl(0x8a5a34, 0.8, 0.8, 0.6, 1.6, 0.3, -3.5); for (let n = 0; n < 8; n++) k.ball(0xffffff, 0.22, 1.1 + (n % 4) * 0.33, 0.72, -3.7 + Math.floor(n / 4) * 0.4, 1.4);
        k.box(k.W2, 1.8, 0.16, 1.6, 3.3, 0.8, 0.6); for (const x of [2.55, 4.05]) k.box(k.WOOD, 0.14, 0.75, 1.4, x, 0.38, 0.6); for (let n = 0; n < 3; n++) k.cyl([0xf2a6b8, 0xfff2a8, 0xbfe6f5][n], 0.22, 0.22, 1.4, 2.8 + n * 0.5, 1.1, 0.6, 12, PI / 2); })],
    4: [R('향수 공방', ROUND, 'window', 3.4, [0xe8c4b8, 0xfbe3ea, 0xe2607d], [-1.4, 0.4],
      [[-2.2, -2.4, 0.9], [1, -3.8, 3.4, -2.8], [2.8, 0.6, 0.7]],
      [S([-2.2, 2, -2.4], [-1.3, -1.3], 'turn'), S([2.2, 1.8, -3.3], [2, -1.9], 'sniff'), S([2.8, 1.5, 0.6], [1.5, 0.7], 'water')],
      k => { k.cyl(0x9a7a50, 0.7, 0.85, 0.5, -2.2, 0.25, -2.4); k.ball(0xd08a50, 0.7, -2.2, 1.1, -2.4); k.cyl(0xd08a50, 0.1, 0.2, 0.8, -2.2, 2, -2.4, 10); k.cyl(0xd08a50, 0.07, 0.07, 1.3, -1.7, 2.2, -2.4, 8, 0, -1.2);
        k.box(k.WOOD, 2.4, 1, 0.8, 2.2, 0.5, -3.3); for (let n = 0; n < 7; n++) { const c = [0xf25f7a, 0xb78ae0, 0x7fd0c0, 0xffd36a][n % 4]; k.ball(c, 0.18, 1.3 + n * 0.3, 1.2, -3.2, 1.2); k.cyl(0xffffff, 0.05, 0.05, 0.16, 1.3 + n * 0.3, 1.46, -3.2, 6); }
        k.cyl(0xc4623f, 0.5, 0.35, 0.7, 2.8, 0.35, 0.6); for (let n = 0; n < 9; n++) { const x = 2.55 + (n % 3) * 0.25, z = 0.35 + Math.floor(n / 3) * 0.25; k.cyl(0x6f9a4a, 0.025, 0.025, 0.7, x, 1, z, 5); k.ball([0xf25f7a, 0xfff2a8, 0xb78ae0][n % 3], 0.14, x, 1.4, z); } })],
    5: [R('유리 공방', POINT, 'stone', 3.4, [0x4f403a, 0x6b5750, 0x57443e], [1.5, 0.2],
      [[-3.4, -1.8, -1.6, -0.2], [0, -2.9, 1.1], [2.9, -1.6, 0.8]],
      [S([0, 2, -2.9], [0, -1.3], 'blow'), S([-2.5, 1.5, -1], [-1.1, -0.7], 'hammer'), S([2.9, 1.6, -1.6], [1.8, -1], 'wipe')],
      k => { k.ball(0x7a675c, 1.2, 0, 0.6, -3.1, 1.2); k.glow(0xff6a20, 0.45, 0, 0.9, -2.05); k.cyl(0x57443e, 0.3, 0.3, 1.4, 0, 2.5, -3.3, 10);
        k.box(k.IRON, 1.6, 0.14, 1, -2.5, 0.9, -1); for (const x of [-3.15, -1.85]) k.box(k.IRON, 0.12, 0.85, 0.8, x, 0.43, -1); k.cyl(k.IRON, 0.05, 0.05, 1.8, -2.4, 1.05, -0.9, 6, 0, PI / 2); k.glow(0xffb060, 0.22, -1.5, 1.07, -0.9);
        k.box(k.W2, 1.2, 1.1, 1, 2.9, 0.55, -1.6); for (let n = 0; n < 5; n++) k.glow([0x7fd8ff, 0xff9ac0, 0xa0f0a0, 0xffe070, 0xc0a0ff][n], 0.19, 2.5 + (n % 3) * 0.35, 1.3, -1.9 + Math.floor(n / 3) * 0.45); }),
      R('흑요석 조각방', BAY, 'drape', 3.2, [0x5a4038, 0xc8442f, 0xf0a830], [-1.6, -0.2],
      [[-3.2, -3.6, -1.4, -2.6], [1.8, -2.4, 0.9], [-3.3, 1.2, 0.7]],
      [S([-2.3, 2.2, -3.2], [-2.1, -1.9], 'pick'), S([1.8, 1.9, -2.4], [1, -1.2], 'hammer'), sit([-3.3, 1, 1.2], [-2, 1.2], 'fan', -3.3, 1.2, PI / 2, 0.2)],
      k => { k.box(k.WOOD, 1.8, 1.8, 0.7, -2.3, 0.9, -3.2); for (let n = 0; n < 6; n++) k.gem(0x2a2438, 0.24, -2.9 + (n % 3) * 0.6, 2.05 - Math.floor(n / 3) * 0.75, -2.75);
        k.cyl(0x8b8279, 0.75, 0.9, 0.7, 1.8, 0.35, -2.4, 8); k.gem(0x1c1828, 0.75, 1.8, 1.4, -2.4); k.box(k.IRON, 0.1, 0.1, 0.8, 2.5, 0.78, -1.9, 0.5);
        k.cyl(0xf0a830, 0.7, 0.75, 0.22, -3.3, 0.11, 1.2, 8); })],
    8: [R('얼음집', ROUND, 'ice', 3.6, [0xdfeef7, 0xeef8ff, 0xbcd8ea], [1.4, -0.6],
      [[-3, -2.6, -1, -0.6], [0.2, -2.9, 0.9], [2.8, 0.8, 0.7]],
      [S([-2, 1.1, -1.6], [-0.6, -1.3], 'lie', 'lie'), S([0.2, 1.4, -2.9], [0.2, -1.5], 'warm'), S([2.8, 1.3, 0.8], [1.5, 0.9], 'dip')],
      k => { k.box(0xbcd8ea, 2, 0.5, 2, -2, 0.25, -1.6); k.box(0x9a7a55, 1.8, 0.16, 1.8, -2, 0.58, -1.6); k.box(0xf4f8fb, 1.4, 0.24, 0.5, -2, 0.75, -2.3);
        k.cyl(0x6e675c, 0.8, 0.9, 0.3, 0.2, 0.15, -2.9, 9); k.glow(0xff8a30, 0.32, 0.2, 0.45, -2.9); k.cone(0xffc23a, 0.2, 0.6, 0.2, 0.8, -2.9);
        k.cyl(0x3f7fae, 0.7, 0.7, 0.06, 2.8, 0.04, 0.8, 16); k.ring(0xbcd8ea, 0.72, 0.1, 2.8, 0.1, 0.8, PI / 2); k.cyl(k.WOOD, 0.05, 0.05, 1.8, 3.2, 0.9, 1.1, 6, 0, 0.6); })],
      // 얼음집의 잠자리는 아래에서 채운다
    9: [R('죽세공방', RECT, 'rail', 3.6, [0xb9a46a, 0x8fae4a, 0x6f8a3a], [0.6, -1.4],
      [[-3.4, -2.8, -1.4, -1], [2.6, -2.8, 0.9], [2.2, 0.6, 4.2, 1.8]],
      [sit([-2.4, 1.1, -1.9], [-1, -1.6], 'knit', -1.1, -1.8, -PI / 2), S([2.6, 1.8, -2.8], [1.6, -1.7], 'chop'), S([3.2, 1.2, 1.2], [1.6, 1.3], 'shake')],
      k => { k.box(0xd9cf9a, 1.9, 0.12, 1.7, -2.4, 0.06, -1.9); for (let n = 0; n < 7; n++) k.cyl(0x8fae4a, 0.05, 0.05, 1.8, -3.1 + n * 0.23, 0.16, -1.9, 6, PI / 2); k.cyl(0xc4a870, 0.45, 0.3, 0.45, -2.1, 0.35, -1.6, 10);
        for (let n = 0; n < 10; n++) k.cyl(n % 2 ? 0x8fae4a : 0x7a9a3a, 0.09, 0.09, 3, 2.1 + (n % 5) * 0.28, 1.5, -3.1 + Math.floor(n / 5) * 0.4, 7, 0, (n % 3 - 1) * 0.06);
        k.table(3.2, 1.2, 0.9, 0.7, 0xc4a870); for (let n = 0; n < 3; n++) k.cyl(0xd9c08a, 0.32 - n * 0.05, 0.2, 0.3, 2.85 + n * 0.35, 0.95, 1.2 + (n - 1) * 0.25, 10); })],
    10: [R('서화실', SLANT, 'solid', 3.6, [0x9a6b3e, 0xf1e6cc, 0x8a3f30], [-2.4, -0.4],
      [[-1, -2.6, 1.8, -1.2], [-3.6, 1.4, 0.7], [3.2, -2.2, 0.7]],
      [S([0.4, 1.2, -1.9], [0.4, -0.5], 'paint'), S([3.2, 2, -2.2], [2, -1.5], 'bow'), sit([-3.6, 1, 1.4], [-2.3, 1.5], 'read', -2.5, 1.4, -PI / 2)],
      k => { k.table(0.4, -1.9, 0.01, 0.7); k.box(k.W2, 2.8, 0.14, 1.3, 0.4, 0.75, -1.9); for (const x of [-0.85, 1.65]) k.box(k.WOOD, 0.14, 0.7, 1.1, x, 0.35, -1.9); k.box(0xfaf6ea, 1.6, 0.03, 0.9, 0.2, 0.84, -1.9); k.cyl(k.IRON, 0.18, 0.18, 0.1, 1.4, 0.87, -1.7); k.cyl(k.WOOD, 0.035, 0.035, 0.8, 1.2, 0.95, -2.2, 6, 0, 1.3); k.ball(0xd8452f, 0.14, -0.2, 0.9, -1.8, 0.2);
        for (let n = 0; n < 3; n++) { const x = 1.6 + n * 1.1, z = -3.5 - n * 0.22; k.box(0xfaf6ea, 0.8, 1.7, 0.06, x, 2.2, z); k.ball([0xd8452f, 0x4a5058, 0xf0a830][n], 0.24, x, 2.5, z + 0.05, 1); k.box(0x6b3a22, 0.95, 0.1, 0.1, x, 3.1, z); }
        k.cyl(0x4a5058, 0.45, 0.35, 0.9, -3.6, 0.45, 1.4); for (let n = 0; n < 5; n++) k.cyl(0xfaf6ea, 0.09, 0.09, 1.3, -3.75 + (n % 3) * 0.17, 1.15, 1.3 + (n % 2) * 0.2, 7, 0, (n - 2) * 0.1); }),
      R('도자기 방', NOTCH, 'stone', 3.2, [0x8a6f5a, 0xb08a70, 0x8a6a55], [1.4, -0.4],
      [[0.2, -3.8, 1.2], [-3.2, 0, 0.9], [2.8, -0.2, 4.2, 2.2]],
      [S([0.2, 1.8, -3.4], [0.2, -2.2], 'fan'), sit([-3.2, 1.2, 0], [-1.8, 0.1], 'turn', -2, 0.05, -PI / 2), S([3.4, 1.8, 1], [1.9, 1], 'wipe')],
      k => { k.ball(0xa0523a, 1.2, 0.2, 0.5, -3.8, 1.3); k.glow(0xff7a20, 0.3, 0.2, 0.55, -2.75); k.cyl(0xa0523a, 0.3, 0.3, 1.2, 0.2, 2.2, -4, 10);
        k.cyl(k.WOOD, 0.75, 0.75, 0.14, -3.2, 0.55, 0, 18); k.cyl(k.W2, 0.2, 0.3, 0.5, -3.2, 0.25, 0); k.ball(0xc08a60, 0.36, -3.2, 0.9, 0, 1.2); k.cyl(0xc08a60, 0.2, 0.26, 0.24, -3.2, 1.35, 0);
        for (let t = 0; t < 3; t++) { k.box(k.W2, 1, 0.1, 2.3, 3.6, 0.5 + t * 0.75, 1); for (let n = 0; n < 4; n++) k.ball([0x7a9aa0, 0xd8a870, 0xeae2d0, 0x8a4a3a][(n + t) % 4], 0.24, 3.6, 0.78 + t * 0.75, 0.15 + n * 0.55, 1.1 + (n % 2) * 0.3); } for (const z of [-0.1, 2.1]) k.box(k.WOOD, 0.14, 2.2, 0.14, 3.6, 1.1, z); })],
    11: [R('선장실', HULL, 'hull', 2.8, [0x7a5232, 0x9a6b43, 0x5c3a22], [1.6, -0.8],
      [[-3.4, -2.4, -1.4, -0.4], [0, -3.6, 0.8], [3, 0.4, 0.9]],
      [S([-2.4, 1.6, -1.4], [-1, -1.2], 'read'), S([0, 2, -3.6], [0, -2.2], 'steer'), S([3, 1.6, 0.4], [1.6, 0.5], 'scope')],
      k => { k.table(-2.4, -1.4, 1, 0.8); k.box(0xf1e0b0, 1.3, 0.04, 0.9, -2.4, 0.9, -1.4, 0.3); k.ball(0x3f7fae, 0.26, -1.9, 1.15, -1.8); k.box(0xd8412f, 0.5, 0.03, 0.08, -2.3, 0.94, -1.3, 0.8);
        k.ring(k.WOOD, 0.8, 0.09, 0, 1.6, -3.6); for (let n = 0; n < 4; n++) k.box(k.WOOD, 2, 0.09, 0.09, 0, 1.6, -3.6, 0, n * PI / 4); k.cyl(k.WOOD, 0.14, 0.2, 1.4, 0, 0.7, -3.75);
        for (const [x, z, y] of [[2.8, 0.1, 0.55], [3.5, 0.9, 0.55], [3.1, 0.5, 1.6]]) { k.cyl(0x8a5a34, 0.45, 0.45, 1.05, x, y, z, 14); for (const d of [-0.3, 0.3]) k.cyl(k.IRON, 0.47, 0.47, 0.08, x, y + d, z, 14); } })],
    12: [R('향신료 가게', BAY, 'arch', 3.6, [0xe0bd82, 0xe8c896, 0x9a2f2a], [0.2, -1.6],
      [[-4, -3, -1.6, -1.4], [2.6, -2.2, 0.8], [1.8, 0.6, 4.2, 1.8]],
      [S([-2.8, 1.5, -2.2], [-2.4, -0.7], 'sniff'), S([2.6, 1.8, -2.2], [1.5, -1.3], 'shake'), sit([3, 1.2, 1.2], [1.2, 1.2], 'pour', 1.35, 1.2, PI / 2)],
      k => { for (let n = 0; n < 6; n++) { const x = -3.6 + (n % 3) * 0.8, z = -2.7 + Math.floor(n / 3) * 0.8; k.cyl(0xb08a50, 0.36, 0.3, 0.45, x, 0.22, z, 10); k.cone([0xd8412f, 0xf2c14e, 0x8a5a34, 0x6f9a4a, 0xe07a30, 0x7b5aa6][n], 0.34, 0.5, x, 0.68, z); }
        k.cyl(k.W2, 0.1, 0.25, 1.4, 2.6, 0.7, -2.2); k.box(0xc8a040, 1.8, 0.08, 0.1, 2.6, 1.45, -2.2); for (const x of [1.8, 3.4]) { k.cyl(0xc8a040, 0.02, 0.02, 0.5, x, 1.2, -2.2, 5); k.cyl(0xc8a040, 0.34, 0.2, 0.1, x, 0.92, -2.2); }
        k.table(3, 1.2, 1, 0.45, 0xc8a040); k.ball(0x2a7f8a, 0.3, 3.1, 0.75, 1.1, 1.1); for (const z of [0.7, 1.7]) k.cyl(0xf7f3ea, 0.14, 0.1, 0.16, 2.5, 0.62, z); }),
      R('분수 쉼터', ROUND, 'columns', 3.4, [0xd9c4a0, 0xf1e6cc, 0x2a7f8a], [-2.6, 0.2],
      [[0.2, -1.6, 1.4], [3.2, -0.2, 0.8], [-3.2, 2, 0.6]],
      [S([0.2, 1.8, -1.6], [0.2, 0.3], 'bubbles'), sit([3.2, 1.1, -0.2], [2, 0], 'music', 3.2, -0.2, -PI / 2, 0.2), S([-3.2, 1.8, 2], [-2, 2], 'plant')],
      k => { k.cyl(0xb8a888, 1.4, 1.5, 0.5, 0.2, 0.25, -1.6, 8); k.cyl(0x3fb6c9, 1.2, 1.2, 0.06, 0.2, 0.52, -1.6, 8); k.cyl(0xd9c4a0, 0.16, 0.24, 1.1, 0.2, 0.9, -1.6); k.cyl(0xd9c4a0, 0.6, 0.35, 0.18, 0.2, 1.5, -1.6); k.glow(0xbfe6f5, 0.2, 0.2, 1.72, -1.6);
        for (const [c, x, z] of [[0x7b5aa6, 3.2, -0.2], [0xc4623f, 3.4, 0.9], [0x2a7f8a, 3, -1.3]]) k.cyl(c, 0.6, 0.66, 0.22, x, 0.11, z, 16);
        k.cyl(0xc4823f, 0.4, 0.3, 0.6, -3.2, 0.3, 2); k.cyl(0x6f9a4a, 0.1, 0.14, 1.2, -3.2, 1.2, 2, 6); for (let n = 0; n < 6; n++) k.ball(0x4f8a4a, 0.36, -3.2 + Math.cos(n) * 0.4, 1.8 + (n % 2) * 0.2, 2 + Math.sin(n) * 0.4, 0.5); })],
    14: [R('낚시 손질방', STEPS, 'rail', 3, [0x8f775c, 0x9a7a55, 0x7a5a3a], [0.4, -0.8],
      [[-3.8, -2, -2, 0], [1.8, -3.9, 4, -2.8], [3, 0.8, 0.9]],
      [S([-2.9, 1.3, -1], [-1.6, -0.9], 'wipe'), S([2.9, 2.4, -3.6], [2.6, -2.2], 'pick'), sit([3, 1.1, 0.8], [1.5, 0.9], 'knit', 1.7, 0.9, PI / 2)],
      k => { k.box(k.W2, 1.6, 0.16, 1.8, -2.9, 0.85, -1); for (const z of [-1.75, -0.25]) k.box(k.WOOD, 1.4, 0.8, 0.12, -2.9, 0.4, z); for (let n = 0; n < 3; n++) { k.ball([0x8fb0c8, 0xe08a60, 0x9ab87a][n], 0.2, -3.1 + n * 0.3, 1.04, -1.4 + n * 0.45, 0.6); k.cone(0x8fb0c8, 0.14, 0.26, -2.8 + n * 0.3, 1.04, -1.4 + n * 0.45); }
        for (let n = 0; n < 4; n++) { const x = 2 + n * 0.55; k.cyl(k.WOOD, 0.035, 0.05, 3.2, x, 1.6, -3.7, 6, 0, (n - 1.5) * 0.08); k.ball(n % 2 ? 0xd8412f : 0xffffff, 0.14, x, 0.5, -3.55); }
        k.ring(0xd9c9a0, 0.7, 0.06, 3, 0.15, 0.8, PI / 2); for (let n = 0; n < 6; n++) k.box(0xd9c9a0, 1.35, 0.03, 0.04, 3, 0.16, 0.8, n * PI / 6); k.ball(0x2a8f94, 0.3, 3.5, 0.45, 1.6); }),
      R('약초 건조방', POINT, 'log', 3.4, [0x7a6a48, 0x9a7a55, 0x6a4a2a], [-1.8, 0.2],
      [[-1.2, -3.4, 1.2, -2.4], [2.6, -1, 0.9], [-3.4, -0.4, 0.7]],
      [S([0, 2.6, -3.2], [0, -1.6], 'hang'), sit([2.6, 1.2, -1], [1.2, -0.8], 'grind', 1.4, -0.9, PI / 2), S([-3.4, 1.4, -0.4], [-2.6, 1.2], 'pick')],
      k => { k.box(k.W2, 2.4, 0.14, 1, 0, 0.8, -2.9); for (const x of [-1, 1]) k.box(k.WOOD, 0.14, 0.75, 0.8, x, 0.38, -2.9); for (let n = 0; n < 4; n++) k.cyl(0xd9b26a, 0.3, 0.26, 0.12, -0.9 + n * 0.6, 0.94, -2.9, 12);
        k.box(k.WOOD, 3.6, 0.1, 0.1, 0, 3.2, -3.3); for (let n = 0; n < 8; n++) { const x = -1.6 + n * 0.46; k.cyl(k.WOOD, 0.015, 0.015, 0.4, x, 3, -3.3, 4); k.cone([0x6f9a4a, 0x9aae5a, 0xb08a50, 0x7b5aa6][n % 4], 0.2, 0.65, x, 2.5, -3.3); }
        k.cyl(0x8b8279, 0.7, 0.8, 0.5, 2.6, 0.25, -1, 10); k.cyl(0x6e675c, 0.45, 0.45, 0.2, 2.6, 0.6, -1); k.cyl(k.WOOD, 0.08, 0.08, 0.8, 2.6, 1, -1, 8, 0.5);
        k.cyl(0x8a7a50, 0.6, 0.45, 0.8, -3.4, 0.4, -0.4, 12); for (let n = 0; n < 6; n++) k.ball(0x6f9a4a, 0.24, -3.6 + (n % 3) * 0.22, 0.85, -0.55 + Math.floor(n / 3) * 0.3); })],
    16: [R('초콜릿 공방', ROUND, 'drip', 3.4, [0xffe0b0, 0xf7c6d4, 0x6a3a22], [1.6, 0.4],
      [[-2.6, -1.8, 1.1], [1.2, -3.6, 3.4, -2.4], [-3.2, 1.4, 0.7]],
      [S([-2.6, 1.7, -1.8], [-1.2, -1.2], 'stir'), S([2.3, 2.2, -3.2], [1.8, -1.6], 'pick'), S([-3.2, 1.6, 1.4], [-1.9, 1.4], 'eat')],
      k => { k.cyl(0xc4c4cc, 1, 0.8, 0.9, -2.6, 0.45, -1.8); k.cyl(0x6a3a22, 0.9, 0.9, 0.06, -2.6, 0.92, -1.8); k.cyl(k.WOOD, 0.06, 0.06, 1.5, -2.3, 1.5, -1.8, 6, 0, -0.5);
        k.box(0xf7f3ea, 2.2, 2.4, 0.8, 2.3, 1.2, -3.2); for (let t = 0; t < 3; t++) { k.box(0xe2607d, 2.1, 0.08, 0.9, 2.3, 0.6 + t * 0.7, -3.1); for (let n = 0; n < 5; n++) k.box(n % 2 ? 0x6a3a22 : 0x9a5a32, 0.28, 0.22, 0.28, 1.5 + n * 0.4, 0.76 + t * 0.7, -2.85); }
        k.table(-3.2, 1.4, 0.7, 0.75, 0xf7a0b8); k.cone(0x6a3a22, 0.45, 0.9, -3.2, 1.28, 1.4); k.ball(0xd8413f, 0.14, -3.2, 1.8, 1.4); })],
    18: [R('시계 수리점', BAY, 'plank', 3.6, [0x6a4f3a, 0xc8a878, 0x6a4a30], [1.8, -0.2],
      [[-2.8, -2.4, -0.4, -1.2], [1.4, -3.7, 0.7], [-3.6, 1, 0.6]],
      [S([-1.6, 1.3, -1.8], [-1.4, -0.4], 'hammer'), S([1.4, 2.8, -3.7], [1.2, -2.4], 'wind'), S([-3.6, 2, 1], [-2.4, 1], 'wipe')],
      k => { k.box(k.W2, 2.4, 0.16, 1.2, -1.6, 0.85, -1.8); for (const x of [-2.65, -0.55]) k.box(k.WOOD, 0.16, 0.8, 1, x, 0.4, -1.8); for (let n = 0; n < 4; n++) k.ring(0xc8a040, 0.18 + (n % 2) * 0.08, 0.05, -2.4 + n * 0.5, 0.98, -1.8 + (n % 2) * 0.3, PI / 2);
        k.box(k.WOOD, 0.9, 3, 0.6, 1.4, 1.5, -3.7); k.cyl(0xf7f3ea, 0.36, 0.36, 0.08, 1.4, 2.5, -3.36, 20, PI / 2); k.box(k.IRON, 0.04, 0.28, 0.02, 1.4, 2.62, -3.3); k.box(k.IRON, 0.2, 0.04, 0.02, 1.48, 2.5, -3.3); k.cyl(0xc8a040, 0.03, 0.03, 0.9, 1.4, 1.4, -3.36, 5); k.ball(0xc8a040, 0.2, 1.4, 0.95, -3.36);
        k.cyl(k.WOOD, 0.1, 0.3, 2.4, -3.6, 1.2, 1); k.cyl(0xf7f3ea, 0.45, 0.45, 0.14, -3.6, 2.5, 1, 20, 0, PI / 2); }),
      R('태엽 인형방', RECT, 'drape', 3.4, [0x7a5a44, 0x3f5a8a, 0xf2c14e], [-1.8, -0.8],
      [[-3.8, -3.8, -2.2, -2.6], [0.8, -2.8, 0.9], [2.4, 0.2, 4.2, 1.8]],
      [S([-3, 1.6, -3.2], [-2.7, -1.9], 'lid'), S([0.8, 2.1, -2.8], [0.6, -1.4], 'wind'), sit([3.2, 1.2, 1], [1.6, 1], 'knock', 1.8, 1, PI / 2)],
      k => { k.box(0xd8412f, 1.5, 0.9, 1, -3, 0.45, -3.2); k.box(0xf2c14e, 1.6, 0.14, 1.1, -3, 0.98, -3.2); k.ball(0xf7f3ea, 0.26, -3, 1.3, -3.2); k.cone(0x3f5a8a, 0.24, 0.4, -3, 1.72, -3.2);
        k.cyl(0xc8a040, 0.8, 0.9, 0.3, 0.8, 0.15, -2.8, 18); k.cyl(0x8fb0c8, 0.26, 0.4, 0.8, 0.8, 0.7, -2.8); k.box(0x8fb0c8, 0.55, 0.45, 0.45, 0.8, 1.35, -2.8); for (const x of [0.65, 0.95]) k.glow(0xffe070, 0.07, x, 1.4, -2.55); k.ring(0xc8a040, 0.22, 0.05, 0.8, 1.9, -2.8);
        k.table(3.2, 1, 0.9, 0.6); for (let n = 0; n < 4; n++) k.cyl(0xc8a040, 0.26, 0.26, 0.1, 2.8 + (n % 2) * 0.6, 0.74, 0.7 + Math.floor(n / 2) * 0.55, 8); })],
    19: [R('수건방', NOTCH, 'plank', 3.2, [0xb89a78, 0xe8d8c0, 0x8a6a8a], [1, -1],
      [[-4.2, -1.4, -3, 1.6], [0.2, -3.9, 3.4, -3], [2.9, 0.9, 0.9]],
      [S([-3.5, 1.8, 0.1], [-2.3, 0.1], 'hang'), S([1.8, 1.5, -3.4], [1.8, -2.2], 'carry'), S([2.9, 1.3, 0.9], [1.5, 1], 'dip')],
      k => { for (let t = 0; t < 3; t++) { k.box(k.W2, 0.9, 0.1, 2.8, -3.75, 0.5 + t * 0.8, 0.1); for (let n = 0; n < 4; n++) k.cyl([0xf7f3ea, 0x9ad0e0, 0xf2b0c0][(n + t) % 3], 0.22, 0.22, 0.75, -3.7, 0.78 + t * 0.8, -0.9 + n * 0.66, 12, 0, PI / 2); }
        k.box(0x9a7a55, 3.2, 0.5, 0.8, 1.8, 0.25, -3.5); for (let n = 0; n < 4; n++) k.cyl(0xc4a870, 0.3, 0.22, 0.35, 0.7 + n * 0.75, 0.68, -3.5, 10);
        k.cyl(k.W2, 0.85, 0.75, 0.55, 2.9, 0.28, 0.9, 16); k.cyl(0x9ad8e0, 0.72, 0.72, 0.04, 2.9, 0.57, 0.9, 16); k.ball(0xf2c14e, 0.16, 3.1, 0.66, 0.7); }),
      R('음악 다실', HEX, 'window', 3.4, [0xa88a68, 0xd8c8d8, 0x6a4a6a], [-2.4, -0.4],
      [[0.2, -2.4, 1], [2.8, -1.4, 0.8], [-3.4, 1.4, 0.7]],
      [sit([0.2, 1.2, -2.4], [0.2, -0.8], 'pour', 0.2, -1, PI), S([2.8, 2, -1.4], [1.7, -0.6], 'drum'), sit([-3.4, 1, 1.4], [-2.1, 1.4], 'music', -3.4, 1.4, PI / 2, 0.2)],
      k => { k.table(0.2, -2.4, 1, 0.55); k.ball(0x6a8a7a, 0.28, 0.2, 0.82, -2.45, 0.9); for (const x of [-0.45, 0.85]) k.cyl(0xf7f3ea, 0.14, 0.1, 0.16, x, 0.72, -2.2);
        k.box(k.WOOD, 1, 0.7, 1, 2.8, 0.35, -1.4); k.cyl(k.IRON, 0.4, 0.4, 0.06, 2.8, 0.74, -1.4); k.cone(0xc8a040, 0.6, 0.9, 2.9, 1.6, -1.6, 14, PI * 0.75); k.cyl(0xc8a040, 0.07, 0.07, 0.7, 2.75, 1.05, -1.3, 6);
        k.cyl(0x8a6a8a, 0.7, 0.75, 0.24, -3.4, 0.12, 1.4, 18); k.ball(0xf2b0c0, 0.4, -4, 0.55, 1.4, 1); })],
    20: [R('치즈 창고', HULL, 'stone', 3, [0x8a7458, 0xc4b498, 0xa89878], [1.8, 0.2],
      [[-3.8, -2.2, -2.2, 0.2], [0.2, -3.4, 1], [2.8, -2.2, 0.8]],
      [S([-3, 1.8, -1], [-1.6, -0.9], 'sniff'), S([0.2, 1.6, -3.4], [0.2, -2], 'stir'), S([2.8, 1.3, -2.2], [1.6, -1.4], 'eat')],
      k => { for (let t = 0; t < 3; t++) { k.box(k.W2, 1.3, 0.12, 2.3, -3, 0.45 + t * 0.8, -1); for (let n = 0; n < 3; n++) k.cyl(t % 2 ? 0xf2c14e : 0xffd870, 0.34, 0.34, 0.34, -3, 0.68 + t * 0.8, -1.7 + n * 0.72, 16); } for (const z of [-2.1, 0.1]) k.box(k.WOOD, 0.14, 2.3, 0.14, -2.45, 1.15, z);
        k.cyl(0x8a5a34, 0.7, 0.55, 1.1, 0.2, 0.55, -3.4, 14); k.cyl(k.WOOD, 0.07, 0.07, 1.6, 0.2, 1.6, -3.4, 6); k.cyl(k.W2, 0.25, 0.25, 0.1, 0.2, 2.4, -3.4);
        k.table(2.8, -2.2, 0.8, 0.7); k.cyl(0xffd870, 0.5, 0.5, 0.3, 2.8, 0.92, -2.2, 16); k.box(0xf2c14e, 0.3, 0.2, 0.22, 3.3, 0.86, -1.8, 0.6); }),
      R('양털 방', ROUND, 'log', 3.2, [0xc9a86a, 0xb08050, 0x7a5232], [-1.6, -0.6],
      [[-2.6, -2.8, 1.1], [1.6, -3, 0.9], [2.4, 0.2, 4.2, 1.6]],
      [S([-2.6, 1.6, -2.8], [-2.4, -1.3], 'pet'), sit([1.6, 1.6, -3], [1.2, -1.6], 'wind', 1.2, -1.7, PI), S([3.2, 1.4, 0.9], [1.7, 0.9], 'knit', 'sit', [2.4, 0.4, 0.9, -PI / 2])],
      k => { for (let n = 0; n < 16; n++) k.ball(n % 3 ? 0xfaf8f0 : 0xeae2d0, 0.42, -2.6 + Math.cos(n * 2.4) * 0.6, 0.35 + (n % 4) * 0.28, -2.8 + Math.sin(n * 2.4) * 0.5);
        k.ring(k.W2, 0.85, 0.07, 1.6, 1.2, -3); for (let n = 0; n < 4; n++) k.box(k.WOOD, 1.65, 0.06, 0.06, 1.6, 1.2, -3, 0, n * PI / 4); k.box(k.WOOD, 1.8, 0.14, 0.5, 1.6, 0.3, -3);
        k.box(0x8a5a34, 1.8, 0.4, 1.4, 3.3, 0.2, 0.9); for (let n = 0; n < 6; n++) k.ball([0xe07060, 0x6f9ac0, 0xf2c14e][n % 3], 0.3, 2.85 + (n % 3) * 0.45, 0.6, 0.6 + Math.floor(n / 3) * 0.6); })],
    21: [R('진주 공방', POINT, 'bubble', 3.4, [0xf0d8b8, 0x6ab8c8, 0xf08878], [1.6, 0],
      [[-3, -2, -1.2, -0.4], [0, -3.2, 1], [3, -1.2, 0.7]],
      [S([-2.1, 1.4, -1.2], [-0.8, -0.9], 'wipe'), S([0, 1.9, -3.2], [0, -1.8], 'lid'), S([3, 1.5, -1.2], [2.2, -0.2], 'listen')],
      k => { k.table(-2.1, -1.2, 0.9, 0.75, 0xf08878); for (let n = 0; n < 7; n++) k.ball(0xfdf6ff, 0.12, -2.5 + (n % 4) * 0.25, 0.94, -1.4 + Math.floor(n / 4) * 0.35);
        k.cyl(0xf0b0a0, 1, 0.6, 0.5, 0, 0.25, -3.2, 9); k.ball(0xf6c6b8, 0.85, 0, 0.75, -3.2, 0.35); k.ball(0xf6c6b8, 0.85, 0, 1.55, -3.55, 0.35); k.glow(0xf4eaff, 0.34, 0, 1.15, -3.1);
        for (let n = 0; n < 5; n++) { k.cyl(n % 2 ? 0xf08878 : 0xe86a90, 0.06, 0.12, 0.9 + (n % 3) * 0.35, 3 + Math.cos(n * 1.3) * 0.35, 0.6, -1.2 + Math.sin(n * 1.3) * 0.35, 6, 0, (n - 2) * 0.2); k.ball(0xf7a0b8, 0.14, 3 + Math.cos(n * 1.3) * 0.35 - (n - 2) * 0.1, 1.15 + (n % 3) * 0.18, -1.2 + Math.sin(n * 1.3) * 0.35); } })],
    22: [R('제본실', STEPS, 'solid', 3.8, [0x6a4a3a, 0xc8b090, 0x5a2f3a], [1.2, -1.4],
      [[-3.2, -1.8, -1.2, 0], [1.8, -3.8, 4, -3], [2.6, 0, 0.9]],
      [{ ...S([-2.2, 1.3, -0.9], [-0.9, -0.7], 'write'), say: ['책 꿰매기', '빨간 실로 책장을 꿰매요.'], play: (me, w) => stitch(me, w) },
        { ...S([2.9, 2.2, -3.5], [0.2, -2.3], 'read'), say: ['새 책', '새 책 한 권이 완성됐어요.'], play: (me, w) => newBook(me, w) },
        { ...S([2.6, 2.4, 0], [1.2, 0.1], 'turn'), say: ['압축기 돌리기', '손잡이를 돌려 책을 꾹 눌러요.'], play: (me, w) => press(me, w) }],
      k => { k.box(k.W2, 1.9, 0.16, 1.7, -2.2, 0.8, -0.9); for (const x of [-3, -1.4]) k.box(k.WOOD, 0.14, 0.75, 1.5, x, 0.38, -0.9); for (let n = 0; n < 4; n++) k.box(n % 2 ? 0xfaf6ea : 0xe8dcc0, 0.6, 0.06, 0.45, -2.6 + (n % 2) * 0.8, 0.92 + Math.floor(n / 2) * 0.07, -1.3 + Math.floor(n / 2) * 0.6, n * 0.2);
        for (let n = 0; n < 14; n++) k.box([0x8a2f3a, 0x27476e, 0x35603a, 0xc8a040][n % 4], 0.75 - (n % 3) * 0.08, 0.18, 0.55, 2.3 + Math.floor(n / 7) * 1.1, 0.1 + (n % 7) * 0.19, -3.4, (n % 3 - 1) * 0.15);
        // 나무 압축기: 두 판 사이에 책을 넣고 위의 손잡이를 돌린다
        k.box(k.W2, 1.5, 0.8, 1.3, 2.6, 0.4, 0); k.box(0xc89a5a, 1.4, 0.14, 1.2, 2.6, 0.87, 0); for (let n = 0; n < 3; n++) k.box([0x27476e, 0xa8323a, 0x35603a][n], 0.95, 0.13, 0.75, 2.6, 1.01 + n * 0.13, 0);
        const move = (m, tag) => { m.userData.tag = tag; };
        move(k.box(0xc89a5a, 1.4, 0.16, 1.2, 2.6, 1.42, 0), 'plate'); for (const z of [-0.72, 0.72]) k.box(k.WOOD, 0.16, 1.5, 0.14, 2.6, 1.55, z); k.box(k.WOOD, 0.24, 0.2, 1.6, 2.6, 2.3, 0);
        move(k.cyl(k.IRON, 0.09, 0.09, 1.1, 2.6, 2.05, 0, 10), 'plate'); move(k.box(k.IRON, 1.7, 0.09, 0.09, 2.6, 2.62, 0), 'handle'); for (const x of [1.75, 3.45]) move(k.cyl(0xc8a040, 0.11, 0.11, 0.2, x, 2.62, 0, 10), 'handle'); })],
    23: [R('등불 공방', HEX, 'columns', 3.6, [0x8a9a6a, 0xf4e8f0, 0x5a8a5a], [1.8, -0.4],
      [[-3, -1.8, 0.9], [-0.8, -3.6, 1.4, -2.6], [3, 1, 0.8]],
      [S([-3, 1.5, -1.8], [-1.7, -1.3], 'paint'), S([0.3, 2.8, -3.3], [0.3, -1.9], 'lantern'), sit([3, 1.1, 1], [1.7, 1.1], 'water', 1.9, 1.1, PI / 2)],
      k => { k.table(-3, -1.8, 0.9, 0.7); k.ball(0xf2a6c0, 0.4, -3, 1.15, -1.8, 0.9); for (let n = 0; n < 6; n++) k.cone(0xf7c6d8, 0.14, 0.45, -3 + Math.cos(n) * 0.34, 1.05, -1.8 + Math.sin(n) * 0.34);
        k.box(k.WOOD, 2.6, 0.1, 0.1, 0.3, 3.3, -3.4); for (let n = 0; n < 4; n++) { const x = -0.6 + n * 0.62; k.cyl(k.WOOD, 0.015, 0.015, 0.35, x, 3.1, -3.4, 4); k.glow([0xffd36a, 0xf7a0c0, 0x9ae0b0, 0xbfd8ff][n], 0.27, x, 2.7, -3.4); }
        k.box(k.W2, 1.6, 0.14, 0.9, 0.3, 0.75, -3.1); for (const x of [-0.35, 0.95]) k.box(k.WOOD, 0.14, 0.7, 0.8, x, 0.35, -3.1);
        k.cyl(0x8b8279, 0.85, 0.75, 0.45, 3, 0.22, 1, 16); k.cyl(0x5ab0b0, 0.72, 0.72, 0.04, 3, 0.46, 1, 16); for (const [dx, dz] of [[-0.3, 0.2], [0.25, -0.25], [0.3, 0.3]]) { k.cyl(0x4f8a4a, 0.22, 0.22, 0.03, 3 + dx, 0.5, 1 + dz, 10); k.ball(0xf2a6c0, 0.11, 3 + dx, 0.58, 1 + dz); } })],
  };
  // 눕는 자리: 얼음집
  Object.assign(HOMES[8][0].spots[0], { pose: 'lie', seat: [-2, 0.66, -1.4, 0] });
  if (!HOMES[8][1]) HOMES[8].push(R('뜨개방', BAY, 'solid', 3.4, [0x8a5a44, 0xc4584a, 0xf4f8fb], [-0.2, -1.2],
    [[-3.6, -2.2, 0.8], [1.4, -3.9, 3.6, -3], [2.6, 0.4, 0.9]],
    [sit([-3.4, 1.2, -2], [-2.2, -1.2], 'knit', -3.4, -1.8, PI / 4, 0.55), S([2.5, 1.8, -3.5], [2.2, -2.2], 'pick'), sit([2.6, 1.3, 0.4], [1, 0.5], 'wind', 1.2, 0.5, PI / 2)],
    k => { k.box(0xd8412f, 1.3, 0.5, 1.2, -3.5, 0.3, -2.3, PI / 4); k.box(0xd8412f, 1.3, 1.2, 0.3, -3.85, 0.95, -2.65, PI / 4);
      k.box(k.WOOD, 2.2, 1.8, 0.6, 2.5, 0.9, -3.6); for (let n = 0; n < 8; n++) { const x = 1.75 + (n % 4) * 0.5, y = 0.6 + Math.floor(n / 4) * 0.8; k.ball([0xd8412f, 0x3f7fae, 0xf4f8fb, 0xf2c14e][n % 4], 0.22, x, y, -3.25); }
      k.cyl(0x8a7a50, 0.7, 0.55, 0.5, 2.6, 0.25, 0.4, 14); for (let n = 0; n < 5; n++) k.ball([0x6f9a4a, 0xf08878, 0xbfd8ff][n % 3], 0.28, 2.35 + (n % 3) * 0.25, 0.65, 0.2 + (n % 2) * 0.35); for (const r of [-0.5, 0.5]) k.cyl(k.W2, 0.03, 0.03, 1.1, 2.6, 0.95, 0.4, 5, 0, r); }));

  // 먼바다 섬의 방은 farlands.js 에 있다
  if (typeof Farlands !== 'undefined') Object.assign(HOMES, Farlands.HOMES);

  // 첫째 집(k = 0)은 Rooms 의 방을 그대로 쓴다
  // ---------- 제본실에서 하는 일 ----------
  // 자리를 잡고 소품을 만든 뒤 움직인다. stop() 이 모두 치우고 되돌린다.
  const work = (me, world, x, z, turn, set) => {
    const k = Acts.kit(me, world); [k.L, k.R, k.torso].forEach(k.keep);
    me.position.set(x, 0, z); me.rotation.y = turn; me.updateMatrixWorld(true);
    const step = set(k), update = t => { step(t); k.upkeep(); };
    update(0);
    return { update, stop: k.stop };
  };
  // 실로 책 꿰매기: 바늘 쥔 손을 당길 때마다 빨간 실이 따라온다
  const stitch = (me, world) => work(me, world, -0.75, -0.8, -Math.PI / 2, k => {
    const put = (c, w, h, d, x, y, z) => k.put(k.group(world, x, y, z), k.B(w, h, d), c);
    for (let j = 0; j < 5; j++) put(j % 2 ? 0xfaf6ea : 0xefe4c8, 0.85, 0.07, 1.05, -1.75, 0.94 + j * 0.075, -0.8);
    put(0xa8323a, 0.09, 0.42, 1.08, -1.3, 1.09, -0.8);
    for (const z of [-1.15, -0.8, -0.45]) put(0xe0303a, 0.05, 0.4, 0.05, -1.26, 1.12, z);
    const hand = k.hand(k.R); k.put(hand, k.B(0.07, 0.5, 0.07), 0xf4f4f8, 0, 0.12, 0, { emissive: 0x555566 });
    const thread = k.put(k.group(world), k.C(0.022, 0.022, 1, 6), 0xe0303a, 0, 0, 0, { emissive: 0x701018 });
    const from = new k.T.Vector3(-1.26, 1.32, -0.45), to = new k.T.Vector3(), way = new k.T.Vector3(), up = new k.T.Vector3(0, 1, 0);
    return t => {
      const u = (1 - Math.cos(t * 3)) / 2;
      k.arm(k.L, -1, 0.2); k.arm(k.R, -1.15 - u * 1.15, -0.15); k.torso.rotation.x = 0.2 - u * 0.1;
      me.updateMatrixWorld(true); hand.getWorldPosition(to); way.copy(to).sub(from);
      thread.position.copy(from).addScaledVector(way, 0.5); thread.scale.y = way.length(); thread.quaternion.setFromUnitVectors(up, way.normalize());
    };
  });
  // 압축기 돌리기: 손잡이를 돌리면 윗판이 내려가 책을 누른다
  const press = (me, world) => work(me, world, 1.35, 0.15, Math.PI / 2, k => {
    const handle = k.find('tag', 'handle').map(k.keep), plate = k.find('tag', 'plate').map(k.keep);
    const home = handle.map(m => m.position.clone()), high = plate.map(m => m.position.y);
    const sparks = k.puffs(8, 0xffe88a, 0.06, { emissive: 0xc89020, opacity: 1 });
    return t => {
      const a = Math.sin(t * 2.6) * 0.75, down = Math.min(1, t / 2) * 0.04;
      handle.forEach((m, i) => { const dx = home[i].x - 2.6; m.position.set(2.6 + dx * Math.cos(a), home[i].y - down, -dx * Math.sin(a)); m.rotation.y = a; });
      plate.forEach((m, i) => { m.position.y = high[i] - down; });
      k.arm(k.L, -2.15 + a * 0.35, 0.12); k.arm(k.R, -2.15 - a * 0.35, -0.12); k.torso.rotation.y = a * 0.2;
      sparks.forEach((m, i) => { const u = (t * 0.7 + i / 8) % 1, b = i * 0.8; m.parent.position.set(2.6 + Math.cos(b) * (0.7 + u * 0.4), 1.45 + u * 0.5, Math.sin(b) * (0.7 + u * 0.4)); m.scale.setScalar(Math.max(0.01, 1 - u)); });
    };
  });
  // 완성한 새 책: 책 더미에서 책이 날아와 두 손에 들린다
  const newBook = (me, world) => work(me, world, 0.2, -2.3, 0.5, k => {
    const book = k.group(k.torso);
    for (const [c, w, h, d, x, y, z] of [[0x27476e, 0.9, 1.15, 0.2, 0, 0, 0], [0xfaf6ea, 0.8, 1.05, 0.16, 0.08, 0, 0], [0x27476e, 0.9, 1.15, 0.04, 0, 0, 0.11], [0xe0303a, 0.1, 1.17, 0.23, -0.43, 0, 0], [0xf2c84b, 0.62, 0.05, 0.02, 0.02, -0.43, 0.14], [0xf2c84b, 0.62, 0.05, 0.02, 0.02, 0.43, 0.14]]) k.put(book, k.B(w, h, d), c, x, y, z);
    k.put(book, new k.T.OctahedronGeometry(0.2), 0xf2c84b, 0.02, 0.05, 0.16, { emissive: 0x8a6000 });
    const stack = k.torso.worldToLocal(new k.T.Vector3(2.3, 1.6, -3.4)), held = new k.T.Vector3(0, 1.1, 0.62);
    const stars = k.puffs(6, 0xffe88a, 0.09, { emissive: 0xc89020, opacity: 1 });
    return t => {
      const u = Math.min(1, t / 1), e = u * u * (3 - 2 * u);
      book.position.copy(stack).lerp(held, e); book.position.y += Math.sin(e * Math.PI) * 0.8; book.rotation.set(-0.18 * e, (1 - e) * Math.PI * 2, 0);
      k.arm(k.L, -1.9, 0.05); k.arm(k.R, -1.9, -0.05);
      stars.forEach((m, i) => { const v = (t * 0.6 + i / 6) % 1, b = i * 1.05 + t; m.parent.position.set(0.2 + Math.cos(b) * 0.95, 1.4 + v * 1.3, -2.3 + Math.sin(b) * 0.7); m.visible = u >= 1; m.scale.setScalar(Math.max(0.01, Math.sin(v * Math.PI))); });
    };
  });
  const at = (i, k) => (k > 0 && HOMES[i] && HOMES[i][k - 1]) || null;

  const make = (i, k0) => {
    const room = at(i, k0), T = THREE, { add, lambert } = World, g = room.own ? room.own() : new T.Group(), mats = new Map();
    const L = c => { if (!mats.has(c)) mats.set(c, lambert(c)); return mats.get(c); };
    const [floor, wall, trim] = room.colors || [], H = room.h;
    const k = { WOOD: 0x6b4526, W2: 0x8a5a34, IRON: 0x34343a };
    k.box = (c, w, h, d, x, y, z, ry = 0, rz = 0) => add(g, new T.BoxGeometry(w, h, d), L(c), x, y, z, m => m.rotation.set(0, ry, rz));
    k.cyl = (c, r0, r1, h, x, y, z, n = 14, rx = 0, rz = 0) => add(g, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => m.rotation.set(rx, 0, rz));
    k.ball = (c, r, x, y, z, sy = 1) => add(g, new T.SphereGeometry(r, 14, 10), L(c), x, y, z, m => { m.scale.y = sy; });
    k.cone = (c, r, h, x, y, z, n = 10, rx = 0) => add(g, new T.ConeGeometry(r, h, n), L(c), x, y, z, m => { m.rotation.x = rx; });
    k.gem = (c, r, x, y, z) => add(g, new T.DodecahedronGeometry(r), L(c), x, y, z);
    k.ring = (c, r, t, x, y, z, rx = 0) => add(g, new T.TorusGeometry(r, t, 8, 24), L(c), x, y, z, m => { m.rotation.x = rx; });
    k.glow = (c, r, x, y, z) => add(g, new T.SphereGeometry(r, 12, 9), new T.MeshBasicMaterial({ color: c }), x, y, z);
    k.table = (x, z, r, h, c = k.W2) => { k.cyl(c, r, r, 0.14, x, h, z, 18); k.cyl(k.WOOD, 0.14, 0.2, h, x, h / 2, z, 8); };

    // 나가는 발판
    const mat = () => { const { MAT } = Rooms; k.box(0xc4623f, 1.6, 0.08, 0.8, MAT.x, 0.04, MAT.z); k.box(0xf2c14e, 1.25, 0.09, 0.5, MAT.x, 0.05, MAT.z); };
    if (room.own) { mat(); return g; } // 벽과 바닥까지 직접 그린 방

    // 바닥: 벽 길에 앞쪽 점을 이은 모양
    const pts = [...room.path, ...FRONT], shape = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
    add(g, new T.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false }), L(floor), 0, -0.2, 0, m => { m.rotation.x = -PI / 2; });
    // 벽: 길을 따라 모양대로
    for (let n = 1; n < room.path.length; n++) {
      const [x0, z0] = room.path[n - 1], [x1, z1] = room.path[n], len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, seg = (c, y, h, d = 0.2, w = len) => k.box(c, w + 0.04, h, d, mx, y, mz, ry);
      const along = (step, f) => { const count = Math.max(1, Math.round(len / step)); for (let j = 0; j < count; j++) { const t = (j + 0.5) / count; f(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, j, len / count); } };
      const post = (x, z, c = trim, r = 0.14, h = H) => k.cyl(c, r, r, h, x, h / 2, z, 8);
      switch (room.style) {
        case 'solid': seg(wall, H / 2, H); seg(trim, H - 0.1, 0.22, 0.28); seg(trim, 0.3, 0.6, 0.26); break;
        case 'plank': seg(wall, H / 2, H); along(0.8, (x, z) => k.box(trim, 0.09, H, 0.28, x, H / 2, z, ry)); seg(trim, H, 0.2, 0.3); break;
        case 'log': for (let y = 0.27, j = 0; y < H; y += 0.5, j++) { const m = k.cyl(j % 2 ? wall : trim, 0.27, 0.27, len, mx, y, mz, 8); m.rotation.set(0, ry, PI / 2, 'YXZ'); } post(x0, z0); post(x1, z1); break;
        case 'stone': seg(trim, H / 2, H, 0.16); along(0.75, (x, z, j) => { for (let t = 0; t * 0.8 < H - 0.4; t++) k.gem((j + t) % 3 ? wall : trim, 0.42, x, 0.4 + t * 0.8, z); }); break;
        case 'window': seg(wall, 0.6, 1.2); seg(wall, H - 0.25, 0.5); along(1.4, (x, z) => { post(x, z, trim, 0.09); }); seg(0xbfe6f5, (H + 0.7) / 2, H - 1.7, 0.05); post(x1, z1, trim, 0.12); break;
        case 'drape': along(0.55, (x, z, j, w) => { k.box(j % 2 ? wall : trim, w + 0.02, H - (j % 2) * 0.14, j % 2 ? 0.14 : 0.24, x, H / 2, z, ry); }); seg(k.WOOD, H + 0.06, 0.14, 0.3); break;
        case 'rail': seg(trim, 1, 0.14, 0.18); along(0.55, (x, z) => post(x, z, wall, 0.06, 1)); post(x0, z0, trim, 0.16); post(x1, z1, trim, 0.16); seg(trim, H, 0.22, 0.24); break;
        case 'arch': seg(wall, H / 2, H); along(2, (x, z) => { k.box(trim, 1.1, 1.9, 0.26, x, 1, z, ry); const a = k.cyl(trim, 0.55, 0.55, 0.26, x, 1.95, z, 18); a.rotation.set(PI / 2, 0, -ry, 'YXZ'); a.rotation.y = ry; }); break;
        case 'columns': seg(wall, 0.45, 0.9); along(1.7, (x, z) => { post(x, z, wall, 0.2); k.box(trim, 0.55, 0.22, 0.55, x, H, z, ry); }); seg(trim, H + 0.2, 0.26, 0.4); break;
        case 'ice': along(0.95, (x, z, j, w) => { for (let t = 0; t * 0.6 < H; t++) { const inset = 1 - t * t * 0.006; k.box((j + t) % 2 ? wall : trim, w * 0.96, 0.56, 0.45, x * inset, 0.3 + t * 0.6, z * inset, ry); } }); break;
        case 'hull': seg(wall, H / 2, H); for (const y of [0.5, 1.3, 2.1]) seg(trim, y, 0.09, 0.3); along(1.5, (x, z) => { const p = k.ring(0xc8a040, 0.3, 0.07, x * 0.97, 1.7, z * 0.97); p.rotation.y = ry; const c = k.cyl(0x9fd4f2, 0.28, 0.28, 0.06, x * 0.97, 1.7, z * 0.97, 16); c.rotation.set(PI / 2, ry, 0, 'YXZ'); }); seg(trim, H, 0.3, 0.4); break;
        case 'drip': seg(wall, H / 2, H); seg(trim, H, 0.35, 0.34); along(0.6, (x, z, j) => k.ball(trim, 0.17, x, H - 0.3 - (j % 3) * 0.14, z, 1.7 + (j % 2))); break;
        case 'bubble': seg(wall, H / 2, H); along(1.3, (x, z, j) => { k.ball(0xbfeef6, 0.24 + (j % 3) * 0.07, x * 0.96, 1.6 + (j % 2) * 0.9, z * 0.96); }); seg(trim, 0.2, 0.4, 0.3); break;
      }
    }
    room.build(k);
    mat();
    return g;
  };
  return { HOMES, at, within, make };
})();
if (typeof module !== 'undefined') module.exports = Homes;
