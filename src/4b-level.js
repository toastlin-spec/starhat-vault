// ============================================================
//  把文字地圖變成關卡：牆、傢俱、月光、蠟燭、躲藏的地方、守衛路線
//  # 牆　C 櫃子和架子（高，擋視線）　B 木箱堆（高）　T 桌子 K 流理台 b 木桶（矮，看得過去）
//  H 衣櫃（兩格寬，可以躲）　P 花盆　i 蠟燭　$ 單字鎖箱　* 寶物台　f 小魚乾　@ 進來的窗戶下面
//  u 玩具箱　o 玩具　D 床
//  第二層：Y 大毛線球 A 貓跳台（高）　S 沙發 V 真的花瓶（矮）　~ 鈴鐺地毯（走得過去）　d 門　a 鬧鐘
//  第三層：F 屏風（高）　U 大浴缸（矮）　w 積水　m 踏墊　夢遊關：w 水灘（擦得乾）　= 濕滑的地方（要鋪踏墊）　M 踏墊籃
//  第四層：L 書櫃 O 貓頭鷹石像（高）　N 書桌 E 扶手椅 G 地球儀 R 鏡子（矮）　夢遊關：Q 高高的書堆
//  第五層：W 展示櫃 J 大柱子 I 月貓王的雕像（高）　X 金幣和寶物堆 Z 放寶物的小圓台（矮）
//  高高的窗戶寫在 moons：high 沒有窗簾，cloud 雲晚幾秒才到；clouds 是雲的時間：clear 亮幾秒、dark 暗幾秒、at 一開始走到第幾秒
//  毛線貓大王寫在 guards：k: 'chief'；song 是最後要唱幾句搖籃曲
//  密道寫在 tun：a、b 是兩個入口的格子。上面是牆的話，洞開在牆上；不然就是地上的小地毯
//  推得動的書架寫在 shelves：a、b 是兩個位置的左上角，s 一開始在哪一邊；岔路寫在 walk 的 fork
// ============================================================
const TALL = { C: 1, B: 1, H: 1, Y: 1, A: 1, F: 1, L: 1, O: 1, W: 1, J: 1, I: 1 };
const FURN = 'CBTKbHPiuD$*YASVaFUMLNEGRQOWJIXZ';
const rects = (map, ch) => blocks(map, ch).map((b, i) => ({ i, ...box(b.x * TS, b.y * TS, b.w * TS, b.h * TS), cx: (b.x + b.w / 2) * TS, cy: (b.y + b.h / 2) * TS }));
const box = (x, y, w, h, o) => ({ x, y, w, h, ...o });
const mid = t => (t + 0.5) * TS;
const inBox = (r, x, y) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
// 相同的字連在一起的長方形
function blocks(map, ch) {
  const h = map.length, w = map[0].length, used = new Set(), out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (map[y][x] !== ch || used.has(y * w + x)) continue; let n = 1, m = 1;
    while (x + n < w && map[y][x + n] === ch && !used.has(y * w + x + n) && !(ch === 'H' && n === 2)) n++;
    const row = k => { for (let i = 0; i < n; i++) if (map[k][x + i] !== ch || used.has(k * w + x + i)) return false; return true; };
    while (ch !== 'H' && y + m < h && row(y + m)) m++;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) used.add((y + j) * w + x + i); out.push({ x, y, w: n, h: m });
  } return out;
}
const fatOf = r => box(r.x - PV.bx - 2, r.y - PV.by - 2, r.w + PV.bx * 2 + 4, r.h + PV.by * 2 + 4);
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[i], [bx, by] = p[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return c; };
function buildLevel(d) {
  const map = d.map, h = map.length, w = map[0].length; if (map.some(r => r.length !== w)) throw new Error(d.id + ' 地圖寬度不一樣');
  const L = { id: d.id, d, w, h, pw: w * TS, ph: h * TS, map, walls: blocks(map, '#').map(b => box(b.x * TS, b.y * TS, b.w * TS, b.h * TS, { wall: 1 })), furn: [], opaque: [], solid: [], hides: [], candles: [], fish: [], chests: [], boxes: [], toys: [], moons: [], alarms: [], bells: rects(map, '~'), doors: rects(map, 'd'), water: d.walk ? [] : rects(map, 'w'), mats: rects(map, 'm'), puds: d.walk ? rects(map, 'w') : [], slips: rects(map, '='), rolls: [], mirrors: [], shelves: [], rails: [], towers: [], plates: [], stones: [], tips: (d.tips || []).map(t => ({ ...t, x: mid(t.x), y: mid(t.y), r: (t.r || 2) * TS })), bell: d.tre === 'bell' };
  for (const k of FURN) for (const b of blocks(map, k)) {
    const x = b.x * TS, y = b.y * TS, W = b.w * TS, H = b.h * TS, cx = x + W / 2, cy = y + H / 2, small = 'i$*uPVaGRQOJIZ'.includes(k), f = { k, x, y, w: W, h: H, cx, cy, tx: b.x, ty: b.y, n: L.furn.length };
    const r = small ? box(cx - (k === 'i' ? 12 : 26), cy - (k === 'i' ? 6 : 14), k === 'i' ? 24 : 52, k === 'i' ? 18 : 36) : box(x + 4, y + 10, W - 8, H - 14); r.k = k; L.solid.push(r); f.r = r; if (TALL[k]) L.opaque.push(r); L.furn.push(f);
    if (k === 'H') { f.i = L.hides.length; L.hides.push({ x: cx, y: y + H + 16, f }); } if (k === 'i') { f.i = L.candles.length; L.candles.push({ x: cx, y: cy + 4, r: (d.glow || 2.5) * TS, f }); } if (k === '$') { f.i = L.chests.length; L.chests.push({ x: cx, y: cy + 14, f }); }
    if (k === 'u') { f.i = L.boxes.length; L.boxes.push({ x: cx, y: cy, f }); } if (k === 'a') { f.i = L.alarms.length; L.alarms.push({ x: cx, y: cy + 4, r: 124, f }); } if (k === 'M') L.rolls.push({ x: cx, y: cy, f }); if (k === 'Q') { f.i = L.towers.length; L.towers.push({ i: f.i, x: cx, y: cy, f }); } if (k === 'O') L.stones.push({ x: cx, y: cy, r, f });
    if (k === 'R') { const m = (d.mirrors || []).find(m => m.x === b.x && m.y === b.y); if (!m) throw new Error(d.id + ' 鏡子沒有設定 ' + b.x + ',' + b.y); f.i = L.mirrors.length; L.mirrors.push({ i: f.i, x: cx, y: cy, dirs: m.dirs, to: m.to || 0, f }); } if (k === '*') L.tre = { x: cx, y: cy, f, id: d.tre }; if (k === 'D') L.bed = { x: cx, y: cy, f };
  }
  // 密道的兩個入口也是躲藏的地方（放在衣櫃後面，tun 是哪一端），但是不會變成檢查點
  L.closets = L.hides.length; if (d.tun) ['a', 'b'].forEach((k, n) => { const [x, y] = d.tun[k], wall = map[y - 1][x] === '#'; L.hides.push({ x: mid(x), y: wall ? y * TS + 26 : mid(y), tun: n, wall, tx: x, ty: y }); });
  L.solid.push(...L.walls); L.opaque.push(...L.walls);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = map[y][x]; if (c === 'f') L.fish.push({ x: mid(x), y: mid(y) }); if (c === '@') L.start = { x: mid(x), y: mid(y) + 6, tx: x, ty: y }; if (c === 'o') L.toys.push({ x: mid(x), y: mid(y), k: L.toys.length % 4 }); }
  // 月光：從窗戶往下照的一塊斜斜的地方。x 是窗戶左邊那一格，len 是照多長，lean 是往左邊斜幾格
  for (const m of d.moons || []) { const y0 = m.y * TS, x0 = m.x * TS + 6, ww = 2 * TS - 12, y1 = y0 + m.len * TS, s = (m.lean == null ? 1.4 : m.lean) * TS; L.moons.push({ x: x0 + ww / 2, y: y0, wx: m.x * TS, p: [[x0, y0], [x0 + ww, y0], [x0 + ww - s, y1], [x0 - s, y1]], open: !m.shut, sec: m.sec, high: !!m.high, late: m.cloud || 0 }); }
  L.exit = L.start; L.fat = L.solid.map(fatOf);
  // 走得到的格子（給找路用）
  L.free = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!L.fat.some(r => inBox(r, mid(x), mid(y)))) L.free[y * w + x] = 1;
  const route = p => p.map(q => ({ x: mid(q[0]), y: mid(q[1]), wait: q[2] == null ? 0.25 : q[2], look: q[3] })); L.guards = (d.guards || []).flatMap(g => g.k === 'twins' ? [{ ...g, k: 'pair', side: 0 }, { ...g, k: 'pair', side: 1 }] : [g]).map((g, i) => ({ i, k: g.k || 'yarn', fat: g.k === 'fat', side: g.side || 0, spin: g.spin || 1, from: g.from, to: g.to, path: route(g.path), path2: route(g.path2 || g.path) }));
  L.rails = (d.shelves || []).map((q, i) => ({ i, s: q.s || 0, w: q.w * TS, h: q.h * TS, at: [q.a, q.b].map(([x, y]) => ({ x: x * TS, y: y * TS })), x: mid((q.a[0] + q.b[0] + q.w - 1) / 2) }));
  if (d.walk) { L.walk = []; let nf = 0; for (const q of d.walk) { if (!q.fork) { L.walk.push({ x: mid(q[0]), y: mid(q[1]), sec: q[2] }); continue; } q.fork.forEach((o, n) => { L.plates.push({ i: L.plates.length, f: nf, o: n, x: mid(o.plate[0]), y: mid(o.plate[1]) }); for (const p of o.pts) L.walk.push({ x: mid(p[0]), y: mid(p[1]), f: nf, o: n }); }); nf++; } let s = 0; for (const q of L.walk) { if (q.sec != null) s = q.sec; else q.sec = s; } for (const t of [...L.toys, ...L.candles, ...L.moons, ...L.alarms, ...L.doors, ...L.puds, ...L.slips, ...L.mirrors, ...L.rails, ...L.towers, ...L.plates]) t.sec = d.secs.findIndex(v => (t.cx || t.x) < v * TS); }
  return shelfAt(L, L.rails.map(r => r.s));
}
// 書架擋住的範圍：整格都擋滿，才不會有光或視線從縫裡穿過去
const shelfBox = (p, r) => box(p.x, p.y, r.w, r.h, { k: 'shelf' });
// 書架換位置，就是換一份地圖（每一種樣子只算一次）。G.L 永遠是現在的樣子
function shelfAt(L, sh) {
  if (!L.rails.length) return L; const base = L.base || L, key = sh.join(''), all = base.looks || (base.looks = {}); if (all[key]) return all[key];
  const sv = base.rails.map((r, i) => { const p = r.at[sh[i]], o = shelfBox(p, r); return { i, x: p.x, y: p.y, w: r.w, h: r.h, cx: p.x + r.w / 2, cy: p.y + r.h / 2, r: o }; }), rs = sv.map(s => s.r), fats = rs.map(fatOf), V = { ...base, base, looks: null, beamC: null, quiet: null, shelves: sv, solid: [...base.solid, ...rs], opaque: [...base.opaque, ...rs], fat: [...base.fat, ...fats], free: base.free.slice(), candles: base.candles.map(c => ({ ...c })) };
  for (let i = 0; i < V.free.length; i++) if (fats.some(r => inBox(r, mid(i % V.w), mid(Math.floor(i / V.w))))) V.free[i] = 0; return all[key] = V;
}
// ---------- 雲：照固定的時間飄過去，遮住月光 ----------
// 第 i 扇窗在第 t 秒：{ dark 被遮住、left 還要幾秒才變、all 這一段一共幾秒 }
function cloudAt(L, D, i, t) {
  const c = L.d.clouds; if (!c) return { dark: false, left: 99, all: 99 }; const dk = c.dark * (D.cloud || 1), all = c.clear + dk, q = t + (c.at || 0) - L.moons[i].late, k = q - Math.floor(q / all) * all; return k < c.clear ? { dark: false, left: c.clear - k, all: c.clear } : { dark: true, left: all - k, all: dk };
}
const shadeAt = (L, D, t) => L.moons.map((_, i) => cloudAt(L, D, i, t).dark);
// 窗簾開著、雲也沒有遮住，才有月光
const moonOn = (G, i) => !!G.moon[i] && !(G.shade && G.shade[i]);
const moonsOn = G => G.L.moons.map((_, i) => moonOn(G, i));
// ---------- 鏡子：月光照到，就往面對的方向再照出去 ----------
const DIRV = { R: [1, 0], D: [0, 1], L: [-1, 0], U: [0, -1] };
const BEAMW = 25;
// 從一面鏡子照出去的光：碰到牆、高的東西或另一面鏡子就停下來
function beamFrom(L, m, dir) {
  const [dx, dy] = DIRV[dir]; let t = 3000; for (const q of [-1, -0.5, 0, 0.5, 1]) t = Math.min(t, castRay(L.opaque, m.x - dy * q * BEAMW, m.y + dx * q * BEAMW, dx, dy, 3000));
  for (const o of L.mirrors) { const a = (o.x - m.x) * dx + (o.y - m.y) * dy, b = (o.x - m.x) * dy + (o.y - m.y) * dx; if (o !== m && a > 20 && Math.abs(b) < 30) t = Math.min(t, a + 6); }
  const px = -dy * BEAMW, py = dx * BEAMW, ex = m.x + dx * t, ey = m.y + dy * t; return { m: m.i, x: m.x, y: m.y, dx, dy, len: t, ex, ey, p: [[m.x + px, m.y + py], [m.x - px, m.y - py], [ex - px, ey - py], [ex + px, ey + py]] };
}
function beamsOf(L, moon, mir) {
  if (!L.mirrors.length) return []; const key = moon.map(v => v ? 1 : 0).join('') + mir.join(''), all = L.beamC || (L.beamC = {}); if (all[key]) return all[key];
  const out = [], done = {}; let now = L.moons.filter((_, i) => moon[i]).map(m => m.p); while (now.length) { const next = []; for (const m of L.mirrors) if (!done[m.i] && now.some(p => inPoly(p, m.x, m.y))) { done[m.i] = 1; const b = beamFrom(L, m, m.dirs[mir[m.i]]); out.push(b); next.push(b.p); } now = next; } return all[key] = out;
}
// 光照在石像身上嗎
const stoneLit = (L, moon, beams, x, y) => L.moons.some((m, i) => moon[i] && inPoly(m.p, x, y)) || beams.some(b => Math.abs((x - b.x) * b.dy + (y - b.y) * b.dx) < 30 && Math.hypot(x - b.ex, y - b.ey) < 48);
const LEVELS = [];
const LV = {};
const levelCache = {};
const addLevel = d => { d.f = +d.id[0] - 1; d.n = +d.id[2] - 1; LEVELS.push(d); LV[d.id] = d; };
const getLevel = id => levelCache[id] || (levelCache[id] = buildLevel(LV[id]));
