/**
 * ตามดาวไปเบธเลเฮม - ตัวเก็บคะแนนบน Google Sheet
 * วิธีติดตั้งอยู่ในไฟล์ "คู่มือติดตั้ง.html"
 * @OnlyCurrentDoc  (ขอสิทธิ์เฉพาะ Sheet ไฟล์นี้ไฟล์เดียว)
 */

// *** เปลี่ยนรหัสพิธีกรตรงนี้ก่อนใช้งาน ***
const HOST_PIN = '2512';

const TABS = { camel: 'คะแนน', angel: 'คะแนน ทูตสวรรค์' }; // แยกแท็บตามเกม
const HEAD = ['เวลา', 'รอบ', 'ชื่อ', 'ทีม', 'คะแนน', 'ระยะ (ม.)', 'ตัวละคร', 'รหัสเครื่อง', 'รหัสการวิ่ง', 'ซ่อน', 'ข้อที่ตอบ (ลบ = ผิด)'];
const TEAM_NAMES = { red: 'แดง', yellow: 'เหลือง', green: 'เขียว', blue: 'น้ำเงิน', solo: 'เดี่ยว' };
const GRACE = 30000; // เผื่อเวลาให้คนที่กำลังวิ่งตอนหมดเวลา (มิลลิวินาที)

function doGet(e) {
  const a = (e && e.parameter && e.parameter.a) || 'state';
  if (a !== 'board') return out_(state_());
  const b = board_(e.parameter.g);
  if (e.parameter.who) b.who = who_();
  return out_(b);
}

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad' }); }
  if (q.a === 'score') return out_(score_(q));
  if (q.a === 'live') return out_(live_(q));
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out_({ ok: false, error: 'busy' });
  try {
    if (String(q.pin) !== HOST_PIN) return out_({ ok: false, error: 'pin' });
    drain_(1000);
    if (q.a === 'check') return out_(board_(q.g));
    if (q.a === 'start') return out_(start_(q));
    if (q.a === 'stop') return out_(stop_(q));
    if (q.a === 'resume') return out_(resume_(q));
    if (q.a === 'hide') return out_(hide_(q));
    if (q.a === 'conf') return out_(conf_(q));
    if (q.a === 'reset') return out_(reset_(q));
    return out_({ ok: false, error: 'unknown' });
  } finally { lock.releaseLock(); }
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
// ใครเปิดเกมอยู่ตอนนี้ เก็บชั่วคราวในแคช ไม่ลง Sheet แบ่งเป็นช่องๆ เพื่อไม่ให้หลายเครื่องเขียนทับกัน
const SLOTS = 40, AWAY = 60000;
function live_(q) {
  const dev = clean_(q.dev, 40), name = clean_(q.name, 16), now = Date.now();
  if (dev && name) {
    let h = 0;
    for (let i = 0; i < dev.length; i++) h = (h * 31 + dev.charCodeAt(i)) % 100003;
    const c = CacheService.getScriptCache(), k = 'live:' + h % SLOTS, m = JSON.parse(c.get(k) || '{}');
    Object.keys(m).forEach(function (d) { if (now - m[d][3] > AWAY) delete m[d]; });
    m[dev] = [name, q.game === 'camel' ? 'camel' : 'angel', q.run ? 1 : 0, now];
    c.put(k, JSON.stringify(m), 120);
  }
  return state_();
}
function who_() {
  const keys = [], l = [], now = Date.now();
  for (let i = 0; i < SLOTS; i++) keys.push('live:' + i);
  const all = CacheService.getScriptCache().getAll(keys);
  Object.keys(all).forEach(function (k) {
    const m = JSON.parse(all[k]);
    Object.keys(m).forEach(function (d) { if (now - m[d][3] <= AWAY) l.push({ name: m[d][0], game: m[d][1], run: m[d][2] }); });
  });
  return l.sort(function (a, b) { return b.run - a.run || (a.name < b.name ? -1 : 1); });
}
function rounds_() {
  return JSON.parse(PropertiesService.getScriptProperties().getProperty('rounds') || '[]');
}
function saveRounds_(r) {
  r = r.slice(-60);
  // ชื่อทีมเก็บไว้เฉพาะรอบล่าสุดของแต่ละเกม เพราะช่องเก็บมีจำกัด
  r.forEach(function (x) { if (x.names && lastOf_(r, gameOf_(x)) !== x) delete x.names; });
  PropertiesService.getScriptProperties().setProperty('rounds', JSON.stringify(r));
  drop_();
}
function drop_() { Object.keys(TABS).forEach(function (g) { CacheService.getScriptCache().remove('board:' + g); }); }
function gameOf_(r) { return r.game === 'angel' ? 'angel' : 'camel'; }
// รอบล่าสุดของเกมนั้น แต่ละเกมมีกระดานของตัวเอง
function lastOf_(r, game) { return r.filter(function (x) { return gameOf_(x) === game; }).pop() || null; }
function state_() {
  const r = rounds_(), c = r[r.length - 1] || null;
  // รอบที่ล้างกระดานแล้วถือว่าไม่มีรอบ (คะแนนยังอยู่ใน Sheet)
  const conf = JSON.parse(PropertiesService.getScriptProperties().getProperty('conf') || 'null'), boards = {};
  if (conf && !conf.game && c && !c.cleared) conf.game = gameOf_(c);
  Object.keys(TABS).forEach(function (g) { const x = lastOf_(r, g); if (x && !x.cleared) boards[g] = { n: x.n, k: x.k || x.n, start: x.start, end: x.end, mode: x.mode, names: x.names }; });
  return { ok: true, now: Date.now(), round: c && !c.cleared ? c : null, conf: conf, boards: boards };
}
// เกมที่เล่น แข่งทีมหรือเดี่ยว และชื่อทีม
function conf_(q) {
  const names = (Array.isArray(q.names) ? q.names : []).slice(0, 4).map(function (n, i) { return clean_(n, 14) || 'ทีม ' + (i + 1); });
  if (names.length < 2) return { ok: false, error: 'bad' };
  PropertiesService.getScriptProperties().setProperty('conf', JSON.stringify({ mode: q.mode === 'solo' ? 'solo' : 'team', names: names, game: q.game === 'camel' || q.game === 'both' ? q.game : 'angel' }));
  Object.keys(TABS).forEach(function (g) { if (q.game === g || q.game === 'both') sheet_(g); });
  return board_();
}
// ล้างกระดานของเกมเดียว: ปิดรอบ แล้วเริ่มนับรอบที่ 1 ใหม่ โดยไม่ลบแถวใน Sheet
function reset_(q) {
  const r = rounds_(), last = TABS[q.g] ? lastOf_(r, q.g) : r[r.length - 1], now = Date.now();
  if (last) { if (!last.end || last.end > now) last.end = now; last.cleared = true; saveRounds_(r); }
  return board_(q.g);
}
function sheet_(game) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(TABS[game]);
  if (!s) { s = ss.insertSheet(TABS[game]); s.appendRow(HEAD.map(function (h, i) { return i === 5 && game === 'angel' ? 'ด่านที่ผ่าน' : h; })); s.setFrozenRows(1); [3, 8, 9, 11].forEach(function (c) { s.getRange(1, c, s.getMaxRows(), 1).setNumberFormat('@'); }); }
  return s;
}
// รอบที่ n เป็นของเกมไหน (รอบเก่าก่อนมีเกมทูตสวรรค์นับเป็นเกมอูฐ)
function games_() {
  const m = {}; rounds_().forEach(function (r) { m[r.n] = r.game === 'angel' ? 'angel' : 'camel'; }); return m;
}
function on_(r, now) { return !!r && (!r.end || r.end > now); }
function rows_(game) {
  const s = sheet_(game), n = s.getLastRow();
  return n < 2 ? [] : s.getRange(2, 1, n - 1, HEAD.length).getValues();
}
// คะแนนใหม่พักไว้ใน Properties แยกช่องละการวิ่ง จึงไม่เขียนทับกัน แล้วค่อยย้ายลง Sheet เป็นชุด
function pending_() {
  const m = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(m).filter(function (k) { return k.indexOf('s:') === 0; }).map(function (k) { return JSON.parse(m[k]); });
}
function all_(game) {
  const m = games_(), p = pending_().filter(function (x) { return (m[x[1]] || 'camel') === game; }), rows = rows_(game), seen = {};
  rows.forEach(function (x) { seen[x[8]] = 1; });
  return rows.concat(p.filter(function (x) { return !seen[x[8]]; }));
}
function drain_(max) {
  const p = pending_().slice(0, max);
  if (!p.length) return;
  const m = games_();
  Object.keys(TABS).forEach(function (game) {
    const mine = p.filter(function (x) { return (m[x[1]] || 'camel') === game; }), seen = {};
    if (!mine.length) return;
    rows_(game).forEach(function (x) { seen[x[8]] = 1; });
    const s = sheet_(game), add = mine.filter(function (x) { return !seen[x[8]]; }).map(function (x) { return [new Date(x[0])].concat(x.slice(1)); });
    if (add.length) { s.getRange(s.getLastRow() + 1, 1, add.length, HEAD.length).setValues(add); SpreadsheetApp.flush(); }
  });
  const store = PropertiesService.getScriptProperties();
  p.forEach(function (x) { store.deleteProperty('s:' + x[8]); });
}
// เปิดรับคะแนน: แต่ละเกมเปิดแยกกันได้ game = 'both' คือเปิดทั้งสองเกม (เกมที่เปิดอยู่แล้วไม่แตะ)
function start_(q) {
  if (q.names) { const x = conf_(q); if (!x.ok) return x; }
  const c = JSON.parse(PropertiesService.getScriptProperties().getProperty('conf') || '{}'), want = q.game || c.game, now = Date.now(), mins = Number(q.mins) || 0;
  const r = rounds_();
  (want === 'both' ? Object.keys(TABS) : [want === 'camel' ? 'camel' : 'angel']).forEach(function (game) {
    const prev = lastOf_(r, game), at = mins ? now + 5000 : now;
    if (on_(prev, now)) { if (want === 'both' && !prev.cleared) return; prev.end = now; }
    // เปิดจากหน้าหลัก: ถ้ามีกระดานเดิมแบบเดียวกันอยู่ ให้เปิดรับต่อ คะแนนบนจอไม่หาย
    else if (q.keep && prev && !prev.cleared && !mins && (!prev.mode || prev.mode === c.mode)) { prev.end = null; prev.names = c.names; return; }
    sheet_(game);
    r.push({ n: r.length ? r[r.length - 1].n + 1 : 1, k: prev && !prev.cleared ? (prev.k || prev.n) + 1 : 1, game: game, mode: c.mode === 'solo' ? 'solo' : 'team', names: c.names, start: at, end: mins ? at + mins * 60000 : null });
  });
  saveRounds_(r);
  return board_(q.g);
}
// ปิดรับคะแนนเกมเดียว หรือทุกเกมถ้าไม่ระบุ
function stop_(q) {
  const r = rounds_(), now = Date.now();
  Object.keys(TABS).forEach(function (g) { const x = lastOf_(r, g); if ((!TABS[q.g] || q.all || q.g === g) && on_(x, now)) x.end = now; });
  saveRounds_(r);
  return board_(q.g);
}
// เปิดรับคะแนนรอบเดิมต่อ คะแนนเดิมยังอยู่
function resume_(q) {
  const r = rounds_(), x = TABS[q.g] ? lastOf_(r, q.g) : null;
  if (x && !x.cleared) { x.end = null; saveRounds_(r); }
  return board_(q.g);
}
function clean_(v, n) {
  // กันข้อความที่ Google Sheet จะตีความเป็นสูตร
  return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').replace(/^[=+\-@\s]+/, '').trim().slice(0, n);
}
function score_(q) {
  const now = Date.now();
  const began = now - Math.max(0, Number(q.sinceStart) || 0), ended = now - Math.max(0, Number(q.sinceEnd) || 0);
  const r = rounds_().filter(function (x) { return (!TABS[q.game] || gameOf_(x) === q.game) && began >= x.start - 3000 && ended <= (x.end || Infinity) + GRACE; }).pop();
  const st = state_();
  if (!r) { st.counted = false; return st; }
  const name = clean_(q.name, 16) || 'ไม่ระบุชื่อ', team = TEAM_NAMES[q.team] ? q.team : 'red';
  const pts = Math.max(0, Math.min(999999, Math.round(Number(q.score) || 0)));
  const run = clean_(q.run, 40), dev = clean_(q.dev, 40);
  const game = r.game === 'angel' ? 'angel' : 'camel';
  let all = all_(game);
  if (!all.some(function (x) { return String(x[8]) === run; })) {
    const row = [new Date(), r.n, name, team, pts, Math.round(Number(q.dist) || 0), Number(q.hero) || 0, dev, run, '', 'q' + String(q.ans || '').replace(/[^\d,\-]/g, '').slice(0, 300)];
    row[0] = now;
    PropertiesService.getScriptProperties().setProperty('s:' + run, JSON.stringify(row));
    all.push(row);
    drop_();
  }
  const list = best_(all, r.n), k = dev + '|' + name + '|' + team;
  let rank = 0;
  list.forEach(function (x, i) { if (x.key === k) rank = i + 1; });
  st.counted = true; st.rank = rank; st.of = list.length;
  return st;
}
function best_(all, n) {
  const m = {};
  all.forEach(function (x) {
    if (Number(x[1]) !== n || x[9]) return;
    const key = x[7] + '|' + x[2] + '|' + x[3];
    if (!m[key] || x[4] > m[key].score) m[key] = { key: key, name: String(x[2]), team: x[3], score: Number(x[4]), dist: Number(x[5]), hero: Number(x[6]) };
  });
  return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.score - a.score; });
}
// g = เกมที่อยากดู ถ้าไม่ระบุคือเกมของรอบล่าสุด
function board_(g) {
  const st = state_(), rs = rounds_(), game = TABS[g] ? g : st.round ? gameOf_(st.round) : null, last = game ? lastOf_(rs, game) : null, r = last && !last.cleared ? last : null;
  const c = CacheService.getScriptCache(), hit = r ? c.get('board:' + game) : null;
  let b;
  if (hit) b = JSON.parse(hit);
  else {
    const lock = LockService.getScriptLock();
    if (lock.tryLock(50)) { try { drain_(20); } finally { lock.releaseLock(); } }
    const all = r ? all_(game) : [];
    b = { entries: r ? best_(all, r.n).slice(0, 300) : [], quiz: r ? quiz_(all, r.n) : {} };
    const s = JSON.stringify(b);
    if (r && s.length < 90000) c.put('board:' + game, s, 4);
  }
  st.entries = b.entries;
  st.quiz = b.quiz;
  const cf = st.conf || {};
  st.view = r ? { round: r, game: game, mode: r.mode || (b.entries.length ? b.entries[0].team === 'solo' ? 'solo' : 'team' : cf.mode || 'team'), names: r.names || cf.names || ['ทีมแดง', 'ทีมเหลือง', 'ทีมเขียว', 'ทีมน้ำเงิน'] } : null;
  return st;
}
function hide_(q) {
  const r = rounds_(), cur = TABS[q.g] ? lastOf_(r, q.g) : r[r.length - 1], game = cur ? gameOf_(cur) : 'camel';
  if (cur) rows_(game).forEach(function (x, i) {
    if (Number(x[1]) === cur.n && x[7] + '|' + x[2] + '|' + x[3] === q.key) sheet_(game).getRange(i + 2, 10).setValue('ซ่อน');
  });
  SpreadsheetApp.flush();
  drop_();
  return board_(q.g);
}
// นับว่าแต่ละข้อมีคนตอบกี่ครั้ง ผิดกี่ครั้ง ในรอบนี้
function quiz_(all, n) {
  const m = {};
  all.forEach(function (x) {
    if (Number(x[1]) !== n) return;
    String(x[10] || '').replace(/^q/, '').split(',').forEach(function (v) {
      const k = Number(v); if (!k) return;
      const id = Math.abs(k); m[id] = m[id] || [0, 0]; m[id][0]++; if (k < 0) m[id][1]++;
    });
  });
  return m;
}

// ล้างคะแนนและรอบทั้งหมด เรียกได้จากปุ่ม "เรียกใช้" ในหน้านี้เท่านั้น
function clearAll() {
  Object.keys(TABS).forEach(function (game) { const s = sheet_(game), n = s.getLastRow(); if (n > 1) s.getRange(2, 1, n - 1, HEAD.length).clearContent(); });
  PropertiesService.getScriptProperties().deleteAllProperties();
  drop_();
}
