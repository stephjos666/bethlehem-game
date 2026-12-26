// กติกาการเก็บคะแนนใน src/Code.gs
const { test, before, after } = require('node:test'), assert = require('node:assert/strict');
const { start } = require('./server');
let s, n = 0;
before(async () => { s = await start(); });
after(() => s && s.stop());
const score = (name, pts, o = {}) => s.post({ a: 'score', game: 'angel', name, team: 'solo', hero: 0, score: pts, dist: 1, dev: 'dev-' + name, run: 'run' + ++n, sinceStart: 0, sinceEnd: 0, ...o });
const list = async g => (await s.board(g)).entries.map(e => [e.name, e.score]);
const open = async game => {
  await s.host({ a: 'reset', g: game });
  assert.ok((await s.host({ a: 'start', game, mode: 'solo', names: ['ก', 'ข'], mins: 0 })).ok);
};

test('รหัสพิธีกรผิด สั่งอะไรไม่ได้', async () => {
  for (const a of ['start', 'stop', 'reset', 'hide', 'conf']) assert.equal((await s.post({ a, pin: s.PIN + 'x', game: 'angel' })).error, 'pin');
});
test('ยังไม่เปิดรับ คะแนนไม่นับ', async () => {
  assert.equal((await score('มิน', 100)).counted, false);
});
test('เรียงอันดับ และเก็บคะแนนที่ดีที่สุดของแต่ละคน', async () => {
  await open('angel');
  await score('มิน', 500); await score('โบ๊ท', 900);
  assert.equal((await score('มิน', 300)).rank, 2);
  assert.deepEqual(await list('angel'), [['โบ๊ท', 900], ['มิน', 500]]);
});
test('ส่งการวิ่งเดิมซ้ำ นับครั้งเดียว', async () => {
  await open('angel');
  await score('มิน', 500, { run: 'same' }); await score('มิน', 9000, { run: 'same' });
  assert.deepEqual(await list('angel'), [['มิน', 500]]);
});
test('คะแนนสองเกมไม่ปนกัน', async () => {
  await open('angel'); await open('camel');
  await score('มิน', 500); await score('โบ๊ท', 700, { game: 'camel' });
  assert.deepEqual(await list('angel'), [['มิน', 500]]);
  assert.deepEqual(await list('camel'), [['โบ๊ท', 700]]);
});
test('พิธีกรซ่อนชื่อออกจากกระดานได้', async () => {
  await open('angel');
  await score('มิน', 500); await score('โบ๊ท', 900);
  const { key } = (await s.board('angel')).entries[0];
  const b = await s.host({ a: 'hide', g: 'angel', key });
  assert.deepEqual(b.entries.map(e => e.name), ['มิน']);
});
test('ชื่อที่เป็นสูตรหรือแท็กถูกล้างก่อนลงชีต', async () => {
  await open('angel');
  await score('=SUM(A1)', 500); await score('<b>นีโน่', 400);
  assert.deepEqual((await list('angel')).map(x => x[0]), ['SUM(A1)', 'bนีโน่']);
});
