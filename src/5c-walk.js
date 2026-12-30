// ============================================================
//  夢遊關：月貓王閉著眼睛一直走，維維搶在前面把路弄好
//  路上的玩具要收走（一次最多拿兩個，放進玩具箱），月光和燭光會照到眼睛
//  碰到一樣就少一格「睡得多熟」。四格都沒了，牠走回這一段的開頭
// ============================================================
const KING = { r: 40, touch: 50, max: 4, heal: 14, bag: 2, back: 230 };
function startWalk(G) {
  const L = G.L, w = L.walk; G.king = { x: w[0].x, y: w[0].y, n: 1, sec: 0, sleep: KING.max, heal: 0, st: 'wait', t: 5, face: 'right', walk: 0, stir: 0, inv: 0, bumps: 0, backs: 0, why: '' }; G.toys = L.toys.map(t => ({ ...t, st: 'on' })); G.hit = {};
}
// 從現在的位置沿著路走，前面有什麼（畫面的提醒和自動玩家都用）：回傳 [{ k, i, d }]，d 是還要走多遠
function aheadOf(G) {
  const L = G.L, K = G.king, pts = [{ x: K.x, y: K.y }, ...L.walk.slice(K.n)], out = [], seen = {}; let d = 0; const put = (k, i, dd) => { if (!seen[k + i]) { seen[k + i] = 1; out.push({ k, i, d: dd }); } };
  for (let s = 0; s + 1 < pts.length; s++) { const a = pts[s], b = pts[s + 1], n = dist(a, b); for (let q = 0; q <= n; q += 16) { const x = a.x + (b.x - a.x) * q / (n || 1), y = a.y + (b.y - a.y) * q / (n || 1); G.toys.forEach((t, i) => { if (t.st === 'on' && Math.hypot(t.x - x, t.y - y) < KING.r) put('toy', i, d + q); }); L.moons.forEach((m, i) => { if (G.moon[i] && !G.hit['m' + i] && inPoly(m.p, x, y)) put('moon', i, d + q); }); L.candles.forEach((c, i) => { if (G.fire[i] && !G.hit['c' + i] && candleHits(L, c, x, y)) put('fire', i, d + q); }); } d += n; } return out.sort((a, b) => a.d - b.d);
}
function stir(G, why, x, y) {
  const K = G.king; if (K.inv > 0 || K.st === 'back' || K.st === 'bed') return; K.sleep--; K.bumps++; K.heal = 0; K.inv = 1.6; K.why = why; note(G, 'stir', { why, x, y, left: K.sleep }); K.st = 'bump'; K.t = 1.1;
  if (K.sleep <= 0) { K.st = 'back'; K.t = 1.6; K.backs++; K.go = null; note(G, 'wakeup', { x: K.x, y: K.y }); }
}
// 走回這一段的開頭：這一段的玩具和月光都變回來
function resetSec(G) {
  const L = G.L, K = G.king, P = G.P; G.toys.forEach((t, i) => { if (t.sec >= K.sec) t.st = 'on'; }); P.bag = P.bag.filter(i => G.toys[i].sec < K.sec); L.moons.forEach((m, i) => { if (m.sec >= K.sec) { G.moon[i] = m.open; delete G.hit['m' + i]; } }); L.candles.forEach((c, i) => { if (c.sec >= K.sec) { G.fire[i] = true; delete G.hit['c' + i]; } });
}
function stepWalk(G, dt) {
  const L = G.L, K = G.king, P = G.P; K.inv = Math.max(0, K.inv - dt); K.mv = false;
  // 拿玩具、放進玩具箱
  G.toys.forEach((t, i) => { if (t.st === 'on' && P.bag.length < KING.bag && Math.hypot(t.x - P.x, t.y - P.y) < 46) { t.st = 'bag'; P.bag.push(i); note(G, 'pick', { x: t.x, y: t.y, k: t.k }); } else if (t.st === 'on' && P.bag.length >= KING.bag && Math.hypot(t.x - P.x, t.y - P.y) < 40 && !(G.fullT > 0)) { G.fullT = 1.5; note(G, 'full', { x: P.x, y: P.y }); } }); G.fullT = (G.fullT || 0) - dt;
  if (P.bag.length) for (const b of L.boxes) if (Math.hypot(b.x - P.x, b.y - P.y) < 96) { P.bag.forEach(i => { G.toys[i].st = 'in'; }); note(G, 'drop', { x: b.x, y: b.y - 20, n: P.bag.length }); P.bag = []; break; }
  if (K.st === 'bed') { K.t += dt; if (K.t > 2.4 && !G.got) { G.got = true; note(G, 'take', { x: L.bed.x, y: L.bed.y }); } if (K.t > 4.2) finish(G, (K.bumps ? 0 : 2) | (K.backs ? 0 : 4)); return; }
  if (K.st === 'wait') { K.t -= dt; if (K.t <= 0) K.st = 'walk'; return; } if (K.st === 'bump') { K.t -= dt; if (K.t <= 0) K.st = 'walk'; return; }
  if (K.st === 'back') { if (K.t > 0) { K.t -= dt; return; } if (!K.go) { let s = L.walk.findIndex(q => q.sec === K.sec); K.home = s; K.go = findPath(L, K.x, K.y, L.walk[s].x, L.walk[s].y) || []; K.gi = 0; } const p = K.go[K.gi]; if (!p) { K.st = 'wait'; K.t = 3; K.sleep = KING.max; K.n = Math.min(K.home + 1, L.walk.length - 1); K.inv = 1; resetSec(G); note(G, 'again', { x: K.x, y: K.y }); return; } const d = dist(K, p), s = Math.min(d, KING.back * dt); if (d < 2) { K.gi++; return; } K.face = faceOf(Math.atan2(p.y - K.y, p.x - K.x)); K.x += (p.x - K.x) / d * s; K.y += (p.y - K.y) / d * s; K.mv = true; K.walk += s; return; }
  if (K.sleep < KING.max && (K.heal += dt) >= KING.heal) { K.heal = 0; K.sleep++; note(G, 'deeper', { x: K.x, y: K.y }); }
  // 走路
  const p = L.walk[K.n], d = dist(K, p), s = Math.min(d, G.D.king * dt); if (d > 0.5) { K.face = faceOf(Math.atan2(p.y - K.y, p.x - K.x)); K.x += (p.x - K.x) / d * s; K.y += (p.y - K.y) / d * s; K.mv = true; K.walk += s; }
  if (d - s < 0.5) { K.sec = Math.max(K.sec, p.sec); if (K.n + 1 >= L.walk.length) { K.st = 'bed'; K.t = 0; K.x = L.bed.x; K.y = L.bed.y; P.bag = []; note(G, 'bed', { x: K.x, y: K.y }); return; } K.n++; if (L.walk[K.n].sec > K.sec) { K.sec = L.walk[K.n].sec; note(G, 'sec', { n: K.sec }); } }
  // 碰到東西
  G.toys.forEach((t, i) => { if (t.st === 'on' && Math.hypot(t.x - K.x, t.y - K.y) < KING.r) { t.st = 'hit'; note(G, 'kick', { x: t.x, y: t.y, k: t.k }); stir(G, 'toy', t.x, t.y); } });
  L.moons.forEach((m, i) => { if (G.moon[i] && !G.hit['m' + i] && inPoly(m.p, K.x, K.y)) { G.hit['m' + i] = 1; stir(G, 'light', K.x, K.y); } }); L.candles.forEach((c, i) => { if (G.fire[i] && !G.hit['c' + i] && candleHits(L, c, K.x, K.y)) { G.hit['c' + i] = 1; stir(G, 'light', K.x, K.y); } });
  // 維維太靠近，或在旁邊跑步
  const pd = Math.hypot(P.x - K.x, P.y - K.y); if (P.hide < 0 && pd < KING.touch && K.inv <= 0) { stir(G, 'you', P.x, P.y); const a = Math.atan2(P.y - K.y, P.x - K.x); for (let i = 0; i < 8; i++) moveBody(L, P, Math.cos(a) * 9, Math.sin(a) * 9); }
  if (P.run && pd < PV.noise) { K.stir += dt; if (K.stir > 0.25 && !K.murmur) { K.murmur = 1; note(G, 'murmur', { x: K.x, y: K.y }); } if (K.stir > 1.3) { K.stir = 0; K.murmur = 0; stir(G, 'loud', K.x, K.y); } } else { K.stir = Math.max(0, K.stir - dt * 0.6); if (!K.stir) K.murmur = 0; }
}
