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

  const mats = new Map();
  const make = (o, k = 0) => {
    const [, , top, bot, trim, hat, hc] = o, T = THREE, { add } = World, g = new T.Group();
    const L = c => { if (!mats.has(c)) mats.set(c, World.lambert(c)); return mats.get(c); };
    const skin = 0xf0c49a, hair = [0x2a201c, 0x5a3a22, 0x9a9a9a, 0x3a2a20][k % 4];
    const cyl = (p, c, r0, r1, h, x, y, z, rz = 0, n = 10) => add(p, new T.CylinderGeometry(r0, r1, h, n), L(c), x, y, z, m => { m.rotation.z = rz; });
    const ball = (p, c, r, x, y, z, sy = 1) => add(p, new T.SphereGeometry(r, 12, 9), L(c), x, y, z, m => { m.scale.y = sy; });
    const joint = (x, y) => { const j = new T.Group(); j.position.set(x, y, 0); g.add(j); return j; };
    const legs = [-1, 1].map(s => { const j = joint(s * 0.18, 0.75); cyl(j, bot, 0.16, 0.16, 0.75, 0, -0.37, 0); return j; });
    const arms = [-1, 1].map(s => { const j = joint(s * 0.34, 1.48); cyl(j, top, 0.11, 0.11, 0.75, s * 0.13, -0.31, 0, s * 0.3); ball(j, skin, 0.11, s * 0.24, -0.68, 0); return j; });
    cyl(g, top, 0.3, 0.45, 0.85, 0, 1.12, 0); cyl(g, trim, 0.39, 0.4, 0.12, 0, 0.93, 0);
    ball(g, skin, 0.3, 0, 1.82, 0); add(g, new T.SphereGeometry(0.33, 12, 8, 0, 6.3, 0, 1.5), L(hair), 0, 1.86, -0.04, m => { m.rotation.x = -0.35; });
    for (const s of [-1, 1]) ball(g, 0x222222, 0.035, s * 0.11, 1.84, 0.28);
    if (hat === 'cap') { cyl(g, hc, 0.3, 0.32, 0.18, 0, 2.12, 0); add(g, new T.BoxGeometry(0.35, 0.05, 0.22), L(hc), 0, 2.05, 0.33); cyl(g, trim, 0.33, 0.33, 0.05, 0, 2.06, 0); }
    else if (hat === 'straw') { cyl(g, hc, 0.55, 0.55, 0.05, 0, 2.06, 0, 0, 14); cyl(g, hc, 0.24, 0.3, 0.24, 0, 2.18, 0); }
    else if (hat === 'band') cyl(g, hc, 0.32, 0.32, 0.09, 0, 1.99, 0);
    else if (hat === 'hood') add(g, new T.SphereGeometry(0.39, 12, 8, 0, 6.3, 0, 1.9), L(hc), 0, 1.88, -0.07, m => { m.rotation.x = -0.5; });
    else if (hat === 'flower') for (let i = 0; i < 7; i++) ball(g, i % 2 ? hc : 0xfff2a8, 0.085, Math.cos(i * 0.9) * 0.27, 2.1, Math.sin(i * 0.9) * 0.27);
    else if (hat === 'sailor') { cyl(g, hc, 0.34, 0.27, 0.14, 0, 2.12, 0); cyl(g, 0x2f5f9a, 0.29, 0.29, 0.05, 0, 2.08, 0); }
    else if (hat === 'fur') { cyl(g, hc, 0.37, 0.37, 0.2, 0, 2.08, 0); cyl(g, top, 0.28, 0.34, 0.2, 0, 2.26, 0); cyl(g, hc, 0.36, 0.4, 0.13, 0, 1.52, 0); }
    else if (hat === 'cone') add(g, new T.ConeGeometry(0.62, 0.36, 12), L(hc), 0, 2.24, 0);
    else if (hat === 'beret') { ball(g, hc, 0.34, 0.06, 2.12, 0, 0.4); ball(g, hc, 0.06, 0.06, 2.28, 0); }
    else if (hat === 'pirate') { ball(g, hc, 0.34, 0, 2.08, 0, 0.55); add(g, new T.BoxGeometry(0.8, 0.07, 0.3), L(hc), 0, 2.05, 0); ball(g, 0xffffff, 0.06, 0, 2.15, 0.3); }
    else if (hat === 'turban') { ball(g, hc, 0.35, 0, 2.08, 0, 0.6); ball(g, trim, 0.08, 0, 2.14, 0.3); add(g, new T.BoxGeometry(0.25, 0.7, 0.06), L(hc), 0, 1.75, -0.33); }
    else if (hat === 'mush') { add(g, new T.SphereGeometry(0.46, 14, 7, 0, 6.3, 0, 1.6), L(hc), 0, 2.02, 0, m => { m.scale.y = 0.75; }); for (let i = 0; i < 5; i++) ball(g, 0xffffff, 0.06, Math.cos(i * 1.26) * 0.28, 2.3, Math.sin(i * 1.26) * 0.28); }
    else if (hat === 'leaf') { ball(g, hc, 0.34, 0, 2.12, 0, 0.28); cyl(g, 0x3a6a2a, 0.02, 0.02, 0.2, 0, 2.26, 0); }
    g.userData = { legs, arms };
    return g;
  };

  const create = (scene, camp) => {
    let folk = [], at = null, talk = 0;
    const ground = (x, z) => World.ground(camp.island, x, z);
    const clear = () => { for (const f of folk) { f.g.removeFromParent(); f.g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); } folk = []; };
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
          return { g, home, k, goal: null, rest: 1 + k, greet: greet ? 14 : 0, spot: null, side: null, wave: 0, phase: 0, stuck: 0, hold: 0 };
        });
      },
      leave: clear,
      update(t, dt) {
        const m = camp.position, taken = [];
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
          let to = f.goal, speed = 1.4, waving = false;
          if (f.hold > 0) { f.hold -= dt; if (f.greet > 0) f.greet -= dt; to = null; } // 말하는 동안은 서 있는다
          else if (f.greet > 0) {
            f.greet -= dt;
            to = f.spot; speed = 4;
            if (!to || Math.hypot(to.x - p.x, to.z - p.z) < 0.4 || f.stuck > 1) { to = null; waving = true; }
            if (f.greet <= 0) f.goal = f.home;
          } else if (!to) {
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
        }
      },
    };
  };

  return { OUT, SAY, line, of, visited, make, create };
})();
if (typeof module !== 'undefined') module.exports = Villagers;
