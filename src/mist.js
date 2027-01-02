// 먼 섬을 감싸는 안개 덩어리. 실제 물체라서 물에도 함께 비친다.
// 덩어리가 많아도 한 번에 그린다. 색이 모두 같아 겹치는 순서는 상관없다.
const Mist = (() => {
  const PER = 11, TILES = 4, W = 256, H = 128;
  // 섬 하나를 감싸는 덩어리의 높이 (섬 높이에 대한 비율)
  const UPS = [0.08, 0.2, 0.12, 0.42, 0.06, 0.3, 0.16, 0.55, 0.1, 0.36, 0.24];

  // 부드러운 뭉게 무늬 네 가지를 한 장에 나란히 그린다. 씨앗으로 늘 같은 모양이 나온다
  const atlas = () => {
    const c = document.createElement('canvas'); c.width = W * TILES; c.height = H;
    const g = c.getContext('2d');
    [3, 11, 29, 71].forEach((seed, t) => {
      let s = seed;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 46; i++) {
        const r = 14 + rnd() * 30, x = t * W + r + rnd() * (W - r * 2), y = Math.max(r, Math.min(H - r, 70 + (rnd() - 0.5) * 70));
        const k = g.createRadialGradient(x, y, 0, x, y, r);
        k.addColorStop(0, 'rgba(255,255,255,.72)'); k.addColorStop(0.6, 'rgba(255,255,255,.34)'); k.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    });
    return new THREE.CanvasTexture(c);
  };

  const create = (scene, islands) => {
    const T = THREE, quad = new T.PlaneGeometry(1, 1), geo = new T.InstancedBufferGeometry();
    geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
    const n = islands.length * PER;
    const attr = (name, size) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(T.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
    const at = attr('at', 3), size = attr('size', 2), look = attr('look', 2); // look: 무늬 번호, 짙기
    const color = new T.Color(), white = new T.Color(1, 1, 1);
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { map: { value: atlas() }, color: { value: color } },
      vertexShader: `attribute vec3 at; attribute vec2 size, look; varying vec2 v; varying float a;
        void main(){ vec4 p=modelViewMatrix*vec4(at,1.); p.xy+=position.xy*size; gl_Position=projectionMatrix*p;
          v=vec2((uv.x+look.x)/${TILES}.,uv.y); a=look.y; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 color; varying vec2 v; varying float a;
        void main(){ gl_FragColor=vec4(color,texture2D(map,v).a*a);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
    mesh.userData.sky = true; // 항해일지 그림에는 안개를 넣지 않는다
    mesh.renderOrder = -1; // 유리병 빛줄기와 비보다 먼저 그린다

    const all = islands.map((s, i) => {
      const h = Math.max(24, s.h || 0);
      return {
        s,
        list: Array.from({ length: PER }, (_, k) => {
          const a = k * 2.4 + i, far = s.r * (0.25 + 0.85 * ((k * 7) % PER) / (PER - 1));
          return {
            x: s.x + Math.sin(a) * far, y: h * UPS[k] + 2, z: s.z + Math.cos(a) * far,
            w: s.r * (1.7 + (k % 3) * 0.45), h: Math.max(20, h * (0.8 + (k % 2) * 0.3)),
            tile: (i + k) % TILES, drift: k * 1.7 + i, peak: 0.78 + (k % 3) * 0.1,
          };
        }),
      };
    });

    // eye: 보는 사람, fog: 하늘 끝 색과 보이는 거리, thick: 날씨 안개(0~1), on: 설정의 '먼 안개'
    return (t, eye, fog, thick, on) => {
      let used = 0;
      if (on && thick < 0.99) {
        // 밤에는 하늘 색이 어두워 안개도 함께 어두워진다
        color.copy(fog.color).lerp(white, 0.65 * Math.max(fog.color.r, fog.color.g, fog.color.b));
        for (const { s, list } of all) {
          const d = Math.hypot(s.x - eye.x, s.z - eye.z) - s.r, k = Math.max(0, Math.min(1, (d - 110) / 330));
          if (k <= 0.01 || d >= fog.far) continue; // 가까운 섬은 또렷하게, 날씨에 가린 섬은 그리지 않는다
          const dense = k * k * (3 - 2 * k) * (1 - thick) * Math.min(1, (fog.far - d) / 250); // 먼 끝에서는 서서히 옅어진다
          for (const p of list) {
            at.setXYZ(used, p.x + Math.sin(t * 0.05 + p.drift) * s.r * 0.18, p.y, p.z + Math.cos(t * 0.04 + p.drift) * s.r * 0.18);
            size.setXY(used, p.w, p.h); look.setXY(used, p.tile, p.peak * dense); used++;
          }
        }
      }
      geo.instanceCount = used; mesh.visible = used > 0;
      for (const a of [at, size, look]) a.needsUpdate = true;
    };
  };
  return { create };
})();
