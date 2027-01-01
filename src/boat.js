// 황포돛배 모형. 뱃머리는 +z 방향.
const makeBoat = () => {
  const T = THREE, { add, lambert } = World, { clamp, lerp } = Sim;
  const root = new T.Group();
  const wood = lambert(0x9a5f35, { side: T.DoubleSide }), dark = lambert(0x5e3820, { side: T.DoubleSide }), pale = lambert(0xc99159, { side: T.DoubleSide });

  // 선체: 고물에서 이물까지 단면을 이어 만든다. [z, 반폭, 바닥높이, 난간높이]
  const ST = [[-4.2, 1.15, 0.1, 1.55], [-3.2, 1.5, -0.45, 1.2], [-1.6, 1.8, -0.75, 0.98], [0.2, 1.88, -0.8, 0.95], [2, 1.62, -0.7, 1.08], [3.4, 1.1, -0.3, 1.45], [4.6, 0.5, 0.65, 2.0]];
  const strip = (rows, mat) => {
    const p = [], n = rows[0].length;
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) p.push(...rows[i][j], ...rows[i + 1][j], ...rows[i][j + 1], ...rows[i][j + 1], ...rows[i + 1][j], ...rows[i + 1][j + 1]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    return add(root, g, mat, 0, 0, 0);
  };
  for (const k of [1, -1]) {
    strip(ST.map(([z, w, b, t]) => [[0, b, z], [w * 0.62 * k, b, z], [w * 0.88 * k, lerp(b, t, 0.5), z]]), dark);
    strip(ST.map(([z, w, b, t]) => [[w * 0.88 * k, lerp(b, t, 0.5), z], [w * k, t, z]]), wood);
    strip(ST.map(([z, w, , t]) => [[(w + 0.09) * k, t - 0.04, z], [(w + 0.09) * k, t + 0.12, z], [(w - 0.16) * k, t + 0.12, z], [(w - 0.16) * k, t - 0.5, z]]), pale);
  }
  strip(ST.map(([z, w, , t]) => [[-w * 0.96, t - 0.42, z], [w * 0.96, t - 0.42, z]]), lambert(0xb57c48, { side: T.DoubleSide }));
  for (const [i, h] of [[0, 1.55], [6, 2.0]]) add(root, new T.BoxGeometry(ST[i][1] * 2.1, h - ST[i][2], 0.18), wood, 0, (h + ST[i][2]) / 2 + 0.04, ST[i][0]);
  for (const z of [-2.2, -0.6, 2.2]) add(root, new T.BoxGeometry(3.2, 0.14, 0.5), dark, 0, 0.86, z);

  // 돛대와 돛
  add(root, new T.CylinderGeometry(0.09, 0.17, 10.4, 8), dark, 0, 5.4, 0.7);
  const rig = new T.Group(); rig.position.set(0, 0, 0.7); root.add(rig);
  const NX = 10, NY = 14, W = 5.4, H = 7.4, FORE = 1.5, BASE = 1.9;
  const sg = new T.PlaneGeometry(1, 1, NX, NY), sp = sg.attributes.position, colors = [];
  const A = new T.Color('#dd742d'), B = new T.Color('#d46c27');
  for (let i = 0; i < sp.count; i++) { const c = Math.floor(i / (NX + 1)) % 2 ? A : B; colors.push(c.r, c.g, c.b); }
  sg.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  // 대나무 살을 댄 황포돛
  const paint = inner => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); // 황토색은 천의 꼭짓점 색으로 칠한다 (무지개 돛이 덮어쓸 수 있게)
    g.strokeStyle = 'rgba(120,78,34,.22)'; g.lineWidth = 3; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 512); g.stroke(); }
    g.lineWidth = 16; g.strokeStyle = 'rgba(120,70,30,.55)'; g.strokeRect(8, 8, 496, 496);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  };
  const skinOf = (inner, side) => new T.MeshLambertMaterial({ vertexColors: true, side, shadowSide: T.DoubleSide, map: paint(inner), color: inner ? 0xfff0e0 : 0xffffff, emissive: 0x7a3410, emissiveIntensity: inner ? 0.55 : 0.42 });
  // 두 메시가 같은 모양을 앞면, 뒷면으로 나눠 그린다. 바람 쪽이 바뀌면 무늬를 맞바꾼다.
  const looks = [[skinOf(false, T.FrontSide), skinOf(true, T.BackSide)], [skinOf(true, T.FrontSide), skinOf(false, T.BackSide)]];
  const cloth = new T.Mesh(sg, looks[0][0]), back = new T.Mesh(sg, looks[0][1]);
  cloth.frustumCulled = back.frustumCulled = false; rig.add(cloth, back);
  const battens = [];
  for (let i = 0; i < 6; i++) {
    const m = add(rig, new T.CylinderGeometry(0.1, 0.1, 1, 8, 10), dark, 0, 0, 0);
    m.userData.base = m.geometry.attributes.position.array.slice(); m.frustumCulled = false; battens.push(m);
  }
  const flag = add(root, new T.PlaneGeometry(1.5, 0.42, 6, 1), new T.MeshLambertMaterial({ color: 0xd8412f, side: T.DoubleSide }), 0, 10.4, 0.7), fp = flag.geometry.attributes.position;
  const fx = [...Array(fp.count)].map((_, i) => fp.getX(i) + 0.75);

  // 뱃사공, 짐, 등불
  const man = new T.Group(); man.position.set(0, 0.95, -2.9); root.add(man); man.userData.hero = true;
  const cream = lambert(0xf4ead4, { flatShading: false }), skin = lambert(0xe0a878, { flatShading: false });
  add(man, new T.CylinderGeometry(0.3, 0.46, 1.1, 10), cream, 0, 0.55, 0); add(man, new T.CylinderGeometry(0.36, 0.37, 0.16, 10), lambert(0x2f5f8a), 0, 0.62, 0);
  add(man, new T.SphereGeometry(0.29, 12, 10), skin, 0, 1.34, 0); add(man, new T.ConeGeometry(0.68, 0.42, 14), lambert(0xe2bd68), 0, 1.66, 0);
  // 노를 잡을 때는 뱃고물을 보고 선다. 그래야 등에 멘 것이 등 쪽에 온다
  const arms = [-0.38, 0.3].map(x => add(man, new T.CylinderGeometry(0.09, 0.09, 0.85, 6), cream, x, 0.98, 0.34, m => { m.rotation.x = -1.49; })); // 손이 노 손잡이 끝에 닿는 자리
  man.rotation.y = Math.PI;
  const oar = new T.Group(); oar.position.set(0, 1.5, -4.2); root.add(oar);
  add(oar, new T.CylinderGeometry(0.06, 0.06, 4.05, 6), pale, 0, -0.66, -1.02, m => { m.rotation.x = 0.95; }); add(oar, new T.BoxGeometry(0.1, 1.5, 0.6), dark, 0, -1.7, -2.4, m => { m.rotation.x = 0.95 - Math.PI / 2 + 1.57; });
  for (const [x, z, r] of [[0.75, 1.5, 0.42], [-0.6, 1.3, 0.5], [0.05, 2.9, 0.34]]) { add(root, new T.SphereGeometry(r, 10, 8), lambert(0x6e3f2a, { flatShading: false }), x, 0.72 + r * 0.8, z); add(root, new T.CylinderGeometry(r * 0.5, r * 0.55, 0.14, 10), dark, x, 0.72 + r * 1.65, z); }
  const lamp = new T.MeshLambertMaterial({ color: 0xf0c070, emissive: 0xff9c35, emissiveIntensity: 0.1 });
  add(root, new T.CylinderGeometry(0.05, 0.05, 1.3, 6), dark, 0, 2.5, 4.3); add(root, new T.SphereGeometry(0.28, 10, 8), lamp, 0, 3.05, 4.6);
  const light = new T.PointLight(0xffa24a, 0, 30, 1.4); light.position.set(0, 3.2, 3.6); root.add(light);
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = m !== cloth && m !== back; } });
  back.castShadow = false;

  let yaw = 0, puff = 0, hoist = 0;
  const update = (t, dt, b, wind, night) => {
    const rel = Sim.wrap(wind.angle - b.heading), off = Math.PI - Math.abs(rel);
    const k = 1 - Math.exp(-dt * 2.2);
    const manual = b.trim != null, slack = manual && Sim.trimMatch(b.trim, rel) < 0.5;
    yaw += ((manual ? b.trim : Sim.idealTrim(rel)) - yaw) * (manual ? 1 - Math.exp(-dt * 12) : k);
    const face = Math.sin(rel - yaw) >= 0 ? 1 : -1; // 돛의 어느 면이 바람을 받는가
    puff += (face * wind.power * (slack ? 0.2 : !manual && off < 0.5 ? 0.12 : 1) - puff) * k;
    hoist += (b.sail - hoist) * (1 - Math.exp(-dt * 5));
    rig.rotation.y = yaw;
    const h = Math.max(0.05, hoist) * H, luff = slack || (!manual && off < 0.7) ? 0.22 : 0.05;
    const [out, inner] = looks[puff >= 0 ? 0 : 1]; cloth.material = out; back.material = inner;
    const full = manual && !slack ? 4 : 2.6; // 손으로 잘 맞추면 더 볼록해진다
    const shape = (u, v) => puff * full * Math.sin(u * Math.PI) * (0.12 + 0.88 * Math.sin(v * Math.PI * 0.9)) * hoist + Math.sin(t * 7 + u * 9 + v * 4) * luff * u * hoist;
    const at = (u, v) => {
      const wide = 0.98 - 0.28 * v * v + 0.06 * Math.abs(Math.sin(v * Math.PI * 5)) * u;
      const y = BASE + v * h * (0.82 + 0.3 * u) - Math.sin(u * Math.PI) * 0.12 * hoist + u * 0.35 * hoist;
      return [shape(u, v) * 0.8, y, FORE - 0.25 * v - u * W * wide];
    };
    for (let j = 0, i = 0; j <= NY; j++) for (let q = 0; q <= NX; q++, i++) sp.setXYZ(i, ...at(q / NX, 1 - j / NY));
    sp.needsUpdate = true; sg.computeVertexNormals();
    // 살은 부푼 천을 따라 휜다: 원기둥의 마디마다 천 위의 점으로 옮긴다
    battens.forEach((m, i) => { const p = m.geometry.attributes.position, base = m.userData.base;
      for (let n = 0; n < p.count; n++) { const [x, y, z] = at(base[n * 3 + 1] + 0.5, i / 5); p.setXYZ(n, x + base[n * 3], y, z + base[n * 3 + 2]); }
      p.needsUpdate = true; m.geometry.computeVertexNormals(); });
    flag.rotation.y = rel - Math.PI / 2;
    for (let i = 0; i < fp.count; i++) { fp.setX(i, fx[i]); fp.setZ(i, Math.sin(t * 9 - fx[i] * 5) * 0.16 * fx[i]); }
    fp.needsUpdate = true;
    oar.rotation.y = b.turn * 0.9; if (!rod) man.rotation.y = Math.PI + b.turn * 0.5;
    light.intensity = night * (55 + Math.sin(t * 9) * 3); lamp.emissiveIntensity = 0.1 + night * 1.8;
  };
  // 광선이 돛에 닿는가. 옆에서 얇게 보일 때도 잡히도록 화면에서 pad 픽셀 안이면 잡은 것으로 친다.
  const dot = new T.Vector3();
  const screen = (v, cam) => { v.project(cam); return v.z < 1 ? [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] : null; };
  // 잡은 곳을 돛대 기준 좌표로 돌려준다. 못 잡았으면 null. 돛을 내렸을 때는 돛대를 잡아도 된다.
  const hitSail = (ray, cam, x, y, pad = 36) => {
    sg.computeBoundingSphere();
    const hit = ray.intersectObjects([cloth, back])[0];
    if (hit) return rig.worldToLocal(hit.point.clone());
    const near = v => { const s = screen(v, cam); return s && Math.hypot(s[0] - x, s[1] - y) < pad; };
    for (let i = 0; i < sp.count; i++) if (near(dot.fromBufferAttribute(sp, i).applyMatrix4(cloth.matrixWorld))) return new T.Vector3().fromBufferAttribute(sp, i);
    for (let h = BASE - 0.6; h <= BASE + H; h += 0.5) if (near(dot.set(0, h, 0).applyMatrix4(rig.matrixWorld))) return new T.Vector3(0, h, -2);
    return null;
  };
  // 잡은 높이의 뒤쪽 자락이 돛을 1라디안 돌릴 때 화면에서 가로로 움직이는 픽셀. 자락이 끈 쪽으로 따라오게 쓴다.
  const sweep = (p, cam) => {
    // 어디를 잡아도 같은 방향으로 돌도록, 부푼 정도와 앞뒤 자락을 따지지 않고 늘 뒤쪽 자락으로 잰다
    const at = th => screen(new T.Vector3(-3 * Math.sin(th), p.y, -3 * Math.cos(th)).add(rig.position).applyMatrix4(root.matrixWorld), cam);
    const th = rig.rotation.y, a = at(th - 0.05), b = at(th + 0.05), j = a && b ? (b[0] - a[0]) / 0.1 : 0;
    return (j < 0 ? -1 : 1) * Math.max(Math.abs(j), 90);
  };
  // 갈매기가 앉는 자리: 돛 위의 가로대
  const perch = out => {
    const m = battens[battens.length - 1]; m.geometry.computeBoundingBox(); m.updateWorldMatrix(true, false);
    m.geometry.boundingBox.getCenter(out); out.y += 0.22;
    return out.applyMatrix4(m.matrixWorld);
  };
  root.userData.cloth = cloth; root.userData.flag = flag; root.userData.skins = looks.flat(); // 꾸미기에서 색을 바꾼다
  // 배에서 낚시: 노를 놓고 찌 쪽으로 돌아앉아 두 손으로 낚싯대를 쥔다. 손의 자리를 돌려준다. to 가 없으면 되돌린다.
  let rod = false;
  const grip = new T.Vector3();
  const hold = to => {
    if (!to) { if (rod) { rod = false; oar.visible = man.visible; arms.forEach((m, i) => { m.position.set(i ? 0.3 : -0.38, 0.98, 0.34); m.rotation.set(-1.49, 0, 0); }); } return null; }
    rod = true; oar.visible = false; root.updateMatrixWorld(true);
    const p = root.worldToLocal(grip.copy(to));
    man.rotation.y = Math.atan2(p.x - man.position.x, p.z - man.position.z);
    arms.forEach((m, i) => { m.position.set(i ? -0.2 : 0.2, 0.84, 0.42); m.rotation.set(1.62, 0, i ? -0.18 : 0.18); });
    man.updateMatrixWorld(true);
    return man.localToWorld(new T.Vector3(0, 0.82, 0.78));
  };
  return { root, update, hitSail, sweep, perch, hold, get sailYaw() { return yaw; }, crew: v => { man.visible = v; oar.visible = v; } };
};
