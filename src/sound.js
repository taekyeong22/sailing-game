// 파도, 바람, 가락을 모두 그 자리에서 합성한다.
const Sound = (() => {
  let ctx, out, sea, surf, hiss, hull, wind, echo, seaBus, windBus, musicBus, nextWave = 0, on = true;
  // 처음 값(파도 80, 바람 50, 음악 40, 전체 70)이 기준 음량이다.
  const BASE = { sea: 80, wind: 50, music: 40, all: 70 };
  let vol = { ...BASE };
  const level = () => {
    if (!ctx) return;
    const n = ctx.currentTime, set = (g, v) => g.gain.setTargetAtTime(v, n, 0.05);
    set(out, on ? 0.8 * vol.all / BASE.all : 0); set(seaBus, vol.sea / BASE.sea); set(windBus, vol.wind / BASE.wind); set(musicBus, vol.music / BASE.music);
  };
  const SCALE = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
  const noise = (type, f, q, bus = seaBus) => {
    const len = ctx.sampleRate * 5, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0;
    s.connect(fl).connect(g).connect(bus); s.start(); return { g: g.gain, f: fl.frequency };
  };
  // 기타 곡 8개. 마디마다 코드 하나를 뜯고, 그 위에 가락 네 음(0은 쉼)을 얹는다.
  const CHORDS = { C: [48, 55, 60, 64], G: [43, 50, 59, 62], Am: [45, 52, 60, 64], F: [41, 53, 57, 60], Dm: [50, 57, 62, 65], Em: [40, 52, 55, 59], E: [40, 52, 56, 59], D: [50, 57, 62, 66], A: [45, 52, 61, 64], Bm: [47, 54, 59, 62] };
  const song = (name, bar, arp, text) => ({ name, bar, arp, bars: text.split('|').map(s => { const [chord, ...notes] = s.trim().split(/\s+/); return { chord, notes: notes.map(Number) }; }) });
  const SONGS = [
    song('잔물결', 1.8, [0, 1, 2, 3, 2, 1, 2, 1], 'C 76 0 79 76 | G 74 0 71 74 | Am 72 76 81 76 | F 77 0 76 72 | C 76 79 84 79 | G 83 0 79 74 | F 77 81 77 74 | G 74 0 0 0 | C 76 0 79 76 | G 74 0 71 74 | Am 72 76 81 84 | F 81 0 77 76 | C 79 76 72 76 | G 74 71 67 74 | C 72 0 0 0'),
    song('달빛 뱃놀이', 2.2, [0, 2, 3, 2, 1, 2, 3, 2], 'Am 76 0 0 81 | F 77 0 81 0 | C 79 76 0 72 | G 74 0 0 0 | Am 76 0 81 84 | F 81 0 77 0 | E 80 0 76 71 | Am 69 0 0 0 | Dm 74 77 81 0 | Am 72 76 81 0 | E 71 74 80 76 | Am 81 0 0 0'),
    song('섬마을 아침', 1.5, [0, 2, 1, 3, 0, 2, 1, 3], 'G 79 74 79 83 | D 81 0 78 74 | Em 79 76 79 83 | C 84 0 79 76 | G 74 79 83 79 | D 81 78 74 78 | C 76 79 84 79 | D 81 0 0 0 | G 79 74 79 83 | D 81 0 86 81 | Em 83 79 76 79 | C 76 0 79 72 | G 71 74 79 83 | D 81 78 81 74 | G 79 0 0 0'),
    song('모닥불 곁에서', 2.0, [0, 1, 2, 1, 3, 1, 2, 1], 'D 78 0 81 0 | A 76 0 73 0 | Bm 74 78 83 78 | G 79 0 74 0 | D 81 78 74 78 | A 76 81 85 81 | G 83 0 79 74 | A 76 0 0 0 | D 78 0 81 86 | Bm 83 0 78 0 | G 79 83 86 83 | A 85 81 76 73 | D 74 0 0 0'),
    song('갈매기 왈츠', 1.4, [0, 2, 3, 1, 2, 3], 'F 77 0 81 0 | C 79 0 76 0 | Dm 77 81 86 0 | Am 84 0 81 0 | F 81 77 72 0 | C 76 79 84 0 | Dm 81 0 77 74 | C 72 0 0 0 | F 77 81 84 0 | C 84 79 76 0 | Dm 77 0 81 86 | Am 84 81 76 0 | F 77 0 81 77 | C 79 0 76 79 | F 77 0 0 0'),
    song('먼 바다', 2.4, [0, 1, 2, 3, 3, 2, 1, 0], 'Em 71 0 0 76 | C 79 0 76 0 | G 74 0 79 83 | D 81 0 0 0 | Em 83 0 79 76 | C 72 76 79 0 | D 78 0 74 69 | Em 76 0 0 0 | C 79 84 0 79 | G 83 0 79 0 | D 78 81 0 74 | Em 76 0 0 0'),
    song('꽃섬 산책', 1.6, [0, 3, 2, 3, 1, 3, 2, 3], 'C 72 76 79 76 | Am 81 0 76 72 | Dm 74 77 81 77 | G 79 0 74 71 | C 76 0 72 79 | Am 84 81 76 81 | F 81 77 72 77 | G 74 79 83 0 | C 84 0 79 76 | Am 81 0 84 81 | Dm 86 81 77 74 | G 79 74 71 74 | C 72 0 0 0 | F 77 81 77 72 | C 72 0 0 0'),
    song('노을 귀항', 2.1, [0, 2, 1, 2, 3, 2, 1, 2], 'A 76 0 81 85 | E 83 0 80 76 | D 78 81 86 81 | A 85 0 81 0 | Bm 83 78 74 78 | E 80 76 71 76 | A 73 76 81 85 | E 83 0 0 0 | D 86 0 81 78 | A 81 0 76 73 | E 71 76 80 83 | A 81 0 0 0'),
  ];
  // 바로 전 곡은 빼고 고른다.
  const pick = (last, r = Math.random()) => { const i = Math.floor(r * (SONGS.length - (last < 0 ? 0 : 1))); return last >= 0 && i >= last ? i + 1 : i; };
  let tune = -1, at = 0, barAt = 0, heard = -9, timer = null, bus = null;
  // 모닥불: 녹음(퍼블릭 도메인)을 피워 둔 동안 되풀이해 튼다. crackle() 이 끊기면 멈춘다.
  let fireBuf = null, fireLoading = false, fire = null, fireHeard = -9;
  const loadFire = () => {
    if (fireLoading) return;
    fireLoading = true;
    fetch('src/campfire.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(data => new Promise((ok, no) => ctx.decodeAudioData(data, ok, no))).then(b => { fireBuf = b; })
      .catch(() => { setTimeout(() => { fireLoading = false; }, 10000); }); // 못 받으면 잠시 뒤에 다시
  };
  const stopFire = () => {
    if (!fire) return;
    const { s, g, timer: t } = fire; fire = null; clearInterval(t);
    if (ctx) { g.gain.setTargetAtTime(0, ctx.currentTime, 0.15); s.stop(ctx.currentTime + 0.6); }
  };
  // 곡마다 따로 묶어 두었다가, 멈추면 예약해 둔 음까지 함께 끈다.
  const stopSong = () => {
    if (!timer) return;
    clearInterval(timer); timer = null; heard = -9;
    const old = bus; bus = null;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.04); setTimeout(() => old.disconnect(), 3000);
  };
  // 배경음악: 마디를 하나씩 이어 붙이고, 곡이 끝나면 파도 소리만 잠깐 두었다가 다음 곡을 튼다.
  let bgm = null, bgmTune = -1, bgmN = 0, bgmAt = 0;
  const stopBgm = () => {
    bgmAt = 0;
    if (!bgm) return;
    const old = bgm; bgm = null;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.2); setTimeout(() => old.disconnect(), 3000);
  };
  const background = () => {
    if (typeof Music === 'undefined') return;
    const n = ctx.currentTime;
    if (timer) { stopBgm(); return; } // 기타를 치는 동안은 쉰다
    if (!bgmAt) bgmAt = n + 2;
    if (bgmAt > n + 0.5) return;
    if (!bgm || bgmN >= Music.length(bgmTune)) { if (bgm) bgm.disconnect(); bgmTune = Music.pick(bgmTune); bgmN = 0; bgm = ctx.createGain(); bgm.gain.value = 1.6; bgm.connect(musicBus); bgm.connect(echo); }
    const t = Math.max(bgmAt, n + 0.05);
    Music.bar(ctx, bgm, bgmTune, bgmN++, t);
    bgmAt = t + Music.TRACKS[bgmTune].bar;
    // 마지막 마디도 기타를 잡으면 꺼지게, 묶음은 다음 곡을 시작할 때 버린다
    if (bgmN >= Music.length(bgmTune)) bgmAt += 6;
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // 소리의 시계에 맞춰 한 마디씩 이어 붙인다. 기타를 멈추면(strum이 끊기면) 여기서도 멈춘다.
  const play = () => {
    const now = ctx.currentTime;
    if (now - heard > 5) { stopSong(); return; } // 느린 기기에서도 곡이 끊기지 않게 넉넉히
    if (barAt > now + 0.3) return;
    if (tune < 0 || at >= SONGS[tune].bars.length) { tune = pick(tune); at = 0; }
    const s = SONGS[tune], { chord, notes } = s.bars[at++], t = Math.max(barAt, now + 0.05) - now, step = s.bar / s.arp.length;
    s.arp.forEach((n, k) => pluck(hz(CHORDS[chord][n]), t + k * step, k ? 0.06 : 0.09, 1.8, bus));
    notes.forEach((m, k) => { if (m) pluck(hz(m), t + k * s.bar / 4, 0.1, 1.5, bus); });
    barAt = now + t + s.bar;
  };
  const pluck = (f, at = 0, vol = 0.12, len = 2.6, to = null) => {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    for (const [m, v] of [[1, 1], [2, 0.35], [3, 0.12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len / m);
      o.connect(g); if (to) g.connect(to); else { g.connect(musicBus); g.connect(echo); } o.start(t); o.stop(t + len);
    }
  };
  // 파도 한 번: 밀려오며 커지고, 부서지며 거품 소리를 내고, 스르르 빠진다.
  const wave = power => {
    const n = ctx.currentTime, big = (0.6 + Math.random() * 0.4) * power, rise = 1.4 + Math.random() * 1.2;
    surf.g.setTargetAtTime(0.6 * big, n, rise / 3); surf.f.setTargetAtTime(700 + 900 * big, n, rise / 3);
    surf.g.setTargetAtTime(0.02, n + rise, 0.9); surf.f.setTargetAtTime(350, n + rise, 1.1);
    hiss.g.setTargetAtTime(0.12 * big, n + rise - 0.25, 0.14); hiss.g.setTargetAtTime(0.002, n + rise + 0.35, 0.7);
  };
  // 아이폰은 화면을 벗어났다 오면 손을 대야 소리를 다시 켜 주고, 켜졌다고 하면서 멈춰 있기도 한다.
  let away = false, tried = 0, lastT = 0, bound = false, backAt = 0, backT = 0;
  const rebuild = () => {
    stopSong(); stopBgm(); stopFire(); fireLoading = false; ctx.close().catch(() => {}); ctx = null; nextWave = 0; backAt = 0;
    api.start(); away = true; tried = 0; // 새로 만든 것도 시계가 가는지 확인한다
  };
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  const IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // 돌아오자마자는 아직 안 켜질 수 있어서 잠깐 사이를 두고 몇 번 더 깨운다
  const wake = () => [0, 250, 1000, 2500].forEach(ms => setTimeout(() => { if (ctx && !document.hidden && ctx.state !== 'running') ctx.resume().catch(() => {}); }, ms));
  const revive = () => {
    if (!ctx || document.hidden || (!away && ctx.state === 'running')) return;
    const now = performance.now();
    if (tried && ctx.currentTime > lastT && ctx.state === 'running') { away = false; tried = 0; return; }
    // 켜졌다는데 돌아온 뒤로 시계가 멈춰 있거나, 깨워도 안 가면 새로 만든다
    if (ctx.state === 'running' && backAt && now - backAt > 600 && ctx.currentTime === backT) return rebuild();
    if (tried && now - tried > 600) return rebuild();
    if (!tried) { tried = now; lastT = ctx.currentTime; away = true; }
    ctx.resume().catch(() => {});
  };
  const api = {
    start() {
      if (!bound && typeof addEventListener === 'function') { bound = true; ['touchend', 'click', 'keydown'].forEach(e => addEventListener(e, revive, true)); ['pageshow', 'focus'].forEach(e => addEventListener(e, wake)); }
      if (ctx) { ctx.resume().catch(() => {}); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
      [seaBus, windBus, musicBus] = [0, 0, 0].map(() => { const g = ctx.createGain(); g.connect(out); return g; });
      const d = ctx.createDelay(1), fb = ctx.createGain(); echo = ctx.createGain(); echo.gain.value = 0.35; d.delayTime.value = 0.42; fb.gain.value = 0.42;
      echo.connect(d); d.connect(fb).connect(d); d.connect(musicBus);
      sea = noise('lowpass', 420, 0.3);
      surf = noise('lowpass', 500, 0.5); hiss = noise('highpass', 2600, 0.4); hull = noise('bandpass', 1100, 1.2); wind = noise('bandpass', 700, 0.8, windBus);
      level();
    },
    set(v) { on = v; level(); },
    volumes(v) { vol = { ...BASE, ...v }; level(); },
    BASE,
    // 기타 곡(치는 동안 계속 부른다), 모닥불 타는 소리, 입질 알림
    strum() {
      if (!ctx) return;
      heard = ctx.currentTime;
      if (timer) return;
      at = Infinity; barAt = 0; // 새로 잡으면 새 곡
      bus = ctx.createGain(); bus.connect(musicBus); bus.connect(echo);
      timer = setInterval(play, 100); play();
    },
    stopSong,
    newSong: stopSong,
    SONGS, pick,
    crackle() {
      if (!ctx) return;
      fireHeard = ctx.currentTime;
      if (!fireBuf) { loadFire(); return; }
      if (fire) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = fireBuf; s.loop = true;
      g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(1.4, ctx.currentTime + 0.4); s.connect(g).connect(seaBus); s.start();
      fire = { s, g, timer: setInterval(() => { if (ctx.currentTime - fireHeard > 1.5) stopFire(); }, 200) };
    },
    bite() { [8, 8].forEach((i, k) => pluck(SCALE[i], k * 0.14, 0.16, 0.8)); },
    update(t, speed, power) {
      if (!ctx || ctx.state !== 'running') return;
      const n = ctx.currentTime;
      sea.g.setTargetAtTime(0.18 + 0.07 * Math.sin(t * 0.7), n, 0.3);
      // 뱃전을 치는 물소리는 빠를수록 크다.
      hull.g.setTargetAtTime(Math.min(1, speed / 12) * (0.05 + 0.04 * Math.abs(Math.sin(t * 2.3) * Math.sin(t * 3.7))), n, 0.08);
      if (n >= nextWave) { wave(power); nextWave = n + 4.5 + Math.random() * 3.5; } wind.g.setTargetAtTime(0.012 + power * 0.018, n, 0.5); wind.f.setTargetAtTime(500 + power * 400 + Math.sin(t * 0.5) * 120, n, 0.5);
      background();
    },
    // 아이폰은 직접 끈 소리를 손을 대야 다시 켜 줄 수 있어서, 화면을 벗어나면 음량만 0 으로 한다.
    // 다른 기기는 뒤에서 계속 돌지 않게 끈다.
    pause(v) {
      if (!ctx) return;
      away = true; tried = 0; backAt = v ? 0 : performance.now(); backT = ctx.currentTime;
      if (v) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(0, ctx.currentTime); if (!IOS) ctx.suspend().catch(() => {}); }
      else { level(); wake(); }
    },
    // 배가 무언가에 부딪히는 둔탁한 소리
    thud(power = 0.5) {
      if (!ctx || ctx.state !== 'running') return;
      const n = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(130, n); o.frequency.exponentialRampToValueAtTime(45, n + 0.25);
      g.gain.setValueAtTime(0.35 + power * 0.25, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.35);
      o.connect(g).connect(seaBus); o.start(n); o.stop(n + 0.4); wave(0.6 + power * 0.4);
    },
    pickup() { [4, 6, 8].forEach((i, k) => pluck(SCALE[i], k * 0.11, 0.1, 1.6)); },
    arrive() { [0, 2, 4, 5, 7].forEach((i, k) => pluck(SCALE[i], k * 0.17, 0.12, 3)); },
  };
  return api;
})();
if (typeof module !== 'undefined') module.exports = Sound;
