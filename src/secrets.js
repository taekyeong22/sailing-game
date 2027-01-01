// 섬마다 숨은 비밀 공간과 그곳의 아이템
const Secrets = (() => {
  const ITEMS = [
    ['낡은 나침반', '등대 지하실'], ['황금 솔방울', '고목 속 굴'], ['복주머니', '우물 아래'], ['옛 열쇠', '바위틈 동굴'],
    ['무지개 꽃씨', '덩굴 뒤 정원'], ['붉은 수정', '용암 동굴'], ['진주', '썰물 웅덩이'], ['하얀 깃털', '절벽 둥지'],
    ['눈꽃 결정', '얼음 동굴'], ['대나무 피리', '숲속 빈터'], ['단풍 책갈피', '단풍 터널'], ['금화', '해적 동굴'],
    ['모래시계', '모래 속 유적'], ['반딧불 병', '빛나는 버섯 굴'], ['푸른 조약돌', '폭포 뒤 동굴'], ['돌 조각상', '지하 석실'],
    ['별사탕 병', '마카롱 탑'], ['별 조각', '별 징검다리'], ['금 태엽', '시계 속 발판'], ['온천 달걀', '김 골짜기 다리'],
    ['바람개비', '생울타리 미로'], ['분홍 산호 가지', '가라앉은 배'], ['마법 책', '펼친 책 속 성'], ['연꽃 등불', '연잎 징검다리'],
    ['오로라 구슬', '오로라 동굴'], ['반딧불 초롱', '고목 속 빛의 방'], ['작은 청동 종', '종이 숨은 골짜기'], ['분홍 소금 결정', '분홍 소금 광산'],
    ['노래하는 수정', '수정 동굴'], ['물빛 진주', '뿌리 아래 물길'], ['소원 등', '소원의 등 공방'], ['등딱지 조각', '거북의 꿈 방'],
  ];
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`, c = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const ln = (d, s, w) => `<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ICON = [
    c(35,35,28,'#c89b3c') + c(35,35,21,'#f4ead4') + p('M35 17L41 35H29Z','#c8362e') + p('M35 53L29 35H41Z','#2f4f6a') + c(35,35,3,'#333'),
    p('M35 8C55 20 56 50 35 64C14 50 15 20 35 8Z','#e8b42c') + ln('M22 26L35 34L48 26M19 38L35 47L51 38M24 51L35 58L46 51','#a9781a',3),
    p('M22 30Q8 62 35 62T48 30Z','#d8413f') + p('M22 30L28 14L35 22L42 14L48 30Z','#e8605a') + ln('M20 30H50','#f2c14e',5) + c(35,46,8,'#f2c14e'),
    c(22,24,14,'none') + ln('M22 12a12 12 0 1 0 .1 0M31 33L58 58M48 48L56 40M54 54L62 47','#8a7a4a',6),
    p('M35 62C10 52 12 26 35 10C58 26 60 52 35 62Z','#8a5a34') + c(26,34,6,'#f25f7a') + c(40,26,6,'#fff2a8') + c(44,42,6,'#7fc8f0') + c(30,48,6,'#9be08a'),
    p('M35 6L52 28L44 62H26L18 28Z','#d8303a') + p('M35 6L40 30L35 62L30 30Z','#ff6a6a') + p('M10 40L20 34L24 58L16 60Z','#b8202a'),
    p('M6 46Q35 72 64 46Q35 58 6 46Z','#c9a0b8') + p('M8 44Q12 10 35 10T62 44Q35 56 8 44Z','#e8c4d4') + c(35,42,13,'#fbfbff') + c(31,38,4,'#fff'),
    p('M56 8Q20 16 18 52Q48 50 56 8Z','#f6f8fa') + ln('M56 8Q30 34 12 62','#b8c4cc',3) + ln('M42 24L44 38M33 34L36 46','#d5dde2',2),
    ln('M35 6V64M10 20L60 50M10 50L60 20M28 12L35 19L42 12M28 58L35 51L42 58M11 30L20 29L17 19M59 40L50 41L53 51M11 40L20 41L17 51M59 30L50 29L53 19','#4aa8e0',4),
    ln('M12 56L58 14','#b9b45a',11) + ln('M24 45L28 49M46 25L50 29','#8a8434',3) + c(26,43,2.5,'#4a4a20') + c(34,36,2.5,'#4a4a20') + c(42,29,2.5,'#4a4a20') + ln('M14 58Q10 66 20 66','#c8362e',3),
    p('M20 6H50V62L35 52L20 62Z','#f4ead4') + p('M35 14L39 23L48 21L44 30L50 36L40 37L39 44L35 39L31 44L30 37L20 36L26 30L22 21L31 23Z','#d8502e'),
    c(35,35,28,'#f2c14e') + c(35,35,20,'#ffd96a') + ln('M35 22V48M27 29Q35 20 43 29M27 41Q35 50 43 41','#a9781a',4),
    ln('M18 8H52M18 62H52','#8a5a34',7) + p('M22 12H48L37 35L48 58H22L33 35Z','#cfe8ee') + p('M26 56H44L35 42Z','#e2bd68') + p('M29 22H41L35 33Z','#e2bd68'),
    p('M22 18H48V24Q58 32 56 52Q54 64 35 64T14 52Q12 32 22 24Z','#bfe4e0') + ln('M24 14H46','#8a5a34',9) + c(27,42,5,'#f4ff7a') + c(43,34,4,'#f4ff7a') + c(40,52,4,'#f4ff7a') + c(27,42,10,'#f4ff7a',.3),
    p('M10 46Q8 22 34 18T62 40Q60 60 36 60T10 46Z','#3f8fc8') + p('M20 34Q28 24 44 26Q30 30 24 40Z','#9fd4f2'),
    p('M24 64L28 34Q18 26 24 16T46 16Q52 26 42 34L46 64Z','#9a948a') + c(30,22,3,'#4a453e') + c(40,22,3,'#4a453e') + ln('M29 29H41M27 46L43 50','#6e6a62',3),
    ln('M27 10H43','#c87a9a',6) + p('M22 18H48L52 56Q52 62 46 62H24Q18 62 18 56Z','#cfe8ee') + c(28,48,6,'#ff6a8a') + c(41,50,6,'#8ad0f0') + c(36,38,6,'#ffd84a') + c(30,29,5,'#a0e080'),
    p('M35 5L43 26L65 27L48 41L55 63L35 50L15 63L22 41L5 27L27 26Z','#f2c840') + p('M35 18L40 30L35 46L27 34Z','#fff2a8'),
    ln('M35 12V21M35 49V58M12 35H21M49 35H58M19 19L25 25M45 45L51 51M51 19L45 25M25 45L19 51','#c9962e',7) + c(35,35,17,'#e2b23c') + c(35,35,7,'#6a4a2a'),
    p('M35 10C52 14 58 44 50 56Q35 68 20 56C12 44 18 14 35 10Z','#f0e2c4') + c(30,30,5,'#fff8e8') + ln('M22 8q-4 -4 0 -7M40 6q4 -4 0 -5','#9fb8c4',3),
    ln('M35 35V66','#8a5a34',5) + p('M35 35L35 8L56 20Z','#e8334a') + p('M35 35L62 35L50 56Z','#4a90e0') + p('M35 35L35 62L14 50Z','#ffd84a') + p('M35 35L8 35L20 14Z','#5ab850') + c(35,35,4,'#5e3820'),
    ln('M35 64V30M35 46L18 28V14M35 38L52 22V8M18 28L8 24M52 26L62 24','#f27a9a',7),
    p('M14 12H52Q58 12 58 18V60H20Q14 60 14 54Z','#6a3a8a') + ln('M20 52H58','#f4ead4',6) + p('M36 20L40 28L49 29L42 35L44 44L36 39L28 44L30 35L23 29L32 28Z','#ffd96a'),
    p('M35 14Q46 28 35 48Q24 28 35 14Z','#f48fb1') + p('M14 26Q34 28 35 48Q14 48 14 26Z','#f7b0c8') + p('M56 26Q36 28 35 48Q56 48 56 26Z','#f7b0c8') + p('M8 48H62Q54 64 35 64T8 48Z','#4f9a4a') + c(35,38,5,'#ffe36a'),
    c(35,35,26,'#2a3a6a') + ln('M14 40Q24 18 36 34T58 26','#50ffb0',5) + ln('M16 50Q30 34 40 46T56 40','#60d0ff',4) + c(26,24,4,'#fff'),
    p('M28 10H42V18H28Z','#8a5a34') + p('M22 18H48Q56 36 48 58H22Q14 36 22 18Z','#bfe0c8') + c(30,34,4,'#f4e04a') + c(40,44,5,'#f4e04a') + c(34,50,3,'#f4e04a') + c(42,28,3,'#f4e04a'),
    ln('M35 8V18','#6a4a30',5) + p('M22 50Q22 18 35 18T48 50Z','#6a8a70') + p('M18 50H52V58H18Z','#4f6a56') + c(35,62,4,'#d9a860'),
    p('M22 20L40 10L56 30L48 58L24 60L14 38Z','#f0a8b8') + p('M22 20L40 10L36 34Z','#fbd0da') + p('M36 34L56 30L48 58Z','#d8809a'),
    p('M26 8L36 24L34 62H20L18 24Z','#7ad8ff') + p('M46 22L56 36L52 62H38L38 36Z','#b98cff') + p('M26 8L36 24L26 26Z','#d8f4ff'),
    p('M8 40Q35 70 62 40Q35 52 8 40Z','#7a9aa8') + c(35,32,18,'#eaf4f8') + c(29,26,6,'#fff') + c(40,38,5,'#bfe0ee'),
    ln('M35 4V14','#6a3424',4) + p('M18 20Q35 8 52 20L48 52H22Z','#ff7050') + p('M22 52H48V58H22Z','#f2c14e') + ln('M35 58V68','#f2c14e',4),
    p('M35 8L60 22V48L35 62L10 48V22Z','#6a7a40') + p('M35 20L49 28V43L35 51L21 43V28Z','#9aaa54') + ln('M35 8V20M60 22L49 28M60 48L49 43M35 62V51M10 48L21 43M10 22L21 28','#c9b46a',3),
  ];
  const icon = (i, dim) => `<svg viewBox="0 0 70 70" aria-hidden="true">${dim ? ICON[i].replace(/(fill|stroke)="#[0-9a-f]+"/g, '$1="#cbbd99"') : ICON[i]}</svg>`;

  // 비밀 공간 16곳 (넓은 바다의 8곳은 newlands.js 에서 만든다). 동굴, 지하실, 바깥 정원처럼 생김새가 다르다.
  // [바닥, 배경, 하늘빛, 햇빛 세기, 주변빛 세기]
  const LOOK = [
    [0x6e747a, 0x151a22, 0xdfe8ff, 0.9, 1.5], [0x7a5530, 0x1a1008, 0xffe0b0, 0.9, 1.7], [0x4d5a5e, 0x0c1418, 0xc0e0ff, 1.0, 1.5], [0x6a645c, 0x141311, 0xeae4d8, 1.2, 1.7],
    [0x7fbf5a, 0xa8ddf2, 0xffffff, 1.6, 2.0], [0x3a2a28, 0x1c0f0e, 0xffc0a0, 0.9, 1.7], [0xe8d29a, 0x9fd4ec, 0xffffff, 1.5, 1.9], [0x8d8778, 0x8fc4ee, 0xffffff, 1.6, 1.9],
    [0xa9c8dc, 0x12283c, 0xe8f6ff, 0.7, 1.15], [0x8fae5a, 0xbfe0c0, 0xf4ffe8, 1.3, 1.8], [0x9a6a40, 0xf2c9a0, 0xfff0dc, 1.4, 1.8], [0xc9a86a, 0x14140f, 0xffe8c0, 1.4, 1.7],
    [0xe0bd7a, 0x2a1a0c, 0xffe4b0, 1.3, 1.7], [0x2e2a45, 0x0d0a1c, 0xb0b8ff, 0.5, 1.2], [0x52706a, 0x0f2226, 0xd0fff4, 1.0, 1.6], [0x77756c, 0x111110, 0xd8d8c8, 0.8, 1.4],
    [0, 0xf7cfe0, 0xfff0f8, 1.3, 1.8], [0, 0x0d1030, 0xc0c8ff, 0.8, 1.4], [0, 0x2a1c12, 0xffe2b0, 1.1, 1.7], [0, 0x8fb8c8, 0xf0fcff, 1.2, 1.8],
    [0, 0xa8ddf2, 0xffffff, 1.6, 2.0], [0, 0x0f4a66, 0xbfeeff, 0.9, 1.6], [0, 0x2a1a30, 0xffe8c8, 1.0, 1.7], [0, 0x14243a, 0xc8d8ff, 0.8, 1.4],
    [0, 0x0c1a30, 0xcfe8ff, 0.8, 1.5], [0, 0x160e06, 0xffe0b0, 0.7, 1.4], [0, 0x9ab0b0, 0xeef6f2, 1.1, 1.8], [0, 0x3a1c28, 0xffe0e8, 0.9, 1.7],
    [0, 0x120c28, 0xc8c0ff, 0.7, 1.4], [0, 0x0e2a30, 0xc0f0ff, 0.9, 1.5], [0, 0x2a1408, 0xffe0b0, 1.0, 1.6], [0, 0x081428, 0xb0d8ff, 0.8, 1.4],
  ];
  const merge = (G, keep) => { // keep: 따로 남길 조각
    const T = THREE, kinds = new Map();
    for (const m of G.children.filter(o => o.isMesh && !(keep && keep(o)))) {
      const a = m.material, key = [a.type, a.color.getHex(), a.emissive && a.emissive.getHex(), a.emissiveIntensity, a.transparent, a.opacity, a.depthWrite].join();
      if (!kinds.has(key)) kinds.set(key, []);
      kinds.get(key).push(m);
    }
    for (const list of kinds.values()) {
      if (list.length < 2) continue;
      const pos = [], nor = [];
      for (const m of list) {
        m.updateMatrix();
        const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
        for (const v of g.attributes.position.array) pos.push(v);
        for (const v of g.attributes.normal.array) nor.push(v);
        g.dispose(); m.geometry.dispose(); G.remove(m);
      }
      const all = new T.BufferGeometry();
      all.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); all.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      const one = new T.Mesh(all, list[0].material);
      list.slice(1).forEach(m => m.material.dispose());
      G.add(one);
    }
  };
  const space = (i, keep) => {
    if (i >= 16) return Newlands.space(i - 16, keep);
    const T = THREE, { add, lambert: L } = World, g = new T.Group(), loot = new T.Group();
    let at = g; // 지금 조각을 붙이는 곳
    const rnd = k => Math.abs(Math.sin(k * 91.7) * 4375.5) % 1;
    const B = (c, w, h, d, x, y, z, ry = 0, rz = 0) => add(at, new T.BoxGeometry(w, h, d), L(c), x, y, z, m => m.rotation.set(0, ry, rz));
    const C = (c, r0, r1, h, x, y, z, n = 12, rz = 0, rx = 0) => add(at, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => m.rotation.set(rx, 0, rz));
    const S = (c, r, x, y, z, sx = 1, sy = 1, sz = 1) => add(at, new T.SphereGeometry(r, 12, 9), L(c), x, y, z, m => m.scale.set(sx, sy, sz));
    const K = (c, r, h, x, y, z, n = 8, rz = 0, rx = 0) => add(at, new T.ConeGeometry(r, h, n), L(c), x, y, z, m => m.rotation.set(rx, 0, rz));
    const R = (c, x, y, z, sx, sy = sx, sz = sx, k = 0) => add(at, new T.DodecahedronGeometry(1), L(c), x, y, z, m => { m.scale.set(sx, sy, sz); m.rotation.set(rnd(k) * 3, rnd(k + 1) * 3, 0); });
    const O = (c, r, t, x, y, z, rx = 0, ry = 0, arc = 6.283) => add(at, new T.TorusGeometry(r, t, 8, 24, arc), L(c), x, y, z, m => m.rotation.set(rx, ry, 0));
    const G = (c, x, y, z, r, o = 1) => add(at, new T.SphereGeometry(r, 12, 9), new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 }), x, y, z);
    const water = (c, r, x, z) => C(c, r, r, 0.06, x, 0.03, z, 24);
    // 움직이는 것은 따로 묶는다 (합치지 않는다)
    const part = (tag, x, y, z, fn) => { const p = new T.Group(); p.position.set(x, y, z); p.userData.tag = tag; at.add(p); const was = at; at = p; fn(p); at = was; return p; };
    // 뒤와 왼쪽을 두르는 곡선 위의 자리
    const rim = (n, r, f) => { for (let k = 0; k < n; k++) { const a = Math.PI * 0.62 + k / (n - 1) * Math.PI * 1.22; f(Math.sin(a) * r, Math.cos(a) * r, a, k); } };
    const rocks = (c1, c2, tips) => { rim(26, 6, (x, z, a, k) => { for (let j = 0; j < 3; j++) R(j % 2 ? c2 : c1, x, 0.7 + j * 1.25, z, 1.1 + rnd(k + j) * 0.5, 1 + rnd(k * 2 + j) * 0.6, 1.1, k * 3 + j); }); if (tips) for (let k = 0; k < 9; k++) K(c2, 0.25 + rnd(k) * 0.2, 1 + rnd(k + 3), -4.4 + k * 1.1, 4.1 - rnd(k + 5) * 0.4, -4.9, 6, 0, Math.PI); };
    const bricks = (c1, c2, rows, r = 6) => rim(20, r, (x, z, a, k) => { for (let j = 0; j < rows; j++) B((k + j) % 2 ? c1 : c2, 1.22, 0.72, 0.55, x, 0.37 + j * 0.76, z, a); });
    const pebbles = c => { for (let k = 0; k < 16; k++) R(c, Math.sin(k * 2.4) * (3.6 + rnd(k) * 1.8), 0.08, Math.cos(k * 2.4) * (3.6 + rnd(k + 2) * 1.8), 0.12 + rnd(k) * 0.16, 0.11, 0.14, k); };
    const tufts = (c, n = 30) => { for (let k = 0; k < n; k++) K(c, 0.12, 0.35 + rnd(k) * 0.25, Math.sin(k * 2.4) * (1.5 + rnd(k) * 4), 0.18, Math.cos(k * 2.4) * (1.5 + rnd(k + 2) * 4), 5); };
    const clouds = () => { for (const [x, y, z] of [[-9, 1.5, -10], [8, 0.5, -12], [10, -2, 0], [-11, -3, 4]]) for (let j = 0; j < 4; j++) G(0xffffff, x + j * 1.1, y + (j % 2) * 0.4, z, 1.1 - j * 0.12, 0.9); };
    C(LOOK[i][0], 6.2, 6.6, 0.4, 0, -0.2, 0, 24);
    [
      () => { // 등대 지하실: 돌벽돌, 나선 계단, 통, 등불
        bricks(0x7c858e, 0x646d76, 5); for (let k = 0; k < 7; k++) B(0x8a5a34, 1.5, 0.22, 0.7, -3.6 + k * 0.25, 0.2 + k * 0.55, -1.6 - k * 0.45, 0.6);
        for (const [x, z] of [[3.8, -1.6], [4.2, -0.2], [3.7, 1.1]]) { C(0x8a5a34, 0.55, 0.55, 1.2, x, 0.6, z); C(0x333333, 0.57, 0.57, 0.1, x, 0.9, z); }
        for (const x of [-1.5, 3]) { B(0x333333, 0.1, 0.5, 0.1, x, 3.5, -5.2); G(0xffd87a, x, 3.1, -5.1, 0.25); G(0xffd87a, x, 3.1, -5.1, 0.6, 0.18); }
        O(0xd8412f, 0.6, 0.18, -5.5, 2.2, 0.4, 0, Math.PI / 2); B(0x6b4526, 1.8, 0.2, 1, 0.2, 0.9, -3.6); for (const x of [-0.6, 1]) B(0x6b4526, 0.14, 0.9, 0.8, x, 0.45, -3.6); B(0xf2e6c4, 1.2, 0.04, 0.8, 0.2, 1.02, -3.6, 0.2); },
      () => { // 고목 속 굴: 나무 속살 벽, 뿌리, 도토리
        rim(24, 5.9, (x, z, a, k) => { C(k % 2 ? 0x6b4526 : 0x80552e, 0.55, 0.75, 4.2 + rnd(k) * 1.2, x, 2.1, z, 7); if (k % 5 === 2) { C(0x6b4526, 0.14, 0.32, 2, x * 0.82, 0.3, z * 0.82, 7, Math.sin(a) * 1.1, -Math.cos(a) * 1.1); } });
        for (const r of [1.2, 2.2, 3.2, 4.2]) O(0x5e3c1f, r, 0.05, 0, 0.02, 0, Math.PI / 2);
        for (const [x, z] of [[-3.5, -1], [-2.8, 1.8], [3.8, -1.4]]) { C(0xf2e2c0, 0.12, 0.18, 0.5, x, 0.25, z); S(0xc8702a, 0.38, x, 0.55, z, 1, 0.6, 1); }
        for (let k = 0; k < 14; k++) { S(0xb8863c, 0.16, 3.2 + rnd(k) * 1.2, 0.14, 0.6 + rnd(k + 4) * 1.2); S(0x6b4526, 0.17, 3.2 + rnd(k) * 1.2, 0.25, 0.6 + rnd(k + 4) * 1.2, 1, 0.5, 1); }
        for (let k = 0; k < 8; k++) G(0xfff2a0, -3 + rnd(k) * 6, 2 + rnd(k + 1) * 2.4, -3.5 + rnd(k + 2) * 2, 0.07); },
      () => { // 우물 아래: 둥근 돌벽, 물, 두레박
        for (let j = 0; j < 6; j++) rim(22, 5.8, (x, z, a, k) => B((k + j) % 2 ? 0x6e7a70 : 0x5a665e, 1.15, 0.6, 0.6, x, 0.3 + j * 0.64, z, a));
        water(0x2f7f9a, 2.6, -2.2, 0); for (const r of [0.7, 1.4, 2.1]) O(0x9fdcee, r, 0.025, -2.2, 0.08, 0, Math.PI / 2);
        part('bucket', -1.6, 0, -2.2, () => { C(0xd9c08a, 0.04, 0.04, 4, 0, 4, 0); C(0x8a5a34, 0.55, 0.42, 0.8, 0, 1.8, 0); O(0x333333, 0.53, 0.05, 0, 2.05, 0, Math.PI / 2); });
        for (let k = 0; k < 18; k++) S(0x4f8a4a, 0.22, -5 + rnd(k) * 2, 0.5 + rnd(k + 1) * 3, -2 - rnd(k + 2) * 2.5, 1, 0.6, 1);
        for (let k = 0; k < 9; k++) G(0xffd34d, 0.6 + rnd(k) * 2.6, 0.08, 1.2 + rnd(k + 3) * 1.6, 0.1); },
      () => { rocks(0x716a60, 0x857d70, true); pebbles(0x857d70); // 바위틈 동굴: 돌문과 옛 상자
        for (const x of [-2.6, -0.4]) B(0x9a9284, 0.7, 3.2, 0.7, x, 1.6, -3.8); B(0x9a9284, 3.2, 0.6, 0.8, -1.5, 3.4, -3.8); B(0x3a2a1a, 1.5, 2.9, 0.2, -1.5, 1.45, -3.9); G(0xf2c14e, -1.15, 1.4, -3.75, 0.13);
        B(0x6b4a2a, 1.4, 0.8, 0.9, 3.4, 0.4, -1.6, -0.4); part('chest', 3.4, 0.8, -1.6, p => { p.rotation.y = -0.4; part('boxLid', 0, 0, -0.48, () => { B(0xb89a50, 1.46, 0.14, 0.96, 0, 0, 0.48); B(0x6b4a2a, 0.2, 0.18, 0.1, 0, -0.02, 0.98); }); }); for (const [x, z] of [[-4, 0.5], [3.8, 1]]) { C(0x6b4a2a, 0.08, 0.08, 1.4, x, 0.7, z); G(0xffa030, x, 1.55, z, 0.22); G(0xffa030, x, 1.55, z, 0.6, 0.18); } },
      () => { // 덩굴 뒤 정원: 꽃 울타리, 연못, 덩굴 아치
        rim(30, 6, (x, z, a, k) => { S(k % 2 ? 0x3f8a3a : 0x4f9e44, 0.9, x, 0.8, z, 1, 1.15, 1); if (k % 2) S(0x4f9e44, 0.65, x, 2, z); S([0xf25f7a, 0xfff2a8, 0xb98ae0, 0xffffff][k % 4], 0.2, x * 0.88, 1 + rnd(k), z * 0.88); });
        water(0x57b8d8, 1.7, -2.4, -0.6); for (const [x, z] of [[-3, -0.2], [-2, -1.2], [-1.8, 0.2]]) { C(0x3f8a3a, 0.35, 0.35, 0.05, x, 0.09, z); S(0xf29bb2, 0.14, x, 0.2, z); }
        O(0x4f8a3a, 1.8, 0.14, 1.6, 0.1, -3.4, 0, 0, Math.PI); for (let k = 0; k <= 10; k++) S([0xf25f7a, 0xffffff][k % 2], 0.18, 1.6 + Math.cos(k / 10 * Math.PI) * 1.8, 0.1 + Math.sin(k / 10 * Math.PI) * 1.8, -3.3);
        for (let k = 0; k < 46; k++) { const x = Math.sin(k * 2.4) * (1.8 + rnd(k) * 3.6), z = Math.cos(k * 2.4) * (1.8 + rnd(k + 2) * 3.6); C(0x3f8a3a, 0.03, 0.03, 0.35, x, 0.17, z, 5); S([0xf25f7a, 0xfff2a8, 0xb98ae0, 0xffffff, 0xff9a4a][k % 5], 0.13, x, 0.4, z, 1, 0.7, 1); }
        for (let k = 0; k < 6; k++) G(0xffe45a, -3 + rnd(k) * 6, 1.5 + rnd(k + 1) * 2, -2 + rnd(k + 2) * 3, 0.1); },
      () => { rocks(0x4a3430, 0x5e3f36, true); pebbles(0x5e3f36);
        for (const [x, z, r] of [[-3, -1.6, 1.7], [-3.6, 0.6, 1.1], [3.4, -2.6, 1.2]]) { add(at, new T.CylinderGeometry(r, r, 0.08, 18), new T.MeshBasicMaterial({ color: 0xff6a1a }), x, 0.04, z); add(at, new T.CylinderGeometry(r * 0.55, r * 0.55, 0.1, 14), new T.MeshBasicMaterial({ color: 0xffc23a }), x + 0.2, 0.05, z); for (let j = 0; j < 4; j++) G(0xffd36a, x + Math.sin(j * 2) * r * 0.6, 0.4 + j * 0.45, z + Math.cos(j * 2) * r * 0.5, 0.06); } },
      () => { // 썰물 웅덩이: 모래밭, 물웅덩이, 불가사리, 큰 조개, 바다
        C(0x3fa9c8, 16, 16, 0.1, 0, -0.45, -2, 40);
        for (const [x, z, r] of [[-2.8, -1, 1.7], [3.2, 0.4, 1.1], [-0.6, -3.8, 1.3], [-3.4, 2.4, 0.8]]) { water(0x5cc6dc, r, x, z); for (let k = 0; k < 9; k++) R(0x8a8478, x + Math.cos(k * 0.7) * r, 0.1, z + Math.sin(k * 0.7) * r, 0.3, 0.2, 0.3, k); S(0xf29bb2, 0.12, x + 0.3, 0.12, z); K(0x3f9a6a, 0.1, 0.5, x - 0.3, 0.2, z + 0.2, 5); }
        for (const [x, z, c] of [[2.6, -2.2, 0xf2803a], [-1.2, 1.4, 0xe0524a], [4, 2.2, 0xf2a84a]]) for (let k = 0; k < 5; k++) K(c, 0.17, 0.6, x + Math.sin(k * 1.257) * 0.3, 0.1, z + Math.cos(k * 1.257) * 0.3, 5, -Math.sin(k * 1.257) * Math.PI / 2, Math.cos(k * 1.257) * Math.PI / 2);
        for (let k = 0; k < 14; k++) K(k % 2 ? 0xfff0e0 : 0xf2c8b0, 0.2, 0.18, Math.sin(k * 2.4) * (2 + rnd(k) * 3.4), 0.09, Math.cos(k * 2.4) * (2 + rnd(k + 1) * 3.4), 8);
        for (const [x, z, s] of [[-4.6, -2.8, 1.4], [4.4, -3, 1.7], [2.4, -4.8, 1]]) R(0x8a8478, x, s * 0.5, z, s, s * 0.8, s, s); S(0xe8c4d4, 0.9, 1.4, 1, -2.7, 1, 0.9, 0.35); clouds(); },
      () => { // 절벽 둥지: 하늘 위 바위 끝, 큰 둥지, 알, 구름
        C(0x7a7468, 6, 3.5, 6, 0, -3.4, 0, 9); for (let k = 0; k < 14; k++) R(0x8d8778, Math.sin(k) * 5.6, -0.6 - rnd(k) * 3, Math.cos(k) * 5.6, 1, 1.3, 1, k);
        for (const [x, z, h] of [[-4.6, -2.4, 3.6], [-3, -4.4, 2.4], [-5.2, 0.2, 1.8]]) R(0x9a9486, x, h * 0.5, z, 1.3, h * 0.65, 1.3, h);
        for (let k = 0; k < 3; k++) O(k % 2 ? 0x8a6238 : 0xa87c48, 1.9 - k * 0.12, 0.3, 0.6, 0.25 + k * 0.28, -2.4, Math.PI / 2 + (k - 1) * 0.08);
        for (let k = 0; k < 22; k++) C(0x6b4a2a, 0.04, 0.04, 1.2, 0.6 + Math.cos(k * 0.29) * 1.9, 0.5 + rnd(k) * 0.4, -2.4 + Math.sin(k * 0.29) * 1.9, 5, 1.2, k);
        for (const [x, z] of [[-0.2, -2.2], [0.4, -3], [-0.1, -2.8]]) S(0xf4f0e4, 0.38, x, 0.55, z, 1, 1.3, 1); tufts(0x6f9a4a, 18);
        for (const [x, y, z] of [[-3, 4, -5], [2, 5, -6], [5, 3.4, -3]]) for (const k of [-1, 1]) B(0xffffff, 0.8, 0.08, 0.25, x + k * 0.36, y, z, 0, k * 0.35); clouds(); },
      () => { rocks(0x5f8fb4, 0x7fb0d0, true); pebbles(0x7fb0d0);
        [-4.2, -3.4, -2.2, 3.8, 3, -4.4, 4.4, 0, -0.8, 4.6, -4.8, 2.4].forEach((x, k) => { const c = add(at, new T.ConeGeometry(0.3 + rnd(k) * 0.25, 1.2 + rnd(k + 1) * 1.8, 6), new T.MeshLambertMaterial({ color: 0xbfe8ff, emissive: 0x1a4a6a, transparent: true, opacity: 0.85 }), x, 0.8, [-1, -3, -4, -2.6, -4, 1, -0.6, -4.6, -4.4, 1.2, -0.2, -4.2][k], m => { m.rotation.z = (rnd(k + 4) - 0.5) * 0.4; }); if (k) return; const p = part('crystal', x, 0, -1, () => {}); p.add(c); c.position.set(0, 0.8, 0); }); water(0x7fc0e0, 1.8, -2.4, 0.4); },
      () => { // 숲속 빈터: 대나무 울타리, 석등, 평상
        rim(54, 5.6, (x, z, a, k) => { const r = 1 + (k % 3) * 0.08, h = 3.6 + rnd(k) * 2; C(k % 2 ? 0x8fae4a : 0x6f9438, 0.13, 0.15, h, x * r, h / 2, z * r, 7); for (let j = 1; j < h; j += 1) C(0x55752c, 0.17, 0.17, 0.07, x * r, j, z * r, 7); if (k % 3 === 0) for (const s of [-1, 1]) S(0x7fb04a, 0.3, x * r + s * 0.4, h - 0.2, z * r, 1.6, 0.25, 0.6); });
        for (let k = 0; k < 6; k++) C(0xb8b4a4, 0.5, 0.55, 0.1, -0.8 + Math.sin(k) * 0.5, 0.05, 3.8 - k * 1.1, 9);
        C(0xa8a496, 0.22, 0.3, 1, -3.4, 0.5, -1.4, 8); B(0xa8a496, 0.8, 0.55, 0.8, -3.4, 1.25, -1.4); G(0xffd87a, -3.4, 1.25, -1, 0.17); K(0x8a867a, 0.75, 0.45, -3.4, 1.75, -1.4, 4);
        B(0xa8743c, 2.4, 0.2, 1.6, 3, 0.55, -1.8, -0.5); for (const x of [2.2, 3.8]) B(0x80552e, 0.2, 0.5, 1.2, x, 0.25, -1.8 + (x - 3) * 0.55, -0.5); tufts(0x5f8a34); for (const [x, z] of [[-2.2, 2], [3.4, 1.4]]) K(0xc9a86a, 0.25, 0.7, x, 0.35, z, 7); },
      () => { // 단풍 터널: 양옆 나무가 머리 위로 모인다
        const leaf = [0xd8413f, 0xe08a2c, 0xc8301c, 0xf2b03a];
        for (let k = 0; k < 5; k++) { const z = 2.4 - k * 1.9; for (const s of [-1, 1]) { C(0x6b4a2a, 0.22, 0.34, 3.2, s * 4, 1.6, z, 7, s * 0.14); C(0x6b4a2a, 0.12, 0.2, 2.4, s * 3, 3.6, z, 6, s * 0.95); } for (let j = 0; j <= 8; j++) { const a = j / 8 * Math.PI; if (k > 1 || j < 2 || j > 6) S(leaf[(j + k) % 4], 0.85, Math.cos(a) * 4, 2.6 + Math.sin(a) * 2.3, z - 0.2, 1, 0.75, 1); } }
        for (let k = 0; k < 150; k++) C(leaf[k % 4], 0.16, 0.16, 0.03, Math.sin(k * 2.4) * rnd(k) * 5.6, 0.02 + rnd(k + 1) * 0.04, Math.cos(k * 2.4) * rnd(k + 2) * 5.6, 5);
        for (let k = 0; k < 14; k++) S(leaf[k % 4], 0.12, -3 + rnd(k) * 6, 0.8 + rnd(k + 1) * 3, -4 + rnd(k + 2) * 6, 1, 0.3, 0.8); },
      () => { rocks(0x6b5a48, 0x7d6a54, true); water(0x2f8a9a, 2.3, -3, 0.8); for (let j = 0; j < 7; j++) B(j % 2 ? 0x8a5a34 : 0x744a2a, 0.55, 0.12, 1.3, -4.4 + j * 0.62, 0.2, 0.8);
        for (const [x, z] of [[3.6, -1.8], [4, -0.4]]) C(0x8a5a34, 0.55, 0.55, 1.3, x, 0.65, z);
        B(0x8a5a2c, 1.7, 0.8, 1.1, -0.8, 0.4, -3.4); C(0x8a5a2c, 0.55, 0.55, 1.7, -0.8, 0.95, -3.9, 14, Math.PI / 2); for (const x of [-1.4, -0.2]) B(0xf2c14e, 0.16, 0.86, 1.14, x, 0.42, -3.4);
        for (let j = 0; j < 40; j++) C(0xf2c14e, 0.16, 0.16, 0.05, -0.8 + Math.sin(j * 2.4) * (0.2 + rnd(j)), j < 14 ? 0.82 + rnd(j) * 0.2 : 0.05, j < 14 ? -3.3 + Math.cos(j * 2.4) * 0.35 : -2.4 + Math.cos(j * 2.4) * (0.2 + rnd(j + 1) * 0.6), 10); },
      () => { // 모래 속 유적: 사암 벽, 기둥, 흘러내리는 모래
        bricks(0xcfa15c, 0xbd8f4e, 4); for (const [x, z, h] of [[-3.8, -1.6, 3.6], [-1.6, -4, 4.4], [2.4, -4, 2.4], [4, -1.2, 1.2]]) { C(0xe0bd7a, 0.45, 0.5, h, x, h / 2, z, 10); C(0xb8874e, 0.65, 0.65, 0.25, x, h, z, 10); C(0xb8874e, 0.65, 0.65, 0.25, x, 0.12, z, 10); }
        for (const [x, z] of [[-4.6, 0.8], [3.8, -2.8]]) K(0xeacb88, 1.5, 1.1, x, 0.55, z, 14); add(at, new T.CylinderGeometry(0.1, 0.18, 4, 8), new T.MeshBasicMaterial({ color: 0xf2d89a }), -4.6, 2.8, 0.8);
        part('pot', 2.8, 0, 1.6, p => {
          const jar = new T.Mesh(new T.LatheGeometry([[0, 0], [0.34, 0], [0.56, 0.3], [0.64, 0.66], [0.5, 1.02], [0.3, 1.18], [0.3, 1.32], [0.42, 1.38], [0.3, 1.4], [0.24, 1.3]].map(([x, y]) => new T.Vector2(x, y)), 18), new T.MeshLambertMaterial({ color: 0xc4703a, side: T.DoubleSide })); p.add(jar);
          O(0x2a7f8a, 0.62, 0.05, 0, 0.66, 0, Math.PI / 2); O(0xf2d89a, 0.56, 0.035, 0, 0.9, 0, Math.PI / 2); for (const s of [-1, 1]) O(0xc4703a, 0.2, 0.06, s * 0.5, 1.02, 0);
          part('potLid', 0, 1.42, 0, () => { C(0x9a5630, 0.4, 0.44, 0.12, 0, 0, 0, 18); S(0x2a7f8a, 0.13, 0, 0.14, 0); });
        }); B(0xb8874e, 2, 1.5, 0.15, 0.3, 2.2, -5.6); for (let k = 0; k < 5; k++) G(0x2a7f8a, -0.3 + k * 0.3, 2.2 + (k % 2) * 0.3, -5.45, 0.1); },
      () => { // 빛나는 버섯 굴: 큰 버섯과 빛나는 포자
        rocks(0x2a2445, 0x362e58, false);
        [[-4, -1.6, 1.5, 0x5fffd0], [-2.4, -4, 2.1, 0xb48aff], [3.6, -3, 1.7, 0x6fd8ff], [4.2, 0, 0.9, 0xff8ad8], [-4.4, 1.4, 0.7, 0x6fd8ff], [0.4, -4.4, 0.9, 0x5fffd0], [3, 2.4, 0.5, 0xb48aff]].forEach(([x, z, s, c]) => { C(0xd8d0f0, 0.18 * s, 0.3 * s, 1.6 * s, x, 0.8 * s, z); add(at, new T.SphereGeometry(s, 16, 8, 0, 6.283, 0, 1.57), new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.55 }), x, 1.5 * s, z, m => m.scale.y = 0.65); G(c, x, 1.7 * s, z, s * 1.3, 0.12); });
        for (let k = 0; k < 40; k++) G([0x8fffd8, 0xd0b8ff][k % 2], -5 + rnd(k) * 10, 0.3 + rnd(k + 1) * 4, -4.5 + rnd(k + 2) * 7, 0.05); },
      () => { // 폭포 뒤 동굴: 바위 앞으로 물 커튼
        rocks(0x4a625c, 0x5c756c, true); pebbles(0x6c857c);
        for (let k = 0; k < 16; k++) add(at, new T.BoxGeometry(0.34, 5, 0.05), new T.MeshBasicMaterial({ color: k % 3 ? 0x9fe0f0 : 0xe4fbff, transparent: true, opacity: 0.55, depthWrite: false }), -3.4 + k * 0.33, 2.5, -4.3 + rnd(k) * 0.2);
        water(0x5cc6dc, 2.6, -0.8, -3.4); for (let k = 0; k < 22; k++) G(0xf4feff, -3.6 + rnd(k) * 5.6, 0.15 + rnd(k + 1) * 0.5, -3.9 + rnd(k + 2), 0.12 + rnd(k) * 0.12, 0.8);
        for (let k = 0; k < 4; k++) C(0x8a9a90, 0.55, 0.65, 0.2, -3.8 + k * 0.5, 0.1, 2.6 - k * 1.2, 9); for (let k = 0; k < 12; k++) K(0x5fae7a, 0.12, 0.6, 3.6 + rnd(k), 0.3, -1 + rnd(k + 3) * 2.4, 5); },
      () => { // 지하 석실: 돌벽돌, 부러진 기둥, 횃불, 돌 제단
        bricks(0x8a877c, 0x716e64, 5); for (const [x, z, h] of [[-3.6, -1.4, 3], [-1.6, -3.8, 1.6], [2.2, -3.8, 3.4], [4, -0.8, 1]]) { C(0xa5a296, 0.42, 0.48, h, x, h / 2, z, 8); B(0xa5a296, 1.1, 0.25, 1.1, x, 0.12, z); }
        for (const x of [-2.8, 3.4]) { C(0x5a3a22, 0.09, 0.09, 0.8, x, 2.6, -4.9); G(0xff9a30, x, 3.15, -4.9, 0.25); G(0xff9a30, x, 3.15, -4.9, 0.8, 0.16); }
        B(0x9a978a, 2.6, 0.3, 1.8, 1.4, 0.15, -2.2); for (let k = 0; k < 14; k++) R(0x8a877c, Math.sin(k * 2.4) * (3 + rnd(k) * 2), 0.14, Math.cos(k * 2.4) * (3 + rnd(k + 1) * 2), 0.3, 0.2, 0.25, k); },
    ][i]();
    // 보물: 받침 위에서 빛난다
    const x = 1.4, y = 1.75, z = -2.2;
    if (i !== 6) { C(0x8f8a80, 0.55, 0.7, 0.9, x, 0.45, z, 8); C(0xa9a498, 0.72, 0.72, 0.16, x, 0.98, z, 8); } else S(0xf4dce6, 0.9, x, 0.25, z + 0.3, 1, 0.3, 1);
    g.add(loot); at = loot;
    [
      () => { C(0xc89b3c, 0.55, 0.55, 0.18, x, y, z, 20, 0, 1.1); C(0xf4ead4, 0.44, 0.44, 0.2, x, y + 0.01, z + 0.02, 20, 0, 1.1); K(0xc8362e, 0.1, 0.4, x, y + 0.18, z + 0.16, 4, 0, -0.4); K(0x2f4f6a, 0.1, 0.4, x, y - 0.14, z + 0.3, 4, Math.PI, 0.4); },
      () => { for (let k = 0; k < 5; k++) K(0xf2c14e, 0.45 - k * 0.07, 0.34, x, y - 0.35 + k * 0.2, z, 9); },
      () => { S(0xd8413f, 0.5, x, y - 0.1, z); C(0xf2c14e, 0.22, 0.22, 0.12, x, y + 0.36, z); K(0xe8605a, 0.34, 0.3, x, y + 0.54, z, 8, Math.PI); },
      () => { O(0xc8b060, 0.28, 0.09, x - 0.35, y + 0.2, z); C(0xc8b060, 0.08, 0.08, 1, x + 0.2, y - 0.1, z, 8, 1.15); B(0xc8b060, 0.12, 0.3, 0.12, x + 0.5, y - 0.4, z); },
      () => { S(0x8a5a34, 0.45, x, y, z, 0.85, 1.1, 0.85); [0xf25f7a, 0xfff2a8, 0x7fc8f0, 0x9be08a].forEach((c, k) => S(c, 0.13, x + Math.sin(k * 1.6) * 0.3, y + 0.1 + Math.cos(k * 2) * 0.3, z + 0.34)); },
      () => { for (const [dx, h, t] of [[0, 1.3, 0], [-0.35, 0.8, 0.5], [0.35, 0.9, -0.45]]) add(at, new T.ConeGeometry(0.25, h, 6), new T.MeshLambertMaterial({ color: 0xff3a4a, emissive: 0x8a0a14 }), x + dx, 1.05 + h / 2, z, m => { m.rotation.z = t; }); },
      () => { G(0xfbfbff, x, 1, z + 0.4, 0.34); },
      () => { S(0xffffff, 0.6, x, y, z, 0.32, 1.25, 0.08); C(0xb8c4cc, 0.025, 0.025, 1.7, x, y - 0.15, z + 0.08, 5); },
      () => { for (let k = 0; k < 3; k++) add(at, new T.BoxGeometry(0.11, 1.15, 0.11), new T.MeshBasicMaterial({ color: 0xffffff }), x, y, z, m => { m.rotation.z = k * Math.PI / 3; }); },
      () => { C(0xc9c45a, 0.12, 0.12, 1.7, x, 1.3, z, 10, Math.PI / 2 - 0.15); for (let k = 0; k < 4; k++) G(0x4a4a20, x - 0.35 + k * 0.22, 1.38 + k * 0.03, z + 0.08, 0.05); C(0xc8362e, 0.04, 0.04, 0.45, x + 0.85, 1.15, z, 6); },
      () => { B(0xf4ead4, 0.62, 1.1, 0.07, x, y, z, 0, 0.12); for (let k = 0; k < 5; k++) K(0xd8502e, 0.11, 0.34, x + Math.sin(k * 1.257) * 0.14, y + Math.cos(k * 1.257) * 0.14, z + 0.08, 4, -k * 1.257); },
      () => { C(0xf2c14e, 0.55, 0.55, 0.14, x, y, z, 24, 0, 1.27); C(0xffe27a, 0.4, 0.4, 0.16, x, y, z + 0.02, 24, 0, 1.27); },
      () => { for (const dy of [-0.55, 0.55]) C(0x8a5a34, 0.45, 0.45, 0.12, x, y + dy, z); K(0xcfe8ee, 0.34, 0.5, x, y + 0.24, z, 12, Math.PI); K(0xe2bd68, 0.34, 0.5, x, y - 0.24, z, 12); for (const dx of [-0.38, 0.38]) C(0x8a5a34, 0.05, 0.05, 1.1, x + dx, y, z, 6); },
      () => { add(at, new T.SphereGeometry(0.46, 14, 10), new T.MeshLambertMaterial({ color: 0xcff0ec, transparent: true, opacity: 0.55 }), x, y - 0.1, z); C(0x8a5a34, 0.28, 0.28, 0.14, x, y + 0.38, z); for (let k = 0; k < 6; k++) G(0xf4ff6a, x + Math.sin(k * 2) * 0.22, y - 0.1 + Math.cos(k * 3) * 0.2, z + 0.15, 0.07); },
      () => { S(0x3f8fc8, 0.5, x, y - 0.3, z, 1.1, 0.75, 0.9); G(0xbfe8ff, x - 0.18, y - 0.12, z + 0.36, 0.11); },
      () => { C(0xb4b0a2, 0.24, 0.36, 0.75, x, 1.45, z, 7); S(0xb4b0a2, 0.3, x, 2.05, z); for (const dx of [-0.11, 0.11]) G(0x33302a, x + dx, 2.08, z + 0.28, 0.05); },
    ][i]();
    const gy = i === 6 ? 1 : y; G(0xfff2b0, x, gy, z, 0.95, 0.16);
    for (let k = 0; k < 6; k++) add(at, new T.OctahedronGeometry(0.11), new T.MeshBasicMaterial({ color: 0xfff6c8 }), x + Math.sin(k * 1.05) * 1.05, gy + Math.cos(k * 2.1) * 0.7, z + 0.1);
    // 앞쪽 발판: 누르면 밖으로 나간다
    at = g; B(0xc4623f, 1.6, 0.08, 0.8, MAT.x, 0.08, MAT.z); B(0xf2c14e, 1.25, 0.09, 0.5, MAT.x, 0.08, MAT.z);
    merge(loot); merge(g, keep); g.userData.loot = loot;
    return g;
  };
  // 걸을 수 있는 곳: 가운데에서 REACH 안쪽, 살림과 벽([x, z, 반지름])은 피한다
  const REACH = 4.5, START = { x: -0.4, z: 2.4 }, MAT = { x: -0.4, z: 3.6 }, LOOT = { x: 1.4, z: -2.2 };
  const BLOCK = [
    [[3.8, -1.6, 0.75], [4.2, -0.2, 0.75], [3.7, 1.1, 0.75], [0.2, -3.6, 1.1], [-3, -2.6, 1.3]],
    [[-3.5, -1, 0.5], [-2.8, 1.8, 0.5], [3.8, -1.4, 0.5]],
    [[-2.2, 0, 2.5], [-1.6, -2.2, 0.7]],
    [[-1.5, -3.8, 1.8], [3.4, -1.6, 1], [-4, 0.5, 0.35], [3.8, 1, 0.35]],
    [[-2.4, -0.6, 1.8]],
    [[-3, -1.6, 1.9], [-3.6, 0.6, 1.3], [3.4, -2.6, 1.4]],
    [[-4.6, -2.8, 1.6], [4.4, -3, 1.9], [2.4, -4.8, 1.2], [-2.8, -1, 1.6], [3.2, 0.4, 1.1], [-0.6, -3.8, 1.3], [-3.4, 2.4, 0.8]],
    [[0.6, -2.4, 2.1], [-4.6, -2.4, 1.5], [-3, -4.4, 1.5], [-5.2, 0.2, 1.5]],
    [[-4.2, -1, 0.6], [-3.4, -3, 0.6], [-2.2, -4, 0.6], [3.8, -2.6, 0.6], [3, -4, 0.6], [4.4, -0.6, 0.6], [-4.2, 0.6, 0.5], [-2.4, 0.4, 1.8]],
    [[-3.4, -1.4, 0.7], [3, -1.8, 1.4]],
    [[-4, 2.4, 0.45], [4, 2.4, 0.45], [-4, 0.5, 0.45], [4, 0.5, 0.45], [-4, -1.4, 0.45], [4, -1.4, 0.45]],
    [[-0.8, -3.4, 1.2], [3.6, -1.8, 0.7], [4, -0.4, 0.7], [-3, 0.8, 2.3], [-4.4, 0.8, 0.8], [-2.6, 0.8, 0.8]],
    [[-3.8, -1.6, 0.8], [-1.6, -4, 0.8], [2.4, -4, 0.8], [4, -1.2, 0.8], [-4.6, 0.8, 1.5], [3.8, -2.8, 1.5], [2.8, 1.6, 0.7]],
    [[-4, -1.6, 0.6], [-2.4, -4, 0.8], [3.6, -3, 0.7], [4.2, 0, 0.45], [-4.4, 1.4, 0.4], [3, 2.4, 0.35], [0.4, -4.4, 0.5]],
    [[-0.8, -4.4, 1.7], [-0.8, -3.4, 2.5]],
    [[-3.6, -1.4, 0.7], [-1.6, -3.8, 0.7], [2.2, -3.8, 0.7], [4, -0.8, 0.7], [1.4, -2.2, 1.3]],
  ];
  // 새 섬의 비밀 공간은 정해진 길(계단, 징검다리) 위에만 설 수 있다
  const canStand = (i, x, z) => i >= 16 ? Newlands.walkway(i - 16).points.some(p => Math.hypot(p.x - x, p.z - z) < 0.6) : Math.hypot(x, z) <= REACH && Math.hypot(x - LOOT.x, z - LOOT.z) > 0.9 && !BLOCK[i].some(([a, b, r]) => Math.hypot(x - a, z - b) <= r);
  // 저장에서 읽은 보물 목록
  const clean = list => [...new Set((Array.isArray(list) ? list : []).filter(i => Number.isInteger(i) && i >= 0 && i < ITEMS.length))];

  const EARTH = { base: [0x8fb35a, 0x8a8378], flower: [0xa5c265, 0x9a9184], volcano: [0x5a5049, 0x463c3a], sand: [0xf0dba2, 0xc9ab78], gull: [0x9aa67a, 0xa39d92], arch: [0x93a860, 0x8a7d70],
    snow: [0xf2f7fb, 0x93a7b8], maple: [0xc9a552, 0x8a8378], bamboo: [0x8cb45c, 0x8a8378], pirate: [0x9cbf62, 0xa08f74], desert: [0xe8c577, 0xb98f58], mushroom: [0x4f7565, 0x5d5570], falls: [0x74aa55, 0x6c7772], ruins: [0x96ab63, 0x9c968a],
    aurora: [0xe8f2f8, 0x8aa6c0], firefly: [0x3f6a45, 0x4a5a48], mist: [0x8a9a8c, 0x7a807c], salt: [0xdcc6c2, 0xbda4aa], crystal: [0x6a5f8a, 0x4a4468], mangrove: [0x6f9448, 0x7a6a4a], lantern: [0xb8945c, 0x8a7060], turtle: [0x7a9a48, 0x6a6a48],
    candy: [0xf7b7cd, 0xe9d3b0], star: [0x6f76a8, 0x8d8fb8], clock: [0xa8a070, 0x8a7a66], onsen: [0x9ab47a, 0x9a8a82], mill: [0xd9c25a, 0xa89a7a], coral: [0xf2c9a8, 0xe8907c], books: [0x8faa68, 0x8a6a5a], lotus: [0x7fb56a, 0x8a9078] };
  // 언덕이 차지하는 둥근 자리 [x, z, 반지름]. 걷기를 막고, 자리를 고를 때도 쓴다.
  const MOUND = [[0, -3.1, 3.1], [-2.7, -1.7, 1.7], [2.7, -1.8, 1.7]];
  const mounds = i => FLAT.includes(i) ? [] : MOUND;
  // 입구 후보의 점수. 낮을수록 언덕이 남의 것과 겹치지 않고, 물에 걸치지 않고, 앞이 트였다.
  const fit = (x, z, turn, parts, blocked, height) => {
    const c = Math.cos(turn), n = Math.sin(turn), at = (u, v) => ({ x: x + u * c + v * n, z: z - u * n + v * c });
    const hits = (q, r) => blocked.filter(o => Math.hypot(o.x - q.x, o.z - q.z) < o.r + r).length;
    let bad = 0;
    for (const [u, v, r] of parts) { const q = at(u, v); bad += hits(q, r * 0.85) * 10 + (height(q.x, q.z) < 0.8 ? 6 : 0);
      // 언덕 가장자리가 낭떠러지 밖으로 나가지 않게
      for (let k = 0; k < 8; k++) if (height(q.x + Math.cos(k * 0.785) * r * 1.15, q.z + Math.sin(k * 0.785) * r * 1.15) < height(x, z) - 1.2) bad += 2; }
    for (const v of [3.2, 5.5, 8, 10.5, 13]) { const q = at(0, v); bad += hits(q, v < 4 ? 1 : 0.8) * (v < 4 ? 25 : v < 9 ? 6 : 2); }
    // 비스듬히 보아도 가리지 않게, 문 앞 부채꼴 안의 것도 센다
    for (const o of blocked) { const v = (o.x - x) * n + (o.z - z) * c, u = (o.x - x) * c - (o.z - z) * n; if (v > 1 && v < 14 && Math.abs(u) < 1.5 + v * 0.45) bad += 3; }
    if (height(at(0, 3.2).x, at(0, 3.2).z) < 0.8) bad += 100;
    return bad;
  };
  // 굴처럼 생긴 입구는 언덕에 파묻고, 우물·연못처럼 땅에 놓이는 것은 둘레만 다듬는다
  const FLAT = [2, 6, 13, 19, 24, 25, 26, 27, 28, 29, 30, 31]; // 24번부터는 입구 모형이 스스로 선다
  const blend = (g, i) => {
    const T = THREE, { add, lambert: L } = World, s = World.ISLANDS[i], [grass, stone] = EARTH[s.kind] || EARTH.base;
    let seed = i * 97 + 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const lump = (cx, cy, cz, rx, ry, rz) => {
      const geo = new T.IcosahedronGeometry(1, 2), p = geo.attributes.position, moved = new Map(), top = [], side = [];
      for (let k = 0; k < p.count; k++) {
        const v = new T.Vector3().fromBufferAttribute(p, k), key = v.toArray().map(n => n.toFixed(3)).join();
        if (!moved.has(key)) moved.set(key, 0.86 + rnd() * 0.3);
        v.multiplyScalar(moved.get(key)); p.setXYZ(k, v.x * rx, Math.max(v.y, -0.6) * ry, v.z * rz);
      }
      for (let k = 0; k < p.count; k += 3) { const y = (p.getY(k) + p.getY(k + 1) + p.getY(k + 2)) / 3 / ry, to = y > 0.42 ? top : side; for (let j = 0; j < 3; j++) to.push(p.getX(k + j), p.getY(k + j), p.getZ(k + j)); }
      for (const [list, c] of [[top, grass], [side, stone]]) {
        const part = new T.BufferGeometry(); part.setAttribute('position', new T.Float32BufferAttribute(list, 3)); part.computeVertexNormals();
        add(g, part, L(c), cx, cy, cz);
      }
    };
    const rock = (x, z, r, c = stone) => add(g, new T.DodecahedronGeometry(r), L(c), x, r * 0.35, z, m => { m.rotation.set(rnd() * 3, rnd() * 3, 0); m.userData.lay = true; });
    const tuft = (x, z) => { for (let k = 0; k < 4; k++) add(g, new T.ConeGeometry(0.09, 0.45 + rnd() * 0.3, 5), L(s.kind === 'snow' ? 0xdfeaf2 : grass), x + (rnd() - 0.5) * 0.5, 0.22, z + (rnd() - 0.5) * 0.4, m => { m.rotation.z = (rnd() - 0.5) * 0.7; m.userData.lay = true; }); };
    if (!FLAT.includes(i)) {
      lump(0, 0, -2.9, 3.6, 4.0, 2.5);
      lump(-2.7, 0, -1.6, 1.8, 2.3, 1.8); lump(2.7, 0, -1.7, 1.9, 1.9, 1.8);
    }
    for (const [x, z, r] of [[-2.4, 0.5, 0.65], [2.5, 0.4, 0.5], [-3.2, -0.2, 0.45], [3.1, -0.4, 0.75], [-1.7, 1.1, 0.25], [1.9, 1.2, 0.3]]) rock(x, z, r);
    for (const [x, z] of [[-2, 1], [2.1, 0.9], [-3, 0.8], [3, 0.6], [-1.4, 0.35], [1.45, 0.3]]) tuft(x, z);
    // 입구로 이어지는 디딤돌
    for (let k = 0; k < 4; k++) add(g, new T.CylinderGeometry(0.42 - k * 0.03, 0.46 - k * 0.03, 0.1, 7), L(stone), Math.sin(k * 2.1) * 0.28, 0.06, 0.9 + k * 0.72, m => { m.rotation.y = k; m.userData.lay = true; });
    add(g, new T.OctahedronGeometry(0.14), new T.MeshBasicMaterial({ color: 0xfff6c8 }), 0.9, 0.55, 0.6);
  };

  // 섬에 보이는 입구. 앞이 +z.
  const mouth = i => {
    const T = THREE, { add, lambert: L } = World, g = new T.Group();
    if (i >= 24) { // 먼바다 섬: 비탈에서도 뜨지 않게 받침을 깐다
      const out = Newlands.mouth(i - 16);
      add(out, new T.CylinderGeometry(2, 2.3, 1.8, 10), L(0x8b8279), 0, -0.92, -0.4);
      return out;
    }
    const B = (c, w, h, d, x, y, z, rz = 0, rx = 0) => add(g, new T.BoxGeometry(w, h, d), L(c), x, y, z, m => m.rotation.set(rx, 0, rz));
    const C = (c, r0, r1, h, x, y, z, n = 10, rz = 0) => add(g, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => { m.rotation.z = rz; });
    const S = (c, r, x, y, z, sy = 1) => add(g, new T.SphereGeometry(r, 10, 8), L(c), x, y, z, m => { m.scale.y = sy; });
    const R = (c, r, x, y, z) => add(g, new T.DodecahedronGeometry(r), L(c), x, y, z, m => m.rotation.set(x * 2 + y, z + x, 0));
    const hole = (y = 0, k = 1) => add(g, new T.CircleGeometry(1.1 * k, 18, 0, Math.PI), new T.MeshBasicMaterial({ color: 0x140c0a }), 0, y, 0.02, m => { m.scale.y = 1.5; });
    const cave = (c1, c2, light) => {
      hole();
      for (let j = 0; j <= 8; j++) { const a = j / 8 * Math.PI; R(j % 2 ? c2 : c1, 0.55, Math.cos(a) * 1.35, Math.sin(a) * 1.8, -0.1); }
      for (const [x, y, z, r] of [[0, 1, -1.2, 1.7], [-1.4, 0.5, -0.7, 1], [1.4, 0.5, -0.8, 1.1]]) R(c1, r, x, y, z);
      add(g, new T.SphereGeometry(0.3, 10, 8), new T.MeshBasicMaterial({ color: light }), 0, 0.3, 0.05);
    };
    const gate = (post, top) => { hole(0, 0.95); for (const x of [-1.3, 1.3]) B(post, 0.45, 2.5, 0.5, x, 1.25, 0); B(top, 3.4, 0.45, 0.65, 0, 2.6, 0); };
    const vine = (c, flowers) => { hole(); for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI; S(c, 0.48, Math.cos(a) * 1.4, Math.sin(a) * 2, -0.1); if (j % 2) S(flowers[(j >> 1) % flowers.length], 0.2, Math.cos(a) * 1.45, Math.sin(a) * 2, 0.35); } };
    [
      () => { gate(0x8b929a, 0x6e767e); B(0x8a5a34, 1.3, 1.8, 0.15, -0.9, 0.9, 0.5, 0.12); C(0xd8412f, 0.35, 0.35, 0.15, 1.3, 1.4, 0.3); },
      () => { C(0x7a5232, 1.5, 1.9, 2.8, 0, 1.4, -1.5, 9); C(0x9a7048, 1.55, 1.55, 0.2, 0, 2.85, -1.5, 9); hole(0, 0.9); for (const k of [-1, 1]) C(0x6b4526, 0.18, 0.4, 1.6, k * 1.4, 0.3, -0.4, 6, k * 1.1); },
      () => { for (let j = 0; j < 12; j++) { const a = j / 12 * 6.283; B(j % 2 ? 0x8b929a : 0x757c84, 0.65, 0.9, 0.5, Math.cos(a) * 1.15, 0.45, Math.sin(a) * 1.15 - 0.8, 0); }
        add(g, new T.CircleGeometry(1.1, 18), new T.MeshBasicMaterial({ color: 0x10222a }), 0, 0.82, -0.8, m => { m.rotation.x = -Math.PI / 2; }); for (const x of [-1.15, 1.15]) B(0x6b4526, 0.18, 2.4, 0.18, x, 1.4, -0.8); add(g, new T.ConeGeometry(1.8, 0.9, 4), L(0x9a5a34), 0, 2.9, -0.8, m => { m.rotation.y = 0.785; }); C(0x8a5a34, 0.3, 0.24, 0.45, 0, 1.6, -0.8); },
      () => cave(0x7d766a, 0x948c7e, 0xf2d27a),
      () => vine(0x4f9e44, [0xf25f7a, 0xfff2a8, 0xffffff]),
      () => cave(0x4a3430, 0x5e3f36, 0xff5a2a),
      () => { add(g, new T.CircleGeometry(1.5, 20), L(0x5cc6dc), 0, 0.32, -0.6, m => { m.rotation.x = -Math.PI / 2; }); for (let j = 0; j < 11; j++) { const a = j / 11 * 6.283; R(0x8a8478, 0.45, Math.cos(a) * 1.6, 0.25, Math.sin(a) * 1.6 - 0.6); } S(0xf4dce6, 0.55, 0, 0.55, -0.6, 0.45); S(0xffffff, 0.2, 0, 0.8, -0.4); },
      () => { for (const [x, y, z, r] of [[0, 1.3, -1.3, 1.8], [0.3, 3, -1.5, 1.1]]) R(0x9a9486, r, x, y, z); for (const x of [-0.45, 0.45]) B(0x8a5a34, 0.14, 3.6, 0.14, x, 1.8, 0.45, 0, -0.18); for (let j = 0; j < 8; j++) B(0xa87c48, 1, 0.1, 0.14, 0, 0.3 + j * 0.45, 0.75 - j * 0.08); },
      () => cave(0x7fb0d0, 0xa9d4ea, 0xdff6ff),
      () => { hole(0, 0.95); for (const x of [-1.7, -1.3, 1.3, 1.7]) { C(0x8fae4a, 0.18, 0.2, 3.4, x, 1.7, 0, 7); for (const y of [0.9, 1.9, 2.9]) C(0x55752c, 0.23, 0.23, 0.08, x, y, 0, 7); } for (const y of [2.5, 2.95]) C(0xc9b46a, 0.13, 0.13, 4, 0, y, 0, 7, Math.PI / 2); },
      () => vine(0xd8603a, [0xf2b03a, 0xc8301c]),
      () => { cave(0x6b5a48, 0x7d6a54, 0xffc050); B(0xf7f1e3, 0.9, 0.2, 0.12, 0, 2.65, 0.3, 0.5); B(0xf7f1e3, 0.9, 0.2, 0.12, 0, 2.65, 0.3, -0.5); S(0xf7f1e3, 0.32, 0, 2.75, 0.42); },
      () => { gate(0xcfa15c, 0xb8874e); for (const x of [-1.9, 1.9]) add(g, new T.ConeGeometry(0.9, 0.8, 10), L(0xeacb88), x, 0.4, 0.2); },
      () => { C(0xf2e8d5, 1.2, 1.5, 2.6, 0, 1.3, -1.2); add(g, new T.SphereGeometry(2.6, 14, 7, 0, 6.283, 0, 1.6), L(0xd8413f, { emissive: 0x501010 }), 0, 2.5, -1.2, m => { m.scale.y = 0.7; }); for (let j = 0; j < 5; j++) S(0xffffff, 0.28, Math.cos(j * 1.26) * 1.7, 3.8, Math.sin(j * 1.26) * 1.7 - 1.2);
        // 문 구멍은 기둥(반지름 1.5)보다 앞에 낸다
        const dark = new T.MeshBasicMaterial({ color: 0x140c0a });
        add(g, new T.CircleGeometry(0.72, 20, 0, Math.PI), dark, 0, 0.95, 0.34, m => { m.scale.y = 1.2; }); add(g, new T.PlaneGeometry(1.44, 0.95), dark, 0, 0.48, 0.34);
        add(g, new T.TorusGeometry(0.78, 0.11, 8, 20, Math.PI), L(0x8a5a34), 0, 0.95, 0.36, m => { m.scale.y = 1.2; }); for (const x of [-0.78, 0.78]) B(0x8a5a34, 0.22, 0.95, 0.22, x, 0.48, 0.36); },
      () => { cave(0x4a625c, 0x5c756c, 0x9fe0f0); for (let j = 0; j < 8; j++) add(g, new T.BoxGeometry(0.22, 2.6, 0.04), new T.MeshBasicMaterial({ color: j % 2 ? 0x9fe0f0 : 0xe4fbff, transparent: true, opacity: 0.6, depthWrite: false }), -0.9 + j * 0.26, 1.3, 0.55); },
      () => { gate(0xa5a296, 0x8fa06a); for (const [x, z, h] of [[-2.2, 0.3, 1.4], [2.3, -0.2, 2]]) { C(0xc9c2b2, 0.35, 0.4, h, x, h / 2, z, 8); } },
      // 넓은 바다: 과자 문, 별 고리, 시계 문, 김 서린 붉은 문, 생울타리 아치, 큰 조개, 세워 둔 책, 연꽃 아치
      () => { hole(); B(0xd9975a, 0.5, 2.4, 0.4, -1.35, 1.2, 0); B(0xd9975a, 0.5, 2.4, 0.4, 1.35, 1.2, 0); B(0xfff6ee, 3.4, 0.6, 0.6, 0, 2.55, 0); for (let j = 0; j < 6; j++) S([0xe8334a, 0x8ad0b0, 0xffd84a][j % 3], 0.24, -1.4 + j * 0.56, 2.95, 0.1); for (const x of [-2.1, 2.1]) { C(0xfff6ee, 0.09, 0.09, 1.8, x, 0.9, 0.2, 7); S(0xf28cab, 0.55, x, 2.1, 0.2); } },
      () => { hole(0, 0.95); for (let j = 0; j <= 10; j++) { const a = j / 10 * Math.PI; add(g, new T.OctahedronGeometry(j % 2 ? 0.3 : 0.45), L(0xffe36a, { emissive: 0x806a10 }), Math.cos(a) * 1.6, Math.sin(a) * 2.2, 0); } for (const x of [-2.1, 2.1]) R(0x8d8fb8, 0.7, x, 0.3, 0); },
      () => { B(0x6a4a36, 2.8, 3.2, 0.5, 0, 1.6, -0.35); hole(0, 0.85); add(g, new T.TorusGeometry(0.9, 0.14, 8, 24), L(0xd9a02e), 0, 2.55, 0.05); B(0x3a2a22, 0.1, 0.62, 0.08, 0, 2.82, 0.1); B(0x3a2a22, 0.46, 0.1, 0.08, 0.2, 2.55, 0.1); for (const x of [-1.8, 1.8]) add(g, new T.TorusGeometry(0.45, 0.16, 6, 10), L(0xb8862e), x, 0.6, 0); },
      () => { hole(); for (const x of [-1.4, 1.4]) C(0xc4432f, 0.2, 0.24, 3, x, 1.5, 0, 10); B(0xc4432f, 4, 0.3, 0.45, 0, 3.05, 0); B(0x2a2a2a, 4.4, 0.18, 0.55, 0, 3.3, 0); for (let j = 0; j < 6; j++) add(g, new T.SphereGeometry(0.2 + j % 3 * 0.08, 8, 6), L(0xffffff, { transparent: true, opacity: 0.55 }), -0.9 + j * 0.36, 0.5 + (j % 3) * 0.6, 0.5); },
      () => { hole(); for (const x of [-1.7, 1.7]) B(0x4a8a3a, 1.2, 2.6, 1, x, 1.3, -0.1); B(0x4a8a3a, 4.6, 0.9, 1, 0, 2.95, -0.1); for (let j = 0; j < 12; j++) S(0xf0c850, 0.16, -2.2 + j * 0.4, 0.15 + (j % 2) * 0.2, 0.7); },
      () => { hole(0, 0.95); for (let j = 0; j <= 10; j++) { const a = j / 10 * Math.PI; add(g, new T.SphereGeometry(0.55, 10, 8), L(j % 2 ? 0xf7a0c0 : 0xffd0dc), Math.cos(a) * 1.55, Math.sin(a) * 2.15, -0.15, m => { m.scale.set(0.7, 1.3, 0.6); m.rotation.z = a - Math.PI / 2; }); } S(0xfdfbff, 0.3, -1.9, 0.3, 0.6); },
      () => { B(0x6a3a8a, 3.4, 3.8, 0.45, 0, 1.9, -0.4); B(0xfaf0d8, 3, 3.5, 0.4, 0, 1.85, -0.2); hole(0, 0.9); B(0x6a3a8a, 0.35, 3.8, 0.6, -1.75, 1.9, -0.25); B(0xd9a02e, 0.6, 0.6, 0.1, 0, 3.05, 0.05, 0.785); B(0x2f6f9a, 1.4, 0.35, 1, 2.2, 0.18, 0.2); B(0xb8323a, 1.2, 0.3, 0.9, 2.15, 0.5, 0.2, 0.08); },
      () => { hole(); for (const x of [-1.5, 1.5]) { C(0x4f9a4a, 0.1, 0.12, 2.4, x, 1.2, 0, 7); for (let j = 0; j < 6; j++) add(g, new T.ConeGeometry(0.22, 0.75, 6), L(0xf48fb1), x + Math.sin(j * 1.05) * 0.3, 2.65, Math.cos(j * 1.05) * 0.3, m => { m.rotation.set(Math.cos(j * 1.05) * 0.6, 0, -Math.sin(j * 1.05) * 0.6); }); S(0xffe36a, 0.18, x, 2.65, 0); C(0x4f9a4a, 0.7, 0.7, 0.08, x * 1.35, 0.08, 0.6, 12); } },
    ][i]();
    blend(g, i);
    return g;
  };
  // 섬마다 입구 앞 자리
  const fronts = new Map(), sites = new Map();
  const door = i => fronts.get(i) || null;
  const near = (i, p) => { const d = door(i); return !!d && Math.hypot(d.x - p.x, d.z - p.z) < 2.8; };
  // 입구를 한 자리(q)로 옮긴다: 모형, 비탈의 돌, 걷기를 막는 곳, 문 앞
  const apply = (i, q) => {
    const site = sites.get(i), { g, blocks, parts, height } = site, c = Math.cos(q.turn), n = Math.sin(q.turn);
    g.position.set(q.p.x, q.p.y - 0.1, q.p.z); g.rotation.y = q.turn;
    for (const m of g.children) if (m.userData.lay) m.position.y = m.userData.y0 + height(q.p.x + m.position.x * c + m.position.z * n, q.p.z - m.position.x * n + m.position.z * c) - q.p.y;
    parts.forEach(([u, v], k) => blocks[k].position.set(q.p.x + u * c + v * n, q.p.y, q.p.z - u * n + v * c));
    fronts.set(i, { ...q.front, hx: q.p.x, hz: q.p.z });
    g.updateMatrixWorld(true); // 다음 장면을 그리기 전에도 옛 자리에 남지 않게
    site.now = q;
  };
  const spotsFor = i => (sites.get(i) || { list: [] }).list;
  // 섬에 내릴 때마다 지금과 다른 자리로 옮긴다
  const shuffle = (i, rnd = Math.random) => {
    const others = spotsFor(i).filter(q => q !== sites.get(i).now);
    if (others.length) apply(i, others[Math.floor(rnd() * others.length)]);
  };
  // 집, 나무, 바위를 피해 입구를 놓는다. 난수를 쓰지 않는다. merge 는 입구 조각을 색깔끼리 합친다.
  const place = (G, s, from, trunks, rocks, merge) => {
    const solid = list => list.filter(o => o.isGroup || o.isMesh).map(o => ({ x: o.position.x, z: o.position.z, r: o.userData.r || (o.isGroup ? 5 : 2) }));
    const blocked = [
      ...trunks.map(t => ({ x: t[0], z: t[2], r: t[3] })), ...rocks.map(t => ({ x: t[0], z: t[2], r: Math.max(t[3], t[5]) })),
      ...solid(G.children.slice(from)),
    ];
    // 섬 가운데 건물(등대, 피라미드)과 겹치지 않게
    if (s.kind === 'light') blocked.push({ x: s.x, z: s.z, r: 8 });
    const spots = Houses.spots(s, 60, World.smoothGround, World.inland, blocked).map(p => {
      p.y = World.ground(s, p.x, p.z);
      const turn = Math.atan2(p.x - s.x, p.z - s.z);
      return { p, turn, front: { x: p.x + Math.sin(turn) * 3.2, z: p.z + Math.cos(turn) * 3.2 } };
    });
    // 언덕이 겹치지 않고 입구 앞이 트인 곳을 고른다
    const parts = mounds(s.i), height = (x, z) => World.ground(s, x, z);
    let best = null, least = Infinity;
    for (const q of spots) { const v = fit(q.p.x, q.p.z, q.turn, parts, blocked, (x, z) => World.smoothGround(s, x, z)); if (v < least) { least = v; best = q; } if (!v) break; }
    if (!best) return;
    const g = mouth(s.i);
    // 비탈에 놓는 돌은 따로 두고 나머지는 합친다. live 는 섬 지형과 합치지 말라는 표시.
    for (const m of g.children) if (m.userData.lay) { m.userData.y0 = m.position.y; m.userData.live = true; }
    if (merge) merge(g, 0);
    g.traverse(m => { m.userData.live = true; });
    g.userData.r = 2.1; G.add(g);
    // 언덕은 뚫고 지나가지 못한다 (빈 묶음의 r 로 걷기를 막는다)
    const blocks = parts.map(([, , r]) => { const block = new THREE.Group(); block.userData.r = r; G.add(block); return block; });
    sites.set(s.i, { g, blocks, parts, height, blocked, spots, best, list: [], now: null, mark: G.children.length, solid });
    apply(s.i, best);
    return g;
  };
  // 섬에 다 놓은 뒤, 입구를 옮겨 둘 수 있는 자리를 모아 둔다
  const settle = (G, s, trunks) => {
    const site = sites.get(s.i);
    if (!site) return;
    const { blocked, spots, parts, height, best, mark, solid } = site, all = [...blocked, ...solid(G.children.slice(mark))];
    const scored = spots.map(q => ({ q, v: q === best ? -1 : fit(q.p.x, q.p.z, q.turn, parts, all, (x, z) => World.smoothGround(s, x, z)) })).sort((a, b) => a.v - b.v);
    const list = [best];
    // 좋은 자리가 모자라는 섬은 조금 덜 트인 곳까지 쓴다
    for (const limit of [6, 30]) {
      for (const { q, v } of scored) if (v <= limit && list.length < 8 && list.every(o => Math.hypot(o.p.x - q.p.x, o.p.z - q.p.z) > 10)) list.push(q);
      if (list.length > 1) break;
    }
    site.list = list; site.now = best;
    // 밀밭의 밀 포기는 입구 안에 남기지 않는다
    if (s.kind === 'mill') for (const o of [...G.children]) if (!o.isGroup && !o.isMesh && list.some(q => Math.hypot(o.position.x - q.p.x, o.position.z - q.p.z) < 4.5)) G.remove(o);
  };
  return { ITEMS, LOOK, START, MAT, LOOT, icon, space, canStand, clean, mouth, mounds, fit, place, settle, shuffle, spotsFor, door, near };
})();
if (typeof module !== 'undefined') module.exports = Secrets;
