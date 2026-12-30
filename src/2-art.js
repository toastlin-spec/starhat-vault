// 由 tools/extract-art.py 從第一作抽出，請不要手改
// ============================================================
//  角色圖與魔法圖示（沿用原作）
// ============================================================
const glowCache = {};
const STAFF_CAST = 0.95;
const WIZ_PAL = { boot: '#6b4a3a', robe: '#4f7cf0', trim: '#ffd84d', hair: '#8a5a3c', skin: '#ffe3c8', eye: OUT, blush: 'rgba(255,120,150,.55)', hat: '#7a4fe0', brim: '#6a3fd0', staff: '#fdf6ff', orb: '#ff8fc8' };
const SHADOW_PAL = { boot: '#1a1228', robe: '#2b1f48', trim: '#8a5ae0', hair: '#14102a', skin: '#4a3a6a', eye: '#ff4a6a', blush: 'rgba(160,60,200,.5)', hat: '#1e1438', brim: '#14102a', staff: '#3a2a5a', orb: '#8a3cff' };
const MASTER_PAL = { boot: '#5a3a2a', robe: '#2f4fa8', trim: '#ffd84d', hair: '#f0f0f8', skin: '#ffe0c4', eye: OUT, blush: 'rgba(255,120,150,.4)', hat: '#3a3a9a', brim: '#2a2a80', staff: '#c9a06a', orb: '#7af0ff' };
const OWL_SKIN = { id: 'coco', body: '#a8764a', wing: '#8a5a3a', belly: '#f2dcc0' };
function glow(color) {
  if (!glowCache[color]) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, color); gr.addColorStop(1, (color.length === 4 ? '#' + [...color.slice(1)].map(v => v + v).join('') : color) + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    glowCache[color] = c;
  }
  return glowCache[color];
}
function drawGlow(x, y, r, color, alpha = 1) {
  ctx.globalAlpha = alpha; ctx.drawImage(glow(color), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
}
function rrect(x, y, w, h, r, c = ctx) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function ell(x, y, rx, ry, c = ctx) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2); }
function circ(x, y, r, c = ctx) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); }
function fillStroke(fill, lw = 4, stroke = OUT, c = ctx) {
  c.fillStyle = fill; c.fill();
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
}
function txt(s, x, y, size, color, align = 'center', sw = 0, stroke = OUT) {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (sw) { ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function wrapText(s, x, y, maxW, lineH, size, color) {
  ctx.font = `900 ${size}px ${FONT}`;
  let line = '', yy = y;
  for (const ch of s) {
    if (ctx.measureText(line + ch).width > maxW && line) { txt(line, x, yy, size, color, 'left'); line = ''; yy += lineH; }
    line += ch;
  }
  if (line) txt(line, x, yy, size, color, 'left');
  return yy + lineH;
}
function drawStar(x, y, r, fill, stroke = OUT, lw = 3) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (lw) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function drawCoin(x, y, r) {
  circ(x, y, r); fillStroke('#ffd84d', 3);
  circ(x, y, r * 0.6); ctx.lineWidth = 2; ctx.strokeStyle = '#e0a020'; ctx.stroke();
}
function drawLock(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -6, 8, Math.PI, 0); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  rrect(-12, -6, 24, 19, 4); fillStroke('#9a8fae', 3);
  circ(0, 3, 3); ctx.fillStyle = OUT; ctx.fill();
  ctx.restore();
}
function flame(x, y, s, c1 = '#ff7a3d', c2 = '#ffe36b') {
  ctx.beginPath(); ctx.moveTo(x, y - 20 * s); ctx.quadraticCurveTo(x + 16 * s, y - 4 * s, x + 13 * s, y + 7 * s);
  ctx.quadraticCurveTo(x + 10 * s, y + 18 * s, x, y + 18 * s); ctx.quadraticCurveTo(x - 10 * s, y + 18 * s, x - 13 * s, y + 7 * s);
  ctx.quadraticCurveTo(x - 15 * s, y - 4 * s, x - 5 * s, y - 10 * s); ctx.quadraticCurveTo(x - 4 * s, y - 2 * s, x, y - 20 * s); ctx.closePath();
  fillStroke(c1, 3 * Math.min(1, s + 0.2));
  ctx.beginPath(); ctx.moveTo(x, y - 2 * s); ctx.quadraticCurveTo(x + 8 * s, y + 6 * s, x + 6 * s, y + 11 * s);
  ctx.quadraticCurveTo(x, y + 17 * s, x - 6 * s, y + 11 * s); ctx.quadraticCurveTo(x - 7 * s, y + 5 * s, x, y - 2 * s);
  ctx.closePath(); ctx.fillStyle = c2; ctx.fill();
}
function miniCloud(x, y, s, color) {
  ctx.fillStyle = color;
  ell(x, y, 24 * s, 12 * s); ctx.fill(); ell(x - 16 * s, y + 4 * s, 14 * s, 9 * s); ctx.fill();
  ell(x + 16 * s, y + 4 * s, 15 * s, 9 * s); ctx.fill(); ell(x + 3 * s, y - 7 * s, 14 * s, 10 * s); ctx.fill();
}
function bolt(x, y, s, fill) {
  ctx.beginPath(); ctx.moveTo(x + 4 * s, y - 21 * s); ctx.lineTo(x - 11 * s, y + 3 * s); ctx.lineTo(x - 1 * s, y + 3 * s);
  ctx.lineTo(x - 5 * s, y + 21 * s); ctx.lineTo(x + 11 * s, y - 4 * s); ctx.lineTo(x + 1 * s, y - 4 * s); ctx.closePath();
  fillStroke(fill, 3);
}
function snowflake(x, y, r, color = '#bff0ff') {
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke();
  }
}
function drawSpellIconBase(id, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  switch (id) {
    case 'fire': flame(0, 0, 1); break;
    case 'ice':
      ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(10, 0); ctx.lineTo(0, 21); ctx.lineTo(-10, 0); ctx.closePath();
      fillStroke('#bff0ff', 3);
      ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(0, 21); ctx.moveTo(-10, 0); ctx.lineTo(10, 0);
      ctx.lineWidth = 2; ctx.strokeStyle = '#3d9fd0'; ctx.stroke();
      break;
    case 'bolt': bolt(0, 0, 1, '#ffe14d'); break;
    case 'barrier':
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(17, -12); ctx.quadraticCurveTo(16, 10, 0, 21); ctx.quadraticCurveTo(-16, 10, -17, -12); ctx.closePath();
      fillStroke('#c9a8ff', 3);
      drawStar(0, 0, 8, '#fff6c0', OUT, 2);
      break;
    case 'flamewall': flame(-11, 4, 0.6); flame(11, 4, 0.6); flame(0, -2, 0.75); break;
    case 'heal':
      ctx.beginPath(); ctx.moveTo(0, 16);
      ctx.bezierCurveTo(-24, 0, -12, -20, 0, -8); ctx.bezierCurveTo(12, -20, 24, 0, 0, 16);
      fillStroke('#7be38a', 3);
      ctx.fillStyle = '#fff'; ctx.fillRect(-2.5, -8, 5, 15); ctx.fillRect(-7.5, -3, 15, 5);
      break;
    case 'frostnova': circ(0, 0, 19); fillStroke('#d9f6ff', 3); snowflake(0, 0, 13, '#3d9fd0'); break;
    case 'thunder': miniCloud(0, -12, 0.75, '#8a86a8'); bolt(2, 6, 0.75, '#fff36b'); break;
    case 'meteor':
      ctx.strokeStyle = '#ffb03d'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(16, -16); ctx.lineTo(0, 0); ctx.stroke();
      circ(-4, 5, 11); fillStroke('#8a5a5a', 3);
      circ(-7, 2, 3); ctx.fillStyle = '#6a4040'; ctx.fill();
      break;
    case 'timestop':
      circ(0, 0, 19); fillStroke('#efe4ff', 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12); ctx.moveTo(0, 0); ctx.lineTo(8, 4);
      ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
      break;
    case 'blizzard': miniCloud(0, -8, 0.8, '#dfe9f5'); snowflake(-8, 12, 5, '#62cfff'); snowflake(8, 12, 5, '#62cfff'); break;
    case 'storm': miniCloud(0, -10, 0.85, '#6e6888'); bolt(-6, 9, 0.5, '#ffe14d'); bolt(8, 9, 0.5, '#ffe14d'); break;
    case 'starfall':
      drawStar(0, 2, 17, '#ffe46b', OUT, 3); drawStar(-15, -14, 5, '#fff', OUT, 1.5); drawStar(15, -15, 6, '#fff', OUT, 1.5);
      break;
    case 'missiles':
      ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 3;
      for (const [sx, sy, r] of [[-10, 8, 7], [4, -6, 8], [14, 12, 6]]) {
        ctx.beginPath(); ctx.moveTo(sx - 14, sy + 12); ctx.lineTo(sx, sy); ctx.stroke();
        drawStar(sx, sy, r, '#fff07a', OUT, 2);
      }
      break;
    case 'dragon':
      ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(14, -24, 24, -22); ctx.quadraticCurveTo(20, -8, 20, 2); ctx.closePath(); fillStroke('#7a5aa8', 2.5);
      ell(-2, 8, 15, 10); fillStroke('#4a3a6a', 3);
      ell(-13, -8, 11, 9); fillStroke('#4a3a6a', 3);
      ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(-8, -24); ctx.lineTo(-6, -14); ctx.closePath(); fillStroke('#f2e6c8', 2);
      ctx.fillStyle = '#ffd84d'; circ(-16, -9, 2.8); ctx.fill();
      break;
    case 'beam':
      ['#ff6a6a', '#ffd84d', '#7be38a', '#62a8ff', '#c9a0ff'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-22, -14 + i * 6, 44, 6); });
      ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.strokeRect(-22, -14, 44, 30);
      break;
    case 'siphon':
      circ(0, 0, 19); fillStroke('#d9f4ff', 3);
      ctx.strokeStyle = '#3d9fd0'; ctx.lineWidth = 3; ctx.beginPath();
      for (let k = 0; k < 30; k++) { const an = -k * 0.5, rr = 14 - k * 0.42; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
      ctx.stroke();
      break;
    case 'giant': drawGingerbread(0, 20, 0.34, 0, 1); break;
    case 'rewind':
      circ(0, 0, 19); fillStroke('#fff1dc', 3);
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12); ctx.moveTo(0, 0); ctx.lineTo(-8, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-23, -14); ctx.lineTo(-14, -18); ctx.lineTo(-18, -8); ctx.closePath(); ctx.fillStyle = '#e8484f'; ctx.fill();
      break;
    case 'comet':
      ctx.strokeStyle = '#8fd8ff'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(20, -20); ctx.lineTo(0, 0); ctx.stroke();
      circ(-4, 5, 13); fillStroke('#d9f4ff', 3);
      drawStar(-4, 5, 6, '#62a8ff', OUT, 0);
      break;
    case 'turret': drawTurret(0, 22, 0.62, 1); break;
    case 'mark':
      circ(0, 0, 18); fillStroke('#fff', 3);
      circ(0, 0, 10); ctx.lineWidth = 4; ctx.strokeStyle = '#e8484f'; ctx.stroke();
      circ(0, 0, 3.5); ctx.fillStyle = '#e8484f'; ctx.fill();
      break;
    case 'phoenix': drawPhoenix(5, 2, 0.24, 0); break;
    case 'tornado':
      for (let i = 0; i < 5; i++) { ell(i % 2 ? 2 : -2, -18 + i * 9, 18 - i * 3, 4); fillStroke('#8fe8c8', 2.5); }
      break;
    case 'holy':
      drawGlow(0, 0, 24, '#fff3a8', 0.9);
      rrect(-7, -22, 14, 44, 6); fillStroke('#fff8d0', 3);
      drawStar(0, -2, 6, '#ffd84d', OUT, 1.5);
      break;
    case 'fairy': drawFairy(0, 2, 1.3, T); break;
    case 'gravity':
      ctx.strokeStyle = '#8a5ae0'; ctx.lineWidth = 3.5; ctx.beginPath();
      for (let k = 0; k < 40; k++) { const an = k * 0.4, rr = 2 + k * 0.45; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
      ctx.stroke();
      circ(0, 0, 5); fillStroke('#c9a0ff', 2);
      break;
    case 'quake':
      rrect(-20, 2, 40, 16, 4); fillStroke('#d9a066', 3);
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(2, 10); ctx.lineTo(-2, 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-10, -16); ctx.moveTo(0, -8); ctx.lineTo(0, -20); ctx.moveTo(14, -6); ctx.lineTo(10, -16); ctx.stroke();
      break;
    case 'surge':
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); }
      ctx.closePath(); fillStroke('#7ad7ff', 3);
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(8, 0); ctx.lineTo(3, 0); ctx.lineTo(3, 10); ctx.lineTo(-3, 10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 0); ctx.closePath();
      fillStroke('#ffffff', 2);
      break;
    // ---------- 第七、八章 ----------
    case 'clone':
      ctx.save(); ctx.globalAlpha = 0.75; ctx.translate(7, 0); drawWizard(0, 20, 0.2, 0, 0, '#b05aff', SHADOW_PAL); ctx.restore();
      ctx.save(); ctx.translate(-6, 0); drawWizard(0, 22, 0.2, 0, 0, '#ffd84d'); ctx.restore();
      break;
    case 'vine':
      ctx.strokeStyle = '#3f9a45'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-14, 20); ctx.quadraticCurveTo(-20, 0, -6, -6); ctx.quadraticCurveTo(8, -12, 2, -22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 20); ctx.quadraticCurveTo(18, 4, 8, -2); ctx.stroke();
      ell(-6, -8, 7, 4.5); fillStroke('#7be35a', 2); ell(12, -6, 6, 4); fillStroke('#7be35a', 2); ell(2, -22, 6, 4); fillStroke('#8aea6a', 2);
      break;
    case 'spore':
      ctx.fillStyle = 'rgba(183,122,224,.7)'; circ(-12, -14, 5); ctx.fill(); circ(10, -18, 4); ctx.fill(); circ(14, -6, 3); ctx.fill();
      rrect(-5, 0, 10, 18, 4); fillStroke('#f6efe0', 2.5);
      ctx.beginPath(); ctx.arc(0, 2, 17, Math.PI, 0); ctx.closePath(); fillStroke('#b77ae0', 3);
      ctx.fillStyle = '#fff'; circ(-7, -6, 3); ctx.fill(); circ(6, -9, 2.5); ctx.fill();
      break;
    case 'charm':
      drawHeart(0, 2, 17, '#ff8fc8');
      ctx.fillStyle = '#fff'; circ(-6, -4, 3); ctx.fill();
      break;
    case 'mirror':
      rrect(-14, -21, 28, 42, 10); fillStroke('#e8f8ff', 3);
      ctx.strokeStyle = '#7ac8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(6, -10); ctx.moveTo(-2, 14); ctx.lineTo(8, 0); ctx.stroke();
      ctx.strokeStyle = '#e8484f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(-15, 0); ctx.lineTo(-22, 6); ctx.stroke();
      break;
    case 'bless':
      ctx.strokeStyle = '#8a5a32'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, 0); ctx.stroke();
      circ(-9, -6, 10); fillStroke('#5ac85a', 2.5); circ(9, -6, 10); fillStroke('#4fae5a', 2.5); circ(0, -15, 11); fillStroke('#6fcf55', 2.5);
      drawHeart(12, 12, 6, '#ff6a8a');
      break;
    case 'wave':
      ctx.beginPath(); ctx.moveTo(-22, 18); ctx.quadraticCurveTo(-20, -18, 8, -18); ctx.quadraticCurveTo(22, -16, 18, -2); ctx.quadraticCurveTo(8, -10, 4, 2); ctx.quadraticCurveTo(2, 12, 22, 18); ctx.closePath();
      fillStroke('#4fb8ff', 3);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-12, 6); ctx.quadraticCurveTo(-10, -10, 6, -12); ctx.stroke();
      break;
    case 'bubble':
      circ(0, 0, 19); fillStroke('rgba(190,235,255,.8)', 3);
      ctx.fillStyle = '#fff'; ell(-7, -8, 5, 3.5); ctx.fill(); circ(8, 9, 2.5); ctx.fill();
      break;
    case 'trident':
      ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, -10); ctx.stroke();
      ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, -10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-12, -6); ctx.quadraticCurveTo(0, 2, 12, -6); ctx.lineTo(12, -20); ctx.moveTo(0, -24); ctx.lineTo(0, -6);
      ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd84d'; ctx.stroke();
      break;
    case 'whale': drawWhale(0, 6, 0.2, 0); break;
    // ---------- 第九、十章 ----------
    case 'kcall': ctx.save(); ctx.translate(-2, 21); ctx.scale(0.27, 0.27); drawTentacle({ age: T, swing: 0 }); ctx.restore(); break;
    case 'prism':
      for (const [c, a] of [['#ff6a6a', -0.55], ['#ffd84d', 0], ['#62a8ff', 0.55]]) {
        ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(Math.cos(a) * 20, 2 + Math.sin(a) * 20); ctx.stroke();
        circ(Math.cos(a) * 20, 2 + Math.sin(a) * 20, 4.5); fillStroke(c, 2);
      }
      ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(4, 14); ctx.lineTo(-22, 14); ctx.closePath(); fillStroke('rgba(235,248,255,.95)', 3);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(-15, 8); ctx.stroke();
      break;
    case 'hourglass':
      ctx.beginPath(); ctx.moveTo(-11, -17); ctx.lineTo(11, -17); ctx.lineTo(2, 0); ctx.lineTo(11, 17); ctx.lineTo(-11, 17); ctx.lineTo(-2, 0); ctx.closePath();
      fillStroke('rgba(235,248,255,.95)', 3);
      ctx.fillStyle = '#ffc56b'; ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(6, -10); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-9, 16); ctx.quadraticCurveTo(0, 4, 9, 16); ctx.closePath(); ctx.fill();
      rrect(-16, -23, 32, 7, 3); fillStroke('#a8703f', 2.5); rrect(-16, 16, 32, 7, 3); fillStroke('#a8703f', 2.5);
      break;
    case 'mecha': drawMecha(0, 22, 0.23, 0, T); break;
    case 'bell':
      ctx.beginPath(); ctx.moveTo(-18, 12); ctx.quadraticCurveTo(-14, 8, -13, -4); ctx.quadraticCurveTo(-12, -20, 0, -20); ctx.quadraticCurveTo(12, -20, 13, -4); ctx.quadraticCurveTo(14, 8, 18, 12); ctx.closePath();
      fillStroke('#ffd84d', 3);
      ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(14, 6); ctx.stroke();
      circ(0, 15, 4.5); fillStroke('#c98a00', 2);
      drawStar(0, -24, 5, '#fff6c0', OUT, 1.5);
      break;
    case 'gear':
      drawGear(0, 0, 19, 10, '#e0c89a', T * 0.8);
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -6); ctx.moveTo(0, 0); ctx.lineTo(5, 2); ctx.stroke();
      break;
    case 'dream':
      circ(0, 0, 19); fillStroke('rgba(220,205,255,.9)', 3);
      ctx.fillStyle = '#fff'; ell(-8, -9, 5, 3); ctx.fill();
      txt('Zz', 3, 4, 17, '#7a4fe0');
      break;
    case 'river':
      for (const [sx, sy, r] of [[-12, -12, 6], [0, 2, 7], [12, 14, 6]]) {
        ctx.strokeStyle = 'rgba(143,216,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx + 10, sy - 12); ctx.lineTo(sx, sy); ctx.stroke();
        drawStar(sx, sy, r, '#d9f4ff', OUT, 2);
      }
      break;
    case 'angel': drawAngel(0, 8, 0.36, T); break;
    case 'miracle':
      drawGlow(0, 0, 26, '#ffd84d', 0.8);
      ctx.beginPath(); ctx.moveTo(-18, 12); ctx.quadraticCurveTo(-8, -10, 14, -22); ctx.quadraticCurveTo(6, -4, 18, 12); ctx.closePath(); fillStroke('#7a4fe0', 3);
      ell(0, 13, 22, 6); fillStroke('#6a3fd0', 3);
      drawStar(14, -22, 8, '#ffd84d', OUT, 2.5); drawStar(-16, -14, 4, '#fff', OUT, 1); drawStar(-2, -4, 3.5, '#fff6c0', OUT, 0);
      break;
  }
  ctx.restore();
}
function drawGear(x, y, r, n, fill, rot = 0, c = ctx, lw = 3) {
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + i * Math.PI * 2 / n, w = Math.PI / n * 0.55;
    c.lineTo(x + Math.cos(a - w * 1.25) * r * 0.8, y + Math.sin(a - w * 1.25) * r * 0.8);
    c.lineTo(x + Math.cos(a - w * 0.7) * r, y + Math.sin(a - w * 0.7) * r);
    c.lineTo(x + Math.cos(a + w * 0.7) * r, y + Math.sin(a + w * 0.7) * r);
    c.lineTo(x + Math.cos(a + w * 1.25) * r * 0.8, y + Math.sin(a + w * 1.25) * r * 0.8);
  }
  c.closePath();
  if (lw > 0) fillStroke(fill, lw, OUT, c); else { c.fillStyle = fill; c.fill(); }
  circ(x, y, r * 0.3, c);
  if (lw > 0) fillStroke('#fff6e8', Math.max(1.5, lw - 1), OUT, c); else { c.fillStyle = 'rgba(0,0,0,.25)'; c.fill(); }
}
function drawMecha(x, y, s, swing, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.translate(-44, -112); ctx.rotate(0.35); rrect(-10, 0, 20, 52, 9); fillStroke('#c08850', 4); circ(0, 58, 14); fillStroke('#a8703f', 4); ctx.restore();
  rrect(-34, -42, 26, 42, 8); fillStroke('#a8703f', 4); rrect(8, -42, 26, 42, 8); fillStroke('#a8703f', 4);
  rrect(-46, -132, 92, 94, 24); fillStroke('#d9a066', 4);
  drawGear(0, -86, 22, 8, '#ffd27a', t * 2);
  for (const [bx, by] of [[-34, -120], [34, -120], [-34, -50], [34, -50]]) { circ(bx, by, 3.5); ctx.fillStyle = '#8a5a32'; ctx.fill(); }
  rrect(-30, -178, 60, 48, 16); fillStroke('#d9a066', 4);
  rrect(-18, -164, 44, 18, 9); fillStroke('#2a3a5a', 3);
  drawGlow(10, -155, 20, '#7af0ff', 0.6);
  ctx.fillStyle = '#7af0ff'; circ(0, -155, 4); ctx.fill(); circ(16, -155, 4); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -178); ctx.lineTo(0, -196); ctx.stroke();
  circ(0, -200, 6); fillStroke(Math.sin(t * 8) > 0 ? '#ff6a6a' : '#ffd84d', 3);
  ctx.save(); ctx.translate(40, -112); ctx.rotate(-0.35 - swing * 1.3);
  rrect(-10, 0, 22, 54, 9); fillStroke('#c08850', 4); circ(1, 62, 17); fillStroke('#a8703f', 4);
  ctx.restore();
  ctx.restore();
}
function drawAngel(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  drawGlow(0, -10, 80, '#fff3a8', 0.6);
  const f = Math.sin(t * 6) * 0.25;
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.scale(sd, 1); ctx.translate(6, -6); ctx.rotate(-f);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -50, 58, -26); ctx.quadraticCurveTo(52, -12, 42, -10); ctx.quadraticCurveTo(48, 2, 34, 6); ctx.quadraticCurveTo(22, 10, 0, 6); ctx.closePath();
    fillStroke('#ffffff', 3);
    ctx.strokeStyle = '#e6dcf5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(40, -22); ctx.moveTo(14, 0); ctx.lineTo(36, -6); ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-20, 32); ctx.quadraticCurveTo(-16, -6, 0, -10); ctx.quadraticCurveTo(16, -6, 20, 32); ctx.quadraticCurveTo(0, 38, -20, 32); ctx.closePath(); fillStroke('#fff8e0', 3);
  circ(0, -26, 17); fillStroke('#ffe3c8', 3);
  ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.arc(0, -28, 17, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(10, -34); ctx.quadraticCurveTo(0, -30, -10, -34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(-6, -24, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(6, -24, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.fillStyle = 'rgba(255,140,170,.5)'; ell(-11, -18, 4, 2.5); ctx.fill(); ell(11, -18, 4, 2.5); ctx.fill();
  ell(0, -52, 17, 5); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd84d'; ctx.stroke();
  ctx.restore();
}
function drawBeard(s) {
  ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-22, -70); ctx.quadraticCurveTo(-20, -40, 2, -32); ctx.quadraticCurveTo(24, -40, 26, -70);
  ctx.quadraticCurveTo(14, -60, 2, -63); ctx.quadraticCurveTo(-10, -60, -22, -70); ctx.closePath();
  fillStroke('#f4f4fa', 3);
  ctx.restore();
}
function drawHeart(x, y, r, color) {
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y, x - r * 0.8, y - r * 1.2, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.5, y, x, y + r * 0.9);
  fillStroke(color, Math.max(1.5, r * 0.18));
}
function drawWhale(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-110, -10); ctx.lineTo(-150, -46 + Math.sin(t * 8) * 6); ctx.lineTo(-140, -6); ctx.lineTo(-156, 26 + Math.sin(t * 8) * 6); ctx.lineTo(-104, 10); ctx.closePath(); fillStroke('#4f8ae0', 6);
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-70, -70, 40, -64); ctx.quadraticCurveTo(110, -56, 110, 6); ctx.quadraticCurveTo(100, 54, 20, 56); ctx.quadraticCurveTo(-70, 52, -110, 0); ctx.closePath();
  fillStroke('#62a8ff', 6);
  ctx.beginPath(); ctx.moveTo(-60, 30); ctx.quadraticCurveTo(20, 66, 100, 22); ctx.quadraticCurveTo(80, 52, 20, 56); ctx.quadraticCurveTo(-40, 52, -60, 30); ctx.closePath(); ctx.fillStyle = '#e8f6ff'; ctx.fill();
  ctx.strokeStyle = '#b8dcff'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 26, 38 + i * 2); ctx.lineTo(-10 + i * 26, 52); ctx.stroke(); }
  ctx.fillStyle = OUT; circ(62, -14, 6); ctx.fill(); ctx.fillStyle = '#fff'; circ(64, -16, 2.2); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,170,.5)'; ell(70, 6, 10, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, 30); ctx.quadraticCurveTo(-30, 70, -4, 66); ctx.closePath(); fillStroke('#4f8ae0', 4);
  ctx.restore();
}
function drawGingerbread(x, y, s, swing, ratio) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const B = '#c98a4a', icing = '#fff6e8';
  ell(-22, -10, 20, 14); fillStroke(B, 4); ell(22, -10, 20, 14); fillStroke(B, 4);
  ctx.save(); ctx.translate(-34, -74); ctx.rotate(0.5); ell(0, 20, 15, 28); fillStroke(B, 4); ctx.restore();
  rrect(-38, -94, 76, 84, 28); fillStroke(B, 4);
  ctx.save(); ctx.translate(30, -76); ctx.rotate(-0.5 - swing * 1.3); ell(0, 24, 16, 30); fillStroke(B, 4);
  ctx.strokeStyle = icing; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, 32); ctx.lineTo(10, 32); ctx.stroke(); ctx.restore();
  for (const [bx, by] of [[0, -74], [0, -52], [0, -30]]) { circ(bx, by, 6); fillStroke(['#ff8fc8', '#ffd84d', '#7be38a'][(-by / 22 | 0) % 3], 2.5); }
  circ(0, -124, 36); fillStroke(B, 4);
  ctx.fillStyle = OUT; circ(-2, -130, 5); ctx.fill(); circ(18, -130, 5); ctx.fill();
  ctx.strokeStyle = icing; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(8, -118, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-28, -148); ctx.quadraticCurveTo(0, -158, 28, -148); ctx.stroke();
  // 受傷時的裂痕
  ctx.strokeStyle = '#6b4020'; ctx.lineWidth = 3;
  if (ratio < 0.66) { ctx.beginPath(); ctx.moveTo(-24, -86); ctx.lineTo(-14, -66); ctx.lineTo(-24, -46); ctx.stroke(); }
  if (ratio < 0.33) { ctx.beginPath(); ctx.moveTo(26, -142); ctx.lineTo(12, -122); ctx.lineTo(22, -102); ctx.stroke(); }
  ctx.restore();
}
function drawTurret(x, y, s, ratio) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  rrect(-5, -60, 10, 56, 4); fillStroke('#fff6e8', 3);
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.lineTo(14, -18); ctx.lineTo(-14, -18); ctx.closePath(); fillStroke('#a98bff', 3.5);
  circ(0, -74, 22); fillStroke('#ff8fc8', 3.5);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.beginPath();
  for (let k = 0; k < 26; k++) { const an = k * 0.6 + T * 2, rr = k * 0.7; ctx.lineTo(Math.cos(an) * rr, -74 + Math.sin(an) * rr); }
  ctx.stroke();
  // 快消失時閃爍
  if (ratio < 0.2) { drawGlow(0, -74, 34, '#ffffff', 0.5 + Math.sin(T * 16) * 0.3); }
  ctx.restore();
}
function drawPhoenix(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const f = Math.sin(t * 14) * 18;
  drawGlow(0, 0, 110, '#ff8a3d', 0.7);
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-90, -10, -130, -34); ctx.quadraticCurveTo(-100, 4, -128, 34); ctx.quadraticCurveTo(-70, 26, -20, 12); ctx.closePath(); fillStroke('#ffd84d', 4, '#e8582a');
  ctx.beginPath(); ctx.moveTo(4, -6); ctx.quadraticCurveTo(-26, -60 - f, -70, -74 - f); ctx.quadraticCurveTo(-44, -30, -22, -2); ctx.closePath(); fillStroke('#ff8a3d', 4, '#c8401f');
  ell(4, 4, 36, 20); fillStroke('#ff7a3d', 4, '#c8401f');
  ctx.beginPath(); ctx.moveTo(10, 2); ctx.quadraticCurveTo(-16, 60 + f, -58, 70 + f); ctx.quadraticCurveTo(-34, 30, -16, 8); ctx.closePath(); fillStroke('#ffb03d', 4, '#c8401f');
  circ(42, -12, 18); fillStroke('#ffb03d', 4, '#c8401f');
  ctx.beginPath(); ctx.moveTo(56, -18); ctx.lineTo(80, -10); ctx.lineTo(56, -4); ctx.closePath(); fillStroke('#ffe36b', 3, '#c8401f');
  ctx.fillStyle = OUT; circ(48, -16, 3.5); ctx.fill();
  for (const [ax, ang] of [[30, -1.9], [40, -1.6], [50, -1.3]]) { ctx.beginPath(); ctx.moveTo(ax, -24); ctx.lineTo(ax + Math.cos(ang) * 24, -24 + Math.sin(ang) * 24); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd84d'; ctx.stroke(); }
  ctx.restore();
}
function drawFairy(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  drawGlow(0, -2, 22, '#9ff0c8', 0.6);
  const f = Math.sin(t * 30) * 0.4;
  for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd, 1); ctx.rotate(-0.4 + f); ell(8, -6, 8, 4); fillStroke('rgba(220,255,240,.9)', 2); ctx.restore(); }
  circ(0, 0, 7); fillStroke('#d9fff0', 2.5);
  ctx.fillStyle = OUT; circ(-2.5, -1, 1.3); ctx.fill(); circ(2.5, -1, 1.3); ctx.fill();
  ctx.restore();
}
function paintCastle(c) {
  c.lineJoin = 'round';
  c.fillStyle = '#f6d3e1'; c.fillRect(30, 210, 100, 392);
  c.lineWidth = 4; c.strokeStyle = OUT; c.strokeRect(30, 210, 100, 392);
  c.strokeStyle = '#e7b3c8'; c.lineWidth = 2;
  for (let y = 236, r = 0; y < 600; y += 26, r++) {
    c.beginPath(); c.moveTo(32, y); c.lineTo(128, y); c.stroke();
    for (let x = 30 + (r % 2 ? 25 : 50); x < 130; x += 50) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); }
  }
  c.beginPath(); c.moveTo(14, 218); c.lineTo(146, 218); c.lineTo(80, 110); c.closePath();
  fillStroke('#ff8fb8', 4, OUT, c);
  c.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) { circ(26 + i * 22, 218, 7, c); c.fill(); }
  c.beginPath(); c.moveTo(14, 218); c.lineTo(146, 218); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.moveTo(80, 112); c.lineTo(80, 66); c.stroke();
  c.beginPath(); c.moveTo(64, 332); c.lineTo(64, 300); c.arc(80, 300, 16, Math.PI, 0); c.lineTo(96, 332); c.closePath();
  fillStroke('#4a3360', 4, OUT, c);
  for (let x = 18; x < 250; x += 37) { c.fillStyle = '#f0c6d7'; c.fillRect(x, 362, 25, 30); c.lineWidth = 4; c.strokeStyle = OUT; c.strokeRect(x, 362, 25, 30); }
  c.fillStyle = '#f9dce8'; c.fillRect(18, 390, 238, 212);
  c.lineWidth = 4; c.strokeStyle = OUT; c.strokeRect(18, 390, 238, 212);
  c.strokeStyle = '#e7b3c8'; c.lineWidth = 2;
  for (let y = 418, r = 0; y < 600; y += 26, r++) {
    c.beginPath(); c.moveTo(20, y); c.lineTo(254, y); c.stroke();
    for (let x = 18 + (r % 2 ? 30 : 60); x < 256; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); }
  }
  c.beginPath(); c.moveTo(14, 386); c.lineTo(260, 386); c.lineTo(260, 400);
  for (let x = 260, i = 0; x > 14; x -= 22, i++) c.quadraticCurveTo(x - 11, 400 + (i % 2 ? 20 : 9), x - 22, 400);
  c.closePath(); fillStroke('#ffffff', 3, OUT, c);
  c.beginPath(); c.moveTo(160, 602); c.lineTo(160, 524); c.arc(200, 524, 40, Math.PI, 0); c.lineTo(240, 602); c.closePath();
  fillStroke('#b5733f', 4, OUT, c);
  c.strokeStyle = '#8a5530'; c.lineWidth = 2;
  for (const x of [180, 200, 220]) { c.beginPath(); c.moveTo(x, 490 + (x === 200 ? -4 : 6)); c.lineTo(x, 600); c.stroke(); }
  c.fillStyle = '#6b5a6e'; c.fillRect(162, 530, 76, 7); c.fillRect(162, 570, 76, 7);
  circ(226, 556, 4, c); c.fillStyle = '#ffd84d'; c.fill();
}
function drawWizard(x, y, s, t, cast, glowColor, pal = WIZ_PAL) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const br = Math.sin(t * 3) * 1.5;
  ell(-10, -3, 9, 5); fillStroke(pal.boot);
  ell(10, -3, 9, 5); fillStroke(pal.boot);
  ctx.beginPath(); ctx.moveTo(-25, -4);
  ctx.quadraticCurveTo(-22, -32, -13, -46 + br); ctx.lineTo(13, -46 + br);
  ctx.quadraticCurveTo(22, -32, 25, -4); ctx.quadraticCurveTo(0, 4, -25, -4); ctx.closePath();
  fillStroke(pal.robe);
  ctx.strokeStyle = pal.trim; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-22, -9); ctx.quadraticCurveTo(0, -2, 22, -9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -44 + br); ctx.lineTo(0, -8); ctx.stroke();
  drawStar(0, -30 + br * 0.5, 5.5, pal.trim, OUT, 2);
  const hy = -76 + br;
  ell(-24, hy + 6, 9, 13); fillStroke(pal.hair);
  ell(24, hy + 6, 9, 13); fillStroke(pal.hair);
  circ(0, hy, 30); fillStroke(pal.skin);
  ctx.fillStyle = pal.hair;
  ctx.beginPath(); ctx.moveTo(-28, hy - 8); ctx.quadraticCurveTo(-16, hy - 2, -8, hy - 14);
  ctx.quadraticCurveTo(0, hy - 4, 10, hy - 14); ctx.quadraticCurveTo(20, hy - 3, 28, hy - 8);
  ctx.lineTo(28, hy - 24); ctx.lineTo(-28, hy - 24); ctx.closePath(); ctx.fill();
  const blink = (t % 4) > 3.86;
  ctx.fillStyle = pal.eye; ctx.strokeStyle = pal.eye;
  if (blink) {
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-13, hy + 3); ctx.lineTo(-3, hy + 3); ctx.moveTo(7, hy + 3); ctx.lineTo(17, hy + 3); ctx.stroke();
  } else {
    ell(-8, hy + 2, 4.8, 6.8); ctx.fill(); ell(12, hy + 2, 4.8, 6.8); ctx.fill();
    ctx.fillStyle = '#fff'; circ(-6.5, hy - 1, 2); ctx.fill(); circ(13.5, hy - 1, 2); ctx.fill();
  }
  ctx.fillStyle = pal.blush; ell(-18, hy + 13, 6, 3.5); ctx.fill(); ell(22, hy + 13, 6, 3.5); ctx.fill();
  ctx.beginPath(); ctx.arc(3, hy + 12, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  const hb = hy - 20, sw = Math.sin(t * 2) * 3;
  ctx.beginPath(); ctx.moveTo(-26, hb); ctx.quadraticCurveTo(-12, hb - 50, 26 + sw, hb - 74);
  ctx.quadraticCurveTo(12, hb - 40, 26, hb); ctx.closePath();
  fillStroke(pal.hat);
  ctx.beginPath(); ctx.moveTo(-25, hb - 3); ctx.lineTo(25, hb - 3); ctx.lineTo(22, hb - 14); ctx.lineTo(-21, hb - 14); ctx.closePath();
  fillStroke(pal.trim, 3);
  ell(0, hb, 42, 9); fillStroke(pal.brim);
  drawStar(-1, hb - 30, 4, '#ffe98a', OUT, 0); drawStar(11, hb - 47, 3, '#ffe98a', OUT, 0);
  // 聖誕星帽：帽尖是白色毛球
  if (pal.pom) { circ(26 + sw, hb - 74, 10); fillStroke('#ffffff', 3); if (glowColor) drawStar(26 + sw, hb - 74, 4, glowColor, OUT, 0); }
  else drawStar(26 + sw, hb - 74, 9, glowColor || '#ffd84d', OUT, 3);
  const a = cast > 0 ? STAFF_CAST : 0.25 + Math.sin(t * 2) * 0.04;
  ctx.save(); ctx.translate(16, -34 + br); ctx.rotate(a);
  rrect(-3.5, -72, 7, 82, 3.5); fillStroke(pal.staff, 3);
  ctx.strokeStyle = pal.orb; ctx.lineWidth = 3;
  for (let k = -64; k < 8; k += 14) { ctx.beginPath(); ctx.moveTo(-3, k + 6); ctx.lineTo(3, k); ctx.stroke(); }
  if (glowColor) drawGlow(0, -72, cast > 0 ? 42 : 28, glowColor, 0.6);
  circ(0, -72, 13); fillStroke(pal.orb, 3);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath();
  for (let k = 0; k < 26; k++) { const an = k * 0.55, rr = k * 0.42; ctx.lineTo(Math.cos(an) * rr, -72 + Math.sin(an) * rr); }
  ctx.stroke();
  ctx.restore();
  circ(16, -34 + br, 7); fillStroke(pal.skin, 3);
  ctx.restore();
}
function drawOwl(x, y, t, shoot, s = 1, op = OWL_SKIN) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const hop = shoot > 0 ? -4 : Math.sin(t * 2.5) * 1;
  ctx.translate(0, hop);
  ell(-6, -2, 5, 3); fillStroke('#ffb03d', 2.5); ell(6, -2, 5, 3); fillStroke('#ffb03d', 2.5);
  const flap = shoot > 0 ? 0.8 : 0;
  ctx.save(); ctx.translate(-16, -24); ctx.rotate(-0.3 - flap); ell(0, 6, 7, 13); fillStroke(op.wing, 3); ctx.restore();
  ctx.save(); ctx.translate(16, -24); ctx.rotate(0.3 + flap); ell(0, 6, 7, 13); fillStroke(op.wing, 3); ctx.restore();
  if (op.id === 'gold') drawGlow(0, -22, 36, '#ffe46b', 0.5);
  ell(0, -22, 18, 21); fillStroke(op.body, 3.5);
  ell(0, -15, 11, 12); ctx.fillStyle = op.belly; ctx.fill();
  // 紅圍巾咕咕
  if (op.scarf) { rrect(-16, -12, 32, 8, 4); fillStroke('#e8484f', 2.5); rrect(6, -8, 8, 15, 3); fillStroke('#e8484f', 2.5); ctx.fillStyle = '#ffffff'; ctx.fillRect(7, 4, 6, 2); }
  ctx.beginPath(); ctx.moveTo(-15, -36); ctx.lineTo(-14, -48); ctx.lineTo(-6, -40); ctx.closePath(); fillStroke(op.body, 3);
  ctx.beginPath(); ctx.moveTo(15, -36); ctx.lineTo(14, -48); ctx.lineTo(6, -40); ctx.closePath(); fillStroke(op.body, 3);
  circ(-7, -28, 7.5); fillStroke('#fff', 2.5); circ(7, -28, 7.5); fillStroke('#fff', 2.5);
  if ((t % 5) > 4.85) { ctx.fillStyle = OUT; ctx.fillRect(-11, -29, 8, 2.5); ctx.fillRect(3, -29, 8, 2.5); }
  else { ctx.fillStyle = OUT; circ(-6, -28, 3.6); ctx.fill(); circ(8, -28, 3.6); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-3, -22); ctx.lineTo(3, -22); ctx.lineTo(0, -16); ctx.closePath(); fillStroke('#ffb03d', 2);
  ctx.restore();
}
function head(x, y, r, color = '#ffd5ad') { circ(x, y, r); fillStroke(color, 3.5); }
function feet(step) {
  ell(-8 + step * 5, -3, 7, 5); fillStroke('#5a3d2e', 3);
  ell(8 - step * 5, -3, 7, 5); fillStroke('#5a3d2e', 3);
}
function swingOf(e, len = 0.3) { return e.swing > 0 ? Math.sin((1 - e.swing / len) * Math.PI) : 0; }
function drawBandit(e) {
  const sw = swingOf(e);
  ell(0, -24, 19, 17); fillStroke('#b4713f', 3.5);
  ctx.beginPath(); ctx.moveTo(-18, -17); ctx.quadraticCurveTo(0, -12, 18, -17); ctx.lineWidth = 5; ctx.strokeStyle = '#5b3a26'; ctx.stroke();
  head(0, -52, 21);
  ctx.beginPath(); ctx.arc(0, -52, 21, Math.PI, 0); ctx.lineTo(21, -56); ctx.quadraticCurveTo(0, -50, -21, -56); ctx.closePath();
  fillStroke('#e8484f', 3.5);
  ctx.beginPath(); ctx.moveTo(18, -62); ctx.lineTo(32, -70); ctx.lineTo(30, -57); ctx.closePath(); fillStroke('#e8484f', 3);
  ctx.beginPath(); ctx.moveTo(18, -59); ctx.lineTo(33, -53); ctx.lineTo(25, -49); ctx.closePath(); fillStroke('#e8484f', 3);
  ctx.fillStyle = '#fff'; circ(-8, -64, 2.2); ctx.fill(); circ(5, -68, 2.2); ctx.fill(); circ(12, -60, 2.2); ctx.fill();
  rrect(-21, -52, 28, 10, 5); ctx.fillStyle = '#2b2238'; ctx.fill();
  ctx.fillStyle = '#fff'; circ(-14, -47, 3.4); ctx.fill(); circ(-3, -47, 3.4); ctx.fill();
  ctx.fillStyle = OUT; circ(-15, -47, 1.8); ctx.fill(); circ(-4, -47, 1.8); ctx.fill();
  ctx.beginPath(); ctx.arc(-9, -33, 4, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.save(); ctx.translate(-14, -28); ctx.rotate(-0.3 - sw * 1.6);
  ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(-7, -30); ctx.quadraticCurveTo(0, -42, 7, -30); ctx.lineTo(3, 2); ctx.closePath();
  fillStroke('#c98b50', 3);
  circ(0, 0, 5.5); fillStroke('#ffd5ad', 3);
  ctx.restore();
}
function drawArcher(e) {
  const pull = swingOf(e);
  ctx.save(); ctx.translate(14, -38); ctx.rotate(0.3);
  rrect(-5, -14, 10, 28, 3); fillStroke('#8a5a3c', 3);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-2, -22); ctx.lineTo(0, -14); ctx.moveTo(1, -14); ctx.lineTo(3, -21); ctx.lineTo(5, -14); ctx.fill();
  ctx.restore();
  ell(0, -24, 18, 16); fillStroke('#5fae55', 3.5);
  ctx.beginPath(); ctx.moveTo(12, -68); ctx.lineTo(34, -62); ctx.lineTo(18, -50); ctx.closePath(); fillStroke('#4a9a44', 3.5);
  circ(0, -52, 23); fillStroke('#4a9a44', 3.5);
  ell(-6, -49, 15, 14); fillStroke('#ffd5ad', 3);
  ctx.fillStyle = OUT; circ(-12, -50, 3); ctx.fill(); circ(-2, -50, 3); ctx.fill();
  ctx.fillStyle = '#fff'; circ(-11, -51.5, 1.1); ctx.fill(); circ(-1, -51.5, 1.1); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -40); ctx.lineTo(-4, -40); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.save(); ctx.translate(-22, -30);
  ctx.beginPath(); ctx.arc(8, 0, 22, Math.PI * 0.62, Math.PI * 1.38); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = '#a8703f'; ctx.stroke();
  const sx = 8 + 22 * Math.cos(Math.PI * 0.62), sy = 22 * Math.sin(Math.PI * 0.62), px = sx + 2 + pull * 10;
  ctx.beginPath(); ctx.moveTo(sx, -sy); ctx.lineTo(px, 0); ctx.lineTo(sx, sy); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.stroke();
  circ(px, 0, 5); fillStroke('#ffd5ad', 3);
  ctx.restore();
}
function drawShieldman(e) {
  const push = swingOf(e) * 9;
  ell(0, -25, 21, 18); fillStroke('#8d93ad', 3.5);
  head(0, -52, 21);
  ctx.beginPath(); ctx.moveTo(-4, -74); ctx.quadraticCurveTo(10, -96, 28, -84); ctx.quadraticCurveTo(16, -80, 9, -72); ctx.closePath();
  fillStroke('#ff5a6a', 3);
  ctx.beginPath(); ctx.arc(0, -54, 23, Math.PI, 0); ctx.lineTo(23, -49); ctx.lineTo(-23, -49); ctx.closePath();
  fillStroke('#c4cbe0', 3.5);
  ctx.fillStyle = OUT; circ(-13, -42, 3); ctx.fill(); circ(-2, -42, 3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-18, -48); ctx.lineTo(-9, -46); ctx.moveTo(-6, -46); ctx.lineTo(2, -48); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.save(); ctx.translate(-22 - push, -30);
  circ(0, 0, 26); fillStroke('#d18d47', 4);
  ctx.strokeStyle = '#a8692e'; ctx.lineWidth = 2;
  for (const x of [-10, 0, 10]) { const hh = Math.sqrt(576 - x * x); ctx.beginPath(); ctx.moveTo(x, -hh); ctx.lineTo(x, hh); ctx.stroke(); }
  circ(0, 0, 22); ctx.lineWidth = 5; ctx.strokeStyle = '#9aa3bc'; ctx.stroke();
  circ(0, 0, 7); fillStroke('#c4cbe0', 3);
  ctx.restore();
}
function drawBomber(e) {
  ell(0, -20, 16, 14); fillStroke('#8a5a3c', 3.5);
  ctx.beginPath(); ctx.moveTo(-14, -50); ctx.lineTo(-32, -58); ctx.lineTo(-16, -40); ctx.closePath(); fillStroke('#7ccf5e', 3);
  ctx.beginPath(); ctx.moveTo(14, -50); ctx.lineTo(30, -60); ctx.lineTo(16, -40); ctx.closePath(); fillStroke('#7ccf5e', 3);
  head(0, -46, 19, '#7ccf5e');
  circ(-9, -48, 5); fillStroke('#fff8a0', 2); circ(4, -48, 5); fillStroke('#fff8a0', 2);
  ctx.fillStyle = OUT; circ(-10, -48, 2.2); ctx.fill(); circ(3, -48, 2.2); ctx.fill();
  ctx.beginPath(); ctx.arc(-3, -38, 7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); fillStroke('#fff', 2.5);
  const by = -84 + Math.sin(e.age * 8) * 2;
  circ(-10, -66, 5); fillStroke('#7ccf5e', 3); circ(16, -66, 5); fillStroke('#7ccf5e', 3);
  circ(3, by, 15); fillStroke('#3a3550', 3.5);
  ell(-3, by - 6, 4, 3); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, by - 12); ctx.quadraticCurveTo(16, by - 20, 20, by - 20); ctx.lineWidth = 3; ctx.strokeStyle = '#a8703f'; ctx.stroke();
  drawStar(21, by - 22, 5 + Math.sin(e.age * 30) * 1.5, '#ffb03d', OUT, 0);
}
function drawWolf(e) {
  const run = e.walk * 0.16;
  for (const [lx, ph] of [[-20, 0], [-6, Math.PI], [14, Math.PI / 2], [26, Math.PI * 1.5]]) {
    ctx.save(); ctx.translate(lx, -18); ctx.rotate(Math.sin(run + ph) * 0.55);
    rrect(-4, 0, 8, 17, 4); fillStroke('#8d8fa6', 3); ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(30, -30); ctx.quadraticCurveTo(50, -40 + Math.sin(run) * 4, 46, -54); ctx.quadraticCurveTo(40, -36, 28, -24); ctx.closePath();
  fillStroke('#a3a6bd', 3);
  ell(4, -28, 30, 15); fillStroke('#a3a6bd', 3.5);
  ctx.beginPath(); ctx.moveTo(-36, -46); ctx.lineTo(-34, -60); ctx.lineTo(-26, -48); ctx.closePath(); fillStroke('#a3a6bd', 3);
  circ(-28, -38, 15); fillStroke('#a3a6bd', 3.5);
  ell(-42, -32, 10, 7); fillStroke('#e3e5ef', 3);
  ctx.fillStyle = OUT; circ(-50, -34, 3); ctx.fill(); circ(-30, -41, 2.6); ctx.fill();
  ctx.save(); ctx.translate(8, -40); ctx.scale(0.72, 0.72);
  ell(0, -14, 14, 13); fillStroke('#b4713f', 4);
  head(0, -38, 16);
  ctx.beginPath(); ctx.arc(0, -38, 16, Math.PI, 0); ctx.lineTo(16, -41); ctx.quadraticCurveTo(0, -36, -16, -41); ctx.closePath(); fillStroke('#e8484f', 4);
  rrect(-16, -38, 22, 8, 4); ctx.fillStyle = '#2b2238'; ctx.fill();
  ctx.fillStyle = '#fff'; circ(-10, -34, 2.6); ctx.fill(); circ(-2, -34, 2.6); ctx.fill();
  ctx.restore();
}
function drawBat(e) {
  const f = Math.sin(e.age * 18 + e.id);
  for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s, 1);
    ctx.beginPath(); ctx.moveTo(6, -30); ctx.quadraticCurveTo(22, -48 - f * 12, 36, -40 - f * 14);
    ctx.quadraticCurveTo(30, -32 - f * 5, 34, -24 - f * 3); ctx.quadraticCurveTo(24, -26, 20, -20); ctx.quadraticCurveTo(14, -24, 6, -22); ctx.closePath();
    fillStroke('#7a5aa8', 3); ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-10, -36); ctx.lineTo(-8, -48); ctx.lineTo(-2, -40); ctx.moveTo(10, -36); ctx.lineTo(8, -48); ctx.lineTo(2, -40); fillStroke('#8e6cc0', 3);
  circ(0, -28, 14); fillStroke('#8e6cc0', 3.5);
  ctx.fillStyle = '#fff'; ell(-5, -30, 3.5, 4); ctx.fill(); ell(5, -30, 3.5, 4); ctx.fill();
  ctx.fillStyle = OUT; circ(-6, -30, 1.8); ctx.fill(); circ(4, -30, 1.8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-4, -21); ctx.lineTo(-2, -16); ctx.lineTo(0, -21); ctx.moveTo(1, -21); ctx.lineTo(3, -16); ctx.lineTo(5, -21); ctx.fill();
}
function drawShaman(e) {
  const cast = swingOf(e, 0.3);
  ctx.beginPath(); ctx.moveTo(-19, -2); ctx.quadraticCurveTo(-16, -30, -9, -40); ctx.lineTo(9, -40); ctx.quadraticCurveTo(16, -30, 19, -2); ctx.closePath();
  fillStroke('#6a4a9a', 3.5);
  ctx.beginPath(); ctx.moveTo(-24, -6); ctx.lineTo(-24, -74); ctx.lineWidth = 4; ctx.strokeStyle = '#8a5a3c'; ctx.stroke();
  if (cast > 0) drawGlow(-24, -80, 26, '#7be38a', cast);
  circ(-24, -80, 8); fillStroke('#7be38a', 3);
  head(0, -52, 18, '#e8c7a0');
  ctx.beginPath(); ctx.moveTo(-21, -58); ctx.quadraticCurveTo(-2, -96, 28, -88); ctx.quadraticCurveTo(12, -74, 21, -56); ctx.closePath(); fillStroke('#4a3070', 3.5);
  ctx.beginPath(); ctx.arc(4, -74, 6, 0.5 * Math.PI, 1.5 * Math.PI); ctx.arc(6, -74, 4.5, 1.5 * Math.PI, 0.5 * Math.PI, true); ctx.fillStyle = '#ffe14d'; ctx.fill();
  ctx.fillStyle = OUT; circ(-9, -52, 2.6); ctx.fill(); circ(1, -52, 2.6); ctx.fill();
  ctx.beginPath(); ctx.arc(-4, -45, 4, 0.1 * Math.PI, 0.7 * Math.PI); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  circ(-24, -40, 5); fillStroke('#e8c7a0', 3);
}
function drawRam(e) {
  const rot = e.walk * 0.07;
  rrect(-74, -46, 74, 18, 9); fillStroke('#c98b50', 3.5);
  circ(-74, -37, 13); fillStroke('#9aa3bc', 3.5);
  ctx.beginPath(); ctx.arc(-70, -48, 8, Math.PI * 0.9, Math.PI * 1.9); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.fillStyle = OUT; circ(-79, -39, 2.5); ctx.fill();
  rrect(-40, -54, 86, 36, 6); fillStroke('#b5733f', 3.5);
  ctx.strokeStyle = '#8a5530'; ctx.lineWidth = 2;
  for (const x of [-18, 4, 26]) { ctx.beginPath(); ctx.moveTo(x, -52); ctx.lineTo(x, -20); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-46, -54); ctx.lineTo(3, -84); ctx.lineTo(52, -54); ctx.closePath(); fillStroke('#e8484f', 3.5);
  for (const wx of [-24, 28]) {
    circ(wx, -14, 14); fillStroke('#8a5a3c', 3.5);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
    for (let k = 0; k < 3; k++) { const a = rot + k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(wx - Math.cos(a) * 11, -14 - Math.sin(a) * 11); ctx.lineTo(wx + Math.cos(a) * 11, -14 + Math.sin(a) * 11); ctx.stroke(); }
    circ(wx, -14, 4); fillStroke('#c4cbe0', 2);
  }
}
function drawSlime(e, s = 1) {
  const wob = Math.sin(e.age * 6 + e.id) * 0.08;
  ctx.save(); ctx.scale(s * (1 + wob), s * (1 - wob));
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-28, -40, 0, -44); ctx.quadraticCurveTo(28, -40, 26, 0); ctx.closePath();
  fillStroke('#6edc78', 3.5);
  ell(-10, -30, 6, 4); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fill();
  ctx.fillStyle = OUT; circ(-9, -20, 3.5); ctx.fill(); circ(5, -20, 3.5); ctx.fill();
  ctx.beginPath(); ctx.arc(-2, -12, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.restore();
}
function drawAssassin(e) {
  const fl = Math.sin(e.age * 10) * 3;
  ctx.beginPath(); ctx.moveTo(8, -40); ctx.quadraticCurveTo(26, -44 + fl, 36, -34 + fl); ctx.lineTo(32, -29 + fl); ctx.quadraticCurveTo(22, -34, 8, -34); ctx.closePath();
  fillStroke('#e8484f', 3);
  ell(0, -22, 16, 15); fillStroke('#2f3550', 3.5);
  head(0, -48, 19, '#2f3550');
  rrect(-17, -53, 26, 9, 4); ctx.fillStyle = '#ffd5ad'; ctx.fill();
  ctx.fillStyle = OUT; circ(-11, -48.5, 2.3); ctx.fill(); circ(-2, -48.5, 2.3); ctx.fill();
  ctx.save(); ctx.translate(-16, -24); ctx.rotate(-0.6 - swingOf(e) * 1.2);
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(0, -22); ctx.lineTo(2, 0); ctx.closePath(); fillStroke('#dfe4f0', 2.5);
  circ(0, 2, 4.5); fillStroke('#2f3550', 2.5);
  ctx.restore();
}
function drawHarpy(e) {
  const f = Math.sin(e.age * 11 + e.id);
  for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s, 1);
    ctx.beginPath(); ctx.moveTo(8, -34); ctx.quadraticCurveTo(30, -64 - f * 16, 50, -52 - f * 18);
    ctx.lineTo(44, -44 - f * 10); ctx.lineTo(48, -36 - f * 6); ctx.lineTo(38, -32 - f * 3); ctx.lineTo(36, -24); ctx.quadraticCurveTo(20, -24, 8, -22); ctx.closePath();
    fillStroke('#c77dd8', 3); ctx.restore();
  }
  ctx.strokeStyle = '#ffb03d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(-7, 0); ctx.moveTo(5, -10); ctx.lineTo(7, 0); ctx.stroke();
  ell(0, -24, 13, 15); fillStroke('#f0b6d8', 3.5);
  ctx.beginPath(); ctx.arc(0, -48, 18, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(22, -30); ctx.lineTo(14, -38); ctx.closePath(); fillStroke('#ff9a5a', 3);
  head(-2, -46, 15);
  ctx.beginPath(); ctx.arc(-2, -52, 15, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fillStyle = '#ff9a5a'; ctx.fill();
  ctx.fillStyle = OUT; circ(-8, -45, 2.5); ctx.fill(); circ(1, -45, 2.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-7, -38); ctx.lineTo(-1, -39); ctx.lineWidth = 2.2; ctx.strokeStyle = OUT; ctx.stroke();
}
function drawBoss1(e) {
  ctx.save(); ctx.scale(1.9, 1.9);
  feet(e.x > e.stopX ? Math.sin(e.walk * 0.12) : 0);
  drawBandit(e);
  ctx.beginPath(); ctx.moveTo(-21, -44); ctx.quadraticCurveTo(-26, -18, -8, -16); ctx.quadraticCurveTo(10, -18, 14, -40); ctx.quadraticCurveTo(-2, -32, -21, -44); ctx.closePath();
  fillStroke('#6b3f22', 3);
  circ(19, -44, 3); fillStroke('#ffd84d', 2);
  ctx.beginPath(); ctx.moveTo(-12, -74); ctx.lineTo(-8, -84); ctx.lineTo(-2, -76); ctx.lineTo(4, -86); ctx.lineTo(8, -76); ctx.lineTo(14, -82); ctx.lineTo(14, -70); ctx.lineTo(-12, -70); ctx.closePath();
  fillStroke('#ffd84d', 2.5);
  ctx.restore();
}
function drawDragon(e) {
  const f = Math.sin(e.age * 5);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(30, -80); ctx.quadraticCurveTo(70, -150 - f * 30, 130, -150 - f * 34); ctx.quadraticCurveTo(110, -120, 120, -96); ctx.quadraticCurveTo(90, -100, 50, -60); ctx.closePath();
  fillStroke('#5a4680', 4);
  ctx.beginPath(); ctx.moveTo(40, -44); ctx.quadraticCurveTo(100, -36, 120, -66 + f * 6); ctx.lineTo(136, -74 + f * 6); ctx.lineTo(124, -54 + f * 6); ctx.quadraticCurveTo(100, -22, 36, -26); ctx.closePath();
  fillStroke('#4a3a6a', 4);
  ell(10, -48, 52, 32); fillStroke('#4a3a6a', 4);
  ell(2, -36, 34, 16); ctx.fillStyle = '#c9a8e8'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-6, 6); ctx.moveTo(24, -8); ctx.lineTo(28, 6); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke();
  ell(-44, -82, 30, 25); fillStroke('#4a3a6a', 4);
  ell(-70, -72, 20, 13); fillStroke('#4a3a6a', 4);
  ctx.fillStyle = OUT; circ(-82, -76, 2.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-40, -102); ctx.lineTo(-30, -126); ctx.lineTo(-26, -100); ctx.closePath(); fillStroke('#f2e6c8', 3);
  ctx.beginPath(); ctx.moveTo(-24, -98); ctx.lineTo(-8, -118); ctx.lineTo(-12, -94); ctx.closePath(); fillStroke('#f2e6c8', 3);
  circ(-50, -86, 8); fillStroke('#fff', 3);
  ctx.fillStyle = e.calm ? '#c98a00' : '#e8484f'; circ(-53, -86, 4); ctx.fill();
  // 救回後：眼神變溫和，脖子戴著金星；還被控制時是兇狠的眉毛
  if (e.calm) drawStar(-22, -62, 10, '#ffd84d', OUT, 2.5);
  else { ctx.beginPath(); ctx.moveTo(-62, -96); ctx.lineTo(-40, -94); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-78, -62); ctx.lineTo(-74, -54); ctx.lineTo(-70, -62); ctx.moveTo(-66, -61); ctx.lineTo(-62, -53); ctx.lineTo(-58, -61); ctx.fill();
  if (e.swing > 0) drawGlow(-90, -66, 36, '#ff7a3d', e.swing / 0.4);
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.quadraticCurveTo(-20, -160 + f * 30, 50, -170 + f * 34); ctx.quadraticCurveTo(40, -130, 60, -110); ctx.quadraticCurveTo(30, -110, 20, -70); ctx.closePath();
  fillStroke('#7a5aa8', 4);
  ctx.restore();
}
function drawDarkMage(e) {
  ctx.save(); ctx.lineJoin = 'round';
  drawGlow(0, -80, 110, e.calm ? '#7af0ff' : '#9a5aff', (e.calm ? 0.2 : 0.35) + Math.sin(e.age * 3) * 0.1);
  ctx.beginPath(); ctx.moveTo(-40, -10);
  for (let i = 0; i <= 8; i++) ctx.lineTo(-40 + i * 10, i % 2 ? -2 : -14);
  ctx.lineTo(28, -70); ctx.lineTo(-28, -70); ctx.closePath();
  fillStroke('#3a2858', 4);
  ctx.strokeStyle = '#b38bff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -68); ctx.lineTo(0, -12); ctx.stroke();
  head(0, -94, 26, '#d9cfe8');
  if (e.calm) {
    // 被救回後的莫恩：溫和的眼睛與微笑
    ctx.fillStyle = OUT; ell(-10, -94, 3.5, 5); ctx.fill(); ell(8, -94, 3.5, 5); ctx.fill();
    ctx.fillStyle = '#fff'; circ(-9, -96, 1.3); ctx.fill(); circ(9, -96, 1.3); ctx.fill();
    ctx.fillStyle = 'rgba(255,140,170,.45)'; ell(-16, -84, 5, 3); ctx.fill(); ell(14, -84, 5, 3); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -84, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  } else {
    ctx.fillStyle = '#ffe14d'; ell(-10, -94, 5, 3.5); ctx.fill(); ell(8, -94, 5, 3.5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18, -102); ctx.lineTo(-4, -98); ctx.moveTo(18, -102); ctx.lineTo(4, -98); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -80, 6, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
  }
  const hb = -112;
  ctx.beginPath(); ctx.moveTo(-34, hb); ctx.quadraticCurveTo(-10, hb - 60, -40, hb - 96); ctx.quadraticCurveTo(10, hb - 60, 34, hb); ctx.closePath();
  fillStroke('#2a1d40', 4);
  ell(0, hb, 50, 10); fillStroke('#3a2858', 4);
  ctx.beginPath(); ctx.arc(-6, hb - 34, 9, 0.5 * Math.PI, 1.5 * Math.PI); ctx.arc(-3, hb - 34, 7, 1.5 * Math.PI, 0.5 * Math.PI, true); ctx.fillStyle = '#ffe14d'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(-48, -120); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#6a5a8a'; ctx.stroke();
  drawGlow(-49, -128, 26, '#c08aff', 0.8);
  ctx.beginPath(); ctx.moveTo(-49, -142); ctx.lineTo(-40, -128); ctx.lineTo(-49, -114); ctx.lineTo(-58, -128); ctx.closePath(); fillStroke('#c08aff', 3);
  circ(-40, -60, 7); fillStroke('#d9cfe8', 3);
  if (e.mirror > 0) {
    ctx.globalAlpha = 0.35 + Math.sin(e.age * 20) * 0.1;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + e.age; ctx.lineTo(Math.cos(a) * 95, -80 + Math.sin(a) * 105); }
    ctx.closePath(); ctx.fillStyle = '#e0d0ff'; ctx.fill();
    ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
  ctx.restore();
}
function drawBalloon(e) {
  const sw = Math.sin(e.age * 2) * 0.05;
  ctx.save(); ctx.rotate(sw);
  ell(0, -82, 32, 36); fillStroke('#ff6a6a', 3.5);
  ell(0, -82, 13, 36); ctx.fillStyle = '#ffd84d'; ctx.fill();
  ell(0, -82, 32, 36); ctx.lineWidth = 3.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -48); ctx.lineTo(-12, -40); ctx.lineTo(12, -40); ctx.lineTo(14, -48); fillStroke('#e8484f', 3);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-11, -40); ctx.lineTo(-15, -22); ctx.moveTo(11, -40); ctx.lineTo(15, -22); ctx.stroke();
  head(0, -28, 10);
  ctx.beginPath(); ctx.arc(0, -28, 10, Math.PI, 0); ctx.closePath(); fillStroke('#e8484f', 2.5);
  ctx.fillStyle = OUT; circ(-5, -26, 1.8); ctx.fill(); circ(2, -26, 1.8); ctx.fill();
  rrect(-17, -24, 34, 22, 5); fillStroke('#b5733f', 3.5);
  ctx.strokeStyle = '#8a5530'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-17, -13); ctx.lineTo(17, -13); ctx.stroke();
  if (e.swing > 0) { circ(-6, 2, 7); fillStroke('#3a3550', 2.5); }
  ctx.restore();
}
function drawImp(e) {
  const t = e.age;
  ctx.beginPath(); ctx.moveTo(10, -14); ctx.quadraticCurveTo(30, -12 + Math.sin(t * 6) * 4, 28, -32);
  ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, -32); ctx.bezierCurveTo(22, -40, 30, -44, 31, -38); ctx.bezierCurveTo(32, -44, 40, -40, 33, -32); ctx.closePath(); fillStroke('#ff6aa8', 2);
  for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s, 1); ctx.rotate(Math.sin(t * 14) * 0.25);
    ctx.beginPath(); ctx.moveTo(8, -36); ctx.lineTo(26, -50); ctx.lineTo(22, -38); ctx.lineTo(28, -32); ctx.closePath(); fillStroke('#6a3aa8', 2.5);
    ctx.restore();
  }
  ell(0, -20, 14, 13); fillStroke('#9a5ae0', 3.5);
  head(0, -44, 17, '#b57af0');
  ctx.beginPath(); ctx.moveTo(-12, -56); ctx.lineTo(-16, -70); ctx.lineTo(-5, -59); ctx.closePath(); fillStroke('#ffd84d', 2.5);
  ctx.beginPath(); ctx.moveTo(6, -59); ctx.lineTo(12, -71); ctx.lineTo(14, -56); ctx.closePath(); fillStroke('#ffd84d', 2.5);
  ctx.fillStyle = '#fff'; ell(-9, -45, 4, 5); ctx.fill(); ell(2, -45, 4, 5); ctx.fill();
  ctx.fillStyle = OUT; circ(-10, -45, 2); ctx.fill(); circ(1, -45, 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-4, -37, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-6, -33); ctx.lineTo(-4, -29); ctx.lineTo(-2, -33); ctx.fill();
}
function drawGolem(e) {
  const sw = swingOf(e, 0.3), step = e.x > e.stopX ? Math.sin(e.walk * 0.08) * 3 : 0;
  rrect(-30, -26 + step, 22, 26 - step, 6); fillStroke('#7a7090', 3.5);
  rrect(8, -26 - step, 22, 26 + step, 6); fillStroke('#7a7090', 3.5);
  rrect(-40, -98, 80, 76, 16); fillStroke('#8a80a8', 4);
  ctx.strokeStyle = '#6a6088'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-30, -84); ctx.lineTo(-18, -72); ctx.lineTo(-24, -58); ctx.moveTo(26, -40); ctx.lineTo(18, -52); ctx.stroke();
  drawGlow(0, -62, 30, '#7af0ff', 0.7 + Math.sin(e.age * 4) * 0.2);
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(10, -62); ctx.lineTo(0, -46); ctx.lineTo(-10, -62); ctx.closePath(); fillStroke('#bff8ff', 3);
  ctx.save(); ctx.translate(-48, -84); ctx.rotate(-sw * 1.2); rrect(-10, 0, 20, 48, 10); fillStroke('#9a90b8', 3.5); ctx.restore();
  rrect(38, -84, 20, 48, 10); fillStroke('#9a90b8', 3.5);
  rrect(-22, -126, 44, 32, 10); fillStroke('#9a90b8', 3.5);
  ctx.fillStyle = '#7af0ff'; rrect(-14, -114, 9, 6, 2); ctx.fill(); rrect(1, -114, 9, 6, 2); ctx.fill();
}
function drawAirship(e) {
  const f = e.age;
  ctx.save(); ctx.lineJoin = 'round';
  ell(10, -124, 112, 46); fillStroke('#e8484f', 4);
  ell(10, -124, 70, 46); ctx.fillStyle = '#fff6e8'; ctx.fill();
  ell(10, -124, 28, 46); ctx.fillStyle = '#e8484f'; ctx.fill();
  ell(10, -124, 112, 46); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath(); for (const x of [-60, -10, 40, 80]) { ctx.moveTo(x, -82); ctx.lineTo(x * 0.9, -46); } ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-104, -48); ctx.lineTo(112, -48); ctx.quadraticCurveTo(104, -6, 62, 0); ctx.lineTo(-62, 0); ctx.quadraticCurveTo(-104, -10, -104, -48); ctx.closePath();
  fillStroke('#a8703f', 4);
  ctx.strokeStyle = '#8a5530'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-98, -32); ctx.lineTo(106, -32); ctx.moveTo(-88, -16); ctx.lineTo(96, -16); ctx.stroke();
  for (const x of [-50, 0, 50]) { circ(x, -24, 6); fillStroke('#3a3550', 2.5); }
  rrect(-132, -42, 34, 13, 5); fillStroke('#3a3550', 3);
  if (e.swing > 0) drawGlow(-136, -36, 26, '#ffb03d', e.swing / 0.4);
  ctx.save(); ctx.translate(118, -28); ctx.rotate(f * 18);
  for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); ell(0, -12, 4, 12); fillStroke('#c4cbe0', 2.5); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(70, -48); ctx.lineTo(70, -96); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(72, -96); ctx.lineTo(98, -90 + Math.sin(f * 5) * 3); ctx.lineTo(72, -80); ctx.closePath(); fillStroke('#2b2238', 2.5);
  ctx.fillStyle = '#fff'; circ(82, -88, 3); ctx.fill();
  // 船長
  ctx.save(); ctx.translate(-40, -48);
  ell(0, -10, 13, 11); fillStroke('#3a3550', 3);
  head(0, -30, 14);
  ctx.beginPath(); ctx.moveTo(-22, -38); ctx.quadraticCurveTo(0, -60, 22, -38); ctx.quadraticCurveTo(0, -46, -22, -38); ctx.closePath(); fillStroke('#2b2238', 3);
  drawStar(0, -46, 4, '#ffd84d', OUT, 0);
  ctx.fillStyle = OUT; circ(-6, -30, 2); ctx.fill();
  rrect(1, -34, 10, 6, 3); ctx.fill();
  ctx.beginPath(); ctx.arc(-16, -6, 6, 0.3, Math.PI * 1.6); ctx.lineWidth = 3; ctx.strokeStyle = '#c4cbe0'; ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function drawNox(e) {
  const t = e.age;
  ctx.save(); ctx.lineJoin = 'round';
  drawGlow(0, -110, 160, '#7a3cff', 0.4 + Math.sin(t * 2) * 0.1);
  ctx.beginPath(); ctx.moveTo(-70, -10);
  for (let i = 0; i <= 10; i++) ctx.lineTo(-70 + i * 14, i % 2 ? 4 + Math.sin(t * 4 + i) * 4 : -14);
  ctx.lineTo(50, -128); ctx.lineTo(-50, -128); ctx.closePath();
  fillStroke('#1e1438', 4);
  ctx.fillStyle = 'rgba(122,240,255,.8)';
  for (let i = 0; i < 9; i++) { circ(-40 + (i * 37) % 80, -30 - (i * 23) % 90, 1.5 + (i % 3)); ctx.fill(); }
  for (const [s, ph] of [[-1, 0], [1, Math.PI]]) {
    const hx = 92 * s, hy = -96 + Math.sin(t * 2 + ph) * 10;
    drawGlow(hx, hy, 26, '#7af0ff', 0.5);
    circ(hx, hy, 14); fillStroke('#2a1d50', 3);
  }
  circ(0, -156, 36); fillStroke('#14102a', 4);
  drawGlow(-13, -158, 14, '#7af0ff', 0.9); drawGlow(13, -158, 14, '#7af0ff', 0.9);
  ctx.fillStyle = '#d9fbff'; ell(-13, -158, 7, 4); ctx.fill(); ell(13, -158, 7, 4); ctx.fill();
  for (const [x, hgt, col] of [[-26, 26, '#8a5ae0'], [-12, 38, '#7af0ff'], [0, 48, '#c9a0ff'], [12, 38, '#7af0ff'], [26, 26, '#8a5ae0']]) {
    ctx.beginPath(); ctx.moveTo(x - 6, -186); ctx.lineTo(x, -186 - hgt); ctx.lineTo(x + 6, -186); ctx.closePath(); fillStroke(col, 2.5);
  }
  if (e.vshield > 0) {
    ctx.globalAlpha = 0.25 + Math.sin(t * 12) * 0.08;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t * 0.6; ctx.lineTo(Math.cos(a) * 140, -110 + Math.sin(a) * 140); }
    ctx.closePath(); ctx.fillStyle = '#7af0ff'; ctx.fill();
    ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.strokeStyle = '#d9fbff'; ctx.stroke();
  }
  ctx.restore();
}
function drawGhost(e) {
  const w = Math.sin(e.age * 5) * 3;
  ctx.save(); ctx.globalAlpha = e.phased ? 0.28 : 0.92;
  drawGlow(0, -34, 44, '#ffc2e8', 0.5);
  ctx.beginPath(); ctx.moveTo(-22, -34); ctx.arc(0, -36, 22, Math.PI, 0);
  ctx.lineTo(22, -8 + w); ctx.lineTo(13, -16 - w); ctx.lineTo(5, -4 + w); ctx.lineTo(-4, -16 - w); ctx.lineTo(-13, -4 + w); ctx.lineTo(-22, -14 - w); ctx.closePath();
  fillStroke('#ffd9f0', 3.5, '#b05aa8');
  ctx.fillStyle = OUT; ell(-11, -40, 3.5, 5); ctx.fill(); ell(2, -40, 3.5, 5); ctx.fill();
  ctx.beginPath(); ctx.arc(-5, -28, 4, 0, Math.PI); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(5, -56); ctx.lineTo(0, -50); ctx.lineTo(-5, -56); ctx.closePath(); fillStroke('#ff9fd8', 2, '#b05aa8');
  ctx.restore();
}
function drawKnight(e) {
  const sw = swingOf(e);
  if (e.dash) drawGlow(0, -50, 62, '#ff6a8a', 0.55);
  ctx.save(); ctx.translate(18, -48); ctx.rotate(-0.6 + sw * 1.3);
  rrect(-3, -40, 6, 44, 2); fillStroke('#e8f6ff', 3); rrect(-9, 0, 18, 5, 2); fillStroke('#a98bff', 2.5);
  ctx.restore();
  rrect(-22, -62, 44, 50, 14); fillStroke('#bfe8ff', 4);
  ctx.strokeStyle = '#6ab8e8'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-12, -60); ctx.lineTo(0, -38); ctx.lineTo(12, -60); ctx.stroke();
  circ(0, -78, 20); fillStroke('#d9f4ff', 4);
  rrect(-18, -82, 26, 9, 4); ctx.fillStyle = OUT; ctx.fill();
  ctx.fillStyle = e.dash ? '#ff4a6a' : '#7af0ff'; circ(-11, -78, 2.5); ctx.fill(); circ(0, -78, 2.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -112); ctx.lineTo(7, -96); ctx.lineTo(-7, -96); ctx.closePath(); fillStroke('#ff9fd8', 2.5);
  // 水晶盾
  ctx.beginPath(); ctx.moveTo(-30, -68); ctx.lineTo(-14, -56); ctx.lineTo(-14, -30); ctx.lineTo(-30, -14); ctx.lineTo(-44, -30); ctx.lineTo(-44, -56); ctx.closePath();
  fillStroke('#9fdcff', 4);
  ctx.beginPath(); ctx.moveTo(-30, -60); ctx.lineTo(-22, -42); ctx.lineTo(-30, -24); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
}
function drawWitch(e) {
  const sw = swingOf(e);
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-20, -40, -11, -56); ctx.lineTo(11, -56); ctx.quadraticCurveTo(20, -40, 22, 0); ctx.closePath();
  fillStroke('#5a3a8a', 4);
  head(0, -68, 16, '#e8d8f8');
  ctx.fillStyle = OUT; circ(-7, -69, 2.5); ctx.fill(); circ(3, -69, 2.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-28, -80); ctx.lineTo(24, -80); ctx.lineTo(4, -118); ctx.lineTo(-14, -90); ctx.closePath(); fillStroke('#3a2460', 3.5);
  ctx.save(); ctx.translate(-22, -46); ctx.rotate(-0.15 - sw * 0.6);
  rrect(-2.5, -36, 5, 72, 2); fillStroke('#7a5030', 2.5);
  drawGlow(0, -44, 26, '#7be38a', 0.8);
  circ(0, -44, 9); fillStroke('#7be38a', 3);
  ctx.restore();
}
function drawShadowBobby(e) {
  drawGlow(0, -100, 150, '#7a3cff', 0.42 + Math.sin(e.age * 2) * 0.1);
  ctx.save(); ctx.scale(-1.15, 1.15);
  drawWizard(0, 0, 1, e.age, e.swing > 0 ? 1 : 0, '#b05aff', SHADOW_PAL);
  ctx.restore();
}
function drawSprout(e) {
  const sw = swingOf(e), step = e.x > e.stopX ? Math.sin(e.walk * 0.12) * 4 : 0;
  ctx.strokeStyle = '#7a5030'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-12 + step, 0); ctx.moveTo(8, -14); ctx.lineTo(12 - step, 0); ctx.stroke();
  rrect(-17, -50, 34, 40, 14); fillStroke('#b5824a', 3.5);
  ctx.fillStyle = OUT; circ(-8, -34, 2.6); ctx.fill(); circ(3, -34, 2.6); ctx.fill();
  ctx.beginPath(); ctx.arc(-3, -27, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 2.2; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.save(); ctx.translate(0, -50); ctx.rotate(-sw * 0.4);
  ell(-12, -10, 14, 10); fillStroke('#7be35a', 3); ell(12, -10, 14, 10); fillStroke('#6fcf55', 3); ell(0, -20, 13, 12); fillStroke('#8aea6a', 3);
  ctx.restore();
  if (e.revived) { circ(12, -74, 5); fillStroke('#ff9fc4', 2); }   // 長回來的會開一朵小花
}
function drawFirefly(e) {
  const t = e.age;
  drawGlow(4, -10, 26, '#d8ff7a', 0.55 + Math.sin(t * 8 + e.id) * 0.3);
  for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); ctx.translate(0, -24); ctx.rotate(Math.sin(t * 30) * 0.5); ell(8, 0, 9, 4); fillStroke('rgba(230,245,255,.85)', 1.5); ctx.restore(); }
  ell(-2, -20, 9, 7); fillStroke('#5a4a6a', 2.5);
  ell(5, -12, 8, 7); fillStroke('#f4ff8a', 2.5);
  ctx.fillStyle = '#fff'; circ(-6, -22, 2); ctx.fill();
}
function drawFlower(e) {
  const sw = swingOf(e, 0.6), bob = Math.sin(e.age * 3) * 2;
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-22, -26, -6, -36); ctx.lineTo(6, -36); ctx.quadraticCurveTo(22, -26, 20, 0); ctx.closePath(); fillStroke('#5ac85a', 3.5);
  ctx.save(); ctx.translate(0, -60 + bob); ctx.rotate(e.age * 0.6 + sw * 2);
  for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ell(0, -19, 10, 13); fillStroke(i % 2 ? '#ff9fd0' : '#ffb8de', 2.5); }
  ctx.restore();
  head(0, -60 + bob, 15, '#fff0a8');
  ctx.fillStyle = OUT; circ(-6, -62 + bob, 2.2); ctx.fill(); circ(3, -62 + bob, 2.2); ctx.fill();
  ctx.beginPath(); ctx.arc(-2, -56 + bob, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
}
function drawTreant(e) {
  const sw = swingOf(e, 0.3), step = e.x > e.stopX ? Math.sin(e.walk * 0.08) * 3 : 0;
  rrect(-32, -30 + step, 24, 30 - step, 8); fillStroke('#7a5030', 3.5);
  rrect(8, -30 - step, 24, 30 + step, 8); fillStroke('#7a5030', 3.5);
  rrect(-40, -112, 80, 88, 22); fillStroke('#9a6a3a', 4);
  ctx.strokeStyle = '#7a5030'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-24, -98); ctx.lineTo(-20, -60); ctx.moveTo(18, -92); ctx.lineTo(24, -50); ctx.stroke();
  ctx.save(); ctx.translate(-40, -94); ctx.rotate(-0.3 - sw * 1.2); rrect(-9, 0, 18, 54, 9); fillStroke('#9a6a3a', 3.5); ctx.restore();
  rrect(34, -94, 18, 50, 9); fillStroke('#9a6a3a', 3.5);
  ctx.fillStyle = OUT; ell(-14, -86, 5, 6); ctx.fill(); ell(8, -86, 5, 6); ctx.fill();
  ctx.fillStyle = e.burnT > 0 ? '#ffb03d' : '#c8ff9a'; circ(-14, -87, 2); ctx.fill(); circ(8, -87, 2); ctx.fill();
  rrect(-12, -72, 18, 6, 3); ctx.fillStyle = OUT; ctx.fill();
  for (const [x, y, r, c] of [[-30, -124, 28, '#4fae5a'], [24, -126, 30, '#5ac85a'], [-4, -148, 32, '#6fcf55']]) { circ(x, y, r); fillStroke(c, 3.5); }
}
function drawOak(e) {
  const t = e.age, sw = swingOf(e, 0.4), calm = e.calm;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!calm) drawGlow(0, -150, 180, '#7a9a8a', 0.3 + Math.sin(t * 2) * 0.08);
  for (const [x0, x1] of [[-40, -80], [-14, -34], [16, 34], [42, 84]]) {
    ctx.beginPath(); ctx.moveTo(x0, -30); ctx.quadraticCurveTo((x0 + x1) / 2, -4, x1, 4);
    ctx.lineWidth = 18; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#7a4c2c'; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-56, -20); ctx.quadraticCurveTo(-66, -120, -46, -190); ctx.lineTo(46, -190); ctx.quadraticCurveTo(66, -120, 56, -20); ctx.closePath(); fillStroke('#8a5a32', 5);
  ctx.strokeStyle = '#6a4428'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-34, -172); ctx.quadraticCurveTo(-24, -120, -36, -60); ctx.moveTo(30, -162); ctx.quadraticCurveTo(22, -110, 34, -50); ctx.stroke();
  ctx.save(); ctx.translate(-54, -150); ctx.rotate(0.3 - sw * 1.1);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, 66); ctx.lineWidth = 22; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#8a5a32'; ctx.stroke();
  circ(-24, 74, 17); fillStroke('#5ac85a', 3.5); ctx.restore();
  ctx.beginPath(); ctx.moveTo(56, -150); ctx.lineTo(86, -98); ctx.lineWidth = 22; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#8a5a32'; ctx.stroke();
  circ(90, -92, 17); fillStroke('#5ac85a', 3.5);
  if (calm) {
    ctx.fillStyle = OUT; ell(-22, -140, 6, 8); ctx.fill(); ell(18, -140, 6, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,140,170,.45)'; ell(-34, -122, 8, 5); ctx.fill(); ell(30, -122, 8, 5); ctx.fill();
    ctx.beginPath(); ctx.arc(-2, -118, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  } else {
    drawGlow(-22, -140, 18, '#d0e8ff', 0.8); drawGlow(18, -140, 18, '#d0e8ff', 0.8);
    ctx.fillStyle = '#e8f4ff'; ell(-22, -140, 8, 5); ctx.fill(); ell(18, -140, 8, 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-38, -158); ctx.lineTo(-10, -149); ctx.moveTo(34, -158); ctx.lineTo(6, -149); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
    rrect(-20, -120, 36, 10, 5); ctx.fillStyle = OUT; ctx.fill();
  }
  for (const [x, y, r, c] of [[-70, -200, 50, '#3f8a4a'], [70, -204, 52, '#4a9a52'], [-30, -246, 56, '#4fae5a'], [36, -250, 54, '#5ac85a'], [0, -292, 46, '#6fcf55']]) { circ(x, y, r); fillStroke(c, 4); }
  if (calm) drawStar(0, -300, 14, '#ffd84d', OUT, 3);
  else { ctx.globalAlpha = 0.4; ctx.fillStyle = '#c8d8d0'; ell(Math.sin(t) * 20, -236, 130, 34); ctx.fill(); ell(-Math.sin(t) * 20, -170, 110, 22); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
function drawCrab(e) {
  const sw = swingOf(e), step = e.x > e.stopX ? Math.sin(e.walk * 0.2) * 3 : 0;
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(s * (10 + k * 6), -12); ctx.lineTo(s * (24 + k * 6), (k % 2 ? step : -step)); ctx.stroke(); }
  ell(0, -22, 30, 18); fillStroke('#ff6a5a', 4);
  ctx.strokeStyle = '#e0483a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -14, 18, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
  for (const x of [-12, 4]) { ctx.beginPath(); ctx.moveTo(x, -36); ctx.lineTo(x, -48); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); circ(x, -51, 5.5); fillStroke('#fff', 2.5); ctx.fillStyle = OUT; circ(x - 1.5, -51, 2.2); ctx.fill(); }
  ctx.save(); ctx.translate(-30, -30); ctx.rotate(-0.3 - sw * 0.8);
  ell(-6, -6, 12, 9); fillStroke('#ff7a6a', 3);
  ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-24, -20); ctx.lineTo(-15, -4); ctx.closePath(); fillStroke('#ff7a6a', 2.5);
  ctx.restore();
  ell(30, -34, 10, 8); fillStroke('#ff7a6a', 3);
}
function drawJelly(e) {
  const t = e.age, pulse = Math.sin(t * 4) * 3;
  drawGlow(0, -40, 42, '#d8b0ff', 0.45);
  ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const x = -12 + i * 8; ctx.beginPath(); ctx.moveTo(x, -30); ctx.quadraticCurveTo(x + Math.sin(t * 5 + i) * 6, -16, x + Math.sin(t * 4 + i) * 4, -2); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-24 - pulse, -30); ctx.quadraticCurveTo(-24, -64, 0, -64 - pulse); ctx.quadraticCurveTo(24, -64, 24 + pulse, -30); ctx.quadraticCurveTo(0, -24, -24 - pulse, -30); ctx.closePath();
  fillStroke('rgba(232,205,255,.92)', 3, '#8a5ae0');
  ctx.fillStyle = OUT; circ(-8, -44, 2.4); ctx.fill(); circ(4, -44, 2.4); ctx.fill();
  if (Math.sin(t * 7 + e.id) > 0.5) bolt(16, -56, 0.35, '#fff36b');
}
function drawShark(e) {
  const t = e.age;
  if (e.stealth) {
    // 潛在地底：只看得到背鰭和水花
    ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(-2, -32); ctx.lineTo(16, 2); ctx.closePath(); fillStroke('#6a8ab0', 3);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ell(22 + Math.sin(t * 8) * 3, 0, 11, 3.5); ctx.fill(); ell(-24, 0, 7, 2.5); ctx.fill();
    return;
  }
  const sw = swingOf(e), fl = e.x > e.stopX ? Math.sin(e.walk * 0.15) * 4 : 0;
  ctx.beginPath(); ctx.moveTo(-46, -22); ctx.quadraticCurveTo(-30, -42, 10, -38); ctx.lineTo(36, -50 + fl); ctx.lineTo(30, -28); ctx.lineTo(38, -10 - fl); ctx.lineTo(10, -18); ctx.quadraticCurveTo(-30, -6, -46, -22); ctx.closePath();
  fillStroke('#7a9ac8', 3.5);
  ell(-18, -17, 20, 6); ctx.fillStyle = '#e8f0ff'; ctx.fill();
  ctx.fillStyle = OUT; circ(-34, -28, 2.6); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-44, -20); ctx.lineTo(-30, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -38); ctx.lineTo(0, -52); ctx.lineTo(8, -38); ctx.closePath(); fillStroke('#6a8ab0', 2.5);
  ctx.save(); ctx.translate(-2, -40);
  rrect(-10, -26, 20, 24, 8); fillStroke('#4fae9a', 3);
  head(0, -36, 12, '#8fe0c8');
  ctx.fillStyle = OUT; circ(-5, -37, 2); ctx.fill(); circ(3, -37, 2); ctx.fill();
  ctx.save(); ctx.translate(-10, -18); ctx.rotate(-0.5 - sw * 1.2); rrect(-2, -34, 4, 40, 2); fillStroke('#c4cbe0', 2);
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(0, -46); ctx.lineTo(6, -34); ctx.closePath(); fillStroke('#ffd84d', 2); ctx.restore();
  ctx.restore();
}
function drawConch(e) {
  const sw = swingOf(e, 0.6);
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-20, -40, -10, -54); ctx.lineTo(10, -54); ctx.quadraticCurveTo(20, -40, 20, 0); ctx.closePath(); fillStroke('#3a8ab0', 4);
  head(0, -66, 15, '#9fe8d8');
  ctx.fillStyle = OUT; circ(-6, -67, 2.3); ctx.fill(); circ(3, -67, 2.3); ctx.fill();
  drawStar(5, -84, 8, '#ff9a6a', OUT, 2);
  ctx.save(); ctx.translate(-16, -62); ctx.rotate(0.2 - sw * 0.3);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, -14); ctx.quadraticCurveTo(-40, -2, -30, 12); ctx.closePath(); fillStroke('#ffe0c8', 3);
  ctx.strokeStyle = '#e8a890'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(-10, 5); ctx.moveTo(-20, -9); ctx.lineTo(-20, 9); ctx.stroke();
  ctx.restore();
  if (e.swing > 0) { ctx.globalAlpha = Math.min(1, e.swing / 0.3); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(-50, -64, k * 9, 2.4, 3.9); ctx.stroke(); } ctx.globalAlpha = 1; }
}
function drawTentacle(e) {
  const t = e.age, sw = swingOf(e, 0.4);
  ctx.fillStyle = 'rgba(80,50,70,.45)'; ell(0, 2, 36, 8); ctx.fill();
  ctx.save(); ctx.rotate(-sw * 0.6);
  const wob = i => Math.sin(t * 3 + i * 0.6) * i * 1.4;
  ctx.beginPath(); ctx.moveTo(-22, 0);
  for (let i = 1; i <= 10; i++) ctx.lineTo(-22 + i * 1.6 + wob(i), -i * 14);
  ctx.quadraticCurveTo(-4 + wob(10), -152, 2 + wob(10), -140);
  for (let i = 10; i >= 0; i--) ctx.lineTo(22 - i * 2 + wob(i), -i * 14);
  ctx.closePath(); fillStroke('#c05aa8', 4);
  ctx.fillStyle = '#ffd0ea';
  for (let i = 1; i < 9; i++) { circ(-14 + i * 1.4 + wob(i), -i * 14, 4.2 - i * 0.3); ctx.fill(); }
  ctx.restore();
}
function drawKraken(e) {
  const t = e.age, sw = swingOf(e, 0.4), calm = e.calm;
  ctx.save(); ctx.lineJoin = 'round';
  if (e.sub > 0) ctx.globalAlpha = 0.3;
  for (const [x, ph] of [[-130, 3], [130, 4.5], [-92, 0], [92, 1.5]]) {
    const dir = x < 0 ? -1 : 1;
    ctx.beginPath(); ctx.moveTo(x - 14, 0);
    for (let i = 1; i <= 8; i++) ctx.lineTo(x - 14 + dir * i * 4 + Math.sin(t * 2 + ph + i * 0.5) * i * 3 + i * 1.6, -i * 18);
    for (let i = 8; i >= 1; i--) ctx.lineTo(x + 14 + dir * i * 4 + Math.sin(t * 2 + ph + i * 0.5) * i * 3 - i * 1.6, -i * 18);
    ctx.lineTo(x + 14, 0); ctx.closePath(); fillStroke('#a84a90', 4);
  }
  ctx.beginPath(); ctx.moveTo(-82, -24); ctx.quadraticCurveTo(-100, -206, 0, -232); ctx.quadraticCurveTo(100, -206, 82, -24); ctx.closePath(); fillStroke('#c05aa8', 5);
  ctx.fillStyle = 'rgba(255,200,235,.6)';
  for (const [x, y, r] of [[-40, -176, 12], [30, -194, 9], [52, -146, 14], [-58, -116, 8]]) { circ(x, y, r); ctx.fill(); }
  for (const x of [-34, 30]) {
    circ(x, -100, 22); fillStroke('#fff', 4);
    ctx.fillStyle = calm ? OUT : '#ffd84d'; circ(x - 4, -100, calm ? 9 : 12); ctx.fill();
    if (!calm) { ctx.fillStyle = OUT; ctx.fillRect(x - 6, -111, 4, 22); }
    else { ctx.fillStyle = '#fff'; circ(x - 7, -104, 3); ctx.fill(); }
  }
  if (!calm) { ctx.beginPath(); ctx.moveTo(-62, -134); ctx.lineTo(-16, -120); ctx.moveTo(58, -134); ctx.lineTo(12, -120); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); }
  else { ctx.fillStyle = 'rgba(255,140,170,.5)'; ell(-56, -74, 10, 6); ctx.fill(); ell(52, -74, 10, 6); ctx.fill(); }
  ell(-2, -56, 14, 7 + sw * 16); fillStroke('#7a2a6a', 3.5);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(90,180,240,.85)'; ctx.beginPath(); ctx.moveTo(-180, 2);
  for (let x = -180; x <= 180; x += 20) ctx.lineTo(x, -6 + Math.sin(t * 3 + x * 0.05) * 5);
  ctx.lineTo(180, 16); ctx.lineTo(-180, 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = -180; x <= 180; x += 20) ctx.lineTo(x, -6 + Math.sin(t * 3 + x * 0.05) * 5);
  ctx.stroke();
  ctx.restore();
}
function drawGearSpider(e) {
  const step = e.x > e.stopX ? e.walk * 0.25 : 0;
  ctx.strokeStyle = OUT; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
    const ph = Math.sin(step + k * 2 + (sd > 0 ? 1 : 0)) * 5;
    ctx.beginPath(); ctx.moveTo(sd * 8, -24); ctx.lineTo(sd * (18 + k * 7), -38 + ph); ctx.lineTo(sd * (24 + k * 8), 0); ctx.stroke();
  }
  drawGear(0, -26, 22, 8, '#c9a06a', -e.walk * 0.05);
  ell(-2, -26, 12, 10); fillStroke('#8a6a4a', 3);
  drawGlow(-10, -30, 10, '#ff6a6a', 0.6);
  ctx.fillStyle = '#ff5a5a'; circ(-12, -30, 3.5); ctx.fill(); circ(-4, -32, 3); ctx.fill();
}
function drawWindup(e) {
  const sw = swingOf(e), down = e.rew > 0 ? 6 : 0;
  ctx.save(); ctx.translate(0, down);
  ctx.save(); ctx.translate(18, -46); ctx.rotate(e.age * (e.rew > 0 ? 16 : 3));
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(10, 0); ctx.stroke();
  ell(14, -6, 5, 4.5); fillStroke('#ffd84d', 2.5); ell(14, 6, 5, 4.5); fillStroke('#ffd84d', 2.5);
  ctx.restore();
  rrect(-15, -60, 30, 44, 8); fillStroke('#e8484f', 3.5);
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-15, -40); ctx.lineTo(15, -40); ctx.stroke();
  ctx.fillStyle = '#ffd84d'; circ(0, -52, 2.5); ctx.fill(); circ(0, -30, 2.5); ctx.fill();
  head(0, -74, 14, '#ffe0c8');
  if (e.rew > 0) { ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-9, -74); ctx.lineTo(-3, -74); ctx.moveTo(1, -74); ctx.lineTo(7, -74); ctx.stroke(); }
  else { ctx.fillStyle = OUT; circ(-6, -74, 2.2); ctx.fill(); circ(3, -74, 2.2); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,90,120,.6)'; circ(-9, -68, 3); ctx.fill(); circ(7, -68, 3); ctx.fill();
  rrect(-12, -106, 24, 24, 5); fillStroke('#2a3a8a', 3);
  ctx.fillStyle = '#ffd84d'; ctx.fillRect(-12, -86, 24, 4);
  circ(0, -110, 5); fillStroke('#ff6a6a', 2);
  ctx.save(); ctx.translate(-14, -52); ctx.rotate(-0.3 - sw * 1.2);
  rrect(-3, -34, 6, 38, 3); fillStroke('#c4cbe0', 2.5);
  ctx.restore();
  ctx.restore();
}
function drawCannonbot(e) {
  const sw = swingOf(e, 0.3);
  rrect(-30, -20, 60, 20, 10); fillStroke('#6a6a8a', 3.5);
  for (let i = 0; i < 4; i++) { circ(-21 + i * 14, -10, 5); fillStroke('#9a9ab8', 2); }
  rrect(-24, -66, 48, 48, 10); fillStroke('#a8b8d0', 3.5);
  rrect(-18, -58, 26, 16, 6); fillStroke('#3a2a4a', 2.5);
  drawGlow(-9, -50, 12, '#ff6a6a', 0.7);
  ctx.fillStyle = '#ff6a6a'; circ(-9, -50, 4); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, -66); ctx.lineTo(18, -84); ctx.stroke();
  circ(18, -88, 4); fillStroke(Math.sin(e.age * 6) > 0 ? '#7be35a' : '#ffd84d', 2);
  ctx.save(); ctx.translate(-2, -70); ctx.rotate(-0.45 + sw * 0.3);
  rrect(-46, -10, 50, 20, 8); fillStroke('#5a5a7a', 3.5);
  ell(-46, 0, 5, 10); ctx.fillStyle = OUT; ctx.fill();
  ctx.restore();
  if (e.swing > 0) { ctx.globalAlpha = e.swing / 0.3; ctx.fillStyle = '#c9bfd3'; circ(-52, -100, 10); ctx.fill(); circ(-62, -110, 7); ctx.fill(); ctx.globalAlpha = 1; }
}
function drawClockMage(e) {
  const sw = swingOf(e, 0.6), bob = Math.sin(e.age * 2) * 2;
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-20, -40, -11, -58); ctx.lineTo(11, -58); ctx.quadraticCurveTo(20, -40, 22, 0); ctx.closePath(); fillStroke('#a8763a', 4);
  circ(0, -34, 12); fillStroke('#fff6e0', 3);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(Math.cos(e.age * 2) * 8, -34 + Math.sin(e.age * 2) * 8); ctx.moveTo(0, -34); ctx.lineTo(Math.cos(e.age * 0.3) * 5, -34 + Math.sin(e.age * 0.3) * 5); ctx.stroke();
  head(0, -72 + bob, 15, '#ffe0c8');
  ctx.fillStyle = OUT; circ(-6, -73 + bob, 2.2); ctx.fill(); circ(3, -73 + bob, 2.2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-18, -80 + bob); ctx.lineTo(4, -118 + bob); ctx.lineTo(18, -80 + bob); ctx.closePath(); fillStroke('#5a3a8a', 3);
  drawGear(2, -96 + bob, 6, 6, '#ffd84d', e.age, ctx, 2);
  ctx.save(); ctx.translate(-20, -16); ctx.rotate(-0.15 - sw * 0.4);
  ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80); ctx.stroke();
  ctx.translate(0, -92); ctx.rotate(e.swing > 0 ? sw * 3 : 0);
  ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(1, 0); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.lineTo(-1, 0); ctx.closePath(); fillStroke('rgba(235,248,255,.95)', 2.5);
  ctx.fillStyle = '#ffc56b'; ctx.beginPath(); ctx.moveTo(-6, 11); ctx.lineTo(6, 11); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (e.swing > 0) { ctx.globalAlpha = Math.min(1, e.swing / 0.3) * 0.7; ctx.strokeStyle = '#e0c89a'; ctx.lineWidth = 3; circ(-20, -108, 26 + (0.6 - e.swing) * 30); ctx.stroke(); ctx.globalAlpha = 1; }
}
function drawChrono(e) {
  const t = e.age, sw = swingOf(e, 0.4), calm = e.calm, back = e.rwFx > 0;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!calm) drawGlow(0, -150, 180, back ? '#7af0ff' : '#ffd27a', 0.28 + Math.sin(t * 2) * 0.08);
  drawGear(-82, -196, 38, 11, '#c9a06a', t * 0.8); drawGear(80, -176, 30, 9, '#b08a5a', -t);
  for (const x of [-34, 34]) { rrect(x - 12, -62, 24, 62, 8); fillStroke('#8a6a4a', 4); ell(x, -3, 24, 10); fillStroke('#5a4030', 4); }
  ctx.save(); ctx.translate(0, -84); ctx.rotate(Math.sin(t * 2.4) * 0.35);
  ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 62); ctx.stroke();
  circ(0, 72, 16); fillStroke('#ffd84d', 4);
  ctx.restore();
  circ(0, -150, 86); fillStroke('#d9b070', 5);
  circ(0, -150, 70); fillStroke('#fff6e0', 4);
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 4;
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 58, -150 + Math.sin(a) * 58); ctx.lineTo(Math.cos(a) * 66, -150 + Math.sin(a) * 66); ctx.stroke(); }
  const ha = (back ? -t * 8 : t * 0.5), ma = (back ? -t * 14 : t * 2);
  ctx.strokeStyle = OUT; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(Math.cos(ha) * 32, -150 + Math.sin(ha) * 32); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(Math.cos(ma) * 50, -150 + Math.sin(ma) * 50); ctx.stroke();
  circ(0, -150, 7); fillStroke('#ffd84d', 3);
  if (calm) {
    ctx.fillStyle = OUT; ell(-26, -170, 6, 8); ctx.fill(); ell(26, -170, 6, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,140,170,.5)'; ell(-40, -150, 9, 5); ctx.fill(); ell(40, -150, 9, 5); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -128, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  } else {
    drawGlow(-26, -170, 16, '#ffd84d', 0.8); drawGlow(26, -170, 16, '#ffd84d', 0.8);
    ctx.fillStyle = '#ffd84d'; ell(-26, -170, 8, 5); ctx.fill(); ell(26, -170, 8, 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-42, -188); ctx.lineTo(-14, -178); ctx.moveTo(42, -188); ctx.lineTo(14, -178); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
    rrect(-16, -132, 32, 9, 4); ctx.fillStyle = OUT; ctx.fill();
  }
  ctx.save(); ctx.translate(-82, -150); ctx.rotate(0.35 - sw * 1.1);
  rrect(-10, 0, 20, 62, 9); fillStroke('#b08a5a', 4);
  ctx.strokeStyle = OUT; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, 140); ctx.stroke();
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, 132); ctx.lineTo(0, 156); ctx.lineTo(12, 132); ctx.closePath(); fillStroke('#ffd84d', 3);
  circ(0, 64, 12); fillStroke('#c9a06a', 3.5);
  ctx.restore();
  ctx.save(); ctx.translate(82, -150); ctx.rotate(-0.3); rrect(-10, 0, 20, 58, 9); fillStroke('#b08a5a', 4); circ(0, 62, 12); fillStroke('#c9a06a', 3.5); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-48, -226); ctx.lineTo(-48, -262); ctx.lineTo(-24, -244); ctx.lineTo(0, -274); ctx.lineTo(24, -244); ctx.lineTo(48, -262); ctx.lineTo(48, -226); ctx.closePath();
  fillStroke('#ffd84d', 4);
  for (const x of [-24, 0, 24]) { circ(x, -236, 5); fillStroke(x ? '#7af0ff' : '#ff6a8a', 2); }
  ctx.restore();
}
function drawSheep(e) {
  const sw = swingOf(e, 0.6), bob = Math.sin(e.age * 2.5) * 1.5, step = e.x > e.stopX ? Math.sin(e.walk * 0.15) * 3 : 0;
  ctx.fillStyle = OUT;
  for (const [x, ph] of [[-16, 1], [-6, -1], [8, 1], [18, -1]]) { rrect(x - 3, -18 + ph * step * 0.5, 6, 18, 3); ctx.fill(); }
  for (const [x, y, r] of [[-16, -34, 14], [0, -40, 16], [16, -34, 14], [-8, -24, 14], [10, -24, 14], [20, -44, 11], [-4, -54, 13]]) { circ(x, y + bob, r); fillStroke('#ffffff', 3); }
  ell(-24, -46 + bob, 12, 14); fillStroke('#6a5a7a', 3);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(-29, -48 + bob, 3.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(-19, -48 + bob, 3.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,190,.7)'; circ(-32, -40 + bob, 3); ctx.fill(); circ(-15, -40 + bob, 3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-36, -56 + bob); ctx.quadraticCurveTo(-26, -82 + bob, -4, -86 + bob); ctx.quadraticCurveTo(-14, -70 + bob, -12, -58 + bob); ctx.closePath(); fillStroke('#7a8cff', 2.5);
  circ(-4, -86 + bob, 5); fillStroke('#ffffff', 2);
  if (e.swing > 0) for (let i = 0; i < 3; i++) { ctx.globalAlpha = Math.min(1, e.swing / 0.3); txt('z', -40 - i * 10, -90 - i * 14 - sw * 10, 14 + i * 4, '#c9b8ff', 'center', 3); }
  ctx.globalAlpha = 1;
}
function drawMirrorKnight(e) {
  const sw = swingOf(e);
  rrect(-16, -62, 32, 46, 10); fillStroke('#c8c0e8', 3.5);
  ctx.strokeStyle = '#8a80b8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-16, -40); ctx.lineTo(16, -40); ctx.stroke();
  head(0, -76, 15, '#d8d0f0');
  rrect(-15, -80, 30, 7, 3); ctx.fillStyle = OUT; ctx.fill();
  ctx.fillStyle = '#ff7ab8'; circ(-6, -77, 2); ctx.fill(); circ(4, -77, 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -92); ctx.quadraticCurveTo(14, -108, 24, -98); ctx.quadraticCurveTo(14, -100, 4, -88); ctx.closePath(); fillStroke('#ff9fd0', 2.5);
  ctx.save(); ctx.translate(14, -52); ctx.rotate(0.3 + sw * 0.8);
  rrect(-3, -40, 6, 44, 3); fillStroke('#e8f0ff', 2.5); rrect(-9, 0, 18, 6, 3); fillStroke('#c9b8ff', 2);
  ctx.restore();
  const on = e.mref > 0;
  if (on) drawGlow(-24, -48, 34, '#e8f8ff', 0.7 + Math.sin(e.age * 6) * 0.2);
  ell(-24, -48, 14, 24); fillStroke(on ? '#eef8ff' : '#9a90b8', 3.5, on ? '#7aa8e0' : OUT);
  if (on) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, -36); ctx.lineTo(-20, -62); ctx.moveTo(-24, -30); ctx.lineTo(-17, -48); ctx.stroke(); }
  else { ctx.strokeStyle = '#6a6080'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-30, -60); ctx.lineTo(-22, -48); ctx.lineTo(-28, -38); ctx.stroke(); }
}
function drawMoth(e, s = 1) {
  ctx.save(); ctx.scale(s, s);
  const f = Math.sin(e.age * 16 + e.id) * 0.35;
  drawGlow(0, -26, 32, '#b8a0ff', 0.45);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(0, -26); ctx.scale(sd, 1); ctx.rotate(-0.15 + f);
    ell(15, -8, 17, 12); fillStroke('#6a4ac8', 2.5); ell(12, 9, 11, 8); fillStroke('#8a6ae0', 2.5);
    circ(17, -9, 4.5); ctx.fillStyle = '#ffe46b'; ctx.fill();
    ctx.restore();
  }
  ell(0, -26, 5, 13); fillStroke('#2a1d40', 2.5);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, -38); ctx.quadraticCurveTo(-8, -48, -12, -48); ctx.moveTo(2, -38); ctx.quadraticCurveTo(6, -48, 10, -48); ctx.stroke();
  ctx.fillStyle = '#ff9fd0'; circ(-3, -32, 1.8); ctx.fill(); circ(3, -32, 1.8); ctx.fill();
  ctx.restore();
}
function drawSleepGiant(e) {
  const sw = swingOf(e, 0.4), step = e.x > e.stopX ? Math.sin(e.walk * 0.08) * 3 : 0, awake = e.awake;
  rrect(-32, -34 + step, 24, 34 - step, 8); fillStroke('#7a90d8', 3.5);
  rrect(8, -34 - step, 24, 34 + step, 8); fillStroke('#7a90d8', 3.5);
  rrect(-42, -122, 84, 94, 30); fillStroke('#8fa8e8', 4);
  ctx.strokeStyle = '#c9d8ff'; ctx.lineWidth = 5;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-30 + k * 20, -116); ctx.lineTo(-30 + k * 20, -34); ctx.stroke(); }
  ctx.save(); ctx.translate(-40, -104); ctx.rotate(-0.4 - sw * 1.3);
  rrect(-9, 0, 18, 52, 9); fillStroke('#8fa8e8', 3.5);
  rrect(-26, 44, 46, 30, 12); fillStroke('#ffffff', 3.5);
  ctx.restore();
  rrect(34, -106, 18, 50, 9); fillStroke('#8fa8e8', 3.5);
  circ(0, -146, 32); fillStroke('#ffd5ad', 4);
  if (awake) {
    ctx.fillStyle = '#ff4a5a'; ell(-12, -150, 6, 5); ctx.fill(); ell(12, -150, 6, 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, -164); ctx.lineTo(-6, -156); ctx.moveTo(24, -164); ctx.lineTo(6, -156); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
    ell(0, -130, 10, 7); ctx.fillStyle = OUT; ctx.fill();
  } else {
    ctx.strokeStyle = OUT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-12, -150, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(12, -150, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ell(0, -132, 6, 4 + Math.sin(e.age * 2) * 1.5); ctx.fillStyle = OUT; ctx.fill();
    ctx.fillStyle = 'rgba(255,140,170,.55)'; ell(-22, -138, 7, 4); ctx.fill(); ell(22, -138, 7, 4); ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(-32, -158); ctx.quadraticCurveTo(-10, -196, 30, -210); ctx.quadraticCurveTo(14, -182, 32, -160); ctx.closePath(); fillStroke('#5a6ac8', 3.5);
  circ(30, -210, 8); fillStroke('#ffffff', 2.5);
}
function drawNightmare(e) {
  const t = e.age, sw = swingOf(e, 0.4);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  drawGlow(0, -110, 180, '#5a2a9a', 0.45 + Math.sin(t * 2) * 0.1);
  ctx.beginPath(); ctx.moveTo(-70, -150);
  ctx.quadraticCurveTo(-96, -80, -80, -20);
  for (let i = 0; i <= 8; i++) ctx.lineTo(-80 + i * 20, -10 + (i % 2 ? -16 : 0) + Math.sin(t * 4 + i) * 6);
  ctx.quadraticCurveTo(96, -80, 70, -150); ctx.closePath();
  fillStroke('#2a1d40', 5);
  for (const [x, y, r] of [[-40, -60, 5], [20, -90, 6], [44, -40, 4], [-14, -112, 4]]) drawStar(x, y, r, '#c9a0ff', OUT, 0);
  for (const [hx, hy, ph] of [[-104, -100, 0], [104, -112, 2]]) {
    const yy = hy + Math.sin(t * 2 + ph) * 10 + (hx < 0 ? sw * 30 : 0);
    circ(hx, yy, 18); fillStroke('#3a2a5a', 4);
    ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 3;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(hx + k * 8, yy + 14); ctx.lineTo(hx + k * 10, yy + 28); ctx.stroke(); }
  }
  circ(0, -170, 48); fillStroke('#f4ecff', 5);
  ctx.fillStyle = '#c9b8ff'; ctx.beginPath(); ctx.arc(0, -170, 48, -0.4 * Math.PI, 0.4 * Math.PI); ctx.quadraticCurveTo(26, -170, 0, -218); ctx.closePath(); ctx.fill();
  drawGlow(-18, -176, 16, '#ff4aa8', 0.8); drawGlow(14, -176, 16, '#ff4aa8', 0.8);
  ctx.fillStyle = '#ff4aa8';
  ctx.beginPath(); ctx.moveTo(-30, -182); ctx.lineTo(-8, -176); ctx.lineTo(-26, -170); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -182); ctx.lineTo(4, -176); ctx.lineTo(22, -170); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-22, -150);
  for (let i = 1; i <= 8; i++) ctx.lineTo(-22 + i * 5.5, -150 + (i % 2 ? 7 : 0) + sw * 6);
  ctx.lineWidth = 3.5; ctx.strokeStyle = OUT; ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const x = -40 + i * 20, hh = i === 2 ? 40 : i % 2 ? 26 : 32;
    ctx.beginPath(); ctx.moveTo(x - 9, -212); ctx.lineTo(x, -212 - hh); ctx.lineTo(x + 9, -212); ctx.closePath(); fillStroke('#4a2a7a', 3);
    drawStar(x, -214 - hh, 5, '#ffe46b', OUT, 1.5);
  }
  if (e.mirror > 0) {
    ctx.globalAlpha = 0.35 + Math.sin(t * 20) * 0.1;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t; ctx.lineTo(Math.cos(a) * 130, -120 + Math.sin(a) * 140); }
    ctx.closePath(); ctx.fillStyle = '#e0d0ff'; ctx.fill();
    ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
  if (e.vshield > 0) {
    ctx.globalAlpha = 0.3 + Math.sin(t * 6) * 0.08; circ(0, -120, 140); ctx.fillStyle = '#7af0ff'; ctx.fill();
    ctx.globalAlpha = 0.9; ctx.lineWidth = 4; ctx.strokeStyle = '#bff8ff'; ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function drawTreasureBird(e) {
  const fl = Math.sin(e.age * 16);
  ctx.save(); ctx.translate(0, -36);
  drawGlow(0, 18, 34, '#ffd84d', 0.5);
  // 寶箱
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-8, 18); ctx.moveTo(6, 8); ctx.lineTo(8, 18); ctx.stroke();
  rrect(-15, 16, 30, 20, 4); fillStroke('#c98a4a', 3); rrect(-16, 14, 32, 8, 3); fillStroke('#a8703f', 3);
  ctx.fillStyle = '#ffd84d'; ctx.fillRect(-2.5, 18, 5, 8);
  // 翅膀、身體
  ctx.save(); ctx.translate(6, -6); ctx.rotate(-0.4 - fl * 0.6); ell(12, 0, 15, 8); fillStroke('#4fd0b8', 3); ctx.restore();
  circ(0, 0, 16); fillStroke('#7ae0c8', 3.5);
  ell(-3, 5, 9, 8); ctx.fillStyle = '#e8fff8'; ctx.fill();
  ctx.save(); ctx.translate(-2, -4); ctx.rotate(0.4 + fl * 0.6); ell(12, 0, 14, 7); fillStroke('#4fd0b8', 3); ctx.restore();
  ctx.fillStyle = OUT; circ(-8, -5, 2.6); ctx.fill(); ctx.fillStyle = '#fff'; circ(-8.8, -6, 1); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-15, -2); ctx.lineTo(-23, 1); ctx.lineTo(-15, 4); ctx.closePath(); fillStroke('#ffb03d', 2);
  ctx.beginPath(); ctx.moveTo(-2, -15); ctx.lineTo(-6, -24); ctx.lineTo(1, -18); ctx.lineTo(4, -25); ctx.lineTo(5, -15); fillStroke('#ff8fc8', 2);
  ctx.restore();
}
function drawGift(e) {
  const hop = Math.abs(Math.sin(e.walk * 0.09)) * 7, sw = swingOf(e);
  ell(-11, -3, 7, 4); fillStroke('#5a3a26', 2.5); ell(11, -3, 7, 4); fillStroke('#5a3a26', 2.5);
  ctx.save(); ctx.translate(0, -hop);
  rrect(-24, -52, 48, 46, 8); fillStroke('#e8484f', 3.5);
  ctx.fillStyle = '#5ac85a'; ctx.fillRect(-5, -51, 10, 44);
  ctx.fillStyle = '#fff'; circ(-15, -31, 4.5); ctx.fill(); circ(15, -31, 4.5); ctx.fill();
  ctx.fillStyle = OUT; circ(-16, -31, 2.6); ctx.fill(); circ(14, -31, 2.6); ctx.fill();
  ctx.fillStyle = '#ffb8c8'; ell(-17, -21, 4.5, 2.5); ctx.fill(); ell(17, -21, 4.5, 2.5); ctx.fill();
  ctx.beginPath(); ctx.arc(-11, -22, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  // 蓋子：攻擊時掀起來
  ctx.save(); ctx.translate(-26, -52); ctx.rotate(-sw * 0.5);
  rrect(-1, -12, 54, 14, 6); fillStroke('#ff6a6a', 3.5);
  ctx.fillStyle = '#5ac85a'; ctx.fillRect(21, -11, 10, 12);
  ell(17, -18, 10, 7); fillStroke('#7be35a', 3); ell(36, -18, 10, 7); fillStroke('#7be35a', 3); circ(26, -16, 5); fillStroke('#5ac85a', 2.5);
  ctx.restore();
  ctx.restore();
}
function drawSnowman(e) {
  const sw = swingOf(e, 0.4);
  // 拿雪球的手：攻擊時往後甩
  ctx.save(); ctx.translate(-20, -56); ctx.rotate(-0.6 - sw * 1.5);
  ctx.lineWidth = 4; ctx.strokeStyle = '#7a5030'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.moveTo(0, -20); ctx.lineTo(-7, -27); ctx.stroke();
  if (sw < 0.5) { circ(0, -35, 8); fillStroke('#ffffff', 2.5); }
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = '#7a5030'; ctx.beginPath(); ctx.moveTo(20, -58); ctx.lineTo(40, -74); ctx.moveTo(33, -68); ctx.lineTo(36, -80); ctx.stroke();
  circ(0, -32, 31); fillStroke('#ffffff', 3.5);
  circ(0, -82, 23); fillStroke('#ffffff', 3.5);
  ctx.fillStyle = '#3a3550'; circ(-8, -44, 3.2); ctx.fill(); circ(-8, -30, 3.2); ctx.fill(); circ(-8, -16, 3.2); ctx.fill();
  rrect(-22, -64, 44, 10, 5); fillStroke('#e8484f', 3); rrect(6, -60, 11, 24, 4); fillStroke('#e8484f', 3);
  ctx.fillStyle = OUT; circ(-11, -88, 3); ctx.fill(); circ(2, -88, 3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -82); ctx.lineTo(-30, -79); ctx.lineTo(-6, -76); ctx.closePath(); fillStroke('#ff8a3d', 2.5);
  for (let i = 0; i < 4; i++) { circ(-12 + i * 5, -72 + Math.abs(i - 1.5) * -1.5, 1.6); ctx.fill(); }
  rrect(-20, -108, 40, 7, 3); fillStroke('#3a3550', 3);
  rrect(-13, -126, 26, 20, 4); fillStroke('#3a3550', 3);
  ctx.fillStyle = '#e8484f'; ctx.fillRect(-12, -112, 24, 5);
}
function drawSnowElf(e) {
  const fl = Math.sin(e.age * 18) * 0.45;
  for (const sg of [-1, 1]) {
    ctx.save(); ctx.translate(6, -32); ctx.rotate(sg * (0.55 + fl));
    ell(14, 0, 15, 7); fillStroke('rgba(210,245,255,.9)', 2.5, '#62a8d8');
    ctx.restore();
  }
  ell(0, -18, 11, 14); fillStroke('#bff0ff', 3);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-10, -12, 20, 4);
  head(0, -38, 13, '#ffe4d0');
  ctx.beginPath(); ctx.moveTo(-13, -42); ctx.quadraticCurveTo(-6, -64, 12, -66); ctx.quadraticCurveTo(6, -54, 13, -42); ctx.closePath(); fillStroke('#62a8ff', 3);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-13, -45, 26, 5);
  circ(12, -66, 4.5); fillStroke('#ffffff', 2);
  ctx.fillStyle = OUT; circ(-6, -37, 2.2); ctx.fill(); circ(3, -37, 2.2); ctx.fill();
  ctx.fillStyle = '#ffb8c8'; ell(-9, -32, 3, 1.8); ctx.fill();
}
function drawReindeer(e) {
  const d = ENEMY[e.type], sw = swingOf(e, 0.4), moving = e.rd === 1 || e.rd === 2 || (!e.patrol && e.stun <= 0);
  const step = moving ? Math.sin(e.walk * 0.06) * 0.35 : 0, angry = e.phase >= 2;
  if (e.rd === 1) { ctx.rotate(-0.08); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(90 + i * 10, -150 + i * 30); ctx.lineTo(140 + i * 10, -150 + i * 30); ctx.stroke(); } }
  // 腿
  const leg = (x, a, c) => { ctx.save(); ctx.translate(x, -74); ctx.rotate(a); rrect(-8, 0, 16, 74, 7); fillStroke(c, 3); rrect(-9, 62, 18, 12, 4); fillStroke('#3a3550', 3); ctx.restore(); };
  leg(42, -step, '#8a5a32'); leg(-34, step, '#8a5a32');
  // 披風、身體
  ell(8, -104, 74, 44); fillStroke('#b07a48', 3.5);
  ell(-2, -86, 50, 20); ctx.fillStyle = '#f0dcc0'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-26, -140); ctx.quadraticCurveTo(30, -150, 72, -128); ctx.lineTo(82, -86); ctx.quadraticCurveTo(40, -96, -8, -98); ctx.closePath(); fillStroke('#c0303a', 3.5);
  // 披風的白色毛邊
  ctx.beginPath(); ctx.moveTo(-8, -98); ctx.quadraticCurveTo(40, -96, 82, -86); ctx.lineWidth = 13; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = '#ffd84d'; for (const [gx, gy] of [[20, -128], [50, -120]]) { drawStar(gx, gy, 7, '#ffd84d', OUT, 2); }
  circ(84, -118, 11); fillStroke('#ffffff', 3);
  leg(58, step, '#a06a3a'); leg(-18, -step, '#a06a3a');
  // 脖子、頭（攻擊時低頭）
  ctx.save(); ctx.translate(-40, -128); ctx.rotate(-sw * 0.35);
  ctx.beginPath(); ctx.moveTo(-6, 18); ctx.quadraticCurveTo(-30, -20, -28, -48); ctx.lineTo(4, -44); ctx.quadraticCurveTo(10, -10, 24, 10); ctx.closePath(); fillStroke('#b07a48', 3.5);
  circ(-6, 8, 9); fillStroke('#ffd84d', 3); ctx.fillStyle = OUT; circ(-6, 12, 2.5); ctx.fill();
  // 冰晶鹿角
  const horn = (x0, flip) => {
    const pts = [[x0, -78], [x0 + 6 * flip, -112], [x0 + 22 * flip, -136], [x0 + 18 * flip, -158]];
    for (const [lw, c] of [[10, OUT], [5.5, '#dff8ff']]) {
      ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.moveTo(x0 + 5 * flip, -104); ctx.lineTo(x0 - 14 * flip, -122); ctx.moveTo(x0 + 16 * flip, -128); ctx.lineTo(x0 + 36 * flip, -140); ctx.moveTo(x0 + 20 * flip, -146); ctx.lineTo(x0 + 6 * flip, -162);
      ctx.stroke();
    }
    drawGlow(x0 + 18 * flip, -158, 16, '#7af0ff', 0.5);
  };
  horn(-40, -1); horn(-22, 1);
  ell(-32, -62, 30, 25); fillStroke('#b98048', 3.5);
  ell(-6, -74, 12, 6); fillStroke('#a06a3a', 3);
  ell(-58, -54, 20, 15); fillStroke('#e8c8a0', 3);
  drawGlow(-74, -58, 18, '#7af0ff', 0.8); circ(-74, -58, 7.5); fillStroke('#7af0ff', 2.5, '#2a78b8');
  ctx.fillStyle = OUT; ell(-36, -68, 5, 6.5); ctx.fill(); ctx.fillStyle = '#fff'; circ(-37.5, -70, 2); ctx.fill();
  if (angry) { ctx.lineWidth = 3.5; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(-46, -80); ctx.lineTo(-28, -74); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-64, -44); ctx.quadraticCurveTo(-56, -40, -48, -44); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
  // 金色皇冠
  ctx.beginPath(); ctx.moveTo(-46, -84); ctx.lineTo(-48, -102); ctx.lineTo(-40, -92); ctx.lineTo(-32, -106); ctx.lineTo(-24, -92); ctx.lineTo(-16, -102); ctx.lineTo(-18, -84); ctx.closePath(); fillStroke('#ffd84d', 3);
  ctx.fillStyle = '#62cfff'; circ(-32, -90, 3); ctx.fill();
  ctx.restore();
}
const DRAWERS = { bandit: drawBandit, archer: drawArcher, shield: drawShieldman, bomber: drawBomber, wolf: drawWolf, bat: drawBat,
  shaman: drawShaman, ram: drawRam, slime: e => drawSlime(e), slimelet: e => drawSlime(e, 0.6), assassin: drawAssassin, harpy: drawHarpy,
  balloon: drawBalloon, imp: drawImp, golem: drawGolem, ghost: drawGhost, knight: drawKnight, witch: drawWitch,
  sprout: drawSprout, firefly: drawFirefly, flower: drawFlower, treant: drawTreant,
  crab: drawCrab, jelly: drawJelly, shark: drawShark, conch: drawConch, tentacle: drawTentacle,
  boss1: drawBoss1, boss2: drawDragon, boss3: drawDarkMage, boss4: drawAirship, boss5: drawNox, boss6: drawShadowBobby,
  boss7: drawOak, boss8: drawKraken, moenfoe: drawDarkMage,
  gearspider: drawGearSpider, windup: drawWindup, cannonbot: drawCannonbot, clockmage: drawClockMage, boss9: drawChrono,
  sheep: drawSheep, mknight: drawMirrorKnight, moth: e => drawMoth(e), mothlet: e => drawMoth(e, 0.55), giantz: drawSleepGiant, boss10: drawNightmare,
  gift: drawGift, snowman: drawSnowman, snowelf: drawSnowElf, boss11: drawReindeer, tbird: drawTreasureBird };
const HAS_FEET = { bandit: 1, archer: 1, shield: 1, bomber: 1, assassin: 1, knight: 1, windup: 1, mknight: 1 };
