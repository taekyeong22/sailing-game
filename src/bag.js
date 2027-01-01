// 주머니: 가진 물고기, 보물, 섬 특산물의 갯수, 선물, 주운 것이 다시 생기는 시간
const Bag = (() => {
  const GEMS = 32, LOOTS = 9, MIN = 10 * 60e3, MAX = 30 * 60e3, GROW_MIN = 5 * 60e3, GROW_MAX = 20 * 60e3;
  // 배에서 파는 물건. ship: 상인선 0, 해적선 1, 어선 2, 꽃배 3, 서커스배 4, 과일배 5, 찻배 6, 악단배 7. 같은 slot 은 하나만 착용한다.
  const ITEMS = [
    ['scarf', '비단 목도리', '🧣', 0, 'neck', 60, '뱃사공'], ['lantern', '청사초롱', '🏮', 0, 'light', 80, '배'], ['bell', '방울 목걸이', '🔔', 0, 'petNeck', 50, '동물'],
    ['pirateHat', '해적 모자', '🏴‍☠️', 1, 'hat', 70, '뱃사공'], ['skullFlag', '해골 깃발', '☠️', 1, 'flag', 90, '배'], ['eyepatch', '안대', '⚫', 1, 'petFace', 40, '동물'],
    ['rainHat', '우비 모자', '🧢', 2, 'hat', 40, '뱃사공'], ['buoy', '부표 장식', '🛟', 2, 'side', 50, '배'], ['goggles', '물안경', '🥽', 2, 'petFace', 45, '동물'],
    ['wreath', '화관', '💐', 3, 'hat', 55, '뱃사공'], ['flowers', '꽃 장식', '🌷', 3, 'bed', 70, '배'], ['ribbon', '리본', '🎀', 3, 'petNeck', 35, '동물'],
    ['topHat', '마술사 모자', '🎩', 4, 'hat', 90, '뱃사공'], ['rainbowSail', '알록달록 돛', '🌈', 4, 'sail', 120, '배'], ['clownHat', '광대 모자', '🥳', 4, 'petHat', 50, '동물'],
    ['fruitHat', '과일 모자', '🍎', 5, 'hat', 60, '뱃사공'], ['fruitBasket', '과일 바구니', '🧺', 5, 'basket', 75, '배'], ['berryHat', '딸기 모자', '🍓', 5, 'petHat', 45, '동물'],
    ['teaHat', '찻잎 삿갓', '🍵', 6, 'hat', 50, '뱃사공'], ['chime', '풍경', '🎐', 6, 'chime', 65, '배'], ['leafNeck', '찻잎 목걸이', '🌿', 6, 'petNeck', 40, '동물'],
    ['featherHat', '깃털 모자', '🪶', 7, 'hat', 80, '뱃사공'], ['bunting', '종이 깃발 줄', '🎏', 7, 'bunting', 95, '배'], ['headset', '헤드폰', '🎧', 7, 'petEar', 55, '동물'],
    ['cape', '비단 망토', '🧥', 0, 'back', 110, '뱃사공'], ['blueSail', '쪽빛 돛', '⛵', 0, 'sail', 130, '배'], ['vest', '비단 조끼', '🦺', 0, 'petBack', 65, '동물'],
    ['bandana', '붉은 두건', '🟥', 1, 'hat', 45, '뱃사공'], ['cannon', '뱃머리 대포', '💣', 1, 'bow', 120, '배'], ['petPirate', '꼬마 해적 모자', '🏴', 1, 'petHat', 55, '동물'],
    ['creel', '생선 지게', '🐟', 2, 'back', 55, '뱃사공'], ['traps', '통발과 유리 부표', '🦀', 2, 'cargo', 70, '배'], ['fishNeck', '물고기 목걸이', '🐠', 2, 'petNeck', 40, '동물'],
    ['lei', '꽃 목걸이', '🌺', 3, 'neck', 50, '뱃사공'], ['pinkSail', '벚꽃 돛', '🌸', 3, 'sail', 130, '배'], ['wings', '나비 날개', '🦋', 3, 'petBack', 85, '동물'],
    ['redNose', '빨간 코', '🔴', 4, 'face', 30, '뱃사공'], ['balloons', '풍선 다발', '🎈', 4, 'balloon', 75, '배'], ['ruff', '광대 목깃', '🤡', 4, 'petNeck', 45, '동물'],
    ['melonBag', '수박 배낭', '🍉', 5, 'back', 70, '뱃사공'], ['palmPot', '야자 화분', '🌴', 5, 'pot', 80, '배'], ['bananaHat', '바나나 모자', '🍌', 5, 'petHat', 45, '동물'],
    ['strawCoat', '도롱이', '🌾', 6, 'back', 65, '뱃사공'], ['teaTable', '찻상', '🫖', 6, 'cargo', 85, '배'], ['cupHat', '찻잔 모자', '☕', 6, 'petHat', 50, '동물'],
    ['backGuitar', '등에 멘 기타', '🎸', 7, 'back', 100, '뱃사공'], ['drum', '큰북', '🥁', 7, 'pot', 90, '배'], ['starGlasses', '별 안경', '⭐', 7, 'petFace', 55, '동물'],
  ].map(([id, name, icon, ship, slot, price, who]) => ({ id, name, icon, ship, slot, price, who }));
  const item = id => ITEMS.find(o => o.id === id);
  const FISH_PRICE = { 고등어: 5, 전갱이: 4, 우럭: 6, 광어: 9, 오징어: 8, 삼치: 12, 참돔: 16, 복어: 18, '낡은 장화': 1, 멸치: 2, 갈치: 11, 도다리: 10, 농어: 12, 방어: 18, 연어: 18,
    문어: 15, 꽃게: 9, 해마: 30, 해파리: 12, 가오리: 24, 참치: 40, 개복치: 60, 고래상어: 150, '황금 잉어': 80 };
  // 상인선은 보물을, 어선은 물고기를, 꽃배는 섬 특산물을 1.5배로 산다
  const BEST = { gem: 0, fish: 2, local: 3, rare: 3, loot: 0 };
  const price = (kind, key, ship) => Math.ceil((kind === 'gem' ? 30 : kind === 'local' ? 12 : kind === 'rare' ? 15 : kind === 'loot' ? 40 : FISH_PRICE[key] || 3) * (BEST[kind] === ship ? 1.5 : 1));
  // 하나를 판다
  const sell = (purse, kind, key, ship) => {
    const bag = give(purse.bag, kind, key);
    return bag && { bag, coin: purse.coin + price(kind, key, ship) };
  };
  const buy = (purse, id) => {
    const o = item(id);
    return o && !purse.own.includes(id) && purse.coin >= o.price ? { coin: purse.coin - o.price, own: [...purse.own, id] } : null;
  };
  // 입거나 벗는다
  const toggle = (own, wear, id) => {
    if (wear.includes(id)) return wear.filter(w => w !== id);
    return own.includes(id) ? [...wear.filter(w => item(w).slot !== item(id).slot), id] : wear;
  };
  // 동전, 산 것, 착용을 저장에서 읽는다
  const shop = s => {
    const own = [...new Set(Array.isArray(s && s.own) ? s.own : [])].filter(item);
    let wear = [];
    for (const id of Array.isArray(s && s.wear) ? s.wear : []) if (own.includes(id) && !wear.includes(id)) wear = toggle(own, wear, id);
    return { coin: count(s && s.coin), own, wear };
  };
  const count = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const later = (now, rnd, min = MIN, max = MAX) => now + min + Math.floor(rnd() * (max - min));
  const none = () => Array(GEMS).fill(0);
  // 저장에서 읽는다. 주머니가 없던 저장은 지금까지 잡은 물고기와 주운 보물을 담아 준다.
  const load = (s, { fish, gem, names, now, rnd = Math.random }) => {
    const bag = empty(), back = {}, grow = {};
    if (s && s.bag) {
      for (const n of names) { const c = count(s.bag.fish && s.bag.fish[n]); if (c) bag.fish[n] = c; }
      bag.gem = bag.gem.map((_, i) => count(s.bag.gem && s.bag.gem[i]));
      bag.local = bag.local.map((_, i) => count(s.bag.local && s.bag.local[i]));
      bag.rare = bag.rare.map((_, i) => count(s.bag.rare && s.bag.rare[i]));
      bag.loot = bag.loot.map((_, i) => count(s.bag.loot && s.bag.loot[i]));
      for (const [i, t] of Object.entries(s.grow || {})) if (+i >= 0 && +i < GEMS && Number.isFinite(t)) grow[i] = Math.min(t, now + GROW_MAX);
      // 시계를 앞당겼다 되돌려도 30분보다 오래 기다리지 않는다
      for (const [i, t] of Object.entries(s.back || {})) if (+i >= 0 && +i < GEMS && Number.isFinite(t)) back[i] = Math.min(t, now + MAX);
    } else {
      for (const [n, f] of Object.entries(fish)) if (count(f.n)) bag.fish[n] = count(f.n);
      for (const i of gem) { bag.gem[i] = 1; back[i] = later(now, rnd); }
    }
    return { bag, back, grow, ...shop(s), deco: shelf(s && s.deco, bag) };
  };
  // 답례 선물과 지도의 보물은 배에 합쳐서 DECO 개까지 올린다. 가진 것만, 다 팔면 내려간다.
  // 번호 0~31 은 답례 선물, GEMS 부터는 보물
  const DECO = 3;
  const shelf = (deco, bag) => [...new Set(Array.isArray(deco) ? deco : [])].filter(i => (i >= GEMS ? bag.loot[i - GEMS] : bag.rare[i]) > 0).slice(0, DECO);
  const decorate = (deco, bag, i) => (deco.includes(i) ? deco.filter(d => d !== i) : shelf([...deco, i], bag));
  const empty = () => ({ fish: {}, gem: none(), local: none(), rare: none(), loot: Array(LOOTS).fill(0) }); // loot: 보물지도의 보물 (treasure.js)
  // 한 섬 주민에게 REPAY 번 선물할 때마다 그 섬의 답례 선물(bag.rare, keepsakes.js)을 받는다
  const REPAY = 3;
  const repay = (bag, given, i) => {
    const n = count(given[i]) + 1, back = n % REPAY === 0;
    return { given: { ...given, [i]: n }, back, bag: back ? { ...bag, rare: bag.rare.map((c, k) => (k === i ? c + 1 : c)) } : bag };
  };
  const gifts = s => { const out = {}; for (const [i, n] of Object.entries((s && s.given) || {})) if (+i >= 0 && +i < GEMS && count(n)) out[i] = count(n); return out; };
  const total = (bag, kind) => Object.values(bag[kind]).reduce((a, b) => a + b, 0);
  const addFish = (bag, name) => ({ ...bag, fish: { ...bag.fish, [name]: (bag.fish[name] || 0) + 1 } });
  // 하나를 꺼낸다. 없으면 null.
  const give = (bag, kind, key) => {
    const left = (bag[kind][key] || 0) - 1;
    if (left < 0) return null;
    if (kind !== 'fish') return { ...bag, [kind]: bag[kind].map((c, i) => (i === +key ? left : c)) };
    const fish = { ...bag.fish };
    if (left) fish[key] = left; else delete fish[key];
    return { ...bag, fish };
  };
  // 섬의 보물이 지금 있는가
  const ready = (back, i, now) => !(back[i] > now);
  const pick = (bag, back, i, now, rnd = Math.random) => (ready(back, i, now)
    ? { bag: { ...bag, gem: bag.gem.map((c, k) => (k === i ? c + 1 : c)) }, back: { ...back, [i]: later(now, rnd) } }
    : null);

  // 특산물을 줍는다. 다시 생기기 전이면 null.
  const gather = (bag, grow, i, now, rnd = Math.random) => (ready(grow, i, now)
    ? { bag: { ...bag, local: bag.local.map((c, k) => (k === i ? c + 1 : c)) }, grow: { ...grow, [i]: later(now, rnd, GROW_MIN, GROW_MAX) } }
    : null);

  // 선물을 받은 주민의 인사
  const GEM_THANKS = [
    '오래된 나침반이네요. 길을 잃지 않겠어요.', '황금 솔방울! 창가에 올려 둘게요.', '복주머니라니, 올해는 좋은 일만 있겠어요.', '이 열쇠는 어느 문에 맞을까요?',
    '무지개 꽃씨네요! 꼭 심어 볼게요.', '따뜻한 수정이네요. 겨울에 끌어안고 잘래요.', '진주가 참 고와요.', '하얀 깃털로 모자를 꾸밀래요.',
    '눈꽃 결정이 녹기 전에 구경해야겠어요.', '대나무 피리! 저녁에 한 곡 불어 줄게요.', '단풍 책갈피를 읽던 곳에 꽂아 둘게요.', '금화라니! 눈이 번쩍 뜨이네요.',
    '모래시계를 보며 천천히 차를 마실게요.', '반딧불 병 덕분에 밤이 환하겠어요.', '푸른 조약돌이 물빛을 닮았어요.', '돌 조각상이 집을 지켜 주겠네요.',
    '별사탕 병이라니! 하나씩 아껴 먹을게요.', '별 조각은 머리맡에 두고 잘래요.', '금 태엽이네요. 멈춘 시계를 고칠 수 있겠어요.', '온천 달걀, 아직 따끈해요.',
    '바람개비를 문 앞에 꽂아 둘게요.', '산호 빛이 참 고와요.', '마법 책이라니, 밤새 읽게 생겼어요.', '연꽃 등불로 마당이 환해지겠어요.',
    '오로라 구슬! 밤마다 들여다볼게요.', '반딧불 초롱을 처마에 걸어 둘게요.', '작은 청동 종, 손님이 오면 흔들게요.', '분홍 소금 결정이 보석 같아요.',
    '노래하는 수정이라니, 귀 기울여 볼게요.', '물빛 진주가 바다를 담았네요.', '소원 등에 당신 안녕을 빌게요.', '등딱지 조각, 오래오래 간직할게요.',
  ];
  const ne = word => { const c = word.charCodeAt(word.length - 1) - 0xac00; return c >= 0 && c % 28 ? '이네' : '네'; };
  const thanks = (kind, key, name) => {
    if (kind === 'local') return `이 귀한 ${name}! 고마워요, 소중히 받을게요 💛`;
    if (kind === 'loot') return `이렇게 귀한 ${name}! 정말 받아도 돼요? 고마워요 💛`;
    if (kind === 'gem') return `${GEM_THANKS[key]} 고마워요 💛`;
    if (key === '낡은 장화') return '장화라니… 화분으로 써야겠어요. 고마워요 😄';
    return `싱싱한 ${key}${ne(key)}! 오늘 저녁은 든든하겠어요. 고마워요 💛`;
  };
  return { MIN, MAX, GROW_MIN, GROW_MAX, gather, ITEMS, item, price, sell, buy, toggle, load, empty, total, addFish, give, ready, pick, thanks, REPAY, repay, gifts, DECO, GEMS, shelf, decorate };
})();
if (typeof module !== 'undefined') module.exports = Bag;
