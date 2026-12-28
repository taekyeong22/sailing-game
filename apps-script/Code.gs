// 돛단배 유랑의 유리병 편지함. 구글 시트의 [확장 프로그램 → Apps Script]에 붙여넣는다.
// 시트의 열: id | 시각 | x | z | 편지 | 신고 수
const SHEET = 'letters';
const MAX_TEXT = 100;
const RANGE = 600;        // 띄울 수 있는 바다의 반지름
const SEND = 30;          // 한 번에 내려보내는 편지 수
const HIDE_AT = 3;        // 신고가 이만큼 쌓이면 숨긴다
const PER_MINUTE = 10;    // 모두 합쳐 1분에 받는 편지 수

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(SHEET);
  if (!s) { s = book.insertSheet(SHEET); s.appendRow(['id', 'time', 'x', 'z', 'text', 'reports']); }
  return s;
}
const rows_ = s => s.getLastRow() < 2 ? [] : s.getRange(2, 1, s.getLastRow() - 1, 6).getValues();
const json_ = v => ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);

function doGet() {
  const live = rows_(sheet_()).filter(r => r[0] && r[4] !== '' && Number(r[5]) < HIDE_AT).slice(-500);
  for (let i = live.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [live[i], live[j]] = [live[j], live[i]]; }
  return json_({ ok: true, letters: live.slice(0, SEND).map(r => ({ id: String(r[0]), x: Number(r[2]), z: Number(r[3]), text: String(r[4]) })) });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad' }); }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (body && body.action === 'add') return json_(add_(body));
    if (body && body.action === 'report') return json_(report_(String(body.id)));
    return json_({ ok: false, error: 'bad' });
  } finally { lock.releaseLock(); }
}

function add_(b) {
  const text = String(b.text || '').replace(/\s+/g, ' ').trim();
  const x = Number(b.x), z = Number(b.z);
  if (!text || text.length > MAX_TEXT || !isFinite(x) || !isFinite(z) || Math.hypot(x, z) > RANGE) return { ok: false, error: 'bad' };
  const cache = CacheService.getScriptCache(), key = 'n' + Math.floor(Date.now() / 60000), n = Number(cache.get(key)) || 0;
  if (n >= PER_MINUTE) return { ok: false, error: 'busy' };
  cache.put(key, String(n + 1), 120);
  const id = Utilities.getUuid();
  // 앞의 ' 는 편지가 수식으로 실행되지 않고 글자로 저장되게 한다.
  sheet_().appendRow([id, new Date(), Math.round(x), Math.round(z), "'" + text, 0]);
  return { ok: true, id: id };
}

function report_(id) {
  const s = sheet_(), i = rows_(s).findIndex(r => String(r[0]) === id);
  if (i < 0) return { ok: false, error: 'none' };
  const cell = s.getRange(i + 2, 6);
  cell.setValue((Number(cell.getValue()) || 0) + 1);
  return { ok: true };
}
