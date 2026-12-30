// ============================================================
//  守衛小貓：巡邏 → 看到了（？慢慢滿）→ 追（！）→ 找不到就放棄 → 回去巡邏
//  st：patrol 巡邏、hear 聽到聲音、goto 去找毛線球或咕咕、play 在玩、chase 追、lost 找不到、sniff 在衣櫃前聞聞、back 走回去
// ============================================================
const newGuard = (r, p) => ({ i: r.i, k: r.k, x: p[0].x, y: p[0].y, a: p[0].look != null ? p[0].look : Math.atan2(p[1 % p.length].y - p[0].y, p[1 % p.length].x - p[0].x), n: 1 % p.length, w: 0, st: 'patrol', t: 0, m: 0, path: p, go: null, goT: 0, last: null, lost: 0, see: false, mv: false, walk: r.i * 7, bait: '', hearN: 0, aim: 0, peek: 0 });
const resetGuards = G => { G.guards = G.L.guards.map(r => newGuard(r, G.got ? r.path2 : r.path)); };
// 拿到寶物：小貓換路線，自己走過去
function swapGuards(G) { G.guards.forEach((g, i) => { g.path = G.L.guards[i].path2; g.n = 0; if (g.st === 'patrol' || g.st === 'hear') { g.st = 'back'; g.go = null; } }); note(G, 'swap'); }
const turnTo = (g, a, v) => { const d = angTo(g.a, a); g.a += clamp(d, -v, v); return Math.abs(d) <= v + 0.02; };
// 往一個點走。轉頭轉到差不多才開始走。到了回傳 true
function walkTo(g, x, y, v, dt, turn = CAT.turn) {
  const dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy); if (d < 1.5) return true; const a = Math.atan2(dy, dx); turnTo(g, a, turn * dt); if (Math.abs(angTo(g.a, a)) > 0.5) return false; const s = Math.min(d, v * dt); g.x += dx / d * s; g.y += dy / d * s; g.mv = true; g.walk += s; return d - s < 1.5;
}
// 沿著找好的路走到目標；目標換了或過了一會兒就重新找
function goTo(G, g, x, y, v, dt, every = 0.3) {
  g.goT -= dt; if (!g.go || g.goT <= 0 && every || g.gx !== x || g.gy !== y) { if (!g.go || g.goT <= 0) { g.go = clear(G.L.fat, g, { x, y }) ? [{ x, y }] : findPath(G.L, g.x, g.y, x, y) || []; g.goT = every; g.gx = x; g.gy = y; g.gi = 0; } }
  const p = g.go[g.gi]; if (!p) return true; if (walkTo(g, p.x, p.y, v, dt, 9)) g.gi++; return g.gi >= g.go.length;
}
function makeNoise(G, x, y, r) { for (const g of G.guards) { const d = Math.hypot(g.x - x, g.y - y); if (d > r || !['patrol', 'back', 'hear', 'lost'].includes(g.st)) continue; if (g.st !== 'hear') { g.st = 'hear'; g.hearN = 0; note(G, 'hear', { i: g.i, x: g.x, y: g.y }); } g.t = 1.5; g.hearN++; g.aim = Math.atan2(y - g.y, x - g.x); g.hx = x; g.hy = y; } }
// 毛線球落地：附近走得過去的小貓都跑來玩
function lure(G, b, r) { for (const g of G.guards) { if (dist(g, b) > r || g.st === 'play' || g.bait === 'owl' || g.st === 'chase' && !G.D.bait) continue; const p = findPath(G.L, g.x, g.y, b.x, b.y); if (!p || p.len > 10) continue; g.st = 'goto'; g.bait = 'yarn'; g.go = null; g.m = 0; note(G, 'want', { i: g.i, x: g.x, y: g.y }); } }
const hidden = P => P.hide >= 0 || P.form === 'vase' && P.still > 0.12;
function stepGuard(G, g, dt) {
  const P = G.P, D = G.D, v = CAT.walk * D.walk, d = Math.hypot(P.x - g.x, P.y - g.y); g.mv = false; const free = !hidden(P); g.see = free && canSee(G, g, P.x, P.y);
  // 撞到小貓，牠當然會發現
  if (free && d < CAT.bump && g.st !== 'chase') { g.m += dt * 3; g.aim = Math.atan2(P.y - g.y, P.x - g.x); g.peek = 0.6; }
  if (g.st !== 'chase') {
    if (g.see) { if (g.m <= 0) { note(G, 'see', { i: g.i, x: g.x, y: g.y }); G.seen++; } g.m += dt / D.see * (d < 90 ? 2 : 1); g.aim = Math.atan2(P.y - g.y, P.x - g.x); g.peek = 0.7; } else { g.m = Math.max(0, g.m - dt * 0.5); g.peek = Math.max(0, g.peek - dt); }
    if (g.m >= 1) { g.st = 'chase'; g.m = 1; g.lost = 0; g.last = { x: P.x, y: P.y }; g.go = null; g.bait = ''; g.t = 0.35; note(G, 'alert', { i: g.i, x: g.x, y: g.y }); return; }
    if (g.peek > 0) { turnTo(g, g.aim, 2.4 * dt); return; }                         // 停下來，歪著頭看
  }
  if (g.st === 'patrol') {
    const p = g.path[g.n]; if (g.w > 0) { g.w -= dt; if (p.look != null) turnTo(g, p.look, CAT.turn * dt); if (g.w <= 0) g.n = (g.n + 1) % g.path.length; return; } if (walkTo(g, p.x, p.y, v, dt)) { if (p.wait > 0) g.w = p.wait; else g.n = (g.n + 1) % g.path.length; }
  } else if (g.st === 'hear') {
    g.t -= dt; if (g.hearN >= 4) { if (goTo(G, g, g.hx, g.hy, v * 1.1, dt)) g.hearN = 1; else g.t = Math.max(g.t, 0.8); } else turnTo(g, g.aim, 5 * dt); if (g.t <= 0) goBack(g);
  } else if (g.st === 'goto') {
    const b = g.bait === 'owl' ? G.owl : G.ball; if (!b) { goBack(g); return; } const near = g.bait === 'owl' ? 52 : 42; if (Math.hypot(b.x - g.x, b.y - g.y) < near && clear(G.L.walls, g, b) || goTo(G, g, b.x, b.y, CAT.hurry * D.walk, dt, 0.5)) { g.st = 'play'; if (!b.on) { b.on = true; b.left = g.bait === 'owl' ? 7 : SPELLS.yarn.play; } note(G, 'play', { i: g.i, x: g.x, y: g.y }); }
  } else if (g.st === 'play') {
    const b = g.bait === 'owl' ? G.owl : G.ball; if (!b) { note(G, 'bored', { i: g.i, x: g.x, y: g.y }); goBack(g); return; } turnTo(g, Math.atan2(b.y - g.y, b.x - g.x), 5 * dt);
  } else if (g.st === 'chase') {
    if (g.t > 0) { g.t -= dt; turnTo(g, Math.atan2(P.y - g.y, P.x - g.x), 9 * dt); if (g.see) g.last = { x: P.x, y: P.y }; return; }                // 先「！」一下再追
    if (P.hide >= 0) { const h = G.L.hides[P.hide]; g.st = 'sniff'; g.go = null; g.t = 2; g.sx = clamp(g.x, h.x - 40, h.x + 40); g.sy = h.y + 26; g.sy = freeAt(G.L, g.sx, g.sy) ? g.sy : h.y + 10; return; }
    if (g.see || free && d < 70 && clear(G.L.opaque, g, P)) { g.last = { x: P.x, y: P.y }; g.lost = 0; } else g.lost += dt;
    if (free && d < CAT.grab && clear(G.L.walls, g, P)) { catchUp(G, g); return; } if (g.lost > CAT.give) { g.st = 'lost'; g.t = 1.3; g.m = 0; g.go = null; note(G, 'lost', { i: g.i, x: g.x, y: g.y }); return; }
    if (g.see && clear(G.L.fat, g, P)) { g.go = null; const a = Math.atan2(P.y - g.y, P.x - g.x), s = CAT.chase * D.chase * dt; turnTo(g, a, 9 * dt); if (Math.abs(angTo(g.a, a)) < 0.9) { const q = Math.min(s, d); g.x += (P.x - g.x) / d * q; g.y += (P.y - g.y) / d * q; g.mv = true; g.walk += q; } } else if (goTo(G, g, g.last.x, g.last.y, CAT.chase * D.chase, dt, 0.25)) g.a += Math.sin(g.lost * 5) * 2.6 * dt;
  } else if (g.st === 'sniff') {
    g.m = Math.max(0, g.m - dt * 0.6); if (P.hide < 0 && g.see) { g.st = 'chase'; g.t = 0; g.m = 1; g.go = null; return; } if (goTo(G, g, g.sx, g.sy, CAT.hurry, dt, 0.6)) { turnTo(g, -Math.PI / 2, 6 * dt); g.t -= dt; if (g.t <= 0) { note(G, 'lost', { i: g.i, x: g.x, y: g.y }); g.st = 'lost'; g.t = 0.6; g.m = 0; } }
  } else if (g.st === 'lost') { g.t -= dt; if (g.t <= 0) goBack(g); }
  else if (g.st === 'back') { const p = g.path[g.n]; if (goTo(G, g, p.x, p.y, v, dt, 0)) { g.st = 'patrol'; g.w = 0; } }
}
const goBack = g => { g.st = 'back'; g.go = null; g.bait = ''; g.m = 0; g.hearN = 0; };
