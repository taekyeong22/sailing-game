// 낚시: 던지고 기다리다가 입질이 오면 당긴다. 화면과 무관한 상태만 다룬다.
const Fishing = (() => {
  // 이름, 흔한 정도, 가장 작은 크기, 가장 큰 크기(cm)
  const FISH = [
    ['고등어', 24, 22, 42], ['전갱이', 20, 15, 30], ['우럭', 15, 20, 45], ['광어', 10, 30, 80], ['오징어', 10, 18, 40],
    ['삼치', 7, 40, 100], ['참돔', 5, 30, 90], ['복어', 4, 15, 35], ['낡은 장화', 4, 24, 28], ['황금 잉어', 1, 50, 70],
  ];
  const BITE = 1.6; // 입질 뒤 당길 수 있는 시간(초)

  const pick = rnd => {
    let r = rnd() * FISH.reduce((s, f) => s + f[1], 0);
    const [name, , lo, hi] = FISH.find(f => (r -= f[1]) < 0) || FISH[0];
    return { name, size: Math.round(lo + rnd() * (hi - lo)) };
  };
  // 상태: wait → bite → (당기면) caught, 놓치면 missed
  const create = (rnd = Math.random) => {
    const s = { state: 'wait', left: 3 + rnd() * 6, fish: null };
    s.tick = dt => {
      if (s.state !== 'wait' && s.state !== 'bite') return s.state;
      s.left -= dt;
      if (s.left <= 0) { if (s.state === 'wait') { s.state = 'bite'; s.left = BITE; } else s.state = 'missed'; }
      return s.state;
    };
    s.pull = () => {
      if (s.state === 'bite') { s.state = 'caught'; s.fish = pick(rnd); } else if (s.state === 'wait') s.state = 'early';
      return s.state;
    };
    return s;
  };
  const record = (book, fish) => {
    const old = book[fish.name] || { n: 0, best: 0 };
    return { ...book, [fish.name]: { n: old.n + 1, best: Math.max(old.best, fish.size) } };
  };
  return { FISH, BITE, pick, create, record };
})();
if (typeof module !== 'undefined') module.exports = Fishing;
