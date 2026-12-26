// เปิดหน้าจริงใน Chromium: เล่นบนมือถือ แล้วคะแนนต้องขึ้นจอพิธีกร
const { test, before, after } = require('node:test'), assert = require('node:assert/strict');
const { chromium } = require('playwright'), { start } = require('./server');
let s, b; const errors = [];
before(async () => { s = await start(); b = await chromium.launch(); });
after(async () => { if (b) await b.close(); if (s) s.stop(); });

async function open(path, o) {
  const c = await b.newContext(o);
  // กันไว้ไม่ให้เทสต์ส่งอะไรออกนอกเครื่อง โดยเฉพาะ Google Sheet จริงใน SCORE_ID
  await c.route(u => u.hostname !== 'localhost', r => r.abort());
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push(path + ' ' + e)); await p.goto(s.url + path); return p;
}
const phone = (o = {}) => open('/?s=' + s.api, { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, ...o });
const has = (p, sel, t) => p.locator(sel).filter({ hasText: t }).first().waitFor();

test('เล่นทั้งสองเกมแล้วคะแนนขึ้นจอพิธีกร', async () => {
  const h = await open('/host.html', { viewport: { width: 1366, height: 768 } });
  await h.fill('#u2', s.api); await h.fill('#u3', s.PIN + 'x'); await h.click('#save');
  await has(h, '#em', 'รหัสพิธีกรไม่ตรง');
  await h.fill('#u3', s.PIN); await h.click('#save'); await h.click('[data-m=solo]');
  await h.waitForSelector('[data-m=solo][aria-pressed=true]'); await h.click('#start');
  await h.waitForFunction(async a => { const j = await (await fetch(a)).json(); return j.boards.angel && j.boards.camel; }, s.api);

  const g = await phone();
  for (const [game, pts] of [['angel', 800], ['camel', 1700]]) {
    await g.click(`#gsel [data-g=${game}].on`); await g.click('#play');
    if (game === 'angel') { await g.fill('#who', 'มิน'); await g.click('#go'); }
    await g.waitForFunction(() => __bt.mode === 'run' && __bt.S.counting);
    await g.evaluate(n => { __bt.S.bonus = n; __bt.finish('hit'); }, pts);
    await has(g, '#send', 'ขึ้นจอแล้ว'); await g.click('#back');
    const e = (await s.board(game)).entries;
    assert.equal(e.length, 1); assert.equal(e[0].name, 'มิน'); assert.ok(e[0].score >= pts, game + ' ได้ ' + e[0].score);
    await h.click(`#tabs button >> nth=${game === 'angel' ? 0 : 1}`);
    await has(h, '#board li', e[0].score.toLocaleString('en-US'));
  }
});

// จอพิธีกรที่หน้าหลัก โหมดทีม ยังไม่เปิดเกมไหน แล้วกดปุ่มติดกันโดยไม่รอคำตอบ
async function pressAll(sels, reply = r => r.continue()) {
  for (const g of ['angel', 'camel']) await s.host({ a: 'reset', g });
  await s.host({ a: 'conf', mode: 'team', names: ['ก', 'ข'], game: 'both' });
  const h = await open('/host.html', { viewport: { width: 1366, height: 768 } });
  await h.fill('#u2', s.api); await h.fill('#u3', s.PIN); await h.click('#save');
  await h.waitForSelector('#dset', { state: 'hidden' }); await h.waitForSelector('[data-m=team][aria-pressed=true]');
  const sent = []; let done = 0;
  await h.route(s.api, r => { if (r.request().method() !== 'POST') return r.continue(); sent.push(r.request().postDataJSON().a); return reply(r, sent.length); });
  for (const e of ['requestfinished', 'requestfailed']) h.on(e, r => { if (r.method() === 'POST' && sent.length) done++; });
  await h.evaluate(l => l.forEach(q => document.querySelector(q).click()), sels);
  // รอจนทุกคำสั่งได้คำตอบ และไม่มีคำสั่งใหม่ตามมาอีกครึ่งวินาที
  for (let i = 0, quiet = 0; quiet < 5; quiet = sent.length && done >= sent.length ? quiet + 1 : 0) { assert.ok(i++ < 100, 'คำสั่งไม่จบใน 10 วินาที'); await h.waitForTimeout(100); }
  const v = await h.evaluate(() => document.body.dataset.v), msg = await h.textContent('#msg'), b = await s.board('angel');
  await h.context().close(); return { v, msg, sent, b };
}
test('กดเดี่ยวแล้วกดเปิดรับทันที รอบเป็นแบบเดี่ยวและจอพิธีกรแสดงกระดาน', async () => {
  const { v, b } = await pressAll(['[data-m=solo]', '#start']);
  assert.deepEqual({ mode: b.boards.angel.mode, v }, { mode: 'solo', v: 'live' });
});
test('กดเปิดรับซ้ำสองครั้ง เปิดแค่รอบเดียว', async () => {
  const { v, sent } = await pressAll(['#start', '#start']);
  assert.deepEqual({ v, sent }, { v: 'live', sent: ['start'] });
});
test('เปลี่ยนโหมดไม่สำเร็จ ไม่เปิดรอบด้วยโหมดเก่า', async () => {
  const { v, msg, sent } = await pressAll(['[data-m=solo]', '#start'], (r, n) => n === 1 ? r.abort() : r.continue());
  assert.deepEqual({ v, sent }, { v: 'home', sent: ['conf'] }); assert.match(msg, /ส่งคำสั่งไม่สำเร็จ/);
});

test('แตะจอแล้วอูฐกระโดด', async () => {
  const g = await phone(); await g.click('#gsel [data-g=camel]'); await g.click('#play'); await g.fill('#who', 'มิน'); await g.click('#go');
  await g.waitForFunction(() => __bt.mode === 'run'); await g.touchscreen.tap(200, 400);
  await g.waitForFunction(() => __bt.S.y > 10);
});

test('ตอบถูกได้คะแนน ตอบผิดเสียหัวใจ', async () => {
  for (const right of [true, false]) {
    const g = await phone(); await g.click('#gsel [data-g=camel]'); await g.click('#play'); await g.fill('#who', 'มิน'); await g.click('#go');
    await g.waitForFunction(() => __bt.mode === 'run');
    await g.evaluate(() => { __bt.S.inv = 1e9; __bt.S.d = 1590; });
    await g.waitForFunction(() => __bt.S.quiz);
    const was = await g.evaluate(() => [__bt.S.bonus, __bt.S.hp]);
    const i = await g.evaluate(r => { const z = __bt.S.quiz; return z.opt.indexOf(r ? z.q.a : z.q.b); }, right);
    await g.locator('#qo button').nth(i).click();
    const now = await g.evaluate(() => [__bt.S.bonus, __bt.S.hp]);
    if (right) { assert.ok(now[0] >= was[0] + 100); assert.equal(now[1], was[1]); } else assert.deepEqual(now, [was[0], was[1] - 1]);
    await g.context().close();
  }
});

test('หน้าแรกและปุ่มเล่นอยู่ในจอทุกขนาด', async () => {
  for (const [width, height] of [[320, 568], [360, 600], [412, 915], [780, 360], [820, 1100]]) {
    const g = await phone({ viewport: { width, height } }), at = width + 'x' + height;
    const r = await g.locator('#play').boundingBox();
    assert.ok(r && r.x >= 0 && r.y >= 0 && r.x + r.width <= width + 1 && r.y + r.height <= height + 1, at + ' ปุ่มเล่นล้นจอ ' + JSON.stringify(r));
    assert.ok(await g.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + ' หน้าเลื่อนแนวนอนได้');
    await g.context().close();
  }
});

test('ไม่มี error ในหน้าเว็บ', () => assert.deepEqual(errors, []));
