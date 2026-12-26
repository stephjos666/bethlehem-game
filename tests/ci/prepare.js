// สร้างหน้าเว็บจาก src/ แล้วเทียบกับไฟล์ที่ราก repo ซึ่งเป็นไฟล์ที่คนเล่นเปิดจริง
//   node tests/ci/prepare.js          ตรวจอย่างเดียว แล้วสร้างรุ่น DEV ใน dist/ ไว้ให้เทสต์ใช้
//   node tests/ci/prepare.js --write  คัดลอกไฟล์ที่สร้างไปไว้ที่ราก repo (npm run build)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), DIST = path.join(ROOT, 'dist/bethlehem-game');
const PAGES = ['index.html', 'host.html', 'questions.js'];
const build = dev => {
  const env = { ...process.env }; delete env.DEV; if (dev) env.DEV = '1';
  execFileSync(process.execPath, ['build.js'], { cwd: path.join(ROOT, 'src'), env });
};
const read = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : null;

build(false);
if (process.argv.includes('--write')) {
  PAGES.forEach(f => fs.copyFileSync(path.join(DIST, f), path.join(ROOT, f)));
  console.log('สร้างแล้ว: ' + PAGES.join(', '));
} else {
  const old = PAGES.filter(f => read(path.join(DIST, f)) !== read(path.join(ROOT, f)));
  if (old.length) {
    console.error('ไฟล์ที่ราก repo ไม่ตรงกับ src/: ' + old.join(', ') + '\nแก้ที่ src/ แล้วรัน npm run build ก่อน commit');
    process.exit(1);
  }
  build(true); // รุ่น DEV มี window.__bt ให้เทสต์สั่งเกมได้
}
