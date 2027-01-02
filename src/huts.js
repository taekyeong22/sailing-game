// 주인 없는 집: 초가섬의 빈 초가집 11채와 도서관섬의 큰 도서관. 저마다 다른 방
const Huts = (() => {
  const ISLAND = 2, LIBRARY = 11, LIBRARY_ISLAND = 22, PI = Math.PI, BOX = [-4.2, 4.2, -3.6, 3.6];
  // at 반짝이는 곳, from 걸어가 서는 곳, motion 동작, seat [x, y, z, 방향]
  const S = (at, from, motion, pose = 'stand', seat = null) => ({ at, from, motion, pose, seat, fx: null });
  const LIST = [
    { name: '부엌', block: [[-3.7, -3.9, -0.1, -2.5], [-0.4, -3.9, 1, -3.2], [2.9, 0.3, 0.9], [-3.6, 0.2, 0.6], [-3.5, 1.7, 0.45], [-4.2, 2.3, -2.4, 3.6]], spots: [
      S([-2.3, 1.8, -3.2], [-1.9, -1.9], 'stir'),
      S([0.3, 1.4, -3.2], [0.3, -2.3], 'fan'),
      S([2.9, 1.3, 0.3], [1.4, 0.4], 'eat', 'sit', [1.65, 0.02, 0.35, PI / 2])],
    build: h => {
      h.box(0xa9927a, 3.6, 1.1, 1.4, -1.9, 0.55, -3.2); for (const x of [-2.9, -1.2]) { h.ball(h.IRON, 0.7, x, 1.3, -3.2, 0.55); h.cyl(0x55555c, 0.55, 0.55, 0.1, x, 1.62, -3.2); h.ball(h.IRON, 0.12, x, 1.75, -3.2); }
      h.box(0x2a2018, 0.9, 0.7, 0.2, 0.3, 0.4, -3.55); h.box(0x8b8279, 1.3, 1, 0.5, 0.3, 0.5, -3.9); h.glow(0xff8a30, 0.28, 0.3, 0.35, -3.35); h.cone(0xffc23a, 0.18, 0.5, 0.3, 0.7, -3.35);
      for (const y of [1.6, 2.5]) { h.box(h.WOOD, 3, 0.12, 0.6, 2.6, y, -3.8); for (let k = 0; k < 5; k++) h.cyl(k % 2 ? h.CREAM : 0x8fae9a, 0.22, 0.14, 0.2, 1.4 + k * 0.6, y + 0.17, -3.8); }
      h.table(2.9, 0.3, 0.9, 0.6); for (const [x, z] of [[2.6, 0.1], [3.25, 0.4]]) { h.cyl(h.CREAM, 0.24, 0.16, 0.18, x, 0.77, z); h.ball(0xffffff, 0.17, x, 0.85, z, 0.6); }
      h.jar(-3.6, 0.2, 0.9); h.jar(-3.5, 1.7, 0.65); for (let k = 0; k < 5; k++) h.cyl(0x8a5a34, 0.11, 0.11, 1.3, -3.4 + (k % 3) * 0.28, 0.12 + Math.floor(k / 3) * 0.22, 3, 7, Math.PI / 2);
    } },
    { name: '사랑방', block: [[-3.2, -1.9, -1.2, 0.1], [0.8, -3.6, 3, -2.45]], spots: [
      S([-2.2, 1.4, -0.9], [-0.6, -0.6], 'knock', 'sit', [-0.85, 0.02, -0.9, -PI / 2]),
      S([1.9, 1.5, -2.7], [1.9, -1.6], 'write', 'sit', [1.9, 0.02, -2.0, PI]),
      S([3.1, 1.2, 1], [1.8, 1], 'fan', 'sit', [3.1, 0.2, 1, -PI / 2])],
    build: h => {
      h.box(0xd9a84a, 2, 0.6, 2, -2.2, 0.3, -0.9); for (let k = 0; k < 7; k++) { h.box(0x3a2a18, 1.7, 0.02, 0.03, -2.2, 0.62, -1.7 + k * 0.27); h.box(0x3a2a18, 0.03, 0.02, 1.7, -3 + k * 0.27, 0.62, -0.9); }
      for (let k = 0; k < 9; k++) h.ball(k % 2 ? 0x1c1c1c : 0xffffff, 0.13, -2.73 + (k * 5 % 7) * 0.27, 0.68, -1.43 + (k * 3 % 5) * 0.27, 0.45);
      h.box(h.W2, 2.2, 0.14, 0.9, 1.9, 0.75, -2.9); for (const x of [1, 2.8]) h.box(h.WOOD, 0.14, 0.7, 0.8, x, 0.35, -2.9); for (let k = 0; k < 3; k++) h.box([0x27476e, 0x8a2f3a, 0x35603a][k], 0.7, 0.16, 0.5, 1.3, 0.9 + k * 0.17, -2.9, k * 0.2); h.box(h.CREAM, 0.8, 0.05, 0.55, 2.4, 0.85, -2.9);
      for (const x of [-1.6, 0, 1.6]) { h.box(0xf7f0dc, 1, 2.4, 0.08, x, 2.3, -3.95); h.box(0x8a2f3a, 1.2, 0.14, 0.16, x, 3.55, -3.95); h.box(0x8a2f3a, 1.2, 0.14, 0.16, x, 1.05, -3.95); h.box(0x2a2a2a, 0.12, 1.4, 0.04, x, 2.3, -3.9, 0, 0.2); h.ball(0x2a2a2a, 0.18, x + 0.2, 2.8, -3.9, 0.7); }
      h.cushion(0x7a3550, 3.1, 1); h.cushion(0x27476e, -3.2, 1.2);
    } },
    { name: '안방', block: [[-3.65, -3.2, -1.75, -0.4], [-0.1, -4, 2.5, -3.2], [2.6, 0.2, 0.7], [2.7, -2.6, 4.2, -1.8]], spots: [
      S([-2.7, 1.2, -1.8], [-1.3, -1.4], 'lie', 'lie', [-2.7, 0.32, -1.9, 0]),
      S([1.2, 2, -3.2], [1.2, -2.4], 'wipe'),
      S([2.6, 1.2, 0.2], [1.3, 0.3], 'warm')],
    build: h => {
      h.box(0xd8412f, 1.9, 0.2, 2.8, -2.7, 0.1, -1.8); h.box(h.CREAM, 1.9, 0.26, 0.8, -2.7, 0.2, -2.9); h.box(0x2f7a6a, 1.9, 0.14, 1.6, -2.7, 0.26, -1.2); h.box(0xffd36a, 1.9, 0.16, 0.25, -2.7, 0.27, -2);
      h.box(0x6b3a22, 2.6, 2.6, 0.8, 1.2, 1.3, -3.6); for (const x of [0.55, 1.85]) { h.box(0x8a4a2a, 1.15, 2.2, 0.1, x, 1.35, -3.16); h.cyl(0xc8a040, 0.22, 0.22, 0.06, x, 1.35, -3.08, 12, Math.PI / 2); }
      for (let k = 0; k < 3; k++) h.box([0xd8412f, 0x2f7a6a, 0xffd36a][k], 1.8, 0.3, 0.7, 1.2, 2.77 + k * 0.31, -3.6);
      h.cyl(0x8a7a50, 0.7, 0.5, 0.5, 2.6, 0.35, 0.2, 12); h.glow(0xff8a30, 0.3, 2.6, 0.58, 0.2); h.box(0x6b3a22, 1.4, 0.9, 0.8, 3.4, 0.45, -2.2); h.ball(h.CREAM, 0.35, 3.4, 1.2, -2.2);
    } },
    { name: '서당', block: [[0, -2.4, 1], [-3.05, -0.2, -1.75, 0.6], [1.75, -0.2, 3.05, 0.6], [-3.05, 1.6, -1.75, 2.4], [1.75, 1.6, 3.05, 2.4]], spots: [
      S([0, 1.5, -2.4], [0, -0.9], 'bow'),
      S([-2.4, 1.2, 0.2], [-1.1, -0.2], 'read', 'sit', [-2.4, 0.02, 1.0, PI]),
      S([2.4, 1.2, 0.2], [1.1, -0.2], 'write', 'sit', [2.4, 0.02, 1.0, PI])],
    build: h => {
      h.table(0, -2.4, 1, 0.9, 0x6b3a22); h.box(h.CREAM, 0.7, 0.06, 0.5, 0, 1, -2.4); h.cyl(0x8a6238, 0.04, 0.04, 1.3, 0.6, 1.02, -2.2, 6, 0, 1.4); h.cushion(0x35603a, 0, -3.3, 0.7);
      for (const x of [-2.4, 2.4]) for (const z of [0.2, 2]) { h.box(h.W2, 1.3, 0.12, 0.8, x, 0.55, z); for (const dx of [-0.55, 0.55]) h.box(h.WOOD, 0.1, 0.5, 0.7, x + dx, 0.25, z); h.box(h.CREAM, 0.6, 0.04, 0.45, x - 0.15, 0.63, z); h.cyl(0x1c1c1c, 0.14, 0.16, 0.1, x + 0.4, 0.66, z, 8); }
      for (let k = 0; k < 4; k++) { h.box(0xf7f0dc, 0.9, 1.6, 0.06, -2.4 + k * 1.6, 2.5, -3.95); for (let j = 0; j < 3; j++) h.box(0x1c1c1c, 0.35 - j * 0.05, 0.09, 0.03, -2.4 + k * 1.6, 3 - j * 0.45, -3.9, 0, (j + k) % 3 * 0.5 - 0.5); }
    } },
    { name: '방앗간', block: [[-2.3, -3.6, -0.9, 0.2], [2.2, -2, 0.8], [2.6, 0.1, 4.2, 2.4]], spots: [
      S([-1.6, 1.6, -1.4], [-0.3, -0.6], 'pound'),
      { ...S([2.2, 1.6, -2], [1.0, -1.4], 'grind'), spin: [[2.4, 1.5, -2], [2.2, 1, -2]] },
      S([3, 1.6, 1.2], [1.3, 1.2], 'carry')],
    build: h => {
      h.box(h.W2, 0.45, 0.35, 3.6, -1.6, 0.9, -1.6, 0, 0, 0.08); h.cyl(h.WOOD, 0.14, 0.14, 1.4, -1.6, 0.7, -1, 8, 0, Math.PI / 2); for (const x of [-2.2, -1]) h.box(h.WOOD, 0.2, 0.9, 0.3, x, 0.45, -1); h.cyl(h.WOOD, 0.16, 0.16, 0.9, -1.6, 0.75, -3.2, 8); h.cyl(0x8b8279, 0.7, 0.55, 0.45, -1.6, 0.22, -3.25, 12);
      h.cyl(0x77736c, 0.75, 0.55, 1, 2.2, 0.5, -2, 12); h.cyl(h.W2, 0.16, 0.22, 1.7, 2.4, 1.5, -2, 8, 0, -0.25); h.ball(0xffffff, 0.45, 2.2, 1, -2, 0.3);
      for (const [x, z, s] of [[3.2, 0.6, 1], [3.5, 1.9, 0.8], [2.3, 1.5, 0.7]]) { h.ball(0xd9c08a, 0.6 * s, x, 0.55 * s, z, 1.1); h.cyl(0xc4a870, 0.2 * s, 0.34 * s, 0.3 * s, x, 1.25 * s, z, 10); }
      for (let k = 0; k < 7; k++) { const x = -3.6 + k * 0.55; h.cyl(0xe0b040, 0.05, 0.05, 1, x, 2.9, -3.9, 5); h.ball(0xf2c84b, 0.18, x, 2.35, -3.9, 1.5); } h.box(h.WOOD, 4.2, 0.12, 0.12, -1.9, 3.45, -3.95);
    } },
    { name: '베틀방', block: [[-3, -2.8, -0.6, -0.5], [1.2, -2.4, 3, -1.1], [2, 1.1, 4.1, 1.9], [-3.2, 1.6, 0.6]], spots: [
      S([-1.8, 2, -1.6], [-1.8, 0.2], 'knit'),
      S([2.1, 1.5, -2], [1.4, -0.7], 'wind'),
      S([2.9, 1.2, 1.4], [1.4, 1.6], 'pick')],
    build: h => {
      for (const x of [-2.9, -0.7]) { h.box(h.WOOD, 0.2, 2.6, 0.2, x, 1.3, -2.6); h.box(h.WOOD, 0.2, 1.2, 0.2, x, 0.6, -0.6); h.box(h.WOOD, 0.18, 0.18, 2.2, x, 1, -1.6); }
      h.box(h.W2, 2.4, 0.18, 0.2, -1.8, 2.55, -2.6); h.box(h.W2, 2.4, 0.2, 0.3, -1.8, 1.05, -0.6); for (let k = 0; k < 13; k++) h.rope(-2.75 + k * 0.16, 2.5, -2.6, -2.75 + k * 0.16, 1.1, -0.65, 0xf7f3ea); h.box(0x2f6f9a, 2, 0.06, 0.8, -1.8, 1.32, -1, 0, 0, 0.6);
      h.ring(h.W2, 0.85, 0.07, 2.1, 1.1, -2); for (let k = 0; k < 4; k++) h.box(h.WOOD, 1.6, 0.07, 0.07, 2.1, 1.1, -2, 0, k * Math.PI / 4); h.box(h.WOOD, 0.3, 0.3, 1.4, 2.1, 0.2, -1.8);
      for (let k = 0; k < 7; k++) h.ball([0xd8412f, 0x2f6f9a, 0xffd36a, 0x6f9a4a][k % 4], 0.28, 2.2 + (k % 4) * 0.5, 0.28 + Math.floor(k / 4) * 0.45, 1.4 + Math.floor(k / 4) * 0.2);
      h.cyl(0x8a5a34, 0.55, 0.45, 0.4, -3.2, 0.2, 1.6, 12); for (let k = 0; k < 4; k++) h.ball(0xffffff, 0.24, -3.35 + (k % 2) * 0.35, 0.5, 1.45 + Math.floor(k / 2) * 0.3);
    } },
    { name: '대장간', block: [[-3.2, -3.9, -0.8, -2.5], [0.9, -1, 0.75], [3, 0.8, 0.8]], spots: [
      S([-2, 2, -3], [-2, -1.7], 'warm'),
      { ...S([0.9, 1.6, -1], [0.3, 0.2], 'hammer'), hold: [[0.7, 1.28, -0.9], [0.25, 1.38, -0.9]] },
      S([3, 1.4, 0.8], [1.6, 1], 'dip')],
    build: h => {
      h.box(0x6e675c, 2.4, 1.2, 1.4, -2, 0.6, -3.2); h.box(0x57524a, 1.6, 2.4, 0.5, -2, 2.4, -3.8); h.glow(0xff5a20, 0.42, -2, 1.25, -3); for (let k = 0; k < 6; k++) h.ball(0x2a2018, 0.22, -2.7 + k * 0.28, 1.25, -2.8, 0.7); h.cone(0xffc23a, 0.3, 0.9, -2, 1.75, -3.2);
      h.cyl(h.WOOD, 0.45, 0.55, 0.8, 0.9, 0.4, -1, 9); h.box(h.IRON, 1.3, 0.35, 0.6, 0.9, 0.98, -1); h.cone(h.IRON, 0.22, 0.6, 1.8, 1, -1, 8, -Math.PI / 2); h.cyl(h.W2, 0.07, 0.07, 1, 0.7, 1.28, -0.9, 6, 0, 1.35); h.box(0x55555c, 0.25, 0.3, 0.5, 0.25, 1.38, -0.9);
      h.cyl(h.W2, 0.75, 0.65, 0.9, 3, 0.45, 0.8, 12); h.cyl(0x3d6f86, 0.66, 0.66, 0.06, 3, 0.9, 0.8, 12);
      for (let k = 0; k < 6; k++) { h.cyl(h.WOOD, 0.05, 0.05, 1.5, 0.9 + k * 0.5, 2.1, -3.9, 6); h.box(h.IRON, k % 2 ? 0.45 : 0.18, k % 2 ? 0.25 : 0.5, 0.1, 0.9 + k * 0.5, 2.9, -3.9); } h.box(h.WOOD, 3.2, 0.14, 0.14, 2.15, 3, -3.98);
    } },
    { name: '약방', block: [[-3.9, -4, 0.3, -3.3], [1.6, -1.6, 0.7], [3, 0.8, 0.7]], spots: [
      S([-1.8, 2.4, -3.2], [-1.8, -2.4], 'pick'),
      S([1.6, 1.4, -1.6], [0.5, -0.8], 'blow'),
      S([3, 1.3, 0.8], [1.7, 1.1], 'grind')],
    build: h => {
      h.box(0x6b3a22, 4.2, 2.8, 0.7, -1.8, 1.4, -3.65); for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) { h.box(0x9a6a40, 0.6, 0.55, 0.08, -3.55 + k * 0.7, 0.45 + j * 0.65, -3.26); h.ball(0xc8a040, 0.06, -3.55 + k * 0.7, 0.45 + j * 0.65, -3.18); }
      h.cyl(0x8b8279, 0.6, 0.7, 0.4, 1.6, 0.2, -1.6, 10); h.glow(0xff8a30, 0.18, 1.6, 0.25, -0.95); h.ball(0x5a3a2a, 0.5, 1.6, 0.85, -1.6, 0.85); h.cyl(0x3a241a, 0.3, 0.3, 0.12, 1.6, 1.3, -1.6); for (let k = 0; k < 3; k++) h.ball(0xf4f4f4, 0.1 + k * 0.04, 1.6 + k * 0.1, 1.6 + k * 0.32, -1.6);
      h.table(3, 0.8, 0.7, 0.6); h.cyl(0x77736c, 0.32, 0.22, 0.3, 3, 0.82, 0.8, 10); h.cyl(h.W2, 0.07, 0.09, 0.7, 3.1, 1.15, 0.8, 6, 0, -0.4);
      for (let k = 0; k < 7; k++) { const x = 0.9 + k * 0.48; h.rope(x, 3.7, -3.9, x, 3.1, -3.9); h.cone([0x6f8a3a, 0x8a7a40, 0x4f7a45][k % 3], 0.2, 0.7, x, 2.75, -3.9, 7, Math.PI); }
    } },
    { name: '주막', block: [[-3.7, -2.8, -1.3, -0.4], [0.5, -4, 3.2, -2.7], [1.6, -0.3, 3.8, 1.5], [-3.4, 1.4, 0.45]], spots: [
      S([-2.2, 1.4, -1.6], [-0.1, -1.2], 'eat', 'sit', [-0.95, 0.47, -1.6, -PI / 2]),
      S([1.8, 1.8, -3], [1.6, -1.9], 'lid'),
      S([2.7, 1.3, 0.6], [1.0, 0.8], 'pour', 'sit', [1.95, 0.4, 0.6, PI / 2])],
    build: h => {
      h.box(h.W2, 3, 0.45, 2.4, -2.2, 0.22, -1.6); for (let k = 0; k < 8; k++) h.box(h.WOOD, 0.04, 0.02, 2.4, -3.55 + k * 0.38, 0.46, -1.6); h.table(-2.2, -1.6, 0.8, 0.9); for (const x of [-2.45, -1.9]) { h.cyl(0x3a2a22, 0.26, 0.18, 0.22, x, 1.08, -1.6); h.cyl(0xc8682f, 0.2, 0.2, 0.03, x, 1.2, -1.6); }
      h.jar(1.2, -3.3, 1.1); h.jar(2.5, -3.3, 1.1); h.cyl(h.W2, 0.2, 0.14, 0.18, 1.2, 1.55, -3.3); h.box(0xf7f0dc, 1, 1.4, 0.08, 3.8, 2.5, -3.95); h.ball(0x1c1c1c, 0.3, 3.8, 2.5, -3.9, 1.1);
      h.box(0xc9ad7a, 2.2, 0.4, 1.8, 2.7, 0.2, 0.6); h.table(2.7, 0.6, 0.55, 0.75); h.cyl(h.CREAM, 0.16, 0.12, 0.2, 2.6, 0.92, 0.6); h.ball(0x6f9a7a, 0.24, 3, 1.05, 0.6); h.cushion(0xb5482f, -3.4, 1.4, 0.45);
    } },
    { name: '외양간', block: [[-4.3, -3.9, -0.4, -0.6], [1.8, -2.9, 0.7], [2.5, -0.5, 4.3, 2.2]], spots: [
      S([-2.2, 2.2, -2.8], [-1.8, 0.1], 'pet'),
      S([1.8, 1.4, -2.9], [1.3, -1.4], 'water'),
      S([2.7, 1.4, 0.6], [1.4, 0.9], 'music', 'sit', [2.55, 0.35, 0.6, -PI / 2])],
    build: h => {
      for (let k = 0; k < 6; k++) h.box(h.WOOD, 0.18, 1.4, 0.18, -4 + k * 0.7, 0.7, -1.7); for (const y of [0.7, 1.25]) h.box(h.W2, 3.7, 0.14, 0.12, -2.25, y, -1.7);
      h.ball(0xc48a4a, 0.85, -2.6, 1, -2.9, 0.85); h.ball(0xc48a4a, 0.55, -1.7, 1.7, -2.6); h.ball(0xe8c9a0, 0.3, -1.6, 1.55, -2.15, 0.75); for (const x of [-2.05, -1.35]) { h.cone(h.CREAM, 0.1, 0.35, x, 2.3, -2.65, 7); h.ball(0x1c1c1c, 0.08, x * 0.55 - 0.77, 1.82, -2.12); }
      h.box(h.W2, 1.8, 0.45, 0.6, -2, 0.22, -0.9); h.box(0xd9b85a, 1.6, 0.14, 0.45, -2, 0.48, -0.9);
      for (const [x, z] of [[1.3, -2.8], [2, -3.3], [2.4, -2.5]]) { h.ball(0xffe14a, 0.25, x, 0.26, z); h.ball(0xffe14a, 0.17, x, 0.58, z + 0.12); h.cone(0xf08a20, 0.06, 0.14, x, 0.56, z + 0.34, 6, Math.PI / 2); }
      for (const [x, y, z, r] of [[3.3, 0.5, 0.2, 1], [3.5, 0.5, 1.5, 0.8], [3.4, 1.2, 0.8, 0.7]]) h.ball(0xd9b85a, r, x, y, z, 0.65);
    } },
    { name: '옹기 공방', block: [[-1.9, -1.6, 0.8], [0.4, -4, 3, -2.4], [2.3, -1.3, 0.4], [3.3, -0.2, 0.8], [3.4, 1.7, 0.6]], spots: [
      S([-1.9, 1.6, -1.6], [-0.6, -0.9], 'turn'),
      S([1.7, 2, -3], [1.3, -1.5], 'chop'),
      S([3, 2, 0.9], [1.7, 0.7], 'knock')],
    build: h => {
      h.cyl(h.WOOD, 0.3, 0.4, 0.55, -1.9, 0.28, -1.6, 10); h.cyl(h.W2, 0.8, 0.8, 0.14, -1.9, 0.62, -1.6, 20); h.cyl(0xb06a42, 0.34, 0.26, 0.55, -1.9, 0.97, -1.6, 14); h.cyl(0x9a5a36, 0.24, 0.24, 0.06, -1.9, 1.27, -1.6, 14);
      h.ball(0x9a6a4a, 1.3, 1.7, 0.4, -3.6, 1.1); h.box(0x1c1410, 0.8, 0.8, 0.3, 1.7, 0.55, -2.4); h.glow(0xff7a20, 0.22, 1.7, 0.4, -2.35);
      h.jar(3.3, -0.2, 1.3); h.jar(3.4, 1.7, 0.9); h.jar(2.3, -1.3, 0.6, 0x8a5236);
      for (const y of [1.7, 2.6]) { h.box(h.WOOD, 2.8, 0.12, 0.55, -2.6, y, -3.8); for (let k = 0; k < 4; k++) h.cyl([0xb06a42, 0x6e3f2a, 0x8fae9a][(k + (y > 2 ? 1 : 0)) % 3], 0.16, 0.28, 0.45, -3.7 + k * 0.72, y + 0.3, -3.8); }
    } },
  ];
  // ---------- 도서관 ----------
  const BOOKS = [0xb8323a, 0x2f6f9a, 0x4a8a5a, 0xd9a02e, 0x7a4a9a, 0xf4e8c8], PAPER = 0xfaf0d8;
  // 상호작용 연출: 자세를 잡고 소품을 만든 뒤 움직인다. stop() 이 모두 치우고 되돌린다.
  const act = (me, world, set) => {
    const k = Acts.kit(me, world); [k.L, k.R, k.torso].forEach(k.keep);
    const step = set(k), held = { t: 0 };
    const update = t => { held.t = t; step(t); };
    update(0);
    return { update, stop: k.stop };
  };
  // 앉아서 책 읽기: 무릎 위에 책을 펴 들고 책장을 넘긴다
  const readBook = (me, world) => act(me, world, k => {
    const book = k.group(k.torso, 0, 1.0, 0.72); book.rotation.x = -0.65;
    k.put(book, k.B(1, 0.07, 0.65), 0x5a2a7a);
    for (const s of [-1, 1]) k.put(book, k.B(0.46, 0.05, 0.6), PAPER, s * 0.24, 0.07, 0).rotation.z = s * 0.18;
    const leaf = k.group(book, 0, 0.12, 0); k.put(leaf, k.B(0.44, 0.015, 0.58), 0xfff8e8, 0.22, 0, 0);
    return t => { const u = t % 3; leaf.rotation.z = u < 0.7 ? 0.18 + u / 0.7 * (PI - 0.36) : 0.18; k.arm(k.L, -1.25, 0.15); k.arm(k.R, u < 0.7 ? -1.55 : -1.25, -0.15); k.torso.rotation.x = 0.18; };
  });
  // 사다리 위에서 책 꺼내기
  const highBook = (me, world) => act(me, world, k => {
    k.keep(me); me.rotation.y = PI;
    const book = k.group(k.R, 0.1, -0.75, 0.08);
    k.put(book, k.B(0.16, 0.55, 0.42), 0xb8323a); k.put(book, k.B(0.12, 0.5, 0.44), PAPER, 0.04, 0, 0);
    return t => { const u = Math.min(1, t / 1.2), look = Math.max(0, Math.min(1, (t - 1.6) / 0.6)); book.visible = t > 0.6; k.arm(k.R, -2.9 + look * 1.5, -0.1); k.arm(k.L, -2.3 + u * 0.1, 0.25); book.rotation.y = look * (PI / 2); k.torso.rotation.x = look * 0.14; };
  });
  // 큰 책 펼치기: 책장이 넘어가고 빛 조각이 피어오른다
  const BIG = { x: 2.4, z: 0.4, turn: -0.35 };
  const bigBook = (me, world) => act(me, world, k => {
    k.keep(me); me.rotation.y = Math.atan2(BIG.x - me.position.x, BIG.z - me.position.z);
    const spine = k.group(world, BIG.x, 1.27, BIG.z); spine.rotation.y = BIG.turn;
    const leaf = k.group(spine); k.put(leaf, k.B(0.74, 0.02, 0.96), 0xfff8e8, 0.37, 0, 0);
    const bits = [...Array(36)].map((_, j) => { const g = k.group(world); k.put(g, new k.T.OctahedronGeometry(0.05 + (j % 5) * 0.014), j % 3 ? 0xffe27a : 0x9adcff, 0, 0, 0, { emissive: j % 3 ? 0xc89020 : 0x2a7ab0 }); return g; });
    return t => {
      const u = (t * 0.8) % 1; leaf.rotation.z = 0.08 + u * (PI - 0.16);
      k.arm(k.L, -1.35, 0.2); k.arm(k.R, -1.35 - Math.sin(u * PI) * 0.5, -0.2); k.torso.rotation.x = 0.16;
      bits.forEach((b, j) => { const v = (t * 0.28 + j / 36) % 1, a = j * 2.4 + t, r = 0.15 + v * 0.9; b.position.set(BIG.x + Math.cos(a) * r, 1.4 + v * 2.6, BIG.z + Math.sin(a) * r); b.scale.setScalar(Math.max(0.01, Math.min(1, t) * (1 - v))); });
    };
  });
  const LIB_LADDER = { climb: [[1.45, 0, -2.25], [1.45, 2.3, -2.4]], face: PI };
  LIST.push({ name: '큰 도서관', own: true, floor: 0x6a4432,
    block: [[-4.3, -4, 4.3, -2.75], [-4.3, -2, -3.45, 3], [-0.9, 0.1, 1.2], [2.4, 0.4, 0.9], [-3, 2.4, 0.65], [3.4, -1.5, 0.55]],
    spots: [
      { ...S([-0.9, 1.6, 0.1], [0.3, 1.6], 'read', 'sit', [0.3, 0.02, 1.6, 0.3]), play: readBook },
      { ...S([1.45, 3.5, -2.55], [1.45, -1.7], 'pick'), ...LIB_LADDER, play: highBook },
      { ...S([2.4, 1.9, 0.4], [1.7, 1.3], 'peek'), play: bigBook }],
    build: h => {
      h.box(0xd9a02e, 5.9, 0.012, 4.7, 0.2, 0.012, 0.4); h.box(0x8a3f4a, 5.6, 0.02, 4.4, 0.2, 0.02, 0.4);
      h.box(0x4a3028, 9, 5.6, 0.25, 0, 2.8, -4.1); h.box(0x432a24, 0.25, 5.6, 5.6, -4.5, 2.8, -1.2);
      // 책장: side 면 왼쪽 벽을 따라 돌려 세운다
      const shelf = (x, z, side, n) => {
        const at = (c, w, ht, d, dx, y, dz) => (side ? h.box(c, d, ht, w, x + dz, y, z - dx) : h.box(c, w, ht, d, x + dx, y, z + dz));
        at(0x7a4a2c, 2.5, 5.3, 0.45, 0, 2.65, 0);
        for (let r = 0; r < 5; r++) { at(0xa87a4a, 2.6, 0.1, 0.62, 0, 0.32 + r * 1.02, 0.14); for (let j = 0; j < 9; j++) { const ht = 0.62 + ((j * 7 + r * 3 + n) % 5) * 0.05; at(BOOKS[(j * 5 + r * 3 + n) % 6], 0.22, ht, 0.26, -1.07 + j * 0.268, 0.38 + r * 1.02 + ht / 2, 0.3); } }
      };
      [-2.7, 0, 2.7].forEach((x, n) => shelf(x, -3.75, false, n)); [-0.7, 1.9].forEach((z, n) => shelf(-4.15, z, true, n + 3));
      // 사다리
      for (let j = 0; j < 11; j++) h.box(0xc89a5a, 0.85, 0.09, 0.1, 1.45, 0.3 + j * 0.42, -2.6 - j * 0.04);
      for (const x of [1.02, 1.88]) h.box(0xc89a5a, 0.09, 5, 0.09, x, 2.4, -2.85);
      // 책상, 펼친 책, 초록 등
      h.table(-0.9, 0.1, 1.15, 0.95); for (const [x, r] of [[-1.15, 0.12], [-0.72, -0.12]]) h.box(PAPER, 0.42, 0.07, 0.6, x, 1.06, 0.1, 0.25, r);
      h.cyl(0xd9a02e, 0.04, 0.04, 0.6, -0.4, 1.3, -0.45, 6); h.cone(0x2a6a4a, 0.32, 0.3, -0.4, 1.72, -0.45, 12); h.glow(0xffe2a0, 0.12, -0.4, 1.52, -0.45);
      // 큰 책 받침
      h.cyl(h.WOOD, 0.1, 0.35, 1, BIG.x, 0.5, BIG.z, 8); h.box(0x5a2a7a, 1.7, 0.16, 1.15, BIG.x, 1.07, BIG.z, BIG.turn);
      for (const s of [-1, 1]) h.box(PAPER, 0.76, 0.12, 1, BIG.x + s * 0.38 * Math.cos(BIG.turn), 1.18, BIG.z - s * 0.38 * Math.sin(BIG.turn), BIG.turn);
      // 지구본, 쌓인 책, 날아다니는 책
      h.cyl(0xd9a02e, 0.04, 0.04, 0.5, -3, 0.25, 2.4, 6); h.ball(0x3a7ac0, 0.55, -3, 1, 2.4); h.ball(0x5ab860, 0.2, -2.7, 1.2, 2.7);
      for (let j = 0; j < 7; j++) h.box(BOOKS[j % 6], 0.75 - (j % 3) * 0.08, 0.15, 0.55, 3.4, 0.08 + j * 0.15, -1.5, j * 0.4);
      for (let j = 0; j < 7; j++) { const x = -2.8 + (j * 37 % 11) * 0.5, y = 3.7 + (j * 5 % 4) * 0.4, z = -1.6 + (j * 3 % 5) * 0.4; for (const s of [-1, 1]) h.box(PAPER, 0.24, 0.03, 0.34, x + s * 0.11, y, z, 0.4, s * 0.45); }
    } });
  const make = n => {
    const T = THREE, { add, lambert } = World, g = new T.Group(), mats = new Map();
    const L = c => { if (!mats.has(c)) mats.set(c, lambert(c)); return mats.get(c); };
    const h = { WOOD: 0x6b4526, W2: 0x8a5a34, IRON: 0x34343a, CREAM: 0xf7f3ea };
    h.box = (c, w, ht, d, x, y, z, ry = 0, rz = 0) => add(g, new T.BoxGeometry(w, ht, d), L(c), x, y, z, m => m.rotation.set(0, ry, rz));
    h.cyl = (c, r0, r1, ht, x, y, z, n = 14, rx = 0, rz = 0) => add(g, new T.CylinderGeometry(r0, r1, ht, n), L(c), x, y, z, m => m.rotation.set(rx, 0, rz));
    h.ball = (c, r, x, y, z, sy = 1) => add(g, new T.SphereGeometry(r, 14, 10), L(c), x, y, z, m => { m.scale.y = sy; });
    h.cone = (c, r, ht, x, y, z, n = 10, rx = 0) => add(g, new T.ConeGeometry(r, ht, n), L(c), x, y, z, m => { m.rotation.x = rx; });
    h.ring = (c, r, t, x, y, z) => add(g, new T.TorusGeometry(r, t, 8, 24), L(c), x, y, z);
    h.glow = (c, r, x, y, z) => add(g, new T.SphereGeometry(r, 12, 9), new T.MeshBasicMaterial({ color: c }), x, y, z);
    h.table = (x, z, r, ht, c = h.W2) => { h.cyl(c, r, r, 0.14, x, ht, z, 18); h.cyl(h.WOOD, 0.14, 0.2, ht, x, ht / 2, z, 8); };
    h.cushion = (c, x, z, r = 0.55) => h.cyl(c, r, r, 0.2, x, 0.11, z, 16);
    h.jar = (x, z, s, c = 0x6e3f2a) => { h.ball(c, 0.6 * s, x, 0.6 * s, z, 1.12); h.cyl(0x55301f, 0.34 * s, 0.34 * s, 0.14, x, 1.28 * s, z); };
    h.rope = (x0, y0, z0, x1, y1, z1, c = 0xd9c9a0) => { const a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1), m = h.cyl(c, 0.035, 0.035, a.distanceTo(b), 0, 0, 0, 5); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); };
    // 바닥과 뒤, 왼쪽 벽 (흙벽에 나무 기둥)
    const floor = LIST[n].floor || [0x9a6b3e, 0xc9a36a, 0xc9ad7a, 0xb99a68, 0x8a7458, 0xa67c4e, 0x6e6258, 0xb08a58, 0xc9ad7a, 0x9a8250, 0x8f775c][n];
    h.box(floor, 9, 0.2, 8, 0, -0.1, 0);
    if (!LIST[n].own) { h.box(0xead9b0, 9, 3.8, 0.25, 0, 1.9, -4.1); h.box(0xe4d0a2, 0.25, 3.8, 4, -4.5, 1.9, -2);
    for (const x of [-4.4, 0, 4.4]) h.box(h.WOOD, 0.28, 4, 0.28, x, 2, -4); h.box(h.WOOD, 9.2, 0.32, 0.32, 0, 3.95, -4); h.box(h.WOOD, 0.32, 0.32, 4, -4.45, 3.95, -2); }
    LIST[n].build(h);
    // 나가는 발판
    h.box(0xc4623f, 1.6, 0.08, 0.8, Rooms.MAT.x, 0.04, Rooms.MAT.z); h.box(0xf2c14e, 1.25, 0.09, 0.5, Rooms.MAT.x, 0.05, Rooms.MAT.z);
    return g;
  };
  LIST.forEach(r => { r.box = BOX; });
  // 섬의 초가집 문. 세계를 만들 때 집 자리와 앞을 보는 방향을 알려 준다.
  const fronts = [];
  const register = (n, x, z, turn, out = 4.4) => { fronts[n] = { x: x + Math.sin(turn) * out, z: z + Math.cos(turn) * out, hx: x, hz: z, hut: n }; };
  const doors = i => (i === ISLAND ? fronts.slice(0, LIBRARY) : i === LIBRARY_ISLAND && fronts[LIBRARY] ? [fronts[LIBRARY]] : []);
  return { ISLAND, LIBRARY, LIBRARY_ISLAND, LIST, make, register, doors };
})();
if (typeof module !== 'undefined') module.exports = Huts;
