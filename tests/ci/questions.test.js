// ตรวจ src/questions.js ซึ่งเป็นไฟล์ที่แก้บ่อยที่สุด
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../../src/questions.js'), 'utf8');
const { QUESTIONS, STORIES } = new Function(src + ';return { QUESTIONS, STORIES }')();

test('คำถามทุกข้อครบและถูกรูปแบบ', () => {
  assert.ok(QUESTIONS.length > 0);
  for (const q of QUESTIONS) {
    const at = 'ข้อ ' + q.id;
    assert.ok(Number.isInteger(q.id) && q.id > 0, at + ': id ต้องเป็นเลขจำนวนเต็มบวก');
    assert.ok(['bible', 'church'].includes(q.cat), at + ': cat ต้องเป็น bible หรือ church');
    for (const k of ['q', 'a', 'b', 'why']) assert.ok(typeof q[k] === 'string' && q[k].trim(), at + ': ขาด ' + k);
    assert.notEqual(q.a.trim(), q.b.trim(), at + ': คำตอบถูกกับผิดเหมือนกัน');
  }
});
test('id คำถามไม่ซ้ำ', () => {
  const ids = QUESTIONS.map(q => q.id);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
});
test('ละครทุกตอนมีชื่อ ที่มา และคำบรรยาย', () => {
  assert.ok(STORIES.length > 0);
  for (const s of STORIES) assert.ok(s.t && s.ref && s.c.length && s.c.every(x => x.trim()), 'ตอน ' + s.t);
});
