// 섬 꾸밈: 풀·꽃·덤불(인스턴싱), 눈이 쌓이는 정도, 창문에서 땅으로 떨어지는 빛.
const Dressing = (() => {
  const NEAR = 130, MAX = 3300, DENSITY = 0.45; // 섬 가장자리에서 NEAR 안쪽일 때만 그린다. 1㎡에 DENSITY개
  // 눈은 오는 동안 서서히 쌓이고(40초), 그치면 녹는다(60초)
  const settle = (cover, snowing, dt) => Math.min(1, Math.max(0, cover + (snowing ? dt / 40 : -dt / 60)));

  const create = (scene, lands, panes, avoid) => {
    const T = THREE, root = new T.Group();
    root.userData.noReflect = true; // 물에 비치는 모습에서는 뺀다 (fx.js)
    scene.add(root);

    // 풀잎 다섯 장. 뒷면도 앞면처럼 빛을 받게 양쪽으로 감고 법선은 위로 둔다
    const tuft = (() => {
      const p = [];
      for (let k = 0; k < 5; k++) {
        const a = k * 1.256, dx = Math.cos(a) * 0.13, dz = Math.sin(a) * 0.13, w = 0.045;
        const l = [dx - w, 0, dz], r = [dx + w, 0, dz], tip = [dx * 2.3, 0.42 + (k % 2) * 0.14, dz * 2.3];
        p.push(...l, ...r, ...tip, ...r, ...l, ...tip);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      return g;
    })();
    const bloom = new T.OctahedronGeometry(0.11).translate(0, 0.3, 0);
    const bush = new T.IcosahedronGeometry(0.42, 0).translate(0, 0.18, 0);
    const KINDS = [ // 모양, 몫, 색, 작게, 크게
      { geo: tuft, share: 2600 / MAX, colors: ['#93bb55', '#a2c460', '#84ad4e', '#b0c466'], lo: 0.6, hi: 1.15 },
      { geo: bloom, share: 550 / MAX, colors: ['#f7e36a', '#f29ab0', '#ffffff', '#b99cf0'], lo: 0.6, hi: 1.2 },
      { geo: bush, share: 150 / MAX, colors: ['#6f9a48', '#86a84c', '#63914a'], lo: 0.5, hi: 1.15 },
    ];
    for (const k of KINDS) k.mat = new T.MeshLambertMaterial({ emissive: 0x8c949e, emissiveIntensity: 0 }); // 눈이 오면 서리 낀 듯 희게

    // 땅에서 초록색인 삼각 면에만 심는다. 모래, 바위, 눈, 소금밭에는 나지 않는다
    const plant = (s, i) => {
      const land = lands[i], pos = land.geometry.attributes.position, col = land.geometry.attributes.color, faces = [];
      let area = 0;
      const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3();
      for (let k = 0; k < pos.count; k += 3) {
        const r = col.getX(k), g = col.getY(k), bl = col.getZ(k);
        if (!(g > r * 1.1 && g > bl * 1.15)) continue;
        a.fromBufferAttribute(pos, k); b.fromBufferAttribute(pos, k + 1); c.fromBufferAttribute(pos, k + 2);
        if (Math.min(a.y, b.y, c.y) < 1) continue;
        area += u.subVectors(b, a).cross(v.subVectors(c, a)).length() / 2;
        faces.push([k, area]);
      }
      const group = new T.Group(); root.add(group);
      const count = Math.min(MAX, Math.round(area * DENSITY));
      if (!count) return group;
      let seed = 7 + i * 131;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const doors = avoid(i).filter(Boolean);
      const spot = () => {
        for (let n = 0; n < 8; n++) {
          const want = rnd() * area;
          let lo = 0, hi = faces.length - 1;
          while (lo < hi) { const m = (lo + hi) >> 1; if (faces[m][1] < want) lo = m + 1; else hi = m; }
          const k = faces[lo][0], q = Math.sqrt(rnd()), w = rnd();
          a.fromBufferAttribute(pos, k); b.fromBufferAttribute(pos, k + 1); c.fromBufferAttribute(pos, k + 2);
          const p = a.multiplyScalar(1 - q).addScaledVector(b, q * (1 - w)).addScaledVector(c, q * w);
          if (!doors.some(d => Math.hypot(d.x - p.x, d.z - p.z) < 2.5) && !World.lavaAt(s, p.x, p.z)) return p;
        }
        return null;
      };
      const o = new T.Object3D(), tone = new T.Color();
      for (const kind of KINDS) {
        const many = Math.round(count * kind.share);
        if (!many) continue;
        const mesh = new T.InstancedMesh(kind.geo, kind.mat, many);
        let used = 0;
        for (let n = 0; n < many; n++) {
          const p = spot();
          if (!p) continue;
          o.position.set(p.x, p.y - 0.02, p.z); o.rotation.y = rnd() * 6.3; o.scale.setScalar(kind.lo + rnd() * (kind.hi - kind.lo)); o.updateMatrix();
          mesh.setMatrixAt(used, o.matrix);
          mesh.setColorAt(used, tone.set(kind.colors[Math.floor(rnd() * kind.colors.length)]).multiplyScalar(0.85 + rnd() * 0.3));
          used++;
        }
        mesh.count = used; mesh.computeBoundingSphere(); mesh.receiveShadow = true;
        mesh.userData.sky = true; // 항해일지 그림에는 넣지 않는다
        mesh.userData.flower = kind.geo === bloom;
        group.add(mesh);
      }
      return group;
    };

    // 창살이 비치는 네 칸짜리 빛
    const pane = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      // 흐림(filter)이 없는 브라우저에서도 부드럽게 보이도록 겹쳐 그린다
      g.fillStyle = 'rgba(255,190,102,.3)';
      for (const x of [18, 68]) for (const y of [14, 66]) for (let r = 0; r < 5; r++) g.fillRect(x + r, y + r, 42 - r * 2, 46 - r * 2);
      g.globalCompositeOperation = 'destination-in';
      const k = g.createLinearGradient(0, 0, 0, 128); k.addColorStop(0, 'rgba(0,0,0,.95)'); k.addColorStop(1, 'rgba(0,0,0,.25)');
      g.fillStyle = k; g.fillRect(0, 0, 128, 128);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      return t;
    })();
    const light = new T.MeshBasicMaterial({ map: pane, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    // 창 하나마다 바깥 땅 위에 사다리꼴로 편다. 섬마다 한 덩어리로 그린다
    const spill = (s, i) => {
      const list = panes.filter(w => w.i === i);
      if (!list.length) return null;
      const pos = [], uv = [], index = [], COLS = 4, ROWS = 8, LEN = 3.2;
      for (const w of list) {
        const first = pos.length / 3;
        for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
          const u = c / COLS, t = r / ROWS, wide = w.width * (1 + t * 0.9), d = 0.15 + t * LEN;
          const x = w.x + w.nx * d + w.nz * (u - 0.5) * wide, z = w.z + w.nz * d - w.nx * (u - 0.5) * wide;
          pos.push(x, World.ground(s, x, z) + 0.07, z); uv.push(u, 1 - t);
        }
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const p = first + r * (COLS + 1) + c, q = p + COLS + 1;
          index.push(p, q, p + 1, p + 1, q, q + 1);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(index);
      const mesh = new T.Mesh(g, light);
      mesh.userData.sky = true;
      root.add(mesh);
      return mesh;
    };

    const grass = new Map(), spills = new Map();
    let cover = 0;
    // eye: 배나 뱃사공, has: 설정에서 켠 효과인지
    return (eye, dt, { snowing, night, has, able }) => {
      cover = settle(cover, snowing, dt);
      const white = has('snow') && able ? cover : 0; // 화면 효과를 못 쓰는 기기에서는 땅에도 눈이 없다
      FX.SNOW.uSnow.value = white;
      for (const k of KINDS) k.mat.emissiveIntensity = white * 0.55 * (1 - night * 0.85);
      light.opacity = 0.34 * night;
      let made = false; // 한 화면에 한 섬만 심어 끊김을 줄인다
      World.ISLANDS.forEach((s, i) => {
        const near = Math.hypot(s.x - eye.x, s.z - eye.z) - s.r < NEAR;
        if (near && has('grass') && !grass.has(i) && !made) { grass.set(i, plant(s, i)); made = true; }
        const g = grass.get(i);
        if (g) {
          g.visible = near && has('grass');
          for (const m of g.children) if (m.userData.flower) m.visible = white < 0.4; // 눈에 덮인 꽃
        }
        if (near && has('pane') && night > 0.05 && !spills.has(i)) spills.set(i, spill(s, i));
        const p = spills.get(i);
        if (p) p.visible = near && has('pane') && night > 0.05;
      });
    };
  };
  return { create, settle };
})();
if (typeof module !== 'undefined') module.exports = Dressing;
