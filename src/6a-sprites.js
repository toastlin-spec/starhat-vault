// 由 tools/extract-art.py 從第五篇和第二篇抽出，請不要手改
const h2 = (x, y, n = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
const peCache = {};
const PEOF = k => peCache[k] || (peCache[k] = { age: 0, swing: 0, walk: 0, x: 0, stopX: 0, mirror: 0, id: 1, phase: 1, vshield: 0, calm: false, rwFx: 0, hp: 1, max: 1, stun: 0, frz: 0 });
const HAT3 = {}, FAN3 = {}, CROWN3 = {}, ENEMY = {};
const shadow = (x, y, w) => { ctx.fillStyle = 'rgba(40,25,60,.22)'; ell(x, y, w, w * 0.3); ctx.fill(); };
function drawMage(x, y, s, pal, o) {
  const face = o.face === 'left' ? 'right' : o.face || 'down', side = face === 'right', back = face === 'up', t = o.t || 0, st = o.step ? Math.sin(o.step) : 0, k = pal.tall || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.face === 'left' ? -s : s, s); ctx.lineJoin = ctx.lineCap = 'round';
  const br = o.step ? -Math.abs(Math.cos(o.step)) * 3 : Math.sin(t * 3) * 1.5;
  for (const m of side ? [-1, 1] : [-1, 1]) { const q = m * st; ell(side ? q * 13 : m * 10, -3 - Math.max(0, side ? -Math.cos(o.step || 1.57) * m : q) * 7, 9, 5); fillStroke(pal.boot); }
  ctx.save(); ctx.scale(1, k); if (side) ctx.rotate(o.step ? 0.04 : 0);
  if (pal.long && !back) { ctx.beginPath(); ctx.moveTo(-30, -84 + br); ctx.quadraticCurveTo(-42, -40, -28, -22); ctx.quadraticCurveTo(0, -32, 28, -22); ctx.quadraticCurveTo(42, -40, 30, -84 + br); ctx.closePath(); fillStroke(pal.hair); }
  if (pal.cape) { ctx.beginPath(); ctx.moveTo(-30, -3); ctx.quadraticCurveTo(-30, -36, -16, -52 + br); ctx.lineTo(16, -52 + br); ctx.quadraticCurveTo(30, -36, 30, -3); ctx.quadraticCurveTo(0, 7, -30, -3); ctx.closePath(); fillStroke(pal.cape); }
  if (!pal.cape || !back) {
    ctx.beginPath(); ctx.moveTo(-25, -4); ctx.quadraticCurveTo(-22, -32, -13, -46 + br); ctx.lineTo(13, -46 + br); ctx.quadraticCurveTo(22, -32, 25, -4); ctx.quadraticCurveTo(0, 4, -25, -4); ctx.closePath(); fillStroke(pal.robe);
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, -9); ctx.quadraticCurveTo(0, -2, 22, -9); ctx.stroke();
    if (!back) { const cx = side ? 7 : 0; ctx.beginPath(); ctx.moveTo(cx * 0.8, -44 + br); ctx.lineTo(cx, -8); ctx.stroke(); drawStar(cx, -30 + br * 0.5, 5.5, pal.trim, OUT, 2); } else drawStar(0, -26 + br * 0.5, 8, pal.trim, OUT, 2);
  } else { ctx.strokeStyle = pal.trim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-27, -9); ctx.quadraticCurveTo(0, 0, 27, -9); ctx.stroke(); drawStar(0, -28, 8, pal.trim, OUT, 2); }
  ctx.restore();
  ctx.translate(0, -(k - 1) * 46); const hy = -76 + br, dx = side ? 6 : 0;
  const staff = () => { if (!pal.staff) return; const sx = back ? -17 : side ? 19 : 17, a = (o.cast ? STAFF_CAST : 0.2 + Math.sin(t * 2) * 0.04 + st * 0.05) * (back ? -1 : 1); ctx.save(); ctx.translate(sx, -34 + br); ctx.rotate(a); rrect(-3.5, -72, 7, 82, 3.5); fillStroke(pal.staff, 3); ctx.strokeStyle = pal.orb; ctx.lineWidth = 3; for (let q = -64; q < 8; q += 14) { ctx.beginPath(); ctx.moveTo(-3, q + 6); ctx.lineTo(3, q); ctx.stroke(); } if (o.glow) drawGlow(0, -72, o.cast ? 46 : 26, o.glow, 0.6); circ(0, -72, 13); fillStroke(pal.orb, 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); for (let q = 0; q < 26; q++) { const an = q * 0.55, rr = q * 0.42; ctx.lineTo(Math.cos(an) * rr, -72 + Math.sin(an) * rr); } ctx.stroke(); ctx.restore(); circ(sx, -34 + br, 7); fillStroke(pal.skin, 3); };
  if (back) staff();
  if (pal.hood) {
    // 兜帽：只看得到嘴巴
    ctx.beginPath(); ctx.moveTo(-31, hy + 24); ctx.quadraticCurveTo(-42, hy - 26, -8, hy - 40); ctx.quadraticCurveTo(4, hy - 48, 12, hy - 40); ctx.quadraticCurveTo(42, hy - 24, 31, hy + 24); ctx.quadraticCurveTo(0, hy + 36, -31, hy + 24); ctx.closePath(); fillStroke(pal.hood);
    if (!back) { ctx.save(); ell(dx * 0.7, hy + 6, 22, 23); fillStroke('#2b2140', 3.5); ctx.clip(); ell(dx * 0.7, hy + 22, 20, 16); ctx.fillStyle = pal.skin; ctx.fill(); ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.beginPath(); if (o.sad) ctx.arc(dx, hy + 24, 4.5, 1.15 * Math.PI, 1.85 * Math.PI); else ctx.arc(dx, hy + 16, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    else { ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, hy + 16); ctx.quadraticCurveTo(-24, hy - 14, -6, hy - 28); ctx.stroke(); }
    ctx.restore(); return;
  }
  if (back) { circ(0, hy, 30); fillStroke(pal.hair); ctx.strokeStyle = 'rgba(58,42,74,.35)'; ctx.lineWidth = 3; for (const a of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(a, hy - 8); ctx.quadraticCurveTo(a * 1.2, hy + 10, a * 0.9, hy + 26); ctx.stroke(); } ell(-26, hy + 8, 8, 12); fillStroke(pal.hair); ell(26, hy + 8, 8, 12); fillStroke(pal.hair); }
  else {
    ell(-24 + (side ? -2 : 0), hy + 6, 9, 13); fillStroke(pal.hair); if (!side) { ell(24, hy + 6, 9, 13); fillStroke(pal.hair); }
    circ(0, hy, 30); fillStroke(pal.skin); if (side) { ell(-17, hy + 7, 11, 17); fillStroke(pal.hair, 0); }
    ctx.fillStyle = pal.hair; ctx.beginPath(); ctx.moveTo(-28, hy - 8); ctx.quadraticCurveTo(-16, hy - 2, -8 + dx, hy - 14); ctx.quadraticCurveTo(dx, hy - 4, 10 + dx * 0.6, hy - 14); ctx.quadraticCurveTo(20, hy - 3, 28, hy - 8); if (pal.nohat) ctx.arc(0, hy, 29, -0.28, Math.PI + 0.28, true); else { ctx.lineTo(28, hy - 24); ctx.lineTo(-28, hy - 24); } ctx.closePath(); ctx.fill();
    const e1 = -10 + dx * 1.5, e2 = 10 + dx * 1.3; ctx.fillStyle = ctx.strokeStyle = pal.eye;
    if (pal.smile) { ctx.lineWidth = 3.2; for (const q of [e1, e2]) { ctx.beginPath(); ctx.arc(q, hy + 6, 5.5, 1.1 * Math.PI, 1.9 * Math.PI); ctx.stroke(); } }
    else if (o.sad || (t % 4) > 3.86) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(e1 - 5, hy + 3); ctx.lineTo(e1 + 5, hy + 3); ctx.moveTo(e2 - 5, hy + 3); ctx.lineTo(e2 + 5, hy + 3); ctx.stroke(); }
    else { ell(e1, hy + 2, 4.8, 6.8); ctx.fill(); ell(e2, hy + 2, 4.8, 6.8); ctx.fill(); ctx.fillStyle = '#fff'; circ(e1 + 1.5, hy - 1, 2); ctx.fill(); circ(e2 + 1.5, hy - 1, 2); ctx.fill(); }
    if (pal.brow) { ctx.lineWidth = 5; ctx.strokeStyle = pal.hair; ctx.beginPath(); ctx.moveTo(e1 - 6, hy - 8); ctx.lineTo(e1 + 5, hy - 10); ctx.moveTo(e2 - 5, hy - 10); ctx.lineTo(e2 + 6, hy - 8); ctx.stroke(); } if (pal.nose) { circ((e1 + e2) / 2 + dx * 0.4, hy + 9, 4); ctx.fillStyle = pal.nose; ctx.fill(); }
    ctx.fillStyle = pal.blush; if (!side) { ell(-20, hy + 13, 6, 3.5); ctx.fill(); } ell(20 + (side ? 3 : 0), hy + 13, 6, 3.5); ctx.fill();
    ctx.beginPath(); if (o.sad) ctx.arc(dx, hy + 20, 5, 1.15 * Math.PI, 1.85 * Math.PI); else ctx.arc(dx * 1.4, hy + 12, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
    if (o.beard) { ctx.beginPath(); ctx.moveTo(-22, hy + 8); ctx.quadraticCurveTo(-20, hy + 40, 2, hy + 48); ctx.quadraticCurveTo(24, hy + 40, 26, hy + 8); ctx.quadraticCurveTo(14, hy + 18, 2, hy + 14); ctx.quadraticCurveTo(-10, hy + 18, -22, hy + 8); ctx.closePath(); fillStroke('#f4f4fa', 3); }
  }
  const hb = hy - 20; if (pal.nohat) { ctx.beginPath(); ctx.arc(0, hy, 30, Math.PI * 1.06, Math.PI * 1.94); ctx.quadraticCurveTo(14, hy - 4, dx, hy - 14); ctx.quadraticCurveTo(-14, hy - 4, -29, hy - 6); ctx.closePath(); fillStroke(pal.hair); if (!back) staff(); ctx.restore(); return; } ctx.save(); ctx.translate(0, hb); if (back) ctx.scale(-1, 1); hatShape(pal, Math.sin(t * 2) * 3 + st * 2, o.glow); ctx.restore();
  if (!back) staff(); ctx.restore();
}
function hatShape(pal, sw, glow) {
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-12, -50, 26 + sw, -74); ctx.quadraticCurveTo(12, -40, 26, 0); ctx.closePath(); fillStroke(pal.hat);
  ctx.beginPath(); ctx.moveTo(-25, -3); ctx.lineTo(25, -3); ctx.lineTo(22, -14); ctx.lineTo(-21, -14); ctx.closePath(); fillStroke(pal.trim, 3); ell(0, 0, 42, 9); fillStroke(pal.brim);
  drawStar(-1, -30, 4, '#ffe98a', OUT, 0); drawStar(11, -47, 3, '#ffe98a', OUT, 0); drawStar(26 + sw, -74, 9, glow || '#ffd84d', OUT, 3);
}
function drawOwlW(x, y, s, o) {
  const face = o.face || 'down', back = face === 'up', t = o.t || 0, fl = o.fly ? Math.sin(t * 17) * 0.9 : Math.sin(t * 5) * 0.16, dx = face === 'right' ? 4 : face === 'left' ? -4 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; const op = OWL_SKIN;
  ell(-6, -2, 5, 3); fillStroke('#ffb03d', 2.5); ell(6, -2, 5, 3); fillStroke('#ffb03d', 2.5);
  for (const m of [-1, 1]) { ctx.save(); ctx.translate(m * 16, -26); ctx.rotate(-m * (0.35 + (o.fly || o.cast ? 0.75 + fl * 0.75 : fl))); ell(m * 2, 7, 8, o.fly || o.cast ? 17 : 13); fillStroke(op.wing, 3); ctx.restore(); }
  ell(0, -22, 18, 21); fillStroke(op.body, 3.5); if (!back) { ell(dx * 0.7, -15, 11, 12); ctx.fillStyle = op.belly; ctx.fill(); } else { ctx.strokeStyle = op.wing; ctx.lineWidth = 3; for (const [a, b] of [[-6, -14], [6, -14], [0, -8]]) { ctx.beginPath(); ctx.arc(a, b, 4, 0.1, Math.PI - 0.1); ctx.stroke(); } }
  if (o.scarf) { rrect(-16, -13, 32, 8, 4); fillStroke('#e8484f', 2.5); }
  if (HAT3[o.head]) HAT3[o.head](back);
  if (o.muff) { ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, -30, 19, 1.12 * Math.PI, 1.88 * Math.PI); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#ff9fc4'; ctx.stroke(); for (const m of [-1, 1]) { circ(m * 18, -28, 6.5); fillStroke('#fff', 2.5); } }
  for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(m * 15, -36); ctx.lineTo(m * 14, -48); ctx.lineTo(m * 6, -40); ctx.closePath(); fillStroke(op.body, 3); }
  if (!back) { circ(-7 + dx, -28, 7.5); fillStroke('#fff', 2.5); circ(7 + dx, -28, 7.5); fillStroke('#fff', 2.5); ctx.fillStyle = OUT; if ((t % 5) > 4.85) { ctx.fillRect(-11 + dx, -29, 8, 2.5); ctx.fillRect(3 + dx, -29, 8, 2.5); } else { circ(-6.5 + dx * 1.4, -28, 3.6); ctx.fill(); circ(7.5 + dx * 1.4, -28, 3.6); ctx.fill(); } ctx.beginPath(); ctx.moveTo(-3 + dx, -22); ctx.lineTo(3 + dx, -22); ctx.lineTo(dx, -16); ctx.closePath(); fillStroke('#ffb03d', 2); }
  ctx.restore();
}
function drawBartonW(x, y, s, o) {
  const back = o.face === 'up', right = o.face === 'right' || o.face === 'down'; ctx.save(); ctx.translate(x, y); ctx.scale(right ? -s : s, s); ctx.lineJoin = ctx.lineCap = 'round';
  const st = o.step ? Math.sin(o.step) : 0; feet(st); ctx.translate(0, o.step ? -Math.abs(Math.cos(o.step)) * 2.5 : Math.sin((o.t || 0) * 3) * 0.8); const E = PEOF('bw'); E.swing = o.cast ? 0.15 : 0;
  if (!back) { drawBandit(E); ctx.beginPath(); ctx.moveTo(-20, -40); ctx.quadraticCurveTo(-24, -19, -8, -17); ctx.quadraticCurveTo(10, -19, 14, -38); ctx.quadraticCurveTo(-2, -29, -20, -40); ctx.closePath(); fillStroke('#6b3f22', 3); }
  else { ell(0, -24, 19, 17); fillStroke('#b4713f', 3.5); ctx.beginPath(); ctx.moveTo(-18, -17); ctx.quadraticCurveTo(0, -12, 18, -17); ctx.lineWidth = 5; ctx.strokeStyle = '#5b3a26'; ctx.stroke(); head(0, -52, 21); ctx.beginPath(); ctx.arc(0, -52, 21, Math.PI * 0.94, Math.PI * 0.06); ctx.quadraticCurveTo(0, -40, -20, -48); ctx.closePath(); fillStroke('#e8484f', 3.5); ctx.fillStyle = '#fff'; for (const [a, b] of [[-9, -60], [6, -66], [10, -54], [-3, -52]]) { circ(a, b, 2.2); ctx.fill(); } for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(m * 11, -36); ctx.lineTo(m * 3, -32); ctx.closePath(); fillStroke('#e8484f', 3); } circ(0, -45, 4); fillStroke('#e8484f', 3); }
  if (HAT3[o.head]) HAT3[o.head](back);
  if (o.cap) { ctx.beginPath(); ctx.moveTo(-23, -58); ctx.quadraticCurveTo(-22, -80, 0, -80); ctx.quadraticCurveTo(22, -80, 23, -58); ctx.closePath(); fillStroke('#a87a50', 3.5); rrect(-26, -64, 52, 11, 5); fillStroke('#fff', 3); for (const m of [-1, 1]) { ell(m * 23, -50, 5.5, 9); fillStroke('#fff', 2.5); } ctx.translate(0, -5); }
  if (!o.bare) { ctx.beginPath(); ctx.moveTo(-12, -72); ctx.lineTo(-9, -83); ctx.lineTo(-3, -75); ctx.lineTo(3, -86); ctx.lineTo(8, -75); ctx.lineTo(14, -81); ctx.lineTo(14, -69); ctx.lineTo(-12, -69); ctx.closePath(); fillStroke('#ffd84d', 2.5); } ctx.restore();
}
function drawFolk(kind, x, y, s, o) {
  const t = o.t || 0, b = Math.sin(t * 2.6) * 1.2; ctx.save(); ctx.translate(x, y); ctx.scale(o.face === 'left' ? -s : s, s); ctx.lineJoin = ctx.lineCap = 'round';
  const P = { girl: ['#ff9fc4', '#5a3f2e', '#ffe3c8'], baker: ['#ffffff', '#8a5a3c', '#ffd9b8'], guard: ['#6a8fc0', '#5a4a3a', '#ffd9b8'], grandma: ['#a58ad0', '#e8e4f0', '#ffe0c8'] }[kind], small = kind === 'girl' ? 0.82 : 1; ctx.scale(small, small);
  ell(-9, -3, 8, 5); fillStroke('#6b4a3a'); ell(9, -3, 8, 5); fillStroke('#6b4a3a');
  ctx.beginPath(); ctx.moveTo(-25, -4); ctx.quadraticCurveTo(-23, -34, -14, -48 + b); ctx.lineTo(14, -48 + b); ctx.quadraticCurveTo(23, -34, 25, -4); ctx.quadraticCurveTo(0, 4, -25, -4); ctx.closePath(); fillStroke(P[0]);
  if (kind === 'baker') { rrect(-13, -40 + b, 26, 34, 7); fillStroke('#ffd8b0', 3); } if (kind === 'guard') { rrect(-15, -44 + b, 30, 26, 6); fillStroke('#c8d4e8', 3.5); drawStar(0, -31 + b, 7, '#ffd84d', OUT, 2.5); } if (kind === 'grandma') { ctx.beginPath(); ctx.moveTo(-19, -46 + b); ctx.lineTo(19, -46 + b); ctx.lineTo(0, -20 + b); ctx.closePath(); fillStroke('#ffc4d8', 3.5); } if (kind === 'girl') { ctx.fillStyle = '#fff'; for (const [a, c] of [[-10, -16], [8, -20], [0, -32]]) { circ(a, c, 3); ctx.fill(); } }
  const hy = -78 + b; if (kind === 'girl') for (const m of [-1, 1]) { ell(m * 34, hy + 6, 10, 16); fillStroke(P[1]); circ(m * 27, hy - 6, 5); fillStroke('#ffe46b', 2.5); } if (kind === 'grandma') { circ(0, hy - 34, 14); fillStroke(P[1]); }
  ell(-23, hy + 4, 8, 13); fillStroke(P[1]); ell(23, hy + 4, 8, 13); fillStroke(P[1]); circ(0, hy, 29); fillStroke(P[2]);
  ctx.fillStyle = P[1]; ctx.beginPath(); ctx.moveTo(-27, hy - 6); ctx.quadraticCurveTo(-14, hy - 4, -4, hy - 15); ctx.quadraticCurveTo(12, hy - 4, 27, hy - 7); ctx.quadraticCurveTo(24, hy - 30, 0, hy - 30); ctx.quadraticCurveTo(-24, hy - 30, -27, hy - 6); ctx.closePath(); fillStroke(P[1], 3);
  ctx.fillStyle = OUT; if (kind === 'grandma') { ctx.lineWidth = 3; ctx.strokeStyle = OUT; for (const m of [-1, 1]) { ctx.beginPath(); ctx.arc(m * 10, hy + 6, 5, 1.1 * Math.PI, 1.9 * Math.PI); ctx.stroke(); } } else { ell(-9, hy + 3, 4.5, 6.4); ctx.fill(); ell(10, hy + 3, 4.5, 6.4); ctx.fill(); ctx.fillStyle = '#fff'; circ(-7.6, hy, 1.9); ctx.fill(); circ(11.4, hy, 1.9); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,120,150,.5)'; ell(-18, hy + 13, 6, 3.5); ctx.fill(); ell(19, hy + 13, 6, 3.5); ctx.fill(); ctx.beginPath(); ctx.arc(1, hy + 12, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  if (kind === 'baker') { rrect(-22, hy - 40, 44, 18, 5); fillStroke('#fff', 3.5); for (const p of [0, 1]) for (const [a, c, r] of [[-15, -50, 14], [15, -50, 14], [0, -58, 16]]) { circ(a, hy + c, r); if (p) { ctx.fillStyle = '#fff'; ctx.fill(); } else { ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); } } ctx.beginPath(); ctx.moveTo(-9, hy + 11); ctx.quadraticCurveTo(-3, hy + 7, 1, hy + 11); ctx.quadraticCurveTo(5, hy + 7, 11, hy + 11); ctx.lineWidth = 4; ctx.strokeStyle = P[1]; ctx.stroke(); }
  if (kind === 'guard') { ctx.beginPath(); ctx.moveTo(-31, hy - 8); ctx.quadraticCurveTo(-28, hy - 42, 0, hy - 42); ctx.quadraticCurveTo(28, hy - 42, 31, hy - 8); ctx.closePath(); fillStroke('#c8d4e8'); ell(0, hy - 48, 6, 12); fillStroke('#e8484f', 3); rrect(26, -96, 6, 96, 3); fillStroke('#a8703f', 3); ctx.beginPath(); ctx.moveTo(29, -122); ctx.lineTo(39, -98); ctx.lineTo(19, -98); ctx.closePath(); fillStroke('#dfe8f4', 3); circ(27, -38, 7); fillStroke(P[2], 3); }
  if (kind === 'grandma') { ctx.beginPath(); ctx.moveTo(28, -2); ctx.lineTo(28, -44); ctx.quadraticCurveTo(28, -56, 18, -54); ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#a8703f'; ctx.stroke(); circ(27, -36, 6.5); fillStroke(P[2], 3); }
  ctx.restore();
}
function drawFoeArt(kind, x, y, s, o) {
  const E = PEOF(o.id || kind); E.age = o.t || 0; E.id = o.n || 1; E.walk = o.walk || 0; E.stopX = 0; E.x = o.moving ? 1 : 0; E.swing = o.swing || 0; E.calm = !!o.calm; E.revived = o.revived; E.phase = o.phase || 1; E.hp = o.hp == null ? 1 : o.hp; E.max = o.max || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.face > 0 ? -s : s, s); ctx.lineJoin = ctx.lineCap = 'round'; if (HAS_FEET[kind]) feet(o.moving ? Math.sin(E.walk * 0.12) : 0); DRAWERS[kind](E); ctx.globalAlpha = 1; ctx.restore();
}
function drawYukiW(x, y, s, o = {}) {
  const face = o.face === 'left' ? 'right' : o.face || 'down', side = face === 'right', back = face === 'up', t = o.t || 0, st = o.step ? Math.sin(o.step) : 0, br = o.step ? -Math.abs(Math.cos(o.step)) * 3 : Math.sin(t * 2.6) * 1.5;
  const HAIR = '#cfeeff', FANS = { fan0: ['#ffffff', '#8fd0f4'], fanIce: ['#a8e6ff', '#4aa8dc'], fanMoon: ['#fff3b8', '#c8a03a'], ...FAN3 }[o.fan || 'fan0'] || ['#ffffff', '#8fd0f4'];
  ctx.save(); ctx.translate(x, y); ctx.scale(o.face === 'left' ? -s : s, s); ctx.lineJoin = ctx.lineCap = 'round';
  if (!lowFx && !o.plain) for (let i = 0; i < 3; i++) { const a = t * 0.9 + i * 2.1; snowflake(Math.cos(a) * 46, -66 + Math.sin(a * 1.3) * 34, 4.5, 'rgba(255,255,255,.9)'); }
  for (const m of [-1, 1]) { const q = m * st; ell(side ? q * 12 : m * 9, -3 - Math.max(0, side ? -Math.cos(o.step || 1.57) * m : q) * 6, 8, 5); fillStroke('#7a9ad0', 3); }
  const hair = () => { ctx.beginPath(); ctx.moveTo(0, -109 + br); ctx.quadraticCurveTo(-27, -108 + br, -29, -80 + br); ctx.quadraticCurveTo(-37 - st * 3, -48, -30 - st * 4, -15); ctx.quadraticCurveTo(-16, -21, -8, -13); ctx.quadraticCurveTo(2, -21, 12, -13); ctx.quadraticCurveTo(20, -21, 30 - st * 4, -15); ctx.quadraticCurveTo(37 - st * 3, -48, 29, -80 + br); ctx.quadraticCurveTo(27, -108 + br, 0, -109 + br); ctx.closePath(); fillStroke(HAIR, 3.5); };
  if (!back) { ctx.save(); if (side) ctx.translate(-7, 0); hair(); ctx.restore(); }
  // 裙子
  ctx.beginPath(); ctx.moveTo(-14, -60 + br); ctx.lineTo(14, -60 + br); ctx.quadraticCurveTo(22, -30, 29, -6); ctx.quadraticCurveTo(0, 3, -29, -6); ctx.quadraticCurveTo(-22, -30, -14, -60 + br); ctx.closePath(); fillStroke(o.angry ? '#a9cdf0' : '#e2f3ff', 3.5); ctx.strokeStyle = '#8fc4ec'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -12); ctx.quadraticCurveTo(0, -4, 26, -12); ctx.stroke(); if (!back) for (const [a, b] of [[-11, -24], [10, -32], [3, -17]]) snowflake(a, b, 5, '#5aaee8');
  if (back) hair();
  // 頭
  const hy = -84 + br, dx = side ? 6 : 0; circ(0, hy, 24); fillStroke(back ? HAIR : '#fff1f6', 3.5);
  if (back) { ctx.strokeStyle = 'rgba(90,140,190,.5)'; ctx.lineWidth = 3; for (const a of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(a, hy - 6); ctx.quadraticCurveTo(a * 1.4, -54, a * 1.5, -28); ctx.stroke(); } }
  else {
    ctx.beginPath(); ctx.moveTo(-25, hy + 3); ctx.quadraticCurveTo(-22, hy - 27, 0, hy - 27); ctx.quadraticCurveTo(22, hy - 27, 25, hy + 1); ctx.quadraticCurveTo(14, hy - 13, 5 + dx, hy - 7); ctx.quadraticCurveTo(-6 + dx, hy - 16, -14, hy - 4); ctx.quadraticCurveTo(-18, hy + 4, -20, hy + 12); ctx.quadraticCurveTo(-25, hy + 10, -25, hy + 3); ctx.closePath(); fillStroke(HAIR, 3);
    const e1 = -8 + dx * 1.4, e2 = 8 + dx * 1.2; ctx.strokeStyle = OUT; ctx.lineWidth = 2.8;
    if (o.sad || (t % 4.3) > 4.16) { ctx.beginPath(); ctx.moveTo(e1 - 4, hy + 3); ctx.lineTo(e1 + 4, hy + 3); ctx.moveTo(e2 - 4, hy + 3); ctx.lineTo(e2 + 4, hy + 3); ctx.stroke(); } else { ctx.fillStyle = o.angry ? '#7a3aa8' : '#2f6aa8'; ell(e1, hy + 2, 3.8, 5.4); ctx.fill(); ell(e2, hy + 2, 3.8, 5.4); ctx.fill(); ctx.fillStyle = '#fff'; circ(e1 + 1.2, hy - 0.6, 1.6); ctx.fill(); circ(e2 + 1.2, hy - 0.6, 1.6); ctx.fill(); }
    if (o.angry) { ctx.beginPath(); ctx.moveTo(e1 - 5, hy - 7); ctx.lineTo(e1 + 4, hy - 4); ctx.moveTo(e2 + 5, hy - 7); ctx.lineTo(e2 - 4, hy - 4); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,140,180,.55)'; if (!side) { ell(-15, hy + 10, 4.5, 2.8); ctx.fill(); } ell(15 + (side ? 3 : 0), hy + 10, 4.5, 2.8); ctx.fill(); ctx.beginPath(); if (o.angry || o.sad) ctx.arc(dx * 1.2, hy + 16, 4, 1.15 * Math.PI, 1.85 * Math.PI); else ctx.arc(dx * 1.2, hy + 9, 4.4, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
  }
  // 紅圍巾
  if (!o.bare) { rrect(-19, -66 + br, 38, 12, 6); fillStroke('#e8484f', 3); const fl = Math.sin(t * 3) * 4 - st * 5; ctx.beginPath(); if (back || side) { ctx.moveTo(-14, -62 + br); ctx.quadraticCurveTo(-26, -52, -33 + fl, -38); ctx.lineTo(-22 + fl, -32); ctx.quadraticCurveTo(-14, -44, -4, -56 + br); } else { ctx.moveTo(4, -58 + br); ctx.lineTo(16, -58 + br); ctx.lineTo(17 + fl * 0.4, -34); ctx.lineTo(6 + fl * 0.4, -34); } ctx.closePath(); fillStroke('#e8484f', 3); }
  // 皇冠或花冠
  if (o.crown === 'crownSun') { for (let i = 0; i < 5; i++) { const a = -20 + i * 10, b = hy - 20 - Math.cos((i - 2) * 0.6) * 8; circ(a, b, 6.5); fillStroke(['#ff9fc4', '#ffe46b', '#ffffff', '#ffb84d', '#ff9fc4'][i], 2.5); circ(a, b, 2.2); ctx.fillStyle = '#ffb03d'; ctx.fill(); } }
  else if (CROWN3[o.crown]) CROWN3[o.crown](hy);
  else { ctx.beginPath(); ctx.moveTo(-16, hy - 19); ctx.lineTo(-13, hy - 36); ctx.lineTo(-6, hy - 25); ctx.lineTo(0, hy - 43); ctx.lineTo(6, hy - 25); ctx.lineTo(13, hy - 36); ctx.lineTo(16, hy - 19); ctx.quadraticCurveTo(0, hy - 26, -16, hy - 19); ctx.closePath(); fillStroke('#8fdcff', 3); circ(0, hy - 29, 2.6); ctx.fillStyle = '#fff'; ctx.fill(); }
  // 扇子
  const fx = back ? -20 : 22, a = o.cast ? -0.9 : 0.35 + Math.sin(t * 2) * 0.06; ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(fx * 0.55, -54 + br); ctx.lineTo(fx, o.cast ? -62 : -38 + br); ctx.stroke(); ctx.lineWidth = 3.6; ctx.strokeStyle = '#eaf6ff'; ctx.stroke();
  ctx.save(); ctx.translate(fx, o.cast ? -64 : -38 + br); ctx.scale(back ? -1 : 1, 1); ctx.rotate(a); if (o.cast) drawGlow(10, -18, 40, FANS[0], 0.8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -22); ctx.arc(0, 0, 26, -2.14, -0.4); ctx.closePath(); fillStroke(FANS[0], 3); ctx.strokeStyle = FANS[1]; ctx.lineWidth = 2.4; for (const q of [-1.8, -1.27, -0.75]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(q) * 24, Math.sin(q) * 24); ctx.stroke(); } ctx.restore(); circ(fx, o.cast ? -63 : -37 + br, 5); fillStroke('#fff1f6', 2.5);
  ctx.restore();
}
const PAPA = { boot: '#4a3a3a', robe: '#3a5a8a', trim: '#c9d8f0', hair: '#5a3f2e', skin: '#ffe3c8', eye: OUT, blush: 'rgba(255,120,150,.4)', nohat: true, tall: 1.16, brow: 1, nose: '#ff8a8a' };
const MAMA = { boot: '#6a4a5a', robe: '#a06ac0', trim: '#ffd8ec', hair: '#8a5a3c', skin: '#ffe3c8', eye: OUT, blush: 'rgba(255,120,150,.55)', nohat: true, tall: 1.06, smile: 1, long: 1 };
const rnd1 = (a = 1, b = 0) => b + Math.random() * a;
const V = { parts: [], pops: [], shake: 0, flash: 0 };
function spark(x, y, n, o = {}) { if (V.parts.length > 260) return; if (lowFx) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = o.a != null ? o.a + rnd1(o.fan || 0.6, -(o.fan || 0.6) / 2) : rnd1(6.283), v = (o.v || 160) * rnd1(0.8, 0.4); V.parts.push({ x: x + rnd1(o.r || 10, -(o.r || 10) / 2), y: y + rnd1(o.r || 10, -(o.r || 10) / 2), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g || 0, t: 0, life: (o.life || 0.7) * rnd1(0.6, 0.7), k: o.k || 'dot', s: (o.s || 6) * rnd1(0.7, 0.65), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c || '#ffe46b', rot: rnd1(6), vr: rnd1(8, -4), drag: o.drag == null ? 2 : o.drag }); } }
function stepParts(dt) { for (const p of V.parts) { p.t += dt; p.vx *= 1 - p.drag * dt; p.vy = p.vy * (1 - p.drag * dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } V.parts = V.parts.filter(p => p.t < p.life); }
function drawParts() {
  for (const p of V.parts) {
    const q = 1 - p.t / p.life, r = p.s * (p.k === 'puff' ? 1 + (1 - q) * 1.6 : 0.35 + q * 0.65); ctx.globalAlpha = Math.min(1, q * 1.6) * (p.k === 'puff' ? 0.7 : 1);
    if (p.k === 'star') drawStar(p.x, p.y, r, p.c, OUT, r > 6 ? 2 : 0); else if (p.k === 'heart') drawHeart(p.x, p.y, r, p.c); else if (p.k === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ell(0, 0, r, r * 0.5); fillStroke(p.c, 2); ctx.restore(); } else if (p.k === 'note') txt(p.c2 || '♪', p.x, p.y, r * 3, p.c, 'center', 4); else if (p.k === 'flake') snowflake(p.x, p.y, r, p.c); else { circ(p.x, p.y, r); ctx.fillStyle = p.c; ctx.fill(); }
  } ctx.globalAlpha = 1;
}
const lerp = (a, b, k) => a + (b - a) * k, arc = (a, b, k, h) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * h });
function jag(a, b, w, col) { const n = 9, p = [[a.x, a.y]]; for (let i = 1; i < n; i++) p.push([lerp(a.x, b.x, i / n) + rnd1(34, -17), lerp(a.y, b.y, i / n) + rnd1(26, -13)]); p.push([b.x, b.y]); for (const [lw, c] of [[w + 6, OUT], [w, col], [w * 0.4, '#fff']]) { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); } }
function bombAt(x, y, s, col = '#4a4458', rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); circ(0, 0, 15); fillStroke(col, 3.5); ctx.fillStyle = 'rgba(255,255,255,.5)'; circ(-5, -5, 4); ctx.fill(); rrect(-5, -21, 10, 8, 2); fillStroke('#a8a4b4', 3); ctx.beginPath(); ctx.moveTo(0, -21); ctx.quadraticCurveTo(4, -32, 11, -28); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); drawStar(11, -29, 7 + Math.sin(T * 40) * 2, '#ffb03d', OUT, 0); ctx.restore(); }
function boom(p, r, q, cols = ['#ff7a3d', '#ffc84d', '#fff3b0']) { if (q > 0.8) return; cols.forEach((c, i) => { const k = Math.min(1, q * 4) * (1 - i * 0.27); ctx.globalAlpha = Math.max(0, 1 - q * 1.25); circ(p.x, p.y, r * k); ctx.fillStyle = c; ctx.fill(); }); ctx.globalAlpha = 1; }
function ballAt(x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); circ(0, 0, r); fillStroke('#ffffff', 4.5); ctx.rotate(rot); ctx.strokeStyle = 'rgba(140,180,222,.8)'; ctx.lineWidth = Math.max(2.5, r * 0.09); for (const a of [0.3, 2.3, 4.4]) { ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.34, a, a + 2); ctx.stroke(); } ctx.restore(); }
function hexAt(x, y, r, rot, fill = 'rgba(191,232,255,.75)') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(Math.cos(k * 1.047) * r, Math.sin(k * 1.047) * r); ctx.closePath(); fillStroke(fill, 2.5, '#5aaee8'); ctx.restore(); }
function burst(x, y, r, q, cols, n = 14) { if (q >= 1) return; const k = 1 - Math.pow(1 - q, 3); ctx.globalAlpha = Math.max(0, 1 - q * q); for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = r * k * (i % 2 ? 1 : 0.62); ctx.lineWidth = 7 * (1 - q) + 1; ctx.strokeStyle = cols[i % cols.length]; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d * 0.55, y + Math.sin(a) * d * 0.55); ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d + q * q * 30); ctx.stroke(); drawStar(x + Math.cos(a) * d, y + Math.sin(a) * d + q * q * 30, 9 * (1 - q) + 3, cols[(i + 1) % cols.length], OUT, 0); } ctx.globalAlpha = 1; }
const windLines = (x0, x1, y, h, n, t, col) => { ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const k = (t * 1.5 + h2(i, 90)) % 1, a = lerp(x0, x1, k), dir = Math.sign(x1 - x0), yy = y + (h2(i, 91) - 0.5) * h; ctx.lineWidth = 5 + h2(i, 92) * 5; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a - dir * (70 + h2(i, 93) * 70), yy + 8); ctx.quadraticCurveTo(a - dir * 30, yy - 12, a, yy); ctx.stroke(); } };
function waveAt(x, y, w, h, dir, cols = ['#3f9fe0', '#7accf6', '#ffffff']) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-w * 0.62, 0); ctx.bezierCurveTo(-w * 0.34, -h * 0.2, -w * 0.3, -h, w * 0.06, -h); ctx.bezierCurveTo(w * 0.4, -h, w * 0.52, -h * 0.66, w * 0.34, -h * 0.5); ctx.bezierCurveTo(w * 0.3, -h * 0.68, w * 0.1, -h * 0.66, w * 0.1, -h * 0.4); ctx.bezierCurveTo(w * 0.1, -h * 0.16, w * 0.3, 0, w * 0.5, 0); ctx.closePath(); fillStroke(cols[0], 5);
  ctx.save(); ctx.clip(); ctx.lineWidth = h * 0.09; ctx.strokeStyle = cols[1]; for (const k of [0.2, 0.42]) { ctx.beginPath(); ctx.moveTo(-w * 0.6 + k * w * 0.4, 8); ctx.bezierCurveTo(-w * 0.2 + k * 40, -h * 0.2, -w * 0.2 + k * 50, -h * (0.94 - k * 0.3), w * 0.12, -h * (0.96 - k * 0.3)); ctx.stroke(); } ctx.restore();
  for (const [a, b, r] of [[0.34, -0.5, 0.1], [0.42, -0.64, 0.11], [0.36, -0.82, 0.12], [0.2, -0.95, 0.12], [0.02, -1, 0.1]]) { circ(w * a, h * b, h * r); fillStroke(cols[2], 4); } for (const [a, b, r] of [[0.34, -0.5, 0.1], [0.42, -0.64, 0.11], [0.36, -0.82, 0.12], [0.2, -0.95, 0.12]]) { circ(w * a, h * b, h * r * 0.8); ctx.fillStyle = cols[2]; ctx.fill(); } ctx.restore();
}
const splash = (x, y, q, r = 90) => { if (q <= 0 || q >= 1) return; for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.08 + i / 11 * 0.84), d = r * Math.sqrt(q), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 1.1 + q * q * 90; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.moveTo(px, py - 11 * (1 - q) - 4); ctx.quadraticCurveTo(px + 8, py + 2, px, py + 6); ctx.quadraticCurveTo(px - 8, py + 2, px, py - 11 * (1 - q) - 4); fillStroke(i % 2 ? '#8fd8fa' : '#d8f4ff', 2.5, '#3f8ac8'); } ctx.globalAlpha = 1; };
const bub = (x, y, r, al = 0.9) => { circ(x, y, r); ctx.fillStyle = `rgba(190,236,255,${0.3 * al})`; ctx.fill(); ctx.lineWidth = Math.max(2, r * 0.09); ctx.strokeStyle = `rgba(255,255,255,${al})`; ctx.stroke(); ctx.lineWidth = Math.max(2, r * 0.13); ctx.beginPath(); ctx.arc(x, y, r * 0.72, -2.7, -1.9); ctx.stroke(); };
function drawMoonCat(x, y, s, t, opt = {}) {
  const happy = !!opt.sad, br = Math.sin(t * 1.6) * 2, blink = (t % 4.2) > 4.05;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!opt.noGlow) drawGlow(0, -100, 130, happy ? '#fff0b8' : '#c9a8ff', happy ? 0.25 : 0.28 + Math.sin(t * 2) * 0.06);
  // 尾巴
  const tw = Math.sin(t * 2.2) * 0.25;
  ctx.save(); ctx.translate(40, -16); ctx.rotate(tw);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, -10, 56, -70); ctx.quadraticCurveTo(54, -96, 70, -100); ctx.lineWidth = 20; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = '#2a2244'; ctx.stroke();
  ctx.restore();
  // 身體
  ctx.beginPath(); ctx.moveTo(-50, -4); ctx.quadraticCurveTo(-62, -80, -30, -112 + br); ctx.lineTo(30, -112 + br); ctx.quadraticCurveTo(62, -80, 50, -4); ctx.closePath(); fillStroke('#2a2244', 4);
  ell(0, -50, 24, 34); ctx.fillStyle = '#3e3466'; ctx.fill();
  // 前腳
  for (const sx of [-20, 20]) { ell(sx, -8, 13, 10); fillStroke('#2a2244', 3.5); ctx.fillStyle = '#ffb8d8'; circ(sx, -6, 3); ctx.fill(); }
  // 頭
  const hy = -132 + br;
  ctx.beginPath(); ctx.moveTo(-46, hy - 6); ctx.lineTo(-40, hy - 52); ctx.lineTo(-16, hy - 30); ctx.lineTo(16, hy - 30); ctx.lineTo(40, hy - 52); ctx.lineTo(46, hy - 6); ctx.closePath(); fillStroke('#2a2244', 4);
  ell(0, hy, 48, 38); fillStroke('#2a2244', 4);
  ctx.fillStyle = '#ffb8d8'; ctx.beginPath(); ctx.moveTo(-36, hy - 34); ctx.lineTo(-34, hy - 44); ctx.lineTo(-24, hy - 32); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(36, hy - 34); ctx.lineTo(34, hy - 44); ctx.lineTo(24, hy - 32); ctx.closePath(); ctx.fill();
  // 月亮王冠
  ctx.beginPath(); ctx.arc(0, hy - 44, 13, 0.5 * Math.PI, 1.5 * Math.PI); ctx.arc(5, hy - 44, 11, 1.5 * Math.PI, 0.5 * Math.PI, true); ctx.closePath(); fillStroke('#ffe46b', 3);
  // 眼睛
  if (blink || happy) {
    ctx.strokeStyle = '#ffe46b'; ctx.lineWidth = 4;
    for (const sx of [-18, 18]) { ctx.beginPath(); ctx.arc(sx, hy - 2, 8, happy ? Math.PI * 1.1 : 0.1 * Math.PI, happy ? Math.PI * 1.9 : 0.9 * Math.PI); ctx.stroke(); }
  } else for (const sx of [-18, 18]) {
    drawGlow(sx, hy - 2, 18, '#ffe46b', 0.5);
    ell(sx, hy - 2, 11, 12); fillStroke('#ffe46b', 3);
    ctx.fillStyle = OUT; ell(sx + 1, hy - 2, 3.2, 9); ctx.fill();
    ctx.fillStyle = '#fff'; circ(sx - 3, hy - 6, 2); ctx.fill();
  }
  // 鼻子、嘴巴、鬍鬚
  ctx.fillStyle = '#ff9fc8'; ctx.beginPath(); ctx.moveTo(-5, hy + 12); ctx.lineTo(5, hy + 12); ctx.lineTo(0, hy + 17); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8e0ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, hy + 17); ctx.quadraticCurveTo(-6, hy + 24, -11, hy + 19); ctx.moveTo(0, hy + 17); ctx.quadraticCurveTo(6, hy + 24, 11, hy + 19); ctx.stroke();
  ctx.lineWidth = 2;
  for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(sd * 22, hy + 14 + k * 4); ctx.lineTo(sd * 54, hy + 8 + k * 9); ctx.stroke(); }
  if (happy) { ctx.fillStyle = 'rgba(255,150,200,.6)'; ell(-32, hy + 12, 7, 4); ctx.fill(); ell(32, hy + 12, 7, 4); ctx.fill(); }
  // 舉起來的貓掌
  if (opt.paw) { ctx.save(); ctx.translate(-56, -80); ctx.rotate(-0.6); ell(0, -20, 14, 24); fillStroke('#2a2244', 3.5); ctx.fillStyle = '#ffb8d8'; circ(0, -30, 6); ctx.fill(); for (const k of [-8, 0, 8]) { circ(k, -44, 3); ctx.fill(); } ctx.restore(); }
  ctx.restore();
  if (opt.shield) {                                     // 月光護盾：一圈小月亮
    ctx.save(); ctx.globalAlpha = 0.85 * opt.shield; ctx.translate(x, y - 100 * s); ctx.rotate(-t * 0.9);
    circ(0, 0, 118 * s); ctx.fillStyle = 'rgba(255,240,184,.1)'; ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = 'rgba(255,240,184,.6)'; ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, mx = Math.cos(a) * 118 * s, my = Math.sin(a) * 118 * s;
      ctx.beginPath(); ctx.arc(mx, my, 10 * s, 0.5 * Math.PI, 1.5 * Math.PI); ctx.arc(mx + 4 * s, my, 8 * s, 1.5 * Math.PI, 0.5 * Math.PI, true); ctx.closePath(); fillStroke('#fff0b8', 2 * s); }
    ctx.restore();
  }
}
function drawPenguin(e) {                         // 企鵝：滑行的時候趴下來
  const sl = e.slideT > 0, w = e.moving === false || sl ? 0 : Math.sin((e.walk || 0) * 0.3);
  ctx.save();
  if (sl) { ctx.translate(-2, -6); ctx.rotate(-Math.PI / 2 * 0.92); ctx.translate(0, 12); }
  else ctx.rotate(w * 0.12);
  ell(-6, -2, 5, 3); fillStroke('#ff9a3d', 2); ell(6, -2, 5, 3); fillStroke('#ff9a3d', 2);
  ell(0, -18, 12, 17); fillStroke('#2a3050', 3);
  ell(-1, -15, 8, 12); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -22); ctx.quadraticCurveTo(18, -12, 13, -6); ctx.lineWidth = 4; ctx.strokeStyle = '#2a3050'; ctx.stroke();
  ctx.fillStyle = OUT; circ(-5, -27, 1.8); ctx.fill(); circ(3, -27, 1.8); ctx.fill();
  ctx.fillStyle = '#fff'; circ(-5.4, -27.6, 0.7); ctx.fill(); circ(2.6, -27.6, 0.7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-5, -24); ctx.lineTo(-1, -19); ctx.lineTo(3, -24); ctx.closePath(); fillStroke('#ffb03d', 1.5);
  ctx.fillStyle = 'rgba(255,140,170,.55)'; circ(-8, -22, 2); ctx.fill(); circ(6, -22, 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -32); ctx.quadraticCurveTo(0, -37, 9, -32); ctx.lineWidth = 3; ctx.strokeStyle = '#7ad0ff'; ctx.stroke();
  ctx.restore();
  if (sl) { ctx.strokeStyle = 'rgba(200,240,255,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(18 + i * 7, -4 - i * 5); ctx.lineTo(30 + i * 9, -4 - i * 5); ctx.stroke(); } }
}
function drawKitty(e) {                           // 毛線貓：粉紫色的小貓，抱著毛線球
  const w = e.moving === false ? 0 : Math.sin((e.walk || 0) * 0.3), t = e.age || 0;
  ctx.beginPath(); ctx.moveTo(14, -12); ctx.quadraticCurveTo(30, -18 + Math.sin(t * 4) * 4, 24, -34); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#d8b8f0'; ctx.stroke();
  for (const [x, k] of [[-9, w], [-2, -w], [6, w], [12, -w]]) { ell(x + k * 2, -3, 4, 4); fillStroke('#e8d0f8', 2); }
  ell(2, -13, 15, 10); fillStroke('#d8b8f0', 3);
  ctx.strokeStyle = '#b890d8'; ctx.lineWidth = 2.2; for (const x of [0, 6]) { ctx.beginPath(); ctx.moveTo(x, -22); ctx.lineTo(x + 1, -16); ctx.stroke(); }
  ctx.save(); ctx.translate(-11, -26);
  ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(-8, -17); ctx.lineTo(-1, -9); ctx.closePath(); fillStroke('#d8b8f0', 2.5);
  ctx.beginPath(); ctx.moveTo(9, -5); ctx.lineTo(8, -17); ctx.lineTo(1, -9); ctx.closePath(); fillStroke('#d8b8f0', 2.5);
  circ(0, 0, 11); fillStroke('#e8d0f8', 3);
  ctx.fillStyle = OUT; ell(-4, -1, 1.8, 2.6); ctx.fill(); ell(4, -1, 1.8, 2.6); ctx.fill();
  ctx.fillStyle = '#ff8fb8'; circ(0, 3, 1.6); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(-14, 3); ctx.moveTo(6, 4); ctx.lineTo(14, 3); ctx.stroke();
  ctx.fillStyle = 'rgba(255,140,170,.5)'; circ(-7, 4, 2.2); ctx.fill(); circ(7, 4, 2.2); ctx.fill();
  ctx.restore();
  circ(-16, -8, 6); fillStroke('#ff8fb8', 2); ctx.strokeStyle = '#ffd0e4'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-16, -8, 3.5, 0.3, 2.6); ctx.stroke();
}
