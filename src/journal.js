// 책 모양 항해일지: 섬, 유리병, 물고기, 친구, 보물을 그림과 함께 모아 본다
const Journal = (() => {
  // 물고기 그림 (SVG). dim이면 아직 못 잡은 그림자.
  const fishSvg = (name, dim) => {
    const [color, shape, mark] = Fishing.LOOK[name], c = dim ? '#cbbd99' : color;
    const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff"/><circle cx="${x + 1}" cy="${y}" r="2.4" fill="#222"/>`;
    const tail = (x, y, k = 1) => `<path d="M${x} ${y}L${x - 20 * k} ${y - 15 * k}L${x - 15 * k} ${y}L${x - 20 * k} ${y + 15 * k}Z" fill="${c}"/>`;
    const body = (rx, ry) => `<ellipse cx="54" cy="35" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="56" cy="${35 + ry * 0.45}" rx="${rx * 0.7}" ry="${ry * 0.4}" fill="#fff" opacity=".35"/>`;
    const arm = (d, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    const SHAPES = {
      n: () => tail(28, 35) + `<path d="M42 20Q56 6 70 20Z" fill="${c}"/>` + body(30, 17) + eye(72, 31),
      long: () => tail(22, 35, 0.8) + body(36, 10) + eye(78, 33),
      ribbon: () => `<path d="M8 46Q30 20 50 36T92 30L90 41Q68 50 50 44T8 46Z" fill="${c}"/>` + eye(83, 34),
      flat: () => tail(26, 35, 0.8) + body(32, 22) + eye(68, 28) + eye(78, 36),
      round: () => tail(32, 35, 0.7) + body(25, 24) + eye(66, 28),
      sun: () => `<path d="M46 14L56 0L62 16ZM46 56L56 70L62 54Z" fill="${c}"/>` + body(24, 23) + eye(66, 30),
      shark: () => tail(24, 35) + `<path d="M46 22L58 4L66 22Z" fill="${c}"/>` + body(38, 16) + eye(80, 32),
      squid: () => `<path d="M92 35L62 14L48 24V46L62 56Z" fill="${c}"/>` + [24, 30, 36, 42, 47].map(y => arm(`M50 ${y}Q30 ${y - 6} 12 ${y + (y - 35) * 0.5}`, 4)).join('') + eye(56, 32),
      octo: () => `<ellipse cx="50" cy="26" rx="22" ry="21" fill="${c}"/>` + [22, 36, 50, 64, 78].map(x => arm(`M${30 + (x - 22) * 0.7} 40Q${x - 8} 56 ${x} 64`, 7)).join('') + eye(42, 28) + eye(58, 28),
      crab: () => [-1, 1].map(k => [0, 1, 2].map(i => arm(`M${50 + k * 16} ${38 + i * 6}L${50 + k * 36} ${42 + i * 9}`, 4)).join('') + arm(`M${50 + k * 18} 32L${50 + k * 30} 22`, 5) + `<circle cx="${50 + k * 33}" cy="20" r="9" fill="${c}"/>`).join('') + `<ellipse cx="50" cy="40" rx="24" ry="16" fill="${c}"/>` + eye(43, 32) + eye(57, 32),
      horse: () => `<path d="M54 10Q72 14 68 26L84 30V37L66 36Q76 56 56 60Q42 62 46 50Q50 44 56 50Q64 48 56 38Q40 28 44 18Z" fill="${c}"/>` + eye(60, 20),
      jelly: () => `<path d="M24 36Q26 6 50 6T76 36Z" fill="${c}"/>` + [32, 44, 56, 68].map(x => arm(`M${x} 36q-7 9 0 17t0 15`, 4)).join('') + eye(42, 26) + eye(58, 26),
      ray: () => `<path d="M92 35Q64 4 40 8L48 35L40 62Q64 66 92 35Z" fill="${c}"/>` + arm('M48 35L6 40', 4) + eye(74, 30) + eye(74, 41),
      boot: () => `<path d="M36 8H60V42Q82 44 82 56V62H36Z" fill="${c}"/>` + (dim ? '' : '<path d="M36 58H82" stroke="#2c241d" stroke-width="7"/>'),
    };
    let s = SHAPES[shape]();
    if (!dim && mark === 'stripe') s += [38, 48, 58].map(x => `<path d="M${x} 21q5 6 0 12" stroke="#2f5570" stroke-width="3" fill="none"/>`).join('');
    if (!dim && mark === 'dot') s += [[42, 30], [52, 40], [60, 26], [46, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${shape === 'shark' ? '#e8f4ff' : '#000'}" opacity=".45"/>`).join('');
    if (!dim && mark === 'band') s += '<path d="M28 35H70" stroke="#ffd54a" stroke-width="3"/>';
    return `<svg viewBox="0 0 100 70" aria-hidden="true">${s}</svg>`;
  };
  const BOTTLE = '<svg viewBox="0 0 46 70" aria-hidden="true"><rect x="17" y="2" width="12" height="9" fill="#8a5a34"/><path d="M17 11h12v10q11 6 11 16v26q0 5-5 5H11q-5 0-5-5V37q0-10 11-16z" fill="#5fc9a8" opacity=".75"/><rect x="14" y="36" width="18" height="22" rx="2" fill="#fbf0d6"/></svg>';

  // ---------- 섬 그림 ----------
  let world = null;
  const pics = {};
  // 시간과 날씨에 상관없이 밝은 낮 모습으로 한 번씩 찍어 둔다
  const islandPictures = want => {
    const todo = want.filter(i => !pics[i]);
    if (!todo.length || !world) return pics;
    const T = THREE, { gl, scene, hide, lights: [hemi, sun] } = world;
    const was = { fog: scene.fog, bg: scene.background, hemi: hemi.intensity, hc: hemi.color.clone(), gc: hemi.groundColor.clone(), sun: sun.intensity, sc: sun.color.clone(), sp: sun.position.clone(), view: gl.getViewport(new T.Vector4()), shadow: gl.shadowMap.autoUpdate };
    const shown = [], hidden = [];
    let water;
    try {
      scene.traverse(o => {
        const off = hide.includes(o) || o.isPoints || o.isLineSegments || o.userData.sky || o.userData.nightOnly; // 낮 사진에는 밤 풍경을 담지 않는다
        if (off && o.visible) { o.visible = false; hidden.push(o); }
        else if (!off && o.isMesh && !o.visible) { o.visible = true; shown.push(o); }
      });
      water = new T.Mesh(new T.CircleGeometry(2600, 32), new T.MeshBasicMaterial({ color: 0x3fa9b8 }));
      water.rotation.x = -Math.PI / 2; scene.add(water);
      scene.fog = null; scene.background = new T.Color(0xbfe4ee); gl.shadowMap.autoUpdate = false;
      hemi.intensity = 1.6; hemi.color.set(0xffffff); hemi.groundColor.set(0x3f6f78); sun.intensity = 2; sun.color.set(0xffffff); sun.position.set(sun.target.position.x + 20, 40, sun.target.position.z + 15);
      const c = new T.PerspectiveCamera(30, 220 / 150, 1, 3000), out = document.createElement('canvas'), x = out.getContext('2d'), ratio = gl.getPixelRatio();
      out.width = 220; out.height = 150;
      gl.setViewport(0, 0, 220, 150);
      for (const i of todo) {
        const s = World.ISLANDS[i], d = s.r * 3.6;
        c.position.set(s.x + d * 0.55, d * 0.5, s.z - d * 0.75); c.lookAt(s.x, 6, s.z);
        gl.render(scene, c);
        // 화면 왼쪽 아래 구석을 같은 차례에 바로 옮겨 담는다
        x.drawImage(gl.domElement, 0, gl.domElement.height - 150 * ratio, 220 * ratio, 150 * ratio, 0, 0, 220, 150);
        pics[i] = out.toDataURL();
      }
    } catch {} finally {
      if (water) { scene.remove(water); water.geometry.dispose(); water.material.dispose(); }
      shown.forEach(o => { o.visible = false; }); hidden.forEach(o => { o.visible = true; });
      scene.fog = was.fog; scene.background = was.bg; gl.setViewport(was.view); gl.shadowMap.autoUpdate = was.shadow;
      hemi.intensity = was.hemi; hemi.color.copy(was.hc); hemi.groundColor.copy(was.gc); sun.intensity = was.sun; sun.color.copy(was.sc); sun.position.copy(was.sp);
    }
    return pics;
  };

  // ---------- 쪽 ----------
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const art = html => { const e = el('div'); e.innerHTML = html; return e.firstChild; };
  const img = src => { const e = el('img'); e.src = src; e.alt = ''; return e; };
  const card = (pic, name, text, dim) => { const e = el('div', dim ? 'card dim' : 'card'); e.append(pic, el('b', '', name), el('small', '', text)); return e; };
  const unknown = () => el('div', 'none', '?');
  const PAGES = {
    isl: st => {
      const p = islandPictures(st.isl), left = World.ISLANDS.filter(s => !st.isl.includes(s.i));
      return [`섬 ${st.isl.length} / ${World.ISLANDS.length}`, '', [
        ...st.isl.map(i => card(p[i] ? img(p[i]) : unknown(), World.ISLANDS[i].name, World.ISLANDS[i].text)),
        ...left.map(() => card(unknown(), '아직 못 찾은 섬', '', true))]];
    },
    bot: st => {
      const left = World.BOTTLES.length - st.bot.length;
      return [`유리병 ${st.bot.length} / ${World.BOTTLES.length}`, 'one', [
        // 이어지는 이야기는 처음 주운 자리에 모아 순서대로 보여 준다
        ...[...st.bot].sort((a, b) => { const at = i => { const s = World.BOTTLES[i].series; return st.bot.findIndex(k => (s ? World.BOTTLES[k].series === s : k === i)); }; return at(a) - at(b) || World.BOTTLES[a].part - World.BOTTLES[b].part; }).map(i => { const n = st.bot.indexOf(i), e = el('div', 'card letter'), t = el('div'); t.append(el('b', '', `${n + 1}번째 병`), el('small', '', World.BOTTLES[i].text)); e.append(art(BOTTLE), t); return e; }),
        ...(left ? [card(unknown(), `아직 못 주운 병 ${left}개`, '물 위로 솟은 빛줄기를 찾아보세요.', true)] : [])]];
    },
    fish: st => [`물고기 ${Fishing.FISH.filter(([n]) => st.fish[n]).length} / ${Fishing.FISH.length}`, 'three', Fishing.FISH.map(([n]) => {
      const got = st.fish[n];
      return card(art(fishSvg(n, !got)), got ? n : '???', got ? `${got.n}마리 · 최대 ${got.best}cm` : '', !got);
    })],
    gem: st => [`보물 ${st.gem.length} / ${Secrets.ITEMS.length}`, 'three', Secrets.ITEMS.map(([name, place], i) => {
      const got = st.gem.includes(i);
      return card(art(Secrets.icon(i, !got)), got ? name : '???', got ? `${World.ISLANDS[i].name} · ${place}` : World.ISLANDS[i].name, !got);
    })],
    pal: st => {
      const p = Animals.pictures(st.pals);
      return [`친구들 ${st.pals.length} / ${Animals.LIST.length}`, 'three', Animals.LIST.map(([, name, face], i) => st.pals.includes(i)
        ? card(p[i] ? img(p[i]) : el('div', 'none', face), name, st.pal === i ? '지금 함께' : '')
        : card(unknown(), '미발견', '', true))];
    },
  };
  let tab = 'isl', state = null;
  const draw = () => {
    const [title, layout, cards] = PAGES[tab](state), pages = document.getElementById('pages');
    document.getElementById('pageT').textContent = title;
    pages.className = layout; pages.replaceChildren(...cards); pages.scrollTop = 0;
    for (const b of document.querySelectorAll('#tabs button')) b.setAttribute('aria-selected', b.dataset.t === tab);
  };
  return {
    fishSvg,
    setup(w) { world = w; for (const b of document.querySelectorAll('#tabs button')) b.onclick = () => { tab = b.dataset.t; draw(); }; },
    open(t, st) { tab = t || tab; state = st; draw(); },
  };
})();
if (typeof module !== 'undefined') module.exports = Journal;
