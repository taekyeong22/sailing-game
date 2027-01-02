// 바다, 하늘, 섬, 유리병, 생물
const World = (() => {
  const T = THREE, { clamp, lerp, smooth } = Sim;
  const C = h => new T.Color(h);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const lambert = (color, o = {}) => new T.MeshLambertMaterial({ color, flatShading: true, ...o });

  const ISLANDS = [
    { name: '등대섬', x: 70, z: 215, r: 40, h: 12, kind: 'light', text: '늘 같은 자리에서, 늘 같은 빛으로.' },
    { name: '솔섬', x: -210, z: 130, r: 52, h: 26, kind: 'pine', text: '솔바람 소리가 파도보다 먼저 닿는다.' },
    { name: '초가섬', x: 290, z: 40, r: 56, h: 13, kind: 'village', text: '굴뚝 연기 사이로 밥 짓는 냄새.' },
    { name: '문바위섬', x: -130, z: -200, r: 38, h: 9, kind: 'arch', text: '바위 문 너머로 해가 진다.' },
    { name: '꽃섬', x: 190, z: -250, r: 50, h: 19, kind: 'flower', text: '꽃잎이 바다까지 마중을 나왔다.' },
    { name: '불뫼섬', x: -430, z: -70, r: 74, h: 58, kind: 'volcano', text: '산은 아직 낮은 숨을 쉰다.' },
    { name: '모래톱섬', x: 400, z: 310, r: 46, h: 2, kind: 'sand', text: '밀물이 들면 사라질지도 모르는 섬.' },
    { name: '갈매기섬', x: -170, z: 440, r: 42, h: 22, kind: 'gull', text: '섬의 주인은 깃털이 하얗다.' },
    { name: '눈꽃섬', x: 20, z: 860, r: 58, h: 30, kind: 'snow', text: '여름에도 입김이 하얗게 피어난다.' },
    { name: '대나무섬', x: -620, z: 470, r: 50, h: 14, kind: 'bamboo', text: '댓잎이 비 오는 소리를 흉내 낸다.' },
    { name: '단풍섬', x: -800, z: -330, r: 56, h: 24, kind: 'maple', text: '바다가 붉은 잎을 하나씩 받아 간다.' },
    { name: '야자섬', x: -250, z: -720, r: 54, h: 10, kind: 'pirate', text: '누가 묻었는지, 아직 아무도 모른다.' },
    { name: '사막섬', x: 500, z: -670, r: 62, h: 9, kind: 'desert', text: '물 한가운데서 물을 그리워한다.' },
    { name: '버섯섬', x: 840, z: -130, r: 48, h: 15, kind: 'mushroom', text: '해가 지면 발밑이 별밭이 된다.' },
    { name: '폭포섬', x: 730, z: 530, r: 60, h: 46, kind: 'falls', text: '무지개가 하루에 두 번 걸린다.' },
    { name: '옛터섬', x: 370, z: 800, r: 52, h: 11, kind: 'ruins', text: '돌들은 오래된 이름을 기억한다.' },
  ];
  // 넓은 바다의 새 섬: 둥글지 않은 저마다의 윤곽(shape)이 있다
  ISLANDS.push(...Newlands.LIST);
  ISLANDS.forEach((s, i) => { s.i = i; s.seed = i * 2.3 + 0.7; });

  const BOTTLES = [
    [25, 95, '첫 번째 편지. 어디로 가는지 몰라도 괜찮아요. 바람은 알고 있으니까요.'],
    [-75, 60, '[시] 파도는 왔다가 / 발자국만 데려가고 / 나는 남겨 두었다.'],
    [160, 130, '[수수께끼] 닦을수록 젖는 것은? …답은 수건. 바다에선 잘 안 말라요.'],
    [180, -90, '[항해일지] 47일째. 돛을 조금 내리니 물고기 뛰는 소리가 들렸다. 저녁은 또 고등어.'],
    [-20, -120, '[보물지도] 바위 문이 있는 섬에 가면, 해 지는 쪽을 보고 앉아 보게.'],
    [-300, 20, '고래를 봤다고 했더니 아무도 믿지 않았다. 너는 믿어 줄래?'],
    [40, -330, '[요리법] 모닥불, 소금, 갓 잡은 생선 하나. 그리고 서두르지 않는 마음.'],
    [-300, -240, '[별 안내] 불을 끄고 누우면 별이 세 배로 늘어납니다. 직접 세어 봤어요.'],
    [350, 170, '[속보] 갈매기섬 갈매기, 뱃사공의 주먹밥을 훔치고 시치미.'],
    [-20, 370, '[악보] 솔 미 미, 파 레 레. 기타가 있다면 섬에 앉아 쳐 보세요.'],
    [230, 400, '[할머니의 말] 비 온 뒤 바다는 말이 많고, 달밤의 바다는 말을 아낀단다.'],
    [-370, 260, '여기까지 온 당신은 이미 좋은 뱃사람입니다. 답장 대신 한숨 푹 쉬어요.'],
    [0, 660, '[눈사람의 편지] 봄이 오면 저는 바다가 될 거예요. 그때 배 밑에서 만나요.'],
    [-430, 650, '[수수께끼] 속은 비었는데 곧게 자라고, 바람이 불면 노래하는 것은?'],
    [-690, 90, '[엽서] 단풍 한 장을 넣어 보냅니다. 물에 젖지 않았기를.'],
    [-560, -560, '[선장의 기록] 보물을 찾았다. 그런데 돌아갈 때 더 무거웠던 건 추억이었다.'],
    [120, -900, '[여행자의 쪽지] 사막에서 가장 귀한 것은 함께 걷는 그림자였어요.'],
    [690, -440, '[버섯 도감] 빛나는 버섯은 먹지 말고 바라만 보세요. 아주 오래.'],
    [930, 220, '[약속] 무지개가 두 번 뜨는 날, 폭포 아래에서 소원을 빌기로 해요.'],
    [610, 720, '[옛 비문] 먼바다까지 온 이여, 이름은 남기지 말고 웃음만 두고 가라.'],
    // 이어지는 이야기: [x, z, 글, 이야기 이름, 순서]. 저장한 번호가 바뀌지 않게 뒤에만 덧붙인다.
    [-960, 420, '[등대지기와 별지기 1/5] 건너편 섬의 당신께. 밤마다 등불을 세 번 깜빡일게요. 보이면 두 번만 답해 주세요.', 'light', 1],
    [-840, 130, '[등대지기와 별지기 2/5] 두 번 깜빡이는 빛을 봤어요! 저는 별을 세는 사람이에요. 오늘은 당신 몫까지 셌습니다.', 'light', 2],
    [-460, 480, '[등대지기와 별지기 3/5] 안개가 사흘째예요. 당신 빛이 안 보여도 저는 등불을 끄지 않았어요.', 'light', 3],
    [90, 560, '[등대지기와 별지기 4/5] 배를 고치고 있어요. 노는 서툴지만, 불빛을 따라가면 되겠지요?', 'light', 4],
    [-190, 280, '[등대지기와 별지기 5/5] 보름날 밤, 두 섬 가운데에서 만나요. 저는 따뜻한 차를, 당신은 별 이야기를.', 'light', 5],
    [-440, -460, '[사라진 선장의 보물 1/4] 지도를 남긴다. 첫 표시는 해골이 웃는 바위. 거기서 북쪽을 보아라.', 'cap', 1],
    [20, -580, '[사라진 선장의 보물 2/4] 두 번째 표시는 모래가 노래하는 곳. 혼자 파지 말 것.', 'cap', 2],
    [640, -1010, '[사라진 선장의 보물 3/4] 셋째 밤, 갑판장은 노래를 부르고 요리사는 수프를 태웠다. 다 같이 웃었다.', 'cap', 3],
    [-960, -620, '[사라진 선장의 보물 4/4] 상자는 비어 있다. 보물은 여기까지 함께 온 친구들이었으니까.', 'cap', 4],
    [1010, -230, '[씨앗 한 알 1/4] 할머니가 주신 씨앗을 진흙에 심었다. 아무것도 안 나온다. 심심하다.', 'seed', 1],
    [1010, 560, '[씨앗 한 알 2/4] 둥근 잎이 하나 떴다! 개구리가 먼저 앉아 버렸다.', 'seed', 2],
    [330, 1140, '[씨앗 한 알 3/4] 나는 어른이 되어 배를 탄다. 연못은 섬만큼 넓어졌다고 한다.', 'seed', 3],
    [-430, 1130, '[씨앗 한 알 4/4] 돌아와 보니 꽃이 섬을 덮었다. 사람들은 여기를 연꽃섬이라 부른다.', 'seed', 4],
    [480, -980, '[초대장] 시계탑 종이 열두 번 울리면 빵을 구워 둘게요. 늦어도 괜찮아요.'],
    [1040, -860, '[풍차지기의 쪽지] 바람 없는 날은 풍차도 쉽니다. 당신도 쉬세요.'],
    [-1010, -150, '[별 배달] 이 병을 열면 소원 하나가 도착합니다. 천천히 말해 보세요.'],
    [-190, 1540, '[얼음 쪽지] 하늘이 초록으로 흔들리면 편지를 써요. 당신 하늘은 무슨 색인가요?'],
    [-1180, 990, '[숲의 안부] 병에 담은 불빛은 놓아 주었어요. 그래도 길은 환했어요.'],
    [-1580, 80, '[흐린 글씨] 안개가 걷히면 만나자 했지요. 걷히지 않아도 종을 칠게요.'],
    [-1210, -1020, '[짠 종이] 울고 싶은 날은 소금밭에 와요. 짠 건 여기 다 있으니까.'],
    [-170, -1520, '[악보 조각] 도, 미, 솔. 세 번째 수정을 두드리면 두더지가 화를 냅니다.'],
    [940, -1170, '[꿀 묻은 편지] 나무가 한 뼘 바다로 걸었어요. 저도 한 뼘 용감해졌어요.'],
    [1570, -170, '[소원 쪽지] 이 글을 주운 사람의 소원도 같이 띄워 주세요.'],
    [1140, 1050, '[거북지기의 일기] 섬이 눈을 떴다가 다시 감았다. 좋은 꿈인 모양이다.'],
    // 바깥 섬 둘레에도 안쪽만큼 띄운 병. 저장한 번호가 바뀌지 않게 뒤에만 덧붙인다.
    [-360, -730, '[코코넛 전화] 빈 껍데기 두 개를 실로 이었어요. 한쪽은 당신이 가져가요.'],
    [640, 800, '[대출 카드] 빌려 간 책: "헤엄 못 치는 문어". 반납일: 마음 내킬 때.'],
    [-670, 740, '[비밀 고백] 나는 사실 헤엄을 못 쳐요. 그래도 배는 좋아해요.'],
    [170, 860, '[첫 줄] 글을 쓰려는데 첫 문장만 스무 번 고쳤어요. 이게 스물한 번째예요.'],
    [-760, -510, '[분실물 안내] 왼쪽 장화 한 짝을 찾습니다. 오른쪽은 외로워하고 있어요.'],
    [-120, -970, '[해먹 설명서] 눕기 전에 매듭을 확인하세요. 저는 안 했어요.'],
    [730, -740, '[낙타의 불평] 짐은 내가 지는데 경치 칭찬은 저 사람이 다 받네.'],
    [1080, 10, '[잠수 일지] 작은 소라게가 제 단추를 새집으로 삼으려고 했어요.'],
    [560, 1030, '[도장 수집] 섬마다 돌멩이 하나씩 모았어요. 주머니가 터지기 직전이에요.'],
    [-670, 1010, '[바느질 상자] 돛에 난 구멍을 꿰맸더니 고양이 모양이 됐어요.'],
    [60, 1650, '[길 잃은 우편배달부 1/4] 편지 자루를 메고 먼바다로 나왔어요. 주소가 전부 "저 너머"예요.', 'post', 1],
    [-970, 1120, '[거울 놀이] 물에 비친 내가 먼저 웃었어요. 아마도요.'],
    [-1610, 340, '[빈 편지] 종이에는 아무것도 없고, 귤껍질 냄새만 납니다.'],
    [-1350, -800, '[길 잃은 우편배달부 3/4] 분홍 새에게 길을 물었더니 한 발로 가리키더군요.', 'post', 3],
    [80, -1620, '[감정 결과] 반짝이던 그 돌은 사탕 껍질이었습니다. 그래도 간직할래요.'],
    [1190, -1250, '[벌 조심] 꿀을 퍼 갈 때는 인사부터. 벌들은 예의를 따져요.'],
    [1830, -180, '[길 잃은 우편배달부 2/4] 등불 행렬을 따라갔더니 하늘로 가더군요. 저는 배라서 멈췄어요.', 'post', 2],
    [940, 1170, '[이사 알림] 등딱지 남쪽에서 북쪽으로 집을 옮겼어요. 놀러 올 땐 북쪽으로.'],
    [60, 1110, '[썰매 대여] 하루 빌리는 값은 따뜻한 어묵 한 그릇입니다.'],
    [-870, -50, '[도토리 계산] 다람쥐가 묻은 곳을 잊어서 올해도 나무가 늘었어요.'],
    [-400, -960, '[음식 평] 열대 과일 국수, 별 다섯 개 중 넷. 하나는 젓가락이 부러져서.'],
    [680, -590, '[부채 장인] 가장 시원한 바람은 남이 부쳐 줄 때 나옵니다.'],
    [900, -400, '[연 날리기] 실이 끊어졌어요. 파란 연을 보면 안부 전해 주세요.'],
    [10, -1390, '[딸꾹질 처방] 숨을 참고 열까지. 안 되면 옆 사람에게 놀래 달라고 하세요.'],
    [990, 390, '[조개 우체국] 귀에 대면 들리는 소리는 아직 배달 전인 편지들이래요.'],
    [-110, 1850, '[털장갑 뜨기] 오른손만 두 개 떴어요. 왼손 쓰실 분 구합니다.'],
    [-1120, 800, '[올챙이 소식] 꼬리가 사라졌어요. 섭섭하지만 이제 뛸 수 있어요.'],
    [-1830, 200, '[첫 항해] 겁이 나서 항구를 세 바퀴 돌았어요. 네 바퀴째에 나왔어요.'],
    [-1500, -1020, '[김장하는 날] 배추 백 포기에 손이 모자라요. 지나가다 들러요.'],
    [720, -1320, '[다툰 친구에게] 먼저 삐친 건 나였어. 돌아오면 빙수 살게.'],
    [1770, 80, '[생일 초] 케이크는 없고 초만 있어요. 대신 불어 줄래요?'],
    [970, 990, '[키 재기] 작년 표시보다 두 뼘 자랐어요. 엄마한테 자랑할 거예요.'],
    [-190, 1030, '[사탕 병] 마지막 하나는 아껴 뒀다가 그만 녹아 버렸어요.'],
    [-700, 380, '[죽순 일기] 아침에 모자를 걸어 뒀는데 저녁엔 손이 안 닿아요.'],
    [-660, -270, '[도장 파는 법] 글자는 거꾸로 새길 것. 저는 세 번 틀렸어요.'],
    [-10, -870, '[물 긷기] 두레박에 달이 따라 올라왔다가 도로 내려갔어요.'],
    [430, -400, '[편자 줍기] 말 없는 섬에서 편자를 주웠어요. 누가 타고 온 걸까요?'],
    [950, 60, '[장터 소식] 버섯섬 장날은 비 온 다음 날. 우산을 팔면 잘 팔려요.'],
    [-1140, 220, '[잠 못 드는 밤] 양 대신 배를 세었어요. 서른두 척에서 그만뒀어요. 배가 더 없어서요.'],
    [-370, 1820, '[길 잃은 우편배달부 4/4] 드디어 알았어요. "저 너머"는 이 병을 줍는 당신이었네요.', 'post', 4],
    [-1190, 1270, '[숨바꼭질] 아직도 못 찾았니? 나 슬슬 배고파.'],
    [-1830, -70, '[발명 노트] 자동 노 젓개를 만들었어요. 배가 제자리에서 돌기만 해요.'],
    [-1360, -1250, '[빨래 건조] 햇볕에 말린 이불 냄새를 병에 담으려다 실패했어요.'],
    [-430, -1510, '[틀린 일기예보] 맑다고 했는데 우박이 왔어요. 사과로 이 편지를 보냅니다.'],
    [930, -1490, '[뿌리 타기] 나무다리를 끝까지 건너면 게가 통행료를 받아요.'],
    [1540, -440, '[축제 포스터] 올해 줄다리기는 주민 대 갈매기. 갈매기 쪽이 우세합니다.'],
    [1400, 1130, '[낮잠 대회] 우승 상품은 베개. 참가자 전원이 결승 전에 잠들었어요.'],
    // 보물지도 (treasure.js 의 MAPS 가 병 번호로 묻힌 섬을 안다). 뒤에만 덧붙인다.
    [-600, -260, '[보물지도: 연기] 늘 연기 모자를 쓴 어른의 발치를 파게.'],
    [420, 560, '[보물지도: 종소리] 하루 종일 시간만 외치는 키다리가 지키고 있다네.'],
    [-330, 1330, '[보물지도: 비] 하늘에서 쏟아지는데 그치지 않는 비, 그 소리를 따라가게.'],
    [1330, 760, '[보물지도: 그림자] 뾰족한 돌산 둘이 모래 위에 그림자를 드리우는 곳.'],
    [-1250, -330, '[보물지도: 거인] 팔은 넷인데 한 걸음도 못 걷는 거인의 그늘.'],
    [390, -1180, '[보물지도: 침묵] 만 명의 이야기가 있어도 조용한 집을 찾게.'],
    [-1230, 640, '[보물지도: 노래] 돌 속에서 빛이 자라고, 두드리면 돌이 노래하는 곳.'],
    [1450, -1050, '[보물지도: 숨결] 섬인 줄 알았더니 숨을 쉬더라. 그 등 위를 파게.'],
  ].map(([x, z, text, series = null, part = 0], i) => ({ x, z, text, series, part, i }));

  // 섬 안쪽으로 얼마나 들어왔는지. 0이면 물가, 음수면 바다.
  const inland = (s, x, z) => {
    if (s.shape) return s.shape((x - s.x) / s.r, (z - s.z) / s.r)[0];
    const dx = x - s.x, dz = z - s.z, a = Math.atan2(dz, dx);
    const wob = 1 + 0.14 * Math.sin(a * 3 + s.seed) + 0.08 * Math.sin(a * 5 + s.seed * 2);
    return 1 - Math.hypot(dx, dz) / (s.r * wob);
  };
  const smoothGround = (s, x, z) => {
    if (s.shape) {
      const [e, k] = s.shape((x - s.x) / s.r, (z - s.z) / s.r);
      // 물가는 완만하게 올라간다
      return e < 0 ? Math.max(-9, e * 32) : 1.9 * smooth(0, 0.22, e) + s.h * k * smooth(0, 0.3, e);
    }
    const e = inland(s, x, z);
    if (e < 0) return e * 14;
    const n = Math.sin(x * 0.17 + s.seed) * Math.cos(z * 0.21 - s.seed) * 0.5 + Math.sin(x * 0.41 + z * 0.33) * 0.25;
    let y = 1.9 * smooth(0, 0.22, e) + s.h * smooth(0.12, 1, e) * (0.85 + 0.3 * n);
    if (s.kind === 'volcano') y -= 26 * smooth(0.84, 1, e);
    return y;
  };
  // 화면의 땅은 각진 삼각형이라 매끈한 높이(smoothGround)와 어긋난다. 걷고 놓을 때는 그려진 면의 높이(ground)를 쓴다.
  const grid = s => (s.shape ? [44, 120] : [22, 56]);
  const vertex = (s, i, j) => { const [N, M] = grid(s), r = s.r * 1.45 * i / N, a = (j + (i % 2) * 0.5) / M * Math.PI * 2; return [s.x + Math.cos(a) * r, s.z + Math.sin(a) * r]; };
  const heights = new Map();
  const ground = (s, x, z) => {
    const [N, M] = grid(s), ri = Math.hypot(x - s.x, z - s.z) / (s.r * 1.45 / N);
    if (ri >= N - 1) return smoothGround(s, x, z);
    if (!heights.has(s)) heights.set(s, new Map());
    const map = heights.get(s), turn = (Math.atan2(z - s.z, x - s.x) / (Math.PI * 2) + 1) % 1 * M;
    const at = (i, j) => { j = (j + M) % M; const k = i * M + j; let p = map.get(k); if (!p) { const [px, pz] = vertex(s, i, j); map.set(k, p = [px, smoothGround(s, px, pz), pz]); } return p; };
    const inside = (a, b, c) => {
      const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
      if (Math.abs(d) < 1e-9) return null;
      const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, w = 1 - u - v;
      return u > -1e-6 && v > -1e-6 && w > -1e-6 ? u * a[1] + v * b[1] + w * c[1] : null;
    };
    for (const di of [0, 1, -1]) {
      const i = Math.floor(ri) + di;
      if (i < 0 || i >= N) continue;
      for (const dj of [0, -1, 1]) {
        const j = Math.floor(turn) + dj, a = at(i, j), b = at(i, j + 1), c = at(i + 1, j), d = at(i + 1, j + 1);
        for (const t of i % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]) { const y = inside(...t); if (y !== null) return y; }
      }
    }
    return smoothGround(s, x, z);
  };
  // 화산섬 분화구의 용암: 원판(반지름 13, 바닥에서 5 위)보다 발이 낮으면 빠진 것이다
  const LAVA = { r: 13, up: 5 };
  const lavaAt = (s, x, z) => s.kind === 'volcano' && Math.hypot(x - s.x, z - s.z) < LAVA.r && ground(s, x, z) < ground(s, s.x, s.z) + LAVA.up;
  const groundAt = (x, z) => {
    let y = -20;
    for (const s of ISLANDS) if (Math.hypot(x - s.x, z - s.z) < s.r * (s.shape ? 1.6 : 1.4)) y = Math.max(y, ground(s, x, z));
    return y;
  };

  // ---------- 하늘 ----------
  const skyU = { uCloud: { value: 0 },
    uTop: { value: C(0) }, uHor: { value: C(0) }, uSun: { value: new T.Vector3(0, 1, 0) },
    uSunCol: { value: C(0) }, uNight: { value: 0 }, uT: { value: 0 }, uDrift: { value: 0 },
  };
  const makeSky = () => new T.Mesh(new T.SphereGeometry(1500, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, uniforms: skyU,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=0.; }', // 뒤집은 카메라에서도 잘리지 않게
    fragmentShader: `varying vec3 d; uniform vec3 uTop,uHor,uSun,uSunCol; uniform float uNight,uT,uCloud,uDrift;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      float h2(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x*43.); }
      float n2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 q){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n2(q); q=mat2(1.6,1.2,-1.2,1.6)*q; a*=.5; } return s; }
      // 뭉게구름: 방향을 3차원 무늬에 그대로 대어, 지평선 가까이에서도 둥근 모양이 남게 한다
      float h3(vec3 p){ p=fract(p*.3183+vec3(.1,.2,.3)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float puff(vec3 p,int o){ float s=0.,a=.5; for(int i=0;i<5;i++){ if(i>=o) break; float v=n3(p); s+=a*v; p=p*2.13+vec3(1.7,9.2,3.1); a*=.5; } return s; }
      void main(){ vec3 n=normalize(d); float y=max(n.y,0.);
        vec3 c=mix(uHor,uTop,1.-pow(1.-y,3.2));
        float s=max(dot(n,uSun),0.);
        c+=mix(uSunCol,vec3(.55,.72,1.),smoothstep(.3,.6,uSun.y))*(pow(s,7.)*.14+pow(s,60.)*.25)*(1.-uNight);
        c=mix(c,uSunCol*1.6+.25,smoothstep(.9986,.999,s)*(1.-uNight));
        float m=max(dot(n,normalize(vec3(-uSun.x,abs(uSun.y)*.8+.18,-uSun.z))),0.);
        float disc=smoothstep(.9990,.9993,m);
        c+=uNight*(vec3(.9,.92,.8)*disc+vec3(.25,.33,.5)*pow(m,60.)*.35);
        vec3 g=n*150.; vec3 id=floor(g); vec3 f=fract(g)-.5; float r=h(id);
        float st=step(.988,r)*smoothstep(.32,.0,length(f))*(.6+.4*sin(uT*2.+r*900.));
        c+=st*uNight*smoothstep(.02,.25,n.y)*(1.-disc)*1.5;
        c=mix(c,mix(vec3(.62,.67,.72),vec3(.07,.09,.13),uNight),uCloud*.8);
        if(n.y>0.){
          vec3 p=vec3(n.x,n.y*1.9,n.z)*4.6+vec3(uDrift,0.,uDrift*.35);
          // 지평선 위에는 구름이 떼로 쌓이고, 높은 곳에는 드문드문 뜬다
          float bank=smoothstep(.01,.04,n.y)*(1.-smoothstep(.09,.22,n.y));
          float cover=.58-bank*.07-uCloud*.25;
          float big=n3(p*.55+4.);
          float base=puff(p,4)+.016+(big-.5)*.42;
          float d=smoothstep(cover-.02,cover+.14,base)*smoothstep(.004,.03,n.y);
          if(d>0.){
            // 위쪽과 해 쪽이 비어 있을수록 밝다: 윗면은 희고 밑면은 푸른 잿빛
            float up=puff(p+vec3(uSun.x*.12,.3,uSun.z*.12),3)+(big-.5)*.42;
            float lit=clamp((base-up)*3.+.62,0.,1.);
            vec3 white=mix(uHor,mix(vec3(1.),uSunCol,.35),.82), shade=mix(uHor,uTop,.22);
            vec3 cc=mix(shade,white,lit);
            cc=mix(cc,uHor*.55+uTop*.3,uNight); cc=mix(cc,vec3(.45,.5,.56)*(1.-uNight*.75)*(.75+.4*lit),uCloud*.85);
            c=mix(c,cc,d*.8);
          }
          // 높은 곳의 엷은 새털구름
          vec2 q=n.xz/(n.y+.22)*2.1+vec2(uDrift*.6,0.);
          float ci=0.; if(n.y>.2) ci=smoothstep(.48,.9,fbm(vec2(q.x*.5,q.y*2.6)+7.))*smoothstep(.2,.5,n.y);
          c=mix(c,mix(vec3(1.),uTop*1.6,uNight),ci*.09*(1.-d)); }
        c=mix(c,uHor,min(uCloud*1.5,1.)*(1.-smoothstep(0.,.3,y)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }));

  // ---------- 바다 ----------
  // 둥글지 않은 섬은 해안까지의 거리를 그림 한 장에 담아 파도 거품을 윤곽에 맞춘다.
  // 칸마다 ±SPAN*r 넓이, 값 0..255 는 거리 -48..48 (바다가 +).
  const SPAN = 1.95, CELL = 64;
  const shoreMap = list => {
    const data = new Uint8Array(CELL * list.length * CELL * 4);
    list.forEach((s, k) => {
      const size = s.r * SPAN * 2 / CELL, at = i => (i + 0.5) * size - s.r * SPAN, land = [], edge = [];
      for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) land.push(inland(s, s.x + at(i), s.z + at(j)) > 0);
      for (let j = 1; j < CELL - 1; j++) for (let i = 1; i < CELL - 1; i++) { const n = j * CELL + i; if (land[n] && !(land[n - 1] && land[n + 1] && land[n - CELL] && land[n + CELL])) edge.push([at(i), at(j)]); }
      for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) {
        let d = Infinity;
        for (const [x, z] of edge) d = Math.min(d, (x - at(i)) ** 2 + (z - at(j)) ** 2);
        d = Math.sqrt(d) * (land[j * CELL + i] ? -1 : 1);
        data.fill(Math.round(clamp((d + 48) / 96, 0, 1) * 255), (j * CELL * list.length + k * CELL + i) * 4, (j * CELL * list.length + k * CELL + i) * 4 + 4);
      }
    });
    const map = new T.DataTexture(data, CELL * list.length, CELL);
    map.magFilter = map.minFilter = T.LinearFilter; map.needsUpdate = true;
    return map;
  };
  const shaped = ISLANDS.filter(s => s.shape);
  const seaU = {
    ...skyU, uAmp: { value: 1 }, uDeep: { value: C(0) }, uLit: { value: C(0) }, uFog: { value: new T.Vector2(250, 950) },
    uBoat: { value: new T.Vector4() }, uGlow: { value: 0 }, uRough: { value: 0 },
    uW: { value: Sim.WAVES.map(w => new T.Vector4(w.x * w.k, w.z * w.k, w.amp, w.w)) },
    // 넷째 값이 음수면 윤곽 그림의 몇 번째 칸인지(-1 부터)
    uIsl: { value: ISLANDS.map(s => new T.Vector4(s.x, s.z, s.r, s.shape ? -1 - shaped.indexOf(s) : s.seed)) },
    uShore: { value: shoreMap(shaped) },
  };
  if (typeof FX !== 'undefined') Object.assign(seaU, FX.SEA);
  // 해안 파도의 높이를 화면 밖에서도 잰다 (배를 얹는 데 쓴다). 셰이더의 shoreD, breaker 와 같은 식이다.
  const fr = v => v - Math.floor(v);
  const m289 = v => v - 289 * Math.floor(v / 289 + 0.001);
  const sh2 = (x, y) => { let a = m289(x); const b = m289(y); a = m289((34 * a + 1) * a); a = m289(a + b); return m289((34 * a + 1) * a) / 289; };
  const sn2 = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return lerp(lerp(sh2(i, j), sh2(i + 1, j), a), lerp(sh2(i, j + 1), sh2(i + 1, j + 1), a), b);
  };
  const shoreD = (x, z) => {
    let m = 99;
    for (const s of ISLANDS) {
      const qx = x - s.x, qz = z - s.z, far = s.r * (s.shape ? 1.4 : 1.25) + 46;
      if (qx * qx + qz * qz > far * far) continue;
      let ed;
      if (s.shape) {
        const u = qx / (s.r * SPAN * 2) + 0.5, v = qz / (s.r * SPAN * 2) + 0.5;
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const { data, width, height } = seaU.uShore.value.image, k = shaped.indexOf(s);
        const px = clamp(u, 0.008, 0.992) * CELL - 0.5 + k * CELL, py = clamp(v * height - 0.5, 0, height - 1);
        const i = Math.floor(px), j = Math.floor(py), at = (i, j) => data[(Math.min(j, height - 1) * width + Math.min(i, width - 1)) * 4];
        ed = lerp(lerp(at(i, j), at(i + 1, j), px - i), lerp(at(i, j + 1), at(i + 1, j + 1), px - i), py - j) / 255 * 96 - 48;
      } else {
        const a = Math.atan2(qz, qx);
        ed = (Math.hypot(qx, qz) / (s.r * (1 + 0.14 * Math.sin(a * 3 + s.seed) + 0.08 * Math.sin(a * 5 + s.seed * 2))) - 1) * s.r;
      }
      m = Math.min(m, ed);
    }
    return m;
  };
  const seaHeight = (x, z, t, amp = 1) => {
    let y = Sim.waveHeight(x, z, t, amp);
    const ed = shoreD(x, z);
    if (ed >= 20) return y;
    const c = t / 6.5 + sn2(x * 0.045, z * 0.045) * 0.55, k = fr(c), n = Math.floor(c) % 64;
    const dc = lerp(13, 0.8, k * (0.6 + 0.4 * k)) + (sn2(x * 0.22 + n * 3.1, z * 0.22 + n * 3.1) - 0.5) * 2.2;
    const height = smooth(0, 0.35, k) * (1 - smooth(0.68, 0.97, k)) * (0.55 + 0.75 * sn2(x * 0.09 + n * 7.7, z * 0.09 + n * 7.7));
    const d = ed - dc, face = Math.exp(-d * d / (d > 0 ? 5 : 1.5));
    const near = lerp(0.25, 1, smooth(4, 9, Math.hypot(x - seaU.uBoat.value.x, z - seaU.uBoat.value.y)));
    y *= lerp(0.35, 1, smooth(3, 16, ed));
    y += face * height * near * 1.05 * (1 - 0.55 * smooth(0.62, 0.85, k));
    return y + 0.3 * (1 - smooth(0, 3.5, ed)) * smooth(0.55, 0.8, k) * (1 - smooth(0.85, 1, k));
  };

  const makeSea = () => {
    const R = 170, S = 200, pos = [], idx = [];
    for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) {
      const r = 1450 * (i / R) ** 2.6, a = j / S * Math.PI * 2;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) {
      const a = i * S + j, b = i * S + (j + 1) % S;
      idx.push(a, b, a + S, b, b + S, a + S);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.ShaderMaterial({
      uniforms: seaU,
      vertexShader: `uniform vec4 uW[4]; uniform float uT,uAmp; varying vec3 p;
        uniform sampler2D uShore; uniform vec4 uIsl[${ISLANDS.length}],uBoat;

        float m289(float x){ return x-289.*floor(x/289.+.001); }
        float sh2(vec2 q){ float x=m289(q.x),y=m289(q.y); x=m289((34.*x+1.)*x); x=m289(x+y); return m289((34.*x+1.)*x)/289.; }
        float sn2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
          return mix(mix(sh2(i),sh2(i+vec2(1,0)),f.x),mix(sh2(i+vec2(0,1)),sh2(i+vec2(1,1)),f.x),f.y); }
        // x: 마루에서 바다 쪽 거리, y: 주기, z: 물마루 높이, w: 부서진 정도
        vec4 breaker(vec2 xz, float ed){
          float t=uT/6.5 + sn2(xz*.045)*.55, k=fract(t);
          float dc=mix(13.,.8,k*(.6+.4*k)) + (sn2(xz*.22+mod(floor(t),64.)*3.1)-.5)*2.2;
          float amp=smoothstep(0.,.35,k)*(1.-smoothstep(.68,.97,k))*(.55+.75*sn2(xz*.09+mod(floor(t),64.)*7.7));
          return vec4(ed-dc, k, amp, smoothstep(.3,.52,k)*(1.-smoothstep(.84,1.,k))); }

        float shoreD(vec2 xz){ float m=99.;
          for(int i=0;i<${ISLANDS.length};i++){ vec2 q=xz-uIsl[i].xy; float s=uIsl[i].w, far=uIsl[i].z*(s<0.?1.4:1.25)+46.; if(dot(q,q)>far*far) continue;
            float ed;
            if(s<0.){ vec2 uv=q/(uIsl[i].z*${(SPAN * 2).toFixed(1)})+.5; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) continue;
              ed=texture2D(uShore,vec2((clamp(uv.x,.008,.992)-s-1.)/${shaped.length}.,uv.y)).r*96.-48.; }
            else { float a=atan(q.y,q.x); ed=(length(q)/(uIsl[i].z*(1.+.14*sin(a*3.+s)+.08*sin(a*5.+s*2.)))-1.)*uIsl[i].z; }
            m=min(m,ed); }
          return m; }
        void main(){ vec4 w=modelMatrix*vec4(position,1.); float y=0.;
          for(int i=0;i<4;i++) y+=uW[i].z*sin(dot(w.xz,uW[i].xy)+uT*uW[i].w);
          w.y+=y*uAmp;
          float ed=shoreD(w.xz);
          if(ed<20.){ vec4 b=breaker(w.xz,ed);
            b.z*=mix(.25,1.,smoothstep(4.,9.,distance(w.xz,uBoat.xy)))*(1.-smoothstep(30.,80.,length(position.xz)));
            float face=b.x>0.?exp(-b.x*b.x/5.):exp(-b.x*b.x/1.5);
            w.y*=mix(.35,1.,smoothstep(3.,16.,ed));
            w.y+=face*b.z*1.05*(1.-.55*smoothstep(.62,.85,b.y));
            // 부서진 물이 모래 위로 올라왔다가 빠진다
            w.y+=.3*smoothstep(3.5,0.,ed)*smoothstep(.55,.8,b.y)*(1.-smoothstep(.85,1.,b.y)); }
          p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform sampler2D uRef; uniform mat4 uRefMat; uniform float uRefOn,uCaus; uniform sampler2D uShore; uniform vec4 uW[4],uIsl[${ISLANDS.length}],uBoat; uniform float uT,uAmp,uNight,uGlow;
        uniform vec3 uTop,uHor,uSun,uSunCol,uDeep,uLit; uniform float uRough,uCloud; uniform vec2 uFog; varying vec3 p;

        float m289(float x){ return x-289.*floor(x/289.+.001); }
        float sh2(vec2 q){ float x=m289(q.x),y=m289(q.y); x=m289((34.*x+1.)*x); x=m289(x+y); return m289((34.*x+1.)*x)/289.; }
        float sn2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
          return mix(mix(sh2(i),sh2(i+vec2(1,0)),f.x),mix(sh2(i+vec2(0,1)),sh2(i+vec2(1,1)),f.x),f.y); }
        // x: 마루에서 바다 쪽 거리, y: 주기, z: 물마루 높이, w: 부서진 정도
        vec4 breaker(vec2 xz, float ed){
          float t=uT/6.5 + sn2(xz*.045)*.55, k=fract(t);
          float dc=mix(13.,.8,k*(.6+.4*k)) + (sn2(xz*.22+mod(floor(t),64.)*3.1)-.5)*2.2;
          float amp=smoothstep(0.,.35,k)*(1.-smoothstep(.68,.97,k))*(.55+.75*sn2(xz*.09+mod(floor(t),64.)*7.7));
          return vec4(ed-dc, k, amp, smoothstep(.3,.52,k)*(1.-smoothstep(.84,1.,k))); }
        float h(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x*43.); }
        float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        float fz(vec2 q){ return n(q)*.55+n(q*2.3+4.1)*.3+n(q*5.1+9.)*.15; }
        // 거품 속 잔 방울 무늬
        float lace(vec2 q){ float a=abs(n(q+vec2(uT*.25,0.))*2.-1.), b=abs(n(q*2.1-vec2(0.,uT*.35))*2.-1.); return 1.-smoothstep(.08,.42,min(a,b)); }
        float rip(vec2 q){ return n(q*.55+uT*vec2(.5,.3))*.6+n(q*1.3-uT*vec2(.4,.7))*.3; }
        vec3 nd(vec2 x){ vec2 i=floor(x),f=fract(x); vec2 u=f*f*f*(f*(f*6.-15.)+10.), du=30.*f*f*(f*(f-2.)+1.);
          float a=h(i),b=h(i+vec2(1,0)),c=h(i+vec2(0,1)),d=h(i+vec2(1,1)); float k=a-b-c+d;
          return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y, du*(vec2(b-a,c-a)+k*u.yx)); }
        void main(){
          vec3 V=cameraPosition-p; float dist=length(V); V/=dist;
          if(dist>=uFog.y){ gl_FragColor=vec4(uHor,1.);
            #include <colorspace_fragment>
            return; }
          vec2 g=vec2(0.);
          for(int i=0;i<4;i++) g+=uW[i].xy*uW[i].z*cos(dot(p.xz,uW[i].xy)+uT*uW[i].w)*uAmp;
          g*=.25+.75*exp(-dist*.006);
          float near=exp(-dist*.011), r0=rip(p.xz), hi=0.;
          { vec2 wv=normalize(uW[0].xy); float L=5.6, amp=.15;
            for(int i=0;i<6;i++){
              if(dist>L*110.) break;
              float a=float(i)*1.9, cs=cos(a*.37-.6), sn=sin(a*.37-.6);
              vec2 dir=vec2(wv.x*cs-wv.y*sn, wv.x*sn+wv.y*cs), sd=vec2(-dir.y,dir.x);
              vec2 q=vec2(dot(p.xz,dir)/L - uT*(.55/sqrt(L)), dot(p.xz,sd)/(L*1.9)) + float(i)*7.3;
              vec3 nn=nd(q); float rv=nn.x*2.-1.; nn.yz*=.55+abs(rv)*1.1;
              float keep=1.-smoothstep(L*30.,L*110.,dist);
              vec2 gr=(dir*nn.y + sd*nn.z/1.9)*amp*keep;
              g+=gr; hi+=(nn.x-.5)*amp*keep;
              L*=.56; amp*=1.03;
            } }
          vec3 N=normalize(vec3(-g.x*.5,1.,-g.y*.5));
          float sh=0.,foam=0.,mind=99.;
          for(int i=0;i<${ISLANDS.length};i++){ vec2 q=p.xz-uIsl[i].xy; float s=uIsl[i].w, far=uIsl[i].z*(s<0.?1.4:1.25)+46.; if(dot(q,q)>far*far) continue;
            float ed;
            if(s<0.){ vec2 uv=q/(uIsl[i].z*${(SPAN * 2).toFixed(1)})+.5; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) continue;
              ed=texture2D(uShore,vec2((clamp(uv.x,.008,.992)-s-1.)/${shaped.length}.,uv.y)).r*96.-48.; }
            else { float a=atan(q.y,q.x); ed=(length(q)/(uIsl[i].z*(1.+.14*sin(a*3.+s)+.08*sin(a*5.+s*2.)))-1.)*uIsl[i].z; }
            mind=min(mind,ed); if(ed<13.) sh=max(sh,smoothstep(13.,0.,ed)); }
          float face_=0.;
          if(mind<22.){ vec4 b=breaker(p.xz,mind); float x=b.x, k=b.y, br=b.w;
            float fine=.5, net=.38;
            if(dist<55.){ float keep=1.-smoothstep(35.,55.,dist);
              fine=mix(.5,sn2(p.xz*3.1+vec2(uT*.6,-uT*.3))*.6+sn2(p.xz*8.3-uT*.8)*.4,keep*(1.-smoothstep(18.,55.,dist)));
              float nt=lace(p.xz*1.15+vec2(sn2(p.xz*.7),sn2(p.xz*.7+5.))*1.6)*(.45+.95*sn2(p.xz*5.2+vec2(-uT*.4,uT*.7)));
              net=mix(net,nt,keep); }
            float life=smoothstep(.03,.2,b.z);
            // 솟아서 부서지는 흰 물마루
            float lip=smoothstep(-1.9,-.7,x+(fine-.5)*1.8)*(1.-smoothstep(.15,1.3,x+(fine-.5)*2.2))*br*life;
            float thin=smoothstep(-.35,0.,x+(fine-.5)*.6)*(1.-smoothstep(0.,.45,x))*life*.6;
            // 마루 뒤에 남는 그물 거품
            float tail=smoothstep(.3,1.4,x)*(1.-smoothstep(2.5,8.,x))*br*(net*.7+smoothstep(.55,.8,fine)*.5);
            // 앞으로 쏟아진 거품과 모래를 훑는 얇은 물
            float run=(1.-smoothstep(-1.5,-.2,x))*br*smoothstep(7.,2.,mind)*(.3+.55*net+.45*fine);
            float reach=mind+(sn2(p.xz*1.1)-.5)*1.1+(sn2(p.xz*3.7)-.5)*.35;
            float edge=(1.-smoothstep(.1,.5,abs(reach-.2)))*(.55+.6*fine);
            float rest=smoothstep(4.,.2,reach)*(net*.55+smoothstep(.62,.82,fine)*.4);
            foam=clamp(max(max(lip*(.8+.45*fine),thin),max(max(tail*.8,run),max(edge,rest))),0.,1.15);
            face_=exp(-(x+1.)*(x+1.)/3.)*(1.-br*.5)*life;
          }
          float hgt=p.y/(1.6*uAmp), day=1.-uNight;
          vec3 c=mix(uDeep,uLit,clamp(.22+hgt*.22+hi*1.1+sh*.6,0.,1.));
          // 섬 가까이의 얕은 물은 한낮에 옥빛
          vec3 tq=mix(uLit,vec3(.016,.48,.45),smoothstep(.3,.6,uSun.y)*day);
          c=mix(c,tq*1.5+vec3(.02,.06,.04)*day,sh*.7);
          // 면의 방향에 따라 하늘을 비추거나 짙은 물빛이 된다
          float fr=.02+.98*pow(1.-clamp(dot(N,V),0.,1.),4.2);
          vec3 Rf=reflect(-V,N); Rf.y=abs(Rf.y);
          vec3 sky=mix(uHor,uTop*.92,1.-pow(1.-clamp(Rf.y,0.,1.),2.6));
          if(sh>0.){ vec2 w=p.xz*.42+N.xz*1.6; w+=vec2(n(w*.9+uT*.35),n(w*.9+7.-uT*.3))*1.3;
            float k1=1.-abs(n(w+uT*vec2(.22,.1))*2.-1.), k2=1.-abs(n(w*1.7-uT*vec2(.1,.26))*2.-1.);
            float caus=pow(k1*k2,5.), clear=exp(-dist*.028)*day*sh;
            float bed=n(p.xz*.16+N.xz*2.)*.65+n(p.xz*.55+N.xz*3.)*.35;
            c=mix(c,mix(uDeep*.9,tq*1.25+vec3(.09,.09,.02),smoothstep(.35,.72,bed)),clear*.55);
            c=mix(c,vec3(.55,.78,.62),sh*sh*.55*day);
            c+=vec3(.75,1.,.92)*caus*(clear*.75+sh*.5*day); }
          // 바깥은 짙은 청록, 일어서는 물벽은 빛이 비치는 옥빛
          c=mix(c,vec3(.008,.2,.23),day*.6*smoothstep(3.,9.,mind)*(1.-smoothstep(16.,34.,mind)));
          c=mix(c,vec3(.09,.42,.33),day*clamp(face_,0.,1.)*.75);
          c*=1.-.1*day;
          c=mix(c,vec3(.17,.5,.52),smoothstep(.35,.95,sh)*.75*day*mix(.3,1.,smoothstep(.3,.6,uSun.y)));
          c=mix(c,sky*mix(vec3(1.),vec3(.62,.74,.9),day*(1.-sh)),clamp(.06*day+fr*(.8+.4*(1.-near)),0.,.82));
          c*=mix(vec3(1.),vec3(.82,.9,.95),day*(1.-sh)*exp(-dist*.045));
          // 배와 섬이 물에 비친다 (물결이 휘게 한다)
          if(uRefOn>.5){ vec4 rc=uRefMat*vec4(p.x,0.,p.z,1.);
            if(rc.w>0.){ vec2 uv=rc.xy/rc.w*.5+.5+N.xz*vec2(.11,.2)*(.35+.65*exp(-dist*.02));
              vec3 rr=pow(max(texture2D(uRef,clamp(uv,.002,.998)).rgb,0.),vec3(2.2));
              float k=clamp(.2+.8*pow(1.-clamp(V.y,0.,1.),2.5),0.,.85)*(1.-.75*smoothstep(4.,0.,mind))*exp(-dist*.0018);
              c=mix(c,rr*vec3(.82,.93,.96),k); } }
          // 얕은 물의 빛무늬: 물가에서 멀어질수록 옅어진다
          if(uCaus>.5 && mind<16.){ vec2 w=p.xz*.8+N.xz*.9; w+=vec2(n(w*.6+uT*.3),n(w*.6+5.-uT*.27))*1.8;
            float a=1.-abs(n(w+uT*vec2(.35,.18))*2.-1.), b=1.-abs(n(w*1.35-uT*vec2(.16,.4))*2.-1.);
            float deep=smoothstep(16.,1.,mind);
            c+=vec3(.7,1.,.85)*(pow(a,7.)+pow(b,7.))*.5*deep*deep*day*exp(-dist*.014); }

          vec3 L=uNight>.5?normalize(vec3(-uSun.x,abs(uSun.y)*.8+.18,-uSun.z)):uSun;
          float sp=max(dot(Rf,L),0.);
          vec3 lc=uNight>.5?vec3(.55,.65,.85):mix(uSunCol,vec3(.93,.96,1.),smoothstep(.3,.6,uSun.y));
          float str=abs(uNight*2.-1.)*(1.-.9*smoothstep(.3,.8,uCloud));
          c+=lc*(pow(sp,700.)*1.1+pow(sp,60.)*.07)*str;
          // 윤슬: 해가 있는 쪽으로 곧게 뻗는 빛길과, 온 바다에 드문드문 박힌 잔 빛
          { vec2 sd=normalize(L.xz+vec2(1e-4)), vd=normalize(-V.xz);
            float off=atan(vd.x*sd.y-vd.y*sd.x, dot(vd,sd));
            float lane=exp(-off*off*90.), soft=exp(-off*off*14.);
            float far=smoothstep(12.,90.,dist);
            // 빛길: 가로로 긴 잔 조각. 무늬는 바다에 고정하고, 멀수록 성긴 무늬로 섞어 넘긴다.
            float dash=0.;
            if(soft>.004){
              vec2 sq=vec2(dot(p.xz,vec2(-sd.y,sd.x))*1.2, dot(p.xz,sd)*2.5);
              float lod=log2(max(1.,dist*dist*.001)), l0=floor(lod);
              for(int i=0;i<2;i++){
                vec2 o=sq*vec2(1.,exp2(-l0-float(i)));
                dash+=(i==0?1.-fract(lod):fract(lod))*smoothstep(.6,.84,n(o+g*2.5+uT*vec2(.9,1.6)))*smoothstep(.3,.7,n(o*.37-uT*.21)); } }
            c+=lc*(lane*(dash*1.1+.12*far)+soft*dash*.4)*str*(.3+.7*far)*exp(-dist*.0011);
            // 잔 빛: 작고 드문 점
            float patchy=smoothstep(.3,.65,n(p.xz*.09-uT*.04));
            for(int i=0;i<2;i++){
              float k=i==0?3.2:1.1;
              float fade=i==0?1.-smoothstep(20.,42.,dist):smoothstep(18.,36.,dist)*(1.-smoothstep(50.,95.,dist));
              if(fade<=0.) continue;
              vec2 q=p.xz*k+g*.6, id=floor(q), f2=fract(q)-.5; float r1=h(id+float(i)*31.), r2=h(id+17.3);
              vec2 o=(f2-(vec2(r1,r2)-.5)*.6)*vec2(1.,1.9);
              float tw=pow(max(sin(uT*(1.5+r2*3.)+r1*40.),0.),3.);
              c+=lc*smoothstep(.22,.03,length(o))*step(.74-.14*soft,h(id+5.1))*tw*patchy*fade*str*1.5*(1.-.75*uNight); } }
          if(uRough>.005){
          float cap=smoothstep(.42,.95,hgt+r0*.75-.28)*smoothstep(.56,.72,n(p.xz*vec2(1.5,1.1)+uT*.3))*near;
          // 잘게 부서지는 흰 파도: 마루를 따라 생겼다 흩어진다
          vec2 wd=normalize(uW[0].xy), side=vec2(-wd.y,wd.x);
          vec2 sq=vec2(dot(p.xz,wd)*.75-uT*1.3, dot(p.xz,side)*.24);
          sq+=vec2(n(p.xz*.5),n(p.xz*.5+7.))*.9;
          float m=fz(sq), patchy=smoothstep(.35,.62,n(p.xz*.045-uT*.05));
          float head=smoothstep(.63-uRough*.08,.72-uRough*.07,m), br=head*1.05;
          if(dist<130.){ // 먼 곳은 거품 머리만 그려 계산을 줄인다
            float tail=smoothstep(.48,.66,fz(sq-vec2(.55,0.)))*(1.-head);
            float spray=smoothstep(.45,.6,m);
            if(spray>0.) spray*=smoothstep(.55,.95,lace(p.xz*3.2));
            br=head*(.8+.5*lace(p.xz*2.6))+tail*lace(p.xz*1.9)*.7+spray*.5; }
          foam=max(foam,br*patchy*(.35+.65*exp(-dist*.007))*uRough*1.1);
          foam=max(foam,cap*.5*uRough); }
          vec2 q=p.xz-uBoat.xy; float cs=cos(uBoat.z),sn=sin(uBoat.z);
          vec2 l=vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs);
          c*=1.-.5*smoothstep(1.35,.6,length(l/vec2(1.9,5.)));
          c+=vec3(1.,.5,.16)*uGlow*exp(-length(q)*.2)*(.12+.5*pow(max(N.y,0.),3.)*r0);
          c=mix(c,mix(vec3(.93,.97,.95),vec3(.2,.27,.36),uNight)*mix(vec3(1.),uHor*1.1+.15,.35),clamp(foam,0.,1.)*.93);
          c=mix(c,uHor,smoothstep(uFog.x,uFog.y,dist));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    }));
    m.frustumCulled = false;
    return m;
  };

  // ---------- 섬 ----------
  const glow = new T.MeshLambertMaterial({ color: 0x6b4a2a, emissive: 0xffa63d, emissiveIntensity: 0 });
  const PAL = {
    base: ['#e6d8b4', '#8fb35a', '#5f9150', '#8a8378'],
    flower: ['#f0dfb4', '#a5c265', '#7dab58', '#9a9184'],
    volcano: ['#5b5350', '#6d8a4a', '#5a5049', '#463c3a'],
    sand: ['#f3e2b0', '#f0dba2', '#e8cf90', '#e8cf90'],
    gull: ['#d9cfb2', '#9aa67a', '#a39d92', '#c9c4ba'],
    arch: ['#e0cd9c', '#93a860', '#9b8f80', '#8a7d70'],
    snow: ['#d5e2ea', '#f2f7fb', '#ffffff', '#93a7b8'],
    maple: ['#e6d8b4', '#c9a552', '#b58a45', '#8a8378'],
    bamboo: ['#e6d8b4', '#8cb45c', '#6a9a4a', '#8a8378'],
    pirate: ['#f5e3ae', '#9cbf62', '#6fa050', '#a08f74'],
    desert: ['#f0d79a', '#e8c577', '#ddb262', '#b98f58'],
    mushroom: ['#cdbfd8', '#4f7565', '#3f5f5c', '#5d5570'],
    falls: ['#e0d3ac', '#74aa55', '#4a8652', '#6c7772'],
    ruins: ['#ddcfa6', '#96ab63', '#7b935c', '#9c968a'],
  };
  const terrain = s => {
    const N = s.shape ? 44 : 22, M = s.shape ? 120 : 56, pos = [], col = [], P = (s.pal || PAL[s.kind] || PAL.base).map(C);
    const pt = (i, j) => { const r = s.r * 1.45 * i / N, a = (j + (i % 2) * 0.5) / M * Math.PI * 2; const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; return [x, smoothGround(s, x, z), z]; };
    const tri = (a, b, c) => {
      const y = (a[1] + b[1] + c[1]) / 3, span = Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]);
      const k = y < 1.7 ? 0 : span > (s.kind === 'pine' ? 6 : 4.6) ? 3 : y < 2 + s.h * 0.45 ? 1 : 2, q = P[k].clone().multiplyScalar(0.93 + rnd() * 0.14);
      for (const p of [a, b, c]) { pos.push(...p); col.push(q.r, q.g, q.b); }
    };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const a = pt(i, j), b = pt(i, j + 1), c = pt(i + 1, j), d = pt(i + 1, j + 1);
      if (i % 2) { tri(a, b, d); tri(a, d, c); } else { tri(a, b, c); tri(b, d, c); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const land = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    land.userData.ground = true; // 화면 효과(fx.js)가 땅을 알아보는 표시
    return land;
  };
  const add = (p, geo, mat, x, y, z, f) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (f) f(m); p.add(m); return m; };
  const rockGeo = new T.DodecahedronGeometry(1, 0);

  // 같은 재질의 조각을 하나로 합쳐 그리는 횟수를 줄인다. 움직이는 것(live)과 바위(걷기 판정용)는 남긴다.
  const merge = (G, from) => {
    const by = new Map(), out = [];
    for (const root of G.children.slice(from)) {
      root.updateMatrixWorld(true);
      root.traverse(m => {
        if (!m.isMesh || m.userData.live || m.geometry === rockGeo) return;
        const a = m.material, k = [a.type, a.color.getHex(), a.emissive ? a.emissive.getHex() : 0, a.emissiveIntensity, a.opacity, a.side, a.flatShading].join();
        if (!by.has(k)) by.set(k, []);
        by.get(k).push(m);
      });
    }
    for (const list of by.values()) {
      const pos = [], nor = [];
      for (const m of list) {
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        if (!g.attributes.normal) g.computeVertexNormals();
        g.applyMatrix4(m.matrixWorld);
        for (const v of g.attributes.position.array) pos.push(v);
        for (const v of g.attributes.normal.array) nor.push(v);
        m.removeFromParent();
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      const mesh = new T.Mesh(g, list[0].material); G.add(mesh); out.push(mesh);
    }
    return out;
  };

  // 빛줄기: 옆에서 볼수록 옅어지고, 바깥쪽 끝으로 갈수록 사라진다
  const shaft = color => new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { color: { value: new T.Color(color) }, power: { value: 0 } },
    vertexShader: `varying vec3 n,e,w; varying float along;
      void main(){ along=uv.y; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=-m.xyz;
        w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform vec3 color; uniform float power; varying vec3 n,e,w; varying float along;
      float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float noise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ float soft=pow(abs(dot(normalize(n),normalize(e))),2.5); float dust=.55+.9*noise(w*.35)*noise(w*.11+7.);
        gl_FragColor=vec4(color,soft*pow(clamp(along,0.,1.),1.6)*dust*power);
        #include <colorspace_fragment>
      }`,
  });
  const makeIslands = () => {
    const G = new T.Group(), trunks = [], pines = [], balls = [], rocks = [], anim = [], lands = [], panes = [];
    const spot = (s, lo, hi) => { for (let k = 0; k < 60; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * s.r, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r, e = inland(s, x, z); if (e > lo && e < hi) return [x, ground(s, x, z), z]; } return [s.x, ground(s, s.x, s.z), s.z]; };
    const tree = (s, kind, colors, lo = 0.18, hi = 0.95) => {
      const [x, y, z] = spot(s, lo, hi), k = 0.8 + rnd() * 0.7, c = colors[Math.floor(rnd() * colors.length)];
      trunks.push([x, y + 1.2 * k, z, k, k, k, '#7a5638']);
      if (kind === 'pine') for (let j = 0; j < 3; j++) pines.push([x, y + (2.6 + j * 1.35) * k, z, (2.1 - j * 0.5) * k, 2.2 * k, (2.1 - j * 0.5) * k, c]);
      else for (let j = 0; j < 3; j++) balls.push([x + (rnd() - 0.5) * 1.8 * k, y + (3 + rnd()) * k, z + (rnd() - 0.5) * 1.8 * k, 1.5 * k, 1.3 * k, 1.5 * k, c]);
    };
    const palm = (s, fit, lo = 0.3, hi = 0.9) => {
      const [px, , pz] = spot(s, lo, hi), [x, z] = fit(px, pz, 3.2), g = new T.Group(); g.position.set(x, ground(s, x, z), z); g.rotation.y = rnd() * 6; g.userData.r = 0.9; G.add(g);
      for (let q = 0; q < 6; q++) add(g, new T.CylinderGeometry(0.28, 0.36, 1.6, 6), lambert(0x9a7048), q * q * 0.07, 0.6 + q * 1.4, 0, m => { m.rotation.z = -q * 0.09; });
      for (let q = 0; q < 8; q++) { const h = new T.Group(); h.position.set(1.95, 8.2, 0); h.rotation.y = q * 0.785; g.add(h); add(h, new T.ConeGeometry(0.75, 4.8, 4), lambert(q % 2 ? 0x5a9150 : 0x6fa04a), 2.2, -0.5, 0, m => { m.rotation.z = -Math.PI / 2 - 0.35; m.scale.z = 0.25; }); }
    };
    // (x, z) 땅 위에 놓는 묶음
    const prop = (x, z, s, turn = 0, r = 0) => { const g = new T.Group(); g.userData.r = r; g.position.set(x, ground(s, x, z), z); g.rotation.y = turn; G.add(g); return g; };
    const block = (s, x, z, r) => { const n = Math.ceil(r * 1.8); for (let j = 0; j < n; j++) { const a = j / n * 6.283; prop(x + Math.cos(a) * (r - 2.6), z + Math.sin(a) * (r - 2.6), s); } };
    const GREEN = ['#2f6b4a', '#3b7a4c', '#285c46'], LEAF = ['#6fa04a', '#86ad4e', '#5a9150'];
    for (const s of ISLANDS) {
      const land = terrain(s); G.add(land);
      const from = G.children.length;
      const many = (n, f) => { for (let i = 0; i < n; i++) f(i); };
      if (!s.shape) many(9, () => { const a = rnd() * 6.283, d = s.r * (0.95 + rnd() * 0.15), k = 0.8 + rnd() * 1.8; const x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; rocks.push([x, Math.max(-0.4, ground(s, x, z)), z, k * 1.2, k, k, '#8b8279']); });
      const top = ground(s, s.x, s.z), taken = [];
      const clear = (x, z, r) => {
        for (let k = 0; k < 300; k++) {
          const a = k * 2.399, d = 1.2 * Math.sqrt(k), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
          if ((k && inland(s, px, pz) < 0.15) || taken.some(o => Math.hypot(o.x - px, o.z - pz) < o.r + r)) continue;
          taken.push({ x: px, z: pz, r });
          return [px, pz];
        }
        taken.push({ x, z, r });
        return [x, z];
      };
      if (s.kind === 'pirate') taken.push({ x: s.x + 6, z: s.z - 38, r: 6 }, { x: s.x - 18, z: s.z - 40, r: 10 });
      if (s.kind === 'sand') taken.push({ x: s.x, z: s.z, r: 4 });
      if (s.shape) { const f = Newlands.decorate(s, G, trunks, balls); if (f) anim.push(f); }
      else if (s.kind === 'light') {
        many(16, () => tree(s, 'pine', GREEN, 0.2, 0.7));
        const g = new T.Group(); g.position.set(s.x, top - 0.6, s.z); G.add(g);
        for (let j = 0; j < 5; j++) add(g, new T.CylinderGeometry(2.5 - j * 0.28 - 0.28, 2.5 - j * 0.28, 3.4, 14), lambert(j % 2 ? 0xd8412f : 0xf7f1e3), 0, 1.7 + j * 3.4, 0);
        add(g, new T.CylinderGeometry(1.9, 1.9, 0.4, 14), lambert(0x39414a), 0, 17.2, 0);
        add(g, new T.CylinderGeometry(0.95, 0.95, 1.8, 10), glow, 0, 18.2, 0);
        add(g, new T.ConeGeometry(1.6, 1.6, 14), lambert(0xd8412f), 0, 19.9, 0);
        add(g, new T.BoxGeometry(5, 3, 4), lambert(0xf7f1e3), 4.5, 0.4, 1.5);
        add(g, new T.ConeGeometry(4, 2, 4), lambert(0xc4563a), 4.5, 2.9, 1.5, m => { m.rotation.y = Math.PI / 4; });
        const beam = new T.Group(); beam.position.y = 18.2; g.add(beam);
        const bm = shaft(0xffe2a0);
        for (const k of [1, -1]) add(beam, new T.CylinderGeometry(0.5, 7, 110, 14, 1, true), bm, 55 * k, 0, 0, m => { m.rotation.z = Math.PI / 2 * k; m.userData.live = m.userData.nightOnly = true; });
        anim.push((t, n) => { beam.rotation.y = t * 0.5; bm.uniforms.power.value = n * 0.75; beam.visible = n > 0.03; });
      } else if (s.kind === 'pine') many(85, () => tree(s, 'pine', GREEN));
      else if (s.kind === 'flower') many(75, () => tree(s, 'ball', ['#f2a0b5', '#ee7f9c', '#f8c4cf', '#e4577d', '#86ad4e']));
      else if (s.kind === 'village') {
        many(26, () => tree(s, 'ball', LEAF, 0.45, 1)); many(8, () => tree(s, 'pine', GREEN, 0.6, 1));
        many(11, i => {
          const a = i / 11 * 6.283 + rnd() * 0.2, d = s.r * (0.55 + (i % 3) * 0.08), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d, g = new T.Group();
          g.position.set(x, ground(s, x, z), z); g.rotation.y = -a + Math.PI / 2; G.add(g);
          if (typeof Huts !== 'undefined') Huts.register(i, x, z, g.rotation.y); // 들어갈 수 있는 문
          add(g, new T.BoxGeometry(6, 3.4, 4), lambert(0xe9d9b6), 0, 0.9, 0);
          add(g, new T.SphereGeometry(1, 12, 6, 0, 6.3, 0, 1.6), lambert(i % 3 ? 0xd0a24f : 0xbd8e42), 0, 2.4, 0, m => m.scale.set(4.3, 2.2, 3.2));
          for (const k of [1, -1]) for (const w of [-1.6, 1.6]) {
            add(g, new T.BoxGeometry(1.1, 1.2, 0.1), glow, w, 1.3, 2.02 * k);
            const c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y); // 창빛이 떨어질 자리 (dressing.js)
            panes.push({ i: s.i, x: x + w * c + 2.08 * k * n, z: z - w * n + 2.08 * k * c, nx: n * k, nz: c * k, width: 1.1 });
          }
          add(g, new T.BoxGeometry(1.1, 2, 0.1), lambert(0x7a5638), 0, 0.9, 2.03);
        });
        const a = 2.6, dx = Math.cos(a), dz = Math.sin(a);
        many(6, i => add(G, new T.BoxGeometry(4.4, 0.35, 2.4), lambert(0x9a7048), s.x + dx * (s.r + i * 4 - 5), 1.7, s.z + dz * (s.r + i * 4 - 5), m => { m.rotation.y = -a; }));
      } else if (s.kind === 'arch') {
        many(12, () => tree(s, 'pine', GREEN, 0.3, 0.8));
        const m = lambert(0x9d8c7b);
        for (let j = 0; j <= 14; j++) { const a = j / 14 * Math.PI; add(G, rockGeo, m, s.x + Math.cos(a) * 15, top - 5 + Math.sin(a) * 23, s.z, q => { const k = 4.6 + Math.cos(a) ** 2 * 2.4; q.scale.set(k, k * 1.15, k * 1.2); q.rotation.set(j, j * 2, j * 3); }); }
      } else if (s.kind === 'volcano') {
        many(60, () => tree(s, 'pine', GREEN, 0.12, 0.42));
        const ps = [...Array(9)].map((_, j) => add(G, new T.IcosahedronGeometry(1, 1), lambert(0xe8e2dc, { transparent: true, opacity: 0.6 }), s.x, 0, s.z, q => { q.userData.o = j / 9; q.userData.live = true; }));
        add(G, new T.CircleGeometry(LAVA.r, 20), new T.MeshBasicMaterial({ color: 0xff5a24 }), s.x, top + LAVA.up, s.z, q => { q.rotation.x = -Math.PI / 2; });
        anim.push(t => ps.forEach(q => { const k = (q.userData.o + t * 0.025) % 1; q.position.set(s.x + k * 26 + Math.sin(k * 9) * 3, s.h * 0.85 + k * 60, s.z + k * 12); q.scale.setScalar(4 + k * 13); q.material.opacity = 0.6 * (1 - k) * smooth(0, 0.12, k); }));
      } else if (s.kind === 'sand') {
        many(7, () => palm(s, clear));
        const x = s.x, z = s.z, u = new T.Group(); u.position.set(x, top, z); u.userData.r = 1; G.add(u);
        add(u, new T.CylinderGeometry(0.1, 0.1, 5, 6), lambert(0xf7f1e3), 0, 2, 0);
        for (let j = 0; j < 8; j++) add(u, new T.ConeGeometry(3.2, 1.4, 1, 1, true, j * Math.PI / 4, Math.PI / 4), lambert(j % 2 ? 0xd8412f : 0xf7f1e3, { side: T.DoubleSide }), 0, 4.6, 0);
      } else if (s.kind === 'snow') {
        many(34, () => { const [x, y, z] = spot(s, 0.2, 0.85), k = 0.8 + rnd() * 0.8; trunks.push([x, y + 1.2 * k, z, k, k, k, '#6b4c38']); for (let j = 0; j < 3; j++) pines.push([x, y + (2.6 + j * 1.35) * k, z, (2.1 - j * 0.5) * k, 2.2 * k, (2.1 - j * 0.5) * k, j === 2 ? '#f4f8fb' : '#3d6f66']); });
        const snow = lambert(0xffffff), coal = lambert(0x333333);
        for (const [dx, dz] of [[14, -36], [-18, -33]]) { const g = prop(s.x + dx, s.z + dz, s, Math.PI, 1.7); add(g, new T.IcosahedronGeometry(1.6, 1), snow, 0, 1.3, 0); add(g, new T.IcosahedronGeometry(1.1, 1), snow, 0, 3.5, 0); add(g, new T.ConeGeometry(0.2, 0.9, 6), lambert(0xf08a30), 0, 3.6, 1.3, m => { m.rotation.x = Math.PI / 2; }); for (const k of [-0.35, 0.35]) add(g, new T.SphereGeometry(0.15, 6, 5), coal, k, 3.9, 0.95); add(g, new T.CylinderGeometry(0.7, 0.7, 1, 10), lambert(0xd8412f), 0, 4.8, 0); }
        const ig = prop(s.x - 2, s.z - 38, s, Math.PI, 4.6); add(ig, new T.SphereGeometry(4.2, 12, 6, 0, 6.3, 0, 1.6), lambert(0xe8f2f8), 0, 0, 0); add(ig, new T.CylinderGeometry(1.7, 1.7, 2.6, 10, 1, false, 0, Math.PI), lambert(0xd7e8f2), 0, 0, 3.9, m => { m.rotation.set(Math.PI / 2, -Math.PI / 2, 0, 'YXZ'); }); add(ig, new T.CircleGeometry(1.2, 10), coal, 0, 0.6, 5.3);
      } else if (s.kind === 'bamboo') {
        many(70, () => { const [x, , z] = spot(s, 0.22, 0.95); for (let j = 0; j < 3; j++) { const bx = x + rnd() * 2.4 - 1.2, bz = z + rnd() * 2.4 - 1.2, by = ground(s, bx, bz), k = 1.8 + rnd() * 1.4; trunks.push([bx, by + 1.7 * k, bz, 0.7, k, 0.7, '#7fae4a']); balls.push([bx, by + 3.5 * k, bz, 0.9, 0.55, 0.9, '#9bc45a']); } });
        const g = prop(s.x + 6, s.z - 40, s); add(g, new T.CylinderGeometry(4.6, 4.6, 0.7, 6), lambert(0x9a7048), 0, 0.4, 0); for (let j = 0; j < 6; j++) add(g, new T.CylinderGeometry(0.25, 0.25, 4, 6), lambert(0xb84a3a), Math.cos(j * 1.047) * 3.8, 2.6, Math.sin(j * 1.047) * 3.8); add(g, new T.ConeGeometry(6, 2.8, 6), lambert(0x3d5a50), 0, 5.8, 0); add(g, new T.SphereGeometry(0.5, 8, 6), lambert(0xf2c14e), 0, 7.4, 0);
      } else if (s.kind === 'maple') {
        many(80, () => tree(s, 'ball', ['#d8452f', '#e8772e', '#f0a830', '#b8322a', '#d9612b']));
        const red = lambert(0xc4432f), g = new T.Object3D(); g.position.set(s.x, ground(s, s.x, s.z - 46), s.z - 46); G.add(g);
        for (const k of [-3.4, 3.4]) prop(s.x + k, s.z - 46, s, 0, 0.9);
        for (const k of [-3.4, 3.4]) add(g, new T.CylinderGeometry(0.45, 0.5, 8, 8), red, k, 3.6, 0); add(g, new T.BoxGeometry(10.5, 0.8, 1), red, 0, 7.6, 0); add(g, new T.BoxGeometry(8.4, 0.5, 0.7), red, 0, 6.2, 0);
      } else if (s.kind === 'pirate') {
        many(16, () => palm(s, clear, 0.25, 0.8));
        const wood = lambert(0x8a5a34), gold = lambert(0xf2c14e, { emissive: 0x8a6a10, emissiveIntensity: 0.5 });
        const c = prop(s.x + 6, s.z - 38, s, 2.8, 2.6); add(c, new T.BoxGeometry(4, 2, 2.6), wood, 0, 1, 0); add(c, new T.CylinderGeometry(1.3, 1.3, 4, 10, 1, false, 0, Math.PI), wood, 0, 2.3, -1, m => { m.rotation.set(-0.7, 0, Math.PI / 2); }); for (let j = 0; j < 14; j++) add(c, new T.IcosahedronGeometry(0.45, 0), gold, rnd() * 3 - 1.5, 2.1 + rnd() * 0.5, rnd() * 1.6 - 0.6);
        const w = prop(s.x - 18, s.z - 40, s, 0.5); w.position.y = 0.4;
        w.userData.r = 2.6;
        for (const k of [-6, -3, 3, 6]) prop(s.x - 18 + Math.sin(0.5) * k, s.z - 40 + Math.cos(0.5) * k, s, 0, 2.6); add(w, new T.BoxGeometry(3, 0.8, 16), wood, 0, 0, 0); for (let j = -3; j <= 3; j++) for (const k of [-1, 1]) add(w, new T.BoxGeometry(0.45, 5, 0.6), wood, k * 2.3, 2, j * 2.2, m => { m.rotation.z = -k * 0.45; }); add(w, new T.CylinderGeometry(0.3, 0.35, 13, 8), wood, 0, 6, 0, m => { m.rotation.z = 0.25; }); add(w, new T.BoxGeometry(4, 2.6, 0.15), lambert(0x2b2b2b), 0.5, 11, 0); add(w, new T.SphereGeometry(0.6, 8, 6), lambert(0xf7f1e3), 0.5, 11, 0.2);
      } else if (s.kind === 'desert') {
        const cactus = lambert(0x4f8a55);
        // 비탈에서도 뜨지 않게, 경사면을 밑면 둘레의 가장 낮은 땅보다 아래까지 늘인다. r 은 늘인 밑면의 반지름.
        const PYRAMIDS = [[8, 4, 1], [-14, 12, 0.65]].map(([dx, dz, k]) => {
          const x = s.x + dx, z = s.z + dz, y = smoothGround(s, x, z);
          let deep = 0, r = 14 * k;
          for (let n = 0; n < 4; n++) {
            const half = r * 0.7071;
            let low = 0;
            for (let i = -8; i <= 8; i++) for (const [ex, ez] of [[i, 8], [i, -8], [8, i], [-8, i]]) low = Math.min(low, smoothGround(s, x + ex * half / 8, z + ez * half / 8) - y);
            deep = Math.max(0, -low - 0.5 * k + 0.4);
            r = 14 * k * (1 + deep / (17 * k));
          }
          taken.push({ x, z, r: r * 0.93 });
          return { x, z, k, r, deep };
        });
        many(13, () => { const [px, , pz] = spot(s, 0.2, 0.7), turn = rnd() * 6, k = 0.8 + rnd() * 0.7, [x, z] = clear(px, pz, 2.6 * k), g = prop(x, z, s, turn); g.scale.setScalar(k); g.userData.r = 2.2 * k; add(g, new T.CylinderGeometry(0.7, 0.8, 7, 8), cactus, 0, 3.4, 0); for (const [d, y] of [[1, 3.6], [-1, 4.6]]) { add(g, new T.CylinderGeometry(0.42, 0.42, 1.8, 8), cactus, d * 1.2, y, 0, m => { m.rotation.z = Math.PI / 2; }); add(g, new T.CylinderGeometry(0.42, 0.42, 2.6, 8), cactus, d * 2, y + 1.2, 0); } });
        const stone = lambert(0xd9b46c);
        for (const { x, z, k, r, deep } of PYRAMIDS) {
          add(prop(x, z, s), new T.ConeGeometry(r, 17 * k + deep, 4), stone, 0, 8 * k - deep / 2, 0, m => { m.rotation.y = 0.78; });
          // 둥근 원 하나로 막으면 두 피라미드 사이 길까지 막힌다. 경사면이 땅 위로 올라온 곳만 작은 원으로 채운다.
          const half = r * 0.7071, y = smoothGround(s, x, z);
          for (let dx = -half; dx <= half; dx += 1.4) for (let dz = -half; dz <= half; dz += 1.4) {
            const face = y + 16.5 * k - Math.max(Math.abs(dx), Math.abs(dz)) / half * (17 * k + deep);
            if (face > smoothGround(s, x + dx, z + dz)) prop(x + dx, z + dz, s, 0, 1);
          }
        }
      } else if (s.kind === 'mushroom') {
        many(20, () => tree(s, 'pine', ['#2f5a58', '#39665c'], 0.4, 0.95));
        const stem = lambert(0xf2e8d5), dot = lambert(0xffffff, { emissive: 0xbff5ff, emissiveIntensity: 0.5 });
        const caps = [0xd8413f, 0x9b59c6, 0x3fb6c9, 0xf08a3c].map(c => lambert(c, { emissive: c, emissiveIntensity: 0.25 }));
        anim.push((t, n) => caps.forEach(m => { m.emissiveIntensity = 0.12 + n * 0.9; }));
        many(26, i => { const [x, , z] = i < 6 ? [s.x + (i - 3) * 8, 0, s.z - 32 - (i % 2) * 6] : spot(s, 0.2, 0.85), k = 0.5 + rnd() * 1.2, [mx, mz] = clear(x, z, 2.7 * k), g = prop(mx, mz, s); g.scale.setScalar(k); g.userData.r = 1.4 * k; add(g, new T.CylinderGeometry(0.7, 1, 5, 8), stem, 0, 2.4, 0); add(g, new T.SphereGeometry(3, 12, 6, 0, 6.3, 0, 1.6), caps[i % 4], 0, 4.6, 0, m => m.scale.y = 0.75); for (let j = 0; j < 5; j++) add(g, new T.SphereGeometry(0.32, 6, 5), dot, Math.cos(j * 1.26) * 2, 6.2, Math.sin(j * 1.26) * 2); });
      } else if (s.kind === 'falls') {
        many(55, () => tree(s, 'ball', ['#3f8a55', '#57a05c', '#2f7048'], 0.18, 0.55)); many(20, () => tree(s, 'pine', GREEN, 0.55, 0.9));
        const water = new T.MeshBasicMaterial({ color: 0xdff6fb, transparent: true, opacity: 0.85, side: T.DoubleSide }), foamy = lambert(0xffffff, { transparent: true, opacity: 0.8 });
        const path = []; for (let j = 0; j <= 16; j++) { const z = s.z - s.r * 0.08 - j / 16 * s.r * 0.5; path.push([z, ground(s, s.x, z) + 1.4]); }
        const pos = []; for (let j = 0; j < 16; j++) { const [z0, y0] = path[j], [z1, y1] = path[j + 1], w0 = 2.2 + j * 0.22, w1 = w0 + 0.22; pos.push(s.x - w0, y0, z0, s.x + w0, y0, z0, s.x - w1, y1, z1, s.x + w0, y0, z0, s.x + w1, y1, z1, s.x - w1, y1, z1); }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.add(new T.Mesh(geo, water));
        const foot = path[16], puffs = [...Array(10)].map((_, j) => add(G, new T.IcosahedronGeometry(2, 1), foamy, s.x + (j - 4.5) * 1.1, foot[1] - 0.8, foot[0] - (j % 3), m => { m.userData.live = true; }));
        add(G, new T.CircleGeometry(7, 18), water, s.x, ground(s, s.x, foot[0]) + 0.5, foot[0], m => { m.rotation.x = -Math.PI / 2; });
        anim.push(t => puffs.forEach((p, j) => p.scale.setScalar(0.7 + Math.sin(t * 5 + j * 2) * 0.3)));
        ['#ff6b6b', '#ffb347', '#ffe66d', '#7bd389', '#6bb5ff', '#a98bd8'].forEach((c, j) => add(G, new T.TorusGeometry(34 - j * 1.3, 0.65, 6, 40, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.45 }), s.x, 2, s.z - s.r * 0.9));
      } else if (s.kind === 'ruins') {
        many(18, () => tree(s, 'ball', LEAF, 0.4, 0.95));
        const stone = lambert(0xc9c2b2), moss = lambert(0x8fa06a);
        for (let j = 0; j < 12; j++) { const a = j / 12 * 6.283, g = prop(s.x + Math.cos(a) * 22, s.z + Math.sin(a) * 22, s, 0, 1.9), h = j % 3 ? 4 + (j % 5) * 2 : 12; add(g, new T.CylinderGeometry(1.2, 1.4, h, 8), stone, 0, h / 2, 0); add(g, new T.BoxGeometry(3.4, 0.9, 3.4), j % 2 ? stone : moss, 0, h + 0.3, 0); }
        const g = new T.Object3D(); g.position.set(s.x, ground(s, s.x, s.z - 36), s.z - 36); G.add(g); // Group 이 아니라서 걷기를 막지 않는다
        for (const k of [-4, 4]) prop(s.x + k, s.z - 36, s, 0, 1.8);
        for (const k of [-4, 4]) add(g, new T.BoxGeometry(2.4, 10, 2.4), stone, k, 5, 0); add(g, new T.BoxGeometry(12, 2, 3), moss, 0, 10.8, 0);
        const t = prop(s.x, s.z, s); for (let j = 0; j < 4; j++) add(t, new T.BoxGeometry(10 - j * 2.2, 2, 10 - j * 2.2), stone, 0, 1 + j * 2, 0);
        block(s, s.x, s.z, 6);
      } else if (s.kind === 'gull') {
        many(14, () => tree(s, 'ball', LEAF, 0.3, 0.7));
        many(12, () => { const [x, y, z] = spot(s, 0.3, 0.9), k = 2 + rnd() * 3; rocks.push([x, y, z, k, k * 1.5, k, '#d6d1c6']); });
      }
      Houses.place(G, s, from, trunks, rocks);
      const mouth = typeof Secrets !== 'undefined' && Secrets.place(G, s, from, trunks, rocks, merge);
      if (typeof Scenery !== 'undefined') Scenery.place(G, s, from, trunks, rocks, pines, balls);
      if (mouth) Secrets.settle(G, s);
      lands.push({ s, mouth, parts: [land, ...merge(G, from), ...(mouth ? [mouth] : [])] });
    }
    const inst = (geo, list) => {
      const m = new T.InstancedMesh(geo, lambert(0xffffff), list.length), o = new T.Object3D();
      list.forEach(([x, y, z, a, b, c, col], i) => { o.position.set(x, y, z); o.scale.set(a, b, c); o.rotation.y = i * 1.7; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C(col).multiplyScalar(0.92 + rnd() * 0.16)); });
      m.frustumCulled = false; G.add(m); return m;
    };
    inst(new T.CylinderGeometry(0.22, 0.34, 3.4, 5), trunks); inst(new T.ConeGeometry(1, 1.25, 7), pines).userData.leaf = true;
    inst(new T.IcosahedronGeometry(1, 0), balls).userData.leaf = true; inst(rockGeo, rocks).userData.rock = true;
    return { group: G, lands: lands.map(l => l.parts[0]), panes, update: (t, night, at, sight) => {
      glow.emissiveIntensity = night * 1.6; anim.forEach(f => f(t, night, at, sight));
      for (const l of lands) {
        const far = Math.hypot(l.s.x - at.x, l.s.z - at.z) - l.s.r * 1.6, near = far < sight;
        for (const m of l.parts) m.visible = near;
        // 입구의 잔 돌과 풀은 조각이 많아서 가까운 섬에서만 그린다
        if (l.mouth) for (const m of l.mouth.children) if (m.userData.lay) m.visible = far < 80;
      }
    } };
  };

  // ---------- 유리병 ----------
  // 위로 갈수록 옅어지는 빛줄기 (가산 혼합이라 검정은 투명해진다)
  const beamGeo = new T.CylinderGeometry(1.1, 0.6, 26, 12, 8, true);
  { const y = beamGeo.attributes.position, c = []; for (let i = 0; i < y.count; i++) { const k = (0.5 - y.getY(i) / 26) ** 1.6; c.push(k, k, k); } beamGeo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  const makeBottles = () => BOTTLES.map(b => {
    const map = b.text.startsWith('[보물'); // 보물지도 병은 줍기 전에도 알아본다
    const g = new T.Group(), glass = lambert(map ? 0xf2c14e : 0x5fc9a8, { transparent: true, opacity: map ? 0.65 : 0.8, emissive: map ? 0x9a6a10 : 0x1f7a62, emissiveIntensity: 0.6 });
    const tilt = new T.Group(); tilt.rotation.z = 0.5; g.add(tilt);
    add(tilt, new T.CylinderGeometry(0.5, 0.5, 1.5, 10), glass, 0, 0.4, 0); add(tilt, new T.CylinderGeometry(0.18, 0.45, 0.5, 10), glass, 0, 1.4, 0);
    add(tilt, new T.CylinderGeometry(0.18, 0.18, 0.5, 10), glass, 0, 1.8, 0); add(tilt, new T.CylinderGeometry(0.2, 0.17, 0.3, 8), lambert(0xb07a45), 0, 2.15, 0);
    add(tilt, new T.CylinderGeometry(0.2, 0.2, 1.1, 8), lambert(0xfff3d6, { emissive: 0xfff3d6, emissiveIntensity: 0.3 }), 0, 0.4, 0);
    if (map) {
      const red = lambert(0xc0342b, { emissive: 0xc0342b, emissiveIntensity: 0.5 });
      add(tilt, new T.CylinderGeometry(0.22, 0.22, 0.16, 10), red, 0, 0.4, 0); add(tilt, new T.TorusGeometry(0.22, 0.06, 8, 16), red, 0, 1.72, 0, m => { m.rotation.x = Math.PI / 2; });
      for (const k of [1, -1]) add(tilt, new T.BoxGeometry(0.1, 0.55, 0.06), red, k * 0.22, 1.42, 0.2, m => { m.rotation.z = k * 0.35; });
    }
    const beam = add(g, beamGeo, new T.MeshBasicMaterial({ color: map ? 0xffa050 : 0xffe9a0, vertexColors: true, fog: false, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), 0, 13, 0);
    b.mesh = g; b.beam = beam; g.position.set(b.x, 0, b.z);
    return b;
  });

  // ---------- 갈매기와 돌고래 ----------
  const makeGulls = () => {
    const g = new T.Group(), white = lambert(0xffffff, { side: T.DoubleSide }), grey = lambert(0xbcc4c9, { side: T.DoubleSide }), list = [];
    const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.4, 0, 0, -0.3, 1.1, 0.12, 0.1, 1.1, 0.12, 0.1, 0, 0, -0.3, 2.1, 0, -0.35], 3)); wing.computeVertexNormals();
    for (let i = 0; i < 12; i++) {
      const b = new T.Group(); add(b, new T.SphereGeometry(1, 8, 6), white, 0, 0, 0, m => m.scale.set(0.24, 0.22, 0.75)); add(b, new T.ConeGeometry(0.08, 0.3, 5), lambert(0xf0a030), 0, 0.05, 0.85, m => { m.rotation.x = Math.PI / 2; });
      const l = add(b, wing, grey, 0, 0.08, 0), r = add(b, wing, grey, 0, 0.08, 0); r.scale.x = -1; g.add(b);
      list.push({ b, l, r, o: rnd() * 6.283, d: 12 + rnd() * 26, y: 9 + rnd() * 12, s: 0.22 + rnd() * 0.15, home: i > 3 });
    }
    const home = ISLANDS[7];
    return { group: g, update: (t, boat) => list.forEach(q => {
      const a = q.o + t * q.s, cx = q.home ? home.x : boat.x, cz = q.home ? home.z : boat.z;
      q.b.position.set(cx + Math.cos(a) * q.d, q.y + (q.home ? 20 : 0) + Math.sin(t * 0.7 + q.o), cz + Math.sin(a) * q.d); q.b.rotation.set(0, -a, 0.3, 'YXZ');
      const f = Math.sin(t * 7 + q.o * 5) * 0.5 * smooth(-0.3, 0.5, Math.sin(t * 0.6 + q.o)); q.l.rotation.z = f; q.r.rotation.z = -f;
    }) };
  };
  const makeDolphins = () => {
    const g = new T.Group(), skin = lambert(0x5f7f96, { flatShading: false }), belly = lambert(0xdfe9ec, { flatShading: false });
    const pod = [0, 1, 2].map(i => {
      const d = new T.Group(); add(d, new T.SphereGeometry(1, 14, 10), skin, 0, 0, 0, m => m.scale.set(0.5, 0.55, 1.7)); add(d, new T.SphereGeometry(1, 12, 8), belly, 0, -0.14, 0.1, m => m.scale.set(0.42, 0.45, 1.45));
      add(d, new T.ConeGeometry(0.2, 0.9, 8), skin, 0, -0.06, 1.8, m => { m.rotation.x = Math.PI / 2; }); add(d, new T.ConeGeometry(0.3, 0.8, 4), skin, 0, 0.7, -0.2, m => { m.scale.x = 0.25; m.rotation.x = -0.5; });
      add(d, new T.ConeGeometry(0.75, 0.8, 3), skin, 0, 0, -1.85, m => { m.scale.z = 0.2; m.rotation.x = Math.PI / 2; });
      d.visible = false; g.add(d); return { d, side: i === 1 ? -1 : 1, off: i * 0.9, ahead: i * 3 };
    });
    let until = 0, next = 25;
    return { group: g, get active() { return until > 0; }, update: (t, dt, boat) => {
      next -= dt; until -= dt;
      if (next < 0 && boat.speed > 6) { until = 16; next = 55; }
      const sn = Math.sin(boat.heading), cs = Math.cos(boat.heading);
      pod.forEach(p => {
        const k = (t * 0.36 + p.off * 0.37) % 1, y = Math.sin(k * 6.283) * 3.4 - 1.2, x = p.side * (6.5 + p.off * 1.5), z = 2 + p.ahead + k * 4;
        p.d.visible = until > 0 && y > -2.4; p.d.position.set(boat.x + x * cs + z * sn, y, boat.z - x * sn + z * cs); p.d.rotation.set(-Math.cos(k * 6.283) * 0.9, boat.heading, 0, 'YXZ');
      });
    } };
  };

  // ---------- 누워서 하늘을 볼 때 가끔 지나가는 새 ----------
  const makeFlock = scene => {
    const g = new T.Group(); g.visible = false; scene.add(g);
    const mat = new T.MeshBasicMaterial({ color: 0x3a4654, side: T.DoubleSide, fog: false });
    // 뒤로 젖힌 긴 날개: 앞선과 뒷선을 따라 조각을 잇는다
    const wing = side => {
      const front = [[0, 0.2], [0.75, 0.32], [1.7, -0.3]], back = [[0, -0.12], [0.7, 0.04], [1.7, -0.3]], pos = [];
      const v = ([x, z]) => pos.push(side * x, 0, z);
      for (let i = 0; i < 2; i++) { v(front[i]); v(front[i + 1]); v(back[i]); v(back[i]); v(front[i + 1]); v(back[i + 1]); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return new T.Mesh(geo, mat);
    };
    const body = new T.SphereGeometry(0.16, 8, 6);
    const birds = [0, 1, 2, 3, 4].map(() => { const b = new T.Group(), l = wing(-1), r = wing(1), m = new T.Mesh(body, mat); m.scale.set(1, 0.8, 3); b.add(l, r, m); g.add(b); return { b, l, r }; });
    let wait = 3, t = 0, run = null;
    return { get active() { return !!run; }, update(dt, on, from, a, cam) {
      if (!on) { g.visible = false; run = null; wait = 3; return; }
      t += dt;
      if (!run) {
        g.visible = false; wait -= dt;
        if (wait > 0) return;
        const far = 18 + Math.random() * 18;
        const n = 1 + Math.floor(Math.random() * 5), up = far * (0.7 + Math.random() * 0.4);
        // 화면 너비를 재어, 가로 화면에서도 밖에서 들어와 밖으로 나가게 한다
        const half = (far * 0.756 + up * 0.655) * Math.tan(cam.fov * Math.PI / 360) * cam.aspect + 4;
        run = { k: 0, dir: Math.random() < 0.5 ? -1 : 1, n, far, up, half, speed: Math.max(3, half / 8) };
      }
      run.k += dt;
      const along = run.k * run.speed - run.half;
      if (along > run.half + 1.7 * (run.n - 1)) { run = null; wait = 8 + Math.random() * 14; g.visible = false; return; }
      const fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a) * run.dir, rz = -Math.sin(a) * run.dir;
      g.visible = true;
      birds.forEach((o, i) => {
        o.b.visible = i < run.n;
        const s = along - i * 1.7, far = run.far + (i % 2 ? 1 : -1) * i;
        o.b.position.set(from.x + fx * far + rx * s, from.y + run.up - (i % 3) * 0.7 + Math.sin(t * 1.3 + i) * 0.3, from.z + fz * far + rz * s);
        o.b.rotation.y = Math.atan2(rx, rz);
        const flap = Math.sin(t * 8 + i * 1.7) * 0.5; o.l.rotation.z = -flap; o.r.rotation.z = flap;
      });
    } };
  };

  // ---------- 하루의 빛 ----------
  // 해 높이에 따른 색: 밤, 노을, 낮
  const LIGHT = {
    top: ['#0a1838', '#3f5f9e', '#7fa8d2'], hor: ['#1f3a5c', '#f6ad7b', '#b9d2e6'], sun: ['#7f9bd0', '#ff9a4d', '#fff0cf'],
    deep: ['#06182c', '#17506a', '#1c4068'], lit: ['#12405a', '#3f9a9b', '#3a6690'], amb: ['#5b78ab', '#c9a7a8', '#cfe6ee'],
  };
  for (const k in LIGHT) LIGHT[k] = LIGHT[k].map(C);
  const mix3 = (out, [n, d, y], e) => e < 0.08 ? out.lerpColors(n, d, smooth(-0.24, 0.04, e)) : out.lerpColors(d, y, smooth(0.08, 0.42, e));
  const sun = new T.Vector3(), col = {};
  for (const k in LIGHT) col[k] = new T.Color();
  const daylight = day => {
    const a = (day - 0.25) * Math.PI * 2, e = Math.sin(a);
    sun.set(-Math.cos(a) * 0.9, e * 0.9, -0.35).normalize(); // 동(-x)에서 떠서 남쪽을 지나 서(+x)로
    for (const k in LIGHT) mix3(col[k], LIGHT[k], e);
    const night = 1 - smooth(-0.22, 0.0, e);
    skyU.uTop.value.copy(col.top); skyU.uHor.value.copy(col.hor); skyU.uSunCol.value.copy(col.sun); skyU.uSun.value.copy(sun); skyU.uNight.value = night;
    seaU.uDeep.value.copy(col.deep); seaU.uLit.value.copy(col.lit);
    return { e, night, sun, col };
  };

  return { ISLANDS, BOTTLES, inland, ground, smoothGround, lavaAt, groundAt, skyU, seaU, seaHeight, makeSky, makeSea, makeIslands, makeBottles, makeGulls, makeDolphins, makeFlock, daylight, add, lambert };
})();
