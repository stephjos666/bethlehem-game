/* ================= เกมทูตสวรรค์นำข่าวดี =================
   แตะเพื่อกระพือปีก บินลอดช่อง ชนครั้งเดียวจบ ทุก 5 ด่านมีประตูคำตอบ 2 ช่อง
   โลกสูง 760 หน่วยเท่ากันทุกจอ ความยากจึงเท่ากันทุกเครื่อง */
const A_TOP = 104, A_GY = 690, A_G = 1500, A_UP = 430, A_R = 17, A_W = 62, A_GOAL = 30, A_OPEN = [[118, 288], [508, 678]];
const aSpd = i => 168 + 132 * Math.min(1, i / 32);
function aFresh() { return { y: 380, vy: 0, on: false, gates: [], its: [], nx: 520, gi: 0, pc: 390, n: 0, sh: 0, inv: 0, q: null, flap: 0, tr: 0, bonusGate: false }; }
function aGen() {
  const a = S.a;
  while (a.nx < S.d + VW + 700) {
    const i = a.gi++, r = S.r, k = Math.min(1, i / 32), v = aSpd(i);
    if (QS.length && i % 5 === 3) { a.gates.push({ x: a.nx + 90, w: 74, q: true, i }); a.pc = 398; a.nx += 90 + 74 + v * 1.75; continue; }
    const gap = 208 - 66 * k + Math.max(0, 5 - i) * 5, ms = 105 + 130 * Math.min(1, i / 9), amp = i > 11 && r() < .4 ? 20 + 34 * k : 0;
    const lo = A_TOP + gap / 2 + 10 + amp, hi = A_GY - gap / 2 - 12 - amp, c = Math.max(lo, Math.min(hi, a.pc + (r() * 2 - 1) * ms));
    a.gates.push({ x: a.nx, w: A_W, c, g: gap, amp, ph: r() * 6, i });
    const sp = v * (1.62 - .3 * k);
    if (r() < .55) a.its.push({ x: a.nx + A_W + (sp - A_W) / 2 + A_W * .2, y: Math.max(150, Math.min(640, c + (r() * 2 - 1) * 120)) });
    a.pc = c; a.nx += A_W + sp;
  }
}
const aC = o => o.amp ? o.c + Math.sin(T * 1.7 + o.ph) * o.amp : o.c;
function aTap() {
  const a = S.a; if (S.dead) return;
  if (a.q) { if (a.q.lock <= 0) { a.q.o.sp = aSp(a.q); aGo(true); } return; }
  a.on = true; a.vy = -A_UP; a.flap = 1; play('flap'); $('ban').classList.remove('on');
}
/* ---------- ประตูคำตอบ: เวลาหยุดให้อ่าน แล้วแตะเพื่อบินต่อ ---------- */
function aAsk(o) {
  const q = draw1(), flip = Math.random() < .5, tot = Math.min(10, 3.4 + (q.q.length + q.a.length + q.b.length) * .055);
  o.asked = q; o.opt = flip ? [q.b, q.a] : [q.a, q.b]; S.a.q = { o, t: tot, tot, lock: 1.3 };
  $('ga').textContent = o.opt[0]; $('gb').textContent = o.opt[1]; $('gq').querySelector('h2').textContent = q.q; $('gq').hidden = false; $('gh').classList.remove('on'); $('gh').textContent = 'อ่านคำถามก่อน'; $('ban').classList.remove('on'); play('item', 0);
}
// ยิ่งแตะบินต่อเร็ว คะแนนตอบถูกยิ่งมาก: 150 ถึง 450
const aSp = q => 150 + Math.round(30 * Math.max(0, Math.min(1, q.t / (q.tot - 1.3)))) * 10;
function aGo(tap) { const a = S.a; a.q = null; $('gq').hidden = true; a.vy = tap ? -A_UP * .8 : 0; a.on = true; a.flap = 1; if (tap) play('flap'); }
function aHurt(why, low) {
  const a = S.a; if (a.inv > 0) { if (low) a.vy = -A_UP * 1.15; return false; }
  if (a.sh) { a.sh = 0; a.inv = 1.3; a.vy = low ? -A_UP * 1.2 : -A_UP * .6; S.shake = .3; play('smash'); pop('โล่แตก', CX + 30, GY - a.y + 50, '#ffab9f'); return false; }
  play('hit'); if (navigator.vibrate) try { navigator.vibrate(80); } catch (e) {} S.shake = .35; finish(why); return true;
}
function aStep(dt) {
  const a = S.a; a.flap = Math.max(0, a.flap - dt * 3.2); S.shake = Math.max(0, S.shake - dt);
  if (S.dead) { S.dead += dt; a.vy += A_G * dt; a.y = Math.min(A_GY - 8, a.y + a.vy * dt); return; }
  if (S.counting && shut()) closed();
  a.inv = Math.max(0, a.inv - dt);
  if (a.q) {
    a.q.lock -= dt; a.q.t -= dt; a.y += (398 + Math.sin(T * 4) * 5 - a.y) * Math.min(1, dt * 6); a.vy = 0; if (Math.sin(T * 7) > .96) a.flap = 1;
    $('gt').firstChild.style.transform = 'scaleX(' + Math.max(0, a.q.t / a.q.tot) + ')'; if (a.q.lock <= 0) { $('gh').classList.add('on'); const h = 'แตะบินต่อตอนนี้ ตอบถูกได้ +' + aSp(a.q); if ($('gh').textContent !== h) $('gh').textContent = h; } if (a.q.t <= 0) aGo(false); return;
  }
  if (!a.on) { a.y += (380 + Math.sin(T * 3.4) * 8 - a.y) * Math.min(1, dt * 5); if (Math.sin(T * 6) > .95) a.flap = 1; return; }
  const v = aSpd(a.n); S.d += v * dt; a.vy = Math.min(620, a.vy + A_G * dt); a.y += a.vy * dt; aGen();
  if (a.y < 24) { a.y = 24; a.vy = Math.max(0, a.vy); }
  if (a.y > A_GY - A_R) { a.y = A_GY - A_R; if (aHurt('hit', true)) return; }
  const st = stageAt(S.d / 10 * S.mk); if (st > S.stage) { S.stage = st; song(SONGS[(st - 1) % 5]); banner(ASTAGE[st][0], ASTAGE[st][1]); }
  a.tr += dt; if (a.tr > .045) { a.tr = 0; trail(CX - 18, GY - a.y - 6); }
  for (const o of a.gates) {
    const x0 = o.x - S.d, near = x0 < A_R + 2 && x0 + o.w > -A_R - 2;
    if (o.q && !o.asked && x0 <= Math.max(200, v * 1.4)) { aAsk(o); return; }
    if (near && !o.hit) {
      const op = o.q ? A_OPEN : [[aC(o) - o.g / 2, aC(o) + o.g / 2]], dx = Math.max(x0, Math.min(0, x0 + o.w)); // จุดที่ใกล้ที่สุดของเสา
      const ry = Math.sqrt(Math.max(0, A_R * A_R - dx * dx)), hit = !op.some(([t, b]) => a.y - ry >= t && a.y + ry <= b);
      if (hit && a.inv <= 0) { o.hit = 1; if (aHurt('hit')) return; }
    }
    if (o.q && !o.judged && x0 + o.w * .45 < 0) {
      o.judged = true; const ok = o.opt[a.y < 398 ? 0 : 1] === o.asked.a; S.log.push({ q: o.asked, ok }); o.ok = ok;
      if (ok) { S.streak++; const pts = (o.sp || 150) + Math.min(4, S.streak - 1) * 50; S.bonus += pts; const had = a.sh; a.sh = 1; play('set'); pop('ถูกต้อง +' + pts + (had ? '' : ' ได้โล่'), VW / 2, GY - 330, '#8be0ae'); for (let n = 0; n < 24; n++) puff(CX, GY - a.y, ['#ffd257', '#8be0ae', '#fff6d8'][n % 3], 220); }
      else { S.streak = 0; deck.again.push(o.asked.id); store.set('deck', deck); if (a.inv > 0) a.inv = 0; pop('ผิด คำตอบคือ ' + o.asked.a, VW / 2, GY - 330, '#ffab9f'); if (aHurt('quiz')) return; }
    }
    if (!o.done && x0 + o.w < -A_R) {
      o.done = 1; a.n++; if (!o.q) { S.bonus += 100; play('gate'); }
      if (a.n === A_GOAL) { S.arrived = true; S.bonus += 1000; pop('ถึงเบธเลเฮม +1,000', VW / 2, GY - 380, '#ffd257'); play('star'); }
    }
  }
  for (const i of a.its) if (!i.got && Math.abs(i.x - S.d) < 30 && Math.abs(i.y - a.y) < 34) { i.got = 1; S.bonus += 50; S.cnt[0]++; play('item', S.cnt[0] % 3); pop('+50', CX + 10, GY - i.y + 24, '#ffe39a'); }
  while (a.gates.length && a.gates[0].x < S.d - 500) a.gates.shift();
  while (a.its.length && a.its[0].x < S.d - 500) a.its.shift();
}
const ASTAGE = [['นาซาเร็ธ', 'กาเบรียลมาหาพระนางมารีย์ (ลูกา 1:26-27)'], ['กรุงเยรูซาเล็ม', 'กาเบรียลปรากฏในพระวิหาร (ลูกา 1:11)'], ['ทุ่งเลี้ยงแกะ', 'ทูตสวรรค์แจ้งข่าวดีแก่คนเลี้ยงแกะ (ลูกา 2:9-10)'], ['เบธเลเฮม', 'พระผู้ไถ่ประสูติในเมืองของดาวิด (ลูกา 2:11)'], ['รุ่งเช้า', 'คนเลี้ยงแกะกลับไปพลางถวายพระพรพระเจ้า (ลูกา 2:20)']];
const TRAIL = [null, ['#ffe39a', '#fffaf0'], ['#ff8a8a', '#ffd257', '#7be0a8', '#7db4ff', '#d79bff'], ['#ffffff', '#dff1ff'], ['#ff8fb0', '#ffd0de'], ['#7be0a8', '#4b9a52']];
function trail(x, y) { const c = TRAIL[unpack(me.wing).neck]; if (c) S.fx.push({ x, y: y + (Math.random() - .5) * 16, vx: -90 - Math.random() * 60, vy: 40 + Math.random() * 30, l: .6, c: c[Math.floor(Math.random() * c.length)], s: 2 + Math.random() * 3 }); }

/* ---------- วาด ---------- */
const PIL = [['#a8694f', '#c98a64', '#7d4a3e'], ['#b8a27c', '#dcc79c', '#8d7a5c'], ['#6d5a3c', '#8f7a4e', '#4c3f2a'], ['#8d6f86', '#b393a6', '#634b66'], ['#a8694f', '#c98a64', '#7d4a3e']];
function pillar(x, y0, y1, w, st, edge, up) {
  const c = PIL[st]; if (y1 - y0 < 1) return; g.fillStyle = c[0]; g.fillRect(x, y0, w, y1 - y0); g.fillStyle = c[2]; g.fillRect(x + w * .78, y0, w * .22, y1 - y0);
  g.save(); g.beginPath(); g.rect(x, y0, w, y1 - y0); g.clip(); g.strokeStyle = c[2]; g.lineWidth = 2; const s = up ? y1 : y0, d = up ? -1 : 1;
  for (let k = 0; k * 26 < y1 - y0; k++) { const y = s + d * k * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); const m = x + w * (k % 2 ? .32 : .62); g.moveTo(m, y); g.lineTo(m, y + d * 26); g.stroke(); }
  g.restore();
  const cy = up ? y1 - 20 : y0; g.fillStyle = c[1]; rr(x - 7, cy, w + 14, 20, 5); g.fillStyle = edge; g.fillRect(x - 3, up ? y1 - 5 : y0, w + 6, 5);
}
function aDraw() {
  const a = S.a; g.setTransform(K, 0, 0, K, 0, 0); GY = A_GY; CX = CXB; const P = palette(S.d / 10 * S.mk);
  if (S.shake) g.translate((Math.random() - .5) * 30 * S.shake, (Math.random() - .5) * 24 * S.shake);
  const q = g.createLinearGradient(0, 0, 0, GY); q.addColorStop(0, P[0]); q.addColorStop(.6, P[1]); q.addColorStop(1, P[2]); g.fillStyle = q; g.fillRect(-20, -20, VW + 40, GY + 24);
  g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const w = VW * 1.2, x = ((hash(i) * w - S.d * .02) % w + w) % w; g.globalAlpha = .3 + .45 * Math.abs(Math.sin(T * (.6 + hash(i + 9)) + i)); g.beginPath(); g.arc(x, hash(i + 200) * GY * .72, .8 + hash(i + 50) * 1.4, 0, 7); g.fill(); } g.globalAlpha = 1;
  drawStar(g, VW * .8, 190, 15, T); hills(.12, 70, 30, P[3], 1); props(P);
  for (const o of a.gates) {
    const x = o.x - S.d + CX, st = stageAt(o.i * 100); if (x < -120 || x > VW + 40) continue;
    if (o.q) {
      const [t, b] = A_OPEN, C = ['#7db4ff', '#ffd257']; pillar(x, -20, t[0], o.w, st, C[0], true); pillar(x, t[1], (t[1] + b[0]) / 2, o.w, st, C[0], false); pillar(x, (t[1] + b[0]) / 2, b[0], o.w, st, C[1], true); pillar(x, b[1], GY, o.w, st, C[1], false);
      [t, b].forEach((z, i) => { const bad = o.judged && o.opt[i] !== o.asked.a; g.globalAlpha = bad ? .85 : .22; g.fillStyle = bad ? '#7a1f2c' : C[i]; g.fillRect(x + 8, z[0], o.w - 16, z[1] - z[0]); g.globalAlpha = 1; });
      if (o.asked && !a.q && !o.judged) { const u = Math.max(1, 560 / H); g.font = '600 ' + 19 * u + 'px Mitr,sans-serif'; g.textAlign = 'left'; [t, b].forEach((z, i) => { const s = o.opt[i], h = 36 * u, w = g.measureText(s).width + 24 * u, lx = Math.max(CX + 34, Math.min(x + o.w + 10, VW - w - 8)), ly = i ? z[0] - 12 - h : z[1] + 12; g.fillStyle = C[i]; rr(lx, ly, w, h, 10 * u); g.fillStyle = '#191433'; g.fillText(s, lx + 12 * u, ly + 25 * u); }); }
    } else { const c = aC(o), e = o.amp ? '#ff9a8c' : '#ffe39a'; pillar(x, -20, c - o.g / 2, o.w, st, e, true); pillar(x, c + o.g / 2, GY, o.w, st, e, false); }
  }
  for (const i of a.its) { const x = i.x - S.d + CX; if (!i.got && x > -30 && x < VW + 30) drawStar(g, x, i.y + Math.sin(T * 4 + i.x) * 3, 9, T * 2); }
  const q2 = g.createLinearGradient(0, GY, 0, VH); q2.addColorStop(0, P[5]); q2.addColorStop(1, P[4]); g.fillStyle = q2; g.fillRect(-20, GY, VW + 40, VH - GY + 20); g.fillStyle = P[6]; g.fillRect(-20, GY, VW + 40, 7);
  g.fillStyle = 'rgba(60,25,50,.16)'; const i0 = Math.floor(S.d / 58) - 3; for (let i = i0; i * 58 < S.d + VW + 60; i++) { g.beginPath(); g.ellipse(i * 58 - S.d + hash(i + 3) * 30, GY + 22 + hash(i) * 40, 12 + hash(i + 7) * 20, 3, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(40,15,40,.25)'; g.beginPath(); g.ellipse(CX, GY + 5, Math.max(8, 26 - (GY - a.y) * .03), 4, 0, 0, 7); g.fill();
  if (a.q) { g.fillStyle = 'rgba(12,11,46,.45)'; g.fillRect(-20, -20, VW + 40, VH + 40); }
  for (const f of S.fx) { g.globalAlpha = Math.max(0, Math.min(1, f.l * 2)); g.fillStyle = f.c; g.beginPath(); g.arc(f.x, GY - f.y, f.s, 0, 7); g.fill(); } g.globalAlpha = 1;
  if (!(a.inv > 0 && Math.sin(T * 34) > .2)) {
    g.save(); g.translate(CX, a.y); g.rotate(S.dead ? Math.min(1.5, S.dead * 4) : a.on && !a.q ? Math.max(-.32, Math.min(.5, a.vy / 1100)) : 0);
    if (a.sh) { g.strokeStyle = '#8be0ae'; g.lineWidth = 3; g.globalAlpha = .75 + .25 * Math.sin(T * 5); g.beginPath(); g.arc(0, 0, 35, 0, 7); g.stroke(); g.fillStyle = 'rgba(139,224,174,.16)'; g.fill(); g.globalAlpha = 1; }
    g.scale(.6, .6); g.translate(0, 60); drawAngel(g, { flap: a.flap, t: T, team: myTeam(), hero: me.wing }); g.restore();
  }
  g.textAlign = 'center'; for (const p of S.pop) { g.globalAlpha = Math.min(1, p.l * 2); g.font = '600 ' + 23 * Math.max(1, 560 / H) + 'px Mitr,sans-serif'; g.lineWidth = 5; g.strokeStyle = 'rgba(25,15,60,.8)'; g.lineJoin = 'round'; const w = g.measureText(p.t).width / 2, x = Math.max(w + 8, Math.min(VW - w - 8, p.x)), y = GY - p.y - (1 - p.l) * 34; g.strokeText(p.t, x, y); g.fillStyle = p.c; g.fillText(p.t, x, y); } g.globalAlpha = 1;
}
