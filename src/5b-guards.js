// ============================================================
//  守衛小貓：巡邏 → 看到了（？慢慢滿）→ 追（！）→ 找不到就放棄 → 回去巡邏
//  胖胖貓：nap 睡覺 → 聽到聲音 yawn 打哈欠 → look 走去看一看 → back → nap
//  毛線貓大王（chief）：和毛線貓一樣，可是看得遠、走得慢。追人以前先吹哨子。玩毛線球只玩一下下
//  雙胞胎貓（pair）：兩隻背對背，phi 是現在該看的方向，一起慢慢轉。被引開的那一隻回來以後，還是跟另一隻背對背
//  st：patrol 巡邏、track 跟著濕腳印走、hear 聽到聲音、goto 去找毛線球或咕咕、play 在玩、chase 追、lost 找不到、sniff 在衣櫃前聞聞、back 走回去
// ============================================================
const newGuard = (r, p) => ({ i: r.i, k: r.k, x: p[0].x, y: p[0].y, a: p[0].look != null ? p[0].look : Math.atan2(p[1 % p.length].y - p[0].y, p[1 % p.length].x - p[0].x), n: 1 % p.length, w: 0, st: r.fat ? 'nap' : 'patrol', t: 0, poke: 0, m: 0, path: p, go: null, goT: 0, last: null, lost: 0, see: false, mv: false, walk: r.i * 7, bait: '', hearN: 0, aim: 0, peek: 0, ...(r.k === 'pair' ? pairAt(p[0], (p[0].look || 0) + r.side * Math.PI, r.spin) : r.k === 'stone' ? { st: 'scan', from: r.from, to: r.to, sw: 0, a: r.from } : {}) });
// 石像的頭現在轉到哪裡：從 from 掃到 to、停一下、再掃回來
const sweepAt = g => { const q = STONE.sweep + STONE.hold, k = g.sw % (q * 2), one = v => { v = clamp(v / STONE.sweep, 0, 1); return v * v * (3 - 2 * v); }; return g.from + (g.to - g.from) * (k < q ? one(k) : 1 - one(k - q)); };
const pairAt = (c, phi, spin) => ({ phi, spin, a: phi, x: c.x + Math.cos(phi) * PAIR.r, y: c.y + Math.sin(phi) * PAIR.r });
const resetGuards = G => { G.guards = G.L.guards.map(r => newGuard(r, G.got ? r.path2 : r.path)); };
// 拿到寶物：小貓換路線，自己走過去
function swapGuards(G) { G.guards.forEach((g, i) => { g.path = G.L.guards[i].path2; g.n = 0; if (['patrol', 'hear', 'nap', 'yawn', 'look', 'track'].includes(g.st)) { g.st = 'back'; g.go = null; } }); note(G, 'swap'); }
// 大叫一聲（石像）、吹哨子（毛線貓大王）：附近的小貓都跑到維維現在的地方看一看
function rally(G, g, r) { const P = G.P; for (const c of G.guards) { if (c === g || c.k === 'stone' || dist(c, g) > r) continue; if (c.k === 'fat') wakeFat(G, c, P.x, P.y); else if (['patrol', 'back', 'hear', 'lost', 'track'].includes(c.st)) { c.st = 'hear'; c.hearN = 4; c.hx = P.x; c.hy = P.y; c.aim = Math.atan2(P.y - c.y, P.x - c.x); c.t = 1.5; c.go = null; c.goT = 0; } } }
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
function wakeFat(G, g, x, y) { if (g.st === 'nap') { g.st = 'yawn'; g.t = FAT.yawn; note(G, 'yawn', { i: g.i, x: g.x, y: g.y }); } else if (['back', 'lost', 'look'].includes(g.st)) { g.st = 'look'; g.t = 0; g.go = null; } else if (g.st !== 'yawn') return; g.hx = x; g.hy = y; g.poke = 0; }
function makeNoise(G, x, y, r) { for (const g of G.guards) { const d = Math.hypot(g.x - x, g.y - y); if (g.k === 'fat') { if (d <= r) wakeFat(G, g, x, y); continue; } if (d > r || !['patrol', 'back', 'hear', 'lost'].includes(g.st)) continue; if (g.st !== 'hear') { g.st = 'hear'; g.hearN = 0; note(G, 'hear', { i: g.i, x: g.x, y: g.y }); } g.t = 1.5; g.hearN++; g.aim = Math.atan2(y - g.y, x - g.x); g.hx = x; g.hy = y; } }
// 毛線球落地：附近走得過去的小貓都跑來玩
function lure(G, b, r) { for (const g of G.guards) { if (g.k === 'fat' || g.k === 'stone' || dist(g, b) > r || g.st === 'play' || g.st === 'doze' || g.bait === 'twin' || g.bait === 'owl' || g.st === 'chase' && !G.D.bait) continue; const p = findPath(G.L, g.x, g.y, b.x, b.y); if (!p || p.len > 10) continue; g.st = 'goto'; g.bait = 'yarn'; g.go = null; g.m = 0; note(G, 'want', { i: g.i, x: g.x, y: g.y }); } }
// 看到濕腳印：從最近的那一個開始，一個一個跟到最新的
function spotPrint(G, g) { let b = null, bd = 1e9; for (const p of G.prints) { if (p.by >> g.i & 1) continue; const d = dist(p, g); if (d < bd && canSee(G, g, p.x, p.y)) { bd = d; b = p; } } if (!b) return false; g.st = 'track'; g.tn = b.n; g.t = 0.4; g.go = null; g.hearN = 0; note(G, 'track', { i: g.i, x: g.x, y: g.y }); return true; }
const hidden = P => P.hide >= 0 || P.mist > 0 || P.form === 'vase' && P.still > 0.12;
// 石像：左右掃。看到人就停下來盯著，看滿了叫一聲，附近的小貓都跑過去看
function stepStone(G, g, dt) {
  const P = G.P, D = G.D; g.mv = false; g.see = false; if (G.daz[g.i]) { if (g.st !== 'squint') { g.st = 'squint'; note(G, 'squint', { i: g.i, x: g.x, y: g.y }); } g.t = STONE.wake; g.m = g.peek = 0; g.sw += dt * D.walk; g.a = sweepAt(g); return; }
  if (g.st === 'squint') { g.sw += dt * D.walk; g.a = sweepAt(g); if ((g.t -= dt) <= 0) { g.st = 'scan'; note(G, 'stare', { i: g.i, x: g.x, y: g.y }); } return; } if (g.st === 'call') { if ((g.t -= dt) <= 0) g.st = 'scan'; return; }
  g.see = !hidden(P) && canSee(G, g, P.x, P.y); if (g.see) { if (g.m <= 0) { note(G, 'see', { i: g.i, x: g.x, y: g.y }); G.seen++; } g.m += dt / D.see; g.aim = Math.atan2(P.y - g.y, P.x - g.x); g.peek = 0.5; } else { g.m = Math.max(0, g.m - dt * 0.5); g.peek = Math.max(0, g.peek - dt); }
  if (g.m >= 1) { g.st = 'call'; g.t = STONE.call; g.m = g.peek = 0; note(G, 'call', { i: g.i, x: g.x, y: g.y }); rally(G, g, STONE.hear); return; }
  if (g.peek > 0) { turnTo(g, g.aim, 1.6 * dt); return; } g.sw += dt * D.walk; turnTo(g, sweepAt(g), 3 * dt);
}
function stepGuard(G, g, dt) {
  if (g.k === 'stone') { stepStone(G, g, dt); return; }
  const P = G.P, D = G.D, fat = g.k === 'fat', big = g.k === 'chief', v = CAT.walk * D.walk * (fat ? FAT.walk : big ? CHIEF.walk : 1), run = CAT.chase * D.chase * (fat ? FAT.chase : big ? CHIEF.chase : 1), d = Math.hypot(P.x - g.x, P.y - g.y); g.mv = false; if (g.k === 'pair') g.phi += g.spin * PAIR.spin * D.walk * dt; const free = !hidden(P); g.see = free && canSee(G, g, P.x, P.y);
  if (g.st === 'nap') { const p = g.path[0]; g.m = 0; g.peek = 0; if (p.look != null) turnTo(g, p.look, 3 * dt); if (free && P.push && Math.abs(P.x - g.x) < FAT.w + 8 && Math.abs(P.y - g.y) < FAT.h + 8) { g.poke += dt; if (g.poke > 0.5) wakeFat(G, g, P.x, P.y); } else g.poke = Math.max(0, g.poke - dt); return; }
  if (g.st === 'yawn') { turnTo(g, Math.atan2(g.hy - g.y, g.hx - g.x), 2.5 * dt); g.t -= dt; if (g.t <= 0) { g.st = 'look'; g.t = 0; g.go = null; } return; }
  if (g.st === 'doze') { g.m = g.peek = 0; g.see = false; if ((g.t -= dt) <= 0) { note(G, 'wake', { i: g.i, x: g.x, y: g.y }); goBack(g); } return; }
  // 追分身：眼睛只看著它，除非維維就在旁邊
  if (G.twin && !g.bait && ['patrol', 'back', 'hear', 'look', 'lost'].includes(g.st) && canSee(G, g, G.twin.x, G.twin.y)) toTwin(G, g); if (g.bait === 'twin' && d > 90) g.see = false;
  // 撞到小貓，牠當然會發現
  if (free && d < CAT.bump + (fat || big ? 10 : 0) && g.st !== 'chase') { g.m += dt * 3; g.aim = Math.atan2(P.y - g.y, P.x - g.x); g.peek = 0.6; }
  if (g.st !== 'chase') {
    if (g.see) { if (g.m <= 0) { note(G, 'see', { i: g.i, x: g.x, y: g.y }); G.seen++; } g.m += dt / D.see * (d < 90 ? 2 : 1); g.aim = Math.atan2(P.y - g.y, P.x - g.x); g.peek = 0.7; } else { g.m = Math.max(0, g.m - dt * 0.5); g.peek = Math.max(0, g.peek - dt); }
    if (g.m >= 1) { g.st = 'chase'; g.m = 1; g.lost = 0; g.last = { x: P.x, y: P.y }; g.go = null; g.bait = ''; g.t = 0.35; note(G, 'alert', { i: g.i, x: g.x, y: g.y }); if (big) { note(G, 'whistle', { i: g.i, x: g.x, y: g.y }); rally(G, g, CHIEF.call); } return; }
    if (g.peek > 0) { turnTo(g, g.aim, 2.4 * dt); return; }                         // 停下來，歪著頭看
  }
  if (G.prints.length && !fat && !g.bait && ['patrol', 'back', 'hear', 'lost'].includes(g.st) && spotPrint(G, g)) return;
  if (g.st === 'patrol' && g.k === 'pair') {
    const c = g.path[0], q = pairAt(c, g.phi, g.spin), dx = q.x - g.x, dy = q.y - g.y, s = Math.min(1, 70 * dt / (Math.hypot(dx, dy) || 1)); g.x += dx * s; g.y += dy * s; turnTo(g, g.phi, 3.4 * dt); g.walk += 9 * dt;
  } else if (g.st === 'track') {
    if (g.t > 0) { const p = G.prints.find(p => p.n >= g.tn); g.t -= dt; if (p) turnTo(g, Math.atan2(p.y - g.y, p.x - g.x), 5 * dt); return; } const p = G.prints.find(p => p.n >= g.tn);
    if (p) { g.tn = p.n; g.hx = p.x; g.hy = p.y; if (dist(p, g) < 30 || goTo(G, g, p.x, p.y, v * 1.2, dt)) { for (const q of G.prints) if (q.n <= p.n) q.by |= 1 << g.i; g.tn = p.n + 1; g.go = null; } return; }
    const h = P.hide >= 0 && G.L.hides[P.hide]; if (h && dist(h, g) < 120) { g.st = 'sniff'; g.go = null; g.t = 1.6; g.sx = clamp(g.x, h.x - 40, h.x + 40); g.sy = freeAt(G.L, g.sx, h.y + 26) ? h.y + 26 : h.y + 10; } else { g.st = 'lost'; g.t = 1.3; g.go = null; note(G, 'lost', { i: g.i, x: g.x, y: g.y }); }
  } else if (g.st === 'patrol') {
    const p = g.path[g.n]; if (g.w > 0) { g.w -= dt; if (p.look != null) turnTo(g, p.look, CAT.turn * dt); if (g.w <= 0) g.n = (g.n + 1) % g.path.length; return; } if (walkTo(g, p.x, p.y, v, dt)) { if (p.wait > 0) g.w = p.wait; else g.n = (g.n + 1) % g.path.length; }
  } else if (g.st === 'hear') {
    g.t -= dt; if (g.hearN >= 4) { if (goTo(G, g, g.hx, g.hy, v * 1.1, dt)) g.hearN = 1; else g.t = Math.max(g.t, 0.8); } else turnTo(g, g.aim, 5 * dt); if (g.t <= 0) goBack(g);
  } else if (g.st === 'look') {
    if (g.t > 0 || goTo(G, g, g.hx, g.hy, v, dt, 0.6)) { if (!g.t) g.aim = g.a; g.t += dt; turnTo(g, g.aim + Math.sin(g.t * 2.4) * 1.5, 3 * dt); if (g.t > FAT.look) goBack(g); }
  } else if (g.st === 'goto' && g.bait === 'twin') {
    const b = G.twin; if (b && !(dist(g, b) < 50 && clear(G.L.walls, g, b)) && !goTo(G, g, b.x, b.y, run, dt, 0.5)) return; if (b) endTwin(G); g.bait = ''; g.st = 'lost'; g.t = 1.3; g.m = 0; g.go = null; note(G, 'lost', { i: g.i, x: g.x, y: g.y });
  } else if (g.st === 'goto') {
    const b = g.bait === 'owl' ? G.owl : G.ball; if (!b) { goBack(g); return; } const near = g.bait === 'owl' ? 52 : 42; if (Math.hypot(b.x - g.x, b.y - g.y) < near && clear(G.L.walls, g, b) || goTo(G, g, b.x, b.y, CAT.hurry * D.walk, dt, 0.5)) { g.st = 'play'; g.t = big ? CHIEF.play : 99; if (!b.on) { b.on = true; b.left = g.bait === 'owl' ? 7 : SPELLS.yarn.play; } note(G, 'play', { i: g.i, x: g.x, y: g.y }); }
  } else if (g.st === 'play') {
    const b = g.bait === 'owl' ? G.owl : G.ball; if (!b || g.bait === 'yarn' && (g.t -= dt) <= 0) { note(G, 'bored', { i: g.i, x: g.x, y: g.y }); goBack(g); return; } turnTo(g, Math.atan2(b.y - g.y, b.x - g.x), 5 * dt);
  } else if (g.st === 'chase') {
    if (g.t > 0) { g.t -= dt; turnTo(g, Math.atan2(P.y - g.y, P.x - g.x), 9 * dt); if (g.see) g.last = { x: P.x, y: P.y }; return; }                // 先「！」一下再追
    if (P.hide >= 0) { const h = G.L.hides[P.hide]; g.st = 'sniff'; g.go = null; g.t = 2; g.sx = clamp(g.x, h.x - 40, h.x + 40); g.sy = h.y + 26; g.sy = freeAt(G.L, g.sx, g.sy) ? g.sy : h.y + 10; return; }
    if (g.see || free && d < 70 && clear(G.L.opaque, g, P)) { g.last = { x: P.x, y: P.y }; g.lost = 0; } else g.lost += dt;
    if (free && d < CAT.grab + (fat || big ? 8 : 0) && clear(G.L.walls, g, P)) { catchUp(G, g); return; } if (g.lost > CAT.give) { g.st = 'lost'; g.t = 1.3; g.m = 0; g.go = null; note(G, 'lost', { i: g.i, x: g.x, y: g.y }); return; }
    if (g.see && clear(G.L.fat, g, P)) { g.go = null; const a = Math.atan2(P.y - g.y, P.x - g.x), s = run * dt; turnTo(g, a, 9 * dt); if (Math.abs(angTo(g.a, a)) < 0.9) { const q = Math.min(s, d); g.x += (P.x - g.x) / d * q; g.y += (P.y - g.y) / d * q; g.mv = true; g.walk += q; } } else if (goTo(G, g, g.last.x, g.last.y, run, dt, 0.25)) g.a += Math.sin(g.lost * 5) * 2.6 * dt;
  } else if (g.st === 'sniff') {
    g.m = Math.max(0, g.m - dt * 0.6); if (P.hide < 0 && g.see) { g.st = 'chase'; g.t = 0; g.m = 1; g.go = null; return; } if (goTo(G, g, g.sx, g.sy, CAT.hurry, dt, 0.6)) { turnTo(g, -Math.PI / 2, 6 * dt); g.t -= dt; if (g.t <= 0) { note(G, 'lost', { i: g.i, x: g.x, y: g.y }); g.st = 'lost'; g.t = 0.6; g.m = 0; } }
  } else if (g.st === 'lost') { g.t -= dt; if (g.t <= 0) goBack(g); }
  else if (g.st === 'back') { const p = g.path[g.n]; if (goTo(G, g, p.x, p.y, v, dt, 0) && (!fat || walkTo(g, p.x, p.y, v, dt, 9))) { g.st = fat ? 'nap' : 'patrol'; g.w = 0; g.poke = 0; if (fat) note(G, 'nap', { i: g.i, x: g.x, y: g.y }); } }
}
const goBack = g => { g.st = 'back'; g.go = null; g.bait = ''; g.m = 0; g.hearN = 0; };
