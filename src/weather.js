// 실제 날씨와 시각. 날씨는 Open-Meteo(CC BY 4.0, 비상업용 무료), 낮밤은 기기 시계.
const Weather = (() => {
  const PLACES = [['daegu', '대구', 35.87, 128.60], ['seoul', '서울', 37.57, 126.98], ['busan', '부산', 35.18, 129.08], ['incheon', '인천', 37.46, 126.70],
    ['daejeon', '대전', 36.35, 127.38], ['gwangju', '광주', 35.16, 126.85], ['jeju', '제주', 33.50, 126.53]].map(([id, name, lat, lon]) => ({ id, name, lat, lon }));
  const KEY = 'dotdanbae-weather', EVERY = 15 * 60000, STALE = 3 * 3600000;

  // 기기 시각을 게임의 하루(0~1, 0.25 = 6시)로
  const dayOf = d => (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) / 86400;

  // WMO 날씨 코드 → 화면에 쓰는 값
  const look = code => {
    const L = (label, emoji, cloud = 0, rough = 0, fall = null, fog = 0) => ({ label, emoji, cloud, rough, fall, fog });
    if (code === 0 || code === 1) return L('맑음', '☀️');
    if (code === 2) return L('구름 조금', '⛅', 0.25);
    if (code === 3) return L('흐림', '☁️', 0.65, 0.2);
    if (code === 45 || code === 48) return L('안개', '🌫️', 0.7, 0, null, 1);
    if ([51, 53, 55, 56, 57].includes(code)) return L('이슬비', '🌧️', 0.7, 0.3, 'rain');
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return L('비', '🌧️', 0.85, 0.6, 'rain');
    if ([71, 73, 75, 77, 85, 86].includes(code)) return L('눈', '🌨️', 0.6, 0.1, 'snow');
    if ([95, 96, 99].includes(code)) return L('뇌우', '⛈️', 1, 1, 'rain');
    return null;
  };

  const url = p => `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code`;
  const parse = data => {
    const c = data && data.current;
    return c && Number.isFinite(c.temperature_2m) && look(c.weather_code) ? { code: c.weather_code, temp: c.temperature_2m } : null;
  };

  // 지역 선택과 주기적 갱신. 저장은 게임 기록과 따로 둔다.
  const create = onChange => {
    let place = PLACES[0], snap = null, tried = 0, serial = 0, asked = 0, loading = false;
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.id === 'current' && Number.isFinite(s.lat) && Number.isFinite(s.lon)) place = { id: 'current', name: '현재 위치', lat: s.lat, lon: s.lon };
      else if (s) place = PLACES.find(p => p.id === s.id) || place;
    } catch {}
    const state = () => ({ place, loading, snap: snap && Date.now() - snap.at < STALE ? snap : null });
    const refresh = async () => {
      const n = ++serial, c = new AbortController(), timer = setTimeout(() => c.abort(), 12000);
      tried = Date.now(); loading = true; onChange(state());
      let ok = false;
      try {
        const r = await fetch(url(place), { signal: c.signal, cache: 'no-store' });
        const got = r.ok ? parse(await r.json()) : null;
        if (got && n === serial) { snap = { ...got, at: Date.now() }; ok = true; }
      } catch {}
      clearTimeout(timer);
      // 실패하면 1분 뒤에 다시 시도한다
      if (n === serial) { loading = false; if (!ok) tried = Date.now() - EVERY + 60000; onChange(state()); }
    };
    const use = p => { asked++; place = p; snap = null; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} refresh(); };
    const tick = () => { if (!document.hidden && Date.now() - tried >= EVERY) refresh(); };
    addEventListener('online', refresh);
    setInterval(tick, 15000); document.addEventListener('visibilitychange', tick);
    return {
      state, refresh, use,
      // 대략적인 좌표(소수 첫째 자리)만 보낸다
      locate(fail) {
        if (!navigator.geolocation) return fail();
        const n = ++asked;
        navigator.geolocation.getCurrentPosition(p => { if (n === asked) use({ id: 'current', name: '현재 위치', lat: +p.coords.latitude.toFixed(1), lon: +p.coords.longitude.toFixed(1) }); }, () => { if (n === asked) fail(); }, { timeout: 10000 });
      },
    };
  };

  // 비와 눈. center 둘레 50m 상자 안에서 떨어진다.
  const makeFall = scene => {
    const T = THREE, W = 50, H = 24, kinds = {};
    const dot = document.createElement('canvas'); dot.width = dot.height = 32;
    const g = dot.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill();
    const make = (kind, n) => {
      const per = kind === 'rain' ? 2 : 1, pos = new Float32Array(n * per * 3);
      for (let i = 0; i < n; i++) {
        const x = (Math.random() - 0.5) * W, y = Math.random() * H, z = (Math.random() - 0.5) * W;
        pos.set(per === 2 ? [x, y, z, x + 0.12, y + 1.1, z] : [x, y, z], i * per * 3);
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const mesh = per === 2 ? new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xd6e6f2, transparent: true, opacity: 0.5, depthWrite: false }))
        : new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.32, map: new T.CanvasTexture(dot), transparent: true, opacity: 0.95, depthWrite: false }));
      mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
      return { mesh, per, n };
    };
    return (kind, center, dt, t) => {
      for (const k in kinds) kinds[k].mesh.visible = k === kind;
      if (!kind) return;
      const f = kinds[kind] || (kinds[kind] = make(kind, kind === 'rain' ? 1100 : 800));
      f.mesh.visible = true; f.mesh.position.set(center.x, 0, center.z);
      const a = f.mesh.geometry.attributes.position, p = a.array, speed = kind === 'rain' ? 26 : 2.6;
      for (let i = 0; i < f.n; i++) {
        const o = i * f.per * 3;
        let y = p[o + 1] - speed * dt;
        if (y < 0) y += H;
        p[o + 1] = y;
        if (f.per === 2) p[o + 4] = y + 1.1; else p[o] += Math.sin(t * 1.3 + i) * dt * 0.6;
      }
      a.needsUpdate = true;
    };
  };

  return { PLACES, dayOf, look, parse, url, create, makeFall };
})();
if (typeof module !== 'undefined') module.exports = Weather;
