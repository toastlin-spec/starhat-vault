// ============================================================
//  把文字地圖變成關卡：牆、傢俱、月光、蠟燭、躲藏的地方、守衛路線
//  # 牆　C 櫃子和架子（高，擋視線）　B 木箱堆（高）　T 桌子 K 流理台 b 木桶（矮，看得過去）
//  H 衣櫃（兩格寬，可以躲）　P 花盆　i 蠟燭　$ 單字鎖箱　* 寶物台　f 小魚乾　@ 進來的窗戶下面
//  u 玩具箱　o 玩具　D 床
//  第二層：Y 大毛線球 A 貓跳台（高）　S 沙發 V 真的花瓶（矮）　~ 鈴鐺地毯（走得過去）　d 門　a 鬧鐘
//  第三層：F 屏風（高）　U 大浴缸（矮）　w 積水　m 踏墊　夢遊關：w 水灘（擦得乾）　= 濕滑的地方（要鋪踏墊）　M 踏墊籃
// ============================================================
const TALL = { C: 1, B: 1, H: 1, Y: 1, A: 1, F: 1 };
const FURN = 'CBTKbHPiuD$*YASVaFUM';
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
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[i], [bx, by] = p[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return c; };
function buildLevel(d) {
  const map = d.map, h = map.length, w = map[0].length; if (map.some(r => r.length !== w)) throw new Error(d.id + ' 地圖寬度不一樣');
  const L = { id: d.id, d, w, h, pw: w * TS, ph: h * TS, map, walls: blocks(map, '#').map(b => box(b.x * TS, b.y * TS, b.w * TS, b.h * TS, { wall: 1 })), furn: [], opaque: [], solid: [], hides: [], candles: [], fish: [], chests: [], boxes: [], toys: [], moons: [], alarms: [], bells: rects(map, '~'), doors: rects(map, 'd'), water: d.walk ? [] : rects(map, 'w'), mats: rects(map, 'm'), puds: d.walk ? rects(map, 'w') : [], slips: rects(map, '='), rolls: [], tips: (d.tips || []).map(t => ({ ...t, x: mid(t.x), y: mid(t.y), r: (t.r || 2) * TS })), bell: d.tre === 'bell' };
  for (const k of FURN) for (const b of blocks(map, k)) {
    const x = b.x * TS, y = b.y * TS, W = b.w * TS, H = b.h * TS, cx = x + W / 2, cy = y + H / 2, small = 'i$*uPVa'.includes(k), f = { k, x, y, w: W, h: H, cx, cy, tx: b.x, ty: b.y, n: L.furn.length };
    const r = small ? box(cx - (k === 'i' ? 12 : 26), cy - (k === 'i' ? 6 : 14), k === 'i' ? 24 : 52, k === 'i' ? 18 : 36) : box(x + 4, y + 10, W - 8, H - 14); r.k = k; L.solid.push(r); f.r = r; if (TALL[k]) L.opaque.push(r); L.furn.push(f);
    if (k === 'H') { f.i = L.hides.length; L.hides.push({ x: cx, y: y + H + 16, f }); } if (k === 'i') { f.i = L.candles.length; L.candles.push({ x: cx, y: cy + 4, r: (d.glow || 2.5) * TS, f }); } if (k === '$') { f.i = L.chests.length; L.chests.push({ x: cx, y: cy + 14, f }); }
    if (k === 'u') { f.i = L.boxes.length; L.boxes.push({ x: cx, y: cy, f }); } if (k === 'a') { f.i = L.alarms.length; L.alarms.push({ x: cx, y: cy + 4, r: 124, f }); } if (k === 'M') L.rolls.push({ x: cx, y: cy, f }); if (k === '*') L.tre = { x: cx, y: cy, f, id: d.tre }; if (k === 'D') L.bed = { x: cx, y: cy, f };
  }
  L.solid.push(...L.walls); L.opaque.push(...L.walls);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = map[y][x]; if (c === 'f') L.fish.push({ x: mid(x), y: mid(y) }); if (c === '@') L.start = { x: mid(x), y: mid(y) + 6, tx: x, ty: y }; if (c === 'o') L.toys.push({ x: mid(x), y: mid(y), k: L.toys.length % 4 }); }
  // 月光：從窗戶往下照的一塊斜斜的地方。x 是窗戶左邊那一格，len 是照多長，lean 是往左邊斜幾格
  for (const m of d.moons || []) { const y0 = m.y * TS, x0 = m.x * TS + 6, ww = 2 * TS - 12, y1 = y0 + m.len * TS, s = (m.lean == null ? 1.4 : m.lean) * TS; L.moons.push({ x: x0 + ww / 2, y: y0, wx: m.x * TS, p: [[x0, y0], [x0 + ww, y0], [x0 + ww - s, y1], [x0 - s, y1]], open: !m.shut, sec: m.sec }); }
  L.exit = L.start; L.fat = L.solid.map(r => box(r.x - PV.bx - 2, r.y - PV.by - 2, r.w + PV.bx * 2 + 4, r.h + PV.by * 2 + 4));
  // 走得到的格子（給找路用）
  L.free = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!L.fat.some(r => inBox(r, mid(x), mid(y)))) L.free[y * w + x] = 1;
  const route = p => p.map(q => ({ x: mid(q[0]), y: mid(q[1]), wait: q[2] == null ? 0.25 : q[2], look: q[3] })); L.guards = (d.guards || []).flatMap(g => g.k === 'twins' ? [{ ...g, k: 'pair', side: 0 }, { ...g, k: 'pair', side: 1 }] : [g]).map((g, i) => ({ i, k: g.k || 'yarn', fat: g.k === 'fat', side: g.side || 0, spin: g.spin || 1, path: route(g.path), path2: route(g.path2 || g.path) }));
  if (d.walk) { L.walk = d.walk.map(q => ({ x: mid(q[0]), y: mid(q[1]), sec: q[2] })); let s = 0; for (const q of L.walk) { if (q.sec != null) s = q.sec; else q.sec = s; } for (const t of [...L.toys, ...L.candles, ...L.moons, ...L.alarms, ...L.doors, ...L.puds, ...L.slips]) t.sec = d.secs.findIndex(v => (t.cx || t.x) < v * TS); }
  return L;
}
const LEVELS = [];
const LV = {};
const levelCache = {};
const addLevel = d => { d.f = +d.id[0] - 1; d.n = +d.id[2] - 1; LEVELS.push(d); LV[d.id] = d; };
const getLevel = id => levelCache[id] || (levelCache[id] = buildLevel(LV[id]));
