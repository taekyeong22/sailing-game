// 배가 지나간 물자국, 뱃전의 거품, 뱃머리에서 튀는 물방울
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
          vec2 q=w*1.15+vec2(n(w*.7+uT*.3),n(w*.7-uT*.25))*1.4;
          float a=abs(n(q+uT*vec2(.3,.1))*2.-1.), b=abs(n(q*2.4-uT*vec2(.1,.4))*2.-1.);
          float lace=1.-smoothstep(.05,.34,min(a,b));           // 방울이 얽힌 무늬
          float fine=n(w*5.+uT*1.5)*.6+n(w*11.-uT*2.)*.4;       // 잔 거품
          float churn=smoothstep(.75,.1,u+(n(w*1.6)-.5)*.35)*(1.-smoothstep(.1,.95,age)); // 가운데 소용돌이
          float arm=smoothstep(.55,.82,u)*smoothstep(1.,.88,u);  // 비스듬히 퍼지는 물결선
          arm*=smoothstep(.2,.7,n(vec2(age*34.,v.x*3.)+uT*.2)+.3);
          float body=churn*smoothstep(.45,.85,max(lace*.9,fine*1.2)+.28-age*1.1);
          float alpha=(body*.8+churn*lace*.4+churn*(1.-age)*.12+arm*(.55+.8*max(lace,fine))*(1.-age*.6))*(.35+.65*v.z);
          alpha*=smoothstep(0.,.2,v.z)*(1.-smoothstep(.7,1.,age))*(1.-smoothstep(uFog.x,uFog.y,dist));
          alpha*=smoothstep(0.,.025,age+.012);
          vec3 c=mix(mix(vec3(.48,.85,.85),vec3(1.),clamp(body+fine*.4,0.,1.)),vec3(.2,.27,.36),uNight);
          if(alpha<.02) discard; gl_FragColor=vec4(c,clamp(alpha,0.,.95));
          #include <colorspace_fragment>
        }`,
    });
    // 띠: 칸마다 가로 9점
    const ribbon = (rows, cols = 9) => {
      const g = new T.BufferGeometry(), pos = new Float32Array(rows * cols * 3), info = new Float32Array(rows * cols * 3), idx = [];
      for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) { const a = i * cols + j; idx.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1); }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aInfo', new T.BufferAttribute(info, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, material); m.frustumCulled = false; m.renderOrder = -1; m.userData.sky = true; // 비·물방울보다 먼저, 항해일지 그림에서는 뺀다
      scene.add(m);
      return { m, pos, info, cols };
    };
    const ROWS = 80, LIFE = 7;
    const trail = ribbon(ROWS), hull = [ribbon(16, 5), ribbon(16, 5)];
    const past = [];
    // 물방울
    const N = 360, sp = new Float32Array(N * 3), drops = [...Array(N)].map(() => ({ life: 0, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0 }));
    const dot = document.createElement('canvas'); dot.width = dot.height = 32;
    { const g = dot.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.55, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(sp, 3));
    const points = new T.Points(pg, new T.PointsMaterial({ map: new T.CanvasTexture(dot), size: 0.28, transparent: true, depthWrite: false, opacity: 0.95 }));
    points.frustumCulled = false; scene.add(points);
    let di = 0, owed = 0, since = 0;
    const emit = d => { Object.assign(drops[di++ % N], d); };

    return {
      update(t, dt, boat, amp, night, moving) {
        uniforms.uT.value = t; uniforms.uNight.value = night; points.material.color.setScalar(1 - night * 0.55);
        const sn = Math.sin(boat.heading), cs = Math.cos(boat.heading), fast = moving ? clamp(boat.speed / 11, 0, 1) : 0;
        const at = (x, z) => [boat.x + x * cs + z * sn, boat.z - x * sn + z * cs];
        const water = (x, z) => Sim.waveHeight(x, z, t, amp);
        const put = (r, i, j, x, z, u, age, power, up = 0.12) => { const k = (i * r.cols + j) * 3; r.pos[k] = x; r.pos[k + 1] = water(x, z) + up; r.pos[k + 2] = z; r.info[k] = u; r.info[k + 1] = age; r.info[k + 2] = power; };
        const flush = r => { r.m.geometry.attributes.position.needsUpdate = true; r.m.geometry.attributes.aInfo.needsUpdate = true; };

        // 지나간 자리
        const [sx, sz] = at(0, -3.9), last = past[0];
        since += dt;
        if (last && Math.hypot(sx - last.x, sz - last.z) > 8) past.length = 0;
        if (!past.length || since > LIFE / ROWS) { past.unshift({ x: sx, z: sz, cs, sn, born: t, power: fast }); since = 0; if (past.length > ROWS) past.pop(); }
        const line = [{ x: sx, z: sz, cs, sn, born: t, power: fast }, ...past];
        for (let i = 0; i < ROWS; i++) {
          const p = line[Math.min(i, line.length - 1)], age = clamp((t - p.born) / LIFE, 0, 1), half = 1.7 + age * 11;
          for (let j = 0; j < 9; j++) { const u = j / 4 - 1; put(trail, i, j, p.x + u * half * p.cs, p.z - u * half * p.sn, u, i < line.length ? age : 1, p.power); }
        }
        flush(trail);

        // 뱃전을 따라 생기는 거품
        const SIDE = [[5.0, 0.15], [4.4, 0.75], [3.4, 1.2], [2, 1.7], [0.2, 1.95], [-1.6, 1.85], [-3.2, 1.55], [-4.2, 1.2]];
        hull.forEach((r, s) => {
          const k = s ? -1 : 1;
          for (let i = 0; i < 16; i++) {
            const f = i / 15 * (SIDE.length - 1), a = SIDE[Math.floor(f)], b = SIDE[Math.min(SIDE.length - 1, Math.ceil(f))], m = f - Math.floor(f);
            const z = a[0] + (b[0] - a[0]) * m, w = a[1] + (b[1] - a[1]) * m, spread = 0.35 + fast * (0.4 + i / 15 * 1.5);
            for (let j = 0; j < 5; j++) { const o = j / 4, [x, zz] = at(k * (w - 0.1 + o * spread), z - o * fast * 0.9); put(r, i, j, x, zz, o * 0.62, 0.02 + i / 15 * 0.28 + o * 0.1, (0.25 + fast * 0.75) * (1 - o * 0.55), 0.15); }
          }
          flush(r);
        });

        // 물방울: 뱃머리에서 양옆으로, 빠를수록 많이
        owed += (fast > 0.12 ? fast * fast * 230 : 0) * dt;
        const slap = 0.7 + 0.5 * Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 1.4) * 2);
        while (owed >= 1) {
          owed -= 1;
          const k = Math.random() < 0.5 ? -1 : 1, back = Math.random() ** 2 * 3, [x, z] = at(k * (0.35 + back * 0.4 + Math.random() * 0.2), 4.7 - back);
          const out = k * (1 + Math.random() * 2.4) * fast * slap, ahead = boat.speed * (0.45 + Math.random() * 0.3);
          emit({ life: 0.5 + Math.random() * 0.5, x, y: water(x, z) + 0.2, z, vx: out * cs + ahead * sn, vz: -out * sn + ahead * cs, vy: (1.2 + Math.random() * 3.2) * fast * slap });
        }
        drops.forEach((d, i) => {
          if (d.life > 0) { d.life -= dt; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; }
          const on = d.life > 0 && d.y > water(d.x, d.z) - 0.1;
          sp[i * 3] = on ? d.x : 0; sp[i * 3 + 1] = on ? d.y : -99; sp[i * 3 + 2] = on ? d.z : 0;
        });
        pg.attributes.position.needsUpdate = true;
      },
    };
  };
  return { create };
})();
