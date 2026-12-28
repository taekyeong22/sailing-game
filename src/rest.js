// 섬에 내려 쉬기: 앉기, 눕기, 기타, 모닥불
const Rest = (() => {
  // 섬의 (px, pz) 쪽 물가에서 앉을 자리와 찌를 던질 자리를 찾는다. out은 바다 쪽 방향.
  const beach = (s, px, pz) => {
    const a = Math.atan2(pz - s.z, px - s.x), ox = Math.cos(a), oz = Math.sin(a);
    let r = s.r * 1.45;
    while (r > 0 && World.ground(s, s.x + ox * r, s.z + oz * r) < 1.1) r -= 0.5;
    let w = r;
    while (w < s.r * 1.6 && World.ground(s, s.x + ox * w, s.z + oz * w) > -0.6) w += 0.5;
    const at = d => ({ x: s.x + ox * d, z: s.z + oz * d });
    return { ...at(r), ox, oz, water: at(w + 3) };
  };

  const create = (scene, islands) => {
    const T = THREE, { add, lambert } = World;
    const skin = lambert(0xe0a878), cream = lambert(0xf4ead4), blue = lambert(0x2f5f8a), straw = lambert(0xe2bd68), wood = lambert(0x8a5a34), dark = lambert(0x5e3820);
    const camp = new T.Group(), man = new T.Group(), sit = new T.Group(), lie = new T.Group(), guitar = new T.Group(), fire = new T.Group();
    camp.visible = false; scene.add(camp); camp.add(man, fire); man.add(sit, lie); sit.add(guitar);
    const head = (g, y, z, hy, hz, tilt) => { add(g, new T.SphereGeometry(0.3, 14, 12), skin, 0, y, z); add(g, new T.ConeGeometry(0.68, 0.4, 16), straw, 0, hy, hz, m => { m.rotation.x = tilt; }); };
    add(sit, new T.CylinderGeometry(0.33, 0.46, 1.05, 12), cream, 0, 0.8, 0); head(sit, 1.6, 0, 1.93, 0, 0);
    for (const k of [-1, 1]) { add(sit, new T.CylinderGeometry(0.15, 0.15, 0.95, 8), blue, k * 0.24, 0.3, 0.45, m => { m.rotation.x = 1.45; }); add(sit, new T.CylinderGeometry(0.09, 0.09, 0.75, 8), cream, k * 0.4, 0.9, 0.26, m => { m.rotation.set(-1, 0, k * 0.35); }); }
    guitar.position.set(0, 0.82, 0.54); guitar.rotation.z = -1.15;
    const body = lambert(0xc8823c), flat = (r, y, mat, h) => add(guitar, new T.CylinderGeometry(r, r, h, 18), mat, 0, y, 0, m => { m.rotation.x = Math.PI / 2; });
    flat(0.36, -0.22, body, 0.18); flat(0.27, 0.2, body, 0.18); flat(0.11, -0.02, dark, 0.2); add(guitar, new T.BoxGeometry(0.11, 0.95, 0.08), dark, 0, 0.82, 0);
    add(lie, new T.BoxGeometry(1.3, 0.06, 2.9), lambert(0xd8412f), 0, 0.08, 0.1);
    add(lie, new T.CylinderGeometry(0.33, 0.42, 1.15, 12), cream, 0, 0.45, 0, m => { m.rotation.x = Math.PI / 2; }); head(lie, 0.52, -0.82, 0.66, -1.02, -0.6);
    for (const k of [-1, 1]) add(lie, new T.CylinderGeometry(0.14, 0.14, 1.2, 8), blue, k * 0.2, 0.3, 1.1, m => { m.rotation.x = Math.PI / 2; });
    for (let i = 0; i < 8; i++) add(fire, new T.DodecahedronGeometry(0.24), lambert(0x8b8279), Math.cos(i * 0.785) * 0.75, 0.12, Math.sin(i * 0.785) * 0.75);
    for (let i = 0; i < 4; i++) add(fire, new T.CylinderGeometry(0.11, 0.11, 1.2, 7), wood, 0, 0.25, 0, m => { m.rotation.set(0, i * 0.8, 1.25); });
    const flames = new T.Group(); fire.add(flames);
    for (const [r, h, c, dx] of [[0.42, 1.25, 0xff6a1a, 0], [0.27, 0.95, 0xffb52e, 0.14], [0.16, 0.62, 0xfff0a0, -0.1]]) add(flames, new T.ConeGeometry(r, h, 9), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 }), dx, 0.25 + h / 2, 0);
    const light = new T.PointLight(0xff8a30, 0, 22, 1.5); scene.add(light);

    // 쉬는 자리와 그 앞을 가리는 나무는 잠시 치운다
    const hidden = [], M = new T.Matrix4(), P = new T.Vector3(), none = new T.Matrix4().makeScale(0, 0, 0);
    const clearView = p => {
      for (const mesh of islands.children) {
        if (!mesh.isInstancedMesh) continue;
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, M); P.setFromMatrixPosition(M);
          // 바다 쪽과, 낚시할 때 카메라가 서는 뭍 쪽을 모두 비운다
          if ([4, -6].some(d => Math.hypot(P.x - p.x - p.ox * d, P.z - p.z - p.oz * d) < 10)) { hidden.push([mesh, i, M.clone()]); mesh.setMatrixAt(i, none); }
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
    const restore = () => { for (const [mesh, i, m] of hidden.splice(0)) { mesh.setMatrixAt(i, m); mesh.instanceMatrix.needsUpdate = true; } };

    let pose = 'sit', lit = false, next = 0, spot = null;
    const show = () => { sit.visible = pose !== 'lie'; lie.visible = pose === 'lie'; guitar.visible = pose === 'guitar'; fire.visible = lit; };
    return {
      beach,
      get pose() { return pose; }, get fire() { return lit; },
      land(s, px, pz) {
        spot = beach(s, px, pz); restore(); clearView(spot);
        const sx = -spot.oz, sz = spot.ox, place = (g, along, out) => { const x = spot.x + sx * along + spot.ox * out, z = spot.z + sz * along + spot.oz * out; g.position.set(x, World.ground(s, x, z), z); };
        place(man, -1.2, -0.3); place(fire, 1, 0.2); light.position.set(fire.position.x, fire.position.y + 1.4, fire.position.z);
        man.rotation.y = Math.atan2(spot.ox, spot.oz) + 0.6; pose = 'sit'; lit = false; next = 0; camp.visible = true; show();
        return { ...spot, y: man.position.y, man: man.position.clone() };
      },
      leave() { restore(); camp.visible = false; light.intensity = 0; lit = false; },
      set(p) { pose = p; next = 0; show(); },
      toggleFire() { lit = !lit; show(); },
      update(t, dt) {
        if (!camp.visible) return;
        flames.scale.set(1 + Math.sin(t * 13) * 0.06, 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06, 1 + Math.cos(t * 11) * 0.06);
        light.intensity = lit ? 46 + Math.sin(t * 11) * 8 : 0;
        if (lit && Math.random() < dt * 9) Sound.crackle();
        if (pose === 'guitar') { next -= dt; if (next <= 0) { Sound.strum(); next = 1.5; } guitar.rotation.z = -1.15 + Math.sin(t * 8) * 0.02; }
      },
    };
  };
  return { create, beach };
})();
