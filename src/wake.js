// 배가 지나간 자리의 잔물결
const Wake = (() => {
  const create = (scene, fog) => {
    const T = THREE, { clamp } = Sim;
    const uniforms = { uT: { value: 0 }, uNight: { value: 0 }, uFog: fog };
    const material = new T.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: `attribute vec3 aInfo; varying vec3 v; varying vec2 w; varying float dist;
        void main(){ v=aInfo; w=position.xz; dist=distance(position,cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      // v: 가로(-1..1), 나이(0..1), 세기
      fragmentShader: `uniform float uT,uNight; uniform vec2 uFog; varying vec3 v; varying vec2 w; varying float dist;
        float h(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x*43.); }
        float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){
          float u=abs(v.x), age=v.y;
          float wob=n(w*.8+uT*.35)-.5;
          // 비스듬히 퍼지는 가는 물결과 그 안쪽의 잔주름
          float arm=smoothstep(.13,.0,abs(u-.82+wob*.09));
          float arm2=smoothstep(.09,.0,abs(u-.52+wob*.14))*.55;
          float rings=smoothstep(.55,.95,sin((age*95.-u*9.)+wob*5.-uT*2.))*smoothstep(.95,.2,u);
          float fine=n(w*5.+uT*1.5)*.6+n(w*11.-uT*2.)*.4;
          float near=smoothstep(.55,.05,u)*(1.-smoothstep(.0,.3,age))*smoothstep(.45,.75,fine); // 배 바로 뒤의 옅은 거품
          float alpha=((arm+arm2*.6)*.3*(1.-age)+rings*.05*(1.-age)+near*.3);
          alpha*=smoothstep(0.,.2,v.z)*(1.-smoothstep(.7,1.,age))*(1.-smoothstep(uFog.x,uFog.y,dist))*smoothstep(0.,.025,age+.012);
          vec3 c=mix(mix(vec3(.45,.68,.86),vec3(1.),clamp(near+fine*.35,0.,1.)),vec3(.2,.27,.36),uNight);
          if(alpha<.02) discard; gl_FragColor=vec4(c,clamp(alpha,0.,.95));
          #include <colorspace_fragment>
        }`,
    });
    // 띠: 칸마다 가로 9점
    const ribbon = (rows, cols = 9) => {
      const g = new T.BufferGeometry(), pos = new Float32Array(rows * cols * 3), info = new Float32Array(rows * cols * 3), idx = [];
      for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) { const a = i * cols + j; idx.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1); }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aInfo', new T.BufferAttribute(info, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, material); m.frustumCulled = false; m.renderOrder = -1; m.userData.sky = true; // 비보다 먼저, 항해일지 그림에서는 뺀다
      scene.add(m);
      return { m, pos, info, cols };
    };
    const ROWS = 80, LIFE = 7;
    const trail = ribbon(ROWS), hull = [ribbon(16, 5), ribbon(16, 5)];
    const past = [];
    let since = 0;
    return {
      update(t, dt, boat, amp, night, moving) {
        uniforms.uT.value = t; uniforms.uNight.value = night;
        const sn = Math.sin(boat.heading), cs = Math.cos(boat.heading), fast = moving ? clamp(boat.speed / 11, 0, 1) : 0;
        const at = (x, z) => [boat.x + x * cs + z * sn, boat.z - x * sn + z * cs];
        // 섬 가까이에서는 부서지는 파도까지 따라간다. 먼바다에서는 계산을 아낀다.
        const coast = World.ISLANDS.some(i => Math.hypot(boat.x - i.x, boat.z - i.z) < i.r * 1.4 + 130);
        // 화면의 파도는 배에서 30~80 떨어지면 잦아든다. 물자국도 똑같이 따라간다.
        const water = (x, z) => {
          const y = Sim.waveHeight(x, z, t, amp), far = Sim.smooth(30, 80, Math.hypot(x - boat.x, z - boat.z));
          return coast && far < 1 ? Sim.lerp(World.seaHeight(x, z, t, amp), y, far) : y;
        };
        const put = (r, i, j, x, z, u, age, power, up = 0.12, y = water(x, z)) => { const k = (i * r.cols + j) * 3; r.pos[k] = x; r.pos[k + 1] = y + up; r.pos[k + 2] = z; r.info[k] = u; r.info[k + 1] = age; r.info[k + 2] = power; };
        // 한 줄의 높이: 짝수 점만 재고 홀수 점은 양옆의 가운데 값
        const heights = (pts, f = water) => { const ys = pts.map(([x, z], j) => j % 2 ? 0 : f(x, z)); for (let j = 1; j < ys.length; j += 2) ys[j] = (ys[j - 1] + ys[j + 1]) / 2; return ys; };
        const flush = r => { r.m.geometry.attributes.position.needsUpdate = true; r.m.geometry.attributes.aInfo.needsUpdate = true; };

        // 지나간 자리
        const [sx, sz] = at(0, -3.9), last = past[0];
        since += dt;
        if (last && Math.hypot(sx - last.x, sz - last.z) > 8) past.length = 0;
        if (!past.length || since > LIFE / ROWS) { past.unshift({ x: sx, z: sz, cs, sn, born: t, power: fast }); since = 0; if (past.length > ROWS) past.pop(); }
        const line = [{ x: sx, z: sz, cs, sn, born: t, power: fast }, ...past];
        for (let i = 0; i < ROWS; i++) {
          const p = line[Math.min(i, line.length - 1)], age = clamp((t - p.born) / LIFE, 0, 1), half = 1.7 + age * 11;
          const pts = [...Array(9)].map((_, j) => [p.x + (j / 4 - 1) * half * p.cs, p.z - (j / 4 - 1) * half * p.sn]);
          const shown = i < line.length && age < 1, ys = heights(pts, shown ? water : (x, z) => Sim.waveHeight(x, z, t, amp));
          pts.forEach(([x, z], j) => put(trail, i, j, x, z, j / 4 - 1, i < line.length ? age : 1, p.power, undefined, ys[j]));
        }
        flush(trail);

        // 뱃전을 따라 생기는 거품
        const SIDE = [[5.0, 0.15], [4.4, 0.75], [3.4, 1.2], [2, 1.7], [0.2, 1.95], [-1.6, 1.85], [-3.2, 1.55], [-4.2, 1.2]];
        hull.forEach((r, s) => {
          const k = s ? -1 : 1;
          for (let i = 0; i < 16; i++) {
            const f = i / 15 * (SIDE.length - 1), a = SIDE[Math.floor(f)], b = SIDE[Math.min(SIDE.length - 1, Math.ceil(f))], m = f - Math.floor(f);
            const z = a[0] + (b[0] - a[0]) * m, w = a[1] + (b[1] - a[1]) * m, spread = 0.35 + fast * (0.4 + i / 15 * 1.5);
            const pts = [0, 1, 2, 3, 4].map(j => at(k * (w - 0.1 + j / 4 * spread), z - j / 4 * fast * 0.9)), ys = heights(pts);
            pts.forEach(([x, zz], j) => { const o = j / 4; put(r, i, j, x, zz, o * 0.62, 0.02 + i / 15 * 0.28 + o * 0.1, (0.25 + fast * 0.75) * (1 - o * 0.55), 0.15, ys[j]); });
          }
          flush(r);
        });
      },
    };
  };
  return { create };
})();
