// 터치로 하는 일: 지형지물과 비밀 공간의 물건, 누른 곳 고르기, 반짝임, 앉고 눕는 자세
const Interact = (() => {
  const s = (at, say, pose = 'stand', seat = null) => ({ at, say, pose, seat });
  // 지형지물마다 하나. at [dx, 높이, dz], seat [dx, 높이, dz] 는 지형지물의 앞(+z)을 기준으로 한 자리
  const SCENERY = [
    s([-2.6, 3.9, 1.07], '계단 꼭대기에 앉아 파도를 봤어요', 'sit', [-2.59, 3.23, 1.07]),
    s([0, 2.6, 1.2], '그루터기에 걸터앉았어요', 'sit', [0, 2.13, 1.6]),
    s([0.5, 2.6, 1.5], '장독을 여니 된장 냄새가 솔솔 나요'),
    s([0, 4.4, 0], '돌을 하나씩 올려 나만의 돌탑을 쌓아요'),
    s([3.4, 1.3, -1], '연못가에서 꽃향기를 맡았어요', 'sit'),
    s([0.2, 1, 0.3], '후끈후끈, 손을 녹였어요'),
    s([0, 4, 0], '조개를 귀에 대니 파도 소리가 들려요'),
    s([0, 3, 3], '갈매기랑 놀아요'),
    s([0, 3, 1], '얼음 기둥에 얼굴이 비쳐요'),
    s([3.4, 1.9, 6], '석등에 손을 얹으니 따뜻해요'),
    s([4, 1.6, -1], '낙엽 더미 곁에 앉으니 바스락거려요', 'sit'),
    s([0, 2.6, 3], '해골 입 속에서 휘파람 소리가 나요'),
    s([0, 0.8, 3.6], '발이 시원해요', 'sit', [0, 0.15, 3.9]),
    s([0, 0.9, 0], '버섯 고리 한가운데 앉았어요', 'sit', [0, 0.2, 0]),
    s([0, 0.8, 0], '개울물에 손을 담갔어요', 'sit'),
    s([0, 4.2, 1.4], '석상의 먼지를 털어 줬어요'),
    s([0, 1.8, -1.2], '막대사탕이 달콤해요'),
    s([0, 2, -1], '망원경으로 별을 찾았어요'),
    s([0, 2, -1], '뎅, 뎅! 종소리가 퍼져요'),
    s([0, 0.9, -1], '발끝부터 따뜻해져요', 'sit'),
    s([0, 2.6, -1.5], '풍차가 빙글빙글 돌아가요'),
    s([0, 1.6, -1.5], '큰 조개가 스르륵 열려요'),
    s([0, 1.8, -1], '책 더미에 걸터앉았어요', 'sit'),
    s([0, 2.2, -1.5], '정자 그늘에서 쉬었어요', 'sit'),
    // 먼바다 섬
    s([0, 1, 0], '눈밭에 앉아 오로라를 올려다봤어요', 'sit', [0, 0.25, 0]),
    s([0, 1.8, 0], '병에 반딧불을 담았어요'),
    s([0, 2.8, 0], '석등에 불을 켰어요'),
    s([0, 1, 0], '고무래로 소금을 긁었어요'),
    s([0, 2.6, 0], '수정을 두드리니 맑은 소리가 나요'),
    s([0, 1.2, 0], '뿌리 사이에 통발을 놓았어요'),
    s([0, 1.6, 0], '풍등에 소원을 실어 띄웠어요'),
    s([0, 3.2, 0], '거북 머리를 쓰다듬었어요'),
  ];
  // 비밀 공간마다 하나. at [x, y, z], from [x, z] 는 걸어가 서는 곳
  const newland = typeof Newlands !== 'undefined' ? Newlands : require('./newlands.js');
  const newTouch = i => { const t = newland.TOUCH[i], p = newland.track(i)[t.s]; return { at: t.at, from: [p[0], p[2]], say: t.say, pose: 'stand', seat: null, s: t.s }; };
  const o = (at, from, say, pose = 'stand') => ({ at, from, say, pose, seat: null });
  const SECRET = [
    o([0.2, 1.2, -3.6], [0, -2.2], '낡은 해도를 펼쳐 봤어요'),
    o([-2.8, 0.8, 1.8], [-1.8, 1.8], '버섯이 말랑말랑해요'),
    o([-1.6, 1.9, -2.2], [0.2, -1.4], '두레박을 흔드니 물이 찰랑거려요'),
    o([3.4, 1, -1.6], [2, -1], '옛 상자를 똑똑 두드렸어요'),
    o([-2.4, 0.5, -0.6], [-0.3, -0.6], '연꽃을 들여다봤어요'),
    o([-3, 0.5, -1.6], [-0.9, -0.9], '용암이 보글보글 끓어요'),
    o([-1.2, 0.4, 1.4], [-0.2, 1.4], '불가사리가 꼼지락거려요'),
    o([0, 0.9, -2.7], [0.3, 0.1], '알이 따뜻해요'),
    o([-4.2, 1.6, -1], [-3.3, -1.6], '얼음 수정이 땡 하고 울려요'),
    o([-3.4, 1.4, -1.4], [-2.2, -0.8], '석등이 은은하게 빛나요'),
    o([-1.5, 0.3, 0.5], [-1.5, 0.5], '낙엽 위에 앉았어요', 'sit'),
    o([-0.8, 1.2, -3.4], [-0.8, -1.8], '금화가 짤랑짤랑해요'),
    o([2.8, 1.2, 1.6], [1.6, 1.6], '오래된 항아리를 들여다봤어요'),
    o([-4, 2.5, -1.6], [-2.9, -1.2], '버섯을 톡 치니 포자가 반짝여요'),
    o([-3.3, 0.5, 2], [-2.2, 1.8], '물보라가 시원해요'),
    o([-3.6, 2.4, -1.4], [-2.5, -1.2], '기둥의 옛 글자를 읽어 봤어요'),
    // 새 섬: 걷는 길의 s번째 꺾이는 점에서 눌러 본다
    ...[...Array(16).keys()].map(newTouch),
  ];
  // 지형지물의 앞을 기준으로 한 자리를 세상 좌표로
  const local = (at, dx, dz) => ({ x: at.x + dx * Math.cos(at.turn) + dz * Math.sin(at.turn), z: at.z - dx * Math.sin(at.turn) + dz * Math.cos(at.turn) });
  // goal 둘레에서 설 수 있는 가장 가까운 곳. near 쪽부터 본다.
  const approach = (goal, near, canStand, min = 0, max = 9) => {
    const first = Math.atan2(near.x - goal.x, near.z - goal.z);
    for (let r = min; r <= max; r += 0.4) for (let k = 0; k < 24; k++) {
      const a = first + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.262, p = { x: goal.x + Math.sin(a) * r, z: goal.z + Math.cos(a) * r };
      if (canStand(p.x, p.z)) return p;
      if (!r) break;
    }
    return null;
  };
  // 누른 곳에서 가장 가까운 것. list 는 {x, y, reach, ...} 의 화면 좌표
  const pick = (list, x, y) => {
    let best = null, near = 1;
    for (const c of list) { const d = Math.hypot(c.x - x, c.y - y) / c.reach; if (d <= near) { near = d; best = c; } }
    return best;
  };
  // 뱃사공(또는 그 복사본)의 자세: sit, lie, stand
  const SIT = -0.22; // 앉으면 몸과 다리를 이만큼 내려 바닥에 닿게 한다
  const pose = (man, name) => {
    const [upright, lie] = man.children, [torso, sitLegs, ...legs] = upright.children;
    lie.visible = name === 'lie'; upright.visible = name !== 'lie'; lie.children[0].visible = false;
    torso.position.y = name === 'sit' ? SIT : 0.75; sitLegs.position.y = SIT; sitLegs.visible = name === 'sit'; legs.forEach(l => { l.visible = name !== 'sit'; l.rotation.x = 0; });
  };
  // 누를 수 있는 곳에 뜨는 반짝임
  const sparkles = parent => {
    const T = THREE, geo = new T.OctahedronGeometry(0.17), mat = new T.MeshBasicMaterial({ color: 0xfff6b0 }), pool = [];
    let used = 0;
    return {
      begin() { used = 0; },
      at(x, y, z, t, size = 1) {
        const m = pool[used] || (pool[used] = parent.add(new T.Mesh(geo, mat)) && parent.children[parent.children.length - 1]);
        used++; m.visible = true; m.position.set(x, y + Math.sin(t * 3 + x) * 0.08, z); m.rotation.y = t * 2;
        const k = size * (0.85 + Math.sin(t * 5 + z) * 0.25); m.scale.set(k, k * 1.6, k);
      },
      end() { for (let i = used; i < pool.length; i++) pool[i].visible = false; },
    };
  };
  return { SIT, SCENERY, SECRET, local, approach, pick, pose, sparkles };
})();
if (typeof module !== 'undefined') module.exports = Interact;
