/* ===== ส่วนกลาง: ใช้ทั้งหน้าเกมและหน้าจออันดับ ===== */
const TEAMS = [
  { id: 'red', name: 'ทีมแดง', c: '#e5484d' },
  { id: 'yellow', name: 'ทีมเหลือง', c: '#f5b82e' },
  { id: 'green', name: 'ทีมเขียว', c: '#3fae6a' },
  { id: 'blue', name: 'ทีมน้ำเงิน', c: '#4a8df0' },
];
/* ตัวละคร: แต่ละส่วนเก็บเป็นเลขหลักเดียว ต่อกันเป็นตัวเลขเดียว (ขึ้นต้นด้วย 1) ส่งไปกับคะแนนได้เลย */
const CLOTH = ['#7b3fa3', '#efe3c4', '#1f8f8b', '#d8434e', '#2f6fd6', '#e8a62a', '#4b9a52', '#e882a8', '#9aa3bd'];
const LABEL = ['#b98ae0', '#efe3c4', '#46b8b2', '#ee6a73', '#6aa2f7', '#e8a62a', '#6fbf77', '#e882a8', '#a9b1c9']; // สีเดียวกันแบบสว่าง ใช้เป็นพื้นหลังตัวหนังสือ
const SKIN = ['#e2ab80', '#efc6a0', '#7a4a30', '#c98a5e', '#f6d9bd'];
const HAIR = ['#7a4a2a', '#f4f1ea', '#1d1412', '#c9762f', '#8d8a94'];
const CAMEL = [['#cf9660', '#a5713f'], ['#ecd6ac', '#c4a673'], ['#8e5a34', '#68401f'], ['#a9a3ab', '#807985'], ['#f6f1e8', '#cbc1b4'], ['#e9a9bb', '#c37f94']];
const PARTS = [
  { k: 'skin', n: 'สีผิว', c: SKIN }, { k: 'hat', n: 'หมวก', o: ['มงกุฎ', 'มงกุฎเพชร', 'ผ้าโพกหัว', 'ผ้าคลุมหัว', 'หมวกซานตา', 'มงกุฎดอกไม้', 'เขากวาง', 'ไม่ใส่'] },
  { k: 'robe', n: 'เสื้อ', c: CLOTH }, { k: 'cape', n: 'ผ้าคลุม', c: CLOTH }, { k: 'beard', n: 'หนวดเครา', o: ['ไม่มี', 'เคราสั้น', 'เคราเต็ม', 'เครายาว', 'หนวด'] }, { k: 'hair', n: 'สีผมและเครา', c: HAIR },
  { k: 'camel', n: 'สีอูฐ', c: CAMEL.map(x => x[0]) }, { k: 'pat', n: 'ลายผ้าหลังอูฐ', o: ['เรียบ', 'ดาว', 'ลายทาง', 'จุด', 'ข้าวหลามตัด'] }, { k: 'cloth', n: 'สีผ้าหลังอูฐ', c: CLOTH }, { k: 'neck', n: 'ของแต่งคออูฐ', o: ['ไม่ใส่', 'กระดิ่ง', 'พวงหรีด', 'ผ้าพันคอ', 'ไฟประดับ', 'พู่'] },
];
const HEROES = [['กัสปาร์', '0000200000'], ['เมลคิออร์', '1015210001'], ['บัลธาซาร์', '2022220020']].map(([name, d]) => ({ name, code: Number('1' + d) }));
const ANGELS = [['1','7','1','5','0','3','0','0','5','1'], ['0','7','1','4','0','0','0','0','4','1'], ['3','5','1','7','0','2','0','0','7','4']].map(d => Number('1' + d.join(''))); // ผิว หมวก เสื้อ ปีก เครา ผม อูฐ ลายผ้า สีผ้า หางแสง
const unpack = h => { const t = String(HEROES[h] ? HEROES[h].code : h), d = /^1\d{10}$/.test(t) ? t.slice(1) : String(HEROES[0].code).slice(1), r = {}; PARTS.forEach((p, i) => r[p.k] = Math.min(+d[i], (p.c || p.o).length - 1)); return r; };
const pack = l => Number('1' + PARTS.map(p => l[p.k]).join(''));
const shade = (h, k) => 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k)) + ')';
/* แข่งทีมหรือเดี่ยว พิธีกรเป็นคนกำหนด ทุกเครื่องใช้ค่าเดียวกัน */
const RULE = { game: 'angel', mode: 'team', names: ['ทีมแดง', 'ทีมเหลือง', 'ทีมเขียว', 'ทีมน้ำเงิน'] };
const solo = () => RULE.mode === 'solo';
const liveTeams = () => TEAMS.slice(0, RULE.names.length);
function setRule(c) {
  if (!c || !Array.isArray(c.names) || c.names.length < 2) return false;
  if (JSON.stringify([c.mode, c.names, c.game || 'angel']) === JSON.stringify([RULE.mode, RULE.names, RULE.game])) return false;
  RULE.game = c.game === 'camel' ? 'camel' : 'angel'; RULE.mode = c.mode === 'solo' ? 'solo' : 'team'; RULE.names = c.names.slice(0, 4); RULE.names.forEach((n, i) => TEAMS[i].name = n); return true;
}
/* วาดของอีกเกมชั่วคราว แล้วคืนค่าเดิม */
function withRule(v, fn) { const o = { game: RULE.game, mode: RULE.mode, names: RULE.names }; if (v) setRule(v); try { fn(); } finally { if (v) setRule(o); } }
const colorOf = (team, hero) => solo() || team === 'solo' ? LABEL[unpack(hero).cloth] : teamOf(team).c;
const teamOf = id => TEAMS.find(t => t.id === id) || TEAMS[0];
const GOAL_M = 3300; // ระยะทางถึงเบธเลเฮม (เมตร)

/* วาดอูฐกับโหราจารย์: จุด (0,0) คือพื้นใต้ท้องอูฐ หันหน้าไปทางขวา */
function drawCamel(g, o) {
  const p = o.phase || 0, air = !!o.air, L = unpack(o.hero), col = o.team === 'solo' ? CLOTH[L.cloth] : teamOf(o.team).c;
  const H = { robe: CLOTH[L.robe], cape: shade(CLOTH[L.cape], .72), skin: SKIN[L.skin], beard: HAIR[L.hair] };
  const bob = air ? 0 : Math.sin(p * 2) * 1.6;
  const [hide, dark] = CAMEL[L.camel];
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const leg = (hx, off, c) => {
    const a = p + off;
    const fx = air ? hx + (hx > 0 ? 13 : -13) : hx + Math.sin(a) * 13;
    const fy = air ? -10 : -Math.max(0, Math.cos(a)) * 9;
    const kx = (hx + fx) / 2 + (hx > 0 ? 3 : 4), ky = (-36 + fy) / 2 - 1;
    g.strokeStyle = c; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(hx, -38 + bob); g.lineTo(kx, ky); g.stroke();
    g.lineWidth = 4.6; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy - 2); g.stroke();
    g.fillStyle = '#5f3d22'; g.beginPath(); g.ellipse(fx + 1.5, fy - 1.8, 4.6, 2.6, 0, 0, 7); g.fill();
  };
  leg(-17, 2.6, dark); leg(20, 1.0, dark);
  g.translate(0, bob);
  // หาง
  g.strokeStyle = dark; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-28, -48); g.quadraticCurveTo(-38, -44, -36 + Math.sin(p) * 3, -30); g.stroke();
  // ผ้าคลุมปลิว
  const w = Math.sin(p * 1.3) * 4;
  g.fillStyle = H.cape;
  g.beginPath(); g.moveTo(1, -90); g.quadraticCurveTo(-18, -84, -34, -76 + w);
  g.lineTo(-31, -62 + w); g.quadraticCurveTo(-16, -62, -6, -62); g.closePath(); g.fill();
  // คอและลำตัว
  g.strokeStyle = hide; g.lineWidth = 12;
  g.beginPath(); g.moveTo(22, -46); g.bezierCurveTo(40, -36, 40, -54, 43, -72); g.stroke();
  g.fillStyle = hide;
  g.beginPath(); g.moveTo(-31, -46); g.bezierCurveTo(-30, -62, -16, -58, -10, -66);
  g.bezierCurveTo(-4, -73, 6, -72, 10, -64); g.bezierCurveTo(16, -58, 30, -60, 31, -45);
  g.bezierCurveTo(29, -30, 8, -29, -4, -30); g.bezierCurveTo(-20, -29, -31, -32, -31, -46); g.fill();
  leg(-23, 0, hide); leg(24, 3.7, hide);
  // หัวอูฐ
  g.fillStyle = hide;
  g.beginPath(); g.ellipse(46, -76, 9, 7, 0.1, 0, 7); g.fill();
  g.beginPath(); g.ellipse(54, -73, 7, 4.8, 0.15, 0, 7); g.fill();
  g.beginPath(); g.ellipse(39.5, -83, 2.4, 4.6, -0.5, 0, 7); g.fill();
  g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(48, -78, 1.7, 0, 7); g.fill();
  g.strokeStyle = '#7d5230'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(52, -70.5); g.lineTo(59, -71.5); g.stroke();
  g.strokeStyle = col; g.lineWidth = 2.4; g.beginPath(); g.moveTo(44, -69.5); g.lineTo(50, -82); g.stroke();
  // ผ้าปูหลังอูฐ = สีทีม
  g.fillStyle = col;
  g.beginPath(); g.moveTo(-15, -64); g.quadraticCurveTo(0, -76, 14, -63); g.lineTo(17, -37); g.lineTo(-18, -37); g.closePath(); g.fill();
  if (L.pat) {
    g.save(); g.clip(); g.fillStyle = g.strokeStyle = '#fff3cf'; g.lineWidth = 2.2;
    if (L.pat === 1) [[-9, -56], [7, -56], [-1, -47]].forEach(([x, y]) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.7 : 4.2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); });
    if (L.pat === 2) for (let x = -15; x < 18; x += 7) { g.beginPath(); g.moveTo(x, -76); g.lineTo(x, -42); g.stroke(); }
    if (L.pat === 3) for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(-14 + (i % 5) * 7 + (i > 4 ? 3 : 0), i > 4 ? -48 : -56, 1.9, 0, 7); g.fill(); }
    if (L.pat === 4) for (let x = -12; x < 18; x += 10) { g.beginPath(); g.moveTo(x, -59); g.lineTo(x + 4, -52); g.lineTo(x, -45); g.lineTo(x - 4, -52); g.fill(); }
    g.restore();
  }
  g.strokeStyle = '#ffe39a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-17.5, -41); g.lineTo(16.5, -41); g.stroke();
  g.lineWidth = 1.6; for (let x = -16; x <= 16; x += 4) { g.beginPath(); g.moveTo(x, -37); g.lineTo(x, -33.5); g.stroke(); }
  // ของแต่งคออูฐ
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (L.neck === 1) { g.strokeStyle = '#c43d48'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, -52); g.lineTo(45, -56); g.stroke(); g.fillStyle = '#ffd257'; g.strokeStyle = '#a86f12'; g.lineWidth = 1; g.beginPath(); g.moveTo(36, -44); g.quadraticCurveTo(37, -53, 40, -53); g.quadraticCurveTo(43, -53, 45, -45); g.closePath(); g.fill(); g.stroke(); dot(40.5, -43, 1.8, '#a86f12'); }
  if (L.neck === 2) { g.strokeStyle = '#2f8a4c'; g.lineWidth = 5.5; g.beginPath(); g.ellipse(38, -51, 9, 6, .5, 0, 7); g.stroke(); [[30, -54], [36, -45], [45, -46], [44, -55]].forEach(q => dot(q[0], q[1], 1.9, '#ff5d5d')); }
  if (L.neck === 3) { g.strokeStyle = '#d8434e'; g.lineWidth = 6; g.beginPath(); g.moveTo(32, -53); g.lineTo(46, -58); g.stroke(); g.beginPath(); g.moveTo(36, -52); g.quadraticCurveTo(33, -44, 37 + Math.sin(p) * 2, -36); g.stroke(); g.strokeStyle = '#fff6e0'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(33, -42); g.lineTo(39, -41); g.moveTo(38, -58); g.lineTo(40, -52); g.stroke(); }
  if (L.neck === 4) { g.strokeStyle = '#2a4a3a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(31, -47); g.quadraticCurveTo(40, -46, 46, -58); g.moveTo(35, -57); g.quadraticCurveTo(42, -58, 47, -67); g.stroke(); [[33, -46.5], [39, -47], [44, -53], [37, -57.5], [43, -61]].forEach((q, i) => dot(q[0], q[1], 2.3, ['#ffd257', '#ff5d6c', '#6fdc9f', '#7db4ff', '#ffd257'][i])); }
  if (L.neck === 5) { g.strokeStyle = '#ffd257'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, -51); g.lineTo(46, -57); g.stroke(); [[34, -47, '#d8434e'], [39, -49, '#2f6fd6'], [44, -52, '#4b9a52']].forEach(q => { dot(q[0], q[1], 2.6, q[2]); g.fillStyle = q[2]; g.fillRect(q[0] - 1.8, q[1], 3.6, 6); }); }
  // โหราจารย์
  g.fillStyle = H.robe;
  g.beginPath(); g.moveTo(-10, -62); g.quadraticCurveTo(-9, -88, 1, -91); g.quadraticCurveTo(11, -88, 11, -62); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(3, -68); g.lineTo(13, -66); g.lineTo(12, -50); g.lineTo(5, -50); g.closePath(); g.fill();
  g.strokeStyle = '#8a5a2e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(17, -73); g.quadraticCurveTo(32, -66, 47, -73); g.stroke();
  g.strokeStyle = H.robe; g.lineWidth = 6; g.beginPath(); g.moveTo(3, -83); g.lineTo(9, -74); g.lineTo(16, -74); g.stroke();
  g.fillStyle = H.skin; g.beginPath(); g.arc(17.5, -74, 2.6, 0, 7); g.fill();
  drawHead(g, L, H, col, w);
  g.restore();
}

/* หัวกับหมวก ใช้ร่วมกันทั้งโหราจารย์และทูตสวรรค์ ศูนย์กลางหน้าอยู่ที่ (2,-97) */
function drawHead(g, L, H, col, w) {
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; g.fillStyle = H.skin;
  g.beginPath(); g.arc(2, -97, 7.4, 0, 7); g.fill();
  // ผม หนวดเครา
  g.fillStyle = H.beard;
  g.beginPath(); g.arc(-3.5, -98, 5, 1.6, 5); g.fill();
  if (L.hat > 3) { g.beginPath(); g.arc(1.4, -98.4, 7.8, Math.PI * .95, Math.PI * 1.93); g.quadraticCurveTo(3, -101, -5.5, -96); g.fill(); }
  g.beginPath();
  if (L.beard === 1) { g.moveTo(-2, -95); g.quadraticCurveTo(0, -87.5, 6, -88.5); g.quadraticCurveTo(9.5, -91, 9, -94.5); g.quadraticCurveTo(4, -92.5, 1, -95.5); }
  if (L.beard === 2) { g.moveTo(-3, -98); g.quadraticCurveTo(-2, -84, 6, -85); g.quadraticCurveTo(10, -89, 9, -95); g.quadraticCurveTo(4, -93, 2, -97); }
  if (L.beard === 3) { g.moveTo(-3, -98); g.quadraticCurveTo(-3, -82, 6, -74); g.quadraticCurveTo(12, -84, 9, -95); g.quadraticCurveTo(4, -93, 2, -97); }
  if (L.beard === 4) { g.ellipse(6.6, -94.4, 3.6, 1.6, .15, 0, 7); }
  g.fill();
  g.fillStyle = '#22140c'; g.beginPath(); g.arc(5.6, -98.6, 1.1, 0, 7); g.fill();
  // หมวก
  g.fillStyle = '#ffd257'; g.strokeStyle = '#b97b14'; g.lineWidth = 0.8;
  if (L.hat === 0) {
    g.beginPath(); g.moveTo(-6, -102); g.lineTo(-7.5, -112); g.lineTo(-2.5, -107); g.lineTo(1.5, -114.5); g.lineTo(5.5, -107); g.lineTo(10.5, -112); g.lineTo(9.5, -102); g.closePath(); g.fill(); g.stroke(); dot(1.6, -104.6, 1.6, col);
  } else if (L.hat === 1) {
    g.fillStyle = H.cape; g.beginPath(); g.ellipse(1.6, -108, 7.6, 7.5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#ffd257'; g.beginPath(); g.roundRect ? g.roundRect(-7, -107.5, 17.4, 6, 1.5) : g.rect(-7, -107.5, 17.4, 6); g.fill(); g.stroke();
    g.lineWidth = 2; g.strokeStyle = '#ffd257'; g.beginPath(); g.moveTo(-5.5, -107); g.quadraticCurveTo(-4, -117, 1.6, -117); g.quadraticCurveTo(7.5, -117, 8.8, -107); g.moveTo(1.6, -107); g.lineTo(1.6, -118); g.stroke(); dot(1.6, -119, 2.2, '#ff5d6c'); dot(-3.6, -104.5, 1.3, '#5fc4ff'); dot(1.6, -104.5, 1.5, '#ff5d6c'); dot(6.8, -104.5, 1.3, '#5fc4ff');
  } else if (L.hat === 2) {
    g.fillStyle = H.robe; g.beginPath(); g.ellipse(1.4, -105.5, 10.4, 6.6, -.06, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,14,40,.3)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-8, -104); g.quadraticCurveTo(0, -110, 11, -106); g.moveTo(-7, -108.5); g.quadraticCurveTo(2, -112, 9, -102); g.stroke(); dot(5, -106.5, 2, '#ffd257');
  } else if (L.hat === 3) {
    g.fillStyle = '#fbf6ea'; g.beginPath(); g.moveTo(8.6, -101); g.quadraticCurveTo(7, -107.5, 1, -107); g.quadraticCurveTo(-8, -106, -8, -96); g.quadraticCurveTo(-9, -86, -13, -80); g.lineTo(-1, -84); g.quadraticCurveTo(-4, -93, -1.5, -99.5); g.closePath(); g.fill(); g.strokeStyle = H.robe; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-7.4, -100.5); g.quadraticCurveTo(0, -104.5, 8.8, -101.5); g.stroke();
  } else if (L.hat === 4) {
    g.fillStyle = '#d8323f'; g.beginPath(); g.moveTo(-7, -102.5); g.quadraticCurveTo(-5, -116, -15, -112 + w * .4); g.quadraticCurveTo(-5, -124, 4, -114); g.quadraticCurveTo(9, -109, 10, -102.5); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(1.6, -102.6, 9.8, 2.7, 0, 0, 7); g.fill(); dot(-15.5, -111 + w * .4, 3.2, '#fff');
  } else if (L.hat === 5) {
    g.strokeStyle = '#3f8f4c'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -102.6); g.quadraticCurveTo(1.6, -106.5, 9, -102.6); g.stroke(); [[-5.5, '#ff8fb0'], [-1, '#fff6e0'], [3.6, '#ffd257'], [8, '#ff8fb0']].forEach((q, i) => { const y = i % 3 ? -105.3 : -103.6; dot(q[0], y, 2.7, q[1]); dot(q[0], y, .9, '#d9822b'); });
  } else if (L.hat === 6) {
    g.strokeStyle = '#8a5a30'; g.lineWidth = 2.3; [[-3, -1], [6, 1]].forEach(([x, d]) => { g.beginPath(); g.moveTo(x, -105); g.quadraticCurveTo(x + d * 2, -112, x + d * 6, -118); g.moveTo(x + d * 2.2, -111); g.lineTo(x - d * 1.5, -116); g.moveTo(x + d * 4, -114.5); g.lineTo(x + d * 8.5, -113.5); g.stroke(); }); g.strokeStyle = '#d8323f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-6, -102.6); g.quadraticCurveTo(1.6, -107, 9, -102.6); g.stroke();
  }
}

/* ทูตสวรรค์: จุด (0,0) คือชายเสื้อ กลางตัวอยู่ราว (0,-60) หันหน้าไปทางขวา flap 1 ถึง 0 คือจังหวะกระพือ */
function drawAngel(g, o) {
  const L = unpack(o.hero), col = o.team === 'solo' ? CLOTH[L.cloth] : teamOf(o.team).c, H = { robe: CLOTH[L.robe], cape: shade(CLOTH[L.cape], .72), skin: SKIN[L.skin], beard: HAIR[L.hair] };
  const f = o.flap || 0, w = Math.sin((o.t || 0) * 5) * 3, ang = -.35 + Math.sin(f * Math.PI) * 1.05 + w * .02;
  const wing = (k, c, tip) => {
    g.save(); g.translate(-5, -76); g.rotate(-ang * k); g.fillStyle = c; g.beginPath(); g.moveTo(4, 6); g.bezierCurveTo(-14, -30, -44, -40, -66, -30); g.quadraticCurveTo(-58, -20, -56, -12); g.quadraticCurveTo(-48, -10, -46, 0); g.quadraticCurveTo(-36, 0, -33, 10); g.quadraticCurveTo(-20, 8, -14, 16); g.quadraticCurveTo(-4, 16, 4, 6); g.fill();
    g.strokeStyle = tip; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-63, -29); g.quadraticCurveTo(-40, -30, -16, -8); g.stroke(); g.lineWidth = 1.4; g.globalAlpha = .55; [[-54, -14, -34, -20], [-44, -2, -26, -12], [-31, 8, -16, -3]].forEach(q => { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.stroke(); }); g.globalAlpha = 1; g.restore();
  };
  g.save(); g.lineCap = g.lineJoin = 'round';
  wing(.72, '#d5d9ee', CLOTH[L.cape]);
  g.fillStyle = H.robe; g.beginPath(); g.moveTo(-9, -84); g.quadraticCurveTo(1, -94, 11, -84); g.quadraticCurveTo(16, -48, 10, -14 + w * .5); g.quadraticCurveTo(-2, -4 + w, -12, -10 + w); g.quadraticCurveTo(-22, -4 + w, -30, -12 + w * 1.6); g.quadraticCurveTo(-14, -44, -9, -84); g.fill();
  g.strokeStyle = 'rgba(20,14,40,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -52); g.quadraticCurveTo(-6, -30, -14, -14 + w); g.moveTo(6, -52); g.quadraticCurveTo(6, -30, 1, -12 + w); g.stroke();
  g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.moveTo(-11, -58); g.quadraticCurveTo(2, -52, 13, -58); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(-8, -56); g.quadraticCurveTo(-18, -44, -24 + w, -30); g.stroke();
  // แตรประกาศข่าวดี
  g.strokeStyle = '#ffd257'; g.lineWidth = 3; g.beginPath(); g.moveTo(17, -84); g.lineTo(40, -90); g.stroke(); g.fillStyle = '#ffd257'; g.beginPath(); g.moveTo(38, -92); g.lineTo(50, -100); g.lineTo(53, -86); g.lineTo(39, -88); g.fill();
  g.strokeStyle = H.robe; g.lineWidth = 7; g.beginPath(); g.moveTo(4, -80); g.lineTo(14, -72); g.lineTo(20, -82); g.stroke(); g.fillStyle = H.skin; g.beginPath(); g.arc(21, -85, 3, 0, 7); g.fill();
  drawHead(g, L, H, col, w);
  g.strokeStyle = '#ffe39a'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(1.5, L.hat === 1 ? -126 : L.hat === 7 || L.hat === 5 ? -114 : -121, 11, 3.4, 0, 0, 7); g.stroke();
  wing(1, '#ffffff', CLOTH[L.cape]);
  g.restore();
}
/* ตัวละครตามเกมที่กำลังเล่น ใช้ในอันดับและจอพิธีกร */
const GAMES = { angel: ['ทูตสวรรค์', 'นำข่าวดี'], camel: ['ตามดาว', 'ไปเบธเลเฮม'] };
const isAngel = () => RULE.game === 'angel';
function drawHero(g, o) { if (!isAngel()) return drawCamel(g, o); const p = o.phase || 0; g.save(); g.translate(12, Math.sin(p) * 3 - 6); g.scale(.86, .86); drawAngel(g, { ...o, t: p, flap: .5 + .5 * Math.sin(p * 1.4) }); g.restore(); }

/* ดาวเบธเลเฮม แปดแฉก แฉกล่างยาว */
function drawStar(g, x, y, r, t) {
  g.save(); g.translate(x, y);
  const gl = g.createRadialGradient(0, 0, 0, 0, 0, r * 4.2);
  gl.addColorStop(0, 'rgba(255,240,190,.75)'); gl.addColorStop(.3, 'rgba(255,214,130,.24)'); gl.addColorStop(1, 'rgba(255,200,110,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 4.2, 0, 7); g.fill();
  const k = 1 + Math.sin(t * 2.2) * .07;
  const ray = (len, wid, a) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -len); g.lineTo(wid, 0); g.lineTo(0, wid); g.lineTo(-wid, 0); g.closePath(); g.fill(); g.restore(); };
  g.fillStyle = '#ffe2a0'; for (let i = 0; i < 4; i++) ray(r * .85 * k, r * .17, Math.PI / 4 + i * Math.PI / 2);
  g.fillStyle = '#fffaf0'; ray(r * 1.5 * k, r * .2, 0); ray(r * 1.3 * k, r * .2, Math.PI / 2); ray(r * 1.3 * k, r * .2, -Math.PI / 2); ray(r * 3 * k, r * .2, Math.PI);
  g.restore();
}

/* อันดับทีม: รวมคะแนน 5 คนแรกของทีม (l ต้องเรียงจากมากไปน้อยแล้ว) */
const TOP = 5;
function teamRank(l) {
  const r = liveTeams().map((t, i) => { const m = l.filter(e => e.team === t.id); return { key: 't:' + t.id, team: t.id, name: t.name, m, score: m.slice(0, TOP).reduce((a, e) => a + e.score, 0), hero: m[0] ? m[0].hero : isAngel() ? ANGELS[i % 3] : HEROES[i % 3].code }; }).sort((a, b) => b.score - a.score);
  r.forEach((x, i) => x.rank = i && r[i - 1].score === x.score ? r[i - 1].rank : i + 1); return r;
}
