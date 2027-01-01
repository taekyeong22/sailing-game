// 섬 특산물: 32가지 모형과 그림, 땅에 생길 자리
const Specialty = (() => {
  const NAMES = ['갯방풍','솔방울','홍시','도라지','딸기','군고구마','소라껍데기','갈매기알빵','눈꽃빙수','죽순','밤','야자열매','대추야자','송이버섯','산머루','옛 동전','별사탕','별가루 쿠키','태엽 초콜릿','온천 달걀','갓 구운 빵','미역','양피지','연근','얼음 사탕','오디','안개 녹차','꽃소금','수정 사탕','맹그로브 꿀','월병','바다 미역'];
    const model = i => {
    if (i >= 24) return Newlands.item(i - 16); // 먼바다 섬의 것은 farlands.js
    const T = THREE, g = new T.Group(), mats = new Map();
    const L = c => { if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c })); return mats.get(c); };
    const add = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, L(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
    const S = (c, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(new T.SphereGeometry(r, 12, 9), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
    const C = (c, a, b, h, x, y, z, rx, ry, rz, n = 12) => add(new T.CylinderGeometry(a, b, h, n), c, x, y, z, rx, ry, rz);
    const K = (c, r, h, x, y, z, rx, ry, rz, n = 10) => add(new T.ConeGeometry(r, h, n), c, x, y, z, rx, ry, rz);
    const B = (c, w, h, d, x, y, z, rx, ry, rz) => add(new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz);
    const leaf = (x, y, z, ry, s = 1, c = 0x4f9a44) => { const m = S(c, 0.17 * s, x, y, z, 1.6, 0.25, 0.8); m.rotation.y = ry; return m; };
    [
      () => { for (let k = 0; k < 6; k++) leaf(Math.cos(k) * 0.2, 0.1, Math.sin(k) * 0.2, -k, 1, 0x6fae5a); C(0x8a4a6a, 0.03, 0.04, 0.4, 0, 0.28, 0); for (let k = 0; k < 7; k++) S(0xfaf6e0, 0.07, Math.cos(k * 0.9) * 0.14, 0.5 + (k % 2) * 0.05, Math.sin(k * 0.9) * 0.14); },
      () => { for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { const a = k * 0.785 + r * 0.4, q = [0.2, 0.22, 0.17, 0.1][r]; K(r % 2 ? 0x8a5a2c : 0xa06a34, 0.09, 0.18, Math.cos(a) * q, 0.12 + r * 0.12, Math.sin(a) * q, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1, 5); } K(0x8a5a2c, 0.09, 0.18, 0, 0.62, 0); },
      () => { S(0xf06a1c, 0.3, 0, 0.26, 0, 1, 0.82, 1); for (let k = 0; k < 4; k++) leaf(Math.cos(k * 1.57) * 0.12, 0.5, Math.sin(k * 1.57) * 0.12, -k * 1.57, 0.8, 0x5a7a2a); C(0x6b4a2a, 0.035, 0.035, 0.12, 0, 0.56, 0); },
      () => { K(0xf2e2c0, 0.13, 0.5, 0, 0.27, 0, Math.PI, 0, 0.25); K(0xf2e2c0, 0.06, 0.28, 0.12, 0.2, 0, Math.PI, 0, -0.5); C(0x4f9a44, 0.02, 0.02, 0.3, -0.08, 0.62, 0, 0, 0, 0.15); for (let k = 0; k < 5; k++) { const a = k * 1.256; K(0x7a62d8, 0.09, 0.22, -0.1 + Math.cos(a) * 0.12, 0.8, Math.sin(a) * 0.12, Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2, 4); } S(0xfff2a8, 0.05, -0.1, 0.8, 0); },
      () => { for (const [x, z, s] of [[-0.18, 0, 1], [0.2, 0.08, 0.85]]) { K(0xe2283c, 0.2 * s, 0.34 * s, x, 0.2 * s, z, Math.PI); S(0xe2283c, 0.2 * s, x, 0.34 * s, z, 1, 0.55, 1); for (let k = 0; k < 6; k++) S(0xffe080, 0.022, x + Math.cos(k) * 0.14 * s, (0.2 + (k % 3) * 0.06) * s, z + Math.sin(k) * 0.14 * s); for (let k = 0; k < 4; k++) leaf(x + Math.cos(k * 1.57) * 0.07, 0.46 * s, z + Math.sin(k * 1.57) * 0.07, -k * 1.57, 0.55 * s); } },
      () => { S(0x8a3a4a, 0.22, 0, 0.2, 0, 1.7, 0.85, 0.9); S(0xffc845, 0.17, 0.3, 0.24, 0, 0.5, 0.95, 1); for (let k = 0; k < 2; k++) S(0xf0f0f0, 0.05 + k * 0.02, 0.32 + k * 0.03, 0.46 + k * 0.14, 0); },
      () => { for (let k = 0; k < 6; k++) S(k % 2 ? 0xf2c9a8 : 0xe8a888, 0.24 - k * 0.035, -0.18 + k * 0.11, 0.2 - k * 0.012, 0, 0.8, 1, 1); S(0xfff0e4, 0.15, -0.3, 0.13, 0.04, 0.5, 0.75, 0.9); S(0x6a3a2a, 0.09, -0.34, 0.11, 0.05, 0.5, 0.7, 0.9); },
      () => { S(0xe8b060, 0.28, 0, 0.2, 0, 1, 0.75, 0.85); S(0xf6d9a0, 0.2, 0, 0.3, 0.04, 1, 0.5, 0.8); for (const [x, z] of [[-0.09, 0.1], [0.08, 0.02], [0, -0.08]]) S(0x8a5a34, 0.03, x, 0.41, z); },
      () => { C(0x7ab8e0, 0.26, 0.17, 0.2, 0, 0.1, 0); S(0xffffff, 0.24, 0, 0.3, 0, 1, 0.9, 1); S(0xd8303c, 0.13, 0, 0.47, 0, 1.2, 0.55, 1.2); S(0x8a1a30, 0.06, 0, 0.56, 0); B(0xd8d8e0, 0.03, 0.4, 0.06, 0.2, 0.42, 0, 0, 0, -0.6); },
      () => { for (const [x, z, s] of [[-0.1, 0, 1], [0.17, 0.05, 0.65]]) for (let k = 0; k < 4; k++) K(k % 2 ? 0xc9b46a : 0x8a7a3a, (0.19 - k * 0.035) * s, 0.26 * s, x, (0.13 + k * 0.13) * s, z, 0, k, 0, 7); leaf(-0.1, 0.66, 0, 0.5, 0.6); },
      () => { for (const [x, z, s] of [[-0.14, 0, 1], [0.18, 0.1, 0.8]]) { S(0x7a3f1c, 0.2 * s, x, 0.17 * s, z, 1.1, 0.9, 0.85); S(0xd9a870, 0.14 * s, x, 0.07 * s, z, 1.2, 0.5, 1); K(0x7a3f1c, 0.07 * s, 0.12 * s, x, 0.37 * s, z); } },
      () => { S(0x7a5230, 0.3, 0, 0.28, 0); for (const [x, y] of [[-0.09, 0.36], [0.09, 0.36], [0, 0.22]]) S(0x2a1a10, 0.04, x, y, 0.27); leaf(0.1, 0.58, 0, 0.3, 1); },
      () => { for (let k = 0; k < 7; k++) { const x = (k % 3 - 1) * 0.17, z = (k % 2) * 0.14 - 0.07, y = 0.14 + (k > 4 ? 0.12 : 0); S(0x9a4a1c, 0.09, x, y, z, 1.5, 0.95, 1); } leaf(0, 0.34, 0, 1, 1.2, 0x5a8a3a); },
      () => { C(0xf4ead4, 0.09, 0.13, 0.4, -0.05, 0.2, 0, 0, 0, 0.12); S(0x9a6a44, 0.22, -0.08, 0.42, 0, 1, 0.65, 1); C(0xf4ead4, 0.05, 0.07, 0.2, 0.22, 0.1, 0.08); S(0x9a6a44, 0.12, 0.22, 0.22, 0.08, 1, 0.65, 1); leaf(0.15, 0.04, -0.15, 0.8); },
      () => { for (const [x, y] of [[-0.14, 0.34], [0, 0.36], [0.14, 0.34], [-0.07, 0.23], [0.07, 0.23], [0, 0.11], [-0.04, 0.44], [0.09, 0.45]]) S(0x4a2a6a, 0.085, x, y, 0); C(0x6b4a2a, 0.02, 0.02, 0.2, 0, 0.55, 0, 0, 0, 0.3); leaf(0.17, 0.57, 0, -0.3, 0.9); },
      () => { for (const [x, y, z, rx, rz] of [[0, 0.24, 0, 1.45, 0.2], [0.22, 0.05, 0.12, 0, 0]]) { C(0xc89a3c, 0.22, 0.22, 0.05, x, y, z, rx, 0, rz, 20); B(0x5a3a10, 0.09, 0.07, 0.09, x, y, z, rx, 0, rz); } },
      () => { for (const [x, y, z, c] of [[-0.18, 0.13, 0, 0xffa0c0], [0.14, 0.11, 0.08, 0x8ad8f0], [0.02, 0.3, -0.03, 0xffe060]]) { S(c, 0.09, x, y, z); for (const [a, b, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [.7, .7, 0], [-.7, .7, 0]]) K(c, 0.04, 0.09, x + a * 0.11, y + b * 0.11, z + d * 0.11, d * 1.57, 0, -Math.atan2(a, b), 6); } },
      () => { const s = new T.Shape(); for (let k = 0; k < 10; k++) { const a = k * 0.628 + Math.PI / 2, r = k % 2 ? 0.16 : 0.34; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } add(new T.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false }), 0xd9a050, 0, 0.34, 0, -0.2); for (const [x, y] of [[0, 0.45], [-0.11, 0.33], [0.1, 0.3], [0, 0.22]]) S(0xfff4c0, 0.035, x, y, 0.1); },
      () => { C(0x5a3220, 0.27, 0.27, 0.12, 0, 0.3, 0, 1.4); for (let k = 0; k < 10; k++) { const a = k * 0.628; B(0x5a3220, 0.1, 0.1, 0.11, Math.cos(a) * 0.3, 0.3 + Math.sin(a) * 0.3, 0, -0.15, 0, a); } C(0xf2c14e, 0.09, 0.09, 0.14, 0, 0.3, 0, 1.4); },
      () => { C(0xb08050, 0.3, 0.24, 0.12, 0, 0.06, 0); for (const [x, z] of [[-0.12, 0], [0.12, 0.05]]) S(0xfff0dc, 0.13, x, 0.22, z, 1, 1.3, 1); for (let k = 0; k < 2; k++) S(0xf4f4f4, 0.045 + k * 0.02, 0.02 * k, 0.5 + k * 0.13, 0); },
      () => { S(0xc8843c, 0.24, 0, 0.2, 0, 1.6, 0.85, 1); for (const x of [-0.18, 0, 0.18]) B(0xf0c880, 0.05, 0.03, 0.34, x, 0.4 - Math.abs(x) * 0.12, 0, 0, 0.5, 0); },
      () => { for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) S(j % 2 ? 0x2f6a3a : 0x3f8a48, 0.1, (k - 1.5) * 0.13 + Math.sin(j * 1.7 + k) * 0.07, 0.07 + j * 0.12, (k % 2) * 0.08, 0.7, 1.1, 0.25); },
      () => { B(0xe8d5a0, 0.46, 0.34, 0.03, 0, 0.24, 0, -0.3); for (const y of [0.42, 0.07]) C(0xc9a870, 0.05, 0.05, 0.52, 0, y, y > 0.2 ? -0.06 : 0.06, 0, 0, 1.571); for (let k = 0; k < 3; k++) B(0x6a5030, 0.3, 0.02, 0.01, 0, 0.3 - k * 0.07, 0.04 - k * -0.022, -0.3); S(0xb8323a, 0.05, 0.14, 0.14, 0.09); },
      () => { for (const [x, y, z, rx] of [[-0.08, 0.14, 0, 1.2], [0.24, 0.05, 0.14, 0]]) { C(0xf0e0c0, 0.21, 0.21, 0.09, x, y, z, rx, 0, 0, 18); for (let k = 0; k < 6; k++) { const a = k * 1.047; const m = C(0x8a6a48, 0.035, 0.035, 0.1, x + Math.cos(a) * 0.11, y + (rx ? Math.sin(a) * 0.11 : 0.002), z + (rx ? 0 : Math.sin(a) * 0.11), rx, 0, 0, 8); } } },
    ][i]();
    return g;
  };

  // 주머니에 보일 그림: 모형을 작은 화면에 한 번만 그려 둔다. 못 그리면 빈 그림.
  // 답례로 받는 반짝 특산물: 금 쟁반에 올리고 리본과 별을 단다
  const rare = i => {
    const T = THREE, g = new T.Group(), body = model(i);
    const L = (c, e = 0) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
    const add = (geo, m, x, y, z, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; g.add(o); return o; };
    body.position.y = 0.09; g.add(body);
    add(new T.CylinderGeometry(0.52, 0.44, 0.09, 24), L(0xf2c14e, 0.35), 0, 0.045, 0);
    for (const k of [-1, 1]) add(new T.ConeGeometry(0.12, 0.24, 8), L(0xd8303c, 0.2), k * 0.13, 0.07, 0.5, k * Math.PI / 2);
    add(new T.SphereGeometry(0.07, 10, 8), L(0xd8303c, 0.2), 0, 0.07, 0.52);
    for (const [x, y, s] of [[-0.46, 0.62, 0.11], [0.45, 0.74, 0.08], [0.3, 0.28, 0.06]]) add(new T.OctahedronGeometry(s), L(0xfff2a0, 0.9), x, y, 0.2).scale.set(0.6, 1.4, 0.6);
    return g;
  };
  let pics = null, shiny = [];
  const rareIcons = () => { icons(); return shiny; };
  const icons = () => {
    if (pics) return pics;
    const T = THREE; let r;
    try {
      r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setSize(112, 112);
      const draw = make => NAMES.map((_, i) => {
        const sc = new T.Scene(), d = new T.DirectionalLight(0xffffff, 1.4), g = make(i);
        d.position.set(1, 2, 2); sc.add(new T.HemisphereLight(0xffffff, 0x887766, 2.2), d, g);
        const box = new T.Box3().setFromObject(g), c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()), h = Math.max(s.x, s.y, s.z) * 0.6;
        const cam = new T.OrthographicCamera(-h, h, h, -h, 0.1, 20);
        cam.position.set(c.x + 1, c.y + 1.2, c.z + 3); cam.lookAt(c);
        r.render(sc, cam);
        dispose(g);
        return r.domElement.toDataURL();
      });
      shiny = draw(rare); pics = draw(model);
    } catch { pics = []; } finally { if (r) { r.dispose(); r.forceContextLoss(); } }
    return pics;
  };
  const dispose = g => g.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });

  // 비탈이 심하면 그려진 땅이 위로 솟아 작은 물건이 묻힌다
  const flat = (x, z, ground) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => Math.abs(ground(x + a, z + b) - ground(x, z)) < 0.55);

  // 섬 전체에서 걸어갈 수 있는 자리를 무작위로 고른다. reach 로 걸어갈 수 있는지 확인하고,
  // away 에 든 것(문, 입구)과 뱃사공 바로 곁은 피한다. 없으면 null.
  const straight = (a, b, ok) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5);
    for (let k = 1; k <= n; k++) if (!ok(a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n)) return false;
    return true;
  };
  const spot = (s, from, ok, away = [], rnd = Math.random, good = () => true, reach = q => straight(from, q, ok)) => {
    let spare = null;
    for (let n = 0; n < 300; n++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * s.r, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r;
      if (!ok(x, z) || !good(x, z) || Math.hypot(x - from.x, z - from.z) < 3 || away.some(p => Math.hypot(x - p.x, z - p.z) < 2.5)) continue;
      if (reach({ x, z })) return { x, z };
      spare = spare || { x, z };
    }
    return spare;
  };
  return { NAMES, model, rare, rareIcons, icons, dispose, straight, flat, spot };
})();
if (typeof module !== 'undefined') module.exports = Specialty;
