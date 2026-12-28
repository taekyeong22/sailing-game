{
  const T = THREE, { clamp, lerp, smooth, wrap } = Sim, $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAY = 420; // 하루 길이(초)
  const KEY = 'dotdanbae-v1';

  // ---------- 저장 ----------
  const boat = { x: 0, z: 0, heading: 0.32, speed: 0, turn: 0, sail: 0.7 };
  const st = { day: 0.285, wind: 0, isl: [], bot: [], mine: [], got: [], sound: true, done: false };
  let hasSave = false;
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && [s.x, s.z, s.heading, s.day, s.wind].every(Number.isFinite)) {
      Object.assign(boat, { x: s.x, z: s.z, heading: s.heading });
      st.day = s.day; st.wind = s.wind; st.sound = s.sound !== false; st.done = !!s.done;
      st.isl = (s.isl || []).filter(i => World.ISLANDS[i]); st.bot = (s.bot || []).filter(i => World.BOTTLES[i]);
      st.mine = (Array.isArray(s.mine) ? s.mine : []).filter(i => typeof i === 'string');
      st.got = (Array.isArray(s.got) ? s.got : []).filter(g => g && typeof g.id === 'string' && typeof g.text === 'string');
      hasSave = true;
    }
  } catch {}
  let playing = false;
  const save = () => { if (playing) try { localStorage.setItem(KEY, JSON.stringify({ x: boat.x, z: boat.z, heading: boat.heading, ...st })); } catch {} };

  // ---------- 장면 ----------
  let gl;
  try { gl = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { $('nogl').hidden = false; $('start').hidden = true; throw e; }
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, 0.5, 2600);
  scene.fog = new T.Fog(0xffffff, 250, 950);
  const sky = World.makeSky(), sea = World.makeSea(), isl = World.makeIslands(), clouds = World.makeClouds(), gulls = World.makeGulls(), pod = World.makeDolphins(), ship = makeBoat();
  sky.renderOrder = -1; sky.frustumCulled = false;
  scene.add(sky, sea, isl.group, clouds.group, gulls.group, pod.group, ship.root);
  const bottles = World.makeBottles(); bottles.forEach(b => { b.mesh.visible = !st.bot.includes(b.i); scene.add(b.mesh); });
  const hemi = new T.HemisphereLight(0xffffff, 0x3f6f78, 1.5), sunL = new T.DirectionalLight(0xffffff, 2.4);
  sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = -0.002; sunL.shadow.normalBias = 0.05;
  Object.assign(sunL.shadow.camera, { left: -9, right: 9, top: 11, bottom: -9, near: 1, far: 90 });
  scene.add(hemi, sunL, sunL.target);

  // 다른 뱃사람의 병: 첫 병의 모양을 본떠 만든다
  const floats = new Map();
  const drop = id => { const f = floats.get(id); if (f) { scene.remove(f.mesh); f.beam.material.dispose(); floats.delete(id); } };
  const cast = l => {
    const mesh = bottles[0].mesh.clone(), beam = mesh.children[1];
    beam.material = beam.material.clone(); mesh.visible = true; mesh.position.set(l.x, 0, l.z); scene.add(mesh);
    floats.set(l.id, { ...l, mesh, beam });
  };
  const fetchLetters = async () => {
    try {
      // 연습 모드에서는 내가 띄운 병도 주울 수 있다
      const list = Letters.afloat(await Letters.list(), Letters.practice ? [] : st.mine, st.got).slice(0, 20), keep = new Set(list.map(l => l.id));
      [...floats.keys()].filter(id => !keep.has(id)).forEach(drop);
      list.filter(l => !floats.has(l.id)).forEach(cast);
    } catch {} // 연결이 안 되면 혼자 떠다닌다
  };

  // 물살
  const soft = document.createElement('canvas'); soft.width = soft.height = 64;
  { const g = soft.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.5, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  const foam = new T.CanvasTexture(soft);
  const wake = [...Array(56)].map(() => {
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: foam, color: 0xf2fbf8, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return { m, life: 0 };
  });
  let wi = 0, wd = 0;

  // 모두 찾으면 떠오르는 풍등
  let lanterns = null;
  const release = () => {
    const mat = new T.MeshBasicMaterial({ color: 0xffb45e, fog: false }), geo = new T.CylinderGeometry(0.75, 0.5, 1.6, 8);
    lanterns = new T.InstancedMesh(geo, mat, 140); lanterns.frustumCulled = false; lanterns.userData.t0 = clock; lanterns.userData.p = [...Array(140)].map(() => [boat.x + (Math.random() - 0.5) * 260, boat.z + (Math.random() - 0.5) * 260, 2 + Math.random() * 34, 0.25 + Math.random() * 0.6, Math.random() * 6]);
    scene.add(lanterns);
  };

  const resize = () => { const w = innerWidth, h = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 1.75) * quality); gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 68 : 55; cam.updateProjectionMatrix(); };
  let quality = 1; addEventListener('resize', resize); resize();

  // ---------- 조작 ----------
  const keys = {}, MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!playing || write.open) return;
    if (MAP[e.code] && !book.open) { keys[MAP[e.code]] = 1; e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === 'KeyM') toggleBook(); else if (e.code === 'KeyN') toggleSound(); else if (e.code === 'KeyH') document.body.classList.toggle('bare');
  });
  addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = 0; });
  const letGo = () => { for (const k in keys) keys[k] = 0; };
  addEventListener('blur', letGo);
  document.querySelectorAll('[data-k]').forEach(b => {
    const k = b.dataset.k, off = () => { keys[k] = 0; b.classList.remove('on'); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} keys[k] = 1; b.classList.add('on'); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, off));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { keys[k] = 1; e.preventDefault(); } });
    b.addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') off(); }); b.addEventListener('blur', off);
  });
  let yaw = 0, pitch = 0.27, zoom = 1, drag = null, idle = 0;
  const cv = $('view');
  cv.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; yaw = wrap(yaw - (e.clientX - drag.x) * 0.006); pitch = clamp(pitch + (e.clientY - drag.y) * 0.004, 0.06, 1.1); drag.x = e.clientX; drag.y = e.clientY; idle = 0; });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * 0.001), 0.6, 2.4); }, { passive: false });

  // ---------- 화면 정보 ----------
  let noteT = 0; const queue = [];
  const note = (title, text) => queue.push([title, text]);
  const showNote = dt => {
    noteT -= dt; if (noteT < -0.4 && queue.length) { const [a, b] = queue.shift(); $('noteT').textContent = a; $('noteB').textContent = b; noteT = 6; }
    $('note').classList.toggle('show', noteT > 0);
  };
  const book = $('book'), write = $('write');
  const toggleBook = () => { if (book.open) book.close(); else { letGo(); drawBook(); book.showModal(); } };
  $('bookBtn').onclick = toggleBook; $('bookX').onclick = () => book.close(); book.addEventListener('click', e => { if (e.target === book) book.close(); });
  const toggleSound = () => { st.sound = !st.sound; Sound.set(st.sound); label(); save(); };
  let sentAt = -Infinity, sending = false;
  const typed = () => { $('writeN').textContent = `${$('writeText').value.length} / ${Letters.MAX}자`; };
  $('practice').hidden = !Letters.practice;
  $('throwBtn').onclick = () => { letGo(); $('writeMsg').textContent = ''; typed(); write.showModal(); };
  $('writeText').oninput = typed; $('writeX').onclick = () => write.close();
  $('writeForm').onsubmit = async e => {
    e.preventDefault();
    if (sending) return;
    const text = Letters.clean($('writeText').value), wait = Math.ceil(30 - (performance.now() - sentAt) / 1000);
    if (!text) { $('writeMsg').textContent = '편지를 적어 주세요.'; return; }
    if (wait > 0 && !Letters.practice) { $('writeMsg').textContent = `${wait}초 뒤에 다시 띄울 수 있어요.`; return; }
    sending = true; $('writeGo').disabled = true; $('writeMsg').textContent = '띄우는 중…';
    try {
      // 바로 주워지지 않게 뱃머리 앞쪽에 띄운다
      const id = await Letters.send(text, boat.x + Math.sin(boat.heading) * 22, boat.z + Math.cos(boat.heading) * 22);
      st.mine = [...st.mine, id].slice(-200);
      sentAt = performance.now(); $('writeText').value = ''; write.close(); save();
      note('병을 띄웠습니다', Letters.practice ? '뱃머리 앞에 띄웠어요. 다가가서 주워 보세요.' : '언젠가 다른 뱃사람이 주울 거예요.'); Sound.pickup();
      if (Letters.practice) fetchLetters();
    } catch (err) {
      $('writeMsg').textContent = err.message === 'busy' ? '지금은 병이 너무 많아요. 잠시 뒤에 띄워 주세요.' : '띄우지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.';
    }
    sending = false; $('writeGo').disabled = false;
  };
  const label = () => { $('soundBtn').textContent = st.sound ? '소리 끄기' : '소리 켜기'; };
  $('soundBtn').onclick = toggleSound; label(); Sound.set(st.sound);
  const count = () => { $('nI').textContent = `섬 ${st.isl.length}/${World.ISLANDS.length}`; $('nB').textContent = `유리병 ${st.bot.length}/${World.BOTTLES.length}`; };
  count();
  // 해도: 위쪽이 +z(북), 오른쪽이 -x(동)
  const drawBook = () => {
    const X = x => (-x).toFixed(1), Y = z => (-z).toFixed(1), f = i => st.isl.includes(i);
    $('chart').innerHTML = `<g stroke="#2d6f78" stroke-opacity=".25" fill="none">${[150, 300, 450].map(r => `<circle r="${r}"/>`).join('')}<path d="M-540 0H540M0-540V540"/></g>` +
      World.ISLANDS.map(s => f(s.i)
        ? `<path d="${[...Array(40)].map((_, j) => { const a = j / 40 * 6.283, w = s.r * (1 + 0.14 * Math.sin(a * 3 + s.seed) + 0.08 * Math.sin(a * 5 + s.seed * 2)); return (j ? 'L' : 'M') + X(s.x + Math.cos(a) * w) + ' ' + Y(s.z + Math.sin(a) * w); }).join('')}Z" fill="#7fa35a" stroke="#e6cf92" stroke-width="9"/><text x="${X(s.x)}" y="${+Y(s.z) + s.r + 42}">${s.name}</text>`
        : `<circle cx="${X(s.x)}" cy="${Y(s.z)}" r="26" fill="none" stroke="#2d6f78" stroke-width="4" stroke-dasharray="9 9"/><text x="${X(s.x)}" y="${+Y(s.z) + 13}" opacity=".7">?</text>`).join('') +
      `<g transform="translate(${X(boat.x)} ${Y(boat.z)}) rotate(${(-boat.heading * 180 / Math.PI).toFixed(1)})"><path d="M0-30L18 24L0 13L-18 24Z" fill="#d8412f" stroke="#fff6e0" stroke-width="4"/></g>`;
    const li = t => { const e = document.createElement('li'); e.textContent = t; return e; };
    $('islands').replaceChildren(...(st.isl.length ? st.isl.map(i => li(`${World.ISLANDS[i].name}. ${World.ISLANDS[i].text}`)) : [li('아직 발견한 섬이 없어요. 나침반의 빈 동그라미를 따라가 보세요.')]));
    $('letters').replaceChildren(...(st.bot.length ? st.bot.map(i => li(World.BOTTLES[i].text)) : [li('아직 주운 병이 없어요. 물 위로 솟은 빛줄기 아래에 떠 있어요.')]));
    $('friendBox').hidden = !st.got.length;
    $('friends').replaceChildren(...st.got.map(g => {
      const e = li(g.text), b = document.createElement('button');
      b.textContent = '신고';
      b.onclick = async () => {
        b.disabled = true;
        try { await Letters.report(g.id); st.got = st.got.filter(o => o.id !== g.id); st.mine.push(g.id); save(); drawBook(); }
        catch { b.disabled = false; b.textContent = '신고 실패, 다시'; }
      };
      e.append(b); return e;
    }));
  };
  let sure = 0;
  $('reset').onclick = () => {
    if (!sure) { sure = 1; $('reset').textContent = '정말 처음부터 할까요? 한 번 더 누르기'; setTimeout(() => { sure = 0; $('reset').textContent = '처음부터 다시 항해하기'; }, 4000); return; }
    st.isl = []; st.bot = []; st.got = []; st.done = false; st.day = 0.285; st.wind = 0; Object.assign(boat, { x: 0, z: 0, heading: 0.32, speed: 0, turn: 0, sail: 0.7 });
    bottles.forEach(b => { b.mesh.visible = true; }); if (lanterns) { scene.remove(lanterns); lanterns = null; } count(); save(); book.close();
  };

  // 나침반: 뱃머리가 항상 위. 화살은 바람이 불어 가는 방향.
  const cc = $('compass'), c2 = cc.getContext('2d');
  const drawCompass = wind => {
    const S = 264, R = 118; c2.clearRect(0, 0, S, S); c2.save(); c2.translate(S / 2, S / 2);
    const at = (a, r) => [-Math.sin(a - boat.heading) * r, -Math.cos(a - boat.heading) * r];
    c2.fillStyle = 'rgba(8,42,56,.72)'; c2.beginPath(); c2.arc(0, 0, R + 10, 0, 7); c2.fill(); c2.strokeStyle = '#f7e6c0'; c2.lineWidth = 4; c2.beginPath(); c2.arc(0, 0, R, 0, 7); c2.stroke();
    c2.fillStyle = '#f7e6c0'; c2.font = '600 26px "Gowun Dodum",sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
    [['북', 0], ['서', Math.PI / 2], ['남', Math.PI], ['동', -Math.PI / 2]].forEach(([n, a]) => c2.fillText(n, ...at(a, 72)));
    for (const s of World.ISLANDS) {
      const d = Math.hypot(s.x - boat.x, s.z - boat.z), got = st.isl.includes(s.i), [x, y] = at(Math.atan2(s.x - boat.x, s.z - boat.z), 101), r = lerp(11, 5, clamp(d / 600, 0, 1));
      c2.beginPath(); c2.arc(x, y, r, 0, 7); c2.fillStyle = got ? '#8fc46a' : 'rgba(8,42,56,1)'; c2.strokeStyle = got ? '#8fc46a' : '#ffd76a'; c2.lineWidth = 4; c2.fill(); c2.stroke();
    }
    c2.rotate(-(wind.angle - boat.heading)); c2.fillStyle = '#7fd6e8'; c2.beginPath(); c2.moveTo(0, -48); c2.lineTo(17, -16); c2.lineTo(6, -20); c2.lineTo(6, 44); c2.lineTo(-6, 44); c2.lineTo(-6, -20); c2.lineTo(-17, -16); c2.fill(); c2.restore();
    c2.fillStyle = '#ff6b4a'; c2.beginPath(); c2.moveTo(S / 2, 20); c2.lineTo(S / 2 - 11, 0); c2.lineTo(S / 2 + 11, 0); c2.fill();
  };

  const begin = () => {
    playing = true; document.body.classList.add('play'); $('title').inert = true; Sound.start(); cv.focus?.();
    fetchLetters(); setInterval(() => { if (!document.hidden) fetchLetters(); }, 120000);
    if (!hasSave) { note('돛을 올렸습니다', '좌우로 키를 돌리고, 위아래로 돛을 조절하세요.'); note('바람 읽기', '나침반의 하늘색 화살이 바람입니다. 옆에서 받을 때 가장 빨라요.'); }
  };
  $('start').onclick = begin; if (hasSave) $('start').textContent = '이어서 항해하기';
  addEventListener('visibilitychange', () => { Sound.pause(document.hidden); letGo(); save(); }); addEventListener('pagehide', save);

  // ---------- 진행 ----------
  let clock = 0, last = 0, hud = 0, saveT = 0, edge = 0, slow = 0, pop = 0, orbit = 0, warned = false;
  const camP = new T.Vector3(), camL = new T.Vector3(), tmp = new T.Object3D(), up = new T.Vector3(), fwd = new T.Vector3(), rgt = new T.Vector3(), mtx = new T.Matrix4(), quat = new T.Quaternion();
  let snap = true;

  const step = dt => {
    clock += dt; st.wind += dt; st.day = (st.day + dt / DAY * (playing ? 1 : 0.15) * (Math.sin((st.day - 0.25) * 6.283) < -0.2 ? 1.5 : 1)) % 1;
    const wind = Sim.windAt(st.wind), amp = calm ? 0.45 : 0.6 + wind.power * 0.4;
    if (playing) Sim.step(boat, { steer: (keys.r || 0) - (keys.l || 0), sail: (keys.u || 0) - (keys.d || 0) }, wind, dt);

    // 섬: 물가에 닿으면 부드럽게 밀려난다
    for (const s of World.ISLANDS) {
      const dx = boat.x - s.x, dz = boat.z - s.z, d = Math.hypot(dx, dz) || 1;
      const e = World.inland(s, boat.x, boat.z) + 5 / s.r;
      if (e > 0) { boat.x += dx / d * e * s.r; boat.z += dz / d * e * s.r; boat.speed *= Math.exp(-dt * 1.6); }
      if (playing && d < s.r + 42 && !st.isl.includes(s.i)) { st.isl.push(s.i); note(`${s.name} 발견`, s.text); Sound.arrive(); count(); pop = 1; save(); }
    }
    for (const b of bottles) {
      if (!b.mesh.visible) continue;
      const y = Sim.waveHeight(b.x, b.z, clock, amp); b.mesh.position.y = y - 0.1; b.mesh.rotation.set(Math.sin(clock + b.i) * 0.2, clock * 0.3 + b.i, Math.cos(clock * 0.8 + b.i) * 0.2); b.beam.material.opacity = 0.16 + Math.sin(clock * 2 + b.i) * 0.06;
      if (playing && Math.hypot(b.x - boat.x, b.z - boat.z) < 7.5) { b.mesh.visible = false; st.bot.push(b.i); note('병 속의 편지', b.text); Sound.pickup(); count(); pop = 1; save(); }
    }
    for (const f of floats.values()) {
      f.mesh.position.y = Sim.waveHeight(f.x, f.z, clock, amp) - 0.1; f.mesh.rotation.y = clock * 0.3; f.beam.material.opacity = 0.16 + Math.sin(clock * 2 + f.x) * 0.06;
      if (playing && Math.hypot(f.x - boat.x, f.z - boat.z) < 7.5) { st.got = [...st.got, { id: f.id, text: Letters.clean(f.text) }].slice(-100); drop(f.id); note(Letters.practice ? '연습 편지' : '누군가의 편지', Letters.clean(f.text)); Sound.pickup(); pop = 1; save(); }
    }
    if (playing && !st.done && st.isl.length === World.ISLANDS.length && st.bot.length === World.BOTTLES.length) { st.done = true; st.day = 0.8; note('바다를 모두 만났습니다', '바다 위로 풍등이 떠오릅니다. 이제 마음껏 떠다니세요.'); Sound.arrive(); release(); save(); }
    if (lanterns) { const u = lanterns.userData, a = clock - u.t0; u.p.forEach(([x, z, y, v, o], i) => { tmp.position.set(x + Math.sin(a * 0.3 + o) * 4 + a * 0.6, y + a * v, z + Math.cos(a * 0.25 + o) * 4); tmp.updateMatrix(); lanterns.setMatrixAt(i, tmp.matrix); }); lanterns.instanceMatrix.needsUpdate = true; if (a > 170) { scene.remove(lanterns); lanterns = null; } }
    // 먼바다: 해류가 안쪽으로 되돌린다
    const far = Math.hypot(boat.x, boat.z);
    if (far > 620) { const p = (far - 620) * 0.12 * dt; boat.x -= boat.x / far * p; boat.z -= boat.z / far * p; if (!warned) { warned = true; note('먼바다의 해류', '이 너머는 안개뿐입니다. 해류가 배를 안쪽으로 이끕니다.'); } } else if (far < 540) warned = false;

    // 배를 파도에 얹기
    const sn = Math.sin(boat.heading), cs = Math.cos(boat.heading), H = (x, z) => Sim.waveHeight(boat.x + x * cs + z * sn, boat.z - x * sn + z * cs, clock, amp);
    const hb = H(0, 4), hs = H(0, -4), hl = H(1.7, 0), hr = H(-1.7, 0), rel = wrap(wind.angle - boat.heading);
    fwd.set(sn * 8, hb - hs, cs * 8).normalize(); rgt.set(cs * 3.4, (hl - hr) * 0.8, -sn * 3.4).normalize(); up.crossVectors(fwd, rgt).normalize(); rgt.crossVectors(up, fwd); mtx.makeBasis(rgt, up, fwd); quat.setFromRotationMatrix(mtx);
    const heel = calm ? 0 : -Math.sin(rel) * boat.sail * wind.power * 0.17 + boat.turn * boat.speed * 0.012;
    ship.root.quaternion.copy(quat).multiply(tmp.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), heel)); tmp.quaternion.identity();
    ship.root.position.set(boat.x, (hb + hs + H(0, 0) * 2) / 4 - 0.1, boat.z);

    // 물살
    wd += boat.speed * dt;
    while (wd > 0.9) { wd -= 0.9; for (const k of [1, -1]) { const w = wake[wi++ % wake.length], x = k * 1.05, z = -3.9; w.m.position.set(boat.x + x * cs + z * sn, 0, boat.z - x * sn + z * cs); w.life = 1; w.v = k; w.cs = cs; w.sn = sn; w.a = clamp(boat.speed / 12, 0, 1); } }
    for (const w of wake) { w.life -= dt * 0.42; w.m.visible = w.life > 0; if (w.life <= 0) continue; const a = 1 - w.life; w.m.position.x += w.v * w.cs * dt * 0.9; w.m.position.z -= w.v * w.sn * dt * 0.9; w.m.position.y = Sim.waveHeight(w.m.position.x, w.m.position.z, clock, amp) + 0.14; w.m.scale.setScalar(0.6 + a * 1.9); w.m.material.opacity = w.life * w.life * 0.6 * w.a; }

    // 빛
    const L = World.daylight(st.day);
    World.skyU.uT.value = clock; World.seaU.uAmp.value = amp; World.seaU.uBoat.value.set(boat.x, boat.z, boat.heading, 0); World.seaU.uGlow.value = L.night * 0.8;
    scene.fog.color.copy(L.col.hor); hemi.color.copy(L.col.amb); hemi.groundColor.copy(L.col.lit); hemi.intensity = lerp(2.2, 1.7, L.night);
    sunL.color.copy(L.col.sun); sunL.intensity = lerp(2.8, 0.7, L.night); sunL.position.copy(L.sun); if (L.e < 0.05) sunL.position.y = Math.max(0.12, Math.abs(L.sun.y)); sunL.position.normalize().multiplyScalar(45).add(ship.root.position); sunL.target.position.copy(ship.root.position).y += 3;
    clouds.mat.color.copy(L.col.sun).lerp(L.col.amb, 0.4); clouds.mat.emissive.copy(L.col.hor); clouds.mat.emissiveIntensity = lerp(0.42, 0.55, L.night);
    sea.position.set(boat.x, 0, boat.z); sky.position.copy(cam.position); clouds.group.position.set(boat.x * 0.9, 0, boat.z * 0.9); clouds.group.rotation.y = clock * 0.0012;
    isl.update(clock, L.night); gulls.group.visible = L.night < 0.6; gulls.update(clock, boat); pod.update(clock, dt, playing ? boat : { ...boat, speed: 0 }); ship.update(clock, dt, boat, wind, L.night);
    Sound.update(clock, boat.speed, wind.power);

    // 카메라
    idle += dt; if (!drag && idle > 3 && playing && boat.speed > 1) yaw *= Math.exp(-dt * 0.7);
    if (!calm) orbit += dt * 0.035;
    const tall = innerWidth < innerHeight, a = playing ? boat.heading + Math.PI + yaw : -2.35 + Math.sin(orbit) * 0.3 + yaw, dist = (playing ? 19 : tall ? 21 : 17) * zoom, pt = playing ? pitch : 0.1;
    const tx = boat.x + Math.sin(a) * Math.cos(pt) * dist, tz = boat.z + Math.cos(a) * Math.cos(pt) * dist, ty = 2.5 + Math.sin(pt) * dist, k = snap ? 1 : 1 - Math.exp(-dt * (drag ? 14 : 3.2));
    camP.x += (tx - camP.x) * k; camP.z += (tz - camP.z) * k; camP.y += (Math.max(ty, World.groundAt(tx, tz) + 3, Sim.waveHeight(tx, tz, clock, amp) + 1.2) - camP.y) * k;
    // 제목 화면에서는 배가 글자를 비켜서게 시선을 옮긴다
    const side = playing || tall ? 0 : 5.5, ly = playing ? 4.6 : tall ? 1.5 : 5;
    const lx = boat.x - Math.cos(a) * side, lz = boat.z + Math.sin(a) * side, kl = snap ? 1 : 1 - Math.exp(-dt * 5);
    camL.x += (lx - camL.x) * kl; camL.z += (lz - camL.z) * kl; camL.y += (ly - camL.y) * kl; snap = false;
    cam.position.copy(camP); cam.lookAt(camL);

    // 계기
    if (playing) showNote(dt);
    hud -= dt; if (hud < 0) {
      hud = 0.1; drawCompass(wind); $('windN').textContent = Sim.windName(rel); $('spd').textContent = `${(boat.speed * 0.8).toFixed(1)}노트`; $('sailBar').style.height = `${boat.sail * 100}%`;
      const n = World.ISLANDS.filter(s => !st.isl.includes(s.i)).map(s => Math.max(0, Math.hypot(s.x - boat.x, s.z - boat.z) - s.r)).sort((p, q) => p - q)[0];
      $('near').textContent = n === undefined ? '모든 섬을 찾았어요' : `새 섬까지 ${Math.round(n / 10) * 10}m`;
    }
    pop -= dt; $('log').classList.toggle('pop', pop > 0);
    saveT += dt; if (saveT > 5) { saveT = 0; save(); }
  };

  const frame = now => {
    requestAnimationFrame(frame);
    const raw = (now - last) / 1000; last = now;
    const dt = clamp(raw, 0, 0.05);
    // 느린 기기에서는 해상도를 낮춘다
    slow = raw > 0.03 && raw < 0.5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 70 && quality > 0.5) { quality -= 0.25; slow = 0; resize(); }
    if (!book.open && !write.open) step(dt);
    gl.render(scene, cam);
  };
  requestAnimationFrame(frame);
  window.game = { boat, st, step, begin, get info() { return gl.info.render; } };
}
