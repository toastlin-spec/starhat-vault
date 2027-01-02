// ============================================================
//  主迴圈和輸入
// ============================================================
const G7 = { S: null, slot: 1, slots: cleanSlots(readJson(KEY)), rest: cleanRest(readJson(KEY_REST)), stopWhy: '', restT: 0, touch: false,
  store(now) { const S = this.S; if (!S) return; const s = this.slots[this.slot]; S.at = Math.max(Date.now(), s ? s.at + 1 : 0); this.slots[this.slot] = { at: S.at, save: JSON.parse(JSON.stringify(S)) }; writeJson(KEY, this.slots); Cloud.want[this.slot] = 1; if (now) pushCloud(this); },
  storeSet() { writeJson(KEY_SET, { muted: save.muted, musicOff: save.musicOff }); }, storeRest() { writeJson(KEY_REST, this.rest); },
  lastSlot() { return SLOT_IDS.filter(n => this.slots[n] && this.slots[n].save).sort((a, b) => this.slots[b].at - this.slots[a].at)[0] || 0; },
  open(S, n) { this.slot = n; this.S = S; X = null; Object.assign(UI, { slotMode: '', over: '', quiz: null, tale: null, res: null, back2: '', focus: '' }); },
  start(n) { this.open(newSave(), n); this.S.id = Math.random().toString(36).slice(2, 12); UI.screen = 'diff'; this.store(true); },
  load(n) { const S = this.slots[n] && cleanSave(this.slots[n].save); if (!S) { toast('這一格讀不到'); return; } S.w = freshFloor(S); this.open(S, n); UI.screen = S.seen.intro ? 'house' : 'diff'; },
  erase(n) { this.slots[n] = { at: Math.max(Date.now(), this.slots[n].at + 1), save: null }; writeJson(KEY, this.slots); Cloud.want[n] = 1; pushCloud(this); toast('刪掉了'); },
  toTitle() { this.store(true); delete Cloud.hold[this.slot]; Object.assign(UI, { ask: null, over: '', slotMode: '', quiz: null, screen: 'title' }); this.S = null; X = null; SFX.click(); },
  // 說故事：說過的不再說。說完接著做 then
  tell(k, then) { const S = this.S; if (!STORY[k] || S.seen[k]) { then(); return; } UI.tale = { k, i: 0, t: 0, then }; UI.screen = 'story'; UI.focus = ''; },
  taleDone() { const Z = UI.tale; if (!Z) return; this.S.seen[Z.k] = 1; UI.tale = null; this.store(); Z.then(); },
  play(id) { const S = this.S; S.w = LV[id].f; S.n = LV[id].n; SFX.star(); openLevel(id, S); UI.screen = 'play'; UI.over = ''; letGo(); snapCam(); this.store(); },
  // 結局：說完故事，就是大家晚安的畫面。看過還可以再看
  ending() { this.S.seen.end = 0; SFX.star(); UI.endT = 0; this.tell('end', () => { UI.screen = 'ending'; UI.focus = ''; UI.endT = 0; }); },
  keep() { if (X) { keepFinds(this.S, X.id, X.G); this.store(); } },
  finish() { const S = this.S, id = X.id, G = X.G, boss = LV[id].boss, had = beatOf(S), r = recordLevel(S, id, G), gain = beatOf(S) > had ? FLOORS[LV[id].f].gain : ''; UI.res = { t: 0, id, stamps: S.lv[id].s, time: G.t, best: r.best, caught: G.caught, bumps: G.king ? G.king.bumps : 0, fishN: bitsOf(S.lv[id].f), tun: G.tun, tunNew: G.tun && !G.tunHad, gain, snd: 0, cheer: CHEERS[Math.floor(Math.random() * CHEERS.length)] }; X = null; if (gain && FLOORS[S.w + 1] && FLOORS[S.w + 1].open) S.w++; this.store(true); this.tell('e' + id, () => { UI.screen = 'result'; UI.focus = ''; }); } };
Object.assign(save, (s => ({ muted: s.muted === true, musicOff: s.musicOff === true }))(obj(readJson(KEY_SET))));
const frozen = () => UI.over || UI.quiz || UI.ask || UI.pinFor || G7.stopWhy, playing = () => UI.screen === 'play' && X && !frozen();
function pickSong() { const s = UI.screen; if (s === 'play' && X) { const G = X.G; if (G.king) return 'walk'; if (G.guards.some(g => g.st === 'chase')) return 'chase'; return G.got ? 'home' : FLOORS[LV[X.id].f].song; } if (s === 'ending' || s === 'story' && UI.tale && ((STORY[UI.tale.k][UI.tale.i] || [])[2] || {}).at) return 'party'; return s === 'story' ? 'dream' : 'vault'; }

// ---------- 按鍵、手指、滑鼠的狀態 ----------
// stick 左手的搖桿、aim 正在瞄準毛線球、goal 滑鼠點的地方
const In = { keys: {}, down: {}, press: {}, ptr: new Map(), stick: null, goal: null, mouse: null, path: null };
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ShiftLeft: 'run', ShiftRight: 'run', Space: 'act', Enter: 'act', NumpadEnter: 'act', KeyE: 'act', Digit1: 'yarn', Numpad1: 'yarn', KeyJ: 'yarn', Digit2: 'vase', Numpad2: 'vase', KeyK: 'vase', Digit3: 'twin', Numpad3: 'twin', KeyL: 'twin', Digit4: 'mist', Numpad4: 'mist', Semicolon: 'mist', Digit5: 'lull', Numpad5: 'lull', KeyO: 'lull', KeyQ: 'owl', KeyH: 'owl', KeyT: 'hint' };
function readIn() { const d = {}; for (const k in In.keys) d[In.keys[k]] = 1; for (const o of In.ptr.values()) d[o.k] = 1; In.down = d; }
const letGo = () => { In.keys = {}; In.press = {}; In.ptr.clear(); In.stick = In.goal = In.mouse = In.path = null; if (X) X.aim = null; readIn(); UI.press = null; };
const padAt = p => { const P = PAD(); let b = '', bd = 1e9; for (const k in P) { const [x, y, r] = P[k], d = Math.hypot(p.x - x, p.y - y) / r; if (d < bd) { bd = d; b = k; } } return bd < (G7.touch ? 1.28 : 1.1) ? b : ''; };
// 滑鼠點的地方：找路走過去
function mouseWalk() {
  const P = X.G.P; if (In.mouse) { const w = toWorld(In.mouse); if (!In.goal || Math.hypot(w.x - In.goal.x, w.y - In.goal.y) > 26) { In.goal = w; In.path = null; } } const g = In.goal; if (!g || P.hide >= 0) { In.goal = null; return null; }
  if (!In.path) { const go = L => !hits(L, g.x, g.y) && clear(L.fat, P, g) ? [{ x: g.x, y: g.y }] : findPath(L, P.x, P.y, g.x, g.y), L = X.L; In.path = !bellAt(L, g.x, g.y) && go(quietOf(L)) || go(L) || []; In.stuck = 0; } const p = In.path[0]; if (!p) { if (!In.mouse) In.goal = null; return null; } const dx = p.x - P.x, dy = p.y - P.y, d = Math.hypot(dx, dy); if (d < 6) { In.path.shift(); return mouseWalk(); } if (!P.mv && ++In.stuck > 30) { In.goal = null; return null; } if (P.mv) In.stuck = 0; return { dx: dx / d, dy: dy / d };
}
// 這一格要給規則的輸入
function readStep() {
  const d = In.down, o = { dx: (d.r ? 1 : 0) - (d.l ? 1 : 0), dy: (d.d ? 1 : 0) - (d.u ? 1 : 0), run: !!d.run, ...In.press }; if (o.dx || o.dy) In.goal = null; else if (In.stick && Math.hypot(In.stick.dx, In.stick.dy) > 0.22) { o.dx = In.stick.dx; o.dy = In.stick.dy; } else { const m = mouseWalk(); if (m) Object.assign(o, m); } In.press = {}; return o;
}
// 毛線球：按下去開始瞄準，放開才丟
const canYarn = () => { const G = X.G; if (G.L.walk) return false; if (G.wait.yarn > 0 || G.P.hide >= 0 || G.P.form) { SFX.fizzle(); return false; } return true; };
const aimOff = () => { if (!X || !X.aim) return; const v = X.aim; X.aim = null; if (!v.no) In.press.yarn = v.x != null ? { x: v.x, y: v.y } : 1; };

// ---------- 每一格 ----------
let acc = 0;
function update(dt) {
  UI.t += dt; const S = G7.S; if (S && UI.screen !== 'title' && !G7.stopWhy) S.time += dt;
  if (playing()) { acc += Math.abs(dt - STEP) < 0.004 ? STEP : dt; let n = 0; while (acc >= STEP - 1e-6 && n < 4) { acc -= STEP; n++; step(X.G, readStep()); if (X.G.ev.some(e => e.k === 'ask' || e.k === 'offer')) break; } if (n === 4) acc = 0; if (n) stepView(n * STEP); if (X && X.G.over && (X.done += dt) > 1.5) G7.finish(); }
  if (UI.screen !== 'title' && S) { G7.restT += dt; if (G7.restT >= 1) { const w = tickRest(G7.rest, G7.restT, Date.now()); G7.restT = 0; if ((G7.saveT = (G7.saveT || 0) + 1) % 10 === 0) { G7.storeRest(); if (G7.saveT % 30 === 0) G7.store(); } if (w && !G7.stopWhy) { G7.store(true); G7.storeRest(); G7.stopWhy = w; letGo(); } } }
  if (G7.stopWhy) { const c = G7.rest.cfg; if (!c.on || (G7.stopWhy === 'rest' ? G7.rest.until <= Date.now() : G7.rest.key !== dayKey(new Date()) || !c.day || G7.rest.today < c.day * 60)) { G7.stopWhy = ''; SFX.star(); } } pushCloud(G7); setMusic(pickSong()); Music.duck = !!UI.over || !!G7.stopWhy || !!UI.quiz;
}
const SCREENS = { title: drawTitle, diff: drawDiff, house: drawHouse, help: drawHelp, result: drawResult, story: drawStory, ending: drawEnding };
function render(dt) {
  ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1; ctx.lineJoin = ctx.lineCap = 'round'; layer();
  if (UI.screen === 'play' && X) { drawStage(); drawHud(); if (!frozen()) { if (!X.G.over && !X.G.out) drawPad(); if (!X.G.over) button('pause', W - 86, 14, 70, 60, '', () => { UI.over = 'menu'; letGo(); SFX.click(); }, { nokey: true, color: '#8f7ae0', draw: (x, y, w, h) => { ctx.fillStyle = '#fff'; for (const m of [-1, 1]) { rrect(x + w / 2 + m * 9 - 5, y + 16, 10, h - 32, 4); ctx.fillStyle = '#fff'; ctx.fill(); } } }); } if (UI.quiz) drawQuiz(dt); if (UI.over === 'menu') drawPause(); }
  else if (UI.screen !== 'parent') (SCREENS[UI.screen] || drawTitle)(dt); else nightBack();
  if (G7.stopWhy && UI.screen !== 'parent') drawRest(G7.stopWhy); if (UI.screen === 'parent') drawParent(); if (UI.pinFor) drawPin(); if (UI.ask) drawConfirm(); drawToast(dt); if (!upright) G7.upT = 0; else if ((G7.upT = (G7.upT || 0) + dt) < 6) { const w = Math.min(620, W - 40); rrect(W / 2 - w / 2, H - 70, w, 62, 31); fillStroke('rgba(58,42,74,.94)', 4, '#ffe46b'); txt('把手機轉成橫的，畫面會更大', W / 2, H - 38, 27, '#fff'); }
  // 焦點不見了就換到主要的按鈕
  if (!UI.btns.some(b => b.id === UI.focus)) { const m = UI.btns.find(b => b.main) || UI.btns.find(b => !b.nokey); UI.focus = m ? m.id : ''; }
}
// ---------- 輸入 ----------
const ptAt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
const btnAt = p => { for (let i = UI.btns.length - 1, low = null; i >= -1; i--) { if (i < 0) return low; const b = UI.btns[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { if (!b.under) return b; low = low || b; } } return null; };
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audio(); cv.focus({ preventScroll: true }); G7.touch = e.pointerType !== 'mouse'; UI.keys = false; const p = ptAt(e), b = btnAt(p); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  if (b && !UI.press) { UI.press = { id: b.id, pid: e.pointerId }; return; } if (!playing() || X.G.over) return; if (X.G.P.sing) { In.press.act = 1; return; } const k = padAt(p);
  if (k) { if (k === 'yarn') { if (canYarn()) { X.aim = {}; In.ptr.set(e.pointerId, { k, x: p.x, y: p.y, far: 0 }); } } else { In.ptr.set(e.pointerId, { k }); if (k !== 'run') In.press[k] = 1; } readIn(); return; }
  const B = barOf(); if (!G7.touch && p.x > B.x && p.x < B.x + B.w && p.y > B.y) return;
  // 直接點可以做事的東西
  const a = actionOf(X.G), w = toWorld(p); if (a && (a.k === 'out' ? Math.hypot(w.x - X.G.P.x, w.y - X.G.P.y + 60) < 90 : Math.hypot(w.x - a.x, w.y - a.y + 40) < 70) && (!G7.touch || p.x > W * 0.45)) { In.press.act = 1; return; }
  if (G7.touch) { if (p.x < W * 0.5 && p.y > 90 && !In.stick) In.stick = { id: e.pointerId, x: clamp(p.x, 84, W), y: clamp(p.y, 84, H - 84), dx: 0, dy: 0 }; } else if (e.button === 0) { In.mouse = p; In.goal = w; In.path = null; In.mid = e.pointerId; }
});
cv.addEventListener('pointermove', e => { const o = In.ptr.get(e.pointerId), s = In.stick; if (s && s.id === e.pointerId) { const p = ptAt(e), dx = p.x - s.x, dy = p.y - s.y, m = Math.hypot(dx, dy), k = Math.min(1, m / 58); s.dx = m ? dx / m * k : 0; s.dy = m ? dy / m * k : 0; if (m > 96) { s.x += dx / m * (m - 96); s.y += dy / m * (m - 96); } return; } if (o && o.k === 'yarn' && X && X.aim) { const p = ptAt(e), dx = p.x - o.x, dy = p.y - o.y, m = Math.hypot(dx, dy); o.far = Math.max(o.far, m); X.aim = m > 16 ? { x: dx / 120, y: dy / 120 } : o.far > 40 ? { no: 1 } : {}; return; } if (In.mouse && In.mid === e.pointerId) In.mouse = ptAt(e); });
const lift = (e, cancel) => { const o = In.ptr.get(e.pointerId); if (o) { In.ptr.delete(e.pointerId); if (o.k === 'yarn' && X) { if (cancel) X.aim = null; else aimOff(); } readIn(); } if (In.stick && In.stick.id === e.pointerId) In.stick = null; if (In.mouse && In.mid === e.pointerId) In.mouse = null; if (UI.press && UI.press.pid === e.pointerId) { const id = UI.press.id; UI.press = null; if (cancel) return; const b = btnAt(ptAt(e)); if (b && b.id === id) { UI.focus = id; b.fn(); } } };
cv.addEventListener('pointerup', e => lift(e, false)); cv.addEventListener('pointercancel', e => lift(e, true)); cv.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
function moveFocus([a, b]) { const list = UI.btns.filter(o => !o.nokey), cur = list.find(o => o.id === UI.focus); if (!cur) return; const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let best = null, bs = 1e9; for (const o of list) { if (o === cur) continue; const dx = o.x + o.w / 2 - cx, dy = o.y + o.h / 2 - cy, f = dx * a + dy * b, s = Math.abs(dx * b) + Math.abs(dy * a); if (f < 8) continue; const c = f + s * 2.4; if (c < bs) { bs = c; best = o; } } if (best) { UI.focus = best.id; SFX.click(); } }
window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const d = DIRS[e.code], ok = e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space' || e.code === 'KeyZ', no = e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyX', num = /^(Digit|Numpad)\d$/.test(e.code), k = KEYS[e.code], ps = e.code === 'KeyP'; if (!d && !ok && !no && !num && !k && !ps) return; e.preventDefault(); audio(); G7.touch = false;
  if (UI.pinFor && num) { const b = UI.btns.find(o => o.id === 'p' + e.code.slice(-1)); if (b) b.fn(); return; }
  if (playing()) { if (e.repeat) return; if (e.code === 'Escape' || ps) { UI.over = 'menu'; letGo(); SFX.click(); return; } if (k && !X.G.over) { if (k === 'yarn') { if (!canYarn()) return; X.aim = {}; } else if (k === 'act' || k === 'vase' || k === 'twin' || k === 'mist' || k === 'lull' || k === 'owl' || k === 'hint') In.press[k] = 1; In.keys[e.code] = k; readIn(); } return; }
  UI.keys = true; if (d) { moveFocus(d); return; } if (e.repeat) return; if (UI.pinFor && no && UI.pin) { UI.pin = UI.pin.slice(0, -1); return; } if (ps && UI.over === 'menu') { UI.over = ''; return; } const b = no ? UI.btns.filter(o => o.cancel).pop() : ok ? UI.btns.find(o => o.id === UI.focus) : null; if (b) b.fn();
});
window.addEventListener('keyup', e => { const k = In.keys[e.code]; if (k) { delete In.keys[e.code]; readIn(); if (k === 'yarn') aimOff(); } });
window.addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (playing() && !X.G.over) UI.over = 'menu'; G7.store(true); G7.storeRest(); } }); window.addEventListener('pagehide', () => G7.store(true)); const refit = () => { resize(); if (X) snapCam(); }; window.addEventListener('resize', refit); if (window.visualViewport) visualViewport.addEventListener('resize', refit);

let last = 0, slow = 0;
function frame(now) { requestAnimationFrame(frame); const raw = (now - last) / 1000 || 0.016; last = now; const dt = Math.min(0.05, raw); if (document.hidden) return; T += dt; if (raw > 0.03 && raw < 0.2) slow++; else slow = Math.max(0, slow - 0.5); if (slow > 140 && !lowFx) { lowFx = true; resize(); } update(dt); render(dt); }
resize(); openCloud(G7);
// 作品頁更新版本時會重新載入：回到剛剛玩的那一格
try { const hot_ = window.claude && window.claude.hot; if (hot_) { hot_.snapshot(() => { G7.store(true); return { slot: G7.S ? G7.slot : 0 }; }); hot_.ready(d => { if (d && d.slot && G7.slots[d.slot] && G7.slots[d.slot].save && !G7.S) G7.load(d.slot); }); } } catch (_) {}
if (/[?&#]test/.test(location.search + location.hash)) window.GAME = { G: G7, UI, V, In, Cloud, X: () => X, update, render, step: stepView, W: () => W, PAD, R: { LEVELS, LV, STORY, DIFFS, TS, newSave, cleanSave, openLevel, askWord, snapCam, chestDone, step, KEY, getLevel, SFX, catchUp, actionOf, findPath, newGame, tunOf, tunSense, tunPath, askTun, barOf, sayText: (t, k) => { const b = sayBox(fillTip(t), k); return { ...b, all: lines(fillTip(t), b.w - 156, 25).length }; }, litAt, canSee, makeNoise, SONG, setLow: () => { lowFx = true; resize(); } } };
requestAnimationFrame(frame);
})();
</script>
</body>
</html>
