// 섬에 내려 쉬기: 걷기, 앉기, 눕기, 기타, 모닥불, 낚싯대
const Rest = (() => {
  // 섬의 (px, pz) 쪽 물가에서 내릴 자리를 찾는다. out은 바다 쪽 방향.
  const beach = (s, px, pz) => {
    const a = Math.atan2(pz - s.z, px - s.x), ox = Math.cos(a), oz = Math.sin(a);
    let r = s.r * 1.45;
    while (r > 0 && World.ground(s, s.x + ox * r, s.z + oz * r) < 1.1) r -= 0.5;
    return { x: s.x + ox * r, z: s.z + oz * r, ox, oz };
  };

  // 목표 쪽으로 한 걸음. 막히면 한 축으로 미끄러지고, 그것도 안 되면 멈춘다.
  const walk = (p, to, dt, canStand, speed = 5) => {
    const dx = to.x - p.x, dz = to.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.15) return { x: p.x, z: p.z, moving: false };
    const k = Math.min(d, speed * dt) / d, nx = p.x + dx * k, nz = p.z + dz * k;
    // 막히면 한 축으로 같은 속도로 미끄러진다. 거의 못 움직이면 멈춘다.
    const step = speed * dt, slide = v => Math.sign(v) * Math.min(Math.abs(v), step);
    for (const [x, z] of [[nx, nz], [p.x + slide(dx), p.z], [p.x, p.z + slide(dz)]]) if (Math.hypot(x - p.x, z - p.z) > Math.min(step, d) * 0.2 && canStand(x, z)) return { x, z, moving: true };
    return { x: p.x, z: p.z, moving: false };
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
    camp.visible = false;

    // 몸통
    const upright = group(man), lie = group(man);
    const torso = group(upright);
    add(torso, new T.CylinderGeometry(0.33, 0.46, 1.05, 12), cream, 0, 0.8, 0); add(torso, new T.CylinderGeometry(0.4, 0.41, 0.14, 12), blue, 0, 0.72, 0);
    add(torso, new T.SphereGeometry(0.3, 14, 12), skin, 0, 1.6, 0); add(torso, new T.ConeGeometry(0.68, 0.4, 16), straw, 0, 1.93, 0);
    const sitLegs = group(upright), legs = [-1, 1].map(k => { const g = group(upright, k * 0.18, 0.85, 0); bar(g, [0, 0, 0], [0, -0.82, 0], 0.15, blue); return g; });
    for (const k of [-1, 1]) bar(sitLegs, [k * 0.22, 0.34, 0], [k * 0.26, 0.2, 0.95], 0.15, blue);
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

    let island = null, target = null, pose = 'sit', lit = false, fishing = false, next = 0, strum = 0, phase = 0, solids = [];
    const ground = (x, z) => World.ground(island, x, z);
    const canStand = (x, z) => ground(x, z) >= 0.5 && !solids.some(o => Math.hypot(x - o.x, z - o.z) < o.r);
    const stand = () => { man.position.y = ground(man.position.x, man.position.z); };
    const show = moving => {
      const p = moving ? 'walk' : fishing ? 'fish' : pose, up = p === 'walk' || p === 'stand';
      lie.visible = p === 'lie'; upright.visible = p !== 'lie';
      torso.position.y = up ? 0.75 : 0; legs.forEach(l => { l.visible = up; }); sitLegs.visible = !up;
      armsIdle.visible = p !== 'guitar' && p !== 'fish'; armsFish.visible = p === 'fish'; armsGuitar.visible = guitar.visible = p === 'guitar';
      notes.forEach(n => { n.visible = p === 'guitar'; }); fire.visible = lit;
    };

    // 사람(낚시할 때는 찌도)과 카메라 사이를 가리는 나무와 바위는 잠시 치운다
    const hidden = [], M = new T.Matrix4(), P = new T.Vector3(), none = new T.Matrix4().makeScale(0, 0, 0), seen = new T.Vector4(1e9);
    let wide = false;
    const restore = () => { for (const [mesh, i, m] of hidden.splice(0)) { mesh.setMatrixAt(i, m); mesh.instanceMatrix.needsUpdate = true; } };
    const near = (a, cam) => {
      const dx = cam.x - a.x, dz = cam.z - a.z, k = Math.min(1, Math.max(0, ((P.x - a.x) * dx + (P.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      return Math.hypot(P.x - a.x - dx * k, P.z - a.z - dz * k) < 4;
    };
    const clearView = (cam, bobber) => {
      const a = man.position, b = bobber || a;
      if (Math.hypot(a.x - seen.x, a.z - seen.y) < 0.5 && Math.hypot(cam.x - seen.z, cam.z - seen.w) < 1 && !!bobber === wide) return;
      seen.set(a.x, a.z, cam.x, cam.z); wide = !!bobber; restore();
      for (const mesh of islands.children) {
        if (!mesh.isInstancedMesh) continue;
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, M); P.setFromMatrixPosition(M);
          if (near(a, cam) || (bobber && near(b, cam))) { hidden.push([mesh, i, M.clone()]); mesh.setMatrixAt(i, none); mesh.instanceMatrix.needsUpdate = true; }
        }
      }
    };

    return {
      beach,
      get pose() { return pose; }, get fire() { return lit; }, get island() { return island; }, position: man.position,
      get heading() { return man.rotation.y; }, clearOf: (x, z, pad) => !solids.some(o => Math.hypot(x - o.x, z - o.z) < o.r + pad), get moving() { return !!target; }, canStand: (x, z) => canStand(x, z),
      land(s, px, pz) {
        let spot = beach(s, px, pz);
        island = s; target = null; pose = 'sit'; lit = false; fishing = false; next = 0; seen.x = 1e9;
        // 집, 등대, 야자수는 지나갈 수 없다
        solids = islands.children.filter(o => o.isGroup && Math.hypot(o.position.x - s.x, o.position.z - s.z) < s.r * 1.6)
          .map(o => ({ x: o.position.x, z: o.position.z, r: o.userData.r || (s.kind === 'light' && Math.hypot(o.position.x - s.x, o.position.z - s.z) < 1 ? 7 : 3.6) }));
        // 큰 바위와 문바위도 막는다
        const Q = new T.Vector3(), S = new T.Vector3(), q = new T.Quaternion(), m = new T.Matrix4();
        for (const o of islands.children) {
          if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.decompose(Q, q, S); const r = Math.max(S.x, S.z); if (o.geometry.type === 'DodecahedronGeometry' && r > 1.5 && Math.hypot(Q.x - s.x, Q.z - s.z) < s.r * 1.6) solids.push({ x: Q.x, z: Q.z, r: r * (o.geometry.parameters.radius || 1) }); }
          else if (o.isMesh && o.geometry.type === 'DodecahedronGeometry' && Math.hypot(o.position.x - s.x, o.position.z - s.z) < s.r && o.position.y - o.scale.y < ground(o.position.x, o.position.z) + 2) solids.push({ x: o.position.x, z: o.position.z, r: Math.max(o.scale.x, o.scale.z) * (o.geometry.parameters.radius || 1) });
        }
        // 내릴 자리에 물건이 있으면 물가를 따라 옆으로 비켜 내린다
        const inside = p => solids.some(o => Math.hypot(o.x - p.x, o.z - p.z) <= o.r), a = Math.atan2(spot.oz, spot.ox);
        for (let k = 1; k <= 24 && inside(spot); k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.12; spot = beach(s, s.x + Math.cos(b) * s.r, s.z + Math.sin(b) * s.r); }
        solids = solids.filter(o => Math.hypot(o.x - spot.x, o.z - spot.z) > o.r);
        man.position.set(spot.x, 0, spot.z); stand(); man.rotation.y = Math.atan2(spot.ox, spot.oz) + 0.6;
        mark.visible = false; camp.visible = true; show(false);
        return spot;
      },
      leave() { restore(); camp.visible = false; light.intensity = 0; lit = false; fishing = false; target = null; },
      goTo(x, z, marked) {
        if (fishing) return;
        if (pose !== 'stand') pose = 'stand';
        target = { x, z }; mark.visible = !!marked; mark.position.set(x, Math.max(ground(x, z), 0) + 0.15, z);
      },
      stop() { target = null; mark.visible = false; },
      set(p) { this.stop(); pose = p; next = 0; man.rotation.y = Math.atan2(man.position.x - island.x, man.position.z - island.z) + 0.6; show(false); },
      toggleFire() {
        lit = !lit;
        if (lit) {
          const at = a => ({ x: man.position.x + Math.sin(man.rotation.y + a) * 2.2, z: man.position.z + Math.cos(man.rotation.y + a) * 2.2 });
          const p = [0.3, 1.6, -1.6, 3.14].map(at).find(q => canStand(q.x, q.z)) || at(0.3);
          fire.position.set(p.x, ground(p.x, p.z), p.z); light.position.set(p.x, fire.position.y + 1.4, p.z);
        }
        show(!!target);
      },
      // 낚시를 시작하면 to 쪽을 보고 낚싯대를 쥔다. 손의 위치를 돌려준다.
      fishAt(to) {
        this.stop(); fishing = true; pose = 'sit'; man.rotation.y = Math.atan2(to.x - man.position.x, to.z - man.position.z); show(false);
        man.updateMatrixWorld(true); return man.localToWorld(new T.Vector3(0, 1.15, 0.7));
      },
      endFishing() { fishing = false; if (camp.visible) show(false); },
      update(t, dt, cam, bobber) {
        if (!camp.visible) return;
        let moving = false;
        if (target) {
          const p = walk(man.position, target, dt, canStand);
          moving = p.moving;
          if (moving) { man.rotation.y = Math.atan2(p.x - man.position.x, p.z - man.position.z); man.position.x = p.x; man.position.z = p.z; stand(); phase += dt * 9; }
          else { target = null; mark.visible = false; }
        }
        show(moving);
        const s = moving ? Math.sin(phase) * 0.6 : 0;
        legs.forEach((l, i) => { l.rotation.x = i ? -s : s; }); swing.forEach((a, i) => { a.rotation.x = i ? s : -s; });
        if (cam) clearView(cam, bobber);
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
    const COLOR = { 고등어: 0x6f9fc4, 전갱이: 0x9fb8b0, 우럭: 0x6d5a4a, 광어: 0xa08a62, 오징어: 0xe8b4a8, 삼치: 0x7f93a8, 참돔: 0xe0736a, 복어: 0xc9b45a, '황금 잉어': 0xf2b632 };
    let prize = null, prizeName = null;
    const makePrize = name => {
      if (prize) { prize.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); g.remove(prize); }
      prizeName = name; prize = new T.Group(); g.add(prize);
      if (name === '낡은 장화') { const m = lambert(0x55463a); add(prize, new T.CylinderGeometry(0.34, 0.4, 1.3, 10), m, 0, 0.2, 0); add(prize, new T.BoxGeometry(1, 0.5, 0.7), m, 0.3, -0.55, 0); }
      else { const c = COLOR[name] || 0x6f9fc4, m = lambert(c, { emissive: c, emissiveIntensity: 0.25 }), f = fishBody(m, lambert(0x222222)); f.rotation.z = Math.PI / 2; prize.add(f); }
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
  return { create, beach, walk, tackle };
})();
if (typeof module !== 'undefined') module.exports = Rest;
