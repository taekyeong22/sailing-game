// 함께 다니는 동물과 노는 규칙: 친밀도, 재주, 선물 (화면과 무관)
const Play = (() => {
  const HEART = 10, MAX = 5 * HEART;
  // [오르는 친밀도, 다시 오르기까지 걸리는 시간(ms)]
  const GAIN = { pet: [2, 30000], feed: [5, 0], ball: [3, 20000], hide: [6, 20000], trick: [1, 30000], special: [2, 30000] };
  // [이름, 보이는 말, 필요한 하트]
  const TRICKS = [['sit', '앉아', 0], ['spin', '돌아', 2], ['jump', '점프', 4]];
  // 특기 이름과 소리말 (Animals.LIST 순서)
  const SPECIALS = [['lap', '골골송', '골골골'], ['shoulder', '어깨에 타기', '찍찍'], ['paw', '손 주기', '멍!'], ['ride', '등에 타기', '느릿느릿'], ['hop3', '3단 점프', '폴짝!'], ['pounce', '뛰어들기', '컁!'], ['sidestep', '옆걸음 춤', '딸깍딸깍'], ['fly', '빙글 날기', '끼룩'],
    ['slide', '배 미끄럼', '꽥!'], ['roll', '데굴데굴', '데굴'], ['ride', '등에 타기', '뽀잉'], ['mimic', '말 따라 하기', ''], ['dig', '모래 파기', '사각사각'], ['curl', '동그랗게 말기', '또르르'], ['fetch', '물고기 잡기', '첨벙!'], ['flip', '공중제비', '우끼!'],
    ['puff', '볼주머니', '오물오물'], ['hug', '안아 주기', '꼬옥'], ['hat', '모자에 숨기', '찍!'], ['onsen', '함께 온천', '후아…'], ['pillow', '베개 되기', '메에'], ['shell', '껍데기에 쏙', '쏙!'], ['head', '고개 돌리기', '부엉'], ['chorus', '개굴 합창', '개굴'],
    ['slide', '배 미끄럼', '꺄우!'], ['shoulder', '어깨에 타기', '끙차'], ['sidestep', '날개 춤', '뚜루루'], ['mimic', '갸웃갸웃', '꾸룩'], ['dig', '땅굴 파기', '파바박'], ['roll', '데굴데굴', '크앙'], ['pounce', '뛰어들기', '어흥!'], ['ride', '등에 타기', '뿌우']];
  const VOICE = ['골골골', '찍찍', '멍멍', '끔뻑', '킁킁', '캥', '딸깍', '끼룩', '꾸욱', '으음', '뿅', '안녕!', '꺙', '킁', '꾹꾹', '우끼', '찍', '끄응', '찍찍', '흐음', '메에', '바스락', '부엉', '개굴', '꺄우', '끙', '뚜루', '꾸룩', '킁킁', '쩌억', '어흥', '뿌우'];
  const FETCH_WAIT = 5 * 60000, GIFT_WAIT = 30 * 60000;
  const GIFT_FISH = ['멸치', '전갱이', '고등어', '우럭', '오징어', '광어'];

  const hearts = (bond, i) => Math.floor((bond[i] || 0) / HEART);
  const row = n => '♥'.repeat(n) + '♡'.repeat(5 - n);
  // last: 동물·놀이별로 마지막으로 친밀도가 오른 때 (저장하지 않는다)
  const gain = (bond, last, i, kind, now) => {
    const [n, wait] = GAIN[kind], key = `${i}:${kind}`;
    if (now - (last[key] || 0) < wait) return bond;
    last[key] = now;
    return { ...bond, [i]: Math.min(MAX, (bond[i] || 0) + n) };
  };
  // 친밀도가 가득 차면 30분에 한 번 선물. 때가 아니면 null.
  const gift = (bond, at, i, now, rnd = Math.random) => {
    if (hearts(bond, i) < 5 || at[i] > now) return null;
    const next = { ...at, [i]: now + GIFT_WAIT };
    return rnd() < 0.5 ? { at: next, coin: 3 + Math.floor(rnd() * 8) } : { at: next, fish: GIFT_FISH[Math.floor(rnd() * GIFT_FISH.length)] };
  };
  // 저장에서 읽는다. 없던 저장은 ♡ 0개에서 시작한다.
  const load = (s, count, now) => {
    const bond = {}, giftAt = {};
    for (const [i, v] of Object.entries((s && s.bond) || {})) if (+i >= 0 && +i < count && Number.isFinite(v) && v > 0) bond[i] = Math.min(MAX, Math.floor(v));
    // 시계를 앞당겼다 되돌려도 30분보다 오래 기다리지 않는다
    for (const [i, t] of Object.entries((s && s.giftAt) || {})) if (+i >= 0 && +i < count && Number.isFinite(t)) giftAt[i] = Math.min(t, now + GIFT_WAIT);
    return { bond, giftAt };
  };
  return { HEART, MAX, GAIN, TRICKS, SPECIALS, VOICE, FETCH_WAIT, GIFT_WAIT, GIFT_FISH, hearts, row, gain, gift, load };
})();
if (typeof module !== 'undefined') module.exports = Play;
