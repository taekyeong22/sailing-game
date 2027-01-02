// 곳마다 덧붙이는 연출: 손에 드는 것, 지형과 물건의 움직임, 효과. 동작(gestures.js) 위에 덮어 그린다.
const Acts = (() => {
  const PI = Math.PI;
  // 동작이 만드는 손 소품을 그대로 쓰는 지형지물
  const OWN = [15, 17, 22, 23, 27];
  // man: 뱃사공. 반환값의 도구로 만든 것은 stop()에서 모두 치우고, 옮긴 것은 되돌린다.
  const kit = (man, world) => {
    const T = THREE, [upright] = man.children, torso = upright.children[0];
    const [L, R] = torso.children.find(c => c.isGroup && c.children.length === 2 && c.children.every(g => g.isGroup)).children;
    const made = [], saved = new Map(), held = [], mats = new Map();
    const M = (c, o) => { const k = c + JSON.stringify(o || ''); if (!mats.has(k)) mats.set(k, new T.MeshLambertMaterial({ color: c, ...o })); return mats.get(k); };
    const group = (parent = world, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); made.push(g); return g; };
    const put = (p, geo, c, x = 0, y = 0, z = 0, o) => { const m = new T.Mesh(geo, M(c, o)); m.position.set(x, y, z); p.add(m); return m; };
    const S = (r, a = 10, b = 8) => new T.SphereGeometry(r, a, b), C = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n), B = (a, b, c) => new T.BoxGeometry(a, b, c), K = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
    // 손에 든 것은 팔이 돌아도 바로 서 있다
    const hand = (arm = R) => { const g = group(arm, (arm === R ? 1 : -1) * 0.16, -0.7, 0.14); held.push([g, arm]); return g; };
    const arm = (a, x, z = 0) => a.rotation.set(x, 0, z);
    // 옮기기 전 자리를 기억해 둔다
    const keep = o => { if (o && !saved.has(o)) saved.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]); return o; };
    const find = (key, val) => { const out = []; world.traverse(o => { if (o.userData[key] !== undefined && (val === undefined || o.userData[key] === val)) out.push(o); }); return out; };
    // 캐릭터의 그림만 세상의 한 점으로 옮긴다 (실제 위치와 화면은 그대로)
    const body = p => { keep(upright); man.updateMatrixWorld(true); upright.position.copy(man.worldToLocal(p.clone())); };
    const puffs = (n, c, r, o) => [...Array(n)].map(() => put(group(), S(r, 8, 6), c, 0, 0, 0, { transparent: true, opacity: 0.7, depthWrite: false, ...o }));
    const stop = () => {
      for (const [o, [p, q, s, v]] of saved) { if (o === man) continue; o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); o.visible = v; }
      for (const g of made) { g.removeFromParent(); g.traverse(m => { if (!m.isMesh) return; if (m.userData.shared) m.material.dispose(); else m.geometry.dispose(); }); }
      mats.forEach(m => m.dispose());
    };
    const upkeep = () => { const q = new T.Quaternion(); for (const [g, a] of held) g.quaternion.copy(q.copy(a.quaternion).invert()); };
    return { T, L, R, upright, torso, group, put, S, C, B, K, M, hand, arm, keep, find, body, puffs, stop, upkeep };
  };

  // ---------- 지형지물 ----------  c: {at, man, world, at3(dx, y, dz): 지형지물 앞 기준 자리}
  const SCENERY = {
    // 장독대: 뚜껑이 열리고 된장 냄새가 피어오른다
    2: (k, c) => {
      const here = c.man.position, far = o => o.getWorldPosition(new k.T.Vector3()).distanceTo(here);
      const lid = k.keep(k.find('tag', 'jarLid').sort((a, b) => far(a) - far(b))[0]); if (!lid) return null; // 가장 가까운 장독
      const at = lid.getWorldPosition(new k.T.Vector3()), up = lid.position.clone(), smell = k.puffs(16, 0xb8a54a, 0.24);
      return t => {
        const o = Math.min(1, t / 0.7); lid.position.set(up.x + o * 0.55, up.y + o * 0.5, up.z); lid.rotation.z = -o * 0.7;
        smell.forEach((m, i) => { const u = (t * 0.45 + i / 12) % 1; m.parent.position.set(at.x + Math.sin(u * 9 + i) * 0.25 * u, at.y + u * 1.8, at.z + Math.cos(u * 7 + i) * 0.25 * u); m.scale.setScalar(o * (0.5 + u * 1.3) * (1 - u)); });
      };
    },
    // 꽃밭: 향기를 맡으면 꽃이 살랑인다
    4: (k, c) => {
      const flowers = k.find('tag', 'sway').map(k.keep), petals = k.puffs(10, 0xf7a8bc, 0.07, { opacity: 0.9 }), at = c.at3(3.4, 1, 1.4);
      return t => {
        flowers.forEach((f, i) => { f.rotation.z = Math.sin(t * 3 + i) * 0.28; f.rotation.x = Math.cos(t * 2.3 + i * 1.7) * 0.16; });
        petals.forEach((m, i) => { const u = (t * 0.35 + i / 10) % 1; m.parent.position.set(at.x + Math.sin(i * 2.4 + u * 4) * (0.4 + u), at.y + u * 1.6, at.z + Math.cos(i * 2.4 + u * 3) * (0.4 + u)); m.scale.setScalar(1 - u * 0.6); });
      };
    },
    // 용암 바위: 연기와 불티
    5: (k, c) => {
      const smoke = k.puffs(34, 0xc9c4c0, 0.22, { opacity: 0.4 }), sparks = k.puffs(12, 0xffb030, 0.07, { emissive: 0xff6a00, opacity: 1 }), a = c.at3(0.2, 0.3, 0.3), b = c.at3(-1.2, 0.3, -0.4);
      return t => {
        smoke.forEach((m, i) => { const u = (t * 0.3 + i / 34) % 1, p = i % 2 ? a : b; m.parent.position.set(p.x + Math.sin(i * 2.4) * 0.5 + u * 0.8, p.y + u * 4, p.z + Math.cos(i * 2.4) * 0.5); m.scale.setScalar((0.4 + u * 1.8) * (1 - u * u)); });
        sparks.forEach((m, i) => { const u = (t * 0.8 + i / 12) % 1, p = i % 2 ? a : b; m.parent.position.set(p.x + Math.sin(i * 5 + u * 6) * 0.6, p.y + u * 2.2, p.z + Math.cos(i * 3) * 0.6); m.scale.setScalar(1 - u); });
      };
    },
    // 조개 언덕: 소라를 들어 귀에 댄다
    6: k => {
      const shell = k.group(k.torso, 0.34, 1.62, 0.12);
      for (let i = 0; i < 5; i++) { const m = k.put(shell, k.K(0.2 - i * 0.032, 0.14, 9), i % 2 ? 0xf2a98a : 0xfff0e0, 0, i * 0.1, 0); m.rotation.y = i; }
      k.put(shell, k.S(0.16, 9, 7), 0xf2c8b0, 0, -0.08, 0); shell.rotation.z = -1.35; shell.scale.setScalar(1.8); shell.position.set(0.46, 1.52, 0.2);
      return t => { k.arm(k.R, -0.6, 2.45); k.torso.rotation.z = -0.14 + Math.sin(t * 2) * 0.04; };
    },
    8: (k, c) => {
      const pillar = k.find('ice')[0]; if (!pillar) return null;
      const mid = pillar.getWorldPosition(new k.T.Vector3()), toCam = new k.T.Vector3(c.cam.position.x - mid.x, 0, c.cam.position.z - mid.z).normalize();
      const stand = mid.clone().addScaledVector(toCam, 4.9); stand.y = c.ground(stand.x, stand.z);
      const face = Math.atan2(-toCam.x, -toCam.z) + 0.9;
      k.keep(c.man); c.man.rotation.y = face; k.body(stand);
      const twin = k.upright.clone(true), ghost = k.group();
      twin.traverse(m => { if (m.isMesh) { m.userData = { shared: true }; m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.5; m.material.depthWrite = false; m.material.depthTest = false; m.renderOrder = 6; } });
      ghost.add(twin); twin.position.set(0, 0, 0); ghost.position.copy(mid).addScaledVector(toCam, 1.25); ghost.position.y = stand.y; ghost.rotation.y = Math.atan2(toCam.x, toCam.z) - 0.9; ghost.scale.x = -1;
      const glint = k.puffs(6, 0xffffff, 0.09, { emissive: 0x9fdcff, opacity: 1 });
      return t => {
        k.body(stand); k.arm(k.R, -1.3 + Math.sin(t * 2) * 0.12, -0.2); k.arm(k.L, -0.2); k.torso.rotation.x = 0.08;
        const src = k.upright.children[0], dst = twin.children[0]; dst.quaternion.copy(src.quaternion); const from = src.getObjectsByProperty('isGroup', true), to = dst.getObjectsByProperty('isGroup', true); from.forEach((g, i) => { if (to[i]) to[i].quaternion.copy(g.quaternion); });
        glint.forEach((m, i) => { const u = (t * 0.6 + i / 6) % 1; m.parent.position.set(ghost.position.x + Math.sin(i * 2.4) * 0.6, stand.y + 0.5 + i * 0.3, ghost.position.z + Math.cos(i * 2.4) * 0.3); m.scale.setScalar(Math.sin(u * PI)); });
      };
    },
    // 대나무 타고 오르기
    9: (k, c) => {
      const pole = k.find('climb')[0]; if (!pole) return null;
      const base = pole.getWorldPosition(new k.T.Vector3()), top = pole.userData.climb * 0.7;
      const out = new k.T.Vector3(c.man.position.x - base.x, 0, c.man.position.z - base.z).normalize().multiplyScalar(0.42), p = new k.T.Vector3();
      k.keep(c.man); c.man.rotation.y = Math.atan2(-out.x, -out.z);
      return t => {
        const u = (t % 9) / 9, h = u < 0.55 ? u / 0.55 : u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25, climb = u < 0.55 || u > 0.75, w = climb ? Math.sin(t * 7) * 0.4 : 0;
        k.body(p.set(base.x + out.x, base.y + h * top + Math.abs(w) * 0.2, base.z + out.z));
        k.arm(k.L, -2.4 + w, 0.45); k.arm(k.R, u >= 0.55 && u <= 0.75 ? -2.9 : -2.4 - w, u >= 0.55 && u <= 0.75 ? 0.8 + Math.sin(t * 8) * 0.4 : -0.45); k.torso.rotation.set(0.12, 0, 0);
      };
    },
    // 단풍잎을 손에 쥔다
    10: k => {
      const h = k.hand(k.R), leaf = k.group(h, 0, 0.24, 0.02); leaf.scale.setScalar(1.8);
      for (const [a, len] of [[0, 0.34], [0.95, 0.28], [-0.95, 0.28], [1.9, 0.19], [-1.9, 0.19]]) { const g = k.group(leaf); g.rotation.z = a; const m = k.put(g, k.K(0.085, len, 4), 0xd8341f, 0, len / 2, 0); m.scale.z = 0.25; }
      k.put(leaf, k.C(0.018, 0.018, 0.3, 5), 0x8a4a22, 0, -0.14, 0);
      return t => { k.arm(k.R, -1.75 + Math.sin(t * 2) * 0.12, -0.25); k.arm(k.L, -0.25); leaf.rotation.y = t * 1.6; k.torso.rotation.x = 0.06; };
    },
    // 해골 바위: 무서워서 덜덜 떤다
    11: (k, c) => {
      const chill = k.puffs(6, 0x9fdcff, 0.07, { opacity: 0.9 }), p = new k.T.Vector3();
      return t => {
        const s = Math.sin(t * 45) * 0.045, m = c.man.position;
        k.body(p.set(m.x + s, m.y - 0.04, m.z + Math.cos(t * 39) * 0.02));
        k.arm(k.L, -1.35 + s * 3, 0.8); k.arm(k.R, -1.35 - s * 3, -0.8); k.torso.rotation.set(0.24, s * 2, s * 1.4);
        chill.forEach((d, i) => { const u = (t * 1.1 + i / 6) % 1; d.parent.position.set(m.x + (i % 2 ? 0.45 : -0.45) + s, m.y + 2.2 - u * 0.9, m.z + Math.sin(i) * 0.3); d.scale.set(1 - u, (1 - u) * 1.7, 1 - u); });
      };
    },
    // 버섯 고리: 버섯 위를 폴짝폴짝 돌아다닌다
    13: (k, c) => {
      const caps = k.find('hop').map(o => { const p = o.getWorldPosition(new k.T.Vector3()); p.y += o.userData.hop; return p; }); if (caps.length < 3) return null;
      const m = c.man.position, mid = caps.reduce((a, p) => a.add(p), new k.T.Vector3()).divideScalar(caps.length);
      caps.sort((a, b) => Math.atan2(a.x - mid.x, a.z - mid.z) - Math.atan2(b.x - mid.x, b.z - mid.z));
      let first = 0; caps.forEach((p, i) => { if (p.distanceTo(m) < caps[first].distanceTo(m)) first = i; });
      const p = new k.T.Vector3(), start = m.clone(); k.keep(c.man);
      return t => {
        const n = Math.floor(t / 0.7), u = Math.min(1, (t / 0.7 - n) / 0.75), a = n ? caps[(first + n - 1) % caps.length] : start, b = caps[(first + n) % caps.length];
        c.man.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
        p.lerpVectors(a, b, u); p.y += Math.sin(u * PI) * 1.2; k.body(p);
        const up = Math.sin(u * PI); k.arm(k.L, -0.3, -0.4 - up * 1.4); k.arm(k.R, -0.3, 0.4 + up * 1.4); k.torso.rotation.set(0.1, 0, 0);
      };
    },
    // 손에 막대사탕
    16: k => {
      const h = k.hand(k.R), pop = k.group(h, 0, 0.2, 0.02); pop.scale.setScalar(1.6);
      k.put(pop, k.C(0.025, 0.025, 0.6, 6), 0xfaf6ee);
      const face = k.group(pop, 0, 0.45, 0); k.put(face, k.C(0.24, 0.24, 0.07, 20), 0xf28cab).rotation.x = PI / 2;
      for (const r of [0.07, 0.15]) k.put(face, new k.T.TorusGeometry(r, 0.022, 5, 18), 0xfff4f8, 0, 0, 0.04);
      return t => { const lick = (1 - Math.cos(t * 3)) / 2; k.arm(k.R, -1.3 - lick * 0.6, -0.5); k.arm(k.L, -0.3); k.torso.rotation.x = 0.04 + lick * 0.08; };
    },
    // 손에 든 종을 흔든다
    18: k => {
      const h = k.hand(k.R), bell = k.group(h, 0, 0.02, 0.05); bell.scale.setScalar(1.3);
      k.put(bell, k.C(0.035, 0.035, 0.24, 6), 0x8a5a34, 0, 0.14, 0);
      k.put(bell, k.C(0.09, 0.24, 0.3, 12), 0xf0c040, 0, -0.12, 0, { emissive: 0x3a2a00 }); k.put(bell, k.S(0.055), 0x8a6a20, 0, -0.31, 0);
      const notes = k.puffs(5, 0xffe27a, 0.075, { opacity: 1 }), at = new k.T.Vector3();
      return t => {
        k.arm(k.R, -1.9, -0.3 + Math.sin(t * 9) * 0.25); k.arm(k.L, -0.3); bell.rotation.z = Math.sin(t * 9) * 0.7; bell.getWorldPosition(at);
        notes.forEach((n, i) => { const u = (t * 0.8 + i / 5) % 1; n.parent.position.set(at.x + Math.sin(i * 2.4) * u * 1.2, at.y + u, at.z + Math.cos(i * 2.4) * u * 1.2); n.scale.setScalar(1 - u); });
      };
    },
    // 연날리기: 하늘 높이 큰 연
    20: (k, c) => {
      const kite = k.group(), h = k.hand(k.R);
      const sail = new k.T.BufferGeometry(); sail.setAttribute('position', new k.T.Float32BufferAttribute([0, 0.9, 0, -0.65, 0.15, 0, 0.65, 0.15, 0, -0.65, 0.15, 0, 0, -0.9, 0, 0.65, 0.15, 0], 3)); sail.computeVertexNormals();
      k.put(kite, sail, 0xe8334a, 0, 0, 0, { side: k.T.DoubleSide, emissive: 0x330008 });
      k.put(kite, k.B(1.32, 0.07, 0.05), 0xfff2a8, 0, 0.15, 0); k.put(kite, k.B(0.07, 1.8, 0.05), 0xfff2a8);
      const tail = [...Array(7)].map((_, i) => k.put(k.group(), k.B(0.26, 0.13, 0.04), i % 2 ? 0x2f7fd0 : 0xf2c14e));
      const line = k.put(k.group(), k.C(0.012, 0.012, 1, 4), 0xffffff), from = new k.T.Vector3(), d = new k.T.Vector3();
      const out = new k.T.Vector3(c.man.position.x - c.cam.position.x, 0, c.man.position.z - c.cam.position.z).normalize();
      return t => {
        k.arm(k.R, -2.35 + Math.sin(t * 2) * 0.12, -0.15); k.arm(k.L, -1.5, 0.45); k.torso.rotation.x = -0.14;
        kite.position.set(c.man.position.x + out.x * 2.2 - out.z * (1.8 + Math.sin(t) * 0.8), c.man.position.y + 5.2 + Math.sin(t * 1.7) * 0.35, c.man.position.z + out.z * 2.2 + out.x * (1.8 + Math.sin(t) * 0.8));
        kite.rotation.set(0, Math.atan2(out.x, out.z), Math.sin(t * 2.3) * 0.22);
        tail.forEach((m, i) => { m.parent.position.set(kite.position.x + Math.sin(t * 4 - i) * 0.18 * (1 + i * 0.3), kite.position.y - 1.1 - i * 0.3, kite.position.z); m.rotation.z = Math.sin(t * 4 - i) * 0.5; });
        h.getWorldPosition(from); d.copy(kite.position).sub(from);
        line.scale.y = d.length(); line.parent.position.copy(from).addScaledVector(d, 0.5); line.parent.quaternion.setFromUnitVectors(new k.T.Vector3(0, 1, 0), d.normalize());
      };
    },
    // 큰 조개가 내 쪽으로 열린다
    21: (k, c) => {
      const lid = k.keep(k.find('tag', 'clamLid')[0]); if (!lid) return null;
      const glow = k.puffs(8, 0xfff6c8, 0.11, { emissive: 0xffe080, opacity: 1 }), at = lid.parent.getWorldPosition(new k.T.Vector3()), rest = lid.rotation.x;
      k.keep(c.man); c.man.rotation.y = Math.atan2(at.x - c.man.position.x, at.z - c.man.position.z); // 조개를 본다
      return t => {
        const o = Math.max(0, Math.min(1, (t - 0.9) / 1.6)); lid.rotation.x = rest + o * 0.65;
        glow.forEach((m, i) => { const u = (t * 0.5 + i / 8) % 1; m.parent.position.set(at.x + Math.sin(i * 2.4) * 1.6, at.y + 2.2 + u * 2, at.z - 0.3 + Math.cos(i * 2.4) * 1.2); m.scale.setScalar(o * Math.sin(u * PI)); });
      };
    },
    // 연못 정자: 다리 위에 올라서서 부채질
    23: (k, c) => {
      const deck = k.find('pavilion')[0]; if (!deck) return null;
      deck.updateMatrixWorld(true);
      const stand = deck.localToWorld(new k.T.Vector3(0, deck.userData.pavilion, -11.5));
      return () => k.body(stand);
    },
  };

  // ---------- 먼바다 섬의 지형지물 ----------
  // 가장 가까운 물건
  const near = (k, c, tag) => k.find('tag', tag).sort((a, b) => a.getWorldPosition(new k.T.Vector3()).distanceTo(c.man.position) - b.getWorldPosition(new k.T.Vector3()).distanceTo(c.man.position))[0];
  // at 둘레에서 떠다니는 점들. rise 는 올라가는 높이
  const motes = (k, at, n, color, r, spread, rise, speed = 0.35) => {
    const list = k.puffs(n, color, r, { emissive: color, opacity: 0.95 });
    return t => list.forEach((m, i) => { const u = (t * speed + i / n) % 1, a = i * 2.4 + t * 0.7; m.parent.position.set(at.x + Math.sin(a) * spread * (0.4 + u), at.y + u * rise, at.z + Math.cos(a) * spread * (0.4 + u)); m.scale.setScalar(0.4 + Math.sin(u * PI)); });
  };
  Object.assign(SCENERY, {
    // 오로라 빛이 내려와 둘레를 맴돈다
    24: (k, c) => { const a = motes(k, c.at3(0, 0.6, 0), 14, 0x50ffb0, 0.09, 1.4, 3), b = motes(k, c.at3(0, 1.2, 0), 10, 0x8a80ff, 0.08, 1.8, 2.6, 0.28); return t => { a(t); b(t); }; },
    // 병에 반딧불이 모여든다
    25: (k, c) => { const at = c.at3(0, 0.75, 0), fly = motes(k, at, 22, 0xe8ff70, 0.06, 1.1, 1.8); return fly; },
    // 석등에 불이 켜진다
    26: (k, c) => {
      const lamp = near(k, c, 'farLamp'); if (!lamp) return null;
      const at = lamp.getWorldPosition(new k.T.Vector3()), flame = k.put(k.group(), k.B(0.52, 0.52, 0.52), 0xffc860, 0, 0, 0, { emissive: 0xff9030 }), glow = motes(k, at, 8, 0xffd890, 0.05, 0.5, 1);
      flame.parent.position.copy(at);
      return t => { flame.scale.setScalar(Math.min(1, t * 1.5)); glow(t); };
    },
    // 긁을수록 소금 더미가 커진다
    27: (k, c) => {
      const pile = k.put(k.group(), k.K(0.55, 0.8, 11), 0xffffff, 0, 0, 0); pile.parent.position.copy(c.at3(-0.8, 0.4, 0.3));
      const dust = motes(k, c.at3(0, 0.15, 0), 10, 0xffffff, 0.04, 1, 0.5, 0.9);
      return t => { pile.scale.setScalar(Math.min(1, 0.2 + t * 0.25)); dust(t); };
    },
    // 맑은 소리가 둥글게 퍼진다
    28: (k, c) => {
      const at = c.at3(0, 1.1, 0), rings = [0xffffff, 0x9affe0, 0xb98cff].map(color => { const m = k.put(k.group(), new k.T.TorusGeometry(0.6, 0.03, 6, 28), color, 0, 0, 0, { emissive: color, transparent: true }); m.rotation.x = PI / 2; m.parent.position.copy(at); return m; });
      return t => rings.forEach((m, i) => { const u = (t * 0.6 + i / 3) % 1; m.scale.setScalar(0.5 + u * 3); m.material.opacity = 1 - u; });
    },
    // 통발이 물에 잠긴다
    29: (k, c) => {
      const trap = k.keep(near(k, c, 'farTrap')); if (!trap) return null;
      const y = trap.position.y, drop = motes(k, c.at3(0, 0.1, 0), 12, 0x9fdcff, 0.05, 0.8, 0.7, 0.8);
      return t => { trap.position.y = y - Math.min(0.5, t * 0.35) + Math.sin(t * 3) * 0.04; drop(t); };
    },
    // 풍등이 하늘로 올라간다
    30: (k, c) => {
      const lamp = k.keep(near(k, c, 'farLantern')); if (!lamp) return null;
      const y = lamp.position.y, stars = motes(k, c.at3(0, 1, 0), 10, 0xfff0a0, 0.04, 0.8, 3);
      return t => { lamp.position.y = y + Math.min(9, t * t * 0.5); lamp.rotation.y = t; stars(t); };
    },
    // 거북이 좋아서 작은 빛이 피어오른다
    31: (k, c) => motes(k, c.at3(0, 1.4, 0), 12, 0xff8aa8, 0.12, 1, 2.6),
  });

  // 지형지물 i 곁에서의 연출. 없으면 null
  const scenery = (i, c) => {
    if (!SCENERY[i]) return null;
    const k = kit(c.man, c.world), step = SCENERY[i](k, c);
    if (!step) { k.stop(); return null; }
    let t = 0;
    const update = dt => { t += dt; step(t); k.upkeep(); };
    update(0);
    return { update, stop: k.stop };
  };
  // ---------- 비밀 공간 ----------  c: {man, world, cam}. 좌표는 비밀 공간 그대로
  const V = (k, x, y, z) => new k.T.Vector3(x, y, z);
  const look = (k, c, p) => { k.keep(c.man); c.man.rotation.y = Math.atan2(p.x - c.man.position.x, p.z - c.man.position.z); };
  const PLACE = {
    // 두레박이 오르내린다
    2: (k, c) => { const b = k.keep(k.find('tag', 'bucket')[0]); look(k, c, b.position); const drip = k.puffs(8, 0x9fdcff, 0.07, { opacity: 0.95 });
      return t => { const u = (1 - Math.cos(t * 2)) / 2; b.position.y = -1 + u * 1.5; b.rotation.z = Math.sin(t * 4) * 0.05; drip.forEach((d, i) => { const v = (t * 1.2 + i / 8) % 1; d.parent.position.set(b.position.x + Math.sin(i * 2.4) * 0.35, (b.position.y + 1.4) * (1 - v * v), b.position.z + Math.cos(i * 2.4) * 0.35); d.visible = u > 0.3; }); }; },
    // 상자 뚜껑이 열리고 생쥐가 얼굴만 쏙
    3: (k, c) => { const lid = k.keep(k.find('tag', 'boxLid')[0]), chest = k.find('tag', 'chest')[0]; look(k, c, chest.position);
      const m = k.group(chest, 0, -0.35, 0.05); k.put(m, k.S(0.26), 0xb8b0b4); for (const s of [-1, 1]) { k.put(m, k.S(0.13), 0xb8b0b4, s * 0.22, 0.22, 0); k.put(m, k.S(0.085), 0xf2a8b8, s * 0.22, 0.22, 0.08); k.put(m, k.S(0.045), 0x1c1814, s * 0.11, 0.06, 0.23); for (const q of [-0.04, 0.05]) k.put(m, k.B(0.24, 0.012, 0.012), 0x4a4440, s * 0.24, -0.06 + q, 0.2).rotation.z = s * q * 3; } k.put(m, k.S(0.05), 0xf26a86, 0, -0.04, 0.27);
      return t => { const o = Math.min(1, Math.max(0, t - 0.5) / 0.5), up = Math.min(1, Math.max(0, t - 0.9) / 0.4); lid.rotation.x = -o * 1.5; m.position.y = -0.35 + up * 0.62; m.visible = up > 0; m.rotation.z = Math.sin(t * 5) * 0.12 * up; }; },
    // 용암이 보글보글
    5: (k, c) => { look(k, c, V(k, -3, 0, -1.6)); const pools = [[-3, -1.6, 1.7], [-3.6, 0.6, 1.1], [3.4, -2.6, 1.2]];
      const bub = [...Array(21)].map((_, i) => k.put(k.group(), k.S(1, 10, 6), i % 3 ? 0xff8a2a : 0xffc23a, 0, 0, 0, { emissive: i % 3 ? 0xd84a00 : 0xd89000 }));
      return t => bub.forEach((b, i) => { const [x, z, r] = pools[i % 3], u = (t * (0.7 + (i % 4) * 0.15) + i * 0.37) % 1, a = i * 2.4, d = ((i * 7) % 10) / 10 * r * 0.8; b.parent.position.set(x + Math.cos(a) * d, 0.08 + u * 0.16, z + Math.sin(a) * d); b.scale.setScalar(u < 0.85 ? 0.06 + u * 0.24 : 0.3 * (1 - u) * 3); }); },
    // 알을 향해
    7: (k, c) => { look(k, c, V(k, 0, 0.5, -2.7)); return () => {}; },
    // 얼음 수정이 땡 하고 흔들린다
    8: (k, c) => { const x = k.keep(k.find('tag', 'crystal')[0]); look(k, c, x.position);
      const rings = [0, 1, 2].map(() => k.put(k.group(), new k.T.TorusGeometry(1, 0.025, 5, 28), 0xffffff, 0, 0, 0, { transparent: true, opacity: 0.8, emissive: 0x6ac8ff, depthWrite: false }));
      return t => { const u = t % 2.4, amp = Math.max(0, 1 - u / 1.8); x.rotation.z = Math.sin(u * 22) * 0.14 * amp; rings.forEach((r, i) => { const v = Math.min(1, Math.max(0, u - i * 0.22) / 1.1); r.parent.position.set(x.position.x, 1.6, x.position.z); r.parent.quaternion.copy(c.cam.quaternion); r.scale.setScalar(0.2 + v * 1.4); r.visible = v > 0 && v < 1; }); }; },
    // 석등에서 떨어져 서서 비는 동안 석등이 환해진다
    9: (k, c) => { const lamp = V(k, -3.4, 1.25, -1.4), stand = V(k, -1.5, 0, -0.9); k.keep(c.man); c.man.rotation.y = Math.atan2(lamp.x - stand.x, lamp.z - stand.z); k.body(stand);
      const halo = [0.55, 0.9, 1.35].map((r, i) => k.put(k.group(c.world, lamp.x, lamp.y, lamp.z), k.S(r, 16, 12), 0xffd87a, 0, 0, 0, { emissive: 0xffb830, transparent: true, opacity: 0.3 - i * 0.08, depthWrite: false }));
      const fly = k.puffs(12, 0xfff2a0, 0.06, { emissive: 0xffd040, opacity: 1 });
      return t => { k.body(stand); const g = Math.min(1, t / 1.2); halo.forEach((h, i) => h.scale.setScalar(g * (1 + Math.sin(t * 3 + i) * 0.08))); fly.forEach((f, i) => { const u = (t * 0.3 + i / 12) % 1; f.parent.position.set(lamp.x + Math.sin(i * 2.4 + t) * (0.5 + u), lamp.y - 0.3 + u * 1.8, lamp.z + Math.cos(i * 2.4 + t) * (0.5 + u)); f.scale.setScalar(Math.sin(u * PI)); }); }; },
    // 양손에 금화를 들고 춤춘다
    11: k => { const hands = [k.L, k.R].map(a => { const h = k.hand(a); for (let i = 0; i < 4; i++) { const coin = k.put(h, k.C(0.17, 0.17, 0.05, 16), 0xf2c14e, (i % 2) * 0.05, i * 0.07, 0, { emissive: 0x5a3a00 }); coin.rotation.x = 0.5 + i * 0.1; } return h; });
      const clink = k.puffs(14, 0xfff2a0, 0.07, { emissive: 0xffc020, opacity: 1 }), at = V(k, 0, 0, 0);
      return t => clink.forEach((s, i) => { hands[i % 2].getWorldPosition(at); const u = (t * 1.3 + i / 14) % 1; s.parent.position.set(at.x + Math.sin(i * 2.4) * u * 0.8, at.y + 0.2 + Math.sin(u * PI) * 0.7, at.z + Math.cos(i * 2.4) * u * 0.8); s.scale.set(1 - u, (1 - u) * 1.8, 1 - u); }); },
    // 항아리 뚜껑이 열리고 뱀이 얼굴을 내민다
    12: (k, c) => { const pot = k.find('tag', 'pot')[0], lid = k.keep(k.find('tag', 'potLid')[0]); look(k, c, pot.position);
      const neck = [...Array(5)].map(() => k.put(k.group(pot), k.S(0.17), 0x6fae4a)), head = k.group(pot); k.put(head, k.S(0.27), 0x6fae4a).scale.set(1.15, 0.85, 1.1);
      for (const s of [-1, 1]) { k.put(head, k.S(0.085), 0xfff6c0, s * 0.15, 0.1, 0.22); k.put(head, k.S(0.045), 0x1c1814, s * 0.15, 0.1, 0.29); }
      const tongue = k.group(head, 0, -0.07, 0.3); k.put(tongue, k.B(0.04, 0.02, 0.26), 0xe8334a, 0, 0, 0.1); for (const s of [-1, 1]) k.put(tongue, k.B(0.03, 0.02, 0.12), 0xe8334a, s * 0.04, 0, 0.26).rotation.y = s * 0.6;
      const toCam = V(k, c.cam.position.x - pot.position.x, 0, c.cam.position.z - pot.position.z), yaw = Math.atan2(toCam.x, toCam.z);
      return t => { const o = Math.min(1, Math.max(0, t - 0.4) / 0.5), up = Math.min(1, Math.max(0, t - 0.9) / 0.7), sway = Math.sin(t * 3) * 0.2 * up;
        lid.position.set(o * 0.95, 1.42 + Math.sin(o * PI) * 0.7 - o * 1.34, o * 0.2); lid.rotation.z = -o * 0.3;
        head.position.set(sway, 0.8 + up * 1.15, 0); head.rotation.y = yaw + sway; head.visible = up > 0; tongue.visible = Math.sin(t * 9) > 0;
        neck.forEach((n, i) => { const f = (i + 1) / 6; n.parent.position.set(sway * f * f, 0.8 + up * 1.15 * f, 0); n.visible = up > 0; }); }; },
    // 마카롱을 베어 문다
    16: (k, c) => { const whole = k.keep(k.find('tag', 'whole')[0]), bit = k.keep(k.find('tag', 'bitten')[0]); const h = k.hand(k.L);
      for (const [y, col, r] of [[0.1, 0xff8ab0, 0.2], [0.02, 0xfff6ee, 0.18], [-0.06, 0xff8ab0, 0.2]]) k.put(h, k.C(r, r, 0.08, 16), col, 0, y, 0.05);
      const crumbs = k.puffs(10, 0xffc0d0, 0.05, { opacity: 1 }), at = V(k, 0, 0, 0);
      return t => { const done = t > 1.1; whole.visible = !done; bit.visible = done; h.getWorldPosition(at); crumbs.forEach((s, i) => { const u = (t * 1.1 + i / 10) % 1; s.parent.position.set(at.x + Math.sin(i * 2.4) * u * 0.4, at.y - u * u * 1.2, at.z + Math.cos(i * 2.4) * u * 0.4); s.visible = done; }); }; },
    // 고리별의 고리가 빙글빙글
    17: (k, c) => { const planet = k.find('tag', 'planet')[0], ring = k.keep(k.find('tag', 'ring')[0]); look(k, c, planet.position);
      return t => { ring.rotation.set(Math.sin(t * 1.3) * 0.25, t * 2.2, Math.sin(t * 0.9) * 0.2); }; },
    // 톱니가 맞물려 돈다
    18: (k, c) => { const gears = k.find('tag', 'gear').map(k.keep); look(k, c, gears[0].position);
      return t => gears.forEach((w, i) => { w.rotation.z = t * (i % 2 ? -1.6 : 1.6) / w.userData.r0; }); },
    // 허수아비도 마주 인사한다
    20: (k, c) => { const crow = k.keep(k.find('tag', 'crow')[0]); look(k, c, crow.position); crow.rotation.y = Math.atan2(c.man.position.x - crow.position.x, c.man.position.z - crow.position.z); crow.updateMatrixWorld(true);
      const facing = crow.quaternion.clone(), tilt = new k.T.Quaternion(), axis = V(k, 1, 0, 0);
      return t => { const u = (1 - Math.cos(t * 2.6)) / 2; crow.quaternion.copy(facing).multiply(tilt.setFromAxisAngle(axis, u * 0.75)); }; },
    // 물고기들이 내 곁으로 모여 돈다
    21: (k, c) => { const fish = k.find('tag', 'fish').map(k.keep), from = fish.map(f => f.position.clone()), to = V(k, 0, 0, 0);
      return t => { const g = Math.min(1, t / 2.2), e = g * g * (3 - 2 * g); fish.forEach((f, i) => { const a = i / fish.length * 6.283 + t * 0.8, r = 1 + (i % 3) * 0.3; to.set(c.man.position.x + Math.cos(a) * r, c.man.position.y + 0.6 + (i % 4) * 0.42, c.man.position.z + Math.sin(a) * r); f.position.lerpVectors(from[i], to, e); f.rotation.y = e * (-a - PI / 2); }); }; },
  };
  // 큰 책장을 붙잡고 넘기면 접혀 있던 성이 일어서고 종이 새가 난다
  PLACE[22] = (k, c) => {
    const [leaf, pop, birds] = ['leaf', 'pop', 'birds'].map(t => k.keep(k.find('tag', t)[0]));
    const L = k.L, R = k.R; k.keep(c.man);
    const clamp = v => Math.max(0, Math.min(1, v)), smooth = v => v * v * (3 - 2 * v);
    return t => {
      const e = smooth(clamp((t - 0.5) / 2)), rise = smooth(clamp((t - 2.1) / 1));
      leaf.rotation.z = e * 2.7; leaf.visible = e < 1;
      pop.scale.y = 0.04 + 0.96 * rise;
      birds.visible = rise > 0.3; birds.position.set(Math.sin(t * 0.7) * 0.35, Math.sin(t * 1.6) * 0.18 - (1 - rise) * 2, 0);
      // 책장 끝을 따라 앞쪽 가장자리를 걸어간다
      c.man.rotation.y = rise > 0 ? -2.6 : -2;
      k.body(V(k, 3.6 - e * 2.2, 0.62, 3.75));
      const up = rise > 0 ? 2.9 : 1 + Math.sin(e * PI) * 1.9, spread = rise > 0 ? 0.45 : 0;
      k.arm(L, -up, spread); k.arm(R, -up, -spread);
    };
  };
  const secret = (i, c) => {
    if (!PLACE[i]) return null;
    const k = kit(c.man, c.world), step = PLACE[i](k, c);
    let t = 0;
    const update = dt => { t += dt; step(t); k.upkeep(); };
    update(0);
    return { update, stop: k.stop };
  };
  const hasSecret = i => !!PLACE[i];
  // ---------- 집 (첫 번째 집) ----------  '섬:누르는 곳'. c.parts: 방의 움직이는 부분
  const stand = (k, c, x, z, fx, fz) => { const p = V(k, x, 0, z); k.keep(c.man); c.man.rotation.y = Math.atan2(fx - x, fz - z); k.body(p); return () => k.body(p); };
  const steam = (k, n, c = 0xffffff) => k.puffs(n, c, 0.07, { opacity: 0.8 });
  const rise = (list, t, at, h = 0.8) => list.forEach((s, i) => { const u = (t * 0.7 + i / list.length) % 1; s.parent.position.set(at.x + Math.sin(u * 7 + i) * 0.1, at.y + u * h, at.z); s.scale.setScalar((1 - u) * 1.3); });
  // 손에 든 것을 입으로 가져간다
  const bite = (k, t) => { const b = (1 - Math.cos(t * 3.2)) / 2; k.arm(k.L, -1.25 - b * 0.75, 0.5); k.arm(k.R, -0.9, -0.3); k.torso.rotation.x = 0.04 + b * 0.08; };
  const HOUSE = {
    // 군고구마를 들고 먹는다
    '2:2': (k, c) => { look(k, c, V(k, 2.3, 0, 2.6)); const h = k.hand(k.L), p = k.group(h, 0, 0.12, 0.1); p.scale.setScalar(1.35); p.rotation.z = -0.5;
      k.put(p, k.S(0.15), 0x7a2f55, 0, 0, 0).scale.set(0.95, 1.5, 0.95); k.put(p, k.S(0.125), 0xffc845, 0, 0.17, 0, { emissive: 0x5a3a00 }).scale.set(1, 0.8, 1);
      const s = steam(k, 5), at = V(k, 0, 0, 0); return t => { bite(k, t); h.getWorldPosition(at); at.y += 0.3; rise(s, t, at, 0.6); }; },
    // 불씨가 커진다
    '5:2': (k, c) => { const f = k.keep(c.parts.fire); look(k, c, V(k, 0, 0, -0.4));
      const flames = [[0, 0, 1.6, 0xff6a1a], [0.45, 0.2, 1.1, 0xff8a2a], [-0.4, -0.2, 1.2, 0xffa030], [0.05, 0.25, 0.9, 0xffd23a]].map(([x, z, h, col]) => { const g = k.group(c.world, x, 0.2, -0.4 + z); k.put(g, k.K(0.32, h, 9), col, 0, h / 2, 0, { emissive: col }); return g; });
      const sparks = k.puffs(18, 0xffd060, 0.05, { emissive: 0xff8a00, opacity: 1 });
      return t => { const g = 0.35 + 0.65 * Math.min(1, t / 1.5); if (f) f.scale.setScalar(1 + g); flames.forEach((m, i) => m.scale.set(g, g * (1 + Math.sin(t * 13 + i * 2) * 0.2), g)); sparks.forEach((s, i) => { const u = (t * 0.9 + i / 18) % 1; s.parent.position.set(Math.sin(i * 2.4 + u * 5) * 0.6, 0.5 + u * 2.8, -0.4 + Math.cos(i * 2.4) * 0.5); s.scale.setScalar((1 - u) * g); }); }; },
    // 키를 마주 보고 돌린다
    '7:1': (k, c) => { const helm = k.keep(c.parts.helm); look(k, c, helm.position);
      for (let j = 0; j < 8; j++) { const a = j * PI / 4, peg = k.group(helm, Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0); k.put(peg, k.S(j === 2 ? 0.17 : 0.1), j === 2 ? 0xd8413f : 0x8a5a34); }
      return t => { const a = t * 1.8; helm.rotation.z = a; k.arm(k.L, -1.5 + Math.sin(a * 2) * 0.35, 0.25); k.arm(k.R, -1.5 - Math.sin(a * 2) * 0.35, -0.25); k.torso.rotation.set(0.1, 0, Math.sin(a * 2) * 0.1); }; },
    // 낚싯대를 들고 얼음 구멍에서 물고기를 낚는다
    '8:1': (k, c) => { look(k, c, V(k, 2.4, 0, 0.3)); const h = k.hand(k.R);
      const rod = k.put(k.group(), k.C(0.025, 0.04, 1, 6), 0x8a5a34), line = k.put(k.group(), k.C(0.008, 0.008, 1, 4), 0xffffff);
      const fish = k.group(); k.put(fish, k.S(0.14), 0x6ab0e0).scale.set(0.7, 1.6, 0.5); k.put(fish, k.K(0.11, 0.2, 4), 0x4a90c0, 0, -0.28, 0); k.put(fish, k.S(0.025), 0x1c1814, 0, 0.14, 0.08);
      const splash = k.puffs(8, 0xbfe8ff, 0.06, { opacity: 1 }), a = V(k, 0, 0, 0), tip = V(k, 2.3, 1.75, 0.22), d = V(k, 0, 0, 0), up = V(k, 0, 1, 0);
      const stick = (m, p, q) => { d.copy(q).sub(p); m.scale.y = d.length(); m.parent.position.copy(p).addScaledVector(d, 0.5); m.parent.quaternion.setFromUnitVectors(up, d.normalize()); };
      return t => { const u = t % 3, pull = u < 1.4 ? 0 : Math.min(1, (u - 1.4) / 0.6); k.arm(k.R, -1.0 - pull * 0.5, -0.15); k.arm(k.L, -0.9 - pull * 0.4, 0.45); k.torso.rotation.x = 0.1 - pull * 0.18;
        h.getWorldPosition(a); tip.y = 1.6 + pull * 0.55; stick(rod, a, tip); const fy = 0.2 + pull * 1.0 + Math.sin(t * 3) * 0.04; fish.position.set(2.35, fy, 0.22); fish.rotation.z = pull ? Math.sin(t * 16) * 0.35 : 0; fish.visible = pull > 0.02; stick(line, tip, V(k, 2.35, Math.max(0.2, fy + 0.2), 0.22));
        splash.forEach((s, i) => { const v = Math.min(1, Math.max(0, u - 1.4) / 0.8), a2 = i * 0.785; s.parent.position.set(2.35 + Math.cos(a2) * v * 0.6, 0.2 + Math.sin(v * PI) * 0.5, 0.22 + Math.sin(a2) * v * 0.6); s.visible = v > 0 && v < 1; }); }; },
    // 난로를 보고 손을 쬔다
    '8:2': (k, c) => { const hold = stand(k, c, -0.15, -2.35, 1, -3.1); return t => { hold(); const r = Math.sin(t * 7) * 0.12; k.arm(k.L, -1.35 + r, 0.2); k.arm(k.R, -1.35 - r, -0.2); k.torso.rotation.x = 0.14; }; },
    // 발을 걷으면 바람이 들어 대나무가 흔들린다
    '9:2': (k, c) => { look(k, c, V(k, 2.1, 0, -3.85)); const poles = k.find('tag', 'breeze').map(k.keep), leaves = k.puffs(14, 0x8fc45a, 0.09, { opacity: 1 });
      return t => { const g = Math.min(1, t / 0.8); poles.forEach((p, i) => { p.rotation.z = Math.sin(t * 2.6 - i * 0.5) * 0.11 * g; }); leaves.forEach((l, i) => { const u = (t * 0.45 + i / 14) % 1; l.parent.position.set(3.8 - u * 5 + Math.sin(i) * 0.3, 3.2 - u * 2.4 + Math.sin(u * 9 + i) * 0.3, -4.2 + u * 3.4); l.scale.set(1.4 * g, 0.35 * g, g); l.rotation.z = u * 9 + i; }); }; },
    // 연못 곁에 비켜서서 단풍잎을 본다
    '10:2': (k, c) => { const hold = stand(k, c, -1.95, 0.55, -3.1, 1.4); const LEAF = [0xd8413f, 0xf2b03a, 0xe08a2c, 0xc8301c];
      const float = [...Array(9)].map((_, i) => { const g = k.group(); for (let j = 0; j < 5; j++) { const q = k.group(g); q.rotation.y = j * 1.256; k.put(q, k.K(0.055, j ? 0.15 : 0.22, 4), LEAF[i % 4], 0, 0, 0.08).rotation.x = PI / 2; q.children[0].scale.z = 0.25; } return g; });
      return t => { hold(); float.forEach((g, i) => { const a = i * 0.7 + t * 0.25, r = 0.18 + (i % 4) * 0.14; g.position.set(-3.1 + Math.cos(a) * r, 0.27 + Math.sin(t * 2 + i) * 0.012, 1.4 + Math.sin(a) * r); g.rotation.y = a * 1.5; }); k.arm(k.R, -0.9 - Math.sin(t * 1.5) * 0.15, -0.2); k.arm(k.L, -0.2); k.torso.rotation.x = 0.24; }; },
    // 모래시계를 들어 뒤집는다
    '12:1': (k, c) => { const old = k.keep(c.parts.glass); old.visible = false; look(k, c, V(k, 2.3, 0, -1.6));
      const g = k.group(c.world, 2.3, 0.98, -1.6); for (const y of [-0.36, 0.36]) k.put(g, k.C(0.34, 0.34, 0.09, 16), 0x8a5a34, 0, y, 0); for (const s of [-1, 1]) k.put(g, k.C(0.035, 0.035, 0.72, 6), 0x8a5a34, s * 0.28, 0, 0);
      for (const y of [-0.17, 0.17]) { const m = k.put(g, k.K(0.27, 0.32, 16), 0xcfe8ee, 0, y, 0, { transparent: true, opacity: 0.35, depthWrite: false }); if (y > 0) m.rotation.x = PI; }
      const top = k.put(g, k.K(0.2, 0.2, 14), 0xd8902a), low = k.put(g, k.K(0.22, 0.22, 14), 0xd8902a), fall = k.put(g, k.C(0.018, 0.018, 0.3, 6), 0xd8902a);
      return t => { const u = Math.min(1, t / 1.4), turn = u * u * (3 - 2 * u), done = t > 1.4, v = Math.min(1, Math.max(0, t - 1.4) / 3);
        g.position.y = 0.98 + Math.sin(u * PI) * 0.75; g.rotation.z = turn * PI; k.arm(k.L, -1.2 - Math.sin(u * PI) * 0.8, 0.3); k.arm(k.R, -1.2 - Math.sin(u * PI) * 0.8, -0.3);
        // 뒤집기 전: 아래 칸에 모래. 뒤집은 뒤(묶음이 돌아 있어 y 부호가 반대): 위 칸에서 줄며 아래 칸에 쌓인다
        top.position.y = done ? -0.14 : -0.2; top.rotation.z = done ? PI : 0; top.scale.setScalar(done ? Math.max(0.05, 1 - v) : 1);
        low.visible = done; low.position.y = 0.22; low.rotation.z = PI; low.scale.setScalar(0.1 + v * 0.9); fall.visible = done && v < 1; fall.position.y = 0.05; }; },
    // 케이크 옆에 서서 한 입
    '16:0': (k, c) => { const hold = stand(k, c, -1.05, -0.35, 0.4, -0.6); const h = k.hand(k.L), p = k.group(h, 0, 0.1, 0.12); p.scale.setScalar(1.4);
      k.put(p, k.B(0.24, 0.16, 0.2), 0xffe0a0); k.put(p, k.B(0.25, 0.06, 0.21), 0xff8ab0, 0, 0.11, 0); k.put(p, k.S(0.06), 0xe8334a, 0, 0.19, 0); k.put(p, k.B(0.25, 0.025, 0.21), 0xfff6ee, 0, -0.01, 0);
      return t => { hold(); bite(k, t); }; },
    // 화덕에서 빵을 꺼낸다
    '16:1': (k, c) => { const hold = stand(k, c, 1.25, -2.35, 2.8, -2.6); const g = k.group();
      k.put(g, k.B(1.1, 0.05, 0.62), 0xb8874e); k.put(g, k.B(0.9, 0.07, 0.09), 0x8a5a34, -0.95, 0, 0);
      const loaf = k.put(g, k.S(0.3), 0xd8903a, 0.1, 0.2, 0, { emissive: 0x3a1a00 }); loaf.scale.set(1.45, 0.75, 1); for (const x of [-0.12, 0.1, 0.32]) k.put(g, k.B(0.07, 0.05, 0.34), 0xffd890, x, 0.41, 0).rotation.y = 0.5;
      const s = steam(k, 7), at = V(k, 0, 0, 0);
      return t => { hold(); const out = (1 - Math.cos(t * 1.7)) / 2; g.position.set(2.55 - out * 0.45, 1.3, -2.42); at.set(g.position.x + 0.1, 1.75, -2.42); rise(s, t, at); k.arm(k.L, -1.35 - out * 0.1, 0.2); k.arm(k.R, -1.15, -0.1); k.torso.rotation.x = 0.2 - out * 0.16; }; },
    // 태엽은 태엽을, 시계는 시계를 본다
    '18:0': (k, c) => { look(k, c, V(k, 1.6, 0, -1.6)); return () => {}; },
    '18:1': (k, c) => { look(k, c, V(k, -3.6, 0, -2.3)); return () => {}; },
    // 달걀을 들고 먹는다
    '19:1': (k, c) => { const hold = stand(k, c, -0.75, 1.75, 0.4, 2.9); const h = k.hand(k.L), p = k.group(h, 0, 0.16, 0.1);
      k.put(p, k.S(0.17), 0xfffaf0, 0, 0, 0, { emissive: 0x333022 }).scale.set(1, 1.3, 1); k.put(p, k.S(0.085), 0xffb020, 0, 0.17, 0.02, { emissive: 0x6a3a00 });
      const s = steam(k, 4), at = V(k, 0, 0, 0); return t => { hold(); bite(k, t); h.getWorldPosition(at); at.y += 0.45; rise(s, t, at, 0.5); }; },
    // 물고기 한 마리가 어항 위로 뛰어오른다
    '21:1': (k, c) => { look(k, c, V(k, 1.2, 0, -3)); const f = k.group(); f.scale.setScalar(1.5);
      k.put(f, k.S(0.2), 0xff8a2a, 0, 0, 0, { emissive: 0x5a2a00 }).scale.set(1.5, 0.95, 0.6); k.put(f, k.K(0.17, 0.26, 4), 0xffc23a, -0.38, 0, 0).rotation.z = -PI / 2; k.put(f, k.S(0.035), 0x1c1814, 0.19, 0.05, 0.12);
      const drops = k.puffs(10, 0x9fdcff, 0.065, { opacity: 1 });
      return t => { const u = (t % 2) / 1.2, on = u < 1; f.visible = on; f.position.set(0.55 + u * 1.3, 1.3 + Math.sin(u * PI) * 1.2, -3); f.rotation.z = Math.cos(u * PI) * 1.1;
        drops.forEach((d, i) => { const v = (t % 2) / 0.6, side = i % 2 ? 0.55 : 1.85; d.parent.position.set(side + Math.sin(i * 2.4) * v * 0.4, 1.35 + Math.sin(Math.min(1, v) * PI) * (0.3 + (i % 3) * 0.15), -3 + Math.cos(i * 2.4) * v * 0.3); d.visible = v < 1; }); k.arm(k.R, -2.4, 0.5 + Math.sin(t * 7) * 0.3); k.arm(k.L, -0.3); }; },
    // 램프를 본다
    '0:2': (k, c) => { look(k, c, V(k, -1.6, 0, 0.4)); return () => {}; },
  };
  const house = (i, n, c) => {
    const f = HOUSE[`${i}:${n}`]; if (!f) return null;
    const k = kit(c.man, c.world), step = f(k, c);
    let t = 0;
    const update = dt => { t += dt; step(t); k.upkeep(); };
    update(0);
    return { update, stop: k.stop };
  };
  const hasHouse = (i, n) => !!HOUSE[`${i}:${n}`];
  return { OWN, scenery, secret, hasSecret, house, hasHouse, kit };
})();
if (typeof module !== 'undefined') module.exports = Acts;
