// 항해 물리: 파도, 바람, 돛. 화면과 무관한 순수 함수만 둔다.
const Sim = (() => {
  // 방향 x, 방향 z, 파장, 진폭, 속도. 바다 셰이더도 이 값을 그대로 쓴다.
  const WAVES = [
    [0.8, 0.6, 62, 0.85, 7.5],
    [-0.45, 0.89, 39, 0.45, 6.2],
    [0.97, -0.24, 24, 0.24, 5.0],
    [-0.7, -0.71, 15, 0.11, 4.0],
  ].map(([x, z, len, amp, v]) => ({ x, z, k: 2 * Math.PI / len, amp, w: v * 2 * Math.PI / len }));

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  const waveHeight = (x, z, t, amp = 1) =>
    WAVES.reduce((s, w) => s + w.amp * Math.sin((x * w.x + z * w.z) * w.k + t * w.w), 0) * amp;

  // 바람은 천천히 방향과 세기가 바뀐다. angle은 바람이 "불어 가는" 방향이다.
  const windAt = t => ({
    angle: 0.5 + Math.sin(t * 0.011) * 1.1 + Math.sin(t * 0.027 + 1) * 0.45,
    power: 0.8 + Math.sin(t * 0.045) * 0.14 + Math.sin(t * 0.13 + 2) * 0.06,
  });

  // rel: 뱃머리에서 본 바람 방향. 0이면 뒤바람, ±π면 맞바람.
  const sailForce = rel => {
    const off = Math.PI - Math.abs(wrap(rel)); // 맞바람에서 벗어난 각
    const drive = smooth(0.35, 1.35, off);
    return lerp(0.14, 1, drive) * lerp(1, 0.8, smooth(2.2, Math.PI, off));
  };
  const windName = rel => {
    const off = Math.PI - Math.abs(wrap(rel));
    return off < 0.7 ? '맞바람' : off < 1.25 ? '앞 옆바람' : off < 2.1 ? '옆바람' : off < 2.75 ? '뒤 옆바람' : '뒤바람';
  };

  // 돛 방향(각). null이면 자동. 손으로 돌려 바람에 잘 맞추면 자동보다 빠르고, 맞바람도 거슬러 간다.
  const MAX_TRIM = 1.4;
  // 가장 좋은 각: 돛의 볼록한 면이 바람이 불어 가는 쪽(나침반의 파란 화살표)을 향할 때다
  const idealTrim = rel => (Math.sin(rel) >= 0 ? 1 : -1) * clamp(Math.abs(wrap(rel)) - Math.PI / 2, -MAX_TRIM, MAX_TRIM);
  // 바로 뒤바람과 바로 맞바람에서는 어느 쪽으로 돌려도 같다
  const trimMatch = (trim, rel) => {
    const best = idealTrim(rel), off = Math.abs(trim - best), other = Math.abs(trim + best);
    const a = Math.abs(wrap(rel)), sided = smooth(0.2, 0.6, a) * (1 - smooth(Math.PI - 0.6, Math.PI - 0.2, a));
    return 1 - smooth(0.2, 0.75, lerp(Math.min(off, other), off, sided));
  };
  const drive = (rel, trim) => {
    const auto = sailForce(rel);
    // 손으로 돌린 돛은 어느 각도여도 나아가고, 잘 맞출수록 빨라진다
    return trim == null ? auto : lerp(Math.max(auto * 0.9, 0.45), Math.max(auto, 0.5) * 1.25, trimMatch(trim, rel));
  };

  const MAX_SPEED = 15;
  // boat: {x, z, heading, speed, turn, sail}, input: {steer: -1 왼쪽..1 오른쪽, sail: -1..1}
  const step = (b, input, wind, dt) => {
    b.sail = clamp(b.sail + input.sail * dt * 0.7, 0, 1);
    const target = MAX_SPEED * wind.power * b.sail * drive(wind.angle - b.heading, b.trim);
    b.speed += (target - b.speed) * (1 - Math.exp(-dt * (target > b.speed ? 0.5 : 0.35)));
    // 돛을 내려도 노를 젓듯 천천히는 돌 수 있다.
    const rate = 0.32 + 0.4 * clamp(b.speed / 9, 0, 1);
    b.turn += (input.steer * rate - b.turn) * (1 - Math.exp(-dt * 2.6));
    b.heading = wrap(b.heading - b.turn * dt);
    b.x += (Math.sin(b.heading) * b.speed + Math.sin(wind.angle) * 0.35) * dt;
    b.z += (Math.cos(b.heading) * b.speed + Math.cos(wind.angle) * 0.35) * dt;
    return b;
  };

  return { WAVES, MAX_SPEED, clamp, lerp, smooth, wrap, waveHeight, windAt, sailForce, windName, MAX_TRIM, idealTrim, trimMatch, drive, step };
})();
if (typeof module !== 'undefined') module.exports = Sim;
