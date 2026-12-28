// 다른 뱃사람과 주고받는 유리병 편지. 저장소는 구글 시트(apps-script/Code.gs)다.
const Letters = (() => {
  // 배포한 Apps Script 웹 앱 주소(…/exec). 비어 있으면 연습 모드로, 편지가 이 브라우저에만 남는다.
  const URL_ = '';
  const MAX = 100, RANGE = 590;

  const clean = t => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX);
  const valid = l => !!l && typeof l.id === 'string' && l.id !== '' && Number.isFinite(l.x) && Number.isFinite(l.z) && clean(l.text) !== '';
  // 바다에 띄울 편지: 내가 쓴 것과 이미 주운 것은 뺀다.
  const afloat = (list, mine, got) => (Array.isArray(list) ? list : []).filter(valid).filter(l => !mine.includes(l.id) && !got.some(g => g.id === l.id));
  const spot = (x, z) => { const d = Math.hypot(x, z), k = d > RANGE ? RANGE / d : 1; return { x: Math.round(x * k), z: Math.round(z * k) }; };

  const create = (url, http) => {
    const call = async options => {
      const res = await http(url, options);
      const data = await res.json();
      if (!data || !data.ok) throw new Error((data && data.error) || 'bad');
      return data;
    };
    // Content-Type을 지정하지 않아야 브라우저가 사전 요청 없이 보낸다.
    const post = body => call({ method: 'POST', body: JSON.stringify(body) });
    return {
      list: async () => (await call()).letters,
      send: async (text, x, z) => (await post({ action: 'add', text: clean(text), ...spot(x, z) })).id,
      report: id => post({ action: 'report', id }),
    };
  };

  // 연습 모드: 서버 대신 저장 공간(localStorage 모양)을 쓴다. 저장이 막혀 있으면 창을 닫기 전까지만 남는다.
  const practiceBox = store => {
    const KEY = 'dotdanbae-letters-test';
    let memory = [];
    const read = () => { try { const v = JSON.parse(store().getItem(KEY)); return Array.isArray(v) ? v : memory; } catch { return memory; } };
    const write = v => { memory = v; try { store().setItem(KEY, JSON.stringify(v)); } catch {} };
    return {
      list: async () => read(),
      send: async (text, x, z) => { const id = `test-${Date.now()}-${read().length}`; write([...read(), { id, text: clean(text), ...spot(x, z) }].slice(-20)); return id; },
      report: async id => write(read().filter(l => l.id !== id)),
    };
  };

  return { MAX, clean, valid, afloat, spot, create, practiceBox, practice: !URL_, ...(URL_ ? create(URL_, (...a) => fetch(...a)) : practiceBox(() => localStorage)) };
})();
if (typeof module !== 'undefined') module.exports = Letters;
