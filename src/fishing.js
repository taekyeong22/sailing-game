// 낚시: 던지고 기다리다가 입질이 오면 당긴다. 화면과 무관한 상태만 다룬다.
const Fishing = (() => {
  // 이름, 흔한 정도, 가장 작은 크기, 가장 큰 크기(cm)
  const FISH = [
    ['고등어', 24, 22, 42], ['전갱이', 20, 15, 30], ['우럭', 15, 20, 45], ['광어', 10, 30, 80], ['오징어', 10, 18, 40],
    ['삼치', 7, 40, 100], ['참돔', 5, 30, 90], ['복어', 4, 15, 35], ['낡은 장화', 4, 24, 28],
    ['멸치', 18, 5, 12], ['갈치', 8, 50, 110], ['도다리', 8, 20, 40], ['농어', 6, 35, 90], ['방어', 4, 50, 110], ['연어', 4, 50, 90],
    ['문어', 5, 25, 70], ['꽃게', 7, 10, 22], ['해마', 2, 6, 15], ['해파리', 5, 12, 40], ['가오리', 3, 40, 120], ['참치', 2, 90, 200],
    ['개복치', 1, 80, 220], ['고래상어', 0.4, 300, 600], ['황금 잉어', 1, 50, 70],
  ];
  // 그림: 색, 모양, 무늬
  const LOOK = {
    고등어: ['#6f9fc4', 'n', 'stripe'], 전갱이: ['#9fb8b0', 'n'], 우럭: ['#6d5a4a', 'n', 'dot'], 광어: ['#a08a62', 'flat', 'dot'], 오징어: ['#e8b4a8', 'squid'],
    삼치: ['#7f93a8', 'long', 'dot'], 참돔: ['#e0736a', 'n'], 복어: ['#c9b45a', 'round', 'dot'], '낡은 장화': ['#55463a', 'boot'], '황금 잉어': ['#f2b632', 'n'],
    멸치: ['#a9bccb', 'long'], 갈치: ['#c9d4dc', 'ribbon'], 도다리: ['#8d7a55', 'flat', 'dot'], 농어: ['#5f7d74', 'n'], 방어: ['#4f7fa8', 'n', 'band'], 연어: ['#ef8a6b', 'n'],
    문어: ['#d8605a', 'octo'], 꽃게: ['#d9542f', 'crab'], 해마: ['#f0a93c', 'horse'], 해파리: ['#b9a0e0', 'jelly'], 가오리: ['#8b93a0', 'ray'], 참치: ['#2f567f', 'n', 'band'],
    개복치: ['#9aa6b5', 'sun'], 고래상어: ['#46607d', 'shark', 'dot'],
  };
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
  return { FISH, LOOK, BITE, pick, create, record };
})();
if (typeof module !== 'undefined') module.exports = Fishing;
