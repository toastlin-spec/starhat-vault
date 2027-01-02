// ============================================================
//  第五層的圖：展示櫃、大柱子、月貓王的雕像、金幣堆、小圓台、月亮徽章、毛線貓大王、寶物、飄過去的雲
// ============================================================
const GOLD = ['#ffd25a', '#ffe9a0', '#d8962e'];
// 一件小小的寶物，放在展示櫃和寶物堆裡。n 0～7，原點在底部中間
const GEMART = [
  () => { circ(0, -11, 11); fillStroke('#ff94b8', 2.8); ctx.fillStyle = 'rgba(255,255,255,.75)'; ell(-4, -15, 3, 4); ctx.fill(); },
  () => { shape([[-13, -15], [-7, -24], [7, -24], [13, -15], [0, 0]], '#7ad8ff', 2.8); line([[-13, -15], [13, -15]], 1.8, OUT); line([[-4, -15], [0, -2]], 1.6, 'rgba(255,255,255,.9)'); },
  () => { rrect(-7, -6, 14, 6, 2); fillStroke(GOLD[0], 2.6); line([[0, -5], [0, -13]], 5, OUT); line([[0, -5], [0, -13]], 2, GOLD[0]); shape([[-12, -28], [12, -28], [10, -14, 0, -12], [-10, -14, -12, -28]], GOLD[0], 2.8); ctx.fillStyle = GOLD[1]; ell(-5, -22, 2, 4); ctx.fill(); },
  () => { shape([[-13, 0], [-15, -18], [-7, -10], [0, -22], [7, -10], [15, -18], [13, 0]], GOLD[0], 2.8); circ(0, -6, 3); ctx.fillStyle = '#ff6a84'; ctx.fill(); },
  () => { ell(0, -12, 9, 12); fillStroke('#c8b0ff', 2.8); for (const q of [-7, 0]) line([[-8, -11 + q], [0, -8 + q, 8, -11 + q]], 2, '#fff'); },
  () => { rrect(-12, -22, 24, 22, 4); fillStroke('#9be07a', 2.8); ctx.fillStyle = '#ff6a84'; ctx.fillRect(-2.6, -20.6, 5.2, 19); ctx.fillRect(-10.6, -14, 21, 5); },
  () => { drawStar(0, -12, 13, '#ffe46b', OUT, 2.8); },
  () => { circ(0, -13, 12); fillStroke('#fff8e4', 2.8); circ(3, -14, 8.5); ctx.fillStyle = '#9ab0ff'; ctx.fill(); },
];
const gemAt = (n, x, y, s = 1, r = 0) => at0(x, y, GEMART[n % 8], { s, r });
Object.assign(FURNART, {
  // 展示櫃（高，擋視線）：金色的框、藍藍的玻璃，裡面放寶物
  W: (f, w, h) => {
    const top = -h - 64, fy = -112; rrect(3, top, w - 6, h + 60, 9); fillStroke('#3a3478', 4.5); rrect(10, top + 7, w - 20, h + 62 + fy - 4, 6); ctx.fillStyle = '#5a54a8'; ctx.fill();
    if (h > TS) for (let i = 0; i * 64 < w - 40; i++) { const x = 32 + i * 64, y = top + 62; ell(x, y, 21, 8); fillStroke('#8a3a68', 3); gemAt(Math.floor(h3(f, i + 20) * 8), x, y - 1, 1.15); }
    rrect(3, fy, w - 6, -fy - 3, 8); fillStroke(GOLD[0], 4.5); rrect(11, fy + 8, w - 22, 82, 5); fillStroke('#28245e', 3.4); for (const y of [fy + 47, fy + 86]) { rrect(13, y, w - 26, 6, 2); fillStroke('#8a84d8', 2); }
    const n = Math.round(w / 32); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) gemAt(Math.floor(h3(f, r * 20 + i) * 8), 16 + (i + 0.5) * (w - 32) / n, fy + 47 + r * 39, 0.92);
    ctx.save(); rrect(12, fy + 9, w - 24, 80, 4); ctx.clip(); ctx.fillStyle = 'rgba(170,214,255,.16)'; ctx.fillRect(0, fy, w, 100); for (let i = 0; i * 96 < w; i++) shape([[26 + i * 96, fy], [44 + i * 96, fy], [14 + i * 96, fy + 96], [-4 + i * 96, fy + 96]], 'rgba(255,255,255,.2)', 0); ctx.restore();
    for (let i = 1; i * TS < w - 10; i++) { rrect(i * TS - 3, fy + 8, 6, 82, 2); fillStroke(GOLD[0], 2.4); } rrect(11, -19, w - 22, 12, 4); fillStroke('#a8407a', 3); drawStar(w / 2, top + 6, 11, GOLD[1], OUT, 3);
  },
  // 大柱子（高）：白白的大理石，金色的環
  J: () => {
    rrect(4, -20, 56, 17, 5); fillStroke('#c8c4ec', 4.5); rrect(9, -30, 46, 13, 4); fillStroke(GOLD[0], 3.6); ctx.beginPath(); ctx.moveTo(14, -30); ctx.lineTo(16, -142); ctx.lineTo(48, -142); ctx.lineTo(50, -30); ctx.closePath(); fillStroke('#e4e0fb', 4.5);
    ctx.fillStyle = 'rgba(110,100,180,.3)'; ctx.fillRect(40, -139, 7.5, 106); for (const q of [23, 31]) line([[q, -134], [q, -38]], 3.4, 'rgba(120,110,190,.32)'); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(17.6, -136, 3, 100); rrect(12, -96, 40, 11, 4); fillStroke(GOLD[0], 3.4); circ(32, -90, 8); fillStroke('#4a44a0', 3); circ(32, -90, 5); ctx.fillStyle = GOLD[1]; ctx.fill(); circ(34.4, -91.4, 4.4); ctx.fillStyle = '#4a44a0'; ctx.fill();
    rrect(8, -154, 48, 14, 4); fillStroke(GOLD[0], 3.8); rrect(3, -168, 58, 17, 5); fillStroke('#e4e0fb', 4.5);
  },
  // 月貓王的雕像（高）：先畫一隻月貓王，再整隻塗成金色
  I: () => {
    at0(TS / 2 - 3, -34, () => drawMoonCat(0, 0, 1, 1, { noGlow: true }), { s: 0.52 }); ctx.globalCompositeOperation = 'source-atop'; const g = ctx.createLinearGradient(8, 0, 56, 0); g.addColorStop(0, 'rgba(255,236,150,.86)'); g.addColorStop(0.55, 'rgba(250,196,72,.84)'); g.addColorStop(1, 'rgba(206,134,40,.86)'); ctx.fillStyle = g; ctx.fillRect(-20, -170, 110, 140); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ell(18, -124, 4, 8); ctx.fill();
    for (const m of [-1, 1]) { ctx.beginPath(); ctx.arc(TS / 2 - 3 + m * 9.5, -105, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); } rrect(3, -36, 58, 33, 5); fillStroke('#8a84c8', 4.5); rrect(-1, -41, 66, 12, 5); fillStroke('#b4b0e6', 4); rrect(15, -24, 34, 14, 3); fillStroke(GOLD[0], 2.8); drawStar(TS / 2, -17, 5, '#fff6d0', OUT, 0);
  },
  // 金幣和寶物堆（矮）
  X: (f, w, h) => {
    const q = h - 16; ctx.beginPath(); ctx.moveTo(6, -4); ctx.quadraticCurveTo(-4, -14, 8, -q * 0.34); ctx.quadraticCurveTo(w * 0.1, -q * 0.72, w * 0.27, -q * 0.78); ctx.quadraticCurveTo(w * 0.38, -q - 8, w * 0.52, -q); ctx.quadraticCurveTo(w * 0.68, -q - 2, w * 0.75, -q * 0.74); ctx.quadraticCurveTo(w * 0.93, -q * 0.66, w - 6, -q * 0.3); ctx.quadraticCurveTo(w + 4, -14, w - 6, -4); ctx.quadraticCurveTo(w / 2, 4, 6, -4); ctx.closePath(); fillStroke('#f6bd45', 4.5); ctx.save(); ctx.clip();
    const n = Math.round(w * h / 300); for (let i = 0; i < n; i++) { const x = h3(f, i * 3 + 1) * w, y = -h3(f, i * 3 + 2) * (q + 14); ell(x, y, 8.5, 5); fillStroke(i % 3 ? GOLD[0] : GOLD[1], 2.2, '#a86a1c'); ell(x, y - 0.4, 4.4, 2.4); ctx.lineWidth = 1.6; ctx.strokeStyle = '#c8842a'; ctx.stroke(); } ctx.restore();
    const rows = Math.max(1, Math.round(h / 58)), cols = Math.round(w / 32); for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < cols; i++) gemAt(Math.floor(h3(f, j * 9 + i + 60) * 8), w / 2 + ((i + 0.5) / cols - 0.5 + (j % 2 ? 0.05 : -0.04)) * (w - 24) * (1 - j * 0.3), -8 - (j + h3(f, j * 9 + i + 90) * 0.3) * (q - 30) / rows, 1.18, h3(f, j * 9 + i + 70) * 0.9 - 0.45); gemAt(3, w * 0.52, -q + 9, 1.3, -0.1);
  },
  // 放寶物的小圓台（矮）
  Z: () => { shape([[24, -20], [40, -20], [45, -4], [19, -4]], '#6a62b0', 4); ell(32, -4, 17, 6); fillStroke(GOLD[0], 3.4); rrect(3, -42, 58, 24, 9); fillStroke('#a8407a', 4.5); ell(32, -42, 29, 11); fillStroke('#d8609a', 4.5); line([[8, -25], [32, -18, 56, -25]], 3, GOLD[0]); ell(32, -45, 17, 6); fillStroke('#fff0d4', 3); gemAt(2, 32, -45, 1.1); },
});
// 歪歪的月亮徽章（蓋住密道的）。原點是牆腳中間
const badgeArt = () => at0(0, -50, () => { shape([[-33, -36], [0, -44, 33, -36], [36, 8, 0, 40], [-36, 8, -33, -36]], GOLD[0], 4.5); shape([[-25, -28], [0, -35, 25, -28], [27, 5, 0, 30], [-27, 5, -25, -28]], '#3f3a9c', 3.4); circ(-1, -3, 15); ctx.fillStyle = '#ffe98a'; ctx.fill(); circ(6, -7, 12.5); ctx.fillStyle = '#3f3a9c'; ctx.fill(); drawStar(8, -6, 6, '#fff6c0', OUT, 0); for (const [x, y] of [[-22, -31], [22, -31], [0, 33]]) { circ(x, y, 3.4); fillStroke('#fff3c4', 2); } }, { r: 0.24 });
// ---------- 毛線貓大王：大一號，紫色的毛、金皇冠，提著燈籠 ----------
const CHIEFPAL = ['#a884e0', '#ccb2f6', '#7a54b8'];
const crownArt = () => { shape([[-9.5, 0], [-11, -11], [-5, -6], [0, -13], [5, -6], [11, -11], [9.5, 0]], GOLD[0], 2.4); for (const [x, y, c] of [[-11, -11.6, '#ff6a84'], [0, -13.6, '#7ad8ff'], [11, -11.6, '#9be07a']]) { circ(x, y, 1.9); fillStroke(c, 1.3); } };
// 燈籠。原點在提把的上面
function lanternArt(t, on = 1) { const b = Math.sin(t * 2.6) * 0.14; at0(0, 0, () => { line([[0, 0], [0, 6]], 4, OUT); if (on) drawGlow(0, 19, 34 + Math.sin(t * 8) * 2, '#ffc860', 0.8); rrect(-7, 5, 14, 5, 2); fillStroke(GOLD[0], 2.2); ell(0, 19, 11, 11); fillStroke('#ffe9a0', 2.8); ell(0, 19, 5, 11); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(200,110,30,.7)'; ctx.stroke(); drawStar(0, 19, 4.6, '#ff9f3d', OUT, 0); rrect(-6, 28, 12, 4.6, 2); fillStroke(GOLD[0], 2.2); }, { r: b }); }
function drawChief(x, y, s, o = {}) {
  const f = o.face || 'down', lamp = () => at0(x + (f === 'left' ? -25 : f === 'right' ? 25 : f === 'up' ? 20 : -21) * s, y - (o.mv ? 23 + Math.sin((o.walk || 0) * 0.16) * 2 : 23) * s, () => lanternArt(o.t || 0), { s: s * 0.62 });
  const body = { ...o, pal: CHIEFPAL, cap: 1, crown: 1 }; if (f === 'up') lamp(); o.play ? drawCatPlay(x, y, s, body) : drawCat(x, y, s, body); if (f !== 'up') lamp();
}
// ---------- 寶物 ----------
Object.assign(TREART, {
  acorn: () => { drawGlow(0, -30, 42, '#d8ffb0', 0.5); shape([[-22, -38], [22, -38], [22, -12, 0, 0], [-22, -12, -22, -38]], '#e0a458', 4.2); ctx.fillStyle = 'rgba(255,255,255,.6)'; ell(-11, -25, 3.4, 8); ctx.fill(); shape([[-28, -36], [-28, -58, 0, -60], [28, -58, 28, -36], [0, -28, -28, -36]], '#8a5a32', 4.2); for (const [a, b] of [[-16, -45], [-4, -50], [9, -48], [18, -41], [-7, -39], [6, -38]]) line([[a - 4, b], [a, b + 4, a + 4, b]], 2.4, '#5f3a1e'); line([[0, -59], [2, -66, 6, -70]], 9, OUT); line([[0, -59], [2, -66, 6, -70]], 4, '#8a5a32'); shape([[6, -69], [14, -84, 32, -80], [26, -64, 6, -69]], '#8ad86a', 3.4); },
  glove: () => { at0(-3, 0, () => { shape([[-20, -22], [-22, -46], [-20, -56, -14, -56], [-9, -56, -9, -48], [-8, -66, -3, -66], [3, -66, 3, -50], [6, -64, 11, -63], [17, -62, 15, -44], [26, -50, 30, -43], [32, -36, 18, -22]], '#c98a4a', 4.2); for (const q of [-9, 3]) line([[q, -46], [q, -36]], 2.6, '#8a5a34'); drawStar(-1, -30, 7, '#ffe46b', OUT, 2); rrect(-25, -24, 48, 24, 7); fillStroke('#5a8ae0', 4.2); line([[-20, -12], [18, -12]], 2.8, 'rgba(255,255,255,.75)'); circ(23, -12, 5); fillStroke('#ffd25a', 2.6); }, { r: 0.08 }); },
  pillow: () => { drawGlow(0, -24, 46, '#c8a8ff', 0.5); shape([[-36, -46], [0, -36, 36, -46], [30, -22, 36, 0], [0, -8, -36, 0], [-30, -22, -36, -46]], '#8a6ad8', 4.4); shape([[-27, -38], [0, -30, 27, -38], [23, -23, 27, -9], [0, -15, -27, -9], [-23, -23, -27, -38]], '#a88af0', 0); for (const m of [-10, 10]) { ctx.beginPath(); ctx.arc(m, -26, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); } for (const [x, y] of [[-36, -46], [36, -46], [-36, 0], [36, 0]]) { circ(x, y, 5); fillStroke('#ffd25a', 2.6); } txt('z', 24, -60, 20, '#fff', 'center', 5); txt('z', 36, -74, 15, '#fff', 'center', 4); },
  cookie: () => { rrect(-34, -38, 68, 38, 9); fillStroke('#5a62c8', 4.4); rrect(-34, -18, 68, 7, 2); ctx.fillStyle = '#ffd25a'; ctx.fill(); rrect(-38, -52, 76, 18, 8); fillStroke('#7a84e8', 4.4); circ(0, -43, 5); fillStroke('#ffd25a', 2.6); circ(0, -21, 12); fillStroke('#ffe9a0', 3); circ(5, -24, 9); ctx.fillStyle = '#5a62c8'; ctx.fill(); for (const [x, r] of [[-21, 9], [-2, 10], [18, 9]]) { circ(x, -58 - (x === -2 ? 5 : 0), r); fillStroke('#e0a860', 3); ctx.fillStyle = '#7a4a24'; for (const [a, b] of [[-3, -2], [3, 1], [-1, 4]]) { circ(x + a, -58 - (x === -2 ? 5 : 0) + b, 1.7); ctx.fill(); } } },
});
// ---------- 雲 ----------
// 一朵雲。原點在中間，大約 90 寬
const cloudArt = (c = '#e8ecff', lw = 3) => { const P = [[-26, 2, 16], [-8, -8, 20], [16, -4, 17], [30, 5, 12]]; ctx.fillStyle = OUT; if (lw) for (const [x, y, r] of P) { circ(x, y, r + lw); ctx.fill(); } if (lw) { rrect(-42 - lw, 2 - lw, 84 + lw * 2, 16 + lw * 2, 9); ctx.fill(); } ctx.fillStyle = c; for (const [x, y, r] of P) { circ(x, y, r); ctx.fill(); } rrect(-42, 2, 84, 16, 8); ctx.fill(); };
// 雲遮住多少（0 沒有、1 全部）：天快亮以前 1 秒慢慢飄走，快暗以前慢慢飄過來
const cloudK = (G, i) => { const c = cloudAt(G.L, G.D, i, G.t); return c.dark ? clamp(c.left / 1, 0.15, 1) : clamp(1 - c.left / 1.3, 0, 0.85); };
// 雲裡透出來的一點點光：現在照不到，可是看得出來等一下光會落在哪裡。快亮的時候邊邊會閃
function shadeArt(G) {
  if (!G.L.d.clouds) return; G.L.moons.forEach((m, i) => {
    if (!G.moon[i] || !G.shade[i]) return; const left = cloudAt(G.L, G.D, i, G.t).left, soon = left < CLOUD.soon, k = soon ? 0.5 + 0.5 * Math.sin(T * 14) : 0; ctx.beginPath(); tracePoly(m.p); ctx.fillStyle = soon ? `rgba(226,240,255,${0.1 + k * 0.1})` : 'rgba(150,170,240,.07)'; ctx.fill(); ctx.setLineDash(soon ? [] : [6, 15]); ctx.lineWidth = soon ? 4 : 3; ctx.strokeStyle = soon ? `rgba(255,244,190,${0.45 + k * 0.5})` : 'rgba(200,214,255,.34)'; ctx.stroke(); ctx.setLineDash([]);
  });
}
// 月光快要不見的時候，地上的光裡有雲的影子飄過去
function cloudShadow(G) {
  if (!G.L.d.clouds) return; G.L.moons.forEach((m, i) => { if (!moonOn(G, i)) return; const k = cloudK(G, i); if (k <= 0) return; ctx.save(); ctx.beginPath(); tracePoly(m.p); ctx.clip(); ctx.fillStyle = `rgba(40,36,120,${0.42 * k})`; const [a, b, , d] = m.p, h = d[1] - a[1], x = lerp(a[0] - 130, (a[0] + b[0]) / 2, k); for (let q = 0; q < 3; q++) { const y = a[1] + h * (0.2 + q * 0.32); ell(x + q * 20 - (h * 0.1), y, 84, h * 0.17); ctx.fill(); } ctx.restore(); });
}
// 上面資訊列的小月亮：現在有沒有雲、還有幾秒會變
function skyPill(G, x) {
  const i = G.L.moons.findIndex(m => !m.late), c = cloudAt(G.L, G.D, Math.max(0, i), G.t), n = Math.ceil(c.left), q = c.left / c.all, soon = c.left < CLOUD.soon; pill(x, 16, 126); const X0 = x + 30, Y0 = 42; circ(X0, Y0, 15); fillStroke(c.dark ? '#7a80b8' : '#ffe98a', 3); if (!c.dark) drawGlow(X0, Y0, 28, '#ffe98a', 0.5); if (c.dark || soon) at0(X0 + (c.dark ? soon ? (1 - c.left / CLOUD.soon) * 16 + 4 : 4 : -16 * (c.left / CLOUD.soon) + 2), Y0 + 5, () => cloudArt('#dfe4ff', 4), { s: 0.42 }); rrect(x + 54, 30, 58, 24, 12); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); ctx.save(); rrect(x + 54, 30, 58, 24, 12); ctx.clip(); ctx.fillStyle = c.dark ? '#8f9af0' : '#ffd25a'; ctx.fillRect(x + 54, 30, 58 * q, 24); ctx.restore(); rrect(x + 54, 30, 58, 24, 12); ctx.lineWidth = 2.8; ctx.strokeStyle = OUT; ctx.stroke(); txt(c.dark ? `暗 ${n}` : `亮 ${n}`, x + 83, 43, 18, '#fff', 'center', 5); return 138;
}
// ---------- 最後一關：翻來翻去睡不著的月貓王、唱搖籃曲 ----------
// 每一句唱的字（媽媽教維維的那一首）
const SONGW = ['月亮　慢慢走～', '星星　眨眨眼～', '小貓　輕輕睡～', '朋友　在身邊～', '晚安　月貓王～'];
function tossArt(G) {
  const K = G.king, L = X.L, x = L.bed.x, y = L.bed.y, s = K.st === 'sing' && G.P.sing ? G.P.sing : null, calmK = s ? clamp(s.k / L.d.song, 0, 1) : 0, a = s ? (1 - calmK) * 0.5 : 1, r = Math.sin(T * 2.3) * 0.2 * a, dx = Math.sin(T * 1.15) * 20 * a;
  at0(x + 2 + dx, y + 44, () => drawKing(0, 0, 0.6, T, { awake: calmK < 0.55, happy: calmK > 0.3 && calmK < 0.55, mouth: false }), { r }); const q = Math.sin(T * 2.3) * 7 * a; ctx.beginPath(); ctx.moveTo(x - 86, y + 16 + q); ctx.quadraticCurveTo(x - 30, y - 4 - q, x, y + 10); ctx.quadraticCurveTo(x + 36, y + 20 + q, x + 86, y + 6 - q); ctx.lineTo(x + 86, y + 62); ctx.quadraticCurveTo(x + 84, y + 72, x + 72, y + 72); ctx.lineTo(x - 72, y + 72); ctx.quadraticCurveTo(x - 84, y + 72, x - 86, y + 62); ctx.closePath(); fillStroke('#8f6ad0', 5); for (const m of [-52, 0, 52]) drawStar(x + m, y + 46, 12, '#ffd84d', OUT, 3);
}
// 唱歌：音符從維維這邊飄到月貓王那裡，圈圈縮到剛剛好的大小就按一下
function songMark(G) {
  const K = G.king, P = G.P, q = P.sing, L = X.L, n = L.d.song; if (!q) { if (K.st === 'toss') { const b = Math.sin(T * 6) * 4, near = (actionOf(G) || {}).k === 'sing'; if (!near) for (let i = 0; i < 3; i++) { const k = (T * 0.5 + i / 3) % 1; ctx.globalAlpha = Math.sin(k * 3.14); txt(['唉', '喵……', '嗯'][i], K.x + (i - 1) * 62, K.y - 96 - k * 34, 24, '#ffd0a0', 'center', 6); } ctx.globalAlpha = 1; if (!near) headMark(K.x, K.y - 150 + b, '♪', '#ff6fa8'); } return; }
  const at = { x: clamp(Math.min(P.x, K.x - 90) - 216, X.cam.x + 168, X.cam.x + W - 168), y: clamp(P.y - 76, X.cam.y + 190, X.cam.y + H - 260) }, R = 32, k = clamp(q.t / SONG.beat, 0, 1.3), d = Math.abs(q.t - SONG.beat), ok = d < G.D.sing, rr = R + (1 - Math.min(k, 1.08)) * 100; rrect(at.x - 148, at.y - 72, 296, 162, 34); ctx.fillStyle = 'rgba(40,30,84,.78)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  circ(at.x, at.y - 6, R); ctx.fillStyle = ok ? 'rgba(255,228,107,.95)' : 'rgba(255,255,255,.22)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ok ? '#fff' : '#cfc3f2'; ctx.stroke(); ctx.save(); rrect(at.x - 146, at.y - 70, 292, 126, 32); ctx.clip(); circ(at.x, at.y - 6, Math.max(6, rr)); ctx.lineWidth = 7; ctx.strokeStyle = ok ? '#ffe46b' : '#ff9fc8'; ctx.stroke(); ctx.restore(); txt('♪', at.x, at.y - 5, ok ? 44 : 36, ok ? '#7a4fe0' : '#fff', 'center', ok ? 0 : 5);
  for (let i = 0; i < n; i++) { const X0 = at.x + (i - (n - 1) / 2) * 30, v = clamp(q.k - i, 0, 1); circ(X0, at.y + 71, 9); fillStroke('rgba(255,255,255,.2)', 2.6, '#cfc3f2'); if (v > 0) { ctx.save(); circ(X0, at.y + 71, 8.5); ctx.clip(); ctx.fillStyle = '#ffe46b'; ctx.fillRect(X0 - 9, at.y + 80 - 18 * v, 18, 18); ctx.restore(); } }
  txt(ok ? '現在！' : q.n ? q.last > 0 ? '好聽！' : '繼續唱～' : '圈圈對準就按', at.x, at.y - 92, 25, ok ? '#ffe46b' : '#fff', 'center', 6);
  for (let i = 0; i < 4; i++) { const w = (T * 0.36 + i / 4) % 1, p = arc({ x: P.x, y: P.y - 60 }, { x: K.x, y: K.y - 20 }, w, 70); ctx.globalAlpha = Math.sin(w * 3.14) * 0.95; txt(i % 2 ? '♫' : '♪', p.x, p.y + Math.sin(T * 4 + i * 2) * 8, 26, ['#ffe46b', '#ffb8dc', '#bfeaff', '#d8ffb0'][i], 'center', 5); } ctx.globalAlpha = 1;
}
// 夢魘早就是大家的朋友了：溫柔的臉（和深海篇一樣）
DRAWERS.night = e => {
  drawNightmare(Object.assign({}, e, { mirror: 0, vshield: 0 })); ctx.save(); ctx.lineCap = 'round'; circ(0, -168, 42); ctx.fillStyle = '#f4ecff'; ctx.fill();
  for (const s of [-1, 1]) { ell(s * 17 - 2, -174, 7.5, 10); ctx.fillStyle = '#5a2a8a'; ctx.fill(); circ(s * 17 - 5, -178, 3); ctx.fillStyle = '#fff'; ctx.fill(); ell(s * 29 - 2, -158, 7, 4); ctx.fillStyle = 'rgba(255,120,170,.5)'; ctx.fill(); }
  ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-2, -162, 12, 0.3, Math.PI - 0.3); ctx.stroke(); ctx.restore();
};
