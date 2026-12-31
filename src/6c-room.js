// ============================================================
//  房間：地板和牆（整關畫成一張圖）、窗戶和窗簾、黑暗和亮的地方、小貓的視線
// ============================================================
// 地板的樣子：兩種顏色、花樣
const FLOORART = {
  tile: { a: '#b6a6e4', b: '#c9bcf0', line: 'rgba(70,50,130,.28)' }, wood: { a: '#c99a6c', b: '#d6a97c', line: 'rgba(90,50,30,.35)' }, stone: { a: '#a9b0cc', b: '#b8bfd8', line: 'rgba(50,50,100,.32)' }, hall: { a: '#a3aee6', b: '#b3bdf0', line: 'rgba(50,50,120,.28)' }, wool: { a: '#9cc6c4', b: '#aad2cf', line: 'rgba(40,90,100,.26)' }, bath: { a: '#e6cdc6', b: '#f1ddd5', line: 'rgba(130,70,80,.22)' },
};
const WALLART = { tile: ['#7f9fe0', '#92b0ea', '#e8b070'], wood: ['#a85a86', '#b96a96', '#8a5a34'], stone: ['#7a72b0', '#8a82c0', '#6a5a4a'], hall: ['#6a58b8', '#7a68c8', '#c89a50'], wool: ['#a8608c', '#b8709c', '#e0a868'], bath: ['#3f9ab4', '#4ca8c0', '#f2e2c4'] };
// 這一格的牆：'' 不是牆、top 牆頂、face 牆面（下面兩格以內是地板）
const wallAt = (L, x, y) => { const m = (a, b) => a < 0 || b < 0 || a >= L.w || b >= L.h || L.map[b][a] === '#'; if (!m(x, y)) return ''; return !m(x, y + 1) || !m(x, y + 2) && y + 2 < L.h ? 'face' : 'top'; };
function paintGround(L) {
  const F = FLOORART[L.d.floor || 'tile'], Wl = WALLART[L.d.floor || 'tile'], kind = L.d.floor || 'tile';
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    if (L.map[y][x] === '#') continue; const X0 = x * TS, Y0 = y * TS;
    if (kind === 'wood') { for (let j = 0; j < 2; j++) { ctx.fillStyle = h2(x >> 1, y * 2 + j, 3) < 0.5 ? F.a : F.b; ctx.fillRect(X0, Y0 + j * 32, TS, 32); ctx.fillStyle = F.line; ctx.fillRect(X0, Y0 + j * 32 + 30, TS, 2); if ((x + j + y) % 2 === 0) ctx.fillRect(X0, Y0 + j * 32, 2, 32); } }
    else if (kind === 'stone') { ctx.fillStyle = h2(x, y, 3) < 0.5 ? F.a : F.b; ctx.fillRect(X0, Y0, TS, TS); ctx.fillStyle = F.line; ctx.fillRect(X0, Y0 + 62, TS, 2); ctx.fillRect(X0 + (y % 2 ? 0 : 32), Y0, 2, TS); if (h2(x, y, 8) < 0.2) { ctx.fillStyle = 'rgba(60,60,110,.18)'; ell(X0 + 24, Y0 + 30, 9, 5); ctx.fill(); } }
    else if (kind === 'wool') { ctx.fillStyle = (x + y) % 2 ? F.a : F.b; ctx.fillRect(X0, Y0, TS + 1, TS + 1); ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = F.line; ctx.beginPath(); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = X0 + 11 + i * 21, b = Y0 + 8 + j * 21; ctx.moveTo(a - 6, b); ctx.lineTo(a, b + 9); ctx.lineTo(a + 6, b); } ctx.stroke(); }
    else if (kind === 'bath') { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { ctx.fillStyle = (i + j) % 2 ? F.a : F.b; ctx.fillRect(X0 + i * 32, Y0 + j * 32, 33, 33); } ctx.fillStyle = F.line; for (const q of [30, 62]) { ctx.fillRect(X0, Y0 + q, TS, 2); ctx.fillRect(X0 + q, Y0, 2, TS); } if ((x + y) % 2 === 0) { ctx.save(); ctx.translate(X0 + 31, Y0 + 31); ctx.rotate(Math.PI / 4); ctx.fillStyle = 'rgba(90,170,196,.5)'; ctx.fillRect(-6, -6, 12, 12); ctx.restore(); } }
    else { ctx.fillStyle = (x + y) % 2 ? F.a : F.b; ctx.fillRect(X0, Y0, TS, TS); ctx.fillStyle = F.line; ctx.fillRect(X0, Y0 + 62, TS, 2); ctx.fillRect(X0 + 62, Y0, 2, TS); if (kind === 'hall' && (x + y) % 2) drawStar(X0 + 31, Y0 + 32, 9, 'rgba(255,255,255,.28)', OUT, 0); }
  }
  for (const [x, y, w, h, c] of L.d.rugs || []) { rrect(x * TS + 6, y * TS + 6, w * TS - 12, h * TS - 12, 18); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(58,42,74,.55)'; ctx.stroke(); rrect(x * TS + 18, y * TS + 18, w * TS - 36, h * TS - 36, 12); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,224,140,.85)'; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]); }
  for (const b of L.bells) bellRug(b); if (L.water.length) waterArt(L.water.flatMap(cellsOf), (x, y) => !!L.map[y] && ('w' === L.map[y][x] || L.map[y][x] === 'U' && L.water.some(o => inBox({ x: o.x - TS, y: o.y - TS, w: o.w + TS * 2, h: o.h + TS * 2 }, x * TS + 32, y * TS + 32)))); for (const o of L.mats) matArt(o);
  // 牆
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const k = wallAt(L, x, y); if (!k) continue; const X0 = x * TS, Y0 = y * TS; if (k === 'top') { ctx.fillStyle = '#4a3a80'; ctx.fillRect(X0, Y0, TS + 1, TS + 1); continue; }
    const low = L.map[y + 1][x] !== '#'; for (let i = 0; i < 2; i++) { ctx.fillStyle = Wl[i]; ctx.fillRect(X0 + i * 32, Y0, 33, TS + 1); } if (!low) for (const q of [16, 48]) drawStar(X0 + q, Y0 + 34, 5, 'rgba(255,255,255,.26)', OUT, 0); else { ctx.fillStyle = Wl[2]; ctx.fillRect(X0, Y0 + 22, TS + 1, 42); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(X0, Y0 + 22, TS + 1, 6); ctx.fillStyle = 'rgba(58,42,74,.3)'; ctx.fillRect(X0, Y0 + 54, TS + 1, 10); ctx.fillStyle = 'rgba(58,42,74,.28)'; ctx.fillRect(X0 + 30, Y0 + 28, 3, 26); }
  }
  // 牆的邊線、牆腳的影子
  ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.lineCap = 'round'; const seg = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const k = wallAt(L, x, y), X0 = x * TS, Y0 = y * TS, at = (i, j) => x + i < 0 || y + j < 0 || x + i >= L.w || y + j >= L.h ? 'top' : wallAt(L, x + i, y + j); if (!k) { if (at(0, -1)) { const g = ctx.createLinearGradient(0, Y0, 0, Y0 + 26); g.addColorStop(0, 'rgba(40,25,80,.42)'); g.addColorStop(1, 'rgba(40,25,80,0)'); ctx.fillStyle = g; ctx.fillRect(X0, Y0, TS, 26); } if (at(-1, 0)) { const g = ctx.createLinearGradient(X0, 0, X0 + 16, 0); g.addColorStop(0, 'rgba(40,25,80,.3)'); g.addColorStop(1, 'rgba(40,25,80,0)'); ctx.fillStyle = g; ctx.fillRect(X0, Y0, 16, TS); } continue; }
    if (k === 'top') { ctx.fillStyle = 'rgba(160,140,230,.5)'; if (at(0, 1) !== 'top') ctx.fillRect(X0, Y0 + TS - 10, TS + 1, 7); } for (const [i, j, p] of [[0, -1, [X0, Y0, X0 + TS, Y0]], [0, 1, [X0, Y0 + TS, X0 + TS, Y0 + TS]], [-1, 0, [X0, Y0, X0, Y0 + TS]], [1, 0, [X0 + TS, Y0, X0 + TS, Y0 + TS]]]) if (at(i, j) !== k) seg(...p);
  }
  // 牆上的畫、鍋子
  let last = -9, used = -1; for (let y = 1; y < L.h; y++) for (let x = 0; x < L.w - 1; x++) { const ok = q => wallAt(L, q, y) === 'face' && L.map[y + 1] && L.map[y + 1][q] === '#' && L.map[y + 2] && !'#CBH'.includes(L.map[y + 2][q]); if (!ok(x) || !ok(x + 1) || Math.abs(x * TS + TS - L.start.x) < 130 && y < 3 || L.moons.some(m => m.y === (y + 2) * TS && Math.abs(m.x - x * TS - TS) < 150) || y * 100 + x - last < 4) continue; if (h2(x, y, 5) > 0.55) continue; last = y * 100 + x; let q = Math.floor(h2(x, y, 6) * WALLDECO.length); if (q === used) q = (q + 1 + x % 3) % WALLDECO.length; used = q; WALLDECO[q](x * TS + TS, y * TS + 30, kind); }
}
const frameArt = (x, y, w, h, c) => { rrect(x - w / 2, y - h / 2, w, h, 5); fillStroke('#e0a848', 4); rrect(x - w / 2 + 7, y - h / 2 + 7, w - 14, h - 14, 3); fillStroke(c, 2.6); };
const WALLDECO = [
  (x, y) => { frameArt(x, y, 70, 54, '#bfe8ff'); fishAt(x, y + 2, 0.95); }, (x, y) => { frameArt(x, y, 54, 62, '#2f3f86'); circ(x, y - 2, 14); ctx.fillStyle = '#ffe98a'; ctx.fill(); circ(x + 6, y - 6, 12); ctx.fillStyle = '#2f3f86'; ctx.fill(); }, (x, y) => { frameArt(x, y, 62, 56, '#ffe2c4'); at0(x + 1, y + 21, () => drawCat(0, 0, 0.95, { c: 1, t: 0.4 })); },
  (x, y, k) => { if (k === 'wool') { rrect(x - 36, y + 8, 72, 9, 3); fillStroke('#a06a3c', 3); yarnAt(x - 22, y - 3, 11, 0.4, '#8fd0e8'); yarnAt(x, y - 5, 13, 1.4, '#ffd277'); yarnAt(x + 23, y - 3, 11, 2.2, '#ff9fc0'); return; } if (k === 'bath') { line([[x - 40, y - 18], [x + 40, y - 18]], 9, OUT); line([[x - 40, y - 18], [x + 40, y - 18]], 4, '#ffd25a'); for (const [q, c, n] of [[-22, '#ff9f8a', 40], [18, '#fff6e0', 32]]) { rrect(x + q - 15, y - 21, 30, n, 4); fillStroke(c, 3.4); line([[x + q - 11, y - 28 + n], [x + q + 11, y - 28 + n]], 3.4, q < 0 ? '#fff6e0' : '#5fb0e0'); } return; } if (k !== 'tile') { rrect(x - 32, y + 8, 64, 9, 3); fillStroke('#a06a3c', 3); jar(x - 18, y + 8, '#ff9f7a'); jar(x + 2, y + 8, '#9be07a', 18, 18); jar(x + 21, y + 8, '#8fc8ff', 14, 24); return; } line([[x - 46, y - 18], [x + 46, y - 18]], 6, OUT); for (const [q, r] of [[-28, 13], [2, 16], [32, 11]]) { line([[x + q, y - 18], [x + q, y]], 5, OUT); circ(x + q, y + r - 4, r); fillStroke('#8a92b8', 3.4); ctx.fillStyle = 'rgba(255,255,255,.4)'; ell(x + q - r * 0.35, y + r - 8, 3, 5); ctx.fill(); } },
  (x, y) => { circ(x, y, 26); fillStroke('#c98a4a', 4); circ(x, y, 19); fillStroke('#fff8e4', 3); line([[x, y], [x, y - 13]], 4, OUT); line([[x, y], [x + 8, y - 5]], 4, OUT); circ(x, y, 2.6); ctx.fillStyle = OUT; ctx.fill(); },
];
const groundOf = L => { const pad = 0, res = Math.min(K, Math.sqrt(5.6e6 / (L.pw * L.ph))); return sprite('g' + L.id, L.pw + pad, L.ph + pad, 0, 0, () => paintGround(L), res); };
// ---------- 窗戶和窗簾。x 是窗戶左邊，y 是牆面的下緣，k 是窗簾拉起來多少（0～1） ----------
function windowArt(x, y, k, t) {
  rrect(x + 8, y - 118, 112, 96, 12); fillStroke('#8a5a34', 4.5); rrect(x + 17, y - 109, 94, 78, 8); fillStroke('#5a86d8', 3.4); ctx.save(); rrect(x + 18, y - 108, 92, 76, 7); ctx.clip(); const g = ctx.createLinearGradient(0, y - 108, 0, y - 32); g.addColorStop(0, '#4a6ac8'); g.addColorStop(1, '#a8d0ff'); ctx.fillStyle = g; ctx.fillRect(x, y - 110, 128, 90); drawGlow(x + 78, y - 78, 60, '#fff6d0', 0.9); circ(x + 78, y - 80, 19); ctx.fillStyle = '#fff8d8'; ctx.fill(); for (const [a, b] of [[30, 92], [42, 60], [100, 46]]) drawStar(x + a, y - b, 3.4, '#fff', OUT, 0); ctx.restore(); line([[x + 64, y - 108], [x + 64, y - 32]], 5, '#8a5a34'); rrect(x + 2, y - 28, 124, 11, 5); fillStroke('#a8713f', 3.6);
  for (const m of [0, 1]) { const w = 20 + k * 44, x0 = m ? x + 122 - w : x + 6, wv = (1 - k) * Math.sin(t * 1.6 + m) * 1.6; shape([[x0, y - 118], [x0 + w, y - 118], [x0 + w + wv, y - 24], [x0 + wv, y - 24]], '#e0607a', 3.6); for (let i = 1; i * 11 < w; i++) line([[x0 + i * 11, y - 114], [x0 + i * 11 + wv, y - 29]], 2.6, 'rgba(120,20,60,.42)'); if (k < 0.5) { rrect(x0 - 1, y - 70, w + 2, 9, 4); fillStroke('#ffd166', 2.6); } } rrect(x - 4, y - 125, 136, 11, 5); fillStroke('#ffd166', 3.4); for (const m of [-4, 132]) { circ(x + m, y - 119, 7); fillStroke('#ffd166', 3); }
}
// 進來的窗戶：打開著，掛著繩梯
function exitArt(x, y, on, t) {
  if (on) drawGlow(x, y - 66, 120 + Math.sin(t * 4) * 12, '#fff0a0', 0.8); shape([[x - 42, y - 100], [x - 62, y - 112], [x - 62, y - 22], [x - 42, y - 30]], '#c98a4a', 3.6); shape([[x + 42, y - 100], [x + 62, y - 112], [x + 62, y - 22], [x + 42, y - 30]], '#c98a4a', 3.6); rrect(x - 44, y - 116, 88, 94, 14); fillStroke('#8a5a34', 4.5); rrect(x - 35, y - 107, 70, 78, 9); fillStroke('#2f3f86', 3.4); for (const [a, b, r] of [[-20, 92, 4], [14, 84, 6], [-8, 66, 3], [22, 54, 3.4], [-22, 48, 5]]) drawStar(x + a, y - b, r, '#ffe98a', OUT, 0); rrect(x - 52, y - 28, 104, 11, 5); fillStroke('#a8713f', 3.6); for (const m of [-13, 13]) line([[x + m, y - 34], [x + m + 1, y + 6]], 4.5, '#ffe0a0'); for (const q of [-18, -4]) line([[x - 14, y + q], [x + 15, y + q]], 5, '#c98a4a');
}
// ---------- 亮的地方 ----------
// 燭光的形狀：和規則一樣，被高的東西擋住就照不到
const candlePoly = (L, i) => { const c = L.candles[i]; if (c.poly) return c.poly; const p = []; for (let q = 0; q < 96; q++) { const a = q / 96 * Math.PI * 2, d = castRay(L.opaque, c.x, c.y, Math.cos(a), Math.sin(a), c.r); p.push([c.x + Math.cos(a) * d, c.y + Math.sin(a) * d]); } return c.poly = p; };
const tracePoly = (p, c = ctx) => { p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
const litPolys = G => [...G.L.moons.filter((_, i) => G.moon[i]).map(m => m.p), ...G.L.candles.map((_, i) => i).filter(i => G.fire[i]).map(i => candlePoly(G.L, i))];
let darkCv = null;
// 黑暗：先在小張的畫布上塗深藍，再把亮的地方擦掉，放大以後邊邊會柔柔的
function drawDark(G, cx, cy, spots, a = 0.5) {
  const q = 4, w = Math.ceil(W / q) + 2, h = Math.ceil(H / q) + 2; if (!darkCv || darkCv.width !== w || darkCv.height !== h) { darkCv = document.createElement('canvas'); darkCv.width = w; darkCv.height = h; } const g = darkCv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = `rgba(20,18,92,${a})`; g.fillRect(0, 0, w, h); g.setTransform(1 / q, 0, 0, 1 / q, -cx / q, -cy / q); g.globalCompositeOperation = 'destination-out';
  g.fillStyle = 'rgba(0,0,0,.95)'; for (const p of litPolys(G)) { g.beginPath(); tracePoly(p, g); g.fill(); } for (const [x, y, r, k] of spots) { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(0,0,0,${k})`); s.addColorStop(0.55, `rgba(0,0,0,${k * 0.6})`); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); } ctx.imageSmoothingEnabled = true; ctx.drawImage(darkCv, cx, cy, w * q, h * q);
}
// 亮的地方再加一層顏色和清楚的邊
function drawLight(G) {
  G.L.moons.forEach((m, i) => { if (!G.moon[i]) return; const [a, , , d] = m.p, g = ctx.createLinearGradient(0, a[1], 0, d[1]); g.addColorStop(0, 'rgba(226,240,255,.5)'); g.addColorStop(1, 'rgba(206,228,255,.26)'); ctx.beginPath(); tracePoly(m.p); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(240,248,255,.6)'; ctx.stroke(); });
  G.L.candles.forEach((c, i) => { if (!G.fire[i]) return; const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r); g.addColorStop(0, 'rgba(255,220,120,.5)'); g.addColorStop(1, 'rgba(255,196,96,.2)'); ctx.beginPath(); tracePoly(candlePoly(G.L, i)); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,226,150,.65)'; ctx.stroke(); });
}
// ---------- 小貓的視線：深橘色站進去就會被看到；淺橘色只有亮的地方才會 ----------
function drawView(G, g) {
  const [near, far] = reachOf(G, g); if (!near) return; const fan = viewFan(G, g, far), poly = m => { ctx.moveTo(g.x, g.y); for (const [a, d] of fan) ctx.lineTo(g.x + Math.cos(a) * Math.min(d, m), g.y + Math.sin(a) * Math.min(d, m)); ctx.closePath(); }, hotc = g.st === 'chase' ? '255,70,60' : '255,128,24';
  if (far > near) { ctx.beginPath(); poly(far); ctx.fillStyle = 'rgba(255,206,120,.2)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,214,140,.5)'; ctx.setLineDash([9, 8]); ctx.stroke(); ctx.setLineDash([]); ctx.save(); ctx.beginPath(); poly(far); ctx.clip(); ctx.fillStyle = `rgba(${hotc},.5)`; for (const p of litPolys(G)) { ctx.beginPath(); tracePoly(p); ctx.fill(); } ctx.restore(); }
  ctx.beginPath(); poly(near); ctx.fillStyle = `rgba(${hotc},.52)`; ctx.fill(); ctx.lineWidth = 3.4; ctx.strokeStyle = `rgba(${g.st === 'chase' ? '255,170,150' : '255,206,120'},.95)`; ctx.stroke();
}
