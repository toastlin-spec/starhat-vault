// ============================================================
//  第四層的圖：書櫃、推得動的書架和軌道、鏡子和反射的光、貓頭鷹石像、地球儀、書堆、小魚乾盤子、寶物，還有新來的主人
// ============================================================
const BOOKC = ['#e8606a', '#ffb84d', '#6fbf7a', '#5fa8e0', '#a884e8', '#f0e2c4', '#ff94b8', '#4a8a9a'];
// 一排書：x0 到 x1，站在 y 上面，最高 h。sd 讓每一排都不一樣
function bookRow(f, sd, x0, x1, y, h) {
  let x = x0, i = 0; while (x < x1 - 9) { const q = h3(f, sd + i * 3), w = Math.min(x1 - x, 9 + Math.floor(h3(f, sd + i * 5 + 1) * 7)), k = h * (0.66 + h3(f, sd + i * 7 + 2) * 0.3), c = BOOKC[Math.floor(q * 8)]; if (q > 0.93 && x1 - x > 30) { circ(x + 12, y - 10, 9); fillStroke('#ffe9a0', 2.6); x += 27; i++; continue; } rrect(x, y - k, w, k, 2.4); fillStroke(c, 2.6); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x + 2, y - k * 0.76, w - 4, 3); ctx.fillRect(x + 2, y - k * 0.3, w - 4, 2.4); x += w + 1.4; i++; }
}
const spinBook = (x, y, w, c, r = 0) => at0(x, y, () => { rrect(-w / 2, -10, w, 11, 2.6); fillStroke(c, 2.8); ctx.fillStyle = '#fff8e6'; ctx.fillRect(w / 2 - 5, -7.4, 4, 6); }, { r });
Object.assign(FURNART, {
  // 書櫃（高，擋視線）：靠牆不會動
  L: (f, w, h) => {
    const top = -h - 62, fy = -112; rrect(3, top, w - 6, h + 58, 8); fillStroke('#5a3030', 4.5); rrect(9, top + 6, w - 18, h + 60 + fy - 4, 5); ctx.fillStyle = '#7a4640'; ctx.fill(); if (h > TS) for (let i = 0; i * 62 < w - 44; i++) { const x = 34 + i * 62 + h3(f, i + 50) * 8, y = top + 60 + h3(f, i + 51) * 20; spinBook(x, y, 40, BOOKC[Math.floor(h3(f, i + 52) * 8)], h3(f, i + 53) * 0.3 - 0.15); if (h3(f, i + 54) > 0.4) spinBook(x + 3, y - 12, 34, BOOKC[Math.floor(h3(f, i + 55) * 8)], h3(f, i + 56) * 0.3 - 0.15); }
    rrect(3, fy, w - 6, -fy - 3, 7); fillStroke('#7a4640', 4.5); for (const [r, y] of [[0, fy + 9], [1, fy + 57]]) { rrect(11, y, w - 22, 42, 3); fillStroke('#3a2028', 3); bookRow(f, r * 40 + 3, 15, w - 15, y + 40, 38); }
  },
  // 推得動的書架：藍綠色，下面有金色的輪子
  s: (f, w, h) => {
    const top = -h - 58, fy = -110; for (const x of [15, w - 15]) { circ(x, -3, 9); fillStroke('#ffd25a', 3.6); circ(x, -3, 3); ctx.fillStyle = OUT; ctx.fill(); } rrect(3, top, w - 6, h + 50, 9); fillStroke('#2f6a7a', 4.5); rrect(9, top + 6, w - 18, h + 54 + fy - 2, 5); ctx.fillStyle = '#4a94a4'; ctx.fill(); if (h > TS) { for (let i = 0; i * 62 < w - 44; i++) { const x = 33 + i * 62; spinBook(x, top + 58, 40, BOOKC[Math.floor(h3(f, i + 52) * 8)], 0.06); spinBook(x + 2, top + 46, 32, BOOKC[Math.floor(h3(f, i + 55) * 8)], -0.1); yarnAt(x, top + 92, 12, 0.4, '#ffd277'); } }
    rrect(3, fy, w - 6, -fy - 10, 7); fillStroke('#4a94a4', 4.5); for (const [r, y] of [[0, fy + 8], [1, fy + 53]]) { rrect(11, y, w - 22, 39, 3); fillStroke('#1f4654', 3); bookRow(f, r * 40 + 7, 15, w - 15, y + 37, 35); } for (const x of [w / 2]) { rrect(x - 15, -18, 30, 9, 4.5); fillStroke('#ffd25a', 3); }
  },
  // 書桌（矮）：攤開的書、墨水、檯燈
  N: (f, w, h) => {
    rrect(3, -h - 6, w - 6, h - 16, 8); fillStroke('#a8644a', 4.5); rrect(11, -h + 1, w - 22, h - 32, 5); ctx.fillStyle = '#3f8a72'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(255,224,140,.8)'; ctx.stroke(); rrect(3, -30, w - 6, 26, 6); fillStroke('#8a4a38', 4.5); for (let i = 0; i * TS < w - 8; i++) { rrect(12 + i * TS, -25, TS - 24, 15, 3); ctx.lineWidth = 2.6; ctx.strokeStyle = '#5a2c28'; ctx.stroke(); circ(TS / 2 + i * TS, -17, 3); fillStroke('#ffd84d', 2); }
    const n = Math.round(w / TS), m = Math.max(1, Math.round((h - 20) / 58)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = TS / 2 + i * TS, y = -h + 30 + j * 56, k = (Math.floor(h3(f, 3) * 5) + i * 2 + j) % 5; if (k === 0) { shape([[x - 24, y - 7], [x - 12, y - 14, x, y - 7], [x + 12, y - 14, x + 24, y - 7], [x + 24, y + 11], [x + 12, y + 4, x, y + 11], [x - 12, y + 4, x - 24, y + 11]], '#fffaf0', 3.2); line([[x, y - 7], [x, y + 10]], 2.4, OUT); for (const q of [-16, -11, 9, 14]) line([[x + q - 3, y - 4], [x + q - 3, y + 4]], 2, '#b8a8c8'); } else if (k === 1) { rrect(x - 9, y - 9, 18, 17, 5); fillStroke('#3a4a9a', 3.2); rrect(x - 6, y - 14, 12, 7, 2); fillStroke('#c8d8ff', 2.8); shape([[x + 3, y - 12], [x + 10, y - 34, x + 24, y - 40], [x + 20, y - 22, x + 6, y - 10]], '#fff', 2.8); } else if (k === 2) { spinBook(x, y + 8, 38, '#e8606a'); spinBook(x + 2, y - 3, 32, '#5fa8e0', 0.06); spinBook(x - 1, y - 14, 34, '#ffb84d', -0.05); } else if (k === 3) { rrect(x - 13, y + 1, 26, 8, 4); fillStroke('#ffd84d', 3); line([[x, y], [x, y - 20]], 7, OUT); line([[x, y], [x, y - 20]], 3, '#ffd84d'); shape([[x - 19, y - 16], [x - 12, y - 36, x, y - 36], [x + 12, y - 36, x + 19, y - 16]], '#6fbf7a', 3.4); } else { rrect(x - 19, y - 10, 38, 21, 3); fillStroke('#fff3d6', 3); line([[x - 13, y - 4], [x + 11, y - 4]], 2.2, '#b8a8c8'); line([[x - 13, y + 2], [x + 5, y + 2]], 2.2, '#b8a8c8'); drawStar(x + 10, y + 5, 5, '#ffd84d', OUT, 1.6); } }
  },
  // 地球儀（矮）
  G: f => { ctx.save(); ctx.translate(TS / 2, -10); ell(0, -3, 20, 7); fillStroke('#8a4a38', 4); rrect(-4, -20, 8, 18, 2); fillStroke('#c98a4a', 3.2); circ(0, -42, 23); fillStroke('#5fb0e0', 4.2); ctx.save(); circ(0, -42, 21); ctx.clip(); ctx.fillStyle = '#8fd07a'; for (const [x, y, a, b] of [[-10, -52, 11, 7], [9, -40, 10, 9], [-12, -30, 8, 6]]) { ell(x, y, a, b); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,.4)'; ell(-9, -53, 5, 8); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.arc(0, -42, 28, -1.9, 1.3); ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4.4; ctx.strokeStyle = '#ffd25a'; ctx.stroke(); drawStar(6, -69, 6, '#ffd84d', OUT, 2); ctx.restore(); },
  // 扶手椅（矮）
  E: (f, w, h) => { rrect(7, -h - 32, w - 14, h + 8, 16); fillStroke('#3f7a92', 4.5); rrect(15, -36, w - 30, 22, 7); fillStroke('#6fb0c4', 4); for (const m of [2, w - 20]) { rrect(m, -44, 18, 40, 9); fillStroke('#4a8ea8', 4.4); } },
  // 石像的台座（頭會動，另外畫）
  O: () => { ctx.save(); ctx.translate(TS / 2, -10); rrect(-30, -10, 60, 14, 4); fillStroke('#7a7ea8', 4.2); shape([[-22, -10], [-19, -40], [19, -40], [22, -10]], '#9a9ec6', 4.2); rrect(-25, -48, 50, 12, 4); fillStroke('#b8bce0', 4); drawStar(0, -25, 8, '#ffd84d', OUT, 2.4); ctx.restore(); },
  // 鏡子的腳
  R: () => { ctx.save(); ctx.translate(TS / 2, -12); ell(0, -2, 21, 8); fillStroke('#c98a2a', 4); fat([[0, -4], [0, -24]], 6, '#ffd25a', 3); ctx.restore(); },
  // 高高的書堆。on：已經倒下來了
  Q: (f, w, h, o) => {
    ctx.save(); ctx.translate(TS / 2, -8); if (o.on) { for (const [x, y, r, c] of [[-26, -2, 0.2, 0], [22, 2, -0.3, 1], [-4, -12, 0.5, 2], [30, -12, 0.9, 3], [-34, -16, -0.6, 4], [6, 2, 0.1, 5], [-10, -24, -0.2, 6]]) spinBook(x, y, 38, BOOKC[c], r); ctx.restore(); return; }
    for (let i = 0; i < 9; i++) spinBook(Math.sin(i * 2.1 + f.tx) * (2 + i * 0.7), -i * 10.6, 46 - (i % 3) * 5, BOOKC[(i * 3 + f.tx) % 8], Math.sin(i * 1.7 + f.ty) * 0.05); shape([[-20, -98], [-9, -105, 0, -98], [9, -105, 20, -98], [20, -86], [9, -92, 0, -86], [-9, -92, -20, -86]], '#fffaf0', 3); ctx.restore();
  },
});
// ---------- 推得動的書架：地上的軌道、要滑去的地方 ----------
function railArt(r) {
  const [a, b] = r.at, x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y), x1 = Math.max(a.x, b.x) + r.w, y1 = Math.max(a.y, b.y) + r.h; ctx.save(); rrect(x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6, 10); ctx.fillStyle = 'rgba(40,50,100,.3)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,224,140,.6)'; ctx.stroke(); const flat = a.y === b.y; for (const m of [0.24, 0.76]) { const p = flat ? [[x0 + 12, y0 + r.h * m], [x1 - 12, y0 + r.h * m]] : [[x0 + r.w * m, y0 + 12], [x0 + r.w * m, y1 - 12]]; line(p, 9, OUT); line(p, 4.4, '#e0b04a'); } ctx.restore();
}
const shelfPos = i => { const r = X.L.rails[i], k = X.sh[i]; return { x: lerp(r.at[0].x, r.at[1].x, k), y: lerp(r.at[0].y, r.at[1].y, k), w: r.w, h: r.h }; };
// 走過去的時候，畫出它會滑到哪裡
function shelfGhost(G, i) { const r = G.L.rails[i], p = r.at[1 - G.sh[i]], o = G.L.shelves[i]; ctx.save(); rrect(p.x + 5, p.y + 5, r.w - 10, r.h - 10, 10); ctx.fillStyle = 'rgba(150,240,255,.24)'; ctx.fill(); ctx.setLineDash([12, 9]); ctx.lineDashOffset = -T * 30; ctx.lineWidth = 4; ctx.strokeStyle = '#b8f4ff'; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); const a = Math.atan2(p.y + r.h / 2 - o.cy, p.x + r.w / 2 - o.cx), k = Math.sin(T * 5) * 5; at0(p.x + r.w / 2 + Math.cos(a) * k, p.y + r.h / 2 + Math.sin(a) * k, () => shape([[-14, -15], [15, 0], [-14, 15]], '#b8f4ff', 4), { r: a }); }
// ---------- 鏡子 ----------
const mirLit = (G, i) => G.beams.some(b => b.m === i);
function mirrorHead(G, m) {
  const [dx, dy] = DIRV[m.dirs[G.mir[m.i]]], lit = mirLit(G, m.i), y = m.y - 35, wob = Math.sin(clamp(X.mirT[m.i] || 0, 0, 1) * 9) * (X.mirT[m.i] || 0) * 0.3; if (lit) drawGlow(m.x, y, 62 + Math.sin(T * 4) * 5, '#dcecff', 0.85);
  at0(m.x, y, () => {
    const face = dy < 0 ? 0 : 1, rx = dx ? 17 : 25; if (dx) { ctx.scale(dx, 1); ell(-5, 0, rx + 5, 32); fillStroke('#c98a2a', 4); ell(3, 0, rx, 28); fillStroke(lit ? '#f4faff' : '#9ab4dc', 4); } else { ell(0, 0, rx + 5, 32); fillStroke('#ffd25a', 4.2); if (face) { ell(0, 0, rx, 26); fillStroke(lit ? '#f4faff' : '#9ab4dc', 3.6); } else { ell(0, 0, rx - 2, 24); fillStroke('#c98a2a', 3); drawStar(0, 0, 11, '#ffd84d', OUT, 2.4); } }
    if (face) { ctx.save(); ell(dx ? 3 : 0, 0, rx - 3, 24); ctx.clip(); line([[-14, 16], [12, -18]], 6, 'rgba(255,255,255,.75)'); line([[-6, 20], [18, -10]], 3, 'rgba(255,255,255,.75)'); ctx.restore(); } drawStar(0, -37, 8, '#ffd84d', OUT, 2.6);
  }, { r: wob });
}
// 地上的箭頭：這面鏡子現在朝哪一邊
function mirrorArrow(G, m) { const [dx, dy] = DIRV[m.dirs[G.mir[m.i]]], lit = mirLit(G, m.i), k = 50 + (lit ? Math.sin(T * 5) * 4 : 0); at0(m.x + dx * k, m.y + 6 + dy * (k - 4), () => shape([[-11, -13], [13, 0], [-11, 13], [-5, 0]], lit ? '#eaf6ff' : '#8fa8d8', 3.6), { r: Math.atan2(dy, dx) }); }
function beamLight(G) {
  for (const b of G.beams) { const g = ctx.createLinearGradient(b.x, b.y, b.ex, b.ey); g.addColorStop(0, 'rgba(232,244,255,.66)'); g.addColorStop(1, 'rgba(206,228,255,.34)'); ctx.beginPath(); tracePoly(b.p); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(240,248,255,.7)'; ctx.stroke(); const n = Math.ceil(b.len / 90); for (let i = 0; i < n; i++) { const k = (T * 90 + i * b.len / n) % b.len, s = Math.sin(k / b.len * 3.14); drawStar(b.x + b.dx * k - b.dy * Math.sin(i * 2.7) * 13, b.y + b.dy * k + b.dx * Math.sin(i * 2.7) * 13, 6 * s, '#fff', OUT, 0); } }
}
// ---------- 貓頭鷹石像：頭跟著眼睛轉。照到月光就瞇起來 ----------
function stoneHead(g) {
  const sq = g.st === 'squint', call = g.st === 'call', c = Math.cos(g.a), s = Math.sin(g.a), up = s < -0.75, B = '#a4a8d0', D = '#7e82ae', y = g.y - 25 + (call ? Math.sin(T * 40) * 2 : 0); ctx.save(); ctx.translate(g.x, y); ctx.lineJoin = ctx.lineCap = 'round';
  shape([[-24, 0], [-29, -26, -20, -44], [20, -44], [29, -26, 24, 0]], B, 4.4); ell(0, -16, 15, 15); ctx.fillStyle = '#c4c8e8'; ctx.fill(); for (const [x, q] of [[-7, -20], [7, -20], [0, -11]]) line([[x - 4, q], [x, q + 4, x + 4, q]], 2.6, D); for (const m of [-1, 1]) { ell(m * 25, -20, call ? 11 : 7, call ? 12 : 17); fillStroke(D, 4); ell(m * 9, 0, 7, 4.5); fillStroke('#e0b04a', 3); }
  ctx.translate(c * 3, -50); for (const m of [-1, 1]) shape([[m * 27, -10], [m * 27, -36], [m * 8, -24]], D, 4); ell(0, -4, 31, 26); fillStroke(B, 4.4);
  if (!up) { const ex = c * 8, ey = -4 + s * 3; for (const m of [-1, 1]) { const x = ex + m * 13; circ(x, ey, 12); fillStroke(sq ? '#c4c8e8' : '#ffe46b', 3.6); if (sq) { ctx.beginPath(); ctx.arc(x, ey - 3, 6.5, 0.12 * Math.PI, 0.88 * Math.PI); ctx.lineWidth = 3.6; ctx.strokeStyle = OUT; ctx.stroke(); } else { circ(x + c * 4, ey + s * 3.4, call || g.m > 0 ? 6.4 : 5); ctx.fillStyle = OUT; ctx.fill(); circ(x + c * 4 - 2, ey + s * 3.4 - 2.4, 1.9); ctx.fillStyle = '#fff'; ctx.fill(); } } shape([[ex - 5, ey + 7], [ex + 5, ey + 7], [ex, ey + (call ? 20 : 15)]], '#e0b04a', 3); if (call) { ell(ex, ey + 19, 5, 4); fillStroke('#7a3a4a', 2.6); } } else for (const q of [-9, 0, 9]) line([[q, -18], [q * 0.8, -8]], 3, D);
  ctx.restore(); if (call) for (let i = 0; i < 3; i++) { const k = (T * 1.6 + i / 3) % 1; circ(g.x, y - 50, 40 + k * 60); ctx.lineWidth = 5 * (1 - k) + 1; ctx.strokeStyle = `rgba(255,226,120,${0.8 * (1 - k)})`; ctx.stroke(); }
}
// ---------- 夢遊關：盤子和小魚乾，放了就飄出香味 ----------
function plateArt(G, p, a) {
  const on = G.plate[p.i], open = forkOpen(G, p.f), K = G.king, soon = open && K && K.sec === p.sec; ctx.save(); if (!open) ctx.globalAlpha = 0.45; if (soon && !on) { const k = (T * 0.9) % 1; ell(p.x, p.y, 28 + k * 20, 17 + k * 12); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,214,120,${0.9 * (1 - k)})`; ctx.stroke(); } ell(p.x, p.y + 3, 29, 15); fillStroke('#fff', 4); ell(p.x, p.y + 2, 19, 9); ctx.lineWidth = 3; ctx.strokeStyle = on ? '#ff9fc4' : '#8fc4f0'; ctx.stroke(); if (on) { drawGlow(p.x, p.y - 6, 50, '#ffe0a0', 0.8); fishAt(p.x, p.y - 5, 1.15); } else if (open) { ctx.globalAlpha *= 0.55; fishAt(p.x, p.y, 0.8, 1); } ctx.restore();
}
// 香味：一條一條波浪，從盤子慢慢飄到岔路口
function smellArt(G, p) {
  if (!G.plate[p.i]) return; const q = G.L.walk.findIndex(w => w.f === p.f), at = G.L.walk[q - 1]; if (!at || !forkOpen(G, p.f)) return; const d = dist(p, at), a = Math.atan2(at.y - p.y, at.x - p.x), n = Math.max(2, Math.round(d / 70)); for (let i = 0; i < n; i++) { const k = (T * 0.35 + i / n) % 1; at0(p.x + (at.x - p.x) * k, p.y - 14 + (at.y - p.y) * k, () => { ctx.globalAlpha = Math.sin(k * 3.14) * 0.95; ctx.beginPath(); for (let j = 0; j <= 6; j++) ctx.lineTo(-21 + j * 7, Math.sin(j * 1.4 - T * 5) * 6); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(120,70,40,.5)'; ctx.stroke(); ctx.lineWidth = 4.4; ctx.strokeStyle = '#ffd9a0'; ctx.stroke(); ctx.globalAlpha = 1; }, { r: a }); }
}
// 睡著的小貓：縮成一團，圈圈是還會睡多久
function dozeCat(L, g) { const k = g.t / SPELLS.lull.last; ctx.beginPath(); ctx.ellipse(g.x, g.y + 2, 38, 16, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd6ee'; ctx.stroke(); const b = Math.sin(T * 2) * 0.03; at0(g.x, g.y + 6, () => drawCat(0, 0, 1.42, { face: 'left', t: T, cap: 1, ...catLook(L, g.i), mood: 'sleep' }), { sx: 1.08 + b, sy: 0.74 - b }); }
// ---------- 寶物 ----------
Object.assign(TREART, {
  gear: () => { drawGlow(0, -32, 46, '#ffe0a0', 0.6); drawGear(0, -32, 26, 9, '#ffd25a', 0.2, ctx, 4.4); circ(0, -32, 15); fillStroke('#ffb83d', 3.6); drawStar(0, -32, 9.5, '#fff6d0', OUT, 2.4); ctx.fillStyle = 'rgba(255,255,255,.65)'; ell(-14, -46, 6, 3.4); ctx.fill(); drawGear(27, -10, 9, 7, '#e8932a', 0.5, ctx, 3); },
  quill: () => { shape([[-2, -22], [-6, -52, 22, -78], [30, -58, 22, -42], [14, -28, 2, -20]], '#5a5ea8', 4.2); shape([[4, -34], [10, -58, 22, -76], [27, -58, 20, -44], [14, -32, 5, -28]], '#8488d8', 0); line([[-3, -16], [6, -44, 20, -70]], 3.2, '#ffe9a0'); for (const [a, b] of [[24, -52], [18, -40]]) line([[a, b], [a - 8, b - 1]], 3, OUT); shape([[-20, -20], [20, -20], [26, -8, 20, 0], [-20, 0], [-26, -8, -20, -20]], '#5ad0c0', 4.2); rrect(-13, -27, 26, 10, 3); fillStroke('#ffd25a', 3.6); ctx.fillStyle = 'rgba(255,255,255,.6)'; ell(-13, -10, 3.4, 5); ctx.fill(); },
  tome: () => { ctx.save(); ctx.rotate(-0.08); rrect(-29, -62, 60, 62, 6); fillStroke('#fff3d6', 4.2); for (const q of [-51, -40, -29, -18]) line([[25, q], [30, q]], 2, '#c8b090'); rrect(-33, -65, 57, 65, 6); fillStroke('#6a44b0', 4.4); rrect(-33, -65, 13, 65, 5); fillStroke('#4a2c86', 3.8); circ(4, -34, 14); ctx.fillStyle = '#ffe46b'; ctx.fill(); circ(10, -38, 12); ctx.fillStyle = '#6a44b0'; ctx.fill(); drawStar(12, -34, 5, '#ffe46b', OUT, 0); for (const [x, y] of [[-14, -58], [18, -58], [18, -8], [-14, -8]]) { circ(x, y, 3); ctx.fillStyle = '#ffd25a'; ctx.fill(); } line([[-6, 0], [-6, 9]], 7, OUT); line([[-6, -1], [-6, 8]], 3.4, '#ff6a84'); ctx.restore(); },
  music: () => { shape([[-32, -28], [-28, -62], [28, -62], [32, -28]], '#ffb0d0', 4.2); rrect(-23, -57, 46, 26, 5); fillStroke('#5a4a9a', 3.2); circ(0, -46, 13); ctx.fillStyle = '#ffe46b'; ctx.fill(); circ(7, -50, 11); ctx.fillStyle = '#5a4a9a'; ctx.fill(); drawStar(12, -44, 4.6, '#fff6c0', OUT, 0); rrect(-35, -30, 70, 30, 7); fillStroke('#ff94b8', 4.4); rrect(-35, -30, 70, 9, 4); fillStroke('#ffd0e4', 3.4); drawHeart(0, -10, 7, '#fff'); for (const m of [-20, 20]) drawStar(m, -11, 5.4, '#ffe46b', OUT, 1.8); fat([[35, -14], [44, -14], [44, -24]], 4, '#ffd25a', 2.6); circ(44, -27, 4.4); fillStroke('#ffd25a', 2.6); txt('♪', -30, -74, 21, '#ffe46b', 'center', 5); txt('♫', 26, -80, 19, '#bfeaff', 'center', 5); },
});
// ---------- 新來的主人：鐘錶匠、渡鴉（樣子和第一篇一樣） ----------
function drawClocker(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; at0(22, -36, () => { rrect(-3, -16, 6, 16, 2); fillStroke('#c9a46a', 2.5); for (const m of [-7, 7]) { ell(m, -19, 7, 5); fillStroke('#e0c07a', 2.5); } }, { r: t * 3 }); for (const m of [-9, 9]) { ell(m, -3, 7, 4); fillStroke('#4a3d6b', 3); } ell(0, -28, 23, 22); fillStroke('#d9b56a', 3.5);
  circ(0, -28, 12); fillStroke('#fffaf0', 2.6); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; line([[Math.cos(a) * 8, -28 + Math.sin(a) * 8], [Math.cos(a) * 10, -28 + Math.sin(a) * 10]], 2, OUT); } line([[0, -28], [Math.cos(t * 0.8) * 8, -28 + Math.sin(t * 0.8) * 8]], 2.2, OUT); line([[0, -28], [Math.cos(t * 0.1) * 5, -28 + Math.sin(t * 0.1) * 5]], 2.6, '#e8505f');
  circ(0, -64, 19); fillStroke('#f2dcc0', 3.5); ctx.fillStyle = 'rgba(255,140,170,.45)'; ell(-12, -58, 4, 2.5); ctx.fill(); ctx.fillStyle = OUT; for (const m of [-7, 7]) { circ(m, -67, 2.6); ctx.fill(); } circ(7, -67, 6.5); ctx.lineWidth = 2.5; ctx.strokeStyle = '#c9a46a'; ctx.stroke(); line([[13, -64], [18, -56, 14, -48]], 1.6, '#c9a46a'); shape([[0, -58], [-8, -63, -15, -56], [-7, -53, 0, -56], [7, -53, 15, -56], [8, -63, 0, -58]], '#fff', 2.2); rrect(-14, -104, 28, 24, 4); fillStroke('#4a3070', 3); ctx.fillStyle = '#ffd84d'; ctx.fillRect(-12.5, -90, 25, 5); ell(0, -81, 23, 5); fillStroke('#3a2458', 3); drawGear(0, -98, 5, 6, '#e0c07a', t * 2, ctx, 2); ctx.restore();
}
function drawRavenW(x, y, s, t) {
  const br = Math.sin(t * 2.4) * 1.2, b2 = br * 0.5; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; for (const q of [-9, 9]) { line([[q, -10], [q, -2]], 3, '#ffb03d'); line([[q - 6, -1], [q, -3], [q + 6, -1]], 3, '#ffb03d'); } fat([[26, -34], [34, -104]], 3, '#8a5a3a', 1.6); line([[34, -104], [46, -108, 48, -96]], 2.5, OUT);
  at0(48, -96, () => { drawGlow(0, 16, 30, '#7af0e0', 0.6 + Math.sin(t * 5) * 0.1); rrect(-8, 4, 16, 22, 4); fillStroke('rgba(160,250,235,.85)', 2.5); ctx.fillStyle = '#e8fffb'; ell(0, 16, 3.5, 6); ctx.fill(); for (const q of [0, 25]) { rrect(-10, q, 20, 5, 2); fillStroke('#4a4a7a', 2); } }, { r: Math.sin(t * 2) * 0.12 });
  ell(-22, -34, 9, 20); fillStroke('#2e2c58', 3); ell(0, -36 + b2, 25, 29); fillStroke('#3b3a6b', 3.5); ell(2, -30 + b2, 15, 19); ctx.fillStyle = '#56578f'; ctx.fill(); at0(22, -40 + b2, () => { ell(0, 6, 8, 15); fillStroke('#2e2c58', 3); }, { r: -0.5 }); shape([[-18, -58 + br], [0, -50 + br, 18, -58 + br], [18, -64 + br], [0, -56 + br, -18, -64 + br]], '#5ad0c0', 2.5); shape([[-14, -56 + br], [-20, -38 + br], [-10, -40 + br]], '#5ad0c0', 2.5);
  const hy = -78 + br, hb = hy - 14; circ(0, hy, 21); fillStroke('#3b3a6b', 3.5); shape([[-6, hy + 1], [-30, hy + 4, -34, hy + 10], [-18, hy + 12, -4, hy + 9]], '#ffc24d', 2.5); line([[-6, hy + 6], [-26, hy + 8]], 1.6, OUT); for (const m of [-7, 9]) { circ(m, hy - 4, 6.5); fillStroke('#fff', 2); circ(m - 1, hy - 3, 3); ctx.fillStyle = OUT; ctx.fill(); } ctx.fillStyle = '#3b3a6b'; ctx.fillRect(-14, hy - 11, 28, 5); line([[-14, hy - 6], [16, hy - 6]], 2, OUT);
  shape([[-40, hb + 4], [0, hb - 26], [40, hb + 4], [0, hb + 10, -40, hb + 4]], '#d9b56a', 3); for (const k of [-24, -10, 10, 24]) line([[0, hb - 24], [k, hb + 4]], 1.6, 'rgba(138,90,58,.6)'); line([[-20, hb - 8], [0, hb - 4, 20, hb - 8]], 3, '#5ad0c0'); shape([[4, hb - 22], [14, hb - 36, 8, hb - 44], [4, hb - 32, 0, hb - 24]], '#3b3a6b', 2); ctx.restore();
}
// 搖籃曲的圖示：彎彎的月亮和音符
const lullArt = s => lullArtAt(0, 0, s);
function lullArtAt(x, y, s) { at0(x, y, () => { circ(0, 0, 22); fillStroke('#5a4a9a', 4); circ(-1, 0, 15); ctx.fillStyle = '#ffe46b'; ctx.fill(); circ(6, -4, 13); ctx.fillStyle = '#5a4a9a'; ctx.fill(); txt('♪', 9, -3, 24, '#fff', 'center', 5); }, { s }); }
