// 보물지도의 보물 9가지와 땅의 X 표시, 상자. 지도 병을 주우면 그 섬에 보물이 생긴다.
const Treasure = (() => {
  const NAMES = ['해넘이 호박 반지', '불꽃 루비 왕관', '은빛 회중시계', '옥 비녀', '황금 낙타상', '청동 거울', '금거북 옥새', '달빛 수정잔', '용의 여의주'];
  // 보물마다 [지도가 든 병 번호, 묻힌 섬 번호]
  const MAPS = [[4, 3], [91, 5], [92, 18], [93, 14], [94, 12], [95, 20], [96, 22], [97, 28], [98, 31]];
  // 섬에 지금 묻혀 있는 보물. 지도를 주웠고 아직 파지 않은 것. 없으면 -1.
  const buried = (bot, dug, island) => MAPS.findIndex(([b, i], k) => i === island && bot.includes(b) && !dug.includes(k));
  const clean = dug => [...new Set(Array.isArray(dug) ? dug : [])].filter(k => NAMES[k]);
  const kit = () => {
    const T = THREE, g = new T.Group();
    const L = (c, e = 0, o = 1) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e, transparent: o < 1, opacity: o, side: T.DoubleSide });
    const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, m.isMaterial ? m : L(m)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
    return { g, L, add,
      S: (c, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = add(new T.SphereGeometry(r, 16, 12), c, x, y, z); o.scale.set(sx, sy, sz); return o; },
      C: (c, a, b, h, x, y, z, rx, ry, rz, n = 18) => add(new T.CylinderGeometry(a, b, h, n), c, x, y, z, rx, ry, rz),
      K: (c, r, h, x, y, z, rx, ry, rz, n = 10) => add(new T.ConeGeometry(r, h, n), c, x, y, z, rx, ry, rz),
      B: (c, w, h, d, x, y, z, rx, ry, rz) => add(new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz),
      R: (c, r, t, x, y, z, rx, ry, rz, arc = Math.PI * 2) => add(new T.TorusGeometry(r, t, 10, 28, arc), c, x, y, z, rx, ry, rz),
      O: (c, r, x, y, z) => add(new T.OctahedronGeometry(r), c, x, y, z) };
  };
  const model = i => {
    const { g, L, add, S, C, K, B, R, O } = kit(), PI = Math.PI, gold = L(0xf2c14e, 0.3), silver = L(0xcfd6e0, 0.2), jade = L(0x6fc7a0, 0.2);
    C(0x7a2a3a, 0.4, 0.44, 0.08, 0, 0.04, 0); // 비단 방석
    [
      () => { R(gold, 0.22, 0.055, 0, 0.32, 0); C(gold, 0.1, 0.07, 0.07, 0, 0.56, 0); O(L(0xff9a20, 0.55), 0.13, 0, 0.68, 0).scale.set(1, 1.1, 0.8); for (const k of [1, -1]) S(gold, 0.035, k * 0.09, 0.57, 0.04); },
      () => { C(gold, 0.27, 0.25, 0.17, 0, 0.22, 0, 0, 0, 0, 24); for (let k = 0; k < 7; k++) { const a = k * PI * 2 / 7; K(gold, 0.07, 0.26, Math.sin(a) * 0.25, 0.43, Math.cos(a) * 0.25); S(L(0xe8213a, 0.5), 0.038, Math.sin(a) * 0.25, 0.58, Math.cos(a) * 0.25); } O(L(0xe8213a, 0.5), 0.085, 0, 0.23, 0.27); },
      () => { C(silver, 0.25, 0.25, 0.09, 0, 0.38, 0, PI / 2); C(0xfbf7ea, 0.2, 0.2, 0.095, 0, 0.38, 0.004, PI / 2); for (let k = 0; k < 12; k++) S(0x2a3a5a, 0.012, Math.sin(k * PI / 6) * 0.165, 0.38 + Math.cos(k * PI / 6) * 0.165, 0.056); B(0x22170f, 0.018, 0.14, 0.008, 0, 0.44, 0.058); B(0x22170f, 0.018, 0.1, 0.008, 0.035, 0.36, 0.058, 0, 0, 1.2); C(silver, 0.045, 0.045, 0.06, 0, 0.66, 0); R(silver, 0.06, 0.016, 0, 0.74, 0); for (let k = 0; k < 7; k++) R(silver, 0.045, 0.012, -0.24 - k * 0.022, 0.6 - k * 0.075, 0.03 * (k % 2), 0, k % 2 ? 1.2 : 0, 0.5); },
      () => { C(jade, 0.03, 0.012, 0.82, 0, 0.42, 0, 0, 0, -0.75); S(jade, 0.085, 0.29, 0.72, 0); for (let k = 0; k < 6; k++) S(L(0xff9ab8, 0.35), 0.055, 0.29 + Math.cos(k * PI / 3) * 0.11, 0.72 + Math.sin(k * PI / 3) * 0.11, 0.02); S(gold, 0.05, 0.29, 0.72, 0.075); C(gold, 0.006, 0.006, 0.2, 0.36, 0.52, 0); O(L(0x6ac8f0, 0.5), 0.045, 0.36, 0.4, 0); },
      () => { S(gold, 0.2, -0.02, 0.44, 0, 1.4, 0.85, 0.75); S(gold, 0.11, -0.1, 0.61, 0); S(gold, 0.1, 0.07, 0.6, 0); for (const x of [-0.2, 0.16]) for (const z of [-0.08, 0.08]) C(gold, 0.04, 0.03, 0.3, x, 0.22, z); C(gold, 0.05, 0.07, 0.34, 0.3, 0.6, 0, 0, 0, -0.5); S(gold, 0.085, 0.41, 0.77, 0, 1.4, 0.9, 0.9); for (const k of [1, -1]) K(gold, 0.025, 0.07, 0.36, 0.86, k * 0.045); S(0x22170f, 0.016, 0.45, 0.8, 0.07); B(0xc8382e, 0.14, 0.03, 0.3, -0.02, 0.6, 0); },
      () => { const bronze = L(0x9a7a3a, 0.2); C(bronze, 0.3, 0.3, 0.06, 0, 0.5, 0, PI / 2, 0, 0, 28); C(L(0xcfe8f0, 0.45), 0.23, 0.23, 0.065, 0, 0.5, 0.004, PI / 2, 0, 0, 28); R(bronze, 0.3, 0.03, 0, 0.5, 0.02); for (let k = 0; k < 8; k++) S(gold, 0.028, Math.sin(k * PI / 4) * 0.3, 0.5 + Math.cos(k * PI / 4) * 0.3, 0.05); C(bronze, 0.04, 0.05, 0.14, 0, 0.14, 0); B(L(0xffffff, 0.8), 0.03, 0.18, 0.005, -0.08, 0.56, 0.042, 0, 0, -0.7); },
      () => { B(jade, 0.4, 0.22, 0.4, 0, 0.19, 0); B(gold, 0.42, 0.03, 0.42, 0, 0.3, 0); S(gold, 0.15, 0, 0.41, 0, 1, 0.65, 1.15); S(gold, 0.07, 0, 0.44, 0.2); for (const x of [-0.13, 0.13]) for (const z of [-0.1, 0.1]) S(gold, 0.04, x, 0.34, z); for (const k of [1, -1]) S(0x22170f, 0.012, k * 0.03, 0.47, 0.26); R(0xc8382e, 0.07, 0.016, 0, 0.53, -0.02); C(0xc8382e, 0.02, 0.04, 0.2, 0.24, 0.16, 0.18, 0, 0, 0.5); },
      () => { const glass = L(0xa8d8ff, 0.45, 0.72); C(silver, 0.16, 0.18, 0.04, 0, 0.1, 0); C(silver, 0.035, 0.035, 0.28, 0, 0.26, 0); add(new THREE.SphereGeometry(0.24, 10, 8, 0, PI * 2, PI / 2, PI / 2), glass, 0, 0.63, 0); C(glass, 0.25, 0.24, 0.12, 0, 0.69, 0, 0, 0, 0, 10).geometry = new THREE.CylinderGeometry(0.25, 0.24, 0.12, 10, 1, true); R(gold, 0.25, 0.02, 0, 0.75, 0, PI / 2); R(gold, 0.07, 0.02, 0, 0.41, 0, PI / 2); O(L(0xfff4b0, 0.9), 0.08, 0, 0.62, 0); },
      () => { for (let k = 0; k < 3; k++) { const a = k * 2.09; K(gold, 0.07, 0.34, Math.sin(a) * 0.19, 0.24, Math.cos(a) * 0.19, Math.cos(a) * -0.4, 0, Math.sin(a) * 0.4); } S(L(0x7ae0ff, 0.6, 0.8), 0.24, 0, 0.55, 0); S(L(0xffffff, 0.95), 0.09, 0, 0.55, 0); R(gold, 0.31, 0.014, 0, 0.55, 0, 1.2, 0.4); for (const [x, y] of [[-0.34, 0.8], [0.34, 0.68], [0.22, 0.9]]) O(L(0xfff2a0, 0.9), 0.04, x, y, 0); },
    ][i]();
    return g;
  };
  const cross = () => { const { g, B, C } = kit(); C(0xb89a64, 0.75, 0.8, 0.05, 0, 0.025, 0); for (const a of [0.785, -0.785]) B(0xc8382e, 1.25, 0.06, 0.22, 0, 0.07, 0, 0, a, 0); return g; };
  const chest = i => {
    const { g, L, add, B, C, S, O } = kit();
    C(0x8a6a44, 0.85, 1.0, 0.16, 0, 0.06, 0);
    B(0x7a4a24, 0.9, 0.46, 0.6, 0, 0.37, 0); for (const x of [-0.3, 0.3]) B(0xf2c14e, 0.08, 0.48, 0.62, x, 0.37, 0); B(0xf2c14e, 0.12, 0.14, 0.04, 0, 0.46, 0.31);
    B(0x6a3a1a, 0.9, 0.12, 0.6, 0, 0.86, -0.46, -1.2, 0, 0);
    for (let k = 0; k < 16; k++) S(L(0xf2c14e, 0.4), 0.065, (k % 6 - 2.5) * 0.13, 0.61 + (k % 3) * 0.015, (Math.floor(k / 6) - 1) * 0.15, 1, 0.45, 1);
    const t = model(i); t.position.set(0, 0.92, 0); t.scale.setScalar(0.85); g.add(t); g.userData.prize = t;
    for (const [x, y] of [[-0.6, 1.4], [0.6, 1.6], [0.35, 1.95], [-0.35, 1.9]]) O(L(0xfff2a0, 0.95), 0.07, x, y, 0).scale.set(0.6, 1.5, 0.6);
    return g;
  };
  let pics = null;
  // 주머니에 보일 그림 (처음 볼 때 한 번만 그린다). shoot 은 32칸을 그리므로 앞의 9칸만 쓴다
  const icons = () => pics || (pics = Specialty.shoot(i => model(i % NAMES.length)).slice(0, NAMES.length));
  return { NAMES, MAPS, buried, clean, model, cross, chest, icons };
})();
if (typeof module !== 'undefined') module.exports = Treasure;
