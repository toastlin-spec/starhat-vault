// ============================================================
//  夢遊關：月貓王閉著眼睛一直走，維維搶在前面把路弄好
//  路上的玩具要收走（一次最多拿兩個，放進玩具箱），月光和燭光會照到眼睛
//  第二層：關著的門會撞到，要搶先打開；鬧鐘按掉以後過一陣子又會響，隨時可以再按一次
//  第三層：水灘要擦乾（蹲下來擦一下），一直流水的地方擦不乾，要去籃子拿踏墊來鋪
//  碰到一樣就少一格「睡得多熟」。四格都沒了，牠走回這一段的開頭
// ============================================================
const KING = { r: 40, touch: 50, max: 4, heal: 14, bag: 2, back: 230, snooze: 900, wipe: 0.7, mats: 2, book: 44 };
const snoozeOf = G => KING.snooze / G.D.king;                                // 按掉以後安靜幾秒（月貓王走 900 點那麼久）
const atDoor = (o, x, y) => Math.abs(x - o.cx) < o.w / 2 + 10 && Math.abs(y - o.cy) < o.h / 2 + 34;
function startWalk(G) {
  const L = G.L, w = L.walk; G.king = { x: w[0].x, y: w[0].y, n: 1, sec: 0, sleep: KING.max, heal: 0, st: 'wait', t: 5, face: 'right', walk: 0, stir: 0, inv: 0, bumps: 0, backs: 0, why: '', pick: {}, path: [] }; reroute(G); G.toys = L.toys.map(t => ({ ...t, st: 'on' })); G.hit = {};
}
// ---------- 岔路：放了小魚乾的那一邊比較香。走進去以後（pick）就不能再改 ----------
const forkOpen = (G, f) => !!G.king && G.king.pick[f] == null && !['back', 'bed', 'toss', 'sing'].includes(G.king.st);
const smellOf = (G, f) => { const p = G.L.plates.find(p => p.f === f && G.plate[p.i]); return p ? p.o : 0; };
function reroute(G) { const K = G.king, L = G.L, sm = {}; K.path = L.walk.filter(q => { if (q.f == null) return true; if (sm[q.f] == null) sm[q.f] = K.pick[q.f] != null ? K.pick[q.f] : smellOf(G, q.f); return q.o === sm[q.f]; }); }
const atShelf = (o, x, y) => x > o.r.x - 24 && x < o.r.x + o.r.w + 24 && y > o.r.y - 14 && y < o.r.y + o.r.h + 24;
// 從現在的位置沿著路走，前面有什麼（畫面的提醒和自動玩家都用）：回傳 [{ k, i, d }]，d 是還要走多遠
function aheadOf(G) {
  const L = G.L, K = G.king, beams = L.d.clouds ? beamsOf(L, G.moon, G.mir) : G.beams, pts = [{ x: K.x, y: K.y }, ...K.path.slice(K.n)], out = [], seen = {}; let d = 0, node = null; const put = (k, i, dd) => { if (!seen[k + i]) { seen[k + i] = 1; out.push({ k, i, d: dd, f: node.f, o: node.o }); } };
  for (let s = 0; s + 1 < pts.length; s++) { const a = pts[s], b = node = pts[s + 1], n = dist(a, b); for (let q = 0; q <= n; q += 16) { const x = a.x + (b.x - a.x) * q / (n || 1), y = a.y + (b.y - a.y) * q / (n || 1); G.toys.forEach((t, i) => { if (t.st === 'on' && Math.hypot(t.x - x, t.y - y) < KING.r) put('toy', i, d + q); }); L.moons.forEach((m, i) => { if (G.moon[i] && !G.hit['m' + i] && inPoly(m.p, x, y)) put('moon', i, d + q); }); L.candles.forEach((c, i) => { if (G.fire[i] && !G.hit['c' + i] && candleHits(L, c, x, y)) put('fire', i, d + q); });
    L.doors.forEach((o, i) => { if (!G.doors[i] && atDoor(o, x, y)) put('door', i, d + q); }); L.alarms.forEach((o, i) => { if (!G.hit['a' + i] && Math.hypot(o.x - x, o.y - y) < o.r && G.snooze[i] - 1 < (d + q) / G.D.king) put('alarm', i, d + q); }); L.puds.forEach((o, i) => { if (!G.pud[i] && !G.hit['w' + i] && inBox(o, x, y)) put('wipe', i, d + q); }); L.slips.forEach((o, i) => { if (!G.slip[i] && !G.hit['s' + i] && inBox(o, x, y)) put('mat', i, d + q); });
    beams.forEach(m => { if (!G.hit['b' + m.m] && inPoly(m.p, x, y)) put('beam', m.m, d + q); }); L.towers.forEach((o, i) => { if (!G.hit['t' + i] && Math.hypot(o.x - x, o.y - y) < KING.book) put('tower', i, d + q); }); L.shelves.forEach((o, i) => { if (!G.hit['h' + i] && atShelf(o, x, y)) put('shelf', i, d + q); }); } d += n; } return out.sort((a, b) => a.d - b.d);
}
function stir(G, why, x, y) {
  const K = G.king; if (K.inv > 0 || ['back', 'bed', 'toss', 'sing'].includes(K.st)) return; K.sleep--; K.bumps++; K.heal = 0; K.inv = 1.6; K.why = why; note(G, 'stir', { why, x, y, left: K.sleep }); K.st = 'bump'; K.t = 1.1;
  if (K.sleep <= 0) { K.st = 'back'; K.t = 1.6; K.backs++; K.go = null; note(G, 'wakeup', { x: K.x, y: K.y }); }
}
// 走回這一段的開頭：這一段的玩具和月光都變回來
function resetSec(G) {
  const L = G.L, K = G.king, P = G.P; G.toys.forEach((t, i) => { if (t.sec >= K.sec) t.st = 'on'; }); P.bag = P.bag.filter(i => G.toys[i].sec < K.sec); L.moons.forEach((m, i) => { if (m.sec >= K.sec) { G.moon[i] = m.open; delete G.hit['m' + i]; } }); L.candles.forEach((c, i) => { if (c.sec >= K.sec) { G.fire[i] = true; delete G.hit['c' + i]; } });
  L.doors.forEach((o, i) => { if (o.sec >= K.sec) G.doors[i] = false; }); L.alarms.forEach((o, i) => { if (o.sec >= K.sec) { G.snooze[i] = 0; delete G.hit['a' + i]; } }); L.puds.forEach((o, i) => { if (o.sec >= K.sec) { G.pud[i] = false; delete G.hit['w' + i]; } }); L.slips.forEach((o, i) => { if (o.sec >= K.sec) { G.slip[i] = false; delete G.hit['s' + i]; } });
  L.mirrors.forEach((o, i) => { if (o.sec >= K.sec) { G.mir[i] = o.to; delete G.hit['b' + i]; } }); L.towers.forEach((o, i) => { if (o.sec >= K.sec) delete G.hit['t' + i]; }); L.rails.forEach((o, i) => { if (o.sec >= K.sec) { delete G.hit['h' + i]; if (G.sh[i] !== o.s) pushShelf(G, i, 1); } }); L.plates.forEach((o, i) => { if (o.sec >= K.sec) { G.plate[i] = 0; delete K.pick[o.f]; } }); relight(G); reroute(G);
}
// ---------- 最後一關：到了床上還是睡不著，到床邊唱搖籃曲 ----------
// 音符從維維飄到月貓王頭上，到的時候再按一下。沒按準、沒有按，也會慢慢累積，所以一定唱得完
const canSing = G => !!G.king && G.king.st === 'toss' && !G.P.form;
function startSong(G) { const P = G.P, K = G.king; P.mv = false; P.sing = { t: 0, n: 0, k: 0, last: 0 }; K.st = 'sing'; P.ang = Math.atan2(K.y - P.y, K.x - P.x); P.face = faceOf(P.ang); note(G, 'sing', { x: P.x, y: P.y }); speak(G, '圈圈縮到剛剛好，就按{act}咕！唱錯也沒關係。', 7); }
function endNote(G, good) { const q = G.P.sing, K = G.king; q.n++; q.t = 0; q.k = Math.min(G.L.d.song, q.k + (good ? 1 : SONG.miss)); q.last = good ? 1 : -1; note(G, 'note', { good, n: q.n, sum: q.k, x: K.x, y: K.y }); if (q.k >= G.L.d.song - 1e-6) { G.P.sing = null; K.st = 'bed'; K.t = 0; note(G, 'bed', { x: K.x, y: K.y }); } }
function singNote(G) { const q = G.P.sing; if (!q || q.t < SONG.early) return; endNote(G, Math.abs(q.t - SONG.beat) < G.D.sing); }
function stepSong(G, dt) { const q = G.P.sing; if (!q) return; q.t += dt; if (q.t > SONG.beat + G.D.sing) endNote(G, false); }
function stepWalk(G, dt) {
  let L = G.L; const K = G.king, P = G.P; K.inv = Math.max(0, K.inv - dt); K.mv = false; G.snooze.forEach((s, i) => { if (s > 0 && (G.snooze[i] = Math.max(0, s - dt)) === 0) note(G, 'ring', { i, x: L.alarms[i].x, y: L.alarms[i].y }); });
  // 拿玩具、放進玩具箱
  G.toys.forEach((t, i) => { if (t.st === 'on' && P.bag.length < KING.bag && Math.hypot(t.x - P.x, t.y - P.y) < 46) { t.st = 'bag'; P.bag.push(i); note(G, 'pick', { x: t.x, y: t.y, k: t.k }); } else if (t.st === 'on' && P.bag.length >= KING.bag && Math.hypot(t.x - P.x, t.y - P.y) < 40 && !(G.fullT > 0)) { G.fullT = 1.5; note(G, 'full', { x: P.x, y: P.y }); } }); G.fullT = (G.fullT || 0) - dt;
  if (P.bag.length) for (const b of L.boxes) if (Math.hypot(b.x - P.x, b.y - P.y) < 96) { P.bag.forEach(i => { G.toys[i].st = 'in'; }); note(G, 'drop', { x: b.x, y: b.y - 20, n: P.bag.length }); P.bag = []; break; }
  if (K.st === 'toss') { K.t += dt; return; } if (K.st === 'sing') { stepSong(G, dt); return; }
  if (K.st === 'bed') { K.t += dt; if (K.t > 2.4 && !G.got) { G.got = true; note(G, 'take', { x: L.bed.x, y: L.bed.y }); } if (K.t > 4.2) finish(G, (K.bumps ? 0 : 2) | (K.backs ? 0 : 4)); return; }
  if (K.st === 'wait') { K.t -= dt; if (K.t <= 0) K.st = 'walk'; return; } if (K.st === 'bump') { K.t -= dt; if (K.t <= 0) K.st = 'walk'; return; }
  if (K.st === 'back') { if (K.t > 0) { K.t -= dt; return; } if (!K.go) { let s = K.path.findIndex(q => q.sec === K.sec); K.home = s; K.go = findPath(L, K.x, K.y, K.path[s].x, K.path[s].y) || []; K.gi = 0; } const p = K.go[K.gi]; if (!p) { K.st = 'wait'; K.t = 3; K.sleep = KING.max; K.inv = 1; resetSec(G); K.n = Math.min(K.home + 1, K.path.length - 1); note(G, 'again', { x: K.x, y: K.y }); return; } const d = dist(K, p), s = Math.min(d, KING.back * dt); if (d < 2) { K.gi++; return; } K.face = faceOf(Math.atan2(p.y - K.y, p.x - K.x)); K.x += (p.x - K.x) / d * s; K.y += (p.y - K.y) / d * s; K.mv = true; K.walk += s; return; }
  if (K.sleep < KING.max && (K.heal += dt) >= KING.heal) { K.heal = 0; K.sleep++; note(G, 'deeper', { x: K.x, y: K.y }); }
  // 走路
  const p = K.path[K.n], d = dist(K, p), s = Math.min(d, G.D.king * dt); if (d > 0.5) { K.face = faceOf(Math.atan2(p.y - K.y, p.x - K.x)); K.x += (p.x - K.x) / d * s; K.y += (p.y - K.y) / d * s; K.mv = true; K.walk += s; }
  if (d - s < 0.5) { K.sec = Math.max(K.sec, p.sec); if (K.n + 1 >= K.path.length) { K.st = L.d.song ? 'toss' : 'bed'; K.t = 0; K.x = L.bed.x; K.y = L.bed.y; P.bag = []; note(G, L.d.song ? 'toss' : 'bed', { x: K.x, y: K.y }); if (L.d.song) speak(G, '牠翻來翻去，還是睡不著……維維，到床邊唱媽媽教你的搖籃曲咕！', 7); return; } K.n++; const q = K.path[K.n]; if (q.sec > K.sec) { K.sec = q.sec; note(G, 'sec', { n: K.sec }); } if (q.f != null && K.pick[q.f] == null) { K.pick[q.f] = q.o; const s = L.plates.find(o => o.f === q.f && o.o === q.o); if (s && G.plate[s.i]) note(G, 'smell', { x: K.x, y: K.y }); } }
  // 走到盤子旁邊，小魚乾就吃掉了（還是閉著眼睛）
  L.plates.forEach((o, i) => { if (G.plate[i] && K.pick[o.f] != null && Math.hypot(o.x - K.x, o.y - K.y) < 84) { G.plate[i] = 0; note(G, 'nibble', { x: o.x, y: o.y }); } });
  // 碰到東西
  G.toys.forEach((t, i) => { if (t.st === 'on' && Math.hypot(t.x - K.x, t.y - K.y) < KING.r) { t.st = 'hit'; note(G, 'kick', { x: t.x, y: t.y, k: t.k }); stir(G, 'toy', t.x, t.y); } });
  L.moons.forEach((m, i) => { if (moonOn(G, i) && !G.hit['m' + i] && inPoly(m.p, K.x, K.y)) { G.hit['m' + i] = 1; stir(G, 'light', K.x, K.y); } }); L.candles.forEach((c, i) => { if (G.fire[i] && !G.hit['c' + i] && candleHits(L, c, K.x, K.y)) { G.hit['c' + i] = 1; stir(G, 'light', K.x, K.y); } });
  L.doors.forEach((o, i) => { if (!G.doors[i] && atDoor(o, K.x, K.y)) { G.doors[i] = true; note(G, 'bang', { x: o.cx, y: o.cy }); stir(G, 'door', o.cx, o.cy); } }); L.alarms.forEach((o, i) => { if (!G.snooze[i] && !G.hit['a' + i] && Math.hypot(o.x - K.x, o.y - K.y) < o.r) { G.hit['a' + i] = 1; stir(G, 'ring', o.x, o.y); } });
  L.puds.forEach((o, i) => { if (!G.pud[i] && !G.hit['w' + i] && inBox(o, K.x, K.y)) { G.hit['w' + i] = 1; note(G, 'splash', { x: K.x, y: K.y, big: 1 }); stir(G, 'wet', K.x, K.y); } }); L.slips.forEach((o, i) => { if (!G.slip[i] && !G.hit['s' + i] && inBox(o, K.x, K.y)) { G.hit['s' + i] = 1; note(G, 'splash', { x: K.x, y: K.y, big: 1 }); stir(G, 'slip', K.x, K.y); } });
  for (const b of G.beams) if (!G.hit['b' + b.m] && inPoly(b.p, K.x, K.y)) { G.hit['b' + b.m] = 1; stir(G, 'light', K.x, K.y); } L.towers.forEach((o, i) => { if (!G.hit['t' + i] && Math.hypot(o.x - K.x, o.y - K.y) < KING.book) { G.hit['t' + i] = 1; note(G, 'topple', { i, x: o.x, y: o.y }); stir(G, 'book', o.x, o.y); } });
  for (const o of L.shelves) if (!G.hit['h' + o.i] && atShelf(o, K.x, K.y)) { G.hit['h' + o.i] = 1; note(G, 'bang', { x: o.cx, y: o.cy }); stir(G, 'shelf', o.cx, o.cy); pushShelf(G, o.i, 1); } L = G.L;
  // 維維太靠近，或在旁邊跑步
  const pd = Math.hypot(P.x - K.x, P.y - K.y); if (P.hide < 0 && pd < KING.touch && K.inv <= 0) { stir(G, 'you', P.x, P.y); const a = Math.atan2(P.y - K.y, P.x - K.x); for (let i = 0; i < 8; i++) moveBody(L, P, Math.cos(a) * 9, Math.sin(a) * 9, G); }
  // 跑步的聲音慢慢加，踩到鈴鐺地毯一次加很多（jingle）。滿了就吵到牠
  if (P.run && pd < PV.noise) K.stir += dt; else if (K.stir <= 1.3) K.stir = Math.max(0, K.stir - dt * 0.6); if (!K.stir) K.murmur = 0; else if (K.stir > 0.25 && !K.murmur) { K.murmur = 1; note(G, 'murmur', { x: K.x, y: K.y }); } if (K.stir > 1.3) { K.stir = 0; K.murmur = 0; stir(G, 'loud', K.x, K.y); }
}
