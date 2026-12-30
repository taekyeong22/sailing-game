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
  const A = new T.Color('#f3e6c8'), B = new T.Color('#e9d8b2');
  for (let i = 0; i < sp.count; i++) { const c = Math.floor(i / (NX + 1)) % 2 ? A : B; colors.push(c.r, c.g, c.b); }
  sg.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  // 돛은 앞뒤가 다르다: 부푼 바깥쪽은 밝고 해 무늬, 바람을 받는 안쪽은 그늘지고 덧댄 천과 줄이 보인다
  const paint = inner => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = inner ? '#8d7a58' : '#cdbb92'; g.lineWidth = inner ? 7 : 4;
    for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(k * 512 / 6, 0); g.lineTo(k * 512 / 6, 512); g.stroke(); }
    g.lineWidth = 14; g.strokeRect(7, 7, 498, 498);
    if (inner) {
      for (const y of [170, 340]) { g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); g.lineWidth = 7; for (let x = 40; x < 512; x += 62) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 34); g.stroke(); } }
      g.fillStyle = '#c9b48a'; g.fillRect(96, 372, 92, 80); g.fillRect(340, 208, 74, 66);
      g.setLineDash([12, 9]); g.strokeStyle = '#6d5a3c'; g.lineWidth = 5; g.strokeRect(104, 380, 76, 64); g.strokeRect(348, 216, 58, 50);
    } else {
      g.fillStyle = '#e0563a'; g.beginPath(); g.arc(256, 232, 92, 0, 7); g.fill();
      g.strokeStyle = '#e0563a'; g.lineWidth = 15; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(256 + Math.cos(a) * 114, 232 + Math.sin(a) * 114); g.lineTo(256 + Math.cos(a) * 150, 232 + Math.sin(a) * 150); g.stroke(); }
      g.strokeStyle = '#2f6f9a'; g.lineWidth = 20; for (const y of [424, 464]) { g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x / 26) * 11); g.stroke(); }
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  };
  const skinOf = (inner, side) => new T.MeshLambertMaterial({ vertexColors: true, side, shadowSide: T.DoubleSide, map: paint(inner), color: inner ? 0xe2cba0 : 0xffffff, emissive: 0x8a744c, emissiveIntensity: inner ? 0.12 : 0.25 });
  // 두 메시가 같은 모양을 앞면, 뒷면으로 나눠 그린다. 바람 쪽이 바뀌면 무늬를 맞바꾼다.
  const looks = [[skinOf(false, T.FrontSide), skinOf(true, T.BackSide)], [skinOf(true, T.FrontSide), skinOf(false, T.BackSide)]];
  const cloth = new T.Mesh(sg, looks[0][0]), back = new T.Mesh(sg, looks[0][1]);
  cloth.frustumCulled = back.frustumCulled = false; rig.add(cloth, back);
  const bg = new T.CylinderGeometry(0.055, 0.055, W + 0.3, 6), battens = [];
  for (let i = 0; i < 2; i++) battens.push(add(rig, new T.CylinderGeometry(0.05, 0.05, 1, 6), dark, 0, 0, 0));
  const flag = add(root, new T.PlaneGeometry(1.5, 0.42, 6, 1), new T.MeshLambertMaterial({ color: 0xd8412f, side: T.DoubleSide }), 0, 10.4, 0.7), fp = flag.geometry.attributes.position;
  const fx = [...Array(fp.count)].map((_, i) => fp.getX(i) + 0.75);

  // 뱃사공, 짐, 등불
  const man = new T.Group(); man.position.set(0, 0.95, -2.9); root.add(man);
  const cream = lambert(0xf4ead4, { flatShading: false }), skin = lambert(0xe0a878, { flatShading: false });
  add(man, new T.CylinderGeometry(0.3, 0.46, 1.1, 10), cream, 0, 0.55, 0); add(man, new T.CylinderGeometry(0.36, 0.37, 0.16, 10), lambert(0x2f5f8a), 0, 0.62, 0);
  add(man, new T.SphereGeometry(0.29, 12, 10), skin, 0, 1.34, 0); add(man, new T.ConeGeometry(0.68, 0.42, 14), lambert(0xe2bd68), 0, 1.66, 0);
  const arms = [0.38, -0.3].map(x => add(man, new T.CylinderGeometry(0.09, 0.09, 0.85, 6), cream, x, 0.72, -0.3, m => { m.rotation.x = 1; }));
  const oar = new T.Group(); oar.position.set(0, 1.5, -4.2); root.add(oar);
  add(oar, new T.CylinderGeometry(0.06, 0.06, 4.6, 6), pale, 0, -0.5, -0.8, m => { m.rotation.x = 0.95; }); add(oar, new T.BoxGeometry(0.1, 1.5, 0.6), dark, 0, -1.7, -2.4, m => { m.rotation.x = 0.95 - Math.PI / 2 + 1.57; });
  for (const [x, z, r] of [[0.75, 1.5, 0.42], [-0.6, 1.3, 0.5], [0.05, 2.9, 0.34]]) { add(root, new T.SphereGeometry(r, 10, 8), lambert(0x6e3f2a, { flatShading: false }), x, 0.72 + r * 0.8, z); add(root, new T.CylinderGeometry(r * 0.5, r * 0.55, 0.14, 10), dark, x, 0.72 + r * 1.65, z); }
  const lamp = new T.MeshLambertMaterial({ color: 0xf0c070, emissive: 0xff9c35, emissiveIntensity: 0.1 });
  add(root, new T.CylinderGeometry(0.05, 0.05, 1.3, 6), dark, 0, 2.5, 4.3); add(root, new T.SphereGeometry(0.28, 10, 8), lamp, 0, 3.05, 4.6);
  const light = new T.PointLight(0xffa24a, 0, 30, 1.4); light.position.set(0, 3.2, 3.6); root.add(light);
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = m !== cloth && m !== back; } });
  back.castShadow = false;

  let yaw = 0, puff = 0, hoist = 0;
  const update = (t, dt, b, wind, night) => {
    const rel = Sim.wrap(wind.angle - b.heading), side = Math.sin(rel) >= 0 ? 1 : -1, off = Math.PI - Math.abs(rel);
    const k = 1 - Math.exp(-dt * 2.2);
    const manual = b.trim != null, slack = manual && Sim.trimMatch(b.trim, rel) < 0.5;
    yaw += ((manual ? b.trim : Sim.idealTrim(rel)) - yaw) * (manual ? 1 - Math.exp(-dt * 12) : k);
    puff += (side * wind.power * (slack ? 0.2 : !manual && off < 0.5 ? 0.12 : 1) - puff) * k;
    hoist += (b.sail - hoist) * (1 - Math.exp(-dt * 5));
    rig.rotation.y = yaw;
    const h = Math.max(0.05, hoist) * H, luff = slack || (!manual && off < 0.7) ? 0.22 : 0.05;
    const [out, inner] = looks[puff >= 0 ? 0 : 1]; cloth.material = out; back.material = inner;
    const shape = (u, v) => puff * 1.6 * Math.sin(u * Math.PI) * (0.12 + 0.88 * Math.sin(v * Math.PI * 0.9)) * hoist + Math.sin(t * 7 + u * 9 + v * 4) * luff * u * hoist;
    const at = (u, v) => {
      const wide = 0.86 + 0.34 * Math.sin(v * Math.PI * 0.85) - 0.42 * v * v * v;
      const y = BASE + v * h * (0.9 + 0.2 * u) - Math.sin(u * Math.PI) * 0.45 * (1 - v) * hoist + Math.sin(u * Math.PI) * 0.28 * v * v * v;
      return [shape(u, v) * 1.35, y, FORE - 0.25 * v - u * W * wide];
    };
    for (let j = 0, i = 0; j <= NY; j++) for (let q = 0; q <= NX; q++, i++) sp.setXYZ(i, ...at(q / NX, 1 - j / NY));
    sp.needsUpdate = true; sg.computeVertexNormals();
    battens.forEach((m, i) => { const a = new T.Vector3(...at(0, i)), b = new T.Vector3(...at(1, i)), d = b.clone().sub(a);
      m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length() + 0.25, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); });
    flag.rotation.y = rel - Math.PI / 2;
    for (let i = 0; i < fp.count; i++) { fp.setX(i, fx[i]); fp.setZ(i, Math.sin(t * 9 - fx[i] * 5) * 0.16 * fx[i]); }
    fp.needsUpdate = true;
    oar.rotation.y = b.turn * 0.9; if (!rod) man.rotation.y = b.turn * 0.5;
    light.intensity = night * (55 + Math.sin(t * 9) * 3); lamp.emissiveIntensity = 0.1 + night * 1.8;
  };
  // 광선이 돛에 닿는가. 옆에서 얇게 보일 때도 잡히도록 화면에서 pad 픽셀 안이면 잡은 것으로 친다.
  const dot = new T.Vector3();
  const hitSail = (ray, cam, x, y, pad = 36) => {
    sg.computeBoundingSphere();
    if (ray.intersectObjects([cloth, back]).length > 0) return true;
    for (let i = 0; i < sp.count; i++) {
      dot.fromBufferAttribute(sp, i).applyMatrix4(cloth.matrixWorld).project(cam);
      if (dot.z < 1 && Math.hypot((dot.x + 1) / 2 * innerWidth - x, (1 - dot.y) / 2 * innerHeight - y) < pad) return true;
    }
    return false;
  };
  // 갈매기가 앉는 자리: 돛 위의 가로대
  const perch = out => { battens[1].updateWorldMatrix(true, false); return out.set(0, 0.22, 0).applyMatrix4(battens[1].matrixWorld); };
  root.userData.cloth = cloth; root.userData.flag = flag; // 꾸미기에서 색을 바꾼다
  // 배에서 낚시: 노를 놓고 찌 쪽으로 돌아앉아 두 손으로 낚싯대를 쥔다. 손의 자리를 돌려준다. to 가 없으면 되돌린다.
  let rod = false;
  const grip = new T.Vector3();
  const hold = to => {
    if (!to) { if (rod) { rod = false; oar.visible = man.visible; arms.forEach((m, i) => { m.position.set(i ? -0.3 : 0.38, 0.72, -0.3); m.rotation.set(1, 0, 0); }); } return null; }
    rod = true; oar.visible = false; root.updateMatrixWorld(true);
    const p = root.worldToLocal(grip.copy(to));
    man.rotation.y = Math.atan2(p.x - man.position.x, p.z - man.position.z);
    arms.forEach((m, i) => { m.position.set(i ? -0.2 : 0.2, 0.84, 0.42); m.rotation.set(1.62, 0, i ? -0.18 : 0.18); });
    man.updateMatrixWorld(true);
    return man.localToWorld(new T.Vector3(0, 0.82, 0.78));
  };
  return { root, update, hitSail, perch, hold, get sailYaw() { return yaw; }, crew: v => { man.visible = v; oar.visible = v; } };
};
