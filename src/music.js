// 배경음악 6곡. 모두 그 자리에서 합성한다.
const Music = (() => {
  // 마디마다 코드 하나와 가락 (마디를 고르게 나눈 음, 0은 쉼)
  const C = { C: [48, 55, 64], Cm7: [48, 55, 63], G: [43, 55, 62], Am: [45, 57, 64], F: [41, 57, 60], Fm: [41, 56, 60], Dm: [50, 57, 65], Em: [40, 55, 59], D: [38, 54, 62], A: [45, 57, 61], Bm: [47, 54, 62], E: [40, 56, 59], Bb: [46, 53, 62], Eb: [39, 55, 58], Ab: [44, 56, 60] };
  const song = (name, bar, lead, comp, text) => ({ name, bar, lead, comp, bars: text.split('|').map(s => { const [chord, ...n] = s.trim().split(/\s+/); return { chord, notes: n.map(Number) }; }) });
  const TRACKS = [
    song('잔잔한 물결', 3.6, 'harp', 'wave', 'C 76 0 0 79 0 0 | Am 76 0 0 72 0 0 | F 77 0 81 0 79 0 | G 74 0 0 0 0 0 | C 76 0 0 79 0 0 | Em 83 0 0 79 0 0 | F 81 0 77 0 74 0 | C 72 0 0 0 0 0'),
    song('햇살 산책', 2.4, 'marimba', 'bounce', 'C 72 0 76 79 0 76 74 0 | G 74 0 71 74 0 79 0 0 | Am 76 0 72 76 0 81 79 0 | F 77 0 76 74 72 0 0 0 | C 72 0 76 79 0 84 83 0 | G 79 0 74 79 0 83 0 0 | F 81 0 77 0 76 0 74 0 | C 72 0 0 0 0 0 0 0'),
    song('별이 뜨는 밤', 4.8, 'bell', 'pad', 'Am 81 0 0 76 | F 77 0 0 0 | C 79 0 76 0 | G 74 0 0 0 | Am 84 0 0 81 | Dm 77 0 74 0 | E 76 0 0 71 | Am 69 0 0 0'),
    song('바람이 부는 길', 3.2, 'flute', 'pad', 'D 74 78 81 0 | A 76 0 73 0 | Bm 74 78 83 81 | G 79 0 0 0 | D 81 0 78 74 | A 76 81 85 0 | G 83 81 79 76 | D 74 0 0 0'),
    song('작은 오르골', 3.0, 'box', 'arp', 'F 84 81 77 81 84 89 | C 88 84 79 0 76 0 | Dm 86 81 77 81 86 0 | Am 84 0 81 0 76 0 | Bb 82 86 89 86 82 0 | F 81 0 84 0 77 0 | C 79 82 84 88 84 0 | F 89 0 0 0 0 0'),
    song('노을 지는 항구', 4.0, 'keys', 'roll', 'Eb 79 0 75 82 | Cm7 79 0 0 75 | Ab 80 0 84 82 | Bb 77 0 0 0 | Eb 79 82 87 0 | Cm7 86 0 82 79 | Fm 80 77 72 74 | Eb 75 0 0 0'),
  ];
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // 음색: [배음, 세기] 목록, 올라오는 시간, 꼬리 길이, 음량
  const TONE = {
    harp: { p: [[1, 1], [2, 0.18]], a: 0.02, d: 2.6, v: 0.10 }, marimba: { p: [[1, 1], [4, 0.08]], a: 0.008, d: 0.9, v: 0.13 },
    bell: { p: [[1, 1], [2.76, 0.07]], a: 0.015, d: 4.2, v: 0.08 }, flute: { p: [[1, 1], [2, 0.08]], a: 0.18, d: 1.3, v: 0.08, hold: 0.7, vib: 5 },
    box: { p: [[1, 1], [3, 0.1]], a: 0.005, d: 1.8, v: 0.06 }, keys: { p: [[1, 1], [2, 0.22], [3, 0.06]], a: 0.015, d: 2.4, v: 0.09 },
    pad: { p: [[1, 1], [1.004, 0.8]], a: 1.2, d: 1.8, v: 0.022, hold: 1 }, bass: { p: [[1, 1]], a: 0.06, d: 2.2, v: 0.09 },
  };
  const note = (ctx, to, name, m, t, len = 0) => {
    const k = TONE[name];
    for (const [mul, v] of k.p) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = hz(m) * mul;
      const top = k.v * v, held = k.hold ? len * k.hold : 0, end = t + k.a + held + k.d / Math.sqrt(mul);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(top, t + k.a);
      if (held) g.gain.setValueAtTime(top, t + k.a + held);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g).connect(to); o.start(t); o.stop(end + 0.05);
      if (k.vib) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = k.vib; a.gain.value = hz(m) * 0.006; l.connect(a).connect(o.frequency); l.start(t + 0.25); l.stop(end); }
    }
  };
  // 반주: 마디 하나
  const COMP = {
    wave: (p, c, t, L) => { note(p.ctx, p.to, 'bass', c[0], t); [0, 1, 2, 1, 2, 1].forEach((n, k) => note(p.ctx, p.to, 'harp', c[n] + (k > 2 ? 12 : 0), t + k * L / 6)); },
    bounce: (p, c, t, L) => { [0, 0.5].forEach(x => note(p.ctx, p.to, 'bass', c[0], t + x * L)); [0.25, 0.75].forEach(x => [c[1], c[2]].forEach(m => note(p.ctx, p.to, 'marimba', m, t + x * L))); },
    pad: (p, c, t, L) => { note(p.ctx, p.to, 'bass', c[0], t); c.forEach(m => note(p.ctx, p.to, 'pad', m + 12, t, L)); },
    arp: (p, c, t, L) => { note(p.ctx, p.to, 'bass', c[0], t); [1, 2, 1].forEach((n, k) => note(p.ctx, p.to, 'box', c[n] + 12, t + (k + 0.5) * L / 3.5)); },
    roll: (p, c, t, L) => { note(p.ctx, p.to, 'bass', c[0], t); c.forEach((m, k) => note(p.ctx, p.to, 'keys', m + 12, t + k * 0.07)); [c[1], c[2]].forEach(m => note(p.ctx, p.to, 'keys', m + 12, t + L / 2)); },
  };
  const bar = (ctx, to, i, n, t) => {
    const s = TRACKS[i], { chord, notes } = s.bars[n % s.bars.length];
    COMP[s.comp]({ ctx, to }, C[chord], t, s.bar);
    notes.forEach((m, k) => { if (m) note(ctx, to, s.lead, m, t + k * s.bar / notes.length, s.bar / notes.length); });
  };
  // 바로 전 곡은 빼고 고른다. 한 곡은 80초 안팎이 되게 되풀이한다.
  const pick = (last, r = Math.random()) => { const i = Math.floor(r * (TRACKS.length - (last < 0 ? 0 : 1))); return last >= 0 && i >= last ? i + 1 : i; };
  const length = i => Math.max(1, Math.round(80 / (TRACKS[i].bar * TRACKS[i].bars.length))) * TRACKS[i].bars.length;
  return { TRACKS, CHORDS: C, bar, pick, length };
})();
if (typeof module !== 'undefined') module.exports = Music;
