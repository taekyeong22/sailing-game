// 랜덤 날씨와 한국 시간의 하루. 외부 서비스와 위치 정보를 쓰지 않는다.
const Weather = (() => {
  const EVERY = 15 * 60000;

  // [시작 시각(한국), 이름, 게임의 하루(0~1, 0.25 = 6시)]. 시간대마다 모습이 하나다.
  const PHASES = [[0, '밤', 0], [4, '새벽', 0.235], [7, '아침', 0.31], [11, '낮', 0.5], [17, '노을', 0.745], [19, '밤', 0]];
  const phase = d => { const h = (d.getUTCHours() + 9) % 24, [, name, day] = PHASES.filter(p => p[0] <= h).pop(); return { name, day }; };
  const dayOf = d => phase(d).day;

  const L = (label, cloud = 0, rough = 0, fall = null, fog = 0) => ({ label, cloud, rough, fall, fog });
  // [날씨, 나올 비율]
  const LOOKS = [[L('맑음'), 50], [L('흐림', 0.65, 0.2), 18], [L('비', 0.85, 0.6, 'rain'), 14], [L('눈', 0.6, 0.1, 'snow'), 9], [L('안개', 0.7, 0, null, 1), 9]];
  const pick = r => {
    let left = r * LOOKS.reduce((n, l) => n + l[1], 0);
    return (LOOKS.find(l => (left -= l[1]) < 0) || LOOKS[0])[0];
  };

  // 켤 때 하나를 고르고 15분마다 다시 고른다. 화면이 가려져 있던 동안의 것은 돌아올 때 바뀐다.
  const create = onChange => {
    let at = Date.now();
    const roll = () => { at = Date.now(); onChange(pick(Math.random())); };
    const tick = () => { if (!document.hidden && Date.now() - at >= EVERY) roll(); };
    setInterval(tick, 15000); document.addEventListener('visibilitychange', tick);
    roll();
  };

  // 비와 눈. center 둘레 50m 상자 안에서 떨어진다.
  const makeFall = scene => {
    const T = THREE, W = 50, H = 24, kinds = {};
    const dot = document.createElement('canvas'); dot.width = dot.height = 32;
    const g = dot.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill();
    // 위치는 한 번만 보내고 움직임은 그래픽 칩이 계산한다. 매 화면 다시 보내면 휴대폰이 멈칫할 수 있다.
    const make = (kind, n) => {
      const rain = kind === 'rain', per = rain ? 2 : 1, pos = new Float32Array(n * per * 3), extra = new Float32Array(n * per);
      for (let i = 0; i < n; i++) {
        const x = (Math.random() - 0.5) * W, y = Math.random() * H, z = (Math.random() - 0.5) * W;
        // 비는 두 점이 빗줄기 하나: extra 는 윗점의 높이. 눈은 extra 가 좌우로 흔들리는 박자.
        if (rain) { pos.set([x, y, z, x + 0.12, y, z], i * 6); extra[i * 2 + 1] = 1.1; }
        else { pos.set([x, y, z], i * 3); extra[i] = i; }
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('extra', new T.BufferAttribute(extra, 1));
      const mat = rain ? new T.LineBasicMaterial({ color: 0xd6e6f2, transparent: true, opacity: 0.5, depthWrite: false })
        : new T.PointsMaterial({ color: 0xffffff, size: 0.32, map: new T.CanvasTexture(dot), transparent: true, opacity: 0.95, depthWrite: false });
      const U = { uFall: { value: 0 }, uSway: { value: 0 } };
      mat.onBeforeCompile = s => {
        Object.assign(s.uniforms, U);
        s.vertexShader = 'attribute float extra; uniform float uFall, uSway;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          transformed.y = mod(transformed.y - uFall, ${H.toFixed(1)});
          ${rain ? 'transformed.y += extra;' : 'transformed.x -= cos(uSway + extra) * 0.46;'}`);
      };
      mat.customProgramCacheKey = () => 'fall-' + kind;
      const mesh = rain ? new T.LineSegments(geo, mat) : new T.Points(geo, mat);
      mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
      return { mesh, U, fallen: 0 };
    };
    return (kind, center, dt, t) => {
      for (const k in kinds) kinds[k].mesh.visible = k === kind;
      if (!kind) return;
      const f = kinds[kind] || (kinds[kind] = make(kind, kind === 'rain' ? 1100 : 800));
      f.mesh.visible = true; f.mesh.position.set(center.x, 0, center.z);
      f.fallen = (f.fallen + (kind === 'rain' ? 26 : 2.6) * dt) % H;
      f.U.uFall.value = f.fallen; f.U.uSway.value = (t * 1.3) % (Math.PI * 2);
    };
  };

  return { PHASES, LOOKS, phase, dayOf, pick, create, makeFall };
})();
if (typeof module !== 'undefined') module.exports = Weather;
