// 낚시: 던지고 기다리다가 입질이 오면 게이지를 맞춰 낚아 올린다. 화면과 무관한 상태만 다룬다.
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
  const NEED = 3, TIME = 12, ZONE = 0.34; // 초록 칸에 머물 시간, 낚아 올릴 수 있는 시간(초), 초록 칸 너비
  const KICK = 0.32; // 한 번 두드릴 때 표시가 튀어 오르는 빠르기

  const pick = rnd => {
    let r = rnd() * FISH.reduce((s, f) => s + f[1], 0);
    const [name, , lo, hi] = FISH.find(f => (r -= f[1]) < 0) || FISH[0];
    return { name, size: Math.round(lo + rnd() * (hi - lo)) };
  };
  // 상태: wait → bite → (초록 칸에 NEED 초 머물면) caught, 시간이 다 되면 missed
  // pos 는 막대의 표시(0~1). 두드릴 때마다 조금 올라가고 가만두면 내려간다.
  const create = (rnd = Math.random) => {
    const s = { state: 'wait', left: 3 + rnd() * 6, fish: null, pos: 0.1, vel: 0, held: 0, zone: 0.25 + rnd() * 0.4 };
    s.inside = () => s.pos >= s.zone && s.pos <= s.zone + ZONE;
    s.tap = () => { if (s.state === 'bite') s.vel = Math.min(0.75, Math.max(0, s.vel) + KICK); };
    s.tick = dt => {
      if (s.state === 'wait') { s.left -= dt; if (s.left <= 0) { s.state = 'bite'; s.left = TIME; } return s.state; }
      if (s.state !== 'bite') return s.state;
      s.left -= dt;
      s.vel = (s.vel - 1.2 * dt) * Math.exp(-3 * dt);
      s.pos += s.vel * dt;
      if (s.pos <= 0 || s.pos >= 1) { s.pos = Math.min(1, Math.max(0, s.pos)); s.vel = 0; }
      s.held = s.inside() ? s.held + dt : 0;
      if (s.held >= NEED - 1e-9) { s.state = 'caught'; s.fish = pick(rnd); } else if (s.left <= 0) s.state = 'missed';
      return s.state;
    };
    return s;
  };
  const record = (book, fish) => {
    const old = book[fish.name] || { n: 0, best: 0 };
    return { ...book, [fish.name]: { n: old.n + 1, best: Math.max(old.best, fish.size) } };
  };
  return { FISH, LOOK, NEED, TIME, ZONE, pick, create, record };
})();
if (typeof module !== 'undefined') module.exports = Fishing;
