{
  const T = THREE, { clamp, lerp, smooth, wrap } = Sim, $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'dotdanbae-v1';

  // ---------- 저장 ----------
  const boat = { x: 0, z: 0, heading: 0.32, speed: 0, turn: 0, sail: 0.7 };
  const st = { day: Weather.dayOf(new Date()), wind: 0, isl: [], bot: [], fish: {}, visit: [], pals: [], pal: -1, gem: [], bag: Bag.empty(), given: {}, back: {}, grow: {}, coin: 0, own: [], wear: [], deco: [], dug: [], bond: {}, giftAt: {}, vol: { ...Sound.BASE }, sound: true, fx: {}, done: false };
  let hasSave = false;
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && [s.x, s.z, s.heading, s.day, s.wind].every(Number.isFinite)) {
      Object.assign(boat, { x: s.x, z: s.z, heading: s.heading });
      st.wind = s.wind; st.sound = s.sound !== false; st.done = !!s.done;
      for (const n of FX.NAMES) if (s.fx && s.fx[n] === false) st.fx[n] = false; // 끈 것만 적는다. 이전 저장은 모두 켬
      st.isl = (s.isl || []).filter(i => World.ISLANDS[i]); st.bot = (s.bot || []).filter(i => World.BOTTLES[i]);
      for (const [n] of Fishing.FISH) { const f = s.fish && s.fish[n]; if (f && Number.isFinite(f.n) && Number.isFinite(f.best)) st.fish[n] = { n: f.n, best: f.best }; }
      Object.assign(st, Animals.clean(s.pals, s.pal));
      st.visit = Villagers.visited(s.visit, st.isl);
      st.gem = Secrets.clean(s.gem);
      st.dug = Treasure.clean(s.dug);
      st.given = Bag.gifts(s);
      Object.assign(st, Bag.load(s, { fish: st.fish, gem: st.gem, names: Fishing.FISH.map(f => f[0]), now: Date.now() }));
      Object.assign(st, Play.load(s, Animals.LIST.length, Date.now()));
      for (const k in st.vol) if (s.vol && Number.isFinite(s.vol[k])) st.vol[k] = clamp(s.vol[k], 0, 100);
      st.done = st.done && st.isl.length === World.ISLANDS.length && st.bot.length === World.BOTTLES.length;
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
  const sky = World.makeSky(), sea = World.makeSea(), isl = World.makeIslands(), gulls = World.makeGulls(), pod = World.makeDolphins(), ship = makeBoat();
  sky.renderOrder = -1; sky.frustumCulled = false;
  scene.add(sky, sea, isl.group, gulls.group, pod.group, ship.root);
  const bottles = World.makeBottles(); bottles.forEach(b => { b.mesh.visible = !st.bot.includes(b.i); scene.add(b.mesh); });
  const hemi = new T.HemisphereLight(0xffffff, 0x3f6f78, 1.5), sunL = new T.DirectionalLight(0xffffff, 2.4);
  sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = -0.002; sunL.shadow.normalBias = 0.05;
  Object.assign(sunL.shadow.camera, { left: -9, right: 9, top: 11, bottom: -9, near: 1, far: 90 });
  scene.add(hemi, sunL, sunL.target);

  // 쉬기와 낚시
  const camp = Rest.create(scene, isl.group), gear = Rest.tackle(scene);
  const friends = Animals.create(scene, ship, camp); friends.setPal(st.pal);
  const folk = Villagers.create(scene, camp);
  const talk = Talk.create();
  let met = false; // 내리기 전에 와 본 섬인가
  const greeted = new Set(); // 이번에 내려서 인사한 주민
  let inside = null; // 들어가 있는 집
  let shore = null, angler = null, hand = null, camA = 0, camA0 = 0;
  const bobber = new T.Group(); bobber.visible = false; scene.add(bobber);
  World.add(bobber, new T.SphereGeometry(0.34, 12, 10), World.lambert(0xd8412f), 0, 0.12, 0);
  World.add(bobber, new T.CylinderGeometry(0.05, 0.05, 0.7, 6), World.lambert(0xf7f1e3), 0, 0.6, 0);

  const foamy = Wake.create(scene, World.seaU.uFog);
  const mist = Mist.create(scene, World.ISLANDS);
  const dress = Dressing.create(scene, isl.lands, isl.panes, i => [...doorsOf(i), Secrets.door(i)]); // 풀·꽃, 쌓이는 눈, 창빛

  // 모두 찾으면 떠오르는 풍등
  let lanterns = null;
  const release = () => {
    const mat = new T.MeshBasicMaterial({ color: 0xffb45e, fog: false }), geo = new T.CylinderGeometry(0.75, 0.5, 1.6, 8);
    lanterns = new T.InstancedMesh(geo, mat, 140); lanterns.frustumCulled = false; lanterns.userData.sky = true; lanterns.userData.t0 = clock; lanterns.userData.p = [...Array(140)].map(() => [boat.x + (Math.random() - 0.5) * 260, boat.z + (Math.random() - 0.5) * 260, 2 + Math.random() * 34, 0.25 + Math.random() * 0.6, Math.random() * 6]);
    scene.add(lanterns);
  };

  const resize = () => { const w = innerWidth, h = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 1.75) * quality); gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 68 : 55; cam.updateProjectionMatrix(); };
  let quality = 1, fast = 0, raised = false, stuck = false; gl.info.autoReset = false; addEventListener('resize', resize); resize();

  // ---------- 조작 ----------
  const keys = {}, MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!playing || pals.open || $('bag').open || $('tmap').open) return;
    if (zone) { if (e.code === 'Escape') endZone(); return; }
    if (e.code === 'Escape') { openSheet(false); openMap(false); }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (angler && !book.open && e.code === 'Space' && (e.target.tagName !== 'BUTTON' || e.target.id === 'restFishBtn' || e.target.id === 'actBtn')) { e.preventDefault(); if (angler.state === 'bite') { if (!e.repeat) angler.tap(); } else if (!e.repeat) pull(); return; }
    if (MAP[e.code] && !book.open) { keys[MAP[e.code]] = 1; e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === 'KeyB' && shore && !inside) goAboard();
    if (e.code === 'Escape' && inside && !book.open) goOut();
    if (e.code === 'KeyE' && !e.repeat && playing && !document.querySelector('dialog[open]')) { if (shore || inside) useNear(); else if (!angler) greet(); }
    if (e.code === 'KeyM') toggleBook(); else if (e.code === 'KeyN') toggleSound(); else if (e.code === 'KeyH') document.body.classList.toggle('bare');
  });
  addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = 0; });
  const letGo = () => { for (const k in keys) keys[k] = 0; };
  addEventListener('blur', letGo);
  // 입질이 오면 화면 아무 데나 두드려 표시를 올린다. 버튼과 열린 창은 그대로 눌린다.
  let calmUntil = 0; // 낚시가 끝난 직후의 남은 연타는 버린다
  const mashing = () => (angler && angler.state === 'bite') || performance.now() < calmUntil;
  const onPlay = t => !(t.closest && t.closest('button, dialog, input'));
  addEventListener('pointerdown', e => {
    if (!mashing() || !onPlay(e.target)) return;
    e.preventDefault(); e.stopPropagation(); angler?.tap();
  }, true);
  // 아이폰에서 연타가 확대나 글자 선택이 되지 않게
  for (const n of ['touchstart', 'touchend']) addEventListener(n, e => { if (mashing() && onPlay(e.target) && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  for (const n of ['dblclick', 'contextmenu', 'selectstart']) addEventListener(n, e => { if (angler) e.preventDefault(); }, true);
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
  let tap = null, trimming = null, pinch = 0;
  const fingers = new Map(), aim2 = new T.Raycaster(), ndc = new T.Vector2();
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  // pan: 확대한 화면을 옮긴 거리(픽셀). k배 멀어지면서 from에 있던 곳이 to로 오게 한다.
  const pan = { x: 0, y: 0 };
  const limitPan = () => {
    const k = Math.max(0, 1 / zoom - 1) * 0.5; // 확대한 만큼만 옮길 수 있고, 줄이면 가운데로 돌아온다
    pan.x = clamp(pan.x, -innerWidth * k, innerWidth * k); pan.y = clamp(pan.y, -innerHeight * k, innerHeight * k);
  };
  const closer = (k, from, to = from) => {
    const before = zoom; zoom = clamp(zoom * k, 0.35, 2.4);
    const s = before / zoom, cx = innerWidth / 2, cy = innerHeight / 2;
    pan.x = to.x - cx - (from.x - cx - pan.x) * s; pan.y = to.y - cy - (from.y - cy - pan.y) * s;
    limitPan();
    // 바다의 카메라는 천천히 따라오므로, 손가락 밑이 미끄러지지 않게 거리를 바로 맞춘다
    if (!shore) { const r = zoom / before; camP.set(boat.x + (camP.x - boat.x) * r, 2.5 + (camP.y - 2.5) * r, boat.z + (camP.z - boat.z) * r); }
  };
  const middle = () => { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  let mid = null;
  const recenter = () => { pan.x = pan.y = 0; };
  // 바다에서 돛을 잡았는가
  const onSail = e => {
    if (shore || angler || !playing || document.body.classList.contains('sheet')) return null;
    ship.root.updateMatrixWorld(true); ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); aim2.setFromCamera(ndc, cam);
    return ship.hitSail(aim2, cam, e.clientX, e.clientY);
  };
  const release2 = e => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = 0; else { pinch = spread(); mid = middle(); } if (trimming && trimming.id === e.pointerId) trimming = null; };
  cv.addEventListener('pointerdown', e => {
    if (zone) { cv.setPointerCapture(e.pointerId); zone.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; } // 멍때릴 때는 끌어서 시선만 옮긴다
    cv.setPointerCapture(e.pointerId);
    if (e.isPrimary) fingers.clear(); // 놓친 손가락 기록은 버린다
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (angler && fingers.size > 1) { drag = tap = null; pinch = 0; return; } // 낚시 중에는 확대하지 않는다
    if (fingers.size > 1) { drag = tap = trimming = null; pinch = spread(); mid = middle(); return; }
    tap = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
    // 돛을 잡으면: 위아래로 끌어 올리고 내리고, 좌우로 끌면 잡은 곳이 손가락을 따라온다
    const grip = !inside && onSail(e);
    if (grip) { trimming = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), grip, axis: null, moved: false }; drag = tap = null; return; }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  // 섬에서 땅을 짧게 누르면 그곳으로 걸어간다
  cv.addEventListener('pointerup', e => {
    // 돛을 톡 누르면 자동으로 돌아간다
    if (trimming && trimming.id === e.pointerId) {
      const still = Math.hypot(e.clientX - trimming.x0, e.clientY - trimming.y0) < 10 && performance.now() - trimming.t < 500;
      // 열린 동물 메뉴는 다른 곳을 누르면 닫힌다
      if (!trimming.moved && still && !menu.hidden) { closePet(); trimming = null; tap = null; return; }
      // 돛 너머의 배를 누른 것이면 인사가 먼저다
      if (!trimming.moved && still && shipAt(e.clientX, e.clientY) && shipNear()) { trimming = null; tap = null; greet(); return; }
      if (!trimming.moved && still && petAt(e.clientX, e.clientY)) { trimming = null; tap = null; openPet(); return; }
      // 돛에 앉은 갈매기나 돛 너머의 상자
      if (!trimming.moved && still && seaTap(e.clientX, e.clientY)) { trimming = null; tap = null; return; }
      if (!trimming.moved && still && boat.trim != null) { boat.trim = null; note('돛 자동', '돛이 바람을 알아서 받습니다.'); }
      trimming = null; tap = null; return;
    }
    if (!tap) return;
    const short = Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && performance.now() - tap.t < 500; tap = null;
    if (!short) return;
    if (!$('say').hidden) { hush(); if (inside) { inside.speak = 0; } } // 그 터치로 하려던 일은 그대로 한다
    if (document.body.classList.contains('sheet')) { openSheet(false); return; }
    if (!menu.hidden) { closePet(); return; }
    if (inside) { roomTap(e.clientX, e.clientY); return; }
    if (!shore && !shipAt(e.clientX, e.clientY) && !petAt(e.clientX, e.clientY) && seaTap(e.clientX, e.clientY)) return;
    if (!shore) { const boat2 = shipAt(e.clientX, e.clientY); if (!(boat2 && shipNear()) && petAt(e.clientX, e.clientY)) openPet(); else if (boat2) greet(); return; }
    const ray = new T.Raycaster(), p = new T.Vector3();
    ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam);
    let land = null;
    for (let d = 1; d < 120 && !land; d += 0.25) {
      ray.ray.at(d, p);
      if (p.y <= Math.max(World.ground(camp.island, p.x, p.z), 0)) land = { x: p.x, z: p.z, d };
    }
    const who = tapped(e.clientX, e.clientY, Math.min(40, land ? land.d + 4 : 40));
    goal = null;
    // 주민과 다른 것이 겹치면 손가락에 더 가까운 쪽
    // 언덕 뒤에 가려진 것은 고르지 않는다
    const thing = Interact.pick(outTargets().filter(o => o.tag || !land || o.far < land.d + 4) /* 이름표는 언덕 너머여도 보이므로 눌린다 */, e.clientX, e.clientY);
    if (thing && (!who || Math.hypot(thing.x - e.clientX, thing.y - e.clientY) < tappedD)) { thing.run(); return; }
    if (who) { chat(who); return; }
    // 배를 누르면 탄다. 땅이 배를 가리면 땅이 먼저다.
    ship.root.updateMatrixWorld(true);
    const hit = ray.intersectObject(ship.root, true)[0], mid = ship.root.localToWorld(new T.Vector3(0, 1.2, 0)), far = cam.position.distanceTo(mid);
    mid.project(cam);
    const close = !angler && mid.z < 1 && Math.hypot((mid.x + 1) / 2 * innerWidth - e.clientX, (1 - mid.y) / 2 * innerHeight - e.clientY) < 44;
    if ((hit && (!land || hit.distance < land.d + 1)) || (close && (!land || far < land.d + 4))) { goAboard(); return; }
    if (land && !angler) {
      camp.goTo(land.x, land.z, true); pressed();
      // 땅을 두 번 누르면 동물이 먼저 달려간다
      const now = performance.now();
      if (lastLand && now - lastLand.t < 450 && Math.hypot(e.clientX - lastLand.x, e.clientY - lastLand.y) < 40 && friends.palPosition && !friends.keeping && friends.doing !== 'hide') friends.start('call', { to: { x: land.x, z: land.z } });
      lastLand = { t: now, x: e.clientX, y: e.clientY };
    }
  });
  cv.addEventListener('pointermove', e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // 집 안에서는 화면을 돌리거나 확대하지 않는다. 비밀 공간만 끌어서 둘러본다 (살짝 떨린 것은 누르기로 둔다)
    if (inside) {
      if (inside.secret && drag && e.pointerId === drag.id && (!tap || Math.hypot(e.clientX - tap.x, e.clientY - tap.y) >= 10)) {
        tap = null; turnRoom(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY;
      }
      return;
    }
    if (angler && fingers.size > 1) { pinch = 0; return; }
    if (fingers.size > 1) { const d = spread(), m = middle(); if (pinch > 0 && d > 0) closer(pinch / d, mid, m); pinch = d; mid = m; return; }
    if (trimming && trimming.id === e.pointerId) {
      if (!trimming.axis) { // 처음 움직인 방향으로 정한다
        const ax = Math.abs(e.clientX - trimming.x0), ay = Math.abs(e.clientY - trimming.y0);
        if (Math.max(ax, ay) < 8) return;
        trimming.axis = ay > ax ? 'hoist' : 'turn'; trimming.moved = true;
        if (trimming.axis === 'turn') {
          trimming.sweep = ship.sweep(trimming.grip, cam); // 끄는 동안 방향이 뒤집히지 않게 한 번만 잰다
          if (boat.trim == null) { boat.trim = ship.sailYaw; if (!taught) { taught = true; note('돛을 잡았어요', '볼록한 면을 파란 화살표 쪽으로 돌리면 더 빨라져요. 톡 누르면 자동이에요.'); } }
        }
      }
      if (trimming.axis === 'turn') boat.trim = clamp(boat.trim + (e.clientX - trimming.x) / trimming.sweep, -Sim.MAX_TRIM, Sim.MAX_TRIM);
      else boat.sail = clamp(boat.sail - (e.clientY - trimming.y) / (innerHeight * 0.3), 0, 1);
      trimming.x = e.clientX; trimming.y = e.clientY; idle = 0; return;
    }
    if (!drag || e.pointerId !== drag.id) return; yaw = wrap(yaw - (e.clientX - drag.x) * 0.006); pitch = clamp(pitch + (e.clientY - drag.y) * 0.004, 0.06, 1.1); drag.x = e.clientX; drag.y = e.clientY; idle = 0; });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, e => { drag = null; release2(e); }));
  addEventListener('gesturestart', e => e.preventDefault()); // 화면 전체가 확대되지 않게
  cv.addEventListener('wheel', e => { e.preventDefault(); if (!inside && !angler) closer(Math.exp(e.deltaY * 0.001), { x: e.clientX, y: e.clientY }); }, { passive: false });

  // ---------- 화면 정보 ----------
  let taught = false;
  let noteT = 0, noteAge = 0; const queue = [];
  const showNext = () => {
    const [title, text] = queue.shift();
    $('noteT').textContent = title; $('noteB').textContent = text;
    noteT = Math.min(8, 2.5 + text.length * 0.07); noteAge = 0; // 짧은 안내는 빨리 사라진다
  };
  // 방금 한 일의 안내는 떠 있던 것을 밀어내고 바로 뜬다. 한꺼번에 나온 것과 저절로 생긴 일(later)은 차례를 기다린다.
  const note = (title, text, later) => {
    const wait = later ? noteT > 0 || queue.length : noteAge < 0.1 && noteT > 0;
    if (wait) queue.push([title, text]);
    else { queue.unshift([title, text]); showNext(); } // 기다리던 안내는 버리지 않고 뒤에 둔다
  };
  const showNote = dt => {
    noteT -= dt; noteAge += dt; if (noteT < -0.2 && queue.length) showNext();
    $('note').classList.toggle('show', noteT > 0);
    // 보일 때만 눌린다. 가려졌거나 사라진 창이 터치를 가로채지 않게 한다.
    const cl = document.body.classList;
    $('note').style.pointerEvents = noteT > 0 && !cl.contains('sheet') && !cl.contains('meeting') && !cl.contains('fishing') ? 'auto' : '';
  };
  // 안내창을 누르면 닫는다. 기다리는 안내가 있으면 이어서 뜬다.
  $('note').onclick = () => { noteT = 0; $('note').classList.remove('show'); $('note').style.pointerEvents = ''; };
  const book = $('book');
  const mixer = $('mixer');
  const openBook = t => { letGo(); openSheet(false); openMap(false); fx.plain(); Journal.open(t, st); book.showModal(); };
  const toggleBook = () => { if (book.open) book.close(); else openBook(); };
  $('bookBtn').onclick = toggleBook; $('bookX').onclick = () => book.close(); book.addEventListener('click', e => {
    const r = book.getBoundingClientRect();
    if (e.target === book && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) book.close();
  });
  const toggleSound = () => { st.sound = !st.sound; Sound.set(st.sound); label(); save(); };
  const label = () => { $('muteBtn').textContent = st.sound ? '소리 끄기' : '소리 켜기'; };
  const openMixer = v => { if (v) { closePet(); openSheet(false); openMap(false); } mixer.hidden = !v; if (v) boxes(); document.body.classList.toggle('mixing', v); $('soundBtn').setAttribute('aria-expanded', v); };
  $('soundBtn').onclick = () => openMixer(mixer.hidden); $('mixerX').onclick = () => openMixer(false); $('muteBtn').onclick = toggleSound;
  // 화면 효과 고르기
  const boxes = () => {
    document.querySelectorAll('[data-fx]').forEach(b => { b.checked = st.fx[b.dataset.fx] !== false; });
    $('fxAll').textContent = FX.NAMES.every(n => st.fx[n] !== false) ? '모두 끄기' : '모두 켜기';
  };
  const chooseFx = (v, names) => {
    for (const n of names) { if (v) delete st.fx[n]; else st.fx[n] = false; fx.set(v, n); }
    if (v) fx.reset();
    boxes(); save();
  };
  document.querySelectorAll('[data-fx]').forEach(b => { b.onchange = () => chooseFx(b.checked, [b.dataset.fx]); });
  $('fxAll').onclick = () => chooseFx(!FX.NAMES.every(n => st.fx[n] !== false), FX.NAMES);
  const sliders = () => { for (const k in st.vol) $(`v-${k}`).value = st.vol[k]; Sound.volumes(st.vol); };
  for (const k in st.vol) $(`v-${k}`).oninput = e => { st.vol[k] = +e.target.value; Sound.volumes(st.vol); save(); };
  sliders(); label(); Sound.set(st.sound);

  // ---------- 날씨 ----------
  const sight = { cloud: 0, rough: 0, fog: 0 }, grey = new T.Color(), dusk = new T.Color(0x121722), fall = Weather.makeFall(scene);
  let aim = {};
  Weather.create(w => { aim = w; });

  // ---------- 낚시 ----------
  const say = (title, text) => { $('fishT').textContent = title; $('fishP').textContent = text; };
  const stopFishing = () => { angler = null; bobber.visible = false; gear.hide(); camp.endFishing(); $('fish').hidden = true; document.body.classList.remove('fishing'); pressed(); };
  // 점이 지금 화면 안에 보이는가
  const seenAt = new T.Vector3();
  // 오른쪽 위 버튼들 가까이는 터치가 버튼으로 가므로 뺀다
  const onScreen = (view, x, y, z) => { seenAt.set(x, y, z).project(view); return Math.abs(seenAt.x) < 0.75 && seenAt.y > -0.55 && seenAt.y < 0.45 && !(seenAt.x > 0.2 && seenAt.y > 0.3) && seenAt.z < 1; };
  // 낚시 창에 가려지는가
  const covered = (x, z) => { const r = $('fish').getBoundingClientRect(); seenAt.set(x, 0, z).project(cam); return (seenAt.x + 1) / 2 * innerWidth < r.right + 12 && (1 - seenAt.y) / 2 * innerHeight < r.bottom + 12; };
  // 섬에서 찌를 던질 곳: 화면에 보이는 가장 가까운 물. 없으면 바다 쪽, 물가가 멀면 null.
  const shoreSpot = () => {
    const s = camp.island, p = camp.position, out = Math.atan2(p.x - s.x, p.z - s.z);
    let best = null, score = Infinity;
    for (let i = 0; i < 48; i++) {
      const a = out + i / 48 * 6.283, ux = Math.sin(a), uz = Math.cos(a);
      let r = 0; while (r < 18 && World.ground(s, p.x + ux * r, p.z + uz * r) > -0.6) r += 0.5;
      if (r >= 18) continue;
      // 물가에서 가까운 곳부터 몇 군데를 본다
      for (const off of [1, 2.5, 4.5, 7]) {
        const x = p.x + ux * (r + off), z = p.z + uz * (r + off);
        const by = Math.hypot(x - boat.x, z - boat.z);
        if (World.ground(s, x, z) > -0.6 || by < 2.2) continue;
        // 안 보이는 곳이 가장 뒤, 그다음 배 옆. 나머지는 가깝고 바다 쪽인 곳부터
        const v = r + off + (i > 24 ? 48 - i : i) * 0.15 + (by < 4 ? 30 : 0) + (onScreen(cam, x, 0, z) && !covered(x, z) ? 0 : 100);
        if (v < score) { score = v; best = { x, z }; }
      }
    }
    return best;
  };
  const castLine = () => {
    let p;
    if (shore) camp.unperch(); // 앉아 있었으면 서 있던 곳에서 던질 곳을 찾는다
    $('fish').hidden = false; // 창 크기를 재서 그 뒤는 피한다
    if (shore) {
      p = shoreSpot();
      if (!p) { note('물가로 가 주세요', '바다 가까이에서 낚시할 수 있어요.'); stopFishing(); return; }
      hand = camp.fishAt(p);
    } else {
      boat.sail = 0; boat.speed = 0; boat.turn = 0;
      p = { x: boat.x - Math.cos(boat.heading) * 4, z: boat.z + Math.sin(boat.heading) * 4 };
    }
    bobber.position.set(p.x, 0, p.z);
    angler = Fishing.create(); bobber.visible = true; $('fish').hidden = false; $('pullBtn').textContent = '당기기';
    say('낚싯줄을 던졌어요', ''); $('reel').hidden = true; $('pullBtn').hidden = true; document.body.classList.add('fishing');
  };
  const startFishing = () => {
    if (angler) return;
    letGo(); openMixer(false); openMap(false);
    castLine();
  };
  const settle = () => {
    const s = angler.state;
    if (s === 'caught') { const f = angler.fish; st.fish = Fishing.record(st.fish, f); st.bag = Bag.addFish(st.bag, f.name); say(`${f.name} ${f.size}cm`, ''); Sound.pickup(); save(); }
    else say('놓쳤어요', '');
    $('reel').hidden = true; $('pullBtn').hidden = false; $('pullBtn').textContent = '다시 던지기'; calmUntil = performance.now() + 700;
  };
  const pull = () => {
    if (!angler || performance.now() < calmUntil) return; // 남은 연타로 다시 던지지 않는다
    if (angler.state !== 'wait' && angler.state !== 'bite') castLine();
  };
  $('pullBtn').onclick = pull; $('pullBtn').onkeydown = e => { if (e.repeat) e.preventDefault(); }; // 바다에서 낚시를 그만두면 돛은 내려져 있다
  const quitFishing = () => { const sea = !shore && angler; stopFishing(); if (sea) note('돛은 손으로 움직여요', '돛대를 위로 끌어 올리세요.'); };
  $('stopBtn').onclick = () => { if (performance.now() >= calmUntil) quitFishing(); };

  // ---------- 섬에서 쉬기 ----------
  const nearIsland = () => World.ISLANDS.find(s => World.inland(s, boat.x, boat.z) * s.r > -22);
  const pressed = () => { [['sitBtn', 'sit'], ['lieBtn', 'lie'], ['guitarBtn', 'guitar']].forEach(([id, p]) => $(id).setAttribute('aria-pressed', camp.pose === p)); $('fireBtn').setAttribute('aria-pressed', camp.fire); $('restFishBtn').setAttribute('aria-pressed', !!shore && !!angler); };
  const openSheet = v => { if (v) { closePet(); openMixer(false); openMap(false); } document.body.classList.toggle('sheet', v); $('actBtn').setAttribute('aria-expanded', v); $('actBtn').setAttribute('aria-label', v ? '행동 메뉴 닫기' : '행동 메뉴 열기'); $('actBtn').textContent = v ? '▼' : '▲'; };
  const probe = new T.PerspectiveCamera();
  const moor = () => {
    const s = camp.island, m = camp.position, tall = innerWidth < innerHeight, d = tall ? 11 : 9.5, out = Math.atan2(shore.ox, shore.oz);
    // 가파른 새 섬에서는 언덕이 뱃사공을 가리는 각도를 버린다
    const hidden = () => s.shape && [...Array(10)].some((_, k) => { const t = (k + 1) / 11, c = probe.position; return World.ground(s, m.x + (c.x - m.x) * t, m.z + (c.z - m.z) * t) > m.y + 1 + (c.y - m.y - 1) * t; });
    // 물가를 따라 바라보는 각도를 차례로 시험하고, 안 되면 촘촘히 넓게 다시 찾는다
    for (const loose of [false, true]) for (const [gap, pad, range] of [[2, 3, 30], [1, 1, 45]]) for (const turn of [1.55, -1.55, 1.15, -1.15, 2, -2, 0.75, -0.75, 2.45, -2.45, 3.14]) {
      const b = out + turn;
      probe.copy(cam); probe.position.set(m.x + Math.sin(b) * Math.cos(pitch) * d, m.y + 1 + Math.sin(pitch) * d, m.z + Math.cos(b) * Math.cos(pitch) * d);
      probe.lookAt(m.x, m.y + 0.8, m.z); probe.updateMatrixWorld(true);
      if (!loose && hidden()) continue;
      let best = null, near = range;
      for (let x = m.x - range; x <= m.x + range; x += gap) for (let z = m.z - range; z <= m.z + range; z += gap) {
        const r = Math.hypot(x - m.x, z - m.z);
        if (r < near && World.inland(s, x, z) * s.r < -6 && camp.clearOf(x, z, pad) && onScreen(probe, x, 1.5, z)) { near = r; best = { x, z }; }
      }
      if (best) { boat.x = best.x; boat.z = best.z; boat.heading = Math.atan2(-shore.oz, shore.ox); return b - 0.55; }
    }
    // 끝내 못 찾으면 배가 있는 쪽을 바라본다
    return Math.atan2(m.x - boat.x, m.z - boat.z) - 0.55;
  };
  // 화면을 돌려 세우면 배가 다시 보이게 댄다
  let wasTall = innerWidth < innerHeight;
  addEventListener('resize', () => {
    const tall = innerWidth < innerHeight;
    if (tall === wasTall) return;
    wasTall = tall;
    if (shore && !angler && Math.hypot(camp.position.x - shore.x, camp.position.z - shore.z) < 12) { yaw = 0; recenter(); cam.clearViewOffset(); camA = camA0 = moor(); }
  });
  const goAshore = () => {
    const s = nearIsland(); if (!s || shore) return;
    Secrets.shuffle(s.i); // 비밀 공간 입구는 내릴 때마다 자리가 바뀐다
    stopFishing(); letGo(); openSheet(false); openMap(false); boat.speed = 0; boat.turn = 0; bump.stop(); recenter(); cam.clearViewOffset();
    // 연꽃섬은 꽃잎 섬의 좁은 길에 갇히지 않게 가운데 섬의 꽃잎 사이로 내린다
    let from = boat;
    if (s.kind === 'lotus') { const gap = 0.63 + Math.PI / 5, a = gap + Math.round((Math.atan2(boat.x - s.x, boat.z - s.z) - gap) / (Math.PI * 0.4)) * Math.PI * 0.4; from = { x: s.x + Math.sin(a) * s.r, z: s.z + Math.cos(a) * s.r }; }
    shore = camp.land(s, from.x, from.z);
    // 산호섬처럼 뚫린 곳으로 다가가면 땅이 나올 때까지 방향을 조금씩 옮겨 다시 내린다
    for (let k = 1, a = Math.atan2(from.x - s.x, from.z - s.z); k <= 24 && s.shape && World.ground(s, camp.position.x, camp.position.z) < 0.5; k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.25; shore = camp.land(s, s.x + Math.sin(b) * s.r, s.z + Math.cos(b) * s.r); } ship.crew(false); yaw = 0; pitch = 0.44; zoom = 1; camA = camA0 = moor();
    $('restT').textContent = `${s.name}에서 쉬는 중`; $('restFishBtn').textContent = '낚시'; $('landBtn').hidden = true; document.body.classList.add('rest'); pressed();
    friends.land(s.i);
    const again = st.visit.includes(s.i), greet = again && !!Villagers.of(s.i);
    met = again; greeted.clear(); folk.land(s.i, greet);
    if (!again) { st.visit.push(s.i); save(); }
    note(greet ? `${s.name} 사람들이 반겨줘요` : `${s.name}에 내렸어요`, st.pals.includes(s.i) ? '땅을 누르면 걸어가요. 배를 누르면 다시 탑니다.' : `이 섬에는 ${Animals.LIST[s.i][1]} 친구가 살아요. 배를 누르면 다시 탑니다.`);
  };
  // 모닥불이 덮지 않을 자리: 특산물과 X 표시
  const placed = () => [local, mark].filter(Boolean).map(o => o.g.position);
  const goAboard = () => {
    goOut(); endAct(); dropTower(); closePet(); goal = null; letGo(); stopFishing(); openSheet(false); openMap(false); hush(); friends.leave(); folk.leave(); $('meet').hidden = true; document.body.classList.remove('meeting'); camp.leave(); recenter(); shore = null; ship.crew(true); yaw = 0; pitch = 0.27; snap = true;
    $('restT').textContent = '항해 메뉴'; $('restFishBtn').textContent = '낚시하기'; document.body.classList.remove('rest');
  };
  $('landBtn').onclick = goAshore; $('actBtn').onclick = () => openSheet(!document.body.classList.contains('sheet'));
  // 고르면 메뉴는 내려간다
  const act = (id, f) => { $(id).onclick = () => { openSheet(false); closePet(); if (id !== 'palsBtn') friends.stop(); if (id !== 'fireBtn' && id !== 'palsBtn') goal = null; f(); }; };
  // 켜진 행동을 다시 누르면 멈춘다
  act('restFishBtn', () => { if (angler) quitFishing(); else startFishing(); pressed(); });
  for (const [id, p] of [['sitBtn', 'sit'], ['lieBtn', 'lie'], ['guitarBtn', 'guitar']]) act(id, () => { const on = camp.pose === p; stopFishing(); camp.set(on ? 'stand' : p); if (p === 'sit' && !on) faceWater(4); if (p === 'guitar' && !on) Sound.newSong(); pressed(); });
  act('cookBtn', () => openBag('cook'));
  act('fireBtn', () => { camp.toggleFire([...others().map(o => o.p), ...placed()]); pressed(); });

  // ---------- 구워 먹기 ----------
  let cook = null;
  // 모닥불 곁으로 가서 굽고 먹는다. 다 먹을 때 주머니에서 하나 뺀다.
  const startCook = (kind, key) => {
    if (!shore || inside) return;
    stopFishing(); friends.stop(); endAct(); camp.set('stand');
    if (!camp.fire) camp.toggleFire([...others().map(o => o.p), ...placed()]);
    const f = camp.firePosition;
    // 멀리 피워 둔 불은 곁에 다시 피운다
    if (Math.hypot(f.x - camp.position.x, f.z - camp.position.z) > 10) { const near = [...others().map(o => o.p), ...placed()]; camp.toggleFire(near); camp.toggleFire(near); pressed(); }
    go(Interact.approach(f, camp.position, camp.canStand, 1.6), () => {
      if (!camp.fire) return;
      const m = camp.position;
      camp.perch(m.x, m.y, m.z, Math.atan2(f.x - m.x, f.z - m.z), 'sit');
      outAct = Gestures.start(actor(m), 'grill'); outT = 0; pressed();
      cook = { kind, key, act: outAct, t: 0, eating: false, name: kind === 'fish' ? key : Specialty.NAMES[key] };
    });
  };
  const cookStep = dt => {
    if (!cook) return;
    if (outAct !== cook.act) { cook = null; return; } // 일어나면 그만둔다
    cook.t += dt;
    if (!cook.eating && cook.t > 4) {
      const next = Bag.give(st.bag, cook.kind, cook.key);
      if (!next) { cook = null; endAct(); return; }
      st.bag = next; save(); endAct(); outAct = Gestures.start(actor(camp.position), 'eat'); outT = 0; cook.act = outAct; cook.eating = true;
    } else if (cook.eating && cook.t > 8) {
      const name = cook.name; cook = null; endAct(); Sound.pickup();
      note('잘 먹었어요', `${name}${Animals.eul(name)} 노릇노릇 구워 먹었어요.`);
    }
  };

  // ---------- 멍때리기: 누우면 하늘, 앉으면 바다를 1인칭으로 ----------
  let zone = null;
  const flock = World.makeFlock(scene);
  const endZone = () => { if (!zone) return; zone = null; camp.hide(false); document.body.classList.remove('zoned'); $('zoneBtn').textContent = '멍때리기'; };
  // 바다가 트여 보이는 방향. 섬 바깥쪽부터 살핀다.
  const seaDir = () => {
    const s = camp.island, m = camp.position, eye = m.y + 1.6, out = Math.atan2(m.x - s.x, m.z - s.z);
    for (let k = 0; k < 48; k++) {
      const a = out + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.13;
      let open = true;
      for (let d = 2; d < 70 && open; d += 1) {
        const x = m.x + Math.sin(a) * d, z = m.z + Math.cos(a) * d;
        if (World.ground(s, x, z) > eye - 0.6 || (d < 20 && !camp.clearOf(x, z, 0.6))) open = false;
      }
      if (open) return a;
    }
    return out;
  };
  // 멍때리며 끌면 좌우, 위아래로 조금 둘러본다
  cv.addEventListener('pointermove', e => {
    const d = zone && zone.drag; if (!d || d.id !== e.pointerId) return;
    zone.yaw = clamp(zone.yaw + (e.clientX - d.x) * 0.0035, -0.9, 0.9);
    zone.up = clamp(zone.up + (e.clientY - d.y) * 0.0025, -0.35, 0.35);
    d.x = e.clientX; d.y = e.clientY;
  });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (zone && zone.drag && zone.drag.id === e.pointerId) zone.drag = null; });
  $('zoneBtn').onclick = () => {
    if (zone) { endZone(); return; }
    if (!shore || inside) return;
    openSheet(false); openMap(false); openMixer(false); closePet(); letGo(); goal = null;
    zone = { pose: camp.pose, a: camp.pose === 'lie' ? camp.heading : seaDir(), yaw: 0, up: 0, drag: null };
    camp.hide(true); document.body.classList.add('zoned'); $('zoneBtn').textContent = '그만하기';
  };
  const zoneStep = () => {
    if (zone && (!shore || inside || camp.pose !== zone.pose)) endZone();
    // 동물이 잠깐 앉히거나 눕히는 특기 중에는 내놓지 않는다
    $('zoneBtn').hidden = !zone && !(shore && !inside && !angler && !cook && !camp.moving && !['lap', 'onsen', 'pillow'].includes(friends.doing) && (camp.pose === 'sit' || camp.pose === 'lie'));
    document.body.classList.toggle('zbtn', !zone && !$('zoneBtn').hidden);
  };
  const zoneView = () => {
    const m = camp.position, x = Math.sin(zone.a + zone.yaw), z = Math.cos(zone.a + zone.yaw);
    if (zone.pose === 'lie') { cam.position.set(m.x, m.y + 0.8, m.z); cam.lookAt(m.x + x * 6, m.y + 6 + zone.up * 9, m.z + z * 6); return; }
    const eye = m.y + 1.6;
    cam.position.set(m.x + x * 0.4, eye, m.z + z * 0.4); cam.lookAt(m.x + x * 30, eye - Math.max(3, eye * 0.5) + zone.up * 30, m.z + z * 30);
  };

  // ---------- 배가 화면 밖일 때의 화살표 ----------
  const boatBtn = $('boatBtn'), toBoat = new T.Vector3(), seen = new T.Vector3();
  let turning = false;
  const atShore = () => Math.hypot(camp.position.x - shore.x, camp.position.z - shore.z) < 2;
  boatBtn.onclick = () => {
    if (!shore) return;
    boatBtn.blur(); turning = atShore();
    if (turning) { recenter(); cam.clearViewOffset(); const p = pitch; pitch = 0.44; camA0 = moor(); pitch = p; } // 기본 각도에서 보이게 배를 다시 댄다
    else { goal = null; camp.goTo(shore.x, shore.z, true); pressed(); }
  };
  // 시점은 툭 바뀌지 않고 천천히 돌아온다. 화면을 끌면 멈춘다.
  const easeView = dt => {
    if (!turning) return;
    if (!shore || drag || fingers.size > 1) { turning = false; return; }
    const k = 1 - Math.exp(-dt * 4);
    yaw -= yaw * k;
    pitch += (0.44 - pitch) * k; zoom += (1 - zoom) * k; camA = wrap(camA + wrap(camA0 - camA) * k);
    if (Math.abs(yaw) + Math.abs(pitch - 0.44) + Math.abs(zoom - 1) + Math.abs(wrap(camA0 - camA)) < 0.02) turning = false;
  };
  const pointBoat = () => {
    let show = !!shore && !angler;
    if (show) {
      cam.updateMatrixWorld(true); ship.root.updateMatrixWorld(true);
      ship.root.localToWorld(toBoat.set(0, 1.2, 0));
      seen.copy(toBoat).project(cam);
      show = !(seen.z < 1 && Math.abs(seen.x) < 1 && Math.abs(seen.y) < 1);
    }
    boatBtn.hidden = !show;
    if (!show) return;
    // 카메라에서 본 방향으로 화면 가장자리에 둔다
    toBoat.applyMatrix4(cam.matrixWorldInverse);
    const w = innerWidth, h = innerHeight, tall = w < h, front = toBoat.z < 0;
    const ax = front ? seen.x * w : toBoat.x, ay = front ? seen.y * h : toBoat.y, len = Math.hypot(ax, ay) || 1, dx = ax / len, dy = ay / len;
    const cx = w / 2, cy = h / 2, side = tall ? 52 : 90, left = side, right = w - side, top = tall ? 190 : 80, bottom = h - (tall ? 135 : 105);
    const t = Math.min(dx > 0 ? (right - cx) / dx : dx < 0 ? (left - cx) / dx : 1e9, dy > 0 ? (cy - top) / dy : dy < 0 ? (cy - bottom) / dy : 1e9);
    const x = cx + dx * t; let y = cy - dy * t;
    // 안내 창과 함께하기 창은 가리지 않는다
    for (const id of ['note', 'meet', 'bagBtn']) {
      const e = $(id);
      if (id === 'note' ? !e.classList.contains('show') || document.body.classList.contains('meeting') : e.hidden) continue;
      const r = e.getBoundingClientRect();
      if (x + 26 > r.left && x - 26 < r.right && y + 26 > r.top && y - 26 < r.bottom) y = r.top > h / 2 ? r.top - 34 : r.bottom + 34;
    }
    boatBtn.style.left = `${x - 26}px`; boatBtn.style.top = `${y - 26}px`;
    boatBtn.lastElementChild.style.transform = `rotate(${Math.atan2(-dy, dx)}rad) translateX(34px)`;
  };

  // ---------- 주민 말풍선 ----------
  let speaker = null, speakT = 0, tappedD = 0;
  const head = new T.Vector3();
  const hush = () => { speaker = null; $('say').hidden = true; };
  // 누른 곳에 있는 주민
  const tapped = (x, y, reach) => {
    let best = null, near = 36;
    // 누워 있는 주민은 몸이 낮고 앞뒤로 길다
    const lying = f => f.act === 'nap' ? [[0.45, -0.7], [0.45, 0], [0.45, 1.1]] : [[0.9, 0], [1.8, 0]];
    for (const f of folk.list) for (const [h, along] of lying(f)) {
      head.copy(f.g.position); head.y += h; head.x += Math.sin(f.g.rotation.y) * along; head.z += Math.cos(f.g.rotation.y) * along; head.project(cam);
      const d = Math.hypot((head.x + 1) / 2 * innerWidth - x, (1 - head.y) / 2 * innerHeight - y);
      if (head.z < 1 && d < near && cam.position.distanceTo(f.g.position) < reach) { near = d; best = f; }
    }
    tappedD = near;
    return best;
  };
  // 지금 상황에 맞는 주민의 말
  const chatter = (i, k, more) => {
    const hats = Bag.ITEMS.filter(o => st.wear.includes(o.id) && o.who === '뱃사공');
    const key = `${i}:${k}`, hello = !greeted.has(key); greeted.add(key);
    return talk.say(key, {
      i, first: hello && !met, again: hello && met, time: Weather.phase(new Date()).name, weather: aim.label, pet: st.pal,
      wear: hats.length ? hats[Math.floor(Math.random() * hats.length)].name : null,
      bag: ['fish', 'gem', 'local', 'rare', 'loot'].filter(t => Bag.total(st.bag, t)), ...more,
    });
  };
  const chat = f => {
    folk.talk(f); speaker = f; speakT = 4; $('say').textContent = chatter(camp.island.i, f.k, { act: f.act });
    offer(text => { if (!folk.list.includes(f)) return; f.hold = 4; f.goal = null; speaker = f; speakT = 4; $('say').textContent = text; $('say').hidden = false; }, () => { speakT = f.hold = 8; });
  };
  const pointSay = dt => {
    if (!speaker) return;
    speakT -= dt;
    if (speakT <= 0 || (speaker.ship ? !other || other.g !== speaker.g : !folk.list.includes(speaker))) { hush(); return; }
    head.copy(speaker.g.position); head.y += speaker.ship ? 4.5 : 2.7; head.project(cam);
    const e = $('say'); e.hidden = head.z >= 1;
    // 주민이 화면 밖으로 나가면 말풍선도 함께 나간다. 배의 것은 거래 버튼을 누를 수 있게 화면 안에 둔다.
    let x = (head.x + 1) / 2 * innerWidth, y = (1 - head.y) / 2 * innerHeight - 8;
    if (speaker.ship) { const half = e.offsetWidth / 2 + 6; x = clamp(x, half, innerWidth - half); y = clamp(y, e.offsetHeight + 6, innerHeight - 6); }
    e.style.left = `${x}px`; e.style.top = `${y}px`;
  };
  // 섬에 함께 있는 동물과 주민
  const others = () => [
    ...(friends.palPosition && !friends.doing ? [{ p: friends.palPosition, r: 0.5, w: 0.25 }] : []),
    ...(friends.wildPosition ? [{ p: friends.wildPosition, r: 0.5, w: 1 }] : []),
    ...folk.list.map(f => ({ p: f.g.position, r: 0.75, w: 1 })),
  ];

  // ---------- 동물 친구 ----------
  const pals = $('pals');
  const choose = i => { closePet(); st.pal = i; friends.setPal(i); save(); };
  const drawPals = () => {
    const pics = Animals.pictures(st.pals);
    $('palsT').textContent = `친구들 ${st.pals.length}/${Animals.LIST.length}`;
    $('palGrid').replaceChildren(...Animals.LIST.map(([, name], i) => {
      const b = document.createElement('button'), met = st.pals.includes(i), icon = document.createElement(pics[i] && met ? 'img' : 'i'), label = document.createElement('span');
      if (met && pics[i]) { icon.src = pics[i]; icon.alt = ''; } else icon.textContent = met ? Animals.LIST[i][2] : '?';
      label.textContent = met ? name : '미발견';
      b.append(icon, label);
      if (met) { // 동물마다 친밀도
        const bond = document.createElement('span'), n = Play.hearts(st.bond, i);
        bond.className = 'bond'; bond.textContent = Play.row(n); bond.setAttribute('aria-label', `친밀도 ${n}/5`); b.append(bond);
      }
      b.disabled = !met; b.setAttribute('aria-pressed', st.pal === i);
      b.onclick = () => { choose(i); drawPals(); };
      return b;
    }));
    $('palNow').textContent = st.pal < 0 ? '지금은 혼자 다녀요' : `지금 함께: ${Animals.LIST[st.pal][1]}`;
  };
  act('palsBtn', () => { letGo(); drawPals(); pals.showModal(); });
  $('alone').onclick = () => { choose(-1); drawPals(); };
  $('palsX').onclick = () => pals.close(); pals.addEventListener('click', e => { if (e.target === pals) pals.close(); });
  $('meet').onclick = () => adopt();
  const adopt = () => {
    const i = friends.wildIndex; if (i < 0 || st.pals.includes(i)) return;
    closePet(); friends.adopt(); st.pals.push(i); st.pal = i; $('meet').hidden = true; document.body.classList.remove('meeting'); Sound.pickup();
    // 동물이 폴짝 뛰고 하트가 떠오른다
    petDo('joy');
    // 곁으로 온 뒤의 자리에 띄우도록, 뜰 때가 되면 그때 위치를 잰다
    [[0, -34, 8, 30], [0.2, 6, -24, 40], [0.45, 36, 0, 26], [0.7, -14, -52, 20], [0.95, 24, -44, 18]].forEach(([d, x, y, s]) =>
      setTimeout(() => { if (friends.doing === 'joy') float('♥', 0, x, y, s); }, 250 + d * 1000));
    note(`${Animals.LIST[i][1]} 친구가 생겼어요`, '이제 함께 다녀요. ▲ 메뉴의 친구들에서 바꿀 수 있어요.'); save();
  };
  // 아직 친구가 아닌 동물 곁에 가면 함께하기를 보여준다
  const meet = () => {
    const i = friends.wildIndex, show = !!shore && i >= 0 && !st.pals.includes(i) && friends.distance() < 3.6;
    if (show && $('meet').hidden) $('meetT').textContent = `${Animals.LIST[i][2]} ${Animals.LIST[i][1]}${Animals.eul(Animals.LIST[i][1])} 만났어요 · 눌러서 함께해요`;
    $('meet').hidden = !show; document.body.classList.toggle('meeting', show);
  };

  // ---------- 주민의 집과 비밀 공간 ----------
  const room = new T.Scene(), roomCam = new T.PerspectiveCamera(46, 1, 0.1, 200), floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const roomSun = new T.DirectionalLight(), roomSky = new T.HemisphereLight(), lamp = new T.PointLight(0xffffff, 0, 16, 1.5);
  roomSun.position.set(4, 7, 6); room.add(roomSky, roomSun, lamp); room.background = new T.Color();
  const light = (bg, sky, ground, sun, hemi) => { room.background.setHex(bg); roomSky.color.setHex(sky); roomSky.groundColor.setHex(ground); roomSky.intensity = hemi; roomSun.color.setHex(sun === null ? 0xffe2b0 : 0xffffff); roomSun.intensity = sun === null ? 1.6 : sun; };
  const actor = p => scene.getObjectByProperty('position', p); // 위치 객체로 그 캐릭터를 찾는다
  // 화면 크기에 맞춰 방 전체가 들어오게 물러선다. 비밀 공간은 더 둥글고 넓다.
  const VIEW = {
    house: { look: [-0.1, 0.9, -0.4], dir: [9.3, 11.3, 19], x: [-4.8, 4.5], y: [0, 4.2], z: [-4.3, 4] },
    secret: { look: [0, 1, -0.4], dir: [8, 16, 27.9], x: [-5.2, 5.2], y: [0, 4], z: [-5.2, 4.6] },
  };
  // 새 섬의 비밀 공간은 크기가 저마다 달라 화면 범위를 따로 잡는다
  const viewOf = () => {
    if (!inside.secret) return VIEW.house;
    if (!inside.walk) return VIEW.secret;
    const v = Newlands.VIEWS[inside.i - Newlands.BASE], mid = r => (r[0] + r[1]) / 2;
    return { ...v, look: [mid(v.x), mid(v.y), mid(v.z)], dir: inside.i - Newlands.BASE === 4 ? [3, 24, 17] : VIEW.secret.dir };
  };
  // 비밀 공간은 끌어서 둘러본다. turn: 좌우로 돌린 각, tilt: 처음 높이에서 올리고 내린 각
  const TURN = 0.9, LOW = 0.24, HIGH = 1.05, UPRIGHT = new T.Vector3(0, 1, 0);
  // 돌리거나 낮추면 앞을 가리는 바깥 벽을 성기게 그려 뒤가 비치게 한다
  const CUT = { uCut: { value: 0 }, uCutDir: { value: new T.Vector2() }, uCutMid: { value: new T.Vector2() }, uCutAt: { value: new T.Vector2() }, uCutR: { value: 0 } };
  const seeThrough = mat => {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, CUT);
      s.vertexShader = 'varying vec3 vCutW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w=vec4(transformed,1.);
          #ifdef USE_INSTANCING
          w=instanceMatrix*w;
          #endif
          vCutW=(modelMatrix*w).xyz; }`);
      s.fragmentShader = 'varying vec3 vCutW; uniform float uCut,uCutR; uniform vec2 uCutDir,uCutMid,uCutAt;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if(uCut>0. && vCutW.y>.35 && length(vCutW.xz-uCutMid)>uCutR && dot(vCutW.xz-uCutAt,uCutDir)>.6 && fract(dot(floor(gl_FragCoord.xy),vec2(.25,.5)))<.75*uCut) discard;`);
    };
    mat.customProgramCacheKey = () => 'cut';
  };
  const turnRoom = (dx, dy) => {
    inside.turn = clamp(inside.turn - dx * 0.006, -TURN, TURN); inside.tilt += dy * 0.004;
    frameRoom(); placeExit();
  };
  const frameRoom = () => {
    const w = viewOf();
    const look = new T.Vector3(...w.look), dir = new T.Vector3(...w.dir).normalize(), v = new T.Vector3();
    if (inside.secret) {
      const base = Math.asin(dir.y), up = clamp(base + inside.tilt, Math.min(LOW, base), Math.max(HIGH, base)), flat = Math.hypot(dir.x, dir.z);
      inside.tilt = up - base;
      dir.set(dir.x / flat * Math.cos(up), Math.sin(up), dir.z / flat * Math.cos(up)).applyAxisAngle(UPRIGHT, inside.turn);
      CUT.uCut.value = clamp(Math.max(Math.abs(inside.turn) / 0.4, -inside.tilt / 0.2), 0, 1);
      CUT.uCutDir.value.set(dir.x, dir.z).normalize(); CUT.uCutMid.value.set(w.look[0], w.look[2]);
      CUT.uCutR.value = 0.35 * Math.min(w.x[1] - w.x[0], w.z[1] - w.z[0]);
    }
    roomCam.aspect = innerWidth / innerHeight; roomCam.updateProjectionMatrix();
    const wide = innerHeight <= 500 && innerWidth > innerHeight, tallest = wide ? 0.92 : 0.72;
    for (let d = 14; d < 90; d += 0.25) {
      roomCam.position.copy(dir).multiplyScalar(d).add(look); roomCam.lookAt(look); roomCam.updateMatrixWorld(true);
      if (w.x.every(x => w.y.every(y => w.z.every(z => { v.set(x, y, z).project(roomCam); return Math.abs(v.x) < 0.97 && Math.abs(v.y) < tallest; })))) break;
    }
  };
  addEventListener('resize', () => { if (inside) frameRoom(); });
  let told = false;
  // door: {secret: true} 또는 {k: 집 번호}
  const goIn = door => {
    if (inside || !shore) return;
    const i = camp.island.i, secret = !!door.secret, start = secret ? Secrets.START : Rooms.START;
    letGo(); openSheet(false); openMap(false); openMixer(false); hush(); closePet(); friends.stop(); goal = null; endAct(); camp.set('stand'); pressed();
    // 빈 초가집에는 주인이 없다. 둘째 집부터는 Homes 의 방.
    const hut = door.hut !== undefined ? Huts.LIST[door.hut] : door.k ? Homes.at(i, door.k) : null;
    const g = new T.Group(), made = [];
    const walk = secret && i >= Newlands.BASE ? Newlands.walkway(i - Newlands.BASE) : null; // 정해진 길
    let host = null, loot = null, parts = {};
    if (secret) {
      const space = Secrets.space(i, Gestures.keep([Interact.SECRET[i]])), [, bg, amb, sun, hemi] = Secrets.LOOK[i];
      made.push(space); loot = space.userData.loot; loot.visible = Bag.ready(st.back, i, Date.now());
      light(bg, amb, 0x504030, sun, hemi); lamp.color.setHex({ 5: 0xff5a20, 8: 0x80d0ff, 11: 0xffc050, 13: 0x8a70ff, 15: 0xff9040 }[i] || 0xfff0c0); lamp.intensity = { 4: 6, 6: 6, 7: 6, 9: 6, 10: 6, 8: 14, 22: 4 }[i] || (i >= 24 ? 8 : 24); lamp.position.set(1.4, 2.8, -1.4);
    } else if (door.k) {
      host = Villagers.make(Villagers.of(i), door.k); host.position.set(hut.host[0], 0, hut.host[1]); host.rotation.y = -0.45;
      made.push(Homes.make(i, door.k), host); light(0x15202c, 0xfff3df, 0x7a6450, null, 2.3); lamp.intensity = 0;
    } else if (hut) {
      made.push(Huts.make(door.hut)); light(0x15202c, 0xfff3df, 0x7a6450, null, 2.3); lamp.intensity = 0;
    } else {
      const [x, z, y = 0] = Rooms.PLAN[i].host, house = Rooms.make(i, World.daylight(st.day).night > 0.5, Gestures.keep(Rooms.PLAN[i].spots));
      host = Villagers.make(Villagers.of(i), door.k); host.position.set(x, y, z); host.rotation.y = -0.45;
      made.push(house, host); parts = house.userData.parts;
      light(0x15202c, 0xfff3df, 0x7a6450, null, 2.3); lamp.intensity = 0;
    }
    const me = actor(camp.position).clone(); me.position.set(start.x, 0, start.z); me.rotation.set(0, 2.6, 0); // 복사본에 남은 회전을 지운다
    if (walk) me.position.copy(walk.points[Math.min(6, walk.points.length - 1)]);
    me.children[0].traverse(o => { if (o.isGroup) o.rotation.x = 0; }); // 걷다가 들어와도 팔다리를 바로 한다
    g.add(...made, me);
    let pal = null;
    if (friends.palPosition) {
      pal = Animals.make(Animals.LIST[st.pal][0]); pal.scale.copy(actor(friends.palPosition).scale); pal.position.set(start.x - 1.2, 0, start.z + 0.5); if (walk) pal.position.copy(walk.points[0]); pal.rotation.y = 2.4; made.push(pal); g.add(pal);
      Ships.dressPet(pal, st.pal, st.wear);
      // 바깥에서와 같은 몸짓을 하도록 종류와 다리를 알려 준다
      pal.rotation.order = 'YXZ'; pal.userData.kind = Animals.LIST[st.pal][0];
      pal.userData.legs = pal.children.filter(m => m.userData.leg || (m.position.y < 0.3 && m.position.y > 0 && m.geometry && m.geometry.type !== 'ConeGeometry')).map(m => ({ m }));
    }
    // 나가는 곳: 문틀과 화살표
    const exit = walk ? walk.points[0] : { x: (secret ? Secrets : Rooms).MAT.x, y: 0, z: (secret ? Secrets : Rooms).MAT.z };
    const frame = new T.Group(), wood = new T.MeshLambertMaterial({ color: 0x8a5a34 }), gold = new T.MeshBasicMaterial({ color: 0xffd23a });
    const piece = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m.clone()); o.position.set(x, y, z); frame.add(o); return o; };
    for (const s of [-1, 1]) piece(new T.BoxGeometry(0.13, 2.2, 0.13), wood, s * 0.95, 1.1, 0.4);
    piece(new T.BoxGeometry(2.05, 0.18, 0.18), wood, 0, 2.28, 0.4);
    piece(new T.ConeGeometry(0.22, 0.4, 4), gold, -0.95, 2.7, 0.4).rotation.x = Math.PI;
    frame.position.set(exit.x, exit.y || 0, exit.z); made.push(frame); g.add(frame);
    room.add(g);
    // 비밀 공간의 벽과 장식만 비치게 손본다. 사람과 동물은 그대로 둔다
    CUT.uCut.value = 0; if (secret && i !== 22) made[0].traverse(o => { if (o.isMesh) seeThrough(o.material); });
    inside = { turn: 0, tilt: 0, i, k: door.k || 0, secret, hut, g, made, host, loot, me, pal, walk, at: walk ? Math.min(6, walk.points.length - 1) : 0, door, to: 0, way: [], then: null, used: null, fx: {}, parts, base: {}, phase: 0, speak: 0 };
    for (const k in parts) inside.base[k] = parts[k].rotation.clone();
    inside.to = inside.at;
    $('roomT').textContent = `${camp.island.name} · ${secret ? Secrets.ITEMS[i][1] : hut ? hut.name : '주민의 집'}`; $('roomT').hidden = false;
    $('meet').hidden = true; document.body.classList.remove('meeting'); document.body.classList.add('indoor'); frameRoom();
    inside.exit = exit; placeExit();
    if (!told) { told = true; note('반짝이는 것을 눌러 보세요', '문틀 쪽을 누르면 밖으로 나가요.'); }
  };
  const goOut = () => {
    if (!inside) return;
    if (inside.used && inside.used.act) inside.used.act.stop();
    letGo(); hush(); closePet(); room.remove(inside.g);
    // 뱃사공은 바깥의 것을 빌려 쓴 복사본이라 모양을 지우지 않는다
    for (const o of inside.made) o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (o !== inside.host) m.material.dispose(); } });
    glints.begin(); glints.end(); inside = null; CUT.uCut.value = 0; $('roomT').hidden = true; $('exitTag').hidden = true; document.body.classList.remove('indoor');
  };
  // `나가기` 표시는 문틀 바로 위에 둔다. 다가갔을 때만 보이고, 화면 밖으로는 나가지 않는다
  const placeExit = () => {
    const at = inside.exit, q = screenAt({ x: at.x, y: (at.y || 0) + 2.6, z: at.z + 0.4 }, 0, roomCam), e = $('exitTag');
    const p = inside.me.position; e.hidden = Math.hypot(p.x - at.x, p.z - at.z) > 2.5; e.style.left = `${clamp(q.x, 56, innerWidth - 56)}px`; e.style.top = `${clamp(q.y, 70, innerHeight - 40)}px`;
  };
  const pickUp = () => {
    const i = inside.i, name = Secrets.ITEMS[i][0];
    const got = Bag.pick(st.bag, st.back, i, Date.now());
    if (!got) return;
    Object.assign(st, got); if (!st.gem.includes(i)) st.gem.push(i); inside.loot.visible = false;
    note(`${name}${Animals.eul(name)} 주웠어요`, '주머니에 담았어요. 한참 뒤에 다시 생겨요.'); Sound.pickup(); save();
  };
  // 손님은 주인을 뚫고 지나가지 못한다
  const roomFloor = (x, z) => inside.secret ? Secrets.canStand(inside.i, x, z) : Rooms.canStand(inside.hut || inside.i, x, z) && !(inside.hut && inside.hut.path && !Homes.within(inside.hut.path, x, z));
  // 이미 주인 곁에 겹쳐 있으면, 멀어지는 쪽으로는 언제나 걸을 수 있다
  const roomStand = (x, z) => {
    const h = inside.host && inside.host.position, d = h ? Math.hypot(x - h.x, z - h.z) : Infinity;
    return roomFloor(x, z) && (d > 0.9 || d > Math.hypot(inside.me.position.x - h.x, inside.me.position.z - h.z));
  };
  const screenAt = (p, h, cm) => { const v = new T.Vector3(p.x, p.y + h, p.z).project(cm); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };
  const roomSpots = () => inside.secret ? [Interact.SECRET[inside.i]] : (inside.hut || Rooms.PLAN[inside.i]).spots;
  // 걸어가서 then 을 한다
  const walkTo = (p, then) => { inside.way = Rooms.path(inside.me.position, p, roomStand); inside.then = then; inside.goal = p; };
  // 정해진 길에서는 점 번호로 걸어간다
  const walkAlong = (to, then) => { inside.to = to; inside.then = then; };
  const lootSpot = () => (inside.walk ? Newlands.LOOTS[inside.i - Newlands.BASE] : [Secrets.LOOT.x, inside.i === 6 ? 1 : 1.75, Secrets.LOOT.z]);
  const roomSay = (text, at, h) => { inside.speak = 4; inside.speakAt = at; inside.speakH = h; $('say').innerHTML = text; $('say').hidden = false; };
  // 계단과 사다리: s 는 아래에서부터 온 거리. up 이 아니면 내려오는 중이고, 다 내려오면 after 를 한다.
  const span = (pts, n) => Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1], pts[n][2] - pts[n - 1][2]);
  const startClimb = spot => { const p = inside.me.position; inside.climb = { spot, pts: [[p.x, p.y, p.z], ...spot.climb], s: 0, up: true, after: null }; };
  const climbStep = dt => {
    const c = inside.climb, me = inside.me, total = c.pts.slice(1).reduce((sum, _, n) => sum + span(c.pts, n + 1), 0);
    c.s = clamp(c.s + (c.up ? 1 : -1) * 2.4 * dt, 0, total);
    let n = 1, left = c.s;
    while (n < c.pts.length - 1 && left > span(c.pts, n)) left -= span(c.pts, n++);
    const a = c.pts[n - 1], b = c.pts[n], t = Math.min(1, left / (span(c.pts, n) || 1));
    me.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
    const flat = Math.hypot(b[0] - a[0], b[2] - a[2]), ladder = flat < 0.3, way = c.up ? 1 : -1;
    me.rotation.y = ladder ? c.spot.face : Math.atan2((b[0] - a[0]) * way, (b[2] - a[2]) * way);
    inside.phase += dt * 9;
    // 사다리에서는 무릎을 번갈아 올리고, 계단에서는 걷는다
    const k = Math.sin(inside.phase), legs = me.children[0].children;
    legs[2].rotation.x = ladder ? -Math.max(0, k) * 0.9 : k * 0.6; legs[3].rotation.x = ladder ? -Math.max(0, -k) * 0.9 : -k * 0.6;
    if (c.up && c.s >= total) { inside.climb = null; legs[2].rotation.x = legs[3].rotation.x = 0; use(c.spot); inside.used.pts = c.pts; }
    else if (!c.up && c.s <= 0) { inside.climb = null; legs[2].rotation.x = legs[3].rotation.x = 0; if (c.after) c.after(); }
  };
  const getUp = () => {
    if (inside.climb) { inside.climb.up = false; inside.climb.after = null; return; }
    const u = inside.used; if (!u) return;
    inside.used = null; if (u.act) u.act.stop(); Interact.pose(inside.me, 'stand');
    if (u.pts) { // 올라간 길을 따라 걸어 내려온다
      const end = u.pts[u.pts.length - 1]; inside.me.position.set(end[0], end[1], end[2]);
      inside.climb = { spot: u.spot, pts: u.pts, s: u.pts.slice(1).reduce((sum, _, n) => sum + span(u.pts, n + 1), 0), up: false, after: null };
    } else inside.me.position.set(u.back.x, u.back.y, u.back.z);
    const part = inside.parts[u.spot.fx]; if (part) { part.rotation.copy(inside.base[u.spot.fx]); part.scale.setScalar(1); }
  };
  const use = spot => {
    const me = inside.me, back = { x: me.position.x, y: me.position.y, z: me.position.z };
    if (spot.seat) { const [x, y, z, ry] = spot.seat; me.position.set(x, y, z); me.rotation.y = ry; }
    else me.rotation.y = Gestures.face(Math.atan2(spot.at[0] - me.position.x, spot.at[2] - me.position.z), Math.atan2(roomCam.position.x - me.position.x, roomCam.position.z - me.position.z));
    const n = roomSpots().indexOf(spot), name = inside.secret ? Gestures.SECRET[inside.i] : inside.hut ? spot.motion : Gestures.HOUSE[inside.i][n];
    // 주민이 여럿인 먼바다 섬의 집은 상호작용마다 따로 그린 자세와 소품이 있다
    const play = !inside.secret && (inside.hut ? spot.play : Farlands.PLAY[inside.i] && Farlands.PLAY[inside.i][n]);
    // 말풍선 대신 동작으로 보여준다. 새 물건을 만들지 않고 방에 있는 물건을 움직인다
    const stuff = inside.made[0].children.filter(m => m.isMesh).map(m => {
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      return { x: m.position.x, y: m.position.y, z: m.position.z, r: m.geometry.boundingSphere.radius * Math.max(m.scale.x, m.scale.y, m.scale.z), ref: m };
    });
    const where = inside.secret ? '' : inside.door.hut !== undefined ? `hut${inside.door.hut}` : inside.k ? `${inside.i}.${inside.k}` : `house${inside.i}`;
    const spotNo = roomSpots().indexOf(spot), house = !inside.secret && !inside.hut && !inside.k && Acts.hasHouse(inside.i, spotNo);
    const own = house || inside.secret && Acts.hasSecret(inside.i); // 곳 전용 연출이 있으면 가구를 고르지 않는다
    const bare = own || Gestures.BARE.includes(`${where}:${roomSpots().indexOf(spot)}`);
    const picked = Gestures.choose(name, bare ? [] : stuff, spot.at, spot), items = picked.list.map(p => p.ref);
    const center = items.reduce((c, m) => c.add(m.position), new T.Vector3()).divideScalar(items.length || 1);
    // 손에 들지 않는 것은 팔이 닿게 가까이 다가선다
    if (items.length && picked.mode !== 'hold' && !spot.seat && !spot.climb && spot.pose === 'stand' && !inside.walk) {
      const dx = me.position.x - center.x, dz = me.position.z - center.z, d = Math.hypot(dx, dz);
      for (let want = 0.9; want < d; want += 0.2) {
        const x = center.x + dx / d * want, z = center.z + dz / d * want;
        if (roomStand(x, z)) { me.position.x = x; me.position.z = z; break; }
      }
    }
    Interact.pose(me, spot.pose);
    if (play) { inside.used = { spot, back, t: 0, act: play(me, inside.made[0]), own: true }; stepAside(spot.at); if (spot.say && Array.isArray(spot.say)) note(...spot.say); Sound.pickup(); return; }
    let act = Gestures.start(me, name, inside.i === 19 && name === 'dip' ? 0.55 : 0, { mode: picked.mode, items, center, aim: !!spot.hold });
    if (own) {
      const gest = act, c = { man: me, world: inside.made[0], cam: roomCam, parts: inside.parts };
      const more = house ? Acts.house(inside.i, spotNo, c) : Acts.secret(inside.i, c);
      if (more) { let last = 0; act = { update: t => { gest.update(t); more.update(t - last); last = t; }, stop: () => { more.stop(); gest.stop(); } }; }
    }
    inside.used = { spot, back, t: 0, act, own };
    stepAside(spot.at);
    Sound.pickup();
  };
  // 주인이 화면에서 캐릭터나 누른 물건을 가리면, 곧게 걸어갈 수 있는 가까운 자리로 비켜선다
  const stepAside = at => {
    const host = inside.host; if (!host || host.position.y !== 0) return;
    const home = inside.home || (inside.home = { x: host.position.x, z: host.position.z });
    inside.me.updateMatrixWorld(true);
    const man = inside.me.children[0].getWorldPosition(new T.Vector3()), a = screenAt(man, 1.2, roomCam), one = Math.abs(screenAt(man, 2.2, roomCam).y - a.y);
    const thing = screenAt({ x: at[0], y: 0, z: at[2] }, at[1] - 0.4, roomCam), apart = (b, c, w, h) => Math.abs(b.x - c.x) > w * one || Math.abs(b.y - c.y) > h * one;
    const clear = (x, z) => { const b = screenAt({ x, y: 0, z }, 1.2, roomCam); return b.x > 0 && b.x < innerWidth && apart(b, a, 1.4, 2.4) && apart(b, thing, 1.3, 1.8) && Math.hypot(x - man.x, z - man.z) > 1.2; };
    inside.aside = null;
    if (clear(home.x, home.z)) return;
    const from = host.position, walkable = (x, z) => [...Array(8)].every((_, k) => roomFloor(from.x + (x - from.x) * (k + 1) / 8, from.z + (z - from.z) * (k + 1) / 8));
    for (let r = 0.8; r <= 4 && !inside.aside; r += 0.4) for (let q = 0; q < 16 && !inside.aside; q++) {
      const x = home.x + Math.cos(q * Math.PI / 8) * r, z = home.z + Math.sin(q * Math.PI / 8) * r;
      if (clear(x, z) && walkable(x, z)) inside.aside = { x, z };
    }
  };
  const goSpot = spot => (inside.walk ? walkAlong(inside.walk.stops[spot.s], () => use(spot)) : walkTo({ x: spot.from[0], z: spot.from[1] }, () => (spot.climb ? startClimb(spot) : use(spot))));
  // 누를 수 있는 것: 주인, 발판, 보물, 가구
  const roomTargets = () => {
    const list = [], add = (p, h, reach, run, spot) => { const q = screenAt(p, h, roomCam); list.push({ x: q.x, y: q.y, reach, run, spot }); };
    const unit = Math.max(30, Math.min(innerWidth, innerHeight) * 0.09), mat = inside.secret ? Secrets.MAT : Rooms.MAT;
    if (inside.host) for (const h of [0.9, 1.8]) add(inside.host.position, h, unit, () => { roomSay(chatter(inside.i, inside.k, { room: inside.k ? inside.hut.name : inside.i }), inside.host.position, 2.7); offer(text => roomSay(text, inside.host.position, 2.7), () => { inside.speak = 8; }); });
    const way = inside.walk, door = way ? way.points[0] : { x: mat.x, y: 0, z: mat.z };
    for (const [h, dz, k = 1.2] of [[0.1, 0], [1.4, 0.4, 0.7], [0, 1.3]]) add({ x: door.x, y: door.y || 0, z: door.z + dz }, h, unit * k, () => (way ? walkAlong(0, goOut) : walkTo(mat, goOut)));
    if (inside.secret && Bag.ready(st.back, inside.i, Date.now())) {
      const [x, y, z] = lootSpot();
      add({ x, y: 0, z }, y, unit * 1.3, () => (way ? walkAlong(way.points.length - 1, pickUp) : walkTo({ x: Secrets.LOOT.x, z: Secrets.LOOT.z + 1.1 }, pickUp)));
    }
    if (inside.pal) add(inside.pal.position, 0.6, unit, openPet);
    for (const spot of roomSpots()) add({ x: spot.at[0], y: spot.at[1], z: spot.at[2] }, 0, unit * 1.4, () => goSpot(spot), spot);
    return list;
  };
  const roomTap = (x, y) => {
    const hit = Interact.pick(roomTargets(), x, y), was = inside.used;
    const high = inside.climb ? inside.climb.spot : was && was.pts ? was.spot : null;
    const floorAt = () => {
      const ray = new T.Raycaster(), p = new T.Vector3();
      ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), roomCam);
      return ray.ray.intersectPlane(floorPlane, p) ? p : null;
    };
    // 내려오는 중에 올라가던 곳을 다시 누르면 도로 올라간다
    if (high && inside.climb && !inside.climb.up && hit && hit.spot === high) { inside.climb.up = true; inside.climb.after = null; return; }
    getUp(); inside.then = null; inside.way = []; inside.to = inside.at;
    // 위에 있으면 먼저 내려온 다음에 누른 일을 한다 (올라간 곳을 다시 누르면 내려오기만).
    // 그 사이에 화면이 돌아가도 되게, 누른 것은 지금 정해 둔다.
    if (high) {
      const p = hit ? null : floorAt();
      inside.climb.after = hit ? (hit.spot === high ? null : hit.run) : p && (() => walkTo(p, null));
      return;
    }
    if (hit) { if (!was || was.spot !== hit.spot) hit.run(); return; }
    if (inside.walk) { // 누른 곳에서 화면상 가장 가까운 길의 점으로
      let best = -1, near = Math.min(innerWidth, innerHeight) * 0.2;
      inside.walk.points.forEach((q, n) => { const c = screenAt(q, 0, roomCam), d = Math.hypot(c.x - x, c.y - y); if (d < near) { near = d; best = n; } });
      if (!was && best >= 0) walkAlong(best, null);
      return;
    }
    const p = floorAt();
    if (!was && p) walkTo(p, null);
  };
  // 가구의 움직임
  const roomFx = dt => {
    inside.t = (inside.t || 0) + dt;
    CUT.uCutAt.value.set(inside.me.position.x, inside.me.position.z);
    const t = inside.t, u = inside.used, fx = u && u.spot.fx, part = inside.parts;
    if (part.wheel) part.wheel.rotation.z -= dt * (fx === 'wheel' ? 2.2 : 0.5);
    if (part.fire) part.fire.scale.set(1, (fx === 'fire' ? 1.35 : 1) + Math.sin(t * 11) * 0.09, 1);
    if (!u) return;
    u.t += dt; if (u.act) u.act.update(u.t);
    const sway = Math.sin(u.t * 2.2), ease = Math.min(1, u.t * 2);
    if (fx === 'swing' && part.swing) { const a = sway * 0.16 * ease; part.swing.rotation.x = a; inside.me.position.z = u.spot.seat[2] - Math.sin(a) * 2.35; }
    if (fx === 'hammock' && part.hammock) { const a = sway * 0.09 * ease; part.hammock.rotation.z = a; inside.me.position.x = u.spot.seat[0] + Math.sin(a) * 1.1; }
    if (fx === 'chair' && part.chair) part.chair.rotation.z = sway * 0.07 * ease;
    if (fx === 'helm' && part.helm && !u.own) part.helm.rotation.z = Math.sin(u.t * 1.6) * 1.4;
    if (fx === 'blind' && part.blind) part.blind.scale.y = 1 - 0.75 * ease;
    if (fx === 'lid' && part.lid) part.lid.rotation.x = -1.1 * ease;
    if (fx === 'glass' && part.glass) part.glass.rotation.z = Math.PI * Math.min(1, u.t * 1.5);
    if (fx === 'glow' && part.glow) part.glow.scale.setScalar(1 + Math.abs(Math.sin(u.t * 4)) * 0.1);
  };
  // 뱃사공의 다리: upright 묶음의 셋째, 넷째
  const roomStep = dt => {
    if (inside.loot) inside.loot.visible = Bag.ready(st.back, inside.i, Date.now()); // 안에 있는 동안 다시 생길 수 있다
    const { me, host, pal } = inside, p = me.position;
    const f = (keys.u || 0) - (keys.d || 0), r = (keys.r || 0) - (keys.l || 0);
    let moving = false, step = 3.5 * dt;
    const go = (x, z) => { me.rotation.y = Math.atan2(x - p.x, z - p.z); p.x = x; p.z = z; moving = true; };
    if (inside.walk) { // 길 위: 위·오른쪽은 앞으로, 아래·왼쪽은 뒤로
      const way = inside.walk.points, key = (f || r) && (f > 0 || (!f && r > 0) ? 1 : -1);
      if (key) { getUp(); inside.then = null; inside.to = clamp(inside.at + key * 2, 0, way.length - 1); }
      // 한 장면에 한 점보다 적게 갈 때는 남은 만큼을 모았다가 옮긴다
      inside.left = inside.at === inside.to ? 0 : (inside.left || 0) + step / 0.2;
      if (inside.at !== inside.to) moving = true;
      let n = Math.floor(inside.left); inside.left -= n;
      for (; n > 0 && inside.at !== inside.to; n--) {
        inside.at += Math.sign(inside.to - inside.at);
        const q = way[inside.at]; if (Math.hypot(q.x - p.x, q.z - p.z) > 0.01) me.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); p.set(q.x, q.y, q.z);
      }
    } else if (f || r) { // 방향키: 막힌 쪽으로는 가지 않는다
      getUp(); inside.way = []; inside.then = null;
      const k = step / Math.hypot(r, f), c = Math.cos(inside.turn), s = Math.sin(inside.turn), x = p.x + (r * c - f * s) * k, z = p.z - (r * s + f * c) * k; // 돌려 본 화면의 위·오른쪽으로 간다
      if (inside.climb) { /* 다 내려온 뒤에 움직인다 */ } else if (roomStand(x, z)) go(x, z); else if (r && roomStand(x, p.z)) go(x, p.z); else if (f && roomStand(p.x, z)) go(p.x, z);
    }
    while (inside.way.length && step > 1e-4) {
      const n = inside.way[0], d = Math.hypot(n.x - p.x, n.z - p.z);
      if (d <= step) { if (d > 1e-4) go(n.x, n.z); step -= d; inside.way.shift(); } else { go(p.x + (n.x - p.x) * step / d, p.z + (n.z - p.z) * step / d); step = 0; }
    }
    if (moving) inside.phase += dt * 9;
    const s = moving ? Math.sin(inside.phase) * 0.6 : 0;
    me.children[0].children[2].rotation.x = s; me.children[0].children[3].rotation.x = -s;
    if (inside.climb) { climbStep(dt); if (!inside) return; }
    if (inside.then && !inside.way.length && (!inside.walk || inside.at === inside.to)) {
      // 길이 막혀 닿지 못했으면 아무것도 하지 않는다
      const then = inside.then; inside.then = null;
      // 설 자리가 물건에 조금 걸치는 곳이 있어 1 까지는 닿은 것으로 본다
      if (inside.walk || then === goOut || Math.hypot(p.x - inside.goal.x, p.z - inside.goal.z) < 1) then();
      if (!inside) return;
    }
    roomFx(dt); placeExit();
    glints.begin();
    for (const sp of roomSpots()) if (!inside.used || inside.used.spot !== sp) glints.at(sp.at[0], sp.at[1] + (inside.secret ? 0.5 : 0.2), sp.at[2], inside.t);
    glints.end();
    // 친구의 몸짓: 따라올 때는 걷고, 뱃사공이 눕거나 앉으면 따라 한다. base 는 발 디딘 높이.
    const petMove = (walking, base) => {
      const rest = inside.used && (inside.used.act && inside.used.act.rest || inside.used.spot.pose);
      const o = Animals.move(pal, walking ? 'walk' : rest === 'lie' ? 'sleep' : rest === 'sit' ? 'sit' : 'idle', clock, clock * 11, dt);
      pal.rotation.x = o.rx; pal.rotation.z = o.rz; pal.position.y = base + o.y;
      Animals.settle(pal, () => base);
    };
    if (pal && inside.walk) { // 길 위에서는 뒤를 따라온다
      const q = pal.position, b = inside.walk.points[Math.max(0, inside.at - 6)];
      if (Math.hypot(b.x - q.x, b.z - q.z) > 0.01) pal.rotation.y = Math.atan2(b.x - q.x, b.z - q.z);
      const walking = moving || Math.hypot(b.x - q.x, b.z - q.z) > 0.05;
      q.set(b.x, b.y, b.z); petMove(walking, b.y);
    } else if (pal) {
      const q = pal.position, d = inside.climb || (inside.used && inside.used.pts) ? 0 : Math.hypot(p.x - q.x, p.z - q.z); // 위에 있으면 아래에서 기다린다
      let hop = 0, walking = false;
      if (d > 1.5) {
        const n = Rest.walk(q, p, dt, roomStand, 3);
        if (n.moving) { pal.rotation.y = Math.atan2(n.x - q.x, n.z - q.z); q.x = n.x; q.z = n.z; walking = true; }
      }
      if (inside.petT > 0) { inside.petT -= dt; hop = Math.abs(Math.sin(clock * 11)) * 0.25; }
      petMove(walking, hop); // hop: 쓰다듬으면 뛴다
    }
    const to = host && inside.home && (inside.used && inside.aside || inside.home), far = to ? Math.hypot(to.x - host.position.x, to.z - host.position.z) : 0;
    const hk = far > 0.02 ? Math.min(1, 3 * dt / far) : 0, nx = host && hk ? host.position.x + (to.x - host.position.x) * hk : 0, nz = host && hk ? host.position.z + (to.z - host.position.z) * hk : 0;
    const near = hk ? Math.hypot(nx - p.x, nz - p.z) : 0, held = hk && near < 1.1 && near < Math.hypot(host.position.x - p.x, host.position.z - p.z);
    if (hk && !held) { host.rotation.y = Math.atan2(nx - host.position.x, nz - host.position.z); host.position.x = nx; host.position.z = nz; }
    else if (host && host.position.y === 0) host.rotation.y = Animals.turn(host.rotation.y, Math.hypot(p.x - host.position.x, p.z - host.position.z) < 3.5 || inside.speak > 0 ? Math.atan2(p.x - host.position.x, p.z - host.position.z) : -0.45, 1 - Math.exp(-dt * 5));
    if (inside.speak > 0) {
      inside.speak -= dt;
      if (inside.speak <= 0) $('say').hidden = true;
      else {
        const q = screenAt(inside.speakAt, inside.speakH, roomCam), e = $('say'), half = e.offsetWidth / 2 + 6;
        e.style.left = `${clamp(q.x, half, innerWidth - half)}px`; e.style.top = `${clamp(q.y - 8, e.offsetHeight + 6, innerHeight - 6)}px`;
      }
    }
  };

  // ---------- 주머니, 선물, 거래 ----------
  const pouch = $('bag');
  // mode: pouch(주머니) | gift(주민에게 선물) | shop(배와 거래)
  let mode = 'pouch', bagTab = 'sell', chosen = null, taker = null, port = 0, shelfFull = false;
  const TABS = { cook: [['fish', '물고기'], ['local', '특산물']], pouch: [['sell', '팔 것'], ['local', '특산물'], ['own', '산 것'], ['gem', '보물']], gift: [['fish', '물고기'], ['gem', '보물'], ['local', '특산물']], shop: [['sell', '팔기'], ['buy', '사기']], feed: [['fish', '물고기']] };
  const fishCells = () => Fishing.FISH.filter(([n]) => st.bag.fish[n]).map(([n]) => ({ kind: 'fish', key: n, name: n, svg: Journal.fishSvg(n), n: st.bag.fish[n] }));
  const gemCells = () => st.bag.gem.map((n, i) => ({ kind: 'gem', key: i, name: Secrets.ITEMS[i][0], svg: Secrets.icon(i), n })).filter(o => o.n);
  const localCells = () => st.bag.local.map((n, i) => ({ kind: 'local', key: i, n })).filter(o => o.n).map(o => ({ ...o, name: Specialty.NAMES[o.key], svg: `<img src="${Specialty.icons()[o.key] || ''}" alt="">` }));
  // 지도의 보물. 주머니에서는 눌러서 배에 전시한다
  const lootCells = () => st.bag.loot.map((n, i) => ({ kind: 'loot', key: i, n })).filter(o => o.n).map(o => ({ ...o, name: Treasure.NAMES[o.key], svg: `<img src="${Treasure.icons()[o.key] || ''}" alt="">`, ...(mode === 'pouch' ? { on: st.deco.includes(Bag.GEMS + o.key), sub: st.deco.includes(Bag.GEMS + o.key) ? '장식 중' : '' } : {}) }));
  const total = t => Bag.total(st.bag, t) + (t === 'gem' ? Bag.total(st.bag, 'loot') : 0);
  const shelfKey = (kind, key) => (kind === 'loot' ? Bag.GEMS + key : key);
  const itemCell = (o, sub) => ({ kind: 'item', key: o.id, name: o.name, svg: `<i>${o.icon}</i>`, sub });
  const RAW = [1, 6, 8, 15, 22]; // 구울 수 없는 특산물: 솔방울, 소라껍데기, 눈꽃빙수, 옛 동전, 양피지
  const cookCells = tab => tab === 'fish' ? fishCells().filter(o => o.key !== '낡은 장화') : localCells().filter(o => !RAW.includes(o.key));
  const bagItems = () => mode === 'cook' ? cookCells(bagTab) : mode === 'feed' ? fishCells().filter(o => o.key !== '낡은 장화') : bagTab === 'fish' ? fishCells() : bagTab === 'gem' ? [...(mode === 'pouch' ? [] : gemCells()), ...lootCells()] : bagTab === 'local' ? [...localCells(), ...(mode === 'pouch' ? rareCells() : [])]
    : bagTab === 'own' ? Bag.ITEMS.filter(o => st.own.includes(o.id)).map(o => ({ ...itemCell(o, st.wear.includes(o.id) ? '착용 중' : o.who), on: st.wear.includes(o.id) }))
    : bagTab === 'buy' ? Bag.ITEMS.filter(o => o.ship === port).map(o => ({ ...itemCell(o, st.own.includes(o.id) ? '샀어요' : `🐚 ${o.price}`), off: st.own.includes(o.id) }))
    : [...fishCells(), ...gemCells(), ...lootCells(), ...localCells(), ...rareCells()].map(o => (mode === 'shop' ? { ...o, sub: `🐚 ${Bag.price(o.kind, o.key, port)}${(o.kind === 'rare' || o.kind === 'loot') && st.deco.includes(shelfKey(o.kind, o.key)) ? ' · 장식 중' : ''}` } : o));
  const rareCells = () => st.bag.rare.map((n, i) => ({ kind: 'rare', key: i, n })).filter(o => o.n).map(o => ({ ...o, name: Keepsakes.NAMES[o.key], svg: `<img src="${Keepsakes.icons()[o.key] || ''}" alt="">`, ...(mode === 'pouch' ? { on: st.deco.includes(o.key), sub: st.deco.includes(o.key) ? '장식 중' : '' } : {}) }));
  const goods = () => total('fish') + total('gem') + total('local');
  const count2 = t => t === 'own' ? st.own.length : t === 'buy' ? '' : t === 'sell' ? goods() + Bag.total(st.bag, 'rare') : t === 'gem' && mode === 'pouch' ? Bag.total(st.bag, 'loot') : total(t) + (t === 'local' && mode === 'pouch' ? Bag.total(st.bag, 'rare') : 0);
  let drawn = null; // 그릴 때의 주머니와 동전
  const drawBag = () => {
    drawn = [st.bag, st.coin];
    const items = bagItems(), pick = items.find(o => `${o.kind}:${o.key}` === chosen && !o.off);
    const coin = `<small>🐚 ${st.coin}</small>`;
    $('bagT').innerHTML = mode === 'cook' ? '무엇을 구워 먹을까요?' : mode === 'feed' ? '어떤 물고기를 줄까요?' : mode === 'gift' ? '무엇을 선물할까요?' : mode === 'shop' ? `${Ships.KINDS[port].name} ${coin}` : `주머니 ${coin}`;
    [...$('bagTabs').children].forEach((b, i) => { b.hidden = !TABS[mode][i]; if (!b.hidden && TABS[mode][i][0] === 'gem' && mode === 'pouch') b.hidden = !Bag.total(st.bag, 'loot'); if (b.hidden) return; const [t, label] = TABS[mode][i]; b.dataset.t = t; b.textContent = `${label} ${mode === 'shop' ? '' : mode === 'cook' ? cookCells(t).reduce((a, o) => a + o.n, 0) : count2(t)}`.trim(); b.setAttribute('aria-pressed', t === bagTab); });
    $('bagGrid').replaceChildren(...items.map(o => {
      const b = document.createElement('button'), label = document.createElement('span');
      b.innerHTML = o.svg; label.textContent = o.name; b.append(label);
      if (o.sub) { const t = document.createElement('span'); t.textContent = o.sub; b.append(t); }
      if (o.n) { const num = document.createElement('b'); num.textContent = o.n; b.append(num); }
      const act = mode === 'cook' || mode === 'gift' || mode === 'feed' || mode === 'shop' || o.kind === 'item' || (o.kind === 'rare' && bagTab === 'local') || (o.kind === 'loot' && bagTab === 'gem');
      b.disabled = !act || !!o.off; b.setAttribute('aria-pressed', !!(o.on || chosen === `${o.kind}:${o.key}`));
      b.onclick = () => {
        if (mode === 'pouch') { if (o.kind === 'rare' || o.kind === 'loot') { const d = shelfKey(o.kind, o.key); shelfFull = st.deco.length >= Bag.DECO && !st.deco.includes(d); st.deco = Bag.decorate(st.deco, st.bag, d); } else st.wear = Bag.toggle(st.own, st.wear, o.key); redress(); save(); }
        else chosen = `${o.kind}:${o.key}`;
        drawBag();
      };
      return b;
    }));
    let tip = '', label = '', can = true;
    if (mode === 'cook') { tip = items.length ? '' : '구워 먹을 것이 없어요. 낚시하거나 특산물을 주워 보세요.'; if (pick) label = `${pick.name} 구워 먹기`; }
    else if (mode === 'feed') { tip = items.length ? '' : '줄 물고기가 없어요. 낚시해 보세요.'; if (pick) label = `${pick.name} 1마리 주기`; }
    else if (!items.length) tip = bagTab === 'own' ? '아직 산 것이 없어요. 바다에서 배를 만나 보세요.' : bagTab === 'gem' ? '아직 보물이 없어요. 비밀 공간을 찾아보세요.' : bagTab === 'local' ? '아직 특산물이 없어요. 섬에서 반짝이는 것을 찾아보세요.' : bagTab === 'fish' ? '아직 물고기가 없어요. 낚시해 보세요.' : '아직 팔 것이 없어요. 낚시하거나 보물을 찾아보세요.';
    else if (mode === 'pouch') tip = bagTab === 'own' ? '누르면 착용하고, 다시 누르면 벗어요.' : (bagTab === 'local' || bagTab === 'gem') && shelfFull ? `배에는 ${Bag.DECO}개까지예요. 하나를 먼저 내려 주세요.` : bagTab === 'gem' ? `보물은 누르면 배에 전시하고, 다시 누르면 내려요. 답례 선물과 합쳐 ${Bag.DECO}개까지예요.` : bagTab === 'local' && Bag.total(st.bag, 'rare') ? `답례 선물은 누르면 배에 올리고, 다시 누르면 내려요. ${Bag.DECO}개까지예요.` : '물고기, 보물, 특산물은 바다의 배에 팔거나 주민에게 선물해요.';
    else if (mode === 'shop') {
      tip = bagTab === 'buy' ? '산 물건은 주머니의 산 것에서 착용해요.' : port === 0 ? '상인선은 보물을 후하게 쳐줘요.' : port === 2 ? '어선은 물고기를 후하게 쳐줘요.' : port === 3 ? '꽃배는 특산물을 후하게 쳐줘요.' : '';
      if (pick && pick.kind === 'item') { const o = Bag.item(pick.key); can = st.coin >= o.price; label = `${o.name} 사기 (−${o.price})`; if (!can) tip = `조개 동전이 ${o.price - st.coin}개 모자라요.`; }
      else if (pick) label = `${pick.name} 1개 팔기 (+${Bag.price(pick.kind, pick.key, port)})`;
    } else if (pick) label = `${pick.name} 1개 선물하기`;
    $('bagP').textContent = tip; $('bagGive').hidden = !label; $('bagGive').textContent = label; $('bagGive').disabled = !can;
    $('bagX').textContent = mode === 'cook' || mode === 'gift' || mode === 'feed' ? '그만두기' : '닫기';
  };
  const openBag = (m, extra) => {
    letGo(); openSheet(false); openMap(false); openMixer(false);
    mode = m; chosen = null; shelfFull = false; taker = m === 'gift' ? extra : null; if (m === 'shop') port = extra;
    bagTab = TABS[m][0][0];
    if (m === 'cook' && !cookCells('fish').length && cookCells('local').length) bagTab = 'local';
    if (m === 'gift') bagTab = (TABS[m].find(([t]) => total(t)) || TABS[m][0])[0];
    drawBag(); pouch.showModal();
  };
  // 말풍선에 버튼을 붙인다
  const sayButton = (text, run) => { const b = document.createElement('button'); b.className = 'gift'; b.textContent = text; b.onclick = run; $('say').append(b); };
  // 선물하기는 가진 것이 있을 때만
  const offer = (reply, wait) => {
    if (!goods()) return;
    sayButton('🎁 선물하기', () => openBag('gift', reply)); wait();
  };
  $('bagBtn').onclick = () => { $('bagBtn').blur(); openBag('pouch'); };
  for (const b of $('bagTabs').children) b.onclick = () => { bagTab = b.dataset.t; chosen = null; shelfFull = false; drawBag(); };
  // 보물지도 병을 주우면 낡은 지도가 펼쳐진다. 접기를 누를 때까지 둔다
  const showMap = text => {
    const [, title, riddle] = text.match(/^\[(.*?)\]\s*(.*)$/);
    letGo(); $('tmapT').textContent = title.replace(': ', ' · '); $('tmapB').textContent = riddle; if (!$('tmap').open) $('tmap').showModal();
  };
  $('tmapX').onclick = () => $('tmap').close();
  const nameOf = (kind, key) => (kind === 'loot' ? Treasure.NAMES : Specialty.NAMES)[key];
  $('bagGive').onclick = () => {
    if (!chosen) return;
    const [kind, raw] = chosen.split(':'), key = kind === 'gem' || kind === 'local' || kind === 'rare' || kind === 'loot' ? +raw : raw;
    if (mode === 'gift') {
      const next = Bag.give(st.bag, kind, key), reply = taker;
      if (!next || !reply) return;
      const i = camp.island.i, got = Bag.repay(next, st.given, i);
      st.bag = got.bag; st.given = got.given; if (kind === 'loot') { st.deco = Bag.shelf(st.deco, st.bag); redress(); } save(); pouch.close(); Sound.pickup();
      reply(got.back ? `${Bag.thanks(kind, key, nameOf(kind, key))} 늘 고마워서 준비했어요. 🎁 ${Keepsakes.NAMES[i]}, 받아 주세요!` : Bag.thanks(kind, key, nameOf(kind, key)));
      if (got.back) { note(`${Keepsakes.NAMES[i]}${Animals.eul(Keepsakes.NAMES[i])} 받았어요`, '주머니의 특산물에서 누르면 배에 장식해요.'); Sound.arrive(); }
      return;
    }
    if (mode === 'cook') { pouch.close(); startCook(kind, key); return; }
    if (mode === 'feed') {
      const next = Bag.give(st.bag, 'fish', key);
      if (!next) return;
      st.bag = next; pouch.close(); feed(); return;
    }
    const next = kind === 'item' ? Bag.buy(st, key) : Bag.sell(st, kind, key, port);
    if (!next) return;
    Object.assign(st, next);
    if (kind === 'rare' || kind === 'loot') { st.deco = Bag.shelf(st.deco, st.bag); redress(); } // 다 판 선물은 배에서 내린다
    if (kind === 'item' || !st.bag[kind][key]) chosen = null;
    save(); Sound.pickup(); drawBag();
  };
  $('bagX').onclick = () => pouch.close();
  // 창 바깥을 누를 때만 닫는다
  pouch.addEventListener('click', e => { const r = pouch.getBoundingClientRect(); if (e.target === pouch && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) pouch.close(); });

  // ---------- 바다의 배 (한 번에 한 척) ----------
  const sea2 = Ships.plan();
  let other = null, dressed = null;
  // 꾸미기: 사람(배와 섬의 뱃사공), 내 배, 함께 다니는 동물
  const redress = () => { Ships.dressBoat(ship.root, st.wear, st.deco); Ships.dressMan(scene, st.wear); dressed = null; };
  const redressPet = () => { const p = friends.pal; if (p && p !== dressed) Ships.dressPet(p, friends.palIndex, st.wear); dressed = p; };
  const unship = () => {
    if (!other) return;
    if (speaker && speaker.g === other.g) hush();
    other.g.removeFromParent(); other.g.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); other = null;
  };
  const open2 = (x, z) => World.ISLANDS.every(s => Math.hypot(x - s.x, z - s.z) > s.r * 1.4 + 12);
  const spawnShip = () => {
    for (let n = 0; n < 24; n++) {
      const a = boat.heading + (Math.random() - 0.5) * 1.4, d = 42 + Math.random() * 16, x = boat.x + Math.sin(a) * d, z = boat.z + Math.cos(a) * d;
      if (!open2(x, z) || Math.hypot(x, z) > 1500) continue;
      const g = Ships.make(sea2.ship.kind), heading = boat.heading + (Math.random() < 0.5 ? 1 : -1) * 1.6;
      g.position.set(x, 0, z); g.rotation.order = 'YXZ'; scene.add(g);
      other = { g, x, z, heading, speed: 1.4, kind: sea2.ship.kind };
      const name = Ships.KINDS[other.kind].name;
      note('멀리 배가 보여요', `${name}${(name.charCodeAt(name.length - 1) - 0xac00) % 28 ? '이' : '가'} 나타났어요. 배를 누르면 인사해요.`, true);
      return;
    }
    sea2.retry();
  };
  const sail2 = (dt, amp) => {
    const dist = other ? Math.hypot(other.x - boat.x, other.z - boat.z) : 0;
    const busy = !!(speaker && speaker.ship) || (pouch.open && mode === 'shop');
    // 낚시 중에는 배를 눌러도 인사할 수 없어서 새 배를 부르지 않는다
    const ev = angler && !other ? null : sea2.tick(dt, { sea: playing && !shore && !inside, busy, dist });
    if (ev === 'spawn') spawnShip(); else if (ev === 'leave') unship();
    if (!other) return;
    // 가까이 가면 멈춰 기다리고, 떠날 때는 뱃머리를 돌려 멀어진다
    const leaving = sea2.ship.leaving, want = busy || (!leaving && dist < 24) ? 0 : leaving ? 4 : 1.4;
    other.speed += (want - other.speed) * (1 - Math.exp(-dt * 1.5));
    // 섬에 막히면 잠시 뱃머리를 돌려 비켜 간다
    other.dodge = Math.max(0, other.dodge - dt || 0);
    if (leaving && !other.dodge) other.heading += wrap(Math.atan2(other.x - boat.x, other.z - boat.z) - other.heading) * (1 - Math.exp(-dt));
    const nx = other.x + Math.sin(other.heading) * other.speed * dt, nz = other.z + Math.cos(other.heading) * other.speed * dt;
    if (open2(nx, nz)) { other.x = nx; other.z = nz; } else { other.heading += dt * 0.9; other.dodge = 3; }
    // 두 배가 겹치지 않게 내 배를 살짝 밀어낸다
    if (dist < 9 && dist > 0.1) { const k = (9 - dist) / dist; boat.x += (boat.x - other.x) * k; boat.z += (boat.z - other.z) * k; boat.speed *= Math.exp(-dt * 2); }
    other.g.position.set(other.x, World.seaHeight(other.x, other.z, clock, amp) - 0.1, other.z);
    other.g.rotation.set(Math.sin(clock * 0.9) * 0.03, other.heading, Math.sin(clock * 0.7) * 0.04);
  };
  // ---------- 부딪히기 ----------
  const bump = Bump.create(), spray = Bump.makeSpray(scene);
  const crash = dt => {
    const roll = bump.step(boat, dt); spray.step(dt);
    if (!playing || shore || inside || angler) return roll;
    const touch = (solid, share, give) => {
      const c = Bump.hit(boat, solid); if (!c) return;
      const r = bump.resolve(boat, c, share); give(r, c);
      if (!r.fresh) return;
      spray.burst(c.x, World.seaHeight(c.x, c.z, clock, 1), c.z, r.power); Sound.thud(r.power); navigator.vibrate?.(40);
    };
    if (happen) for (const s of happen.solids()) {
      touch(Bump.circles(s, s.heading, s.parts), happen.id === 'whale' ? 1 : 0.45, (r, c) => { if (r.fresh) happen.knock(s.i, r.push, -c.nx, -c.nz, r.power, open2); else if (happen.id !== 'whale') happen.shift(s.i, r.push, open2); });
    }
    return roll;
  };
  // ---------- 바다 이벤트 ----------
  const sea3 = SeaEvents.plan(), seaAt = new T.Vector3();
  let happen = null;
  const unhappen = () => { if (!happen) return; scene.remove(happen.group); happen.dispose(); happen = null; };
  const seaStep = (dt, amp, night) => {
    const q = happen && happen.target ? happen.target.position : null;
    const ev = sea3.tick(dt, { sea: playing && !shore && !inside, busy: !!angler, night, cloud: aim.cloud, fall: aim.fall, fog: aim.fog, dist: q ? Math.hypot(q.x - boat.x, q.z - boat.z) : 0 });
    if (ev === 'leave') unhappen();
    if (ev === 'spawn') {
      unhappen();
      // 섬 가까이에서는 땅에 겹치므로 잠시 뒤에 다시 고른다
      if (!open2(boat.x, boat.z)) { sea3.retry(); return; }
      happen = SeaEvents.make(sea3.now.id, boat, clamp(cam.aspect / 1.4, 0.55, 1));
      if (!happen.spots.every(p => open2(p.x, p.z))) { happen.dispose(); happen = null; sea3.retry(); return; }
      scene.add(happen.group);
      if (happen.id === 'crate') note('떠다니는 상자가 보여요', '상자를 누르면 열어 볼 수 있어요.', true);
    }
    if (happen && sea3.now) happen.update({ t: clock, age: sea3.now.age, dur: sea3.now.dur, boat, water: (x, z) => World.seaHeight(x, z, clock, amp), open: open2, perch: ship.perch });
  };
  // 갈매기를 누르면 날아가고, 상자를 누르면 연다
  const seaTap = (x, y) => {
    const o = happen && happen.target;
    if (!o || !o.visible || !playing || shore || angler) return false;
    o.updateMatrixWorld(true); ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); aim2.setFromCamera(ndc, cam);
    o.getWorldPosition(seaAt); seaAt.y += 0.6; seaAt.project(cam);
    if (!aim2.intersectObject(o, true).length && !(seaAt.z < 1 && Math.hypot((seaAt.x + 1) / 2 * innerWidth - x, (1 - seaAt.y) / 2 * innerHeight - y) < 44)) return false;
    if (happen.id === 'gull') { sea3.hurry(2.5); happen.target = null; return true; }
    if (Math.hypot(o.position.x - boat.x, o.position.z - boat.z) > 60) { note('상자가 아직 멀어요', '조금 더 가까이 가서 눌러 보세요.'); return true; }
    if (Math.random() < 0.6) { const n = 3 + Math.floor(Math.random() * 8); st.coin += n; note('상자를 열었어요', `조개 동전 ${n}개가 들어 있었어요.`); }
    else { const n = Play.GIFT_FISH[Math.floor(Math.random() * Play.GIFT_FISH.length)]; st.bag = Bag.addFish(st.bag, n); note('상자를 열었어요', `${n} 한 마리가 들어 있었어요.`); }
    Sound.pickup(); save(); sea3.hurry(2.5); happen.target = null; return true;
  };
  let said = 0;
  const shipNear = () => !!other && Math.hypot(other.x - boat.x, other.z - boat.z) <= 50;
  const greet = () => {
    if (!other) return;
    if (!shipNear()) { note('배가 아직 멀어요', '조금 더 가까이 가서 눌러 보세요.'); return; }
    const k = other.kind, lines = Ships.KINDS[k].say;
    speaker = { g: other.g, ship: true }; speakT = 8; $('say').textContent = lines[said++ % lines.length]; $('say').hidden = false;
    sayButton('🛒 거래하기', () => openBag('shop', k));
  };
  // 누른 곳이 다른 배인가
  const shipAt = (x, y) => {
    if (!other || !playing || shore || angler) return false;
    other.g.updateMatrixWorld(true); ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); aim2.setFromCamera(ndc, cam);
    if (aim2.intersectObject(other.g, true).length) return true;
    head.copy(other.g.position); head.y += 2; head.project(cam);
    return head.z < 1 && Math.hypot((head.x + 1) / 2 * innerWidth - x, (1 - head.y) / 2 * innerHeight - y) < 44;
  };
  redress();

  // ---------- 함께 다니는 동물과 놀기 ----------
  const menu = $('petMenu'), played = {};
  let fetched = 0, rustle = 0, hinted2 = false, giftT = 0, lastLand = null;
  const petName = () => Animals.LIST[st.pal][1];
  // 동작이 화면에 보이는 쪽에서 일어나도록 카메라 위치를 함께 넘긴다
  const petDo = (name, data) => friends.start(name, { ...data, eye: { x: cam.position.x, z: cam.position.z } });
  // 눌렀을 때 친구가 있는 화면 좌표. 안 보이면 null.
  const petV = new T.Vector3();
  const petScreen = () => {
    const room2 = !!inside, o = room2 ? inside.pal : st.pal >= 0 ? friends.pal : null;
    if (!o) return null;
    o.updateWorldMatrix(true, false); o.getWorldPosition(petV); petV.y += 0.55;
    petV.project(room2 ? roomCam : cam);
    return petV.z < 1 && Math.abs(petV.x) < 1.1 && Math.abs(petV.y) < 1.1 ? { x: (petV.x + 1) / 2 * innerWidth, y: (1 - petV.y) / 2 * innerHeight } : null;
  };
  const petAt = (x, y) => { const q = petScreen(); return !!q && Math.hypot(q.x - x, q.y - y) < (shore ? Math.max(40, Math.min(innerWidth, innerHeight) * 0.11) : 40); };
  // 동물 위에 잠깐 떠오르는 ♥와 소리말
  const float = (text, delay = 0, dx = 0, dy = 0, size = 0) => {
    const q = petScreen();
    if (!q || !text) return;
    const e = document.createElement('span'); e.className = text === '♥' ? 'float heart' : 'float'; e.textContent = text;
    e.style.left = `${clamp(q.x + dx, 40, innerWidth - 40)}px`; e.style.top = `${clamp(q.y - 30 + dy, 30, innerHeight - 30)}px`; e.style.animationDelay = `${delay}s`;
    if (size) e.style.fontSize = `${size}px`;
    e.addEventListener('animationend', () => e.remove()); $('hud').append(e);
  };
  const love = kind => {
    if (st.pal < 0) return;
    st.bond = Play.gain(st.bond, played, st.pal, kind, Date.now());
    float('♥', 0.1, -22); float('♥', 0.35, 6); float('♥', 0.6, 26); save(); if (!menu.hidden) drawPet();
  };
  const closePet = () => { menu.hidden = true; };
  let petView = 'main', petWhere = '';
  const where = () => (inside ? 'room' : shore ? 'shore' : 'boat');
  const openPet = () => { if (!playing || st.pal < 0 || angler) return; hush(); openSheet(false); openMap(false); openMixer(false); petView = 'main'; petWhere = where(); menu.hidden = false; drawPet(); placePet(); };
  // 놀이를 시작하기 전에 일어서서 멈춘다
  const ready2 = () => { closePet(); goal = null; camp.stop(); if (camp.perched) camp.unperch(); else if (camp.pose !== 'stand') camp.set('stand'); pressed(); };
  const pat = () => {
    closePet();
    if (inside) inside.petT = 1.6; else if (!friends.keeping) petDo('pet'); // 안고 있거나 탄 채로도 쓰다듬는다
    float(Play.VOICE[st.pal], 0.15); Sound.pickup(); love('pet');
  };
  const feed = () => { if (!friends.keeping) petDo('eat'); float('냠냠', 0.2); Sound.pickup(); love('feed'); };
  const throwBall = () => { ready2(); petDo('ball', { onEnd: () => { love('ball'); petDo('found'); } }); };
  const trick = name => { ready2(); petDo(name); Sound.pickup(); love('trick'); };
  const RIDE = { 3: { size: 1.9, seat: 1, fwd: 0.1 }, 10: { size: 1.5, seat: 1.4, fwd: 0.35 }, 31: { size: 1.5, seat: 1.35, fwd: 0.05 } };
  const special = () => {
    const [kind, , word] = Play.SPECIALS[st.pal];
    ready2();
    if (kind === 'fetch') {
      petDo('fetch', { onEnd: () => { fetched = Date.now(); const n = Play.GIFT_FISH[Math.floor(Math.random() * Play.GIFT_FISH.length)]; st.bag = Bag.addFish(st.bag, n); float(`${n} +1`); Sound.pickup(); love('special'); } });
      float(word, 1.8); return;
    }
    petDo(kind, RIDE[st.pal]);
    float(kind === 'mimic' ? ['안녕!', '조개다!', '돛을 올려라!', '배고파!'][Math.floor(Math.random() * 4)] : word, 0.3);
    Sound.pickup(); love('special');
    // 등에 타면 한 번 산책을 나간다
    if (kind === 'ride') {
      const m = camp.position, a = Math.random() * 6.283;
      const to = [9, 7, 5, 3].flatMap(d => [0, 1, -1, 2, -2, 3].map(b => ({ x: m.x + Math.sin(a + b) * d, z: m.z + Math.cos(a + b) * d }))).find(q => camp.canStand(q.x, q.z));
      if (to) camp.goTo(to.x, to.z);
    }
  };
  // 섬의 나무, 바위, 집, 지형지물 뒤에 숨는다. 걸어서 갈 수 있는 곳만 고른다.
  const hideSpot = () => {
    const m = camp.position, c = cam.position;
    const list = camp.solids.map(o => ({ o, k: Math.random() })).sort((a, b) => a.k - b.k).map(e => e.o);
    for (const [near, far, big] of [[7, 22, 2.2], [3.5, 40, 2.2], [3.5, 40, 99]]) for (const o of list) {
      const d = Math.hypot(o.x - m.x, o.z - m.z);
      if (d < near || d > far || o.r > big) continue;
      const len = Math.hypot(o.x - c.x, o.z - c.z) || 1, ux = (o.x - c.x) / len, uz = (o.z - c.z) / len, side = Math.random() < 0.5 ? 1 : -1;
      const back = (o.r + 0.3) * 0.3, out = (o.r + 0.3) * 0.95; // 뒤보다 옆으로 비켜 몸이 반쯤 보인다
      const q = { x: o.x + ux * back - uz * side * out, z: o.z + uz * back + ux * side * out };
      if (!camp.canStand(q.x, q.z)) continue;
      const p = { x: m.x, z: m.z };
      for (let n = 0; n < 400; n++) { const w = Rest.walk(p, q, 0.05, camp.canStand); if (!w.moving) break; p.x = w.x; p.z = w.z; }
      if (Math.hypot(p.x - q.x, p.z - q.z) < 1.8) return q;
    }
    return null;
  };
  const hide = () => {
    ready2();
    const q = hideSpot();
    if (!q) { float('숨을 곳이 없어요'); return; }
    petDo('hide', q); rustle = 1;
    if (!hinted2) { hinted2 = true; note('찾아서 눌러요', ''); }
  };
  const found = () => { if (friends.doing !== 'hide') return; petDo('found'); Sound.arrive(); love('hide'); };
  const drawPet = () => {
    if (st.pal < 0) { closePet(); return; }
    const head = document.createElement('b'); head.textContent = Play.row(Play.hearts(st.bond, st.pal));
    const btn = (text, run) => { const b = document.createElement('button'); b.textContent = text; b.onclick = run; return b; };
    // 지금 할 수 없는 것은 버튼을 만들지 않는다
    const food = Object.entries(st.bag.fish).some(([n, c]) => c && n !== '낡은 장화') ? [btn('먹이', () => { closePet(); openBag('feed'); })] : [];
    const go2 = v => () => { petView = v; drawPet(); placePet(); };
    let list;
    if (petWhere === 'room') list = [btn('쓰다듬기', pat)];
    else if (petWhere === 'boat') list = [btn('쓰다듬기', pat), ...food];
    else if (petView === 'play') list = [btn('공 던지기', throwBall), btn('숨바꼭질', hide), btn('뒤로', go2('main'))];
    else if (petView === 'tricks') list = [...Play.TRICKS.filter(t => Play.hearts(st.bond, st.pal) >= t[2]).map(([id, label]) => btn(label, () => trick(id))), btn('뒤로', go2('main'))];
    else {
      const held = friends.doing === 'hold', on = friends.keeping && !held;
      const tired = Play.SPECIALS[st.pal][0] === 'fetch' && Date.now() - fetched < Play.FETCH_WAIT;
      list = [btn('쓰다듬기', pat), btn(held ? '내려놓기' : '안기', () => { closePet(); if (held) friends.stop(); else { ready2(); petDo('hold'); love('pet'); } }),
        ...food, btn('놀이', go2('play')), btn('재주', go2('tricks')),
        ...(tired && !on ? [] : [btn(on ? '그만' : Play.SPECIALS[st.pal][1], on ? () => { closePet(); friends.stop(); } : special)])];
    }
    menu.replaceChildren(head, ...list);
  };
  // 버튼은 동물 둘레에 둥글게, 하트는 동물 바로 위에. 가장자리에서는 원을 안으로 옮긴다.
  const placePet = () => {
    if (menu.hidden) return;
    const q = petScreen();
    if (!q || petWhere !== where() || st.pal < 0) { closePet(); return; }
    const [head, ...list] = menu.children, n = list.length, R = n <= 2 ? 62 : 78, half = 28;
    const cy = clamp(q.y, R + half + 6, innerHeight - R - half - 6);
    const cx = clamp(q.x, R + half + 6, innerWidth - R - half - 6);
    list.forEach((b, i) => {
      const a = n === 1 ? Math.PI / 2 : n === 2 ? (i ? 0 : Math.PI) : -Math.PI / 2 + i * 2 * Math.PI / n;
      b.style.left = `${cx + Math.cos(a) * R - half}px`; b.style.top = `${cy + Math.sin(a) * R - half}px`;
    });
    head.style.left = `${clamp(q.x, 46, innerWidth - 46)}px`; head.style.top = `${clamp(q.y - 38, 14, innerHeight - 14)}px`;
  };
  // 매 장면: 메뉴 따라가기, 숨은 동물의 부스럭, 하트가 가득 찬 친구의 선물
  const petStep = dt => {
    placePet();
    if (friends.doing === 'hide') {
      const q = friends.palPosition; rustle -= dt;
      if (rustle <= 0 && q && Math.hypot(q.x - camp.position.x, q.z - camp.position.z) < 6) { rustle = 2; float('부스럭'); }
    }
    giftT -= dt;
    if (giftT > 0 || !playing || !shore || inside || angler || st.pal < 0 || friends.doing || !menu.hidden || !petScreen()) return;
    giftT = 3;
    const g = Play.gift(st.bond, st.giftAt, st.pal, Date.now());
    if (!g) return;
    st.giftAt = g.at;
    const what = g.coin ? `조개 +${g.coin}` : `${g.fish} +1`;
    if (g.coin) st.coin += g.coin; else st.bag = Bag.addFish(st.bag, g.fish);
    petDo('found'); note(`${petName()}의 선물`, what, true); float(what, 0.2); Sound.pickup(); save();
  };

  // ---------- 섬에서 눌러서 하는 일 ----------
  const glints = Interact.sparkles(room), outGlints = Interact.sparkles(scene);
  // ---------- 섬 특산물: 내려 있는 섬에 한 번에 하나 ----------
  const spots = {}; // 섬마다 지금 놓인 자리
  let local = null, barren = -1; // barren: 놓을 자리를 못 찾은 섬
  const dropLocal = () => { if (local) { local.g.removeFromParent(); Specialty.dispose(local.g); local = null; } };
  // 그려진 땅의 높이. 모난 땅은 계산한 높이보다 위에 있을 수 있다.
  const surface = (x, z, y) => {
    const ray = new T.Raycaster(new T.Vector3(x, y + 1.2, z), new T.Vector3(0, -1, 0), 0, 2.4), hit = ray.intersectObject(isl.group, true)[0];
    return hit ? Math.max(y, hit.point.y) : y;
  };
  // 섬의 문: 주민의 집과 빈 초가집
  const doorsOf = i => [...Houses.doors(i).map((d, k) => ({ ...d, door: { k } })), ...Huts.doors(i).map(d => ({ ...d, door: { hut: d.hut } }))];
  // 걸어갈 수 있는 평평한 자리. 놓았던 자리(at)가 괜찮으면 그대로 쓴다. 없으면 null.
  const findSpot = (i, at, more) => {
    const away = [...doorsOf(i), Secrets.door(i), ...more].filter(Boolean), from = camp.position;
    const ground = (x, z) => World.ground(camp.island, x, z), good = (x, z) => Specialty.flat(x, z, ground) && !World.lavaAt(camp.island, x, z);
    // 섬에 내릴 때마다 섬 전체에서 새 자리를 고른다. 돌아서라도 걸어갈 수 있는 곳이어야 한다.
    const reach = q => { let p = { x: from.x, z: from.z }; for (let n = 0; n < 1200; n++) { const w = Rest.walk(p, q, 1 / 30, camp.canStand); if (!w.moving) break; if (World.lavaAt(camp.island, w.x, w.z)) return false; p = { x: w.x, z: w.z, way: w.way }; } return Math.hypot(p.x - q.x, p.z - q.z) < 1; };
    if (!at || !camp.canStand(at.x, at.z) || away.some(p => Math.hypot(at.x - p.x, at.z - p.z) < 2.5)) at = Specialty.spot(camp.island, from, camp.canStand, away, Math.random, good, reach) || at;
    return at && camp.canStand(at.x, at.z) ? at : null;
  };
  // ---------- 보물지도: 묻힌 섬에 X 표시, 파면 상자가 솟는다 ----------
  let mark = null, lost = -1; // {k: 보물, g: 모형, t0: 판 때}, lost: 놓을 자리를 못 찾은 섬
  const dropMark = () => { if (mark) { mark.g.removeFromParent(); Specialty.dispose(mark.g); mark = null; } };
  const putMark = (k, g, x, z) => { g.position.set(x, surface(x, z, World.ground(camp.island, x, z)), z); scene.add(g); mark = { k, g, t0: 0 }; };
  const markStep = () => {
    if (!shore) { dropMark(); lost = -1; return; }
    if (mark) { if (mark.t0) { const u = clock - mark.t0, prize = mark.g.userData.prize; mark.g.scale.setScalar(Math.min(1, 0.3 + u * 1.4));
      // 보물은 뱃사공에게 가리지 않게 머리 위로 떠올라 돈다
      prize.position.y = 0.92 + Math.max(0, Math.min(1, u - 0.6)) * 2; prize.rotation.y = u * 1.5; prize.scale.setScalar(0.85 + Math.max(0, Math.min(1, u - 0.6)) * 0.35); if (clock - mark.t0 > 8) dropMark(); } return; }
    const i = camp.island.i, k = Treasure.buried(st.bot, st.dug, i);
    if (k < 0 || camp.perched || lost === i) return;
    const at = spots['x' + i] = findSpot(i, spots['x' + i], local ? [local.g.position] : []);
    if (at) putMark(k, Treasure.cross(), at.x, at.z); else lost = i;
  };
  const dig = () => {
    if (!mark || mark.t0) return;
    const { x, z } = mark.g.position, k = mark.k;
    if (Math.hypot(camp.position.x - x, camp.position.z - z) > 3) { note('그쪽으로는 갈 수 없어요', '조금 돌아서 다가가 보세요.'); return; }
    st.dug = [...st.dug, k]; st.bag = { ...st.bag, loot: st.bag.loot.map((n, j) => (j === k ? n + 1 : n)) };
    dropMark(); putMark(k, Treasure.chest(k), x, z); mark.t0 = clock || 1; mark.g.scale.setScalar(0.3);
    mark.g.rotation.y = Math.atan2(camp.position.x - x, camp.position.z - z);
    Sound.arrive(); save();
    const name = Treasure.NAMES[k];
    note(`${name}${Animals.eul(name)} 찾았어요`, '주머니의 보물에 담았어요. 누르면 배에 전시해요.');
  };
  const localStep = () => {
    if (!shore) { dropLocal(); barren = -1; for (const k in spots) delete spots[k]; return; }
    const i = camp.island.i;
    if (local || camp.perched || barren === i || !Bag.ready(st.grow, i, Date.now())) return;
    const at = findSpot(i, spots[i], mark ? [mark.g.position] : []);
    if (!at) { barren = i; return; }
    spots[i] = at;
    const g = Specialty.model(i); g.position.set(at.x, surface(at.x, at.z, World.ground(camp.island, at.x, at.z)), at.z); g.scale.setScalar(1.25); scene.add(g);
    local = { i, g };
  };
  const pickLocal = () => {
    if (!local) return;
    if (Math.hypot(camp.position.x - local.g.position.x, camp.position.z - local.g.position.z) > 2.5) { note('그쪽으로는 갈 수 없어요', '조금 돌아서 다가가 보세요.'); return; }
    const i = local.i, got = Bag.gather(st.bag, st.grow, i, Date.now());
    if (!got) return;
    Object.assign(st, got); delete spots[i]; dropLocal(); Sound.pickup(); save();
    const name = Specialty.NAMES[i];
    note(`${name}${Animals.eul(name)} 주웠어요`, '주머니에 담았어요. 선물하거나 배에 팔 수 있어요.');
  };
  let goal = null; // 걸어가서 할 일 {from, run, t}
  const spotOf = () => {
    const i = camp.island.i, at = Scenery.at(i);
    if (!at) return null;
    const act = { ...Interact.SCENERY[i], ...Scenery.CLEAR[i] }, [dx, h, dz] = act.at, p = Interact.local(at, dx, dz);
    return { act, at, x: p.x, y: World.ground(camp.island, p.x, p.z) + h, z: p.z };
  };
  let outAct = null, outT = 0; // 지형지물 곁에서 하는 동작
  let extra = null; // 곳마다 덧붙이는 연출
  const endAct = () => { if (extra) { extra.stop(); extra = null; } if (outAct) { outAct.stop(); outAct = null; } };
  // 물가에 앉으면 물 쪽을 본다. near: 이 거리 안의 물만
  const faceWater = (near = Infinity) => {
    const p = camp.position, w = Scenery.water(camp.island.i, Scenery.at(camp.island.i), p.x, p.z);
    if (!w || w.d > near) return;
    const ry = Math.atan2(w.x - p.x, w.z - p.z);
    if (camp.perched) camp.perch(p.x, p.y, p.z, ry, camp.pose); else actor(p).rotation.y = ry;
  };
  // 내가 쌓은 돌탑: 1.4초에 하나씩 올라가고, 섬을 떠날 때까지 남는다
  const STONES = 8;
  let tower = null;
  const dropTower = () => { if (!tower) return; scene.remove(tower.g); tower.g.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); tower = null; };
  const startTower = (x, z) => {
    if (tower && tower.g.children.length < STONES && Math.hypot(tower.g.position.x - x, tower.g.position.z - z) < 1.2) return;
    dropTower(); const g = new THREE.Group(); g.position.set(x, World.ground(camp.island, x, z), z); scene.add(g); tower = { g, top: 0 };
  };
  const stackStep = () => {
    if (!outAct || outAct.name !== 'stack' || !tower || camp.island.i !== 3 || tower.g.children.length >= STONES) return;
    if (tower.base === undefined) tower.base = tower.g.children.length;
    if (tower.g.children.length >= tower.base + Math.floor((outT + 0.28) / 1.4)) return;
    const k = tower.g.children.length, r = 0.52 - k * 0.042, m = new THREE.Mesh(new THREE.DodecahedronGeometry(1), new THREE.MeshLambertMaterial({ color: [0x8b8279, 0x9d948a, 0xb5ab9c][k % 3] }));
    m.scale.set(r, r * 0.55, r * 0.85); m.rotation.y = k * 2.1; m.position.set(Math.sin(k * 3) * 0.03, tower.top + r * 0.45, Math.cos(k * 3) * 0.03);
    tower.top += r * 0.82; tower.g.add(m);
  };
  // 갈매기 절벽: 바위의 갈매기가 날아와 팔에 앉고, 머리 둘레를 한 바퀴 돌고, 다시 앉는다
  let gull = null;
  // 바위에 앉아 있는 갈매기 가운데 뱃사공과 가장 가까운 한 마리가 온다
  const gullBird = () => {
    if (gull && gull.userData.away) return gull;
    let best = Infinity; const at = new THREE.Vector3();
    scene.traverse(o => { if (!o.userData.playGull) return; o.getWorldPosition(at); const d = at.distanceTo(camp.position); if (d < best) { best = d; gull = o; } });
    return gull;
  };
  const gullStep = dt => {
    const playing7 = !!outAct && outAct.name === 'gull', b = playing7 || (gull && gull.userData.away) ? gullBird() : null;
    if (!b) return;
    const home = b.userData.playGull, to = new THREE.Vector3();
    let flap = true;
    if (playing7) {
      const p = camp.position, a = actor(p).rotation.y, u = outT % 8, hand = new THREE.Vector3(p.x + Math.sin(a) * 0.95, p.y + 1.85, p.z + Math.cos(a) * 0.95);
      if (u < 1.6) { // 날아올 때 바위를 덜 뚫게 뱃사공 쪽 위로 솟았다가 손 위에서 내려온다
        const k = u / 1.6, from = b.parent.localToWorld(home.clone()), out = hand.clone().sub(from).setY(0).setLength(3);
        to.copy(new THREE.CubicBezierCurve3(from, from.clone().add(out).setY(from.y + 3), hand.clone().setY(Math.max(from.y, hand.y) + 2), hand).getPoint(k));
      }
      else if (u < 4) { to.copy(hand); to.y += Math.max(0, Math.sin((u - 1.6) * 8)) * 0.22; flap = false; }
      else if (u < 7) { const k = (u - 4) / 3, r = a + k * Math.PI * 2, d = 0.95 + Math.sin(k * Math.PI) * 0.8; to.set(p.x + Math.sin(r) * d, p.y + 1.85 + Math.sin(k * Math.PI) * 1.5, p.z + Math.cos(r) * d); }
      else { to.copy(hand); flap = false; }
      if (u < 1.6 && outT > 8) to.copy(hand); // 두 번째부터는 바위로 돌아가지 않고 곁에서 논다
      b.parent.worldToLocal(to); b.userData.away = true;
    } else to.copy(home);
    const step = to.sub(b.position), far = step.length();
    if (!playing7 && far < 0.05) { b.position.copy(home); b.rotation.y = 0; b.userData.away = false; flap = false; }
    else {
      if (far > 0.02) b.rotation.y = Math.atan2(step.x, step.z);
      if (!playing7) step.multiplyScalar(Math.min(1, dt * 7 / far));
      b.position.add(step);
    }
    if (playing7 && !flap) { const p = b.parent.worldToLocal(camp.position.clone()); b.rotation.y = Math.atan2(p.x - b.position.x, p.z - b.position.z); }
    b.userData.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (flap ? Math.sin(clock * 18) * 0.7 : -1.2); }); // 앉으면 날개를 접는다
  };
  const useScenery = sc => {
    endAct(); friends.stop(); // 등에 탄 채로 지형물에 앉지 않게
    const { act, at } = sc;
    if (act.seat) {
      const [dx, h, dz] = act.seat, p = Interact.local(at, dx, dz);
      // 바깥을 보고 앉되, 발을 담글 때는 물 쪽을 본다
      const back = Gestures.SCENERY[camp.island.i] === 'dip' ? Math.PI : 0;
      const base = camp.island.i === 1 ? World.ground(camp.island, at.x, at.z) : World.ground(camp.island, p.x, p.z); // 그루터기는 제 밑동 높이가 기준이다
      camp.perch(p.x, base + h, p.z, at.turn + (dx || dz ? Math.atan2(dx, dz) : 0) + back, act.pose);
    } else camp.perch(camp.position.x, camp.position.y, camp.position.z, Gestures.face(Math.atan2(sc.x - camp.position.x, sc.z - camp.position.z), Math.atan2(cam.position.x - camp.position.x, cam.position.z - camp.position.z)), act.pose);
    if (camp.island.i === 19) { // 계단 온천: 탕 안에 몸을 담그고 앉는다
      const c = Interact.local(at, 0, -8), p = Interact.local(at, 1.2, -5);
      camp.perch(p.x, World.ground(camp.island, c.x, c.z) + 0.12, p.z, Math.atan2(c.x - p.x, c.z - p.z), act.pose);
    } else if (act.pose === 'sit') faceWater();
    const i = camp.island.i;
    if (i === 1) { camp.perch(camp.position.x, camp.position.y, camp.position.z, actor(camp.position).rotation.y, 'guitar'); Sound.pickup(); pressed(); return; } // 그루터기에서는 기타를 꺼내 친다
    outAct = Gestures.start(actor(camp.position), Gestures.SCENERY[i], i === 19 ? 0.55 : 0, Acts.OWN.includes(i) ? null : { items: [] }); outT = 0; Sound.pickup(); pressed();
    extra = Acts.scenery(i, { man: actor(camp.position), world: scene, cam, ground: (x, z) => World.ground(camp.island, x, z), at3: (dx, y, dz) => { const p = Interact.local(at, dx, dz); return new T.Vector3(p.x, World.ground(camp.island, p.x, p.z) + y, p.z); } });
    if (camp.island.i === 3) { // 돌탑이 몸을 가리지 않게 화면에서 옆으로 보이는 쪽에 쌓는다
      const p = camp.position, c = Math.atan2(cam.position.x - p.x, cam.position.z - p.z), spot = k => ({ a: c + k, x: p.x + Math.sin(c + k) * 1.1, z: p.z + Math.cos(c + k) * 1.1 });
      const q = [1.7, -1.7, 2.4, -2.4].map(spot).find(q => camp.canStand(q.x, q.z)) || spot(1.7);
      camp.perch(p.x, p.y, p.z, q.a, act.pose); startTower(q.x, q.z); delete tower.base;
    }
  };
  const go = (from, run) => {
    if (!from) { note('그쪽으로는 갈 수 없어요', ''); return; }
    if (Math.hypot(camp.position.x - from.x, camp.position.z - from.z) < 0.6) { goal = null; run(); return; }
    camp.goTo(from.x, from.z, true); goal = { from, run }; pressed();
  };
  const goalStep = () => {
    if (!goal) return;
    const d = Math.hypot(camp.position.x - goal.from.x, camp.position.z - goal.from.z);
    if (d >= 0.6 && camp.moving) return;
    const run = goal.run; goal = null; camp.stop();
    if (d < 3) run(); else note('그쪽으로는 갈 수 없어요', '가까이 돌아가서 다시 눌러 보세요.');
  };
  // 집은 섬 가운데에서 문 쪽을 보는 방향으로 문보다 3.6 안쪽에 있다. 초가집은 자리를 따로 안다.
  const houseAt = d => { if (d.hx !== undefined) return { x: d.hx, z: d.hz }; const s = camp.island, k = 3.6 / (Math.hypot(d.x - s.x, d.z - s.z) || 1); return { x: d.x - (d.x - s.x) * k, z: d.z - (d.z - s.z) * k }; };
  // 들어가는 곳의 이름표 자리: 집은 문 앞, 비밀 공간은 입구
  const entries = () => {
    const i = camp.island.i, ground = (x, z) => World.ground(camp.island, x, z);
    const list = doorsOf(i).map(d => {
      // 초가집 문은 집 가운데에서 2.1 앞, 높이 2. 주민의 집은 지을 때 문 자리를 알려 준다
      const h = houseAt(d), at = d.tag || { x: lerp(h.x, d.x, 2.1 / 4.4), y: ground(h.x, h.z) + 2.05, z: lerp(h.z, d.z, 2.1 / 4.4) };
      return { kind: 'house', ...at, door: d, to: d.door };
    });
    const m = Secrets.door(i);
    if (m) list.push({ kind: 'mouth', x: m.hx, y: ground(m.hx, m.hz) + 1.75, z: m.hz, door: m, to: { secret: true } }); // 입구 구멍 바로 위
    // 다가갔을 때만
    return list.filter(e => Math.hypot(e.door.x - camp.position.x, e.door.z - camp.position.z) < 7);
  };
  const tagSpot = new T.Vector3();
  const placeTags = () => {
    const box = $('enterTags'), list = shore && !inside && !angler && !zone ? entries() : [];
    while (box.children.length < list.length) {
      const tag = box.appendChild(document.createElement('div')); tag.setAttribute('role', 'img'); tag.setAttribute('aria-label', '들어가기');
      tag.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 7V4H4v16h11v-3"/><path d="M21 12H9M12 8.5L8.5 12l3.5 3.5"/></svg>';
    }
    [...box.children].forEach((tag, n) => {
      const e = list[n];
      if (e) tagSpot.set(e.x, e.y, e.z).project(cam);
      tag.hidden = !e || tagSpot.z > 1 || Math.abs(tagSpot.x) > 1 || Math.abs(tagSpot.y) > 1;
      if (tag.hidden) return;
      const x = (tagSpot.x + 1) / 2 * innerWidth, y = (1 - tagSpot.y) / 2 * innerHeight;
      tag.style.left = `${x}px`; tag.style.top = `${y}px`;
      // 나침반이나 오른쪽 위 버튼과 겹치면 감춘다 (이름표는 x 를 가운데, y 를 아랫변으로 놓는다)
      const w = tag.offsetWidth / 2, h = tag.offsetHeight;
      tag.hidden = [...document.querySelectorAll('#nav > *, #log > button')].some(el => { const r = el.getBoundingClientRect(); return x + w > r.left && x - w < r.right && y > r.top && y - h < r.bottom; });
    });
  };
  // 섬에서 누를 수 있는 것들: 집 문, 비밀 공간 입구, 동물, 지형지물
  const outTargets = () => {
    if (!shore || angler) return [];
    const i = camp.island.i, list = [], v = new T.Vector3(), unit = Math.max(34, Math.min(innerWidth, innerHeight) * 0.1);
    const add = (kind, x, y, z, reach, run) => {
      v.set(x, y, z); const far = cam.position.distanceTo(v); v.project(cam);
      if (v.z < 1 && far < 80) list.push({ kind, far, x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, reach, run });
    };
    const ground = (x, z) => World.ground(camp.island, x, z);
    const near = (p, min) => Interact.approach(p, camp.position, camp.canStand, min);
    doorsOf(i).forEach(d => {
      const h0 = houseAt(d), enter = () => go(near(d, 0), () => goIn(d.door));
      // 문과 집
      for (const [f, h] of [[0.5, 1], [0.15, 2]]) { const x = lerp(h0.x, d.x, f), z = lerp(h0.z, d.z, f); add('house', x, ground(h0.x, h0.z) + h, z, unit, enter); }
    });
    const m = Secrets.door(i);
    if (m) for (const h of [1, 2.4]) add('mouth', m.hx, ground(m.hx, m.hz) + h, m.hz, unit, () => go(near(m, 0), () => goIn({ secret: true })));
    // 이름표를 눌러도 들어간다
    for (const e of entries()) { const n = list.length; add(e.kind, e.x, e.y + 0.25, e.z, unit, () => go(near(e.door, 0), () => goIn(e.to))); if (list.length > n) list[n].tag = true; }
    const w = friends.wildPosition;
    if (w && !st.pals.includes(i)) add('pal', w.x, w.y + 0.6, w.z, unit, () => go(near(w, 1.4), () => { if (friends.distance() < 4.5) adopt(); }));
    const mine = friends.palPosition;
    if (mine) add('mine', mine.x, mine.y + 0.55, mine.z, unit, friends.doing === 'hide' ? () => { if (Math.hypot(camp.position.x - mine.x, camp.position.z - mine.z) < 7) found(); else go(near(mine, 1.4), found); } : openPet);
    if (local) { const p = local.g.position; add('local', p.x, p.y + 0.4, p.z, unit * 1.2, () => go(near(p, 0.8), pickLocal)); }
    if (mark && !mark.t0) { const p = mark.g.position; add('dig', p.x, p.y + 0.3, p.z, unit * 1.2, () => go(near(p, 1.8), dig)); }
    const sc = spotOf();
    // 앉아 있을 때 다시 누르면 일어난다
    if (sc) add('scenery', sc.x, sc.y, sc.z, unit * 1.2, () => { if (camp.perched) { camp.unperch(); pressed(); } else go(near(sc, 0.8), () => useScenery(sc)); });
    return list;
  };
  // 들어갈 수 있거나 누를 수 있는 곳은 반짝인다
  const outSparkle = () => {
    outGlints.begin();
    if (shore && !angler && !zone) {
      const i = camp.island.i, p = camp.position, close = (x, z, r) => Math.hypot(x - p.x, z - p.z) < r;
      const ground = (x, z) => World.ground(camp.island, x, z);
      // 큰 것 하나와 둘레를 도는 작은 것 둘
      const shine = (x, y, z, size) => { outGlints.at(x, y, z, clock, size); for (const k of [0, 3.14]) outGlints.at(x + Math.cos(clock * 2 + k) * 0.7, y - 0.25, z + Math.sin(clock * 2 + k) * 0.7, clock + k, size * 0.45); };
      doorsOf(i).forEach(d => {
        if (!close(d.x, d.z, 45)) return;
        const h = houseAt(d);
        outGlints.at(lerp(h.x, d.x, 0.75), ground(h.x, h.z) + 1.3, lerp(h.z, d.z, 0.75), clock + 1, 1.6); // 문 앞
      });
      const m = Secrets.door(i); if (m && close(m.x, m.z, 45)) outGlints.at(m.x, ground(m.x, m.z) + 0.6, m.z, clock, 1.2);
      const sc = spotOf(); if (sc && close(sc.x, sc.z, 45) && !camp.perched) shine(sc.x, sc.y + 0.6, sc.z, 2);
      const w = friends.wildPosition; if (w && !st.pals.includes(i) && close(w.x, w.z, 30)) outGlints.at(w.x, w.y + 1.7, w.z, clock, 1.2);
      if (local && close(local.g.position.x, local.g.position.z, 45)) { const q = local.g.position; shine(q.x, q.y + 1.3, q.z, 1); }
      if (mark && !mark.t0 && close(mark.g.position.x, mark.g.position.z, 45)) { const q = mark.g.position; shine(q.x, q.y + 1.3, q.z, 1.4); }
      // 타고 나갈 배
      shine(boat.x, 3.6, boat.z, 1.6);
    }
    outGlints.end();
    placeTags();
  };
  // 키보드: E 는 가까이 있는 것을 누른 것과 같다
  const useNear = () => {
    if (inside) { const u = inside.used || inside.climb; getUp(); if (u) return; const p = inside.me.position, d = sp => Math.hypot(sp.from[0] - p.x, sp.from[1] - p.z), [lx, , lz] = inside.secret ? lootSpot() : [0, 0, 0], best = [...roomSpots()].sort((a, b) => d(a) - d(b))[0];
      if (inside.secret && Bag.ready(st.back, inside.i, Date.now()) && (inside.walk ? inside.at === inside.walk.points.length - 1 : Math.hypot(lx - p.x, lz - p.z) < 2)) pickUp(); else if (d(best) < 1.6) goSpot(best); return; }
    if (!shore || angler) return;
    if (camp.perched) { camp.unperch(); pressed(); return; }
    const i = camp.island.i, p = camp.position, doors = doorsOf(i), k = Rooms.doorAt(doors, p), sc = spotOf();
    if (local && Math.hypot(local.g.position.x - p.x, local.g.position.z - p.z) < 2.5) { pickLocal(); return; }
    if (mark && !mark.t0 && Math.hypot(mark.g.position.x - p.x, mark.g.position.z - p.z) < 2.5) { dig(); return; }
    if (Secrets.near(i, p)) goIn({ secret: true }); else if (k >= 0) goIn(doors[k].door);
    else if (friends.distance() < 3.6 && !st.pals.includes(i)) adopt();
    else if (sc && Math.hypot(sc.x - p.x, sc.z - p.z) < 7) go(Interact.approach(sc, p, camp.canStand, 0.8), () => useScenery(sc));
  };

  // ---------- 모은 것 ----------
  Journal.setup({ gl, scene, hide: [sky, sea, ship.root], lights: [hemi, sunL] });
  // 해도: 위쪽이 +z(북), 오른쪽이 -x(동)
  const X = x => (-x).toFixed(1), Y = z => (-z).toFixed(1);
  // 내 위치 표시: 섬에 내렸으면 뱃사공, 아니면 배
  const meAt = () => { const p = shore ? camp.position : boat, h = shore ? camp.heading : boat.heading; return `translate(${X(p.x)} ${Y(p.z)}) rotate(${(-h * 180 / Math.PI).toFixed(1)}) scale(1.8)`; };
  // 가운데에서 각 방향으로 가장 바깥 땅까지를 잇는다
  const outline = s => [...Array(72)].map((_, j) => { const a = j / 72 * 6.283; let r = s.r * 1.45; while (r > 2 && World.inland(s, s.x + Math.cos(a) * r, s.z + Math.sin(a) * r) < 0) r -= 1.5; return (j ? 'L' : 'M') + X(s.x + Math.cos(a) * r) + ' ' + Y(s.z + Math.sin(a) * r); }).join('') + 'Z';
  const chart = () => {
    const f = i => st.isl.includes(i);
    return `<g stroke="#2d6f78" stroke-opacity=".25" fill="none">${[350, 700, 1050, 1400, 1750].map(r => `<circle r="${r}" stroke-width="2"/>`).join('')}<path d="M-1910 0H1910M0-1910V1910" stroke-width="2"/></g>` +
      World.ISLANDS.map(s => f(s.i)
        ? `<path d="${s.shape ? outline(s) : [...Array(40)].map((_, j) => { const a = j / 40 * 6.283, w = s.r * (1 + 0.14 * Math.sin(a * 3 + s.seed) + 0.08 * Math.sin(a * 5 + s.seed * 2)); return (j ? 'L' : 'M') + X(s.x + Math.cos(a) * w) + ' ' + Y(s.z + Math.sin(a) * w); }).join('') + 'Z'}" fill="#7fa35a" stroke="#e6cf92" stroke-width="12"/><text style="font-size:72px" x="${X(s.x)}" y="${+Y(s.z) + s.r + 78}">${s.name}</text>`
        : `<circle cx="${X(s.x)}" cy="${Y(s.z)}" r="44" fill="none" stroke="#2d6f78" stroke-width="7" stroke-dasharray="15 15"/><text style="font-size:72px" x="${X(s.x)}" y="${+Y(s.z) + 26}" opacity=".7">?</text>`).join('') +
      `<g class="me" transform="${meAt()}"><path d="M0-30L18 24L0 13L-18 24Z" fill="#d8412f" stroke="#fff6e0" stroke-width="4"/></g>`;
  };
  const openMap = v => {
    if (v) { closePet(); openSheet(false); openMixer(false); $('mapSvg').innerHTML = chart(); }
    $('map').hidden = !v; $('mapBtn').setAttribute('aria-expanded', v);
  };
  $('mapBtn').onclick = () => { openMap($('map').hidden); $('mapBtn').blur(); }; $('mapX').onclick = () => openMap(false);
  let sure = 0;
  $('reset').onclick = () => {
    if (!sure) { sure = 1; $('reset').textContent = '정말 처음부터 할까요? 한 번 더 누르기'; setTimeout(() => { sure = 0; $('reset').textContent = '처음부터 다시 항해하기'; }, 4000); return; }
    goAboard(); st.isl = []; st.bot = []; st.fish = {}; st.visit = []; st.pals = []; st.gem = []; st.given = {}; st.bag = Bag.empty(); st.back = {}; st.grow = {}; st.coin = 0; st.own = []; st.wear = []; st.deco = []; st.dug = []; st.bond = {}; st.giftAt = {}; redress(); sea2.reset(); unship(); choose(-1); st.done = false; st.wind = 0; Object.assign(boat, { x: 0, z: 0, heading: 0.32, speed: 0, turn: 0, sail: 0.7, trim: null });
    bottles.forEach(b => { b.mesh.visible = true; }); if (lanterns) { scene.remove(lanterns); lanterns = null; } save(); book.close();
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
      const d = Math.hypot(s.x - boat.x, s.z - boat.z), got = st.isl.includes(s.i), [x, y] = at(Math.atan2(s.x - boat.x, s.z - boat.z), 101), r = lerp(11, 5, clamp(d / 1900, 0, 1));
      c2.beginPath(); c2.arc(x, y, r, 0, 7); c2.fillStyle = got ? '#8fc46a' : 'rgba(8,42,56,1)'; c2.strokeStyle = got ? '#8fc46a' : '#ffd76a'; c2.lineWidth = 4; c2.fill(); c2.stroke();
    }
    c2.rotate(-(wind.angle - boat.heading)); c2.fillStyle = '#7fd6e8'; c2.beginPath(); c2.moveTo(0, -48); c2.lineTo(17, -16); c2.lineTo(6, -20); c2.lineTo(6, 44); c2.lineTo(-6, 44); c2.lineTo(-6, -20); c2.lineTo(-17, -16); c2.fill(); c2.restore();
    c2.fillStyle = '#ff6b4a'; c2.beginPath(); c2.moveTo(S / 2, 20); c2.lineTo(S / 2 - 11, 0); c2.lineTo(S / 2 + 11, 0); c2.fill();
  };

  // iPhone 브라우저에는 홈 화면 추가를 한 번 안내한다 (가로모드에서만 보인다)
  const HINT = 'dotdanbae-a2hs';
  let hinted = false; try { hinted = !!localStorage.getItem(HINT); } catch {}
  if (!hinted && /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone) $('a2hs').classList.add('on');
  $('a2hsX').onclick = () => { $('a2hs').classList.remove('on'); try { localStorage.setItem(HINT, '1'); } catch {} };

  const begin = () => {
    playing = true; document.body.classList.add('play'); $('title').inert = true; Sound.start(); cv.focus?.();
    if (hasSave) note('돛은 손으로 움직여요', '돛이나 돛대를 위아래로 끌면 오르내려요.');
    if (!hasSave) { note('돛은 손으로 움직여요', '돛이나 돛대를 위아래로 끌면 오르내리고, 좌우로 끌면 방향이 바뀌어요.'); note('바람 읽기', '나침반의 하늘색 화살이 바람입니다. 돛의 볼록한 면을 그쪽으로 돌리면 빨라져요.'); }
  };
  $('start').onclick = begin;
  addEventListener('visibilitychange', () => { Sound.pause(document.hidden); letGo(); save(); }); addEventListener('pagehide', save);

  // ---------- 진행 ----------
  let clock = 0, last = 0, hud = 0, saveT = 0, edge = 0, slow = 0, pop = 0, orbit = 0, warned = false;
  const camP = new T.Vector3(), camL = new T.Vector3(), tmp = new T.Object3D(), up = new T.Vector3(), fwd = new T.Vector3(), rgt = new T.Vector3(), mtx = new T.Matrix4(), quat = new T.Quaternion();
  let snap = true;

  // 용암에 빠지면 연기가 피어오르고, 배를 댄 물가에서 다시 나타난다
  let burn = null;
  const puffs = [], puffGeo = new THREE.IcosahedronGeometry(1, 1);
  const smoke = (x, y, z, fire) => {
    for (let k = 0; k < 16; k++) {
      const spark = fire && k < 5, a = k * 2.4, r = (k % 4) * 0.35;
      const m = new THREE.Mesh(puffGeo, spark ? new THREE.MeshBasicMaterial({ color: k % 2 ? 0xffb020 : 0xff6a20, transparent: true }) : new THREE.MeshLambertMaterial({ color: fire ? [0x6a6260, 0x8a8380, 0xb5afaa][k % 3] : 0xf2eee8, transparent: true }));
      m.position.set(x + Math.cos(a) * r, y + 0.4 + (k % 5) * 0.25, z + Math.sin(a) * r);
      puffs.push({ m, t: 0, life: 1.1 + (k % 4) * 0.25, size: spark ? 0.16 : 0.4 + (k % 3) * 0.2, vx: Math.cos(a) * (spark ? 1.8 : 0.5), vy: spark ? 3.5 : 1.3 + (k % 3) * 0.4, vz: Math.sin(a) * (spark ? 1.8 : 0.5) });
      scene.add(m);
    }
  };
  const burnStep = dt => {
    for (let k = puffs.length - 1; k >= 0; k--) {
      const q = puffs[k]; q.t += dt;
      if (q.t >= q.life) { scene.remove(q.m); q.m.material.dispose(); puffs.splice(k, 1); continue; }
      const u = q.t / q.life; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt;
      q.m.scale.setScalar(q.size * (0.6 + u * 1.6)); q.m.material.opacity = 0.9 * (1 - u);
    }
    if (!shore) { if (burn) { burn = null; camp.hide(false); } return; }
    const p = camp.position;
    if (!burn) {
      if (!World.lavaAt(camp.island, p.x, p.z)) return;
      burn = { t: 0, back: false }; goal = null; camp.stop(); endAct(); closePet(); camp.hide(true);
      smoke(p.x, World.ground(camp.island, camp.island.x, camp.island.z) + 5, p.z, true); note('앗, 뜨거워!', ''); return;
    }
    burn.t += dt; goal = null; camp.stop();
    if (!burn.back && burn.t > 1.1) {
      burn.back = true; endZone(); camp.unperch(); p.set(shore.x, World.ground(camp.island, shore.x, shore.z), shore.z); camp.hide(false);
      friends.leave(); friends.land(camp.island.i); // leave 없이 land 만 부르면 섬 동물이 하나 더 남는다
      smoke(p.x, p.y, p.z, false); note('배 곁으로 돌아왔어요', '용암은 조심하세요.');
    }
    if (burn.t > 1.6) burn = null;
  };
  const step = dt => {
    clock += dt; st.wind += dt;
    // 시간대가 바뀔 때는 하늘이 뚝 끊기지 않게 가까운 쪽으로 천천히 넘어간다
    const turn = ((Weather.dayOf(new Date()) - st.day + 1.5) % 1) - 0.5;
    st.day = (st.day + turn * (snap ? 1 : 1 - Math.exp(-dt * 0.3)) + 1) % 1;
    const ease = snap ? 1 : 1 - Math.exp(-dt * 0.8);
    for (const k in sight) sight[k] += ((aim[k] || 0) - sight[k]) * ease;
    const wind = Sim.windAt(st.wind), amp = calm ? 0.45 : 0.6 + wind.power * 0.4 + sight.rough * 0.25;
    if (inside) { // 집 안에서는 바깥이 멈춘다
      roomStep(dt); placePet(); Sound.stopSong(); Sound.update(clock, 0, wind.power * 0.4); showNote(dt);
      saveT += dt; if (saveT > 5) { saveT = 0; save(); }
      return;
    }
    if (playing && !shore) {
      const busy = !!angler; if (busy) boat.sail = 0;
      if (pouch.open && mode === 'shop') boat.speed = 0; // 거래하는 동안에는 배가 선다. 돛은 그대로라 닫으면 다시 간다.
      else Sim.step(boat, { steer: busy ? 0 : (keys.r || 0) - (keys.l || 0), sail: busy ? 0 : (keys.u || 0) - (keys.d || 0) }, wind, dt);
    }
    // 섬에서는 방향키로 걷는다 (카메라가 보는 쪽이 위)
    if (shore && !angler) {
      const f = (keys.u || 0) - (keys.d || 0), r = (keys.r || 0) - (keys.l || 0);
      if (f || r) { goal = null; const a = camA + 0.55 + yaw, p = camp.position; camp.goTo(p.x - Math.sin(a) * f * 1.2 + Math.cos(a) * r * 1.2, p.z - Math.cos(a) * f * 1.2 - Math.sin(a) * r * 1.2); pressed(); }
    }
    if (angler && (angler.state === 'wait' || angler.state === 'bite')) {
      const before = angler.state, now = angler.tick(dt);
      if (before !== now) { if (now === 'bite') { say('입질이 왔어요!', ''); $('reel').hidden = false; Sound.bite(); } else settle(); }
      if (angler.state === 'bite') { $('zone').style.cssText = `left:${angler.zone * 100}%;width:${Fishing.ZONE * 100}%`; $('mark').style.left = `${angler.pos * 100}%`; $('prog').firstElementChild.style.width = `${Math.min(1, angler.held / Fishing.NEED) * 100}%`; }
    }
    if (angler) { const bite = angler.state === 'bite'; bobber.position.y = World.seaHeight(bobber.position.x, bobber.position.z, clock, amp) - (bite ? 0.35 + Math.abs(Math.sin(clock * 14)) * 0.2 : 0); }
    burnStep(dt);
    camp.update(clock, dt);
    // 일어나거나 걸으면 동작을 그만둔다. camp 이 팔을 되돌린 뒤에 움직인다.
    if (outAct) { if (camp.perched) outAct.update(outT += dt); else endAct(); }
    cookStep(dt); zoneStep(); stackStep(); gullStep(dt); if (extra) { if (outAct) extra.update(dt); else { extra.stop(); extra = null; } }
    if (pouch.open && drawn && (drawn[0] !== st.bag || drawn[1] !== st.coin)) drawBag();
    if (angler) {
      if (!shore) hand = ship.hold(bobber.position);
      gear.update(clock, hand, bobber.position, angler.state === 'caught' ? angler.fish : null);
      bobber.visible = angler.state !== 'caught';
    }
    if (!angler || shore) ship.hold(null);
    friends.update(clock, dt, !!angler, angler ? bobber.position : null); meet(); folk.update(clock, dt, { rain: aim.fall === 'rain', morning: Weather.phase(new Date()).name === '아침' });
    if (shore) Rest.apart([{ p: camp.position, r: 0.55, w: 0 }, ...others()], camp.canStand);
    $('landBtn').hidden = !playing || !!shore || !nearIsland();
    localStep(); markStep(); goalStep(); outSparkle();

    sail2(dt, amp); redressPet();

    // 섬: 물가에 닿으면 부드럽게 밀려난다
    for (const s of World.ISLANDS) {
      const dx = boat.x - s.x, dz = boat.z - s.z, d = Math.hypot(dx, dz) || 1;
      const e = World.inland(s, boat.x, boat.z) + 5 / s.r;
      if (e > 0 && !s.shape) { boat.x += dx / d * e * s.r; boat.z += dz / d * e * s.r; boat.speed *= Math.exp(-dt * 1.6); }
      // 새 섬은 윤곽이 들쭉날쭉해, 가운데 반대쪽이 아니라 해안에서 멀어지는 쪽으로 조금씩 민다
      if (e > 0 && s.shape) {
        for (let n = 0; n < 6; n++) {
          const over = World.inland(s, boat.x, boat.z) + 5 / s.r; if (over <= 0) break;
          const h = 1.5, gx = World.inland(s, boat.x + h, boat.z) - World.inland(s, boat.x - h, boat.z), gz = World.inland(s, boat.x, boat.z + h) - World.inland(s, boat.x, boat.z - h), g = Math.hypot(gx, gz);
          if (g < 1e-6) break;
          const push = Math.min(over * s.r, 12 * dt); boat.x -= gx / g * push; boat.z -= gz / g * push;
        }
        boat.speed *= Math.exp(-dt * 1.6);
      }
      if (playing && d < s.r + 42 && !st.isl.includes(s.i)) { st.isl.push(s.i); if (!$('map').hidden) $('mapSvg').innerHTML = chart(); note(`${s.name} 발견`, s.text); Sound.arrive(); pop = 1; save(); }
    }
    for (const b of bottles) {
      if (!b.mesh.visible) continue;
      b.mesh.children[0].visible = Math.hypot(b.x - boat.x, b.z - boat.z) < 600; // 먼 병은 빛줄기만 그린다
      const y = World.seaHeight(b.x, b.z, clock, amp); b.mesh.position.y = y - 0.1; b.mesh.rotation.set(Math.sin(clock + b.i) * 0.2, clock * 0.3 + b.i, Math.cos(clock * 0.8 + b.i) * 0.2); b.beam.material.opacity = 0.16 + Math.sin(clock * 2 + b.i) * 0.06;
      if (playing && Math.hypot(b.x - boat.x, b.z - boat.z) < 7.5) { b.mesh.visible = false; st.bot.push(b.i); if (Treasure.MAPS.some(m => m[0] === b.i)) showMap(b.text); else note('병 속의 편지', b.text); Sound.pickup(); pop = 1; save(); }
    }
    if (playing && !st.done && st.isl.length === World.ISLANDS.length && st.bot.length === World.BOTTLES.length) { st.done = true; note('바다를 모두 만났습니다', '바다 위로 풍등이 떠오릅니다. 이제 마음껏 떠다니세요.'); Sound.arrive(); release(); save(); }
    if (lanterns) { const u = lanterns.userData, a = clock - u.t0; u.p.forEach(([x, z, y, v, o], i) => { tmp.position.set(x + Math.sin(a * 0.3 + o) * 4 + a * 0.6, y + a * v, z + Math.cos(a * 0.25 + o) * 4); tmp.updateMatrix(); lanterns.setMatrixAt(i, tmp.matrix); }); lanterns.instanceMatrix.needsUpdate = true; if (a > 170) { scene.remove(lanterns); lanterns = null; } }
    // 먼바다: 해류가 안쪽으로 되돌린다
    const far = Math.hypot(boat.x, boat.z);
    if (far > 1900) { const p = (far - 1900) * 0.4 * dt; boat.x -= boat.x / far * p; boat.z -= boat.z / far * p; if (!warned) { warned = true; note('먼바다의 해류', '이 너머는 안개뿐입니다. 해류가 배를 안쪽으로 이끕니다.', true); } } else if (far < 1000) warned = false;

    const jolt = crash(dt);
    // 배를 파도에 얹기
    const sn = Math.sin(boat.heading), cs = Math.cos(boat.heading), H = (x, z) => World.seaHeight(boat.x + x * cs + z * sn, boat.z - x * sn + z * cs, clock, amp);
    const hb = H(0, 4), hs = H(0, -4), hl = H(1.7, 0), hr = H(-1.7, 0), rel = wrap(wind.angle - boat.heading);
    fwd.set(sn * 8, hb - hs, cs * 8).normalize(); rgt.set(cs * 3.4, (hl - hr) * 0.8, -sn * 3.4).normalize(); up.crossVectors(fwd, rgt).normalize(); rgt.crossVectors(up, fwd); mtx.makeBasis(rgt, up, fwd); quat.setFromRotationMatrix(mtx);
    const heel = calm ? 0 : -Math.sin(rel) * boat.sail * wind.power * 0.17 + boat.turn * boat.speed * 0.012;
    ship.root.quaternion.copy(quat).multiply(tmp.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), heel + jolt)); tmp.quaternion.identity();
    ship.root.position.set(boat.x, (hb + hs + H(0, 0) * 2) / 4 - 0.1, boat.z);

    // 빛
    const L = World.daylight(st.day);
    World.skyU.uCloud.value = sight.cloud; World.seaU.uRough.value = sight.rough;
    World.skyU.uT.value = clock; World.seaU.uAmp.value = amp; World.seaU.uBoat.value.set(boat.x, boat.z, boat.heading, 0); World.seaU.uGlow.value = L.night * 0.8;
    foamy.update(clock, dt, boat, amp, L.night, playing);
    if (!shore || camp.pose !== 'guitar') Sound.stopSong();
    scene.fog.color.copy(L.col.hor); hemi.color.copy(L.col.amb); hemi.groundColor.copy(L.col.lit); hemi.intensity = lerp(2.2, 1.7, L.night);
    sunL.color.copy(L.col.sun); sunL.intensity = lerp(2.8, 0.7, L.night); sunL.position.copy(L.sun); if (L.e < 0.05) sunL.position.y = Math.max(0.12, Math.abs(L.sun.y)); sunL.position.normalize().multiplyScalar(45).add(ship.root.position); sunL.target.position.copy(ship.root.position).y += 3;
    // 날씨: 흐리면 하늘과 바다가 잿빛, 안개면 시야가 좁아진다
    grey.setHex(0x9aa6ae).lerp(dusk, L.night);
    hemi.intensity *= 1 - sight.cloud * 0.2; sunL.intensity *= 1 - sight.cloud * 0.7;
    scene.fog.color.lerp(grey, sight.cloud * 0.85); World.skyU.uHor.value.copy(scene.fog.color); World.skyU.uTop.value.lerp(grey, sight.cloud * 0.7);
    World.seaU.uDeep.value.lerp(grey, sight.cloud * 0.25); World.seaU.uLit.value.lerp(grey, sight.cloud * 0.45);
    scene.fog.near = lerp(520, 20, sight.fog); scene.fog.far = lerp(1150, 170, sight.fog); World.seaU.uFog.value.set(scene.fog.near, scene.fog.far);
    mist(clock, cam.position, scene.fog, sight.fog, fx.has('fog')); // 먼 섬을 감싸는 안개
    fall(aim.fall, shore ? camp.position : boat, dt, clock);
    dress(shore ? camp.position : boat, dt, { snowing: aim.fall === 'snow', night: L.night, has: fx.has, able: fx.able });
    sea.position.set(boat.x, 0, boat.z); sky.position.copy(cam.position);
    isl.update(clock, L.night, boat, scene.fog.far); gulls.group.visible = L.night < 0.6; gulls.update(clock, boat); pod.update(clock, dt, playing ? boat : { ...boat, speed: 0 }); ship.update(clock, dt, shore ? { ...boat, sail: 0 } : boat, wind, L.night);
    seaStep(dt, amp, L.night); // 갈매기가 돛에 붙어 있게 배를 움직인 뒤에
    Sound.update(clock, boat.speed, wind.power);

    // 카메라
    idle += dt; if (!drag && idle > 3 && playing && !shore && boat.speed > 1) yaw *= Math.exp(-dt * 0.7);
    if (!calm) orbit += dt * 0.035;
    const tall = innerWidth < innerHeight, a = playing ? boat.heading + Math.PI + yaw : -2.35 + Math.sin(orbit) * 0.3 + yaw, dist = (playing ? 19 : tall ? 21 : 17) * zoom, pt = playing ? pitch : 0.1;
    const tx = boat.x + Math.sin(a) * Math.cos(pt) * dist, tz = boat.z + Math.cos(a) * Math.cos(pt) * dist, ty = 2.5 + Math.sin(pt) * dist, k = snap ? 1 : 1 - Math.exp(-dt * (drag ? 14 : 3.2));
    camP.x += (tx - camP.x) * k; camP.z += (tz - camP.z) * k; camP.y += (Math.max(ty, World.groundAt(tx, tz) + 3, World.seaHeight(tx, tz, clock, amp) + 1.2) - camP.y) * k;
    // 제목 화면에서는 배가 글자를 비켜서게 시선을 옮긴다
    const side = playing || tall ? 0 : 5.5, ly = playing ? 4.6 : tall ? 1.5 : 5;
    const lx = boat.x - Math.cos(a) * side, lz = boat.z + Math.sin(a) * side, kl = snap ? 1 : 1 - Math.exp(-dt * 5);
    camL.x += (lx - camL.x) * kl; camL.z += (lz - camL.z) * kl; camL.y += (ly - camL.y) * kl; snap = false;
    cam.position.copy(camP); cam.lookAt(camL);
    // 섬에서는 바다 쪽 비스듬히에서 사람을 따라간다
    easeView(dt);
    if (shore) {
      const m = camp.position;
      const b = camA + 0.55 + yaw, d = (tall ? 11 : 9.5) * zoom;
      const x = m.x + Math.sin(b) * Math.cos(pitch) * d, z = m.z + Math.cos(b) * Math.cos(pitch) * d;
      cam.position.set(x, Math.max(m.y + 1 + Math.sin(pitch) * d, World.groundAt(x, z) + 1.5, 2), z); cam.lookAt(m.x, m.y + 0.8, m.z);
    }

    if (zone) zoneView();
    // 누워서 하늘을 볼 때는 구름이 눈에 띄게 흐르고, 낮에는 새가 가끔 지나간다
    const skyGaze = !!zone && zone.pose === 'lie';
    World.skyU.uDrift.value += dt * (skyGaze ? 0.05 : 0.012);
    flock.update(dt, skyGaze && L.night < 0.6 && !aim.fall, camp.position, skyGaze ? zone.a : 0, cam);
    limitPan();
    if (!zone && (pan.x || pan.y)) cam.setViewOffset(innerWidth, innerHeight, -pan.x, -pan.y, innerWidth, innerHeight);
    else if (cam.view && cam.view.enabled) cam.clearViewOffset();
    // 계기
    if (playing && !zone && !$('tmap').open) showNote(dt); // 멍때리거나 지도를 펼친 동안 온 안내는 남겨 둔다
    pointBoat(); pointSay(dt); petStep(dt);
    hud -= dt; if (hud < 0) {
      hud = 0.1; drawCompass(wind); $('windN').textContent = Sim.windName(rel); $('spd').textContent = `${(boat.speed * 0.8).toFixed(1)}노트`;
      const n = World.ISLANDS.filter(s => !st.isl.includes(s.i)).map(s => Math.max(0, Math.hypot(s.x - boat.x, s.z - boat.z) - s.r)).sort((p, q) => p - q)[0];
      if (!$('map').hidden) { const me = $('mapSvg').querySelector('.me'); if (me) me.setAttribute('transform', meAt()); }
      $('near').textContent = n === undefined ? '모든 섬을 찾았어요' : `새 섬까지 ${Math.round(n / 10) * 10}m`;
    }
    pop -= dt; $('log').classList.toggle('pop', pop > 0);
    saveT += dt; if (saveT > 5) { saveT = 0; save(); }
  };

  const fx = FX.create(gl, scene, cam, { sea, sky, sunL, isl: isl.group, ship });
  for (const n in st.fx) fx.set(false, n);
  const frame = now => {
    requestAnimationFrame(frame);
    const raw = (now - last) / 1000; last = now;
    const dt = clamp(raw, 0, 0.05);
    // 많이 느릴 때만 무거운 효과를 먼저 끄고 해상도를 조금 낮추며, 한동안 부드러우면 되돌린다. 되돌린 뒤 또 느려지면 그대로 둔다
    // 끌 효과가 남아 있으면 조금만 느려져도 먼저 끈다
    const lag = fx.left ? 0.028 : 0.04;
    slow = raw > lag && raw < 0.5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 90) {
      let cut = fx.lower();
      if (!cut && raw > 0.04 && quality > 0.75) { quality -= 0.125; resize(); cut = true; }
      if (cut && raised) stuck = true; // 되돌렸다가 또 느려지면 그대로 둔다
      slow = 0; fast = 0;
    }
    fast = raw < 0.022 ? fast + 1 : 0;
    if (fast > 600 && !stuck) {
      fast = 0;
      if (quality < 1) { quality += 0.125; resize(); raised = true; } else if (fx.raise()) raised = true;
    }
    if (!book.open && !pals.open) step(dt); // 주머니를 열어도 항해는 계속된다
    gl.info.reset();
    if (inside) fx.renderRoom(room, roomCam, roomSun);
    else if (book.open) { fx.plain(); gl.render(scene, cam); } // 일지 그림이 지금 시각의 효과를 담지 않게
    else fx.render(shore ? camp.position : boat);
  };
  requestAnimationFrame(frame);
  window.game = { fx, boat, st, step, begin, camp, friends, folk, get info() { return gl.info.render; } };
}
