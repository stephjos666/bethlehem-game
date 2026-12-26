// เปิด tests/mock.js ซึ่งรัน src/Code.gs ตัวจริงบนชีตจำลอง ใช้พอร์ตว่างที่ระบบเลือกให้
const { fork } = require('child_process'), path = require('path'), fs = require('fs');
const PIN = /const HOST_PIN = '(.+?)'/.exec(fs.readFileSync(path.join(__dirname, '../../src/Code.gs'), 'utf8'))[1];
async function start() {
  const p = fork(path.join(__dirname, '../mock.js'), { env: { ...process.env, PORT: '0' } });
  const port = await new Promise((ok, no) => { p.once('message', ok); p.once('exit', c => no(new Error('mock.js ปิดตัวเอง รหัส ' + c))); });
  const url = 'http://localhost:' + port, api = url + '/api';
  const post = async o => (await fetch(api, { method: 'POST', body: JSON.stringify(o) })).json();
  return {
    url, api, PIN, post,
    host: o => post({ pin: PIN, ...o }),
    board: async g => (await fetch(api + '?a=board&g=' + g)).json(),
    stop: () => p.kill(),
  };
}
module.exports = { start };
