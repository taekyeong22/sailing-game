// 파도, 바람, 가락을 모두 그 자리에서 합성한다.
const Sound = (() => {
  let ctx, out, sea, surf, hiss, hull, wind, echo, next = 0, nextWave = 0, on = true;
  const SCALE = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
  const noise = (type, f, q) => {
    const len = ctx.sampleRate * 5, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0;
    s.connect(fl).connect(g).connect(out); s.start(); return { g: g.gain, f: fl.frequency };
  };
  const pluck = (f, at = 0, vol = 0.12, len = 2.6) => {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    for (const [m, v] of [[1, 1], [2, 0.35], [3, 0.12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len / m);
      o.connect(g); g.connect(out); g.connect(echo); o.start(t); o.stop(t + len);
    }
  };
  // 파도 한 번: 밀려오며 커지고, 부서지며 거품 소리를 내고, 스르르 빠진다.
  const wave = power => {
    const n = ctx.currentTime, big = (0.6 + Math.random() * 0.4) * power, rise = 1.4 + Math.random() * 1.2;
    surf.g.setTargetAtTime(0.6 * big, n, rise / 3); surf.f.setTargetAtTime(700 + 900 * big, n, rise / 3);
    surf.g.setTargetAtTime(0.02, n + rise, 0.9); surf.f.setTargetAtTime(350, n + rise, 1.1);
    hiss.g.setTargetAtTime(0.12 * big, n + rise - 0.25, 0.14); hiss.g.setTargetAtTime(0.002, n + rise + 0.35, 0.7);
  };
  return {
    start() {
      if (ctx) { ctx.resume().catch(() => {}); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); out = ctx.createGain(); out.gain.value = on ? 0.8 : 0; out.connect(ctx.destination);
      const d = ctx.createDelay(1), fb = ctx.createGain(); echo = ctx.createGain(); echo.gain.value = 0.35; d.delayTime.value = 0.42; fb.gain.value = 0.42;
      echo.connect(d); d.connect(fb).connect(d); d.connect(out);
      sea = noise('lowpass', 420, 0.3);
      surf = noise('lowpass', 500, 0.5); hiss = noise('highpass', 2600, 0.4); hull = noise('bandpass', 1100, 1.2); wind = noise('bandpass', 700, 0.8);
    },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? 0.8 : 0, ctx.currentTime, 0.1); },
    update(t, speed, power) {
      if (!ctx) return;
      const n = ctx.currentTime;
      sea.g.setTargetAtTime(0.18 + 0.07 * Math.sin(t * 0.7), n, 0.3);
      // 뱃전을 치는 물소리는 빠를수록 크다.
      hull.g.setTargetAtTime(Math.min(1, speed / 12) * (0.05 + 0.04 * Math.abs(Math.sin(t * 2.3) * Math.sin(t * 3.7))), n, 0.08);
      if (n >= nextWave) { wave(power); nextWave = n + 4.5 + Math.random() * 3.5; } wind.g.setTargetAtTime(0.012 + power * 0.018, n, 0.5); wind.f.setTargetAtTime(500 + power * 400 + Math.sin(t * 0.5) * 120, n, 0.5);
      if (t > next) { const i = Math.floor(Math.random() * 7); pluck(SCALE[i], 0, 0.05); if (Math.random() < 0.5) pluck(SCALE[i + 2], 0.42, 0.035); next = t + 2 + Math.random() * 3.5; }
    },
    pause(v) { if (ctx) (v ? ctx.suspend() : ctx.resume()).catch(() => {}); },
    pickup() { [4, 6, 8].forEach((i, k) => pluck(SCALE[i], k * 0.11, 0.1, 1.6)); },
    arrive() { [0, 2, 4, 5, 7].forEach((i, k) => pluck(SCALE[i], k * 0.17, 0.12, 3)); },
  };
})();
