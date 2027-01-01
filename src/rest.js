// 섬에 내려 쉬기: 걷기, 앉기, 눕기, 기타, 모닥불, 낚싯대
const Rest = (() => {
  // 섬의 (px, pz) 쪽 물가에서 내릴 자리를 찾는다. out은 바다 쪽 방향.
  const beach = (s, px, pz) => {
    const a = Math.atan2(pz - s.z, px - s.x), ox = Math.cos(a), oz = Math.sin(a);
    let r = s.r * 1.45;
    while (r > 0 && World.ground(s, s.x + ox * r, s.z + oz * r) < 1.1) r -= 0.5;
    return { x: s.x + ox * r, z: s.z + oz * r, ox, oz };
  };

  // 목표 쪽으로 한 걸음. 막히면 비스듬히 돌아간다.
  // 한동안 목표에 가까워지지 못하면 멈춘다. 그 기억은 p.way 에 둔다.
  const walk = (p, to, dt, canStand, speed = 5) => {
    const dx = to.x - p.x, dz = to.z - p.z, d = Math.hypot(dx, dz), way = p.way || (p.way = {});
    const done = () => ({ x: p.x, z: p.z, moving: false, way });
    if (d < 0.15) return done();
    if (way.best === undefined || Math.hypot(to.x - way.x, to.z - way.z) > 0.5) Object.assign(way, { x: to.x, z: to.z, best: d, lost: 0, side: way.retry || 0, failed: false });
    if (d < way.best - 0.1) { way.best = d; way.lost = 0; } else if ((way.lost += dt) > (way.retry ? 1.5 : 0.45)) { way.failed = true; return done(); }
    const step = Math.min(d, speed * dt), aim = Math.atan2(dx, dz);
    // 조금 앞까지 비어 있는 방향을 고른다. 한 걸음만 보면 곧장 가기와 비켜 가기가 번갈아 뽑혀 몸이 떤다.
    const ahead = Math.max(step, Math.min(d, 0.7));
    for (const far of [ahead, step]) {
      for (let turn = 0; turn <= 2.1; turn += 0.15) {
        let best = null;
        for (const side of !turn ? [1] : way.side ? [way.side] : [1, -1]) {
          const h = aim + side * turn, ux = Math.sin(h), uz = Math.cos(h), x = p.x + ux * step, z = p.z + uz * step, left = Math.hypot(to.x - x, to.z - z);
          if (canStand(x, z) && canStand(p.x + ux * far, p.z + uz * far) && (!best || left < best.left)) best = { x, z, side, left };
        }
        if (best) { if (turn) way.side = best.side; return { x: best.x, z: best.z, moving: true, way }; }
      }
    }
    return done();
  };

  // 사람과 동물이 겹치면 서로 밀어낸다. r: 몸 반지름, w: 밀리는 정도(0이면 안 밀린다)
  const apart = (list, canStand) => {
    for (let n = 0; n < 2; n++) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz), need = a.r + b.r - d, total = a.w + b.w;
      if (need <= 0 || !total) continue;
      const ux = d ? dx / d : 1, uz = d ? dz / d : 0;
      for (const [o, k] of [[a, -a.w / total], [b, b.w / total]]) {
        if (!k) continue;
        // 뒤가 막혔으면 옆으로 비킨다
        for (const [mx, mz] of [[ux, uz], [-uz, ux], [uz, -ux]]) {
          const x = o.p.x + mx * need * k, z = o.p.z + mz * need * k;
          if (canStand(x, z)) { o.p.x = x; o.p.z = z; break; }
        }
      }
    }
  };

  // 두 점을 잇는 막대
  const bar = (g, a, b, r, mat) => {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A);
    const m = World.add(g, new THREE.CylinderGeometry(r, r, 1, 8), mat, 0, 0, 0);
    const set = (from, dir) => { m.scale.y = dir.length(); m.position.copy(from).addScaledVector(dir, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); };
    set(A, d); m.userData.set = set;
    return m;
  };

  const create = (scene, islands) => {
    const T = THREE, { add, lambert } = World;
    const skin = lambert(0xe0a878), cream = lambert(0xf4ead4), blue = lambert(0x2f5f8a), straw = lambert(0xe2bd68), wood = lambert(0x8a5a34), dark = lambert(0x5e3820);
    const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
    const camp = group(scene), man = group(camp), fire = group(camp);
    man.userData.hero = true;
    camp.visible = false;

    // 몸통
    const upright = group(man), lie = group(man);
    const torso = group(upright);
    add(torso, new T.CylinderGeometry(0.33, 0.46, 1.05, 12), cream, 0, 0.8, 0); add(torso, new T.CylinderGeometry(0.4, 0.41, 0.14, 12), blue, 0, 0.72, 0);
    add(torso, new T.SphereGeometry(0.3, 14, 12), skin, 0, 1.6, 0); add(torso, new T.ConeGeometry(0.68, 0.4, 16), straw, 0, 1.93, 0);
    const sitLegs = group(upright), legs = [-1, 1].map(k => { const g = group(upright, k * 0.18, 0.85, 0); bar(g, [0, 0.22, 0], [0, -0.82, 0], 0.15, blue); return g; });
    for (const k of [-1, 1]) bar(sitLegs, [k * 0.22, 0.37, 0], [k * 0.26, 0.37, 0.95], 0.15, blue); // 앉으면 SIT 만큼 내려와 바닥에 닿는다
    // 팔: 평소, 낚시, 기타
    const armsIdle = group(torso), armsFish = group(torso), armsGuitar = group(torso);
    const swing = [-1, 1].map(k => { const g = group(armsIdle, k * 0.36, 1.25, 0); bar(g, [0, 0, 0], [k * 0.16, -0.65, 0.12], 0.09, cream); return g; });
    for (const k of [-1, 1]) bar(armsFish, [k * 0.36, 1.25, 0], [k * 0.08, 1.12, 0.66], 0.09, cream);
    bar(armsGuitar, [0.36, 1.25, 0], [0.72, 1.05, 0.35], 0.09, cream); bar(armsGuitar, [0.72, 1.05, 0.35], [0.76, 1.3, 0.68], 0.08, cream);
    const strumArm = group(armsGuitar, -0.36, 1.25, 0);
    bar(strumArm, [0, 0, 0], [-0.26, -0.15, 0.45], 0.09, cream); bar(strumArm, [-0.26, -0.15, 0.45], [0.24, -0.34, 0.72], 0.08, cream); add(strumArm, new T.SphereGeometry(0.1, 8, 6), skin, 0.24, -0.34, 0.72);
    const guitar = group(torso, 0, 0.9, 0.54); guitar.rotation.z = -1.15;
    const body = lambert(0xc8823c), flat = (r, y, mat, h) => add(guitar, new T.CylinderGeometry(r, r, h, 18), mat, 0, y, 0, m => { m.rotation.x = Math.PI / 2; });
    flat(0.36, -0.22, body, 0.18); flat(0.27, 0.2, body, 0.18); flat(0.11, -0.02, dark, 0.2); add(guitar, new T.BoxGeometry(0.11, 0.95, 0.08), dark, 0, 0.82, 0);
    const notes = [0, 1, 2].map(() => { const g = group(man); add(g, new T.SphereGeometry(0.13, 8, 6), dark, 0, 0, 0); add(g, new T.BoxGeometry(0.05, 0.5, 0.05), dark, 0.11, 0.25, 0); add(g, new T.BoxGeometry(0.25, 0.07, 0.05), dark, 0.21, 0.48, 0); return g; });
    // 누운 모습
    add(lie, new T.BoxGeometry(1.3, 0.06, 2.9), lambert(0xd8412f), 0, 0.08, 0.1);
    add(lie, new T.CylinderGeometry(0.33, 0.42, 1.15, 12), cream, 0, 0.45, 0, m => { m.rotation.x = Math.PI / 2; });
    add(lie, new T.SphereGeometry(0.3, 14, 12), skin, 0, 0.52, -0.82); add(lie, new T.ConeGeometry(0.68, 0.4, 16), straw, 0, 0.66, -1.02, m => { m.rotation.x = -0.6; });
    for (const k of [-1, 1]) add(lie, new T.CylinderGeometry(0.14, 0.14, 1.2, 8), blue, k * 0.2, 0.3, 1.1, m => { m.rotation.x = Math.PI / 2; });
    // 모닥불
    for (let i = 0; i < 8; i++) add(fire, new T.DodecahedronGeometry(0.24), lambert(0x8b8279), Math.cos(i * 0.785) * 0.75, 0.12, Math.sin(i * 0.785) * 0.75);
    for (let i = 0; i < 4; i++) add(fire, new T.CylinderGeometry(0.11, 0.11, 1.2, 7), wood, 0, 0.25, 0, m => { m.rotation.set(0, i * 0.8, 1.25); });
    const flames = group(fire);
    for (const [r, h, c, dx] of [[0.42, 1.25, 0xff6a1a, 0], [0.27, 0.95, 0xffb52e, 0.14], [0.16, 0.62, 0xfff0a0, -0.1]]) add(flames, new T.ConeGeometry(r, h, 9), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 }), dx, 0.25 + h / 2, 0);
    // 불빛은 처음부터 장면에 두어 첫 상륙 때 끊기지 않게 한다
    const light = new T.PointLight(0xff8a30, 0, 22, 1.5); scene.add(light);
    // 누른 곳 표시
    const mark = add(camp, new T.RingGeometry(0.45, 0.65, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: T.DoubleSide }), 0, 0, 0, m => { m.rotation.x = -Math.PI / 2; });

    let perched = null; // 지형지물에 앉기 전에 서 있던 곳
    const unperch = () => { if (!perched) return; man.position.x = perched.x; man.position.z = perched.z; perched = null; pose = 'stand'; stand(); };
    let carry = false, seat = 0; // 안은 동물, 등에 탄 높이
    let island = null, target = null, pose = 'sit', lit = false, fishing = false, next = 0, strum = 0, phase = 0, solids = [];
    const ground = (x, z) => World.ground(island, x, z);
    const canStand = (x, z) => ground(x, z) >= 0.5 && !solids.some(o => Math.hypot(x - o.x, z - o.z) < o.r) && !(lit && Math.hypot(x - fire.position.x, z - fire.position.z) < 1.3);
    const stand = () => { man.position.y = ground(man.position.x, man.position.z) + seat; };
    const show = moving => {
      const p = seat ? 'sit' : moving ? 'walk' : fishing ? 'fish' : pose, up = p === 'walk' || p === 'stand';
      lie.visible = p === 'lie'; upright.visible = p !== 'lie';
      const down = up || seat ? 0 : Interact.SIT; sitLegs.position.y = down; torso.position.y = up ? 0.75 : down; legs.forEach(l => { l.visible = up; }); sitLegs.visible = !up;
      const hold = carry && p !== 'guitar' && p !== 'lie';
      armsIdle.visible = p !== 'guitar' && p !== 'fish' && !hold; armsFish.visible = p === 'fish' || hold; armsGuitar.visible = guitar.visible = p === 'guitar';
      notes.forEach(n => { n.visible = p === 'guitar'; }); fire.visible = lit;
    };

    return {
      beach,
      get solids() { return solids; },
      // 동물을 안으면 두 팔을 앞으로, 등에 타면 높이 앉는다
      // 1인칭으로 볼 때는 뱃사공을 숨긴다
      hide(v) { man.visible = !v; },
      carry(v) { carry = !!v; if (camp.visible) show(!!target); },
      mount(h) { if (h === seat) return; seat = h; if (camp.visible) { if (!perched) stand(); show(!!target); } },
      get pose() { return pose; }, get fire() { return lit; }, get firePosition() { return fire.position; }, get island() { return island; }, position: man.position,
      get heading() { return man.rotation.y; }, clearOf: (x, z, pad) => !solids.some(o => Math.hypot(x - o.x, z - o.z) < o.r + pad), get moving() { return !!target; }, canStand: (x, z) => canStand(x, z),
      land(s, px, pz) {
        let spot = beach(s, px, pz);
        island = s; carry = false; seat = 0; target = null; perched = null; pose = 'stand'; lit = false; fishing = false; next = 0;
        // 집, 등대, 야자수는 지나갈 수 없다
        solids = islands.children.filter(o => o.isGroup && Math.hypot(o.position.x - s.x, o.position.z - s.z) < s.r * 1.6)
          .map(o => ({ x: o.position.x, z: o.position.z, r: o.userData.r || (s.kind === 'light' && Math.hypot(o.position.x - s.x, o.position.z - s.z) < 1 ? 7 : 3.6) }));
        // 나무와 바위도 막는다
        const Q = new T.Vector3(), S = new T.Vector3(), q = new T.Quaternion(), m = new T.Matrix4();
        const near = p => Math.hypot(p.x - s.x, p.z - s.z) < s.r * 1.6;
        for (const o of islands.children) {
          const type = o.geometry && o.geometry.type, size = (o.geometry && o.geometry.parameters && o.geometry.parameters.radius) || 1;
          if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, m); m.decompose(Q, q, S);
            if (!near(Q)) continue;
            const w = Math.max(S.x, S.z);
            // 줄기, 소나무의 낮은 가지, 바위
            if (type === 'CylinderGeometry') solids.push({ x: Q.x, z: Q.z, r: w + 0.2 });
            else if (type === 'ConeGeometry') solids.push({ x: Q.x, z: Q.z, r: w * 0.75 });
            else if (type === 'DodecahedronGeometry' && w > 0.6) solids.push({ x: Q.x, z: Q.z, r: w * size + 0.35 });
          }
          else if (o.isMesh && type === 'DodecahedronGeometry' && near(o.position) && o.position.y - o.scale.y < ground(o.position.x, o.position.z) + 2) solids.push({ x: o.position.x, z: o.position.z, r: Math.max(o.scale.x, o.scale.z) * size + 0.35 });
        }
        // 내릴 자리에 물건이 있으면 물가를 따라 옆으로 비켜 내린다
        const inside = p => solids.some(o => Math.hypot(o.x - p.x, o.z - p.z) <= o.r), a = Math.atan2(spot.oz, spot.ox);
        for (let k = 1; k <= 24 && inside(spot); k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.12; spot = beach(s, s.x + Math.cos(b) * s.r, s.z + Math.sin(b) * s.r); }
        solids = solids.filter(o => Math.hypot(o.x - spot.x, o.z - spot.z) > o.r);
        man.position.set(spot.x, 0, spot.z); stand(); man.rotation.y = Math.atan2(spot.ox, spot.oz) + 0.6;
        mark.visible = false; camp.visible = true; show(false);
        return spot;
      },
      // 그 자리에 앉거나 선다. 걷거나 다른 행동을 하면 원래 서 있던 곳으로 돌아온다.
      perch(x, y, z, ry, p) { this.stop(); unperch(); perched = { x: man.position.x, z: man.position.z }; man.position.set(x, y, z); man.rotation.y = ry; pose = p; show(false); },
      unperch() { unperch(); show(false); }, get perched() { return !!perched; },
      leave() { perched = null; camp.visible = false; light.intensity = 0; lit = false; fishing = false; target = null; },
      goTo(x, z, marked) {
        if (fishing) return;
        unperch();
        if (pose !== 'stand') pose = 'stand';
        const w = man.position.way;
        if (!target) man.position.way = w && w.failed ? { retry: -w.side || 1 } : null; // 못 갔던 곳은 반대쪽으로 다시 시도한다
        target = { x, z }; mark.visible = !!marked; mark.position.set(x, Math.max(ground(x, z), 0) + 0.15, z);
      },
      stop() { target = null; mark.visible = false; },
      set(p) { this.stop(); unperch(); pose = p; next = 0; if (p !== 'stand') man.rotation.y = Math.atan2(man.position.x - island.x, man.position.z - island.z) + 0.6; show(false); },
      // others: 모닥불을 피해서 놓을 동물과 주민의 위치
      toggleFire(others = []) {
        if (perched) { unperch(); show(false); }
        if (lit) lit = false;
        else {
          const at = (a, d) => ({ x: man.position.x + Math.sin(man.rotation.y + a) * d, z: man.position.z + Math.cos(man.rotation.y + a) * d });
          const tries = [2.3, 3, 3.8].flatMap(d => [0.3, -0.3, 0.9, -0.9, 1.6, -1.6, 2.4, -2.4, 3.14].map(a => at(a, d)));
          const free = (q, gap) => canStand(q.x, q.z) && !solids.some(o => Math.hypot(q.x - o.x, q.z - o.z) < o.r + 0.8) && others.every(o => Math.hypot(q.x - o.x, q.z - o.z) > gap);
          const p = tries.find(q => free(q, 2.2)) || tries.find(q => free(q, 1.6)) || tries.find(q => canStand(q.x, q.z)) || at(0.3, 2.3);
          fire.position.set(p.x, ground(p.x, p.z), p.z); light.position.set(p.x, fire.position.y + 1.4, p.z);
          lit = true;
        }
        show(!!target);
      },
      // 낚시를 시작하면 to 쪽을 보고 낚싯대를 쥔다. 손의 위치를 돌려준다.
      fishAt(to) {
        this.stop(); unperch(); fishing = true; pose = 'stand'; man.rotation.y = Math.atan2(to.x - man.position.x, to.z - man.position.z); show(false);
        man.updateMatrixWorld(true); return man.localToWorld(new T.Vector3(0, 1.15 + Interact.SIT, 0.7));
      },
      endFishing() { fishing = false; if (camp.visible) show(false); },
      update(t, dt) {
        if (!camp.visible) return;
        let moving = false;
        if (target) {
          const p = walk(man.position, target, dt, canStand);
          moving = p.moving;
          if (moving) { const h = Math.atan2(p.x - man.position.x, p.z - man.position.z) - man.rotation.y; man.rotation.y += Math.atan2(Math.sin(h), Math.cos(h)) * (1 - Math.exp(-dt * 14)); man.position.x = p.x; man.position.z = p.z; stand(); phase += dt * 9; }
          else { target = null; mark.visible = false; }
        }
        show(moving);
        const s = moving ? Math.sin(phase) * 0.6 : 0;
        legs.forEach((l, i) => { l.rotation.x = i ? -s : s; }); swing.forEach((a, i) => { a.rotation.x = i ? s : -s; });
        flames.scale.set(1 + Math.sin(t * 13) * 0.06, 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06, 1 + Math.cos(t * 11) * 0.06);
        light.intensity = lit ? 46 + Math.sin(t * 11) * 8 : 0;
        if (lit && Math.random() < dt * 9) Sound.crackle();
        if (pose === 'guitar' && !moving) {
          next -= dt; if (next <= 0) { Sound.strum(); next = 1.5; strum = 1; }
          strum = Math.max(0, strum - dt * 0.8);
          strumArm.rotation.x = Math.sin(t * 11) * (0.1 + strum * 0.22);
          notes.forEach((n, i) => { const k = (t * 0.45 + i / 3) % 1; n.position.set((i - 1) * 0.7 + Math.sin(k * 6 + i) * 0.25, 2.2 + k * 1.6, 0); n.scale.setScalar(Math.sin(k * Math.PI)); });
        }
      },
    };
  };

  // 낚싯대, 낚싯줄, 물속 물고기, 잡아 올린 것
  const tackle = scene => {
    const T = THREE, { add, lambert } = World;
    const g = new T.Group(); g.visible = false; scene.add(g);
    const rod = bar(g, [0, 0, 0], [0, 1, 0], 0.065, lambert(0x8a5a34));
    const line = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: 0xffffff }));
    line.frustumCulled = false; g.add(line);
    const shade = new T.MeshBasicMaterial({ color: 0x0b4a5c, transparent: true, opacity: 0.6, depthWrite: false });
    const fishBody = (mat, eye) => {
      const f = new T.Group();
      add(f, new T.SphereGeometry(1, 14, 10), mat, 0, 0, 0, m => m.scale.set(1, 0.42, 0.24));
      add(f, new T.ConeGeometry(0.45, 0.6, 4), mat, -1.2, 0, 0, m => { m.rotation.z = -Math.PI / 2; m.scale.z = 0.25; });
      if (eye) { add(f, new T.SphereGeometry(0.11, 8, 6), eye, 0.66, 0.1, 0.2); add(f, new T.SphereGeometry(0.11, 8, 6), eye, 0.66, 0.1, -0.2); add(f, new T.ConeGeometry(0.25, 0.4, 4), mat, 0, 0.48, 0, m => { m.scale.z = 0.2; }); }
      return f;
    };
    const shadows = [0, 1, 2].map(() => { const f = fishBody(shade); g.add(f); return f; });
    let prize = null, prizeName = null;
    const makePrize = name => {
      if (prize) { prize.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); g.remove(prize); }
      prizeName = name; prize = new T.Group(); g.add(prize);
      if (name === '낡은 장화') { const m = lambert(0x55463a); add(prize, new T.CylinderGeometry(0.34, 0.4, 1.3, 10), m, 0, 0.2, 0); add(prize, new T.BoxGeometry(1, 0.5, 0.7), m, 0.3, -0.55, 0); }
      else {
        const [color, shape] = Fishing.LOOK[name] || ['#6f9fc4', 'n'], c = new T.Color(color), m = lambert(c, { emissive: c, emissiveIntensity: 0.25 }), eye = lambert(0x222222);
        const ball = (x, y, z, sx, sy, sz) => add(prize, new T.SphereGeometry(1, 12, 9), m, x, y, z, o => o.scale.set(sx, sy, sz));
        const stick = (x, y, turn, len) => add(prize, new T.CylinderGeometry(0.07, 0.04, len, 6), m, x, y, 0, o => { o.rotation.z = turn; });
        const eyes = (y, z) => { for (const k of [-0.22, 0.22]) add(prize, new T.SphereGeometry(0.09, 8, 6), eye, k, y, z); };
        if (shape === 'octo' || shape === 'jelly') { ball(0, 0.35, 0, 0.6, shape === 'jelly' ? 0.4 : 0.65, 0.55); for (let i = 0; i < 5; i++) stick((i - 2) * 0.24, -0.45, (i - 2) * 0.22, 0.9); eyes(0.35, 0.52); }
        else if (shape === 'crab') { ball(0, 0, 0, 0.7, 0.45, 0.4); for (const k of [-1, 1]) { ball(k * 0.85, 0.45, 0, 0.24, 0.28, 0.16); for (let i = 0; i < 3; i++) stick(k * 0.85, -0.05 - i * 0.22, k * (1.2 + i * 0.25), 0.6); } eyes(0.3, 0.36); }
        else {
          const f = fishBody(m, eye); f.rotation.z = Math.PI / 2; prize.add(f);
          const k = { long: [1.15, 0.65], ribbon: [1.4, 0.4], flat: [0.9, 1.7], ray: [0.85, 2.1], round: [0.75, 1.7], sun: [0.8, 1.9], shark: [1.25, 1.1], horse: [0.8, 0.9] }[shape];
          if (k) f.scale.set(k[0], k[1], 1);
        }
      }
    };
    const up = new T.Vector3(), tip = new T.Vector3(), end = new T.Vector3();
    return {
      hide() { g.visible = false; },
      // hand: 손, bobber: 찌, fish: 잡았을 때 {name, size}
      update(t, hand, bobber, fish) {
        g.visible = true;
        up.set(bobber.x - hand.x, 0, bobber.z - hand.z).normalize().multiplyScalar(fish ? 1.3 : 2.6); up.y = fish ? 2.9 : 2.1;
        rod.userData.set(hand, up); tip.copy(hand).add(up);
        if (fish) {
          if (prizeName !== fish.name || !prize) makePrize(fish.name);
          const k = 0.55 + Math.min(fish.size, 100) / 140;
          end.set(tip.x, tip.y - 0.7, tip.z); prize.visible = true; prize.scale.setScalar(k); prize.position.set(end.x, end.y - 1.2 * k, end.z); prize.rotation.y = Math.sin(t * 3) * 0.5;
        } else { end.copy(bobber); end.y += 0.4; if (prize) prize.visible = false; }
        const pos = line.geometry.attributes.position; pos.setXYZ(0, tip.x, tip.y, tip.z); pos.setXYZ(1, end.x, end.y, end.z); pos.needsUpdate = true;
        shadows.forEach((f, i) => {
          const a = t * (0.5 + i * 0.17) * (i % 2 ? -1 : 1) + i * 2.1, r = 1.6 + i * 0.8;
          f.visible = !fish; f.position.set(bobber.x + Math.cos(a) * r, bobber.y + 0.5, bobber.z + Math.sin(a) * r);
          f.rotation.set(-Math.PI / 2, 0, -a - (i % 2 ? -1 : 1) * Math.PI / 2); f.scale.set(0.75 - i * 0.1, 0.75 - i * 0.1, 0.2);
        });
      },
    };
  };
  return { create, beach, walk, apart, tackle };
})();
if (typeof module !== 'undefined') module.exports = Rest;
