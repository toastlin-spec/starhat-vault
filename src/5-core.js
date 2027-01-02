// ============================================================
//  規則：走路、碰撞、視線、光、拿東西、毛線球、被抓到（不碰畫面）
//  發生的事都放進 G.ev，畫面再把它們變成特效和聲音
// ============================================================
// 從 (x, y) 往 (dx, dy) 走，最多 max，碰到第一個擋住的東西停下來。畫面畫的視線和規則用同一個
function castRay(R, x, y, dx, dy, max) {
  let t = max; const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9);
  for (const r of R) { let a = (r.x - x) * ix, b = (r.x + r.w - x) * ix; if (a > b) { const q = a; a = b; b = q; } let c = (r.y - y) * iy, d = (r.y + r.h - y) * iy; if (c > d) { const q = c; c = d; d = q; } const n = a > c ? a : c, f = b < d ? b : d; if (n < f && f > 0 && n >= 0 && n < t) t = n; } return t;
}
const angTo = (a, b) => { let d = (b - a) % 6.2831853; if (d > Math.PI) d -= 6.2831853; if (d < -Math.PI) d += 6.2831853; return d; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clear = (R, a, b) => { const d = dist(a, b); return d < 1 || castRay(R, a.x, a.y, (b.x - a.x) / d, (b.y - a.y) / d, d) >= d - 0.5; };
const candleHits = (L, c, x, y) => { const d = Math.hypot(x - c.x, y - c.y); return d < c.r && (d < 2 || castRay(L.opaque, c.x, c.y, (x - c.x) / d, (y - c.y) / d, d) >= d - 0.5); };
const litAt = (G, x, y) => G.L.moons.some((m, i) => moonOn(G, i) && inPoly(m.p, x, y)) || G.L.candles.some((c, i) => G.fire[i] && candleHits(G.L, c, x, y)) || !!G.beams && G.beams.some(b => inPoly(b.p, x, y));
// 雲飄過來、飄走：在快亮以前先預告
function stepClouds(G) {
  const L = G.L; if (!L.d.clouds) return; const s = shadeAt(L, G.D, G.t); let on = 0, off = 0; L.moons.forEach((m, i) => { if (s[i] !== G.shade[i]) { if (s[i]) off++; else on++; } const c = cloudAt(L, G.D, i, G.t); if (c.dark && c.left < CLOUD.soon) { if (!G.soon[i]) { G.soon[i] = true; note(G, 'soon', { i, x: m.x, y: m.y }); } } else G.soon[i] = false; });
  if (on || off) { G.shade = s; relight(G); note(G, 'cloud', { on, off }); }
}
// 窗簾、鏡子、書架、雲動了以後，重新算反射的光、哪些石像被照到
function relight(G) { const L = G.L, on = moonsOn(G); G.beams = beamsOf(L, on, G.mir); G.daz = L.guards.map(g => g.k === 'stone' && stoneLit(L, on, G.beams, g.path[0].x, g.path[0].y)); }
// 小貓現在看多遠：[一定看得到, 亮的地方才看得到]
const halfOf = g => g.k === 'stone' ? CAT.half * STONE.half : CAT.half;
const reachOf = (G, g) => g.k === 'stone' ? G.daz && G.daz[g.i] || !G.strict && (g.st === 'squint' || g.st === 'call') ? [0, 0] : [CAT.near * G.D.range * STONE.see, CAT.near * G.D.range * STONE.see] : g.st === 'nap' || g.st === 'yawn' || g.st === 'doze' ? [0, 0] : g.k === 'fat' && g.st !== 'play' ? [CAT.near * G.D.range * FAT.see, CAT.far * G.D.range * FAT.see] : g.st === 'play' ? [118, 118] : g.k === 'chief' ? [CAT.near * G.D.range * CHIEF.near, CAT.far * G.D.range * CHIEF.far] : [CAT.near * G.D.range, CAT.far * G.D.range];
function canSee(G, g, x, y) {
  const [near, far] = reachOf(G, g), dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy); if (d > far || d < 1) return false;
  if (Math.abs(angTo(g.a, Math.atan2(dy, dx))) > halfOf(g)) return false; if (castRay(G.L.opaque, g.x, g.y, dx / d, dy / d, d) < d - 0.5) return false; return d <= near || litAt(G, x, y);
}
// 視線的形狀（畫面用）：一根一根往外看，遇到轉角再細分，邊邊才會準
function viewFan(G, g, max) {
  const n = g.k === 'stone' ? 48 : 26, hf = halfOf(g), out = [], R = G.L.opaque.filter(r => r.x < g.x + max && r.x + r.w > g.x - max && r.y < g.y + max && r.y + r.h > g.y - max), at = a => castRay(R, g.x, g.y, Math.cos(a), Math.sin(a), max);
  const cut = (a, da, b, db, k) => { if (k > 0 && Math.abs(da - db) > 8) { const m = (a + b) / 2, dm = at(m); cut(a, da, m, dm, k - 1); out.push([m, dm]); cut(m, dm, b, db, k - 1); } };
  let pa = g.a - hf, pd = at(pa); out.push([pa, pd]); for (let i = 1; i <= n; i++) { const a = g.a - hf + hf * 2 * i / n, d = at(a); cut(pa, pd, a, d, 5); out.push([a, d]); pa = a; pd = d; } return out;
}
// ---------- 找路：格子上最短的路，再把可以直直走的地方拉直 ----------
const freeAt = (L, x, y) => { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); return tx >= 0 && ty >= 0 && tx < L.w && ty < L.h && !!L.free[ty * L.w + tx]; };
function nearFree(L, x, y, n = 3) { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); let b = null, bd = 1e9; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = tx + i, c = ty + j; if (a < 0 || c < 0 || a >= L.w || c >= L.h || !L.free[c * L.w + a]) continue; const d = Math.hypot(mid(a) - x, mid(c) - y); if (d < bd) { bd = d; b = [a, c]; } } return b; }
function findPath(L, x0, y0, x1, y1) {
  const s = nearFree(L, x0, y0), e = nearFree(L, x1, y1); if (!s || !e) return null; const w = L.w, from = new Int32Array(w * L.h).fill(-1), S = s[1] * w + s[0], E = e[1] * w + e[0], q = [S]; from[S] = S;
  for (let i = 0; i < q.length && from[E] < 0; i++) { const c = q[i], x = c % w; for (const d of [1, -1, w, -w]) { const n = c + d; if (d === 1 && x === w - 1 || d === -1 && x === 0 || n < 0 || n >= from.length || from[n] >= 0 || !L.free[n]) continue; from[n] = c; q.push(n); } }
  if (from[E] < 0) return null; const p = []; for (let c = E; c !== S; c = from[c]) p.push({ x: mid(c % w), y: mid(Math.floor(c / w)) }); p.reverse(); const len = p.length;
  const out = []; let cur = { x: x0, y: y0 }, i = 0; while (i < p.length) { let j = i; while (j + 1 < p.length && j - i < 7 && clear(L.fat, cur, p[j + 1])) j++; out.push(p[j]); cur = p[j]; i = j + 1; } out.len = len; return out;
}
// ---------- 密道 ----------
const tunOf = L => L.hides.slice(L.closets);
// 地底下的路：先離開入口，再橫著走，再到另一個入口（畫面也照這條畫）
function tunPath(L) {
  if (L.tunP) return L.tunP; const [a, b] = tunOf(L), up = a.wall || b.wall ? Math.min(a.y, b.y) - (Math.min(a.y, b.y) === a.y ? a.wall : b.wall) * 88 : (a.y + b.y) / 2 + (Math.abs(a.y - b.y) < 20 ? 70 : 0), p = [{ x: a.x, y: a.y }, { x: a.x, y: up }, { x: b.x, y: up }, { x: b.x, y: b.y }]; p.len = 0; for (let i = 0; i < 3; i++) p.len += dist(p[i], p[i + 1]); return L.tunP = p;
}
const tunAt = (L, s) => { const p = tunPath(L); for (let i = 0; i < 3; i++) { const d = dist(p[i], p[i + 1]); if (s <= d || i === 2) { const k = d ? Math.min(1, s / d) : 1; return { x: p[i].x + (p[i + 1].x - p[i].x) * k, y: p[i].y + (p[i + 1].y - p[i].y) * k }; } s -= d; } };
// 在密道裡爬：小貓看不到。爬到另一端先躲著看外面，再按一次才出來
function stepDig(G, dt) { const P = G.P, q = P.dig, n = tunPath(G.L).len; q.s = Math.min(n, q.s + TUN.v * dt); const at = tunAt(G.L, q.to ? q.s : n - q.s); P.face = Math.abs(at.x - P.x) > Math.abs(at.y - P.y) ? at.x > P.x ? 'right' : 'left' : at.y > P.y ? 'down' : 'up'; P.x = at.x; P.y = at.y; P.step += TUN.v * dt * 0.055; if (q.s >= n) { P.hide = G.L.closets + q.to; P.dig = null; note(G, 'dug', { x: P.x, y: P.y }); } }
// 還沒找到的時候，現在離密道多近：0 遠、1 有一點風、2 很近、3 就在旁邊（道具欄的羅盤）
function tunSense(G) { const P = G.P, L = G.L; let k = 0; if (!P.dig) for (const h of tunOf(L)) { const d = Math.hypot(h.x - P.x, h.y - P.y), see = clear(L.walls, P, h); k = Math.max(k, d < PV.reach && see ? 3 : d < TUN.hot && see ? 2 : d < TUN.warm ? 1 : 0); } return k; }
// 問咕咕密道在哪裡：說最近的入口在哪一邊、長什麼樣子
const DIRN = ['右邊', '右下方', '下面', '左下方', '左邊', '左上方', '上面', '右上方'];
const coverOf = (L, h) => h.wall ? COVER[L.d.floor || 'tile'] : 'mat';
function askTun(G) {
  const P = G.P; if (G.tun || P.dig) return false; const h = tunOf(G.L).slice().sort((a, b) => dist(a, P) - dist(b, P))[0], d = dist(h, P), n = COVERN[coverOf(G.L, h)], q = DIRN[Math.round(Math.atan2(h.y - P.y, h.x - P.x) / (Math.PI / 4) + 8) % 8];
  speak(G, d < TUN.hot ? `很近了咕！找找看，旁邊有沒有「${n}」？` : d < TUN.warm ? `有風從${q}吹過來咕。找找看「${n}」！` : `風好像是從${q}吹來的，還有點遠咕。要找的是「${n}」。`, 6); return true;
}
// ---------- 開始一關 ----------
function newGame(L, o = {}) {
  const D = DIFFS[o.diff] || DIFFS.easy, G = { L, diff: o.diff || 'easy', D, t: 0, ev: [], over: false, spells: o.spells || { yarn: true }, moon: L.moons.map(m => m.open), fire: L.candles.map(() => true), fish: 0, had: o.fish || 0, tun: !!o.tun, tunHad: !!o.tun, got: false, cp: -1, helps: 0, opened: L.chests.map((_, i) => !!(o.chest && i === 0)), caught: 0, seg: 0, offers: 0, out: null, ball: null, owl: null, wait: { yarn: 0, vase: 0, twin: 0, mist: 0, lull: 0 }, mir: L.mirrors.map(m => m.to), sh: L.rails.map(r => r.s), plate: L.plates.map(() => 0), beams: [], daz: [], shade: shadeAt(L, D, 0), soon: L.moons.map(() => false), twin: null, prints: [], printN: 0, pud: L.puds.map(() => false), slip: L.slips.map(() => false), bellT: 0, doors: L.doors.map(() => false), snooze: L.alarms.map(() => 0), said: {}, say: null, tips: L.tips.map(() => false), noiseT: 0, seen: 0, stamps: 0,
    P: { x: L.start.x, y: L.start.y, face: 'down', ang: Math.PI / 2, mv: false, run: false, hide: -1, form: '', formT: 0, step: 0, still: 0, bag: [], wet: 0, pd: 0, mist: 0, mats: 0, wipe: null, dig: null, sing: null }, guards: [] };
  G.L = L = shelfAt(L, G.sh); relight(G); if (L.walk) startWalk(G); else resetGuards(G); return G;
}
const note = (G, k, o = {}) => G.ev.push({ k, ...o });
const speak = (G, text, life = 4) => { G.say = { text, t: 0, life }; note(G, 'say'); };
// 站在這裡會不會撞到東西
const hitWall = (L, x, y) => L.solid.some(r => x + PV.bx > r.x && x - PV.bx < r.x + r.w && y + PV.by > r.y && y - PV.by < r.y + r.h);
const hits = hitWall;
// 會動的東西擋路：睡著的胖胖貓、關著的門。已經站在裡面的話，往外走一定可以
function blocked(G, x, y) {
  const P = G.P, inn = (cx, cy, w, h) => Math.abs(x - cx) < w && Math.abs(y - cy) < h && Math.hypot(x - cx, (y - cy) * 1.4) < Math.hypot(P.x - cx, (P.y - cy) * 1.4);
  for (const g of G.guards) if (g.k === 'fat' && (g.st === 'nap' || g.st === 'yawn') && inn(g.x, g.y, FAT.w, FAT.h)) return true; for (const d of G.L.doors) if (!G.doors[d.i] && inn(d.cx, d.cy, d.w / 2 + PV.bx, d.h / 2 - 4 + PV.by)) return true; return false;
}
// 把鈴鐺地毯和積水也當成不能走，找安靜的路（滑鼠走路和自動玩家用）
const quietOf = L => L.quiet || (L.quiet = { ...L, free: L.free.map((v, i) => v && !bellAt(L, mid(i % L.w), mid(Math.floor(i / L.w))) && !wetAt(L, mid(i % L.w), mid(Math.floor(i / L.w))) ? 1 : 0), fat: [...L.fat, ...L.bells, ...L.water] });
const bellAt = (L, x, y) => L.bells.some(b => inBox(b, x, y));
const wetAt = (L, x, y) => L.water.some(b => inBox(b, x, y));
const matAt = (L, x, y) => L.mats.some(b => inBox(b, x, y));
// 走一步。左右和上下分開算，卡到角落會自己滑過去
function moveBody(L, P, dx, dy, G) {
  const hits = (L, x, y) => hitWall(L, x, y) || !!G && blocked(G, x, y);
  const x0 = P.x, y0 = P.y; if (dx && !hits(L, P.x + dx, P.y)) P.x += dx; if (dy && !hits(L, P.x, P.y + dy)) P.y += dy;
  if (P.x === x0 && P.y === y0 && (dx || dy)) { const s = Math.hypot(dx, dy); for (const k of [10, 20, 30]) { for (const m of [-1, 1]) { if (Math.abs(dx) > Math.abs(dy) * 2 && !hits(L, P.x + dx, P.y + m * k) && !hits(L, P.x, P.y + m * Math.min(k, s))) { P.y += m * Math.min(k, s); return true; } if (Math.abs(dy) > Math.abs(dx) * 2 && !hits(L, P.x + m * k, P.y + dy) && !hits(L, P.x + m * Math.min(k, s), P.y)) { P.x += m * Math.min(k, s); return true; } } } } return P.x !== x0 || P.y !== y0;
}
// ---------- 現在按下去會做什麼 ----------
function actionOf(G) {
  const P = G.P, L = G.L; if (G.over || G.out) return null; if (P.dig) return null; if (P.hide >= 0) return { k: 'out', n: '出來' }; if (P.sing) return { k: 'note', n: '唱', x: P.x, y: P.y - 40 }; if (P.form || P.wipe) return null; let b = null, bd = PV.reach; const add = (x, y, o, more = 0) => { const d = Math.hypot(P.x - x, (P.y - y) * 1.1) - more; if (d < bd && clear(L.walls, P, { x, y })) { bd = d; b = { ...o, x, y }; } };
  if (L.tre && !G.got) add(L.tre.x, L.tre.y, { k: 'take', n: '拿走' }, 34); L.hides.forEach((h, i) => h.tun != null ? add(h.x, h.y, G.tun ? { k: 'dive', i, n: '鑽進去' } : { k: 'find', i, n: h.wall ? '看一看' : '掀開看' }) : add(clamp(P.x, h.x - 40, h.x + 40), h.y, { k: 'hide', i, n: '躲進去' })); L.moons.forEach((m, i) => !m.high && add(clamp(P.x, m.x - 46, m.x + 46), m.y + 18, { k: 'moon', i, n: G.moon[i] ? '拉窗簾' : '開窗簾' }));
  L.candles.forEach((c, i) => add(c.x, c.y, { k: 'fire', i, n: G.fire[i] ? '吹熄' : '點亮' })); L.chests.forEach((c, i) => { if (!G.opened[i]) add(c.x, c.y, { k: 'chest', i, n: '打開' }); });
  L.doors.forEach((o, i) => { if (!G.doors[i]) for (const y of [o.y - 14, o.y + o.h + 14]) add(clamp(P.x, o.x + 20, o.x + o.w - 20), y, { k: 'door', i, n: '開門' }, 14); }); L.alarms.forEach((o, i) => { if (G.snooze[i] < snoozeOf(G) - 1) add(o.x, o.y, { k: 'alarm', i, n: '按掉' }, 10); });
  L.puds.forEach((o, i) => { if (!G.pud[i] && !G.hit['w' + i]) add(clamp(P.x, o.x + 14, o.x + o.w - 14), clamp(P.y, o.y + 14, o.y + o.h - 14), { k: 'wipe', i, n: '擦乾' }); }); L.slips.forEach((o, i) => { if (!G.slip[i] && !G.hit['s' + i]) add(clamp(P.x, o.x + 14, o.x + o.w - 14), clamp(P.y, o.y + 14, o.y + o.h - 14), P.mats ? { k: 'mat', i, n: '鋪踏墊' } : { k: 'nomat', i, n: '要踏墊' }); }); L.rolls.forEach((o, i) => { if (P.mats < KING.mats) add(o.x, o.y, { k: 'roll', i, n: '拿踏墊' }, 20); });
  L.mirrors.forEach((m, i) => add(m.x, m.y, { k: 'mirror', i, n: '轉鏡子' }, 4)); L.shelves.forEach((o, i) => add(clamp(P.x, o.x + 14, o.x + o.w - 14), clamp(P.y, o.y + 16, o.y + o.h - 10), { k: 'shelf', i, n: '推開' }, 10)); L.plates.forEach((o, i) => { if (forkOpen(G, o.f)) add(o.x, o.y, { k: 'plate', i, n: G.plate[i] ? '拿起來' : '放小魚乾' }, 10); }); if (canSing(G)) add(L.bed.x, L.bed.y, { k: 'sing', n: '唱歌' }, SONG.reach + 40); return b;
}
function doAction(G) {
  const a = actionOf(G), P = G.P; if (!a) return; act(G, a, P); if (a.k === 'moon' || a.k === 'mirror' || a.k === 'take') relight(G);
}
function act(G, a, P) {
  if (a.k === 'sing') { startSong(G); return; } if (a.k === 'note') { singNote(G); return; }
  if (a.k === 'mirror') { G.mir[a.i] = (G.mir[a.i] + 1) % G.L.mirrors[a.i].dirs.length; note(G, 'mirror', { i: a.i, x: a.x, y: a.y }); return; } if (a.k === 'shelf') { pushShelf(G, a.i); return; } if (a.k === 'plate') { G.plate[a.i] = G.plate[a.i] ? 0 : 1; reroute(G); note(G, 'plate', { i: a.i, on: !!G.plate[a.i], x: a.x, y: a.y }); return; }
  if (a.k === 'out') { const h = G.L.hides[P.hide]; P.hide = -1; P.x = h.x; P.y = h.y; P.face = 'down'; note(G, 'unhide', { x: P.x, y: P.y }); }
  else if (a.k === 'hide') { const h = G.L.hides[a.i]; P.hide = a.i; P.x = h.x; P.y = h.y; P.mv = false; setCp(G, a.i); note(G, 'hide', { x: P.x, y: P.y }); }
  else if (a.k === 'find') { G.tun = true; note(G, 'found', { i: a.i, x: a.x, y: a.y }); if (!G.L.walk) speak(G, '找到密道了！鑽進去，小貓就看不到我們咕。', 4); else speak(G, '找到密道了！從這裡可以走到月貓王前面咕。', 4); }
  else if (a.k === 'dive') { const h = G.L.hides[a.i]; P.hide = a.i; P.x = h.x; P.y = h.y; P.mv = false; P.dig = { to: 1 - h.tun, s: 0 }; if (P.wet > 0) { P.wet = 0; note(G, 'dry', { x: P.x, y: P.y, self: 1 }); } note(G, 'dive', { x: P.x, y: P.y }); }
  else if (a.k === 'take') { G.got = true; note(G, 'take', { x: a.x, y: a.y }); if (G.L.walk) return; swapGuards(G); if (G.L.d.reopen) G.moon = G.moon.map((_, i) => G.L.moons[i].open); }
  else if (a.k === 'moon') { G.moon[a.i] = !G.moon[a.i]; note(G, 'curtain', { i: a.i, on: G.moon[a.i], x: a.x, y: a.y }); } else if (a.k === 'fire') { G.fire[a.i] = !G.fire[a.i]; note(G, 'candle', { i: a.i, on: G.fire[a.i], x: a.x, y: a.y }); }
  else if (a.k === 'chest') note(G, 'ask', { i: a.i });
  else if (a.k === 'door') { G.doors[a.i] = true; note(G, 'door', { i: a.i, x: G.L.doors[a.i].cx, y: G.L.doors[a.i].cy }); } else if (a.k === 'alarm') { G.snooze[a.i] = snoozeOf(G); note(G, 'snooze', { i: a.i, x: a.x, y: a.y }); }
  else if (a.k === 'wipe') { P.wipe = { i: a.i, t: 0 }; P.ang = Math.atan2(a.y - P.y, a.x - P.x); note(G, 'wipe', { x: a.x, y: a.y }); } else if (a.k === 'mat') { const o = G.L.slips[a.i]; P.mats--; G.slip[a.i] = true; note(G, 'mat', { i: a.i, x: o.cx, y: o.cy }); } else if (a.k === 'nomat') note(G, 'nope', { text: '先去籃子拿踏墊咕' }); else if (a.k === 'roll') { P.mats = KING.mats; note(G, 'roll', { x: a.x, y: a.y }); }
}
// 推書架：滑到另一邊。要去的地方有人、有小貓就推不動
function pushShelf(G, i, quiet) {
  const r = G.L.rails[i], to = 1 - G.sh[i], p = r.at[to], T = box(p.x, p.y, r.w, r.h), near = (q, m) => q.x > T.x - m && q.x < T.x + T.w + m && q.y > T.y - m && q.y < T.y + T.h + m, no = near(G.P, 14) && (G.P.hide < 0) ? '站開一點再推咕' : G.guards.some(g => near(g, 26)) || G.king && !quiet && near(G.king, 26) ? '有人擋住了，等一下咕' : ''; if (no) { if (!quiet) note(G, 'nope', { text: no }); return false; }
  G.sh = G.sh.slice(); G.sh[i] = to; G.L = shelfAt(G.L, G.sh); relight(G); for (const g of G.guards) { g.go = null; g.goT = 0; } if (G.ball && near(G.ball, 6)) { note(G, 'unball', { x: G.ball.x, y: G.ball.y }); G.ball = null; } if (G.twin && near(G.twin, 6)) endTwin(G); note(G, 'shelf', { i, x: p.x + r.w / 2, y: p.y + r.h / 2 }); return true;
}
const chestDone = (G, i, ok) => { G.opened[i] = true; if (ok) G.helps++; note(G, 'chest', { ok, x: G.L.chests[i].x, y: G.L.chests[i].y }); };
function setCp(G, i) { if (G.cp === i) return; G.cp = i; G.seg = 0; note(G, 'cp', { i, x: G.L.hides[i].x, y: G.L.hides[i].y }); }
// ---------- 毛線球 ----------
// 往 (ax, ay) 丟，看會落在哪裡：碰到牆或高的東西就停，落點一定是走得到的地方
function landing(G, ax, ay) {
  const P = G.P, m = Math.hypot(ax, ay) || 1, k = clamp(m, 0.25, 1), dx = ax / m, dy = ay / m, wall = castRay(G.L.opaque, P.x, P.y, dx, dy, 9999) - 20, max = Math.min(SPELLS.yarn.far * TS * k, wall);
  // 落在桌子上就滾下來：找離那裡最近、走得到的地方（可以滾遠一點，也可以近一點）
  for (let q = 0; q < Math.max(max, 260); q += 8) for (const d of q ? [max + q, max - q] : [max]) { if (d < 20 || d > wall || d > max + 230) continue; const x = P.x + dx * d, y = P.y + dy * d; if (freeAt(G.L, x, y) && !hits(G.L, x, y)) return { x, y }; } return { x: P.x, y: P.y };
}
const FACES = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
function throwYarn(G, v) {
  if (!G.spells.yarn || G.wait.yarn > 0 || G.P.hide >= 0 || G.P.form || G.L.walk) return false; const P = G.P, ax = v && v.x != null ? v.x : Math.cos(P.ang) * 0.85, ay = v && v.x != null ? v.y : Math.sin(P.ang) * 0.85, to = landing(G, ax, ay);
  G.wait.yarn = SPELLS.yarn.wait; G.ball = { x0: P.x, y0: P.y - 40, x: to.x, y: to.y, fly: 0, T: 0.28 + dist(P, to) / 900, left: SPELLS.yarn.play + 2, on: false }; P.ang = Math.atan2(ay, ax); P.face = faceOf(P.ang); note(G, 'throw', { x: P.x, y: P.y }); return true;
}
const faceOf = a => { const c = Math.cos(a), s = Math.sin(a); return Math.abs(c) > Math.abs(s) * 0.85 ? c > 0 ? 'right' : 'left' : s > 0 ? 'down' : 'up'; };
function stepBall(G, dt) {
  const b = G.ball; if (!b) return; if (b.fly < b.T) { b.fly += dt; if (b.fly >= b.T) { note(G, 'land', { x: b.x, y: b.y }); lure(G, b, SPELLS.yarn.hear); if (bellAt(G.L, b.x, b.y)) jingle(G, b.x, b.y); } return; } b.left -= dt; if (b.left <= 0) { note(G, 'unball', { x: b.x, y: b.y }); G.ball = null; }
}
// 咕咕幫忙：飛到最近的小貓旁邊，把牠帶到遠一點的地方
function callOwl(G) {
  const P = G.P; if (G.helps < 1 || G.owl || G.L.walk) return false; const list = G.guards.filter(g => g.k !== 'stone' && g.st !== 'play' && g.st !== 'doze' && dist(g, P) < 760).sort((a, b) => (b.st === 'chase') - (a.st === 'chase') || dist(a, P) - dist(b, P)), g = list[0]; if (!g) { note(G, 'nope', { text: '附近沒有小貓咕' }); return false; }
  let best = null, bs = -1e9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = mid(Math.floor(g.x / TS) + i), y = mid(Math.floor(g.y / TS) + j); if (!freeAt(G.L, x, y)) continue; const p = findPath(G.L, g.x, g.y, x, y); if (!p || p.len > 5) continue; const s = Math.min(6, Math.hypot(x - P.x, y - P.y) / TS) + p.len * 0.4; if (s > bs) { bs = s; best = { x, y }; } } if (!best) return false;
  G.helps--; G.owl = { ...best, g: g.i, left: 9, on: false }; g.st = 'goto'; g.bait = 'owl'; g.go = null; g.m = 0; note(G, 'owl', { x: g.x, y: g.y }); return true;
}
// ---------- 被抓到 ----------
function catchUp(G, g) { if (G.out) return; G.caught++; G.seg++; G.out = { t: 0, g: g.i }; G.P.mv = false; G.ball = null; G.owl = null; G.twin = null; note(G, 'catch', { x: G.P.x, y: G.P.y, i: g.i }); }
function sendBack(G) {
  const P = G.P, L = G.L, c = G.D.back === 'hide' ? G.cp : -1, at = c >= 0 ? L.hides[c] : L.start; Object.assign(P, { x: at.x, y: at.y, hide: c, dig: null, form: '', mv: false, run: false, face: 'down', ang: Math.PI / 2, wet: 0, mist: 0 }); G.prints = []; for (const k in G.wait) G.wait[k] = 0; resetGuards(G); note(G, 'back', { x: P.x, y: P.y });
  if (G.D.help && G.seg >= 3) { G.seg = 0; note(G, 'offer'); }
}
// ---------- 一格 ----------
function step(G, inp = {}) {
  const dt = STEP, P = G.P; let L = G.L; if (G.over) return; G.t += dt; stepClouds(G); if (G.say && (G.say.t += dt) > G.say.life) G.say = null; for (const k in G.wait) G.wait[k] = Math.max(0, G.wait[k] - dt);
  if (G.out) { G.out.t += dt; if (G.out.t > 1.8) { G.out = null; sendBack(G); } return; }
  if (inp.act) { doAction(G); L = G.L; } if (inp.vase) turnVase(G); if (inp.yarn) throwYarn(G, inp.yarn); if (inp.twin) callTwin(G); if (inp.mist) callMist(G); if (inp.lull) callLull(G); if (inp.owl) callOwl(G); if (inp.hint) askTun(G);
  let dx = inp.dx || 0, dy = inp.dy || 0; if (P.sing) dx = dy = 0; if (P.wipe) { dx = dy = 0; if ((P.wipe.t += dt) >= KING.wipe) { const o = L.puds[P.wipe.i]; G.pud[P.wipe.i] = true; P.wipe = null; note(G, 'wiped', { x: o.cx, y: o.cy }); } } const m = Math.hypot(dx, dy); P.mv = false; P.run = false; P.push = m > 0.2 && P.hide < 0;
  if (m > 0.2 && P.hide < 0) { dx /= m; dy /= m; const run = !!inp.run && !P.form, v = (P.form ? PV.vase : run ? PV.run : PV.walk) * dt; P.ang = Math.atan2(dy, dx); P.face = faceOf(P.ang); P.mv = moveBody(L, P, dx * v, dy * v, G); P.run = run && P.mv; if (P.mv) { P.step += v * 0.055; footWet(G, v); } }
  if (P.dig) stepDig(G, dt);
  P.still = P.mv ? 0 : P.still + dt; if (P.form) { P.formT -= dt; if (P.formT <= 0) turnVase(G); }
  if (P.run) { G.noiseT -= dt; if (G.noiseT <= 0) { G.noiseT = 0.34; const r = L.bell && G.got ? PV.bell : PV.noise; note(G, 'noise', { x: P.x, y: P.y, r }); makeNoise(G, P.x, P.y, r); } } else G.noiseT = Math.min(G.noiseT, 0.1);
  if (P.mv && L.bells.length && bellAt(L, P.x, P.y)) { G.bellT -= dt; if (G.bellT <= 0) { G.bellT = 0.36; jingle(G, P.x, P.y); } } else G.bellT = Math.min(G.bellT, 0.05);
  if (G.prints.length) { for (const p of G.prints) p.t += dt; if (G.prints[0].t > WET.life) G.prints.shift(); } if (P.mist > 0 && (P.mist -= dt) <= 0) { P.mist = 0; note(G, 'unmist', { x: P.x, y: P.y }); }
  if (P.hide < 0) pickUp(G); if (G.twin && (G.twin.left -= dt) <= 0) endTwin(G); stepBall(G, dt); if (G.owl && (G.owl.left -= dt) <= 0) G.owl = null; if (L.walk) stepWalk(G, dt); else for (const g of G.guards) stepGuard(G, g, dt);
  if (!P.dig) L.tips.forEach((q, i) => { if (!G.tips[i] && !(q.tun && G.tun) && !(q.got && !G.got) && !(q.before && G.got) && Math.hypot(P.x - q.x, P.y - q.y) < q.r) { G.tips[i] = true; speak(G, q.t, q.life || 5); } });
}
function pickUp(G) {
  const P = G.P, L = G.L; L.fish.forEach((f, i) => { if (!(G.fish >> i & 1) && Math.hypot(P.x - f.x, P.y - f.y) < 40) { G.fish |= 1 << i; note(G, 'fish', { x: f.x, y: f.y, old: G.had >> i & 1 }); } });
  L.hides.forEach((h, i) => { if (h.tun == null && G.cp !== i && Math.hypot(P.x - h.x, P.y - h.y) < 96 && clear(L.walls, P, h)) setCp(G, i); });
  if (!L.walk && Math.hypot(P.x - L.exit.x, P.y - L.exit.y) < 46) { if (G.got) finish(G, (((G.fish | G.had) === 7) ? 2 : 0) | (G.caught ? 0 : 4)); }
}
const finish = (G, more) => { G.over = true; G.stamps = 1 | more; note(G, 'clear'); };
function turnVase(G) {
  const P = G.P; if (P.form) { P.form = ''; G.wait.vase = SPELLS.vase.wait; note(G, 'unvase', { x: P.x, y: P.y }); return; } if (!G.spells.vase || G.wait.vase > 0 || P.hide >= 0 || G.L.walk) return; P.form = 'vase'; P.formT = SPELLS.vase.last; P.still = 0; note(G, 'vase', { x: P.x, y: P.y });
}
// 鈴鐺地毯響了。夢遊關裡會吵到月貓王
function jingle(G, x, y) { note(G, 'jingle', { x, y, r: PV.jingle }); if (!G.L.walk) makeNoise(G, x, y, PV.jingle); else if (G.king.st === 'walk' && G.king.inv <= 0 && Math.hypot(G.king.x - x, G.king.y - y) < PV.jingle) G.king.stir += 0.5; }
// 腳濕了就會留下腳印：走過積水會濕，踩踏墊馬上乾，走遠了也會自己乾
function footWet(G, v) {
  const P = G.P, L = G.L; if (!L.water.length) return; if (wetAt(L, P.x, P.y)) { if (P.wet <= 0) note(G, 'splash', { x: P.x, y: P.y }); P.wet = WET.far; P.pd = 0; return; } if (P.wet <= 0) return; if (matAt(L, P.x, P.y)) { P.wet = 0; note(G, 'dry', { x: P.x, y: P.y }); return; }
  P.wet -= v; P.pd += v; if (P.pd >= WET.gap) { P.pd = 0; G.prints.push({ x: P.x, y: P.y, a: P.ang, t: 0, n: ++G.printN, by: 0 }); } if (P.wet <= 0) { P.wet = 0; note(G, 'dry', { x: P.x, y: P.y, self: 1 }); }
}
// 星霧隱身：3 秒看不見。跑步的聲音和濕腳印還是會被發現
function callMist(G) { const P = G.P; if (!G.spells.mist || G.wait.mist > 0 || P.hide >= 0 || P.form || G.L.walk) return false; G.wait.mist = SPELLS.mist.wait; P.mist = SPELLS.mist.last; note(G, 'mist', { x: P.x, y: P.y }); return true; }
// 搖籃曲：最近的一隻小貓睡 8 秒。石像聽不見；沒有小貓的話不會用掉
function callLull(G) {
  const P = G.P; if (P.sing) { singNote(G); return true; } if (canSing(G) && (actionOf(G) || {}).k === 'sing') { startSong(G); return true; } if (!G.spells.lull || G.wait.lull > 0 || P.hide >= 0 || P.form || G.L.walk) return false; const g = G.guards.filter(g => g.k !== 'stone' && g.st !== 'nap' && g.st !== 'doze' && dist(g, P) < SPELLS.lull.far).sort((a, b) => (b.st === 'chase') - (a.st === 'chase') || dist(a, P) - dist(b, P))[0]; if (!g) { note(G, 'nope', { text: '附近沒有醒著的小貓咕' }); return false; }
  G.wait.lull = SPELLS.lull.wait; g.st = 'doze'; g.t = SPELLS.lull.last; g.m = 0; g.peek = 0; g.bait = ''; g.go = null; note(G, 'lull', { i: g.i, x: g.x, y: g.y, px: P.x, py: P.y }); return true;
}
// 分身：原地留下一個維維，看到的小貓都跑去追它
function callTwin(G) {
  const P = G.P; if (!G.spells.twin || G.wait.twin > 0 || P.hide >= 0 || P.form || G.L.walk) return false; G.wait.twin = SPELLS.twin.wait; G.twin = { x: P.x, y: P.y, face: P.face, left: SPELLS.twin.last }; note(G, 'twin', { x: P.x, y: P.y });
  for (const g of G.guards) { if (g.k === 'stone') continue; const d = dist(g, P); if (g.st === 'chase' || g.st === 'sniff' || !['nap', 'yawn', 'play', 'doze'].includes(g.st) && (canSee(G, g, P.x, P.y) || d < SPELLS.twin.near && clear(G.L.opaque, g, P))) toTwin(G, g); } return true;
}
const toTwin = (G, g) => { g.st = 'goto'; g.bait = 'twin'; g.go = null; g.m = 0; g.peek = 0; };
const endTwin = G => { note(G, 'untwin', { x: G.twin.x, y: G.twin.y }); G.twin = null; };
