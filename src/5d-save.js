// ============================================================
//  存檔：紀錄、檢查、三個存檔格、雲端合併規則、家長時間設定（不碰畫面）
// ============================================================
const VER = 1, SLOT_IDS = [1, 2, 3], KEY = 'starhat_vault_v1', KEY_REST = 'starhat_vault_rest', KEY_SET = 'starhat_vault_set';
const fin = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d;
const int = (v, a, b, d) => Math.floor(fin(v, a, b, d));
// lv：每一關 { c 過關、s 印章（1 寶物、2 小魚乾、4 沒被叼走）、f 找到的小魚乾（三個位元）、t 最快幾秒、o 開過的鎖箱、p 找到密道 }
const newSave = () => ({ v: VER, id: '', at: 0, time: 0, diff: 'easy', w: 0, n: 0, lv: {}, seen: {}, all: false, words: { ok: 0, n: 0, wrong: {} }, cfg: { quiz: true, mode: 'mix' } });
function cleanSave(raw) {
  raw = obj(raw); if (raw.v !== VER) return null; const S = newSave();
  S.id = typeof raw.id === 'string' ? raw.id.slice(0, 40) : ''; S.at = fin(raw.at, 0, 1e14, 0); S.time = fin(raw.time, 0, 1e8, 0); if (has(DIFFS, raw.diff)) S.diff = raw.diff; S.all = raw.all === true;
  for (const k of Object.keys(obj(raw.lv)).slice(0, 60)) if (has(LV, k)) { const o = obj(raw.lv[k]); S.lv[k] = { c: o.c ? 1 : 0, s: int(o.s, 0, 7, 0), f: int(o.f, 0, 7, 0), t: int(o.t, 0, 1e5, 0), o: o.o ? 1 : 0, p: o.p ? 1 : 0 }; }
  S.w = int(raw.w, 0, 4, 0); S.n = int(raw.n, 0, 3, 0);
  for (const k of Object.keys(obj(raw.seen)).slice(0, 60)) if (raw.seen[k] && /^[a-z0-9-]{1,12}$/.test(k)) S.seen[k] = 1;
  const w = obj(raw.words); S.words.ok = int(w.ok, 0, 1e7, 0); S.words.n = int(w.n, 0, 1e7, 0); for (const k of Object.keys(obj(w.wrong)).slice(0, 400)) if (VOCAB.some(v => v.w === k)) S.words.wrong[k] = int(w.wrong[k], 0, 9, 0);
  const c = obj(raw.cfg); S.cfg.quiz = c.quiz !== false; if (['mix', 'zh', 'en'].includes(c.mode)) S.cfg.mode = c.mode; return S;
}
const newRec = () => ({ c: 0, s: 0, f: 0, t: 0, o: 0, p: 0 });
const tunsOf = S => LEVELS.filter(l => S.lv[l.id] && S.lv[l.id].p).length;
const bitsOf = s => (s & 1) + (s >> 1 & 1) + (s >> 2 & 1);
const stampsOf = S => Object.values(S.lv).reduce((a, o) => a + bitsOf(o.s), 0);
const fishOf = S => LEVELS.filter(l => !l.boss).reduce((a, l) => a + bitsOf((S.lv[l.id] || {}).f || 0), 0);
const doneOf = S => LEVELS.filter(l => S.lv[l.id] && S.lv[l.id].c).length;
const beatOf = S => { let k = 0; while (k < 5 && S.lv[`${k + 1}-4`] && S.lv[`${k + 1}-4`].c) k++; return k; };          // 連續走完幾層（最後的夢遊關過了才算）
// 這一關能用的魔法：學會的，加上到這一層應該會的（家長全部打開時也不會缺）
const spellsFor = (S, id) => spellsOf(Math.max(beatOf(S), LV[id].f));
const idxOf = id => LEVELS.findIndex(l => l.id === id);
// 前一關過了才能玩下一關；家長可以全部打開
function levelOpen(S, id) { const i = idxOf(id); if (i <= 0 || S.all) return i >= 0; const p = S.lv[LEVELS[i - 1].id]; return !!(p && p.c); }
const nextOpen = S => { const l = LEVELS.find(l => !(S.lv[l.id] && S.lv[l.id].c)); return l ? l.id : LEVELS[LEVELS.length - 1].id; };
// 這一關玩完了，記到存檔。回傳哪些是新的紀錄
function recordLevel(S, id, G) {
  const o = S.lv[id] || (S.lv[id] = newRec()), was = o.c, t = Math.max(1, Math.floor(G.t)), best = !o.t || t < o.t; o.c = 1; o.f |= G.fish; o.s |= G.stamps | (!LV[id].boss && o.f === 7 ? 2 : 0); if (best) o.t = t; if (G.opened[0]) o.o = 1; if (G.tun) o.p = 1; return { first: !was, best: best && !!was };
}
// 小魚乾、鎖箱和密道一拿到就先記下來，沒走到終點也不會不見
const keepFinds = (S, id, G) => { if (!G.fish && !G.opened[0] && !G.tun) return; const o = S.lv[id] || (S.lv[id] = newRec()); o.f |= G.fish; if (G.opened[0]) o.o = 1; if (G.tun) o.p = 1; };

// 三個存檔格。每一格 { at, save }；刪掉的格子留下 { at, save: null }，雲端才知道是刪掉的
const cleanSlots = r => { const o = {}; for (const n of SLOT_IDS) { const s = obj(obj(r)[n]); const save = cleanSave(s.save); o[n] = save ? { at: fin(s.at, 0, 1e14, 0), save } : s.at && s.save === null ? { at: fin(s.at, 0, 1e14, 0), save: null } : null; } return o; };
// 這台和雲端各有一份：每一格都用比較晚存的。回傳 { slots, up：要送上雲端的格子, down：從雲端拿下來的格子 }
function mergeSlots(mine, cloud) {
  const out = {}, up = [], down = []; for (const n of SLOT_IDS) { const a = mine[n], b = cloud[n]; if (b && (!a || b.at > a.at)) { out[n] = b; down.push(n); } else { out[n] = a; if (a && (!b || a.at > b.at)) up.push(n); } } return { slots: out, up, down };
}

// ---------- 家長時間設定 ----------
// play：玩幾分鐘要休息；rest：休息幾分鐘；day：一天最多幾分鐘（0 是不限）
const cleanRest = r => { r = obj(r); const c = obj(r.cfg); return { cfg: { on: c.on !== false, play: int(c.play, 5, 120, 10), rest: int(c.rest, 1, 60, 5), day: int(c.day, 0, 600, 0), pin: /^\d{4}$/.test(c.pin) ? c.pin : '9999' }, used: fin(r.used, 0, 1e6, 0), until: fin(r.until, 0, 1e14, 0), key: typeof r.key === 'string' ? r.key.slice(0, 10) : '', today: fin(r.today, 0, 1e6, 0) }; };
const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
// 玩了 dt 秒；now 是現在的時間（毫秒）。回傳 ''、'rest'（要休息）或 'day'（今天玩夠了）
function tickRest(R, dt, now) {
  const k = dayKey(new Date(now)), c = R.cfg; if (R.key !== k) { R.key = k; R.today = 0; } if (R.until - now > c.rest * 60000) R.until = now + c.rest * 60000;
  if (!c.on) return ''; if (R.until > now) return 'rest'; if (c.day && R.today >= c.day * 60) return 'day';
  R.used += dt; R.today += dt; if (R.used >= c.play * 60) { R.used = 0; R.until = now + c.rest * 60000; return 'rest'; } return c.day && R.today >= c.day * 60 ? 'day' : '';
}
// 這一層都過了、下一層開了還沒玩過：打開存檔時直接翻到下一層
const freshFloor = S => { const did = f => LEVELS.filter(l => l.f === f && S.lv[l.id] && S.lv[l.id].c).length; for (let f = 1; f < FLOORS.length; f++) if (FLOORS[f].open && did(f - 1) === 4 && !did(f)) return f; return S.w; };
