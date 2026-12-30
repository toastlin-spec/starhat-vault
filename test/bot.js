// 自動玩家：先看小貓接下來怎麼走，再找一條從頭到尾都不會被看到的路，然後真的走一次
const R = require('./load.js'), { TS, CAT, PV } = R, N = 22, clamp = R.clamp, mid = t => (t + 0.5) * TS;
const copy = G => { const { L, D, ...o } = G, C = JSON.parse(JSON.stringify(o)); C.L = L; C.D = D; C.ev = []; return C; };
// 維維不在的話，小貓接下來 n 格會在哪裡
function roll(G, n) { const C = copy(G), out = []; C.P.x = C.P.y = -9999; C.P.hide = -1; for (let i = 0; i <= n; i++) { out.push(C.guards.map(g => ({ x: g.x, y: g.y, a: g.a, st: g.st }))); for (const g of C.guards) R.stepGuard(C, g, R.STEP); C.ev = []; } return out; }
function plan(G, goal, o = {}) {
  const L = G.L, max = o.max || 170, F = roll(G, (max + 1) * N), nl = L.moons.length + L.candles.length, on0 = [...G.moon, ...G.fire].reduce((a, v, i) => a | (v ? 1 << i : 0), 0), w = L.w;
  const V = { L, D: G.D, moon: [], fire: [] }, setL = b => { V.moon = L.moons.map((_, i) => !!(b >> i & 1)); V.fire = L.candles.map((_, i) => !!(b >> (i + L.moons.length) & 1)); };
  const keep = { half: CAT.half, near: CAT.near, far: CAT.far }; CAT.half += 0.05; CAT.near += 14; CAT.far += 14;
  const slack = Math.round((o.slack || 0) / 11), safe = (x, y, t, b) => { setL(b); for (const g of F[t]) if (Math.hypot(g.x - x, g.y - y) < 52 || R.canSee(V, g, x, y)) return false; return true; };
  // 半格、每 11 格時間算一次，記起來重複用（要量寬鬆的時候，前後的時間也要安全）
  const seen = new Map(), half = (hx, hy, k, b) => { const key = ((hy * 128 + hx) * 1024 + clamp(k, 0, Math.floor((F.length - 1) / 11))) * 256 + b; let r = seen.get(key); if (r == null) { r = safe((hx / 2 + 0.5) * TS, (hy / 2 + 0.5) * TS, clamp(k * 11, 0, F.length - 1), b); seen.set(key, r); } return r; }, roomyAt = (hx, hy, k, b) => { for (let q = -slack; q <= slack; q++) if (!half(hx, hy, k + q, b)) return false; return true; };
  // 每一格旁邊能碰到的開關
  const touch = {}; const reach = (sx, sy, i) => { for (let ty = 0; ty < L.h; ty++) for (let tx = 0; tx < w; tx++) if (L.free[ty * w + tx] && Math.hypot(mid(tx) - sx, (mid(ty) - sy) * 1.1) < 66 && R.clear(L.walls, { x: mid(tx), y: mid(ty) }, { x: sx, y: sy })) (touch[ty * w + tx] = touch[ty * w + tx] || []).push(i); };
  L.moons.forEach((m, i) => reach(m.x, m.y + 18, i)); L.candles.forEach((c, i) => reach(c.x, c.y, i + L.moons.length));
  const s = R.nearFree(L, G.P.x, G.P.y), S = s[1] * w + s[0], memo = new Map(), ok = (c, n, t, b) => { const k = c * 5 + (n === c ? 0 : n === c + 1 ? 1 : n === c - 1 ? 2 : n > c ? 3 : 4), key = (k * 256 + b) * 400 + t; if (memo.has(key)) return memo.get(key); let r = true; if (slack) { const hx = c % w, hy = Math.floor(c / w), ix = n % w, iy = Math.floor(n / w); r = roomyAt(hx + ix, hy + iy, t * 2 + 1, b) && roomyAt(ix * 2, iy * 2, t * 2 + 2, b); if (!r) { memo.set(key, r); return r; } } const x0 = mid(c % w), y0 = mid(Math.floor(c / w)), x1 = mid(n % w), y1 = mid(Math.floor(n / w)); for (const q of [5, 11, 16, 22]) if (!safe(x0 + (x1 - x0) * q / N, y0 + (y1 - y0) * q / N, t * N + q, b)) { r = false; break; } memo.set(key, r); return r; };
  // 狀態：在哪一格、哪些燈還亮、還剩哪些小魚乾
  const fishAt = {}; L.fish.forEach((f, i) => { fishAt[Math.floor(f.y / TS) * w + Math.floor(f.x / TS)] = 1 << i; }); const eat = (c, k) => k & ~(fishAt[c] || 0), full = o.fish ? (1 << L.fish.length) - 1 & ~G.fish : 0;
  let layer = new Map([[(S * 256 + on0) * 8 + eat(S, full), null]]), hist = [layer], end = null;
  for (let t = 0; t < max && !end; t++) { const next = new Map(); for (const st of layer.keys()) { const k0 = st % 8, c = Math.floor(st / 2048), b = Math.floor(st / 8) % 256; if (!k0 && t >= (o.after || 0) && goal(c % w, Math.floor(c / w))) { end = [t, st]; break; }
      for (const d of [0, 1, -1, w, -w]) { const n = c + d; if (d && !L.free[n]) continue; if (!ok(c, n, t, b)) continue; const k = (n * 256 + b) * 8 + eat(n, k0); if (!next.has(k)) next.set(k, [st, null]); }
      for (const i of touch[c] || []) if (b >> i & 1 && ok(c, c, t, b)) { const k = (c * 256 + (b & ~(1 << i))) * 8 + k0; if (!next.has(k)) next.set(k, [st, i]); } } if (end) break; layer = next; hist.push(next); if (!next.size) break; }
  Object.assign(CAT, keep); if (!end) return null; const out = []; for (let t = end[0], st = end[1]; t > 0; t--) { const [p, act] = hist[t].get(st); out.push({ c: Math.floor(st / 2048), act }); st = p; } return out.reverse();
}
function follow(G, steps) { const L = G.L, w = L.w, log = []; for (const s of steps) { const x = mid(s.c % w), y = mid(Math.floor(s.c / w)); if (s.act != null) { const i = s.act, m = L.moons.length, a = i < m ? { k: 'moon', i } : { k: 'fire', i: i - m }; log.push('關' + a.k + a.i); for (let q = 0; q < N; q++) R.step(G, { act: q === 2 }); const now = a.k === 'moon' ? G.moon[a.i] : G.fire[a.i]; if (now) throw new Error('沒關到 ' + a.k + a.i + ' 變成 ' + JSON.stringify(R.actionOf(G))); continue; }
    for (let q = 0; q < N; q++) { const dx = x - G.P.x, dy = y - G.P.y, d = Math.hypot(dx, dy); R.step(G, d > 2.5 ? { dx: dx / d, dy: dy / d } : {}); } } return log; }
// 玩完一關：小魚乾、寶物、回到窗戶
function solve(id, diff, o = {}) {
  const L = R.getLevel(id), w = L.w, at = (x, y, r) => (tx, ty) => Math.hypot(mid(tx) - x, (mid(ty) - y) * 1.1) < r && R.clear(L.walls, { x: mid(tx), y: mid(ty) }, { x, y }); let last = null;
  // 拿到寶物的那一刻小貓會換路線；如果那時候回不去，就晚一點再拿
  for (let after = 0, k = 0; k < (o.tries || 12); k++) {
    const G = R.newGame(L, { diff }), log = [], p = plan(G, at(L.tre.x, L.tre.y, 72), { ...o, fish: 1, after }); if (!p) return last || { G, fail: '走不到寶物', log }; log.push(...follow(G, p)); log.push(`拿到寶物 ${G.t.toFixed(0)}秒`); for (let q = 0; q < 6; q++) R.step(G, { act: q === 1 }); if (!G.got || G.fish !== (1 << L.fish.length) - 1) return { G, fail: '沒拿到 ' + G.fish, log };
    const b = plan(G, (x, y) => x === L.start.tx && y === L.start.ty, o); after = p.length + 1; if (!b) { last = { G, fail: '回不去', log }; continue; } log.push(...follow(G, b)); for (let q = 0; q < 30 && !G.over; q++) R.step(G, { dy: L.start.y > G.P.y ? 1 : -1 }); return { G, log, fail: G.over ? '' : '沒有過關' };
  } return last;
}
// 小貓巡邏一圈幾秒
function periods(id, diff, second) { const L = R.getLevel(id), G = R.newGame(L, { diff }); if (second) { G.got = true; R.resetGuards(G); } G.P.x = G.P.y = -9999; return G.guards.map(g => { const marks = []; let last = -1; for (let i = 0; i < 60 * 60 && marks.length < 4; i++) { R.stepGuard(G, g, R.STEP); if (g.n === 1 % g.path.length && last !== g.n) marks.push(i); last = g.n; } return (marks[3] - marks[2]) / 60; }); }
// 夢遊關：先清最近的，手上滿了就去玩具箱
function solveWalk(id, diff) {
  const L = R.getLevel(id), G = R.newGame(L, { diff }), P = G.P; let path = null, key = '', idle = 0; for (let n = 0; n < 60 * 400 && !G.over; n++) {
    const A = R.aheadOf(G), K = G.king; let to = null; const next = A.find(a => a.k !== 'toy' || P.bag.length < 2), box = () => L.boxes.slice().sort((a, b) => R.dist(a, P) - R.dist(b, P))[0]; if (P.bag.length >= 2 && !(next && next.k !== 'toy' && next.d < 400)) to = { ...box(), k: 'box' }; else if (next) { const o = next.k === 'toy' ? G.toys[next.i] : next.k === 'moon' ? { x: L.moons[next.i].x, y: L.moons[next.i].y + 20 } : L.candles[next.i]; to = { x: o.x, y: o.y, k: next.k, i: next.i }; } else if (P.bag.length) to = { ...box(), k: 'box' };
    const inp = {}; if (to) { const a = R.actionOf(G); if (a && a.k === to.k && a.i === to.i && n % 6 === 0) inp.act = true; const k = to.k + to.i + (Math.floor(n / 20)); if (k !== key) { key = k; const T = R.nearFree(L, to.x, to.y); path = R.findPath(L, P.x, P.y, to.k === 'toy' ? to.x : mid(T[0]), to.k === 'toy' ? to.y : mid(T[1])); } if (path && path.length) { const q = path[0], dx = q.x - P.x, dy = q.y - P.y, d = Math.hypot(dx, dy); if (d < 6) path.shift(); else { inp.dx = dx / d; inp.dy = dy / d; } } const kd = Math.hypot(P.x - K.x, P.y - K.y); inp.run = kd > 300; if (kd < 95) { inp.dx = (P.x - K.x) / kd + (inp.dx || 0) * 0.7; inp.dy = (P.y - K.y) / kd + (inp.dy || 0) * 0.7; } }
    if (process.env.DBG && n % 60 === 0) console.log(n / 60, to && to.k, to && to.i, path && path.length, inp, (P.x / TS).toFixed(1), (P.y / TS).toFixed(1), P.bag.length, A.slice(0, 3).map(a => a.k + a.i + ":" + Math.round(a.d)).join(" ")); R.step(G, inp); } return G;
}
// 早走或晚走幾格（一格 1/60 秒）也不會被看到：量一關有多寬鬆
function roomy(id, diff) { let best = 0; for (const s of [11, 22, 33, 44, 55, 66]) { const r = solve(id, diff, { slack: s, tries: 5 }); if (r.fail) break; best = s; } return best; }
module.exports = { R, roomy, solve, solveWalk, periods, copy, plan, follow };
if (require.main === module) { const only = process.argv[2]; for (const l of R.LEVELS) { if (only && l.id !== only) continue; for (const d of Object.keys(R.DIFFS)) { const t = Date.now(); if (l.walk) { const G = solveWalk(l.id, d); console.log(l.id, d, G.over ? '過關' : '沒過', '碰到', G.king.bumps, '走回去', G.king.backs, G.t.toFixed(0) + '秒'); continue; } const r = solve(l.id, d); console.log(l.id, d, r.fail || '過關', '被看到', r.G.seen, '印章', r.G.stamps, r.G.t.toFixed(0) + '秒', r.log.join(' '), '｜一圈', periods(l.id, d).map(v => v.toFixed(1)).join('/'), periods(l.id, d, 1).map(v => v.toFixed(1)).join('/'), '｜寬鬆 ±' + (roomy(l.id, d) / 60).toFixed(2) + '秒', (Date.now() - t) + 'ms'); } } }
