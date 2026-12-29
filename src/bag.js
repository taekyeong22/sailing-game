// 주머니: 가진 물고기와 보물의 갯수, 선물, 주운 보물이 다시 생기는 시간
const Bag = (() => {
  const GEMS = 16, MIN = 10 * 60e3, MAX = 30 * 60e3;
  const count = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const later = (now, rnd) => now + MIN + Math.floor(rnd() * (MAX - MIN));
  // 저장에서 읽는다. 주머니가 없던 저장은 지금까지 잡은 물고기와 주운 보물을 담아 준다.
  const load = (s, { fish, gem, names, now, rnd = Math.random }) => {
    const bag = { fish: {}, gem: Array(GEMS).fill(0) }, back = {};
    if (s && s.bag) {
      for (const n of names) { const c = count(s.bag.fish && s.bag.fish[n]); if (c) bag.fish[n] = c; }
      bag.gem = bag.gem.map((_, i) => count(s.bag.gem && s.bag.gem[i]));
      // 시계를 앞당겼다 되돌려도 30분보다 오래 기다리지 않는다
      for (const [i, t] of Object.entries(s.back || {})) if (+i >= 0 && +i < GEMS && Number.isFinite(t)) back[i] = Math.min(t, now + MAX);
    } else {
      for (const [n, f] of Object.entries(fish)) if (count(f.n)) bag.fish[n] = count(f.n);
      for (const i of gem) { bag.gem[i] = 1; back[i] = later(now, rnd); }
    }
    return { bag, back };
  };
  const empty = () => ({ fish: {}, gem: Array(GEMS).fill(0) });
  const total = (bag, kind) => Object.values(bag[kind]).reduce((a, b) => a + b, 0);
  const addFish = (bag, name) => ({ ...bag, fish: { ...bag.fish, [name]: (bag.fish[name] || 0) + 1 } });
  // 하나를 꺼낸다. 없으면 null.
  const give = (bag, kind, key) => {
    const left = (bag[kind][key] || 0) - 1;
    if (left < 0) return null;
    if (kind === 'gem') return { ...bag, gem: bag.gem.map((c, i) => (i === +key ? left : c)) };
    const fish = { ...bag.fish };
    if (left) fish[key] = left; else delete fish[key];
    return { ...bag, fish };
  };
  // 섬의 보물이 지금 있는가
  const ready = (back, i, now) => !(back[i] > now);
  const pick = (bag, back, i, now, rnd = Math.random) => (ready(back, i, now)
    ? { bag: { ...bag, gem: bag.gem.map((c, k) => (k === i ? c + 1 : c)) }, back: { ...back, [i]: later(now, rnd) } }
    : null);

  // 선물을 받은 주민의 인사
  const GEM_THANKS = [
    '오래된 나침반이네요. 길을 잃지 않겠어요.', '황금 솔방울! 창가에 올려 둘게요.', '복주머니라니, 올해는 좋은 일만 있겠어요.', '이 열쇠는 어느 문에 맞을까요?',
    '무지개 꽃씨네요! 꼭 심어 볼게요.', '따뜻한 수정이네요. 겨울에 끌어안고 잘래요.', '진주가 참 고와요.', '하얀 깃털로 모자를 꾸밀래요.',
    '눈꽃 결정이 녹기 전에 구경해야겠어요.', '대나무 피리! 저녁에 한 곡 불어 줄게요.', '단풍 책갈피를 읽던 곳에 꽂아 둘게요.', '금화라니! 눈이 번쩍 뜨이네요.',
    '모래시계를 보며 천천히 차를 마실게요.', '반딧불 병 덕분에 밤이 환하겠어요.', '푸른 조약돌이 물빛을 닮았어요.', '돌 조각상이 집을 지켜 주겠네요.',
  ];
  const thanks = (kind, key) => {
    if (kind === 'gem') return `${GEM_THANKS[key]} 고마워요 💛`;
    if (key === '낡은 장화') return '장화라니… 화분으로 써야겠어요. 고마워요 😄';
    const last = key.charCodeAt(key.length - 1) - 0xac00, end = last >= 0 && last % 28 ? '이네' : '네';
    return `싱싱한 ${key}${end}! 오늘 저녁은 든든하겠어요. 고마워요 💛`;
  };
  return { MIN, MAX, load, empty, total, addFish, give, ready, pick, thanks };
})();
if (typeof module !== 'undefined') module.exports = Bag;
