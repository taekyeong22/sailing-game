// 바다에 뜬 것과 배가 부딪히기: 겹침 계산, 튕김, 흔들림, 물보라
const Bump = (() => {
  // 배를 앞뒤로 놓은 원 세 개: [뱃머리 쪽 거리, 반지름]
  const HULL = [[-2.7, 1.5], [0.2, 1.9], [3.1, 1.3]];
  // at 의 heading 을 따라 parts([앞뒤 거리, 반지름])를 놓는다
  const circles = (at, heading, parts) => parts.map(([d, r]) => ({ x: at.x + Math.sin(heading) * d, z: at.z + Math.cos(heading) * d, r }));
  // 가장 깊이 겹친 곳. nx, nz 는 배가 밀려날 방향. 안 겹치면 null
  const hit = (boat, solid) => {
    let best = null;
    for (const a of circles(boat, boat.heading, HULL)) for (const b of solid) {
      const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), depth = a.r + b.r - d;
      if (depth > 0 && (!best || depth > best.depth)) best = { depth, nx: d > 0.01 ? dx / d : -Math.sin(boat.heading), nz: d > 0.01 ? dz / d : -Math.cos(boat.heading), x: a.x - (d > 0.01 ? dx / d : 0) * a.r, z: a.z - (d > 0.01 ? dz / d : 0) * a.r };
    }
    return best;
  };
  // share 만큼 배가 비켜나고, 나머지는 상대가 밀려난다(반환값). 세게 부딪히면 튕겨 나간다.
  const create = () => {
    const s = { vx: 0, vz: 0, jolt: 0, t: 0, cool: 0, gap: 9 };
    s.stop = () => { s.vx = s.vz = s.jolt = 0; };
    s.resolve = (boat, c, share) => {
      boat.x += c.nx * c.depth * share; boat.z += c.nz * c.depth * share;
      const closing = -(Math.sin(boat.heading) * c.nx + Math.cos(boat.heading) * c.nz) * boat.speed; // 다가간 빠르기
      const power = Math.max(0, Math.min(1, closing / 10));
      // 천천히 닿거나 계속 붙어 있을 때는 떼어 놓기만 한다. 떠 있는 것이 다가와 닿는 것도 마찬가지다
      const fresh = s.cool <= 0 && s.gap > 0.4 && closing > 1.2; s.gap = 0;
      if (closing > 0) boat.speed *= 0.3;
      if (fresh) { const k = 3 + power * 6; s.vx = c.nx * k; s.vz = c.nz * k; s.jolt = 0.08 + power * 0.14; s.t = 0; s.cool = 1.2; }
      return { fresh, power, push: { x: -c.nx * c.depth * (1 - share), z: -c.nz * c.depth * (1 - share) } };
    };
    // 튕김과 흔들림을 진행한다. 반환값은 배를 기울일 각
    s.step = (boat, dt) => {
      const k = Math.exp(-dt * 3);
      boat.x += s.vx * dt; boat.z += s.vz * dt; s.vx *= k; s.vz *= k; s.jolt *= Math.exp(-dt * 1.8); s.t += dt; s.cool -= dt; s.gap += dt;
      return Math.sin(s.t * 11) * s.jolt;
    };
    return s;
  };
  // 부딪힌 자리에서 튀는 물방울
  const makeSpray = scene => {
    const T = THREE, N = 90, pos = new Float32Array(N * 3).fill(-99), vel = [...Array(N)].map(() => [0, 0, 0]);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 14, 0, 7); c.fill();
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xf2faff, size: 0.34, map: new T.CanvasTexture(cv), alphaTest: 0.5, transparent: true, depthWrite: false }));
    pts.frustumCulled = false; pts.visible = false; scene.add(pts);
    let life = 0;
    return {
      burst(x, y, z, power) {
        for (let i = 0; i < N; i++) {
          const a = Math.random() * Math.PI * 2, v = 0.5 + Math.random() * (1.5 + power * 2);
          pos.set([x, y + 0.2, z], i * 3); vel[i] = [Math.cos(a) * v, 3 + Math.random() * (4 + power * 3), Math.sin(a) * v];
        }
        life = 1; pts.visible = true;
      },
      step(dt) {
        if (life <= 0) return;
        life -= dt; pts.visible = life > 0;
        for (let i = 0; i < N; i++) { const v = vel[i]; v[1] -= 16 * dt; pos[i * 3] += v[0] * dt; pos[i * 3 + 1] += v[1] * dt; pos[i * 3 + 2] += v[2] * dt; }
        geo.attributes.position.needsUpdate = true;
      },
    };
  };
  return { HULL, circles, hit, create, makeSpray };
})();
if (typeof module !== 'undefined') module.exports = Bump;
