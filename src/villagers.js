// 섬 주민: 섬마다 다른 옷, 마을 거닐기, 다시 찾아온 손님 반기기
const Villagers = (() => {
  // [섬 번호, 사람 수, 윗옷, 아래옷, 띠, 머리쓰개, 머리쓰개 색]. 모래톱섬(6)과 옛터섬(15)은 무인도.
  const OUT = [
    [0, 1, 0x27476e, 0x1f2f45, 0xf2c14e, 'cap', 0x1f2f45], [1, 2, 0x5d7a3f, 0x6b5238, 0xd9c08a, 'straw', 0xc8a860],
    [2, 4, 0xc4623f, 0xf4efe0, 0x3f6e9a, 'band', 0xf7f3ea], [3, 1, 0x8d8a84, 0x5c5a56, 0x8a5a34, 'hood', 0x77736c],
    [4, 2, 0xf29bb2, 0xfbe3e8, 0xffffff, 'flower', 0xf25f7a], [5, 3, 0xb5432f, 0x3b2a26, 0xf08a30, 'band', 0xd8412f],
    [7, 1, 0xdfe8ee, 0x4a7590, 0xffffff, 'sailor', 0xffffff], [8, 3, 0xc94f4f, 0x4b3a3a, 0xfdf8f0, 'fur', 0xfdf8f0],
    [9, 2, 0x8fbf9f, 0x3f5d52, 0x2f4a40, 'cone', 0x9bb56a], [10, 3, 0xe08a2c, 0x7a3b2a, 0xb83a28, 'beret', 0x9a2f24],
    [11, 2, 0xf2efe6, 0x2d2d33, 0xd8412f, 'pirate', 0x222228], [12, 3, 0xf1e2c0, 0xd9c49a, 0x2a7f8a, 'turban', 0x2a9aa8],
    [13, 1, 0x7b5aa6, 0x3f2f5c, 0xf2c14e, 'mush', 0xd8413f], [14, 3, 0x4fb3c4, 0x2d6a7a, 0xffffff, 'leaf', 0x5fae4a],
    [16, 2, 0xf28cab, 0xfff2e0, 0x8ad0b0, 'cap', 0xfff2e0], [17, 1, 0x3a3f7a, 0x20244a, 0xffe36a, 'cone', 0x4a4fa0],
    [18, 3, 0x6a4a36, 0x3a2a22, 0xd9a02e, 'beret', 0x3a2a22], [19, 3, 0xe8e0f0, 0x6a7aa8, 0x3a4a80, 'band', 0xffffff],
    [20, 3, 0x5a86b8, 0xd9c49a, 0xffffff, 'straw', 0xd9b450], [21, 2, 0xf08070, 0x3a90a0, 0xfff0e0, 'flower', 0xf25f7a],
    [22, 2, 0x6a3a4a, 0x3a2a30, 0xd9a02e, 'hood', 0x8a4a5a], [23, 2, 0xf4f0e4, 0x6a9a8a, 0xf48fb1, 'cone', 0xc9b46a],
  ];
  const of = i => OUT.find(o => o[0] === i);
  // 섬마다 하는 말
  const SAY = {
    0: ['밤마다 불을 켜 두니<br>길 잃지 말아요.', '등대 꼭대기에선<br>먼 섬도 보여요.'],
    1: ['솔바람 소리<br>좋지요?', '솔방울 주우러<br>가던 참이에요.'],
    2: ['밥 짓는 냄새 나지요?<br>한술 뜨고 가요.', '지붕에 새 짚을<br>얹을 때가 됐어요.'],
    3: ['바위 문으로 지는 해가<br>일품이라오.', '서두르지 말고<br>쉬었다 가오.'],
    4: ['꽃잎이 바다까지<br>배웅해 줄 거예요.', '화관 하나<br>만들어 드릴까요?'],
    5: ['산이 낮게 숨 쉬는 소리,<br>들려요?', '따끈한 돌에 고구마를<br>묻어 뒀어요.'],
    7: ['갈매기한테<br>간식을 뺏기지 마세요.', '오늘 바람은<br>갈매기가 더 잘 알아요.'],
    8: ['손 시리죠?<br>불 좀 쬐고 가요.', '눈 위 발자국은<br>펭귄 거예요.'],
    9: ['댓잎 소리를<br>비로 착각했지 뭐예요.', '죽순이 밤새<br>한 뼘 자랐어요.'],
    10: ['단풍 한 장<br>책갈피로 가져가요.', '가을 바다는<br>유난히 반짝여요.'],
    11: ['보물?<br>나도 아직 찾는 중이야!', '지도는<br>아무한테나 안 보여 줘.'],
    12: ['물 한 잔 하세요.<br>귀한 거예요.', '밤 사막엔<br>별이 쏟아져요.'],
    13: ['밤에 오면 버섯이<br>반짝반짝해요.', '그 빨간 버섯은<br>우리 집 지붕이랑 닮았죠.'],
    14: ['무지개<br>두 번 다 보고 가요.', '폭포 물은<br>한겨울처럼 시원해요.'],
    16: ['단 것 좋아해요? 오늘은 별사탕을 구웠어요.', '비가 오면 지붕이 녹을까 봐 조마조마해요.'],
    17: ['밤이 긴 날엔 별이 말을 걸어요.', '저 고리별, 어제보다 조금 가까워졌어요.'],
    18: ['지금 몇 시냐고요? 차 마실 시간이에요.', '종이 울리면 생쥐들이 먼저 일어나요.'],
    19: ['어서 와요, 물이 딱 좋아요.', '달걀은 온천에 삶아야 제맛이에요.'],
    20: ['바람 좋은 날이에요, 빵이 잘 부풀겠어요.', '밀밭 미로에서 길 잃으면 소리쳐요.'],
    21: ['조개가 입을 벌리면 진주 구경해요.', '여긴 바다가 섬 안에도 있답니다.'],
    22: ['쉿, 책들이 낮잠을 자요.', '읽던 이야기의 끝이 궁금해서 잠을 못 잤어요.'],
    23: ['연꽃은 아침에 가장 예뻐요.', '개구리가 울면 비가 온대요.'],
  };
  const line = (i, n) => SAY[i][n % SAY[i].length];
  // 방문한 섬. 이 기록이 없는 예전 저장은 발견한 섬을 방문한 것으로 본다.
  const visited = (saved, found) => Array.isArray(saved) ? [...new Set(saved.filter(i => Number.isInteger(i) && i >= 0))] : [...found];

  const mats = new Map(), both = new Map();
  const dry = c => { if (!both.has(c)) { const m = World.lambert(c); m.side = THREE.DoubleSide; both.set(c, m); } return both.get(c); };

  // ---------- 주민의 하루 일 ----------
  // [이름, 하는 섬(없으면 어느 섬에서나)]. stroll 은 도구 없이 거닐기, umbrella 는 비 오는 날.
  const ACTS = {
    fish: [0, 7, 14], sweep: [2, 18, 22], water: [4, 23, 13], chop: [1, 8, 5], basket: [11, 21, 20], tea: [10, 9, 19, 3],
    flute: [9, 17, 12], dance: [16, 4, 11], pot: [2, 16, 19], read: [22], stars: [17, 7, 0, 3], paint: [4, 10, 23],
    kite: [7, 20, 0], laundry: [2, 14, 19], well: [12, 2, 5], farm: [1, 20, 2], grill: [0, 21, 11], snowman: [8],
    drum: [5, 16, 10], sand: [11, 21, 16], hammer: [7, 18, 11], net: [4, 13, 1], feed: [7, 23], hammock: [11, 9, 14],
    stroll: null, nap: null, gym: null,
  };
  // 그 섬에서 지금 할 수 있는 일. 비 오는 날은 모두 우산을 쓰고, 체조는 아침에만 한다.
  const acts = (i, { rain, morning } = {}) => rain ? ['umbrella']
    : Object.keys(ACTS).filter(k => (!ACTS[k] || ACTS[k].includes(i)) && (k !== 'gym' || morning));
  // 같은 섬의 다른 주민이 하는 일과 방금 한 일은 되도록 피한다
  const choose = (i, used, prev, flags, rnd = Math.random) => {
    const all = acts(i, flags), fresh = all.filter(k => k !== prev && !used.includes(k));
    // 섬만의 일은 어디서나 하는 일(거닐기·낮잠·체조)보다 세 배 자주 고른다
    const from = (fresh.length ? fresh : all).flatMap(k => ACTS[k] ? [k, k, k] : [k]);
    return from[Math.min(from.length - 1, Math.floor(rnd() * from.length))];
  };

  // 일마다 필요한 물건과 몸짓. hand 는 손에 든 것(어깨를 축으로 움직인다), set 은 땅에 놓인 것.
  const gear = (id) => {
    const T = THREE, { add } = World, hand = new T.Group(), set = new T.Group(), live = [];
    const L = c => { if (!mats.has(c)) mats.set(c, World.lambert(c)); return mats.get(c); };
    hand.position.y = 1.48;
    // 좌표는 주민의 발밑 기준. 손에 든 것은 어깨 높이만큼 내려 담는다.
    const put = (p, geo, c, x, y, z, rx = 0, rz = 0) => add(p, geo, L(c), x, p === hand ? y - 1.48 : y, z, m => { m.rotation.set(rx, 0, rz); });
    const box = (p, c, w, h, d, x, y, z, rx, rz) => put(p, new T.BoxGeometry(w, h, d), c, x, y, z, rx, rz);
    const cyl = (p, c, r0, r1, h, x, y, z, rx, rz) => put(p, new T.CylinderGeometry(r0, r1, h, 9), c, x, y, z, rx, rz);
    const ball = (p, c, r, x, y, z) => put(p, new T.SphereGeometry(r, 8, 6), c, x, y, z);
    const cone = (p, c, r, h, x, y, z, rx, rz) => put(p, new T.ConeGeometry(r, h, 8), c, x, y, z, rx, rz);
    const stick = (p, c, len, x, y, z, rx, rz, th = 0.035) => cyl(p, c, th, th, len, x, y, z, rx, rz);
    const wood = 0x8a5a34, pale = 0xc9b46a, cloth = 0xfdf8f0, iron = 0x777f88, sand = 0xf0dba2;
    const bob = (m, dy, speed, phase = 0) => { live.push({ m, y: m.position.y, dy, speed, phase }); return m; };
    const stool = () => box(set, 0x9a6a40, 0.9, 0.3, 0.5, 0, 0.15, -0.05);
    const A = (a, b) => (u) => { u.arms[0].rotation.x = a; u.arms[1].rotation.x = b === undefined ? a : b; };
    const sit = u => { u.legs.forEach(l => { l.rotation.x = -1.45; }); u.body.position.y = -0.3; };
    const step = u => { u.legs[0].rotation.x = 0.45; u.legs[1].rotation.x = -0.45; };
    let pose = () => {};
    const G = {
      fish() { stick(hand, wood, 2.2, 0.25, 1.55, 1.2, 1.15); stick(hand, 0xffffff, 1.5, 0.25, 1.3, 2.22, 0, 0, 0.008); cyl(set, 0x3f8fb0, 1.1, 1.1, 0.05, 0, 0.03, 2.2); bob(ball(set, 0xd8412f, 0.08, 0.25, 0.1, 2.22), 0.05, 3); cyl(set, 0x9a6a40, 0.3, 0.25, 0.35, 0.9, 0.18, 0.2);
        pose = (u, t) => { const k = Math.sin(t * 1.3) * 0.06; A(-1 + k)(u); hand.rotation.x = k; }; },
      sweep() { stick(hand, wood, 1.7, 0.1, 0.85, 0.55, 0.65); cone(hand, 0xd9b450, 0.28, 0.4, 0.1, 0.2, 1.05, 0.65);
        for (let i = 0; i < 6; i++) ball(set, [0xe08a2c, 0xb83a28, 0xd9b450][i % 3], 0.07, 0.4 + i * 0.12, 0.06, 1.2 + (i % 3) * 0.15);
        pose = (u, t) => { const k = Math.sin(t * 4); A(-0.8 + k * 0.2, -0.9 + k * 0.2)(u); u.body.rotation.x = 0.12; u.body.rotation.y = hand.rotation.y = k * 0.3; }; },
      water() { cyl(hand, 0x5a86b8, 0.17, 0.2, 0.28, 0.4, 1.05, 0.65); stick(hand, 0x5a86b8, 0.4, 0.4, 1.05, 0.95, 1.2, 0, 0.03);
        for (let i = 0; i < 5; i++) bob(ball(hand, 0x8fd0f0, 0.035, 0.4, 0.9 - i * 0.13, 1.18 + i * 0.03), 0.06, 9, i);
        for (let i = 0; i < 5; i++) { const x = -0.4 + i * 0.25, z = 1.2 + (i % 2) * 0.25; stick(set, 0x5fae4a, 0.35, x, 0.18, z, 0, 0, 0.02); ball(set, [0xf25f7a, 0xfff2a8, 0xf48fb1][i % 3], 0.1, x, 0.4, z); }
        pose = (u, t) => { A(0, -1.2)(u); u.body.rotation.y = hand.rotation.y = Math.sin(t * 1.1) * 0.25; }; },
      chop() { stick(hand, wood, 1.1, 0, 2.35, 0.55, -0.35, 0, 0.05); box(hand, iron, 0.1, 0.3, 0.42, 0, 2.95, 0.55); cyl(set, 0x9a6a40, 0.3, 0.34, 0.5, 0, 0.25, 1.1); for (const x of [-0.8, 0.8]) cyl(set, 0xb5854f, 0.16, 0.16, 0.6, x, 0.16, 0.8, 0, 1.57);
        pose = (u, t) => { const p = (t % 1.8) / 1.8, k = p < 0.7 ? 0 : Math.sin((p - 0.7) / 0.3 * Math.PI); A(-2.3 + k * 1.4)(u); hand.rotation.x = k * 1.4; u.body.rotation.x = k * 0.15; }; },
      basket() { cyl(hand, 0xb5854f, 0.42, 0.3, 0.36, 0, 1.15, 0.66); for (let i = 0; i < 6; i++) ball(hand, [0xf08a30, 0xd8412f, 0xf2c14e][i % 3], 0.12, Math.cos(i) * 0.22, 1.38, 0.66 + Math.sin(i) * 0.18);
        pose = (u, t) => { A(-1.25)(u); step(u); u.body.position.y = Math.abs(Math.sin(t * 2)) * 0.04; }; },
      tea() { cyl(hand, 0xf4f0e4, 0.1, 0.08, 0.14, 0.4, 1.5, 0.72); box(set, wood, 0.9, 0.1, 0.7, 0.9, 0.45, 0.6); for (const x of [0.55, 1.25]) box(set, 0x6b4a2a, 0.08, 0.4, 0.08, x, 0.2, 0.6); cyl(set, 0x4a7590, 0.16, 0.2, 0.25, 0.9, 0.63, 0.6); stool();
        pose = (u, t) => { sit(u); const k = Math.max(0, Math.sin(t * 1.2)) * 0.35; A(0, -1.6 - k)(u); hand.rotation.x = -k * 0.4; }; },
      flute() { stick(hand, pale, 0.9, 0, 1.66, 0.45, 0, 1.57, 0.045); cyl(set, 0x8a8378, 0.45, 0.55, 0.35, 0, 0.17, -0.05);
        for (const [x, y] of [[0.8, 2.1], [1.05, 2.45]]) { bob(ball(set, 0x2f5f9a, 0.09, x, y, 0.2), 0.15, 2, x * 3); bob(stick(set, 0x2f5f9a, 0.35, x + 0.08, y + 0.17, 0.2, 0, 0, 0.018), 0.15, 2, x * 3); }
        pose = (u, t) => { sit(u); A(-1.9)(u); u.arms[0].rotation.z = 0.5; u.arms[1].rotation.z = -0.5; u.body.rotation.z = hand.rotation.z = Math.sin(t * 1.6) * 0.06; }; },
      dance() { for (let i = 0; i < 8; i++) bob(ball(set, [0xf25f7a, 0xf2c14e, 0x5a86b8][i % 3], 0.05, Math.cos(i) * 1.1, 1 + ((i * 7) % 5) * 0.3, Math.sin(i) * 0.5), 0.2, 2.5, i);
        pose = (u, t) => { const k = Math.sin(t * 5); u.arms[0].rotation.z = -2.3 + k * 0.35; u.arms[1].rotation.z = 2.3 + k * 0.35; u.legs[k > 0 ? 0 : 1].rotation.x = -0.6; u.body.rotation.z = k * 0.14; u.body.position.y = Math.abs(k) * 0.18; }; },
      pot() { stick(hand, wood, 0.9, 0.35, 0.85, 0.85, 0.45); cyl(set, 0x333338, 0.42, 0.3, 0.45, 0.35, 0.5, 1.05); cyl(set, 0xe0a060, 0.38, 0.38, 0.04, 0.35, 0.73, 1.05);
        for (let i = 0; i < 3; i++) cone(set, 0xf08a30, 0.12, 0.35, 0.15 + i * 0.2, 0.17, 1.05); for (let i = 0; i < 3; i++) bob(ball(set, 0xeeeeee, 0.08 + i * 0.02, 0.35 + i * 0.08, 1 + i * 0.22, 1.05), 0.14, 2, i);
        pose = (u, t) => { A(0, -1.1 + Math.sin(t * 3) * 0.12)(u); hand.rotation.y = Math.sin(t * 3 + 1.6) * 0.12; }; },
      read() { box(hand, 0x8a4a5a, 0.62, 0.42, 0.06, 0, 1.3, 0.68, -0.5); box(hand, cloth, 0.54, 0.36, 0.04, 0, 1.32, 0.64, -0.5); stool();
        pose = (u, t) => { sit(u); A(-1.15)(u); u.body.rotation.x = Math.sin(t * 0.8) * 0.03; }; },
      stars() { stick(hand, 0x444450, 0.9, 0.1, 1.75, 0.75, 1.15, 0, 0.08); stick(hand, 0xd9a02e, 0.12, 0.1, 1.93, 1.16, 1.15, 0, 0.11); for (let i = 0; i < 6; i++) bob(ball(set, 0xf2c14e, 0.06, -1 + i * 0.4, 2.6 + (i % 3) * 0.25, -0.3), 0.04, 3, i * 2);
        pose = (u, t) => { A(-1.5)(u); u.body.rotation.y = hand.rotation.y = Math.sin(t * 0.5) * 0.3; }; },
      paint() { stick(hand, wood, 0.45, 0.4, 1.35, 0.75, 1.2, 0, 0.025); for (const x of [-0.25, 0.75]) stick(set, wood, 1.6, x, 0.75, 1.15, 0, 0, 0.04); box(set, cloth, 1, 0.75, 0.06, 0.25, 1.15, 1.2);
        ball(set, 0x6fb6e8, 0.18, 0.1, 1.3, 1.16); ball(set, 0x5fae4a, 0.2, 0.4, 1.05, 1.16); ball(set, 0xf2c14e, 0.09, 0.55, 1.38, 1.16);
        pose = (u, t) => { const k = Math.sin(t * 3) * 0.14; A(0, -1.4 + k)(u); hand.rotation.x = k; }; },
      kite() { stick(hand, cloth, 1.7, 0, 2.55, 1.05, 0.75, 0, 0.01); bob(box(set, 0xd8412f, 0.6, 0.6, 0.04, 0, 3.05, 1.6, 0, 0.78), 0.14, 2); bob(box(set, 0xf2c14e, 0.3, 0.3, 0.05, 0, 3.05, 1.6, 0, 0.78), 0.14, 2);
        for (let i = 1; i < 4; i++) bob(ball(set, 0x5a86b8, 0.07, i * 0.12, 2.75 - i * 0.22, 1.6), 0.14, 2, i * 0.6);
        pose = (u, t) => { A(-2.1 + Math.sin(t * 2) * 0.08)(u); }; },
      laundry() { for (const x of [-1.3, 1.3]) stick(set, wood, 2.2, x, 1.1, 0.9, 0, 0, 0.05); stick(set, 0xffffff, 2.6, 0, 2.1, 0.9, 0, 1.57, 0.012);
        for (const [x, c] of [[-0.8, cloth], [0, 0x5a86b8], [0.8, 0xf29bb2]]) box(set, c, 0.5, 0.55, 0.04, x, 1.8, 0.9);
        pose = (u, t) => { const k = Math.sin(t * 2); A(-2 + k * 0.2)(u); u.body.position.y = Math.max(0, k) * 0.07; }; },
      well() { put(set, new T.CylinderGeometry(0.55, 0.6, 0.6, 10, 1, true), 0x8a8378, 0, 0.3, 1.25).material = dry(0x8a8378); cyl(set, 0x3f8fb0, 0.5, 0.5, 0.04, 0, 0.5, 1.25); stick(hand, pale, 0.6, 0, 1.0, 0.8, 0, 0, 0.012); cyl(hand, wood, 0.2, 0.16, 0.24, 0, 0.75, 0.85);
        pose = (u, t) => { const k = Math.sin(t * 2.2); A(-1.3 - k * 0.25)(u); hand.position.y = 1.48 + k * 0.14; u.body.rotation.x = 0.18; }; },
      farm() { stick(hand, wood, 1.6, 0, 0.9, 0.7, 0.8, 0, 0.045); box(hand, iron, 0.4, 0.09, 0.2, 0, 0.3, 1.3);
        for (let i = 0; i < 3; i++) { box(set, wood, 1.5, 0.08, 0.2, 0, 0.05, 1 + i * 0.35); for (let j = 0; j < 4; j++) cone(set, 0x5fae4a, 0.07, 0.2, -0.55 + j * 0.37, 0.18, 1 + i * 0.35); }
        pose = (u, t) => { const k = Math.max(0, Math.sin(t * 3)); A(-1.2 - k * 0.5)(u); hand.rotation.x = -k * 0.5; u.body.rotation.x = 0.22 - k * 0.1; }; },
      grill() { stick(hand, pale, 0.9, 0.4, 1.15, 1.0, 1.5, 0, 0.02); const fish = ball(hand, 0x9fb8c8, 0.13, 0.4, 1.18, 1.45); fish.scale.set(1, 0.6, 1.8);
        for (let i = 0; i < 4; i++) bob(cone(set, i % 2 ? 0xf08a30 : 0xd8412f, 0.14, 0.42, 0.2 + i * 0.13, 0.2, 1.45), 0.05, 9, i * 2); for (let i = 0; i < 5; i++) ball(set, 0x8a8378, 0.12, 0.4 + Math.cos(i * 1.26) * 0.45, 0.08, 1.45 + Math.sin(i * 1.26) * 0.35); stool();
        pose = (u, t) => { sit(u); const k = Math.sin(t * 1.5) * 0.08; A(0, -1.25 + k)(u); hand.rotation.x = k; }; },
      gym() { pose = (u, t) => { const k = (Math.sin(t * 2.4) + 1) / 2; u.arms[0].rotation.z = -0.3 - k * 2.3; u.arms[1].rotation.z = 0.3 + k * 2.3; u.legs[0].rotation.z = -0.28 * k; u.legs[1].rotation.z = 0.28 * k; }; },
      snowman() { ball(set, 0xffffff, 0.45, 0, 0.45, 1.3); ball(set, 0xffffff, 0.3, 0, 1.05, 1.3); for (const x of [-0.1, 0.1]) ball(set, 0x222222, 0.04, x, 1.12, 1.02); cone(set, 0xf08a30, 0.06, 0.25, 0, 1.02, 0.95, -1.57); ball(set, 0xffffff, 0.2, 0.85, 0.2, 0.7);
        pose = (u, t) => { const k = Math.sin(t * 3) * 0.2; A(-1.4 + k, -1.4 - k)(u); u.body.rotation.x = 0.15; }; },
      drum() { stick(hand, wood, 0.5, -0.45, 1.45, 0.82, 1.0, 0, 0.03); stick(hand, wood, 0.5, 0.45, 1.0, 0.75, 1.7, 0, 0.03); cyl(set, 0xb83a28, 0.45, 0.45, 0.7, 0, 0.6, 1.05); cyl(set, 0xf4efe0, 0.46, 0.46, 0.06, 0, 0.97, 1.05); for (const x of [-0.3, 0.3]) stick(set, 0x6b4a2a, 0.35, x, 0.14, 1.05, 0, 0, 0.04);
        pose = (u, t) => { const k = Math.sin(t * 8) * 0.3; A(-1.2 + k, -1.2 - k)(u); u.body.position.y = Math.abs(k) * 0.1; }; },
      sand() { cyl(set, 0xe6d8b4, 1.3, 1.35, 0.06, 0, 0.02, 0.8); cyl(set, sand, 0.3, 0.35, 0.4, 0, 0.25, 1.35); for (const x of [-0.4, 0.4]) { cyl(set, sand, 0.15, 0.18, 0.5, x, 0.3, 1.35); cone(set, 0xe8cf90, 0.2, 0.25, x, 0.68, 1.35); } stick(set, wood, 0.45, 0, 0.65, 1.35, 0, 0, 0.015); box(set, 0xd8412f, 0.22, 0.13, 0.02, 0.12, 0.8, 1.35);
        pose = (u, t) => { sit(u); const k = Math.sin(t * 3) * 0.3; A(-0.9 + k, -0.9 - k)(u); u.body.rotation.x = 0.2; }; },
      hammer() { stick(hand, wood, 0.6, 0.45, 1.95, 0.75, 0.3); box(hand, iron, 0.18, 0.18, 0.36, 0.45, 2.25, 0.85); box(set, 0xb5854f, 1.2, 0.5, 0.6, 0, 0.45, 1.1); for (const x of [-0.45, 0.45]) box(set, wood, 0.1, 0.3, 0.5, x, 0.12, 1.1); box(set, 0x9a6a40, 0.9, 0.12, 0.4, 0.05, 0.77, 1.1);
        pose = (u, t) => { const k = Math.abs(Math.sin(t * 3.5)); A(-1, -1.9 + k * 0.9)(u); hand.rotation.x = k * 0.9; }; },
      net() { stick(hand, wood, 1.1, 0.4, 2.2, 0.95, 0.75, 0, 0.025); put(hand, new T.TorusGeometry(0.28, 0.025, 6, 14), 0xf4f0e4, 0.4, 2.65, 1.4);
        for (const [x, y, c] of [[-0.7, 2.3, 0xf2c14e], [-0.3, 2.95, 0xf48fb1]]) for (const [dx, cc, r, z] of [[-0.11, c, 0.13, 1.2], [0.11, c, 0.13, 1.2], [0, 0x333333, 0.04, 1.3]]) bob(ball(set, cc, r, x + dx, y, z), 0.25, 3, x * 5);
        pose = (u, t) => { const k = Math.sin(t * 2.5) * 0.5; A(0, -2.2 + k)(u); hand.rotation.x = k; step(u); }; },
      feed() { cyl(hand, 0xb5854f, 0.18, 0.13, 0.18, -0.45, 0.95, 0.4); for (let i = 0; i < 8; i++) ball(set, 0xf2c14e, 0.035, 0.3 + Math.cos(i * 2) * 0.3, 0.05 + (i < 3 ? 0.5 - i * 0.15 : 0), 1.05 + Math.sin(i * 3) * 0.2);
        for (const [x, z] of [[0.1, 1.4], [0.75, 1.15], [-0.4, 1.25]]) { bob(ball(set, 0xf4f4f4, 0.17, x, 0.22, z), 0.05, 6, x * 4); bob(ball(set, 0xf4f4f4, 0.11, x, 0.42, z - 0.1), 0.09, 6, x * 4); bob(cone(set, 0xf08a30, 0.04, 0.12, x, 0.41, z - 0.23, -1.57), 0.09, 6, x * 4); }
        pose = (u, t) => { A(0, -1 - Math.max(0, Math.sin(t * 2.5)) * 0.6)(u); }; },
      hammock() { for (const x of [-1.55, 1.55]) stick(set, wood, 1.9, x, 0.95, 0.5, 0, 0, 0.08); const bed = box(set, 0xd9c08a, 2.3, 0.08, 0.75, 0, 0.72, 0.5); for (const k of [-1, 1]) stick(set, 0xffffff, 0.85, k * 1.35, 1.05, 0.5, 0, k * 0.75, 0.015);
        pose = (u, t) => { const k = Math.sin(t * 1.4) * 0.14; u.body.rotation.z = 1.45; u.body.position.set(1.05 + k, 1.05, 0.5); bed.position.x = k; }; },
      nap() { box(set, 0xd9b450, 1.2, 0.06, 2.4, 0, 0.03, 0);
        [0, 1, 2].forEach(i => { const x = 0.45 + i * 0.28, y = 1.1 + i * 0.35, w = 0.16 + i * 0.05; for (const m of [box(set, 0x2f5f9a, w, 0.035, 0.03, x, y + w, -0.7), box(set, 0x2f5f9a, w, 0.035, 0.03, x, y, -0.7), stick(set, 0x2f5f9a, w * 1.4, x, y + w / 2, -0.7, 0, -0.8, 0.018)]) bob(m, 0.1, 1.5, -i); });
        pose = (u, t) => { u.body.rotation.x = -1.52; u.body.position.set(0, 0.45 + Math.sin(t * 1.6) * 0.02, 1.1); u.arms[0].rotation.z = -0.3; u.arms[1].rotation.z = 0.3; }; },
      umbrella() { stick(hand, 0x6b4a2a, 1.4, 0.35, 1.95, 0.55, 0, 0, 0.03); cone(hand, 0x5a86b8, 0.95, 0.38, 0.2, 2.75, 0.45); },
      stroll() {},
    };
    G[id]();
    return { hand, set, live, pose };
  };
  // 일하는 자리 둘레에 비어 있어야 하는 곳 (주민이 보는 쪽이 +z)
  const ROOM = [[0, 0], [0, 1.2], [0, 2.2], [1.3, 0.6], [-1.3, 0.6], [0, -1]];
  const make = (o, k = 0) => {
    const [, , top, bot, trim, hat, hc] = o, T = THREE, { add } = World, g = new T.Group();
    const L = c => { if (!mats.has(c)) mats.set(c, World.lambert(c)); return mats.get(c); };
    const body = new T.Group(); g.add(body);
    const skin = 0xf0c49a, hair = [0x2a201c, 0x5a3a22, 0x9a9a9a, 0x3a2a20][k % 4];
    const cyl = (p, c, r0, r1, h, x, y, z, rz = 0, n = 10) => add(p, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => { m.rotation.z = rz; });
    const ball = (p, c, r, x, y, z, sy = 1) => add(p, new T.SphereGeometry(r, 12, 9), L(c), x, y, z, m => { m.scale.y = sy; });
    const joint = (x, y) => { const j = new T.Group(); j.position.set(x, y, 0); body.add(j); return j; };
    const legs = [-1, 1].map(s => { const j = joint(s * 0.18, 0.75); cyl(j, bot, 0.16, 0.16, 0.75, 0, -0.37, 0); return j; });
    const arms = [-1, 1].map(s => { const j = joint(s * 0.34, 1.48); cyl(j, top, 0.11, 0.11, 0.75, s * 0.13, -0.31, 0, s * 0.3); ball(j, skin, 0.11, s * 0.24, -0.68, 0); return j; });
    cyl(body, top, 0.3, 0.45, 0.85, 0, 1.12, 0); cyl(body, trim, 0.39, 0.4, 0.12, 0, 0.93, 0);
    ball(body, skin, 0.3, 0, 1.82, 0); add(body, new T.SphereGeometry(0.33, 12, 8, 0, 6.3, 0, 1.5), L(hair), 0, 1.86, -0.04, m => { m.rotation.x = -0.35; });
    for (const s of [-1, 1]) ball(body, 0x222222, 0.035, s * 0.11, 1.84, 0.28);
    if (hat === 'cap') { cyl(body, hc, 0.3, 0.32, 0.18, 0, 2.12, 0); add(body, new T.BoxGeometry(0.35, 0.05, 0.22), L(hc), 0, 2.05, 0.33); cyl(body, trim, 0.33, 0.33, 0.05, 0, 2.06, 0); }
    else if (hat === 'straw') { cyl(body, hc, 0.55, 0.55, 0.05, 0, 2.06, 0, 0, 14); cyl(body, hc, 0.24, 0.3, 0.24, 0, 2.18, 0); }
    else if (hat === 'band') cyl(body, hc, 0.32, 0.32, 0.09, 0, 1.99, 0);
    else if (hat === 'hood') add(body, new T.SphereGeometry(0.39, 12, 8, 0, 6.3, 0, 1.9), L(hc), 0, 1.88, -0.07, m => { m.rotation.x = -0.5; });
    else if (hat === 'flower') for (let i = 0; i < 7; i++) ball(body, i % 2 ? hc : 0xfff2a8, 0.085, Math.cos(i * 0.9) * 0.27, 2.1, Math.sin(i * 0.9) * 0.27);
    else if (hat === 'sailor') { cyl(body, hc, 0.34, 0.27, 0.14, 0, 2.12, 0); cyl(body, 0x2f5f9a, 0.29, 0.29, 0.05, 0, 2.08, 0); }
    else if (hat === 'fur') { cyl(body, hc, 0.37, 0.37, 0.2, 0, 2.08, 0); cyl(body, top, 0.28, 0.34, 0.2, 0, 2.26, 0); cyl(body, hc, 0.36, 0.4, 0.13, 0, 1.52, 0); }
    else if (hat === 'cone') add(body, new T.ConeGeometry(0.62, 0.36, 12), L(hc), 0, 2.24, 0);
    else if (hat === 'beret') { ball(body, hc, 0.34, 0.06, 2.12, 0, 0.4); ball(body, hc, 0.06, 0.06, 2.28, 0); }
    else if (hat === 'pirate') { ball(body, hc, 0.34, 0, 2.08, 0, 0.55); add(body, new T.BoxGeometry(0.8, 0.07, 0.3), L(hc), 0, 2.05, 0); ball(body, 0xffffff, 0.06, 0, 2.15, 0.3); }
    else if (hat === 'turban') { ball(body, hc, 0.35, 0, 2.08, 0, 0.6); ball(body, trim, 0.08, 0, 2.14, 0.3); add(body, new T.BoxGeometry(0.25, 0.7, 0.06), L(hc), 0, 1.75, -0.33); }
    else if (hat === 'mush') { add(body, new T.SphereGeometry(0.46, 14, 7, 0, 6.3, 0, 1.6), L(hc), 0, 2.02, 0, m => { m.scale.y = 0.75; }); for (let i = 0; i < 5; i++) ball(body, 0xffffff, 0.06, Math.cos(i * 1.26) * 0.28, 2.3, Math.sin(i * 1.26) * 0.28); }
    else if (hat === 'leaf') { ball(body, hc, 0.34, 0, 2.12, 0, 0.28); cyl(body, 0x3a6a2a, 0.02, 0.02, 0.2, 0, 2.26, 0); }
    g.userData = { legs, arms, body };
    return g;
  };

  const create = (scene, camp) => {
    let folk = [], at = null, talk = 0, fresh = false;
    const ground = (x, z) => World.ground(camp.island, x, z);
    const drop = o => { o.removeFromParent(); o.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); };
    // 하던 일을 치우고 선 자세로
    const rest = f => {
      const u = f.g.userData;
      u.body.position.set(0, 0, 0); u.body.rotation.set(0, 0, 0);
      for (const l of [...u.legs, ...u.arms]) l.rotation.set(0, 0, 0);
    };
    const stop = f => {
      if (f.kit) { rest(f); drop(f.kit.hand); drop(f.kit.set); f.kit = null; }
      f.prev = f.plan || f.prev; f.plan = f.act = f.work = null;
    };
    const clear = () => { for (const f of folk) { stop(f); drop(f.g); } folk = []; };
    // 집·지형·다른 주민의 자리와 겹치지 않게, 뱃사공 쪽을 바라보는 일터를 고른다
    const workplace = f => {
      const m = camp.position, others = folk.filter(o => o !== f).map(o => o.work || o.home);
      // 문 앞(0)은 마지막에
      for (const r of [2.5, 4, 5.5, 7, 9, 0]) for (let k = 0; k < (r ? 12 : 1); k++) {
        const a = k * 0.5236 + f.k, x = f.home.x + Math.sin(a) * r, z = f.home.z + Math.cos(a) * r;
        if (Math.hypot(x - m.x, z - m.z) < 3 || others.some(o => Math.hypot(o.x - x, o.z - z) < 3.2)) continue;
        const face = Math.atan2(m.x - x, m.z - z);
        for (const d of [0, 0.8, -0.8, 1.7, -1.7, 3.14]) {
          const h = face + d, c = Math.cos(h), n = Math.sin(h);
          if (ROOM.every(([px, pz]) => camp.canStand(x + px * c + pz * n, z - px * n + pz * c))) return { x, z, h };
        }
      }
      return null;
    };
    // 다음 일을 고른다. 자리가 없으면 거닌다.
    const pick = (f, flags) => {
      const used = folk.filter(o => o !== f).map(o => o.plan), id = choose(at, used, f.prev, flags);
      f.plan = id; f.left = 30 + Math.random() * 30; f.walking = 0;
      f.work = id === 'stroll' || id === 'umbrella' ? null : workplace(f);
      if (!f.work && id !== 'umbrella') f.plan = 'stroll';
    };
    const begin = (f) => {
      const kit = gear(f.plan), p = f.g.position, w = f.work;
      f.act = f.plan; f.kit = kit; f.goal = null;
      if (w) { p.x = w.x; p.z = w.z; p.y = ground(w.x, w.z); f.g.rotation.y = w.h; }
      f.g.userData.body.add(kit.hand);
      // 땅에 놓는 것은 비탈을 따라 높이를 맞춘다
      if (w) {
        const c = Math.cos(w.h), n = Math.sin(w.h);
        for (const o of kit.set.children) o.position.y += ground(w.x + o.position.x * c + o.position.z * n, w.z - o.position.x * n + o.position.z * c) - p.y;
        for (const l of kit.live) l.y = l.m.position.y;
        kit.set.position.copy(p); kit.set.rotation.y = w.h; scene.add(kit.set);
      }
    };
    // 내린 자리에서 섬 안쪽으로, 서로 떨어진 집 앞자리를 고른다
    const homes = n => {
      const m = camp.position, s = camp.island, a = Math.atan2(s.x - m.x, s.z - m.z), out = [];
      for (const r of [9, 12, 7, 15, 5, 18]) for (const d of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.7]) {
        if (out.length === n) return out;
        const x = m.x + Math.sin(a + d) * r, z = m.z + Math.cos(a + d) * r;
        if (camp.canStand(x, z) && out.every(p => Math.hypot(p.x - x, p.z - z) > 3)) out.push({ x, z });
      }
      return out;
    };
    return {
      get list() { return folk; },
      // 말을 건 주민이 할 말
      talk(f) { f.hold = 4; f.goal = null; return line(at, talk++); },
      // greet: 전에 왔던 섬이면 다가와 반긴다
      land(i, greet) {
        clear(); at = i;
        const o = of(i);
        if (!o) return;
        // 집이 있으면 문 앞에서 지낸다. 반길 때 집이 멀면 마중 나온 것처럼 가까이에서 시작한다.
        const near = homes(o[1]), doors = Houses.doors(i), m = camp.position;
        folk = near.map((spot, k) => {
          const door = doors[k], home = door && camp.canStand(door.x, door.z) ? door : spot;
          const from = greet && Math.hypot(home.x - m.x, home.z - m.z) > 14 ? spot : home;
          const g = make(o, k); g.position.set(from.x, ground(from.x, from.z), from.z); g.rotation.y = k * 2.3; scene.add(g);
          return { g, home, k, goal: null, rest: 1 + k, greet: greet ? 14 : 0, spot: null, side: null, wave: 0, phase: 0, stuck: 0, hold: 0, plan: null, prev: null, act: null, kit: null, work: null, left: 0, walking: 0 };
        });
        fresh = !greet;
      },
      leave: clear,
      update(t, dt, flags = {}) {
        const m = camp.position, taken = [];
        // 비가 오기 시작하거나 그치면 하던 일을 바꾼다
        for (const f of folk) if (f.plan && (f.plan === 'umbrella') !== !!flags.rain) { stop(f); f.rest = 0; }
        // 처음 내렸을 때는 이미 일하고 있는 모습으로
        if (fresh) { fresh = false; for (const f of folk) { pick(f, flags); if (f.plan) begin(f); } }
        // 반길 때 설 자리는 서로 겹치지 않게 함께 정한다
        const greeting = folk.filter(f => f.greet > 0);
        for (const f of greeting) {
          if (f.spot && Math.hypot(f.spot.x - m.x, f.spot.z - m.z) < 5 && camp.canStand(f.spot.x, f.spot.z)) { taken.push(f.spot); continue; }
          const first = greeting[0];
          if (first.side === null) first.side = Math.atan2(first.g.position.x - m.x, first.g.position.z - m.z);
          const want = first.side + (f.k - (folk.length - 1) / 2) * 0.75;
          f.spot = null;
          for (const r of [3.2, 4.4, 2.6]) {
            for (const d of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) {
              const q = { x: m.x + Math.sin(want + d) * r, z: m.z + Math.cos(want + d) * r };
              if (camp.canStand(q.x, q.z) && taken.every(p => Math.hypot(p.x - q.x, p.z - q.z) > 2)) { f.spot = q; break; }
            }
            if (f.spot) break;
          }
          if (f.spot) taken.push(f.spot);
        }
        for (const f of folk) {
          const p = f.g.position, { legs, arms } = f.g.userData;
          if (f.kit) {
            // 뱃사공이 바짝 다가오면 일을 접고 비켜선다. 말을 거는 동안은 잠시 멈춘다.
            const w = f.work, near = !!w && (Math.hypot(p.x - m.x, p.z - m.z) < 1.5 || Math.hypot(w.x + Math.sin(w.h) * 1.2 - m.x, w.z + Math.cos(w.h) * 1.2 - m.z) < 1.3); // 우산·거닐기는 그대로
            if (near || f.greet > 0 || (f.act !== 'umbrella' && f.act !== 'stroll' && f.hold <= 0 && (f.left -= dt) <= 0)) { stop(f); f.rest = near ? 3 : 0.5; f.goal = null; }
            else if (w) {
              const busy = f.hold <= 0;
              f.kit.set.visible = f.kit.hand.visible = busy;
              rest(f);
              if (busy) {
                f.kit.pose(f.g.userData, t + f.k * 1.7);
                for (const l of f.kit.live) l.m.position.y = l.y + Math.sin((t + f.k) * l.speed + l.phase) * l.dy;
                p.x = w.x; p.z = w.z; f.g.rotation.y = w.h; p.y = ground(p.x, p.z); f.wave = 0; // 밀려나도 도구 곁에
                continue;
              }
            }
          }
          let to = f.goal, speed = 1.4, waving = false;
          if (f.hold > 0) { f.hold -= dt; if (f.greet > 0) f.greet -= dt; to = null; } // 말하는 동안은 서 있는다
          else if (f.greet > 0) {
            f.greet -= dt;
            to = f.spot; speed = 4;
            if (!to || Math.hypot(to.x - p.x, to.z - p.z) < 0.4 || f.stuck > 1) { to = null; waving = true; }
            if (f.greet <= 0) f.goal = f.home;
          } else if (f.work && !f.act) {
            // 일터로 걸어가서 시작한다
            to = f.goal = f.work; f.walking += dt;
            if (Math.hypot(to.x - p.x, to.z - p.z) < 0.4) { begin(f); continue; }
            if (f.walking > 9 || f.stuck > 1.5) { f.work = null; f.plan = 'stroll'; f.goal = to = null; f.stuck = 0; }
          } else if ((!f.plan || (f.plan === 'stroll' && (f.left -= dt) <= 0)) && (f.rest -= dt) <= 0) {
            stop(f); pick(f, flags); f.goal = to = null; // 거닐 때 들고 있던 것도 내려놓아야 새 일을 시작한다
          } else if (!to) {
            if (f.plan && !f.kit) begin(f); // 거닐거나 우산을 들 때
            f.rest -= dt;
            if (f.rest <= 0) { f.rest = 3 + Math.random() * 5; const a = Math.random() * 6.283, q = { x: f.home.x + Math.sin(a) * 2.5, z: f.home.z + Math.cos(a) * 2.5 }; if (camp.canStand(q.x, q.z)) f.goal = to = q; }
          }
          let moving = false;
          if (to) {
            const n = Rest.walk(p, to, dt, camp.canStand, speed);
            moving = n.moving;
            if (moving) { f.g.rotation.y = Animals.turn(f.g.rotation.y, Math.atan2(n.x - p.x, n.z - p.z), 1 - Math.exp(-dt * 9)); p.x = n.x; p.z = n.z; f.phase += dt * speed * 2.2; f.stuck = 0; }
            else { f.stuck += dt; if (f.greet <= 0) f.goal = null; }
          }
          // 뱃사공과 겹치면 비켜선다
          const gx = p.x - m.x, gz = p.z - m.z, gap = Math.hypot(gx, gz);
          if (gap > 0.01 && gap < 1.3) { const x = m.x + gx / gap * 1.3, z = m.z + gz / gap * 1.3; if (camp.canStand(x, z)) { p.x = x; p.z = z; } }
          if (!moving && (waving || f.hold > 0 || gap < 4)) f.g.rotation.y = Animals.turn(f.g.rotation.y, Math.atan2(m.x - p.x, m.z - p.z), 1 - Math.exp(-dt * 6));
          p.y = ground(p.x, p.z);
          const s = moving ? Math.sin(f.phase) * 0.55 : 0;
          legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s;
          // 손 흔들기
          f.wave += ((waving ? 1 : 0) - f.wave) * (1 - Math.exp(-dt * 8));
          arms[1].rotation.x = s * (1 - f.wave);
          arms[1].rotation.z = f.wave * (2.2 + Math.sin(t * 9 + f.k) * 0.35);
          if (f.act === 'umbrella') { arms[1].rotation.x = -1.5; arms[1].rotation.z = 0; }
        }
      },
    };
  };

  return { OUT, SAY, ACTS, acts, choose, line, of, visited, make, create };
})();
if (typeof module !== 'undefined') module.exports = Villagers;
