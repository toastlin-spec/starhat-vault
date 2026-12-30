// ============================================================
//  存檔的讀寫：這台裝置，還有 claude.ai 作品頁登入時的雲端（只有自己看得到）
// ============================================================
let noStore = false;
const readJson = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
const writeJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { noStore = true; return false; } };
const Cloud = { state: 'none', coll: null, busy: {}, want: {}, hold: {}, keep: {}, wait: 0, tries: 0, t0: Date.now() };
const CLOUD_DEAD = ['invalid_argument', 'transform_error', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'quota_exceeded'];
async function openCloud(G) {
  if (!(window.claude && typeof window.claude.use === 'function')) return; Cloud.state = 'wait';
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = db && user && await user.id(); if (!id) { Cloud.state = 'off'; return; }
    Cloud.coll = db.collection('data/users/' + id);
    Cloud.coll.onSnapshot(snap => {
      if (!snap || snap.metadata && snap.metadata.fromCache) return; const raw = {}; for (const d of snap.docs) { const n = /^slot(\d)$/.exec(d.id); if (n && !(d.metadata && d.metadata.hasPendingWrites)) raw[n[1]] = d.data(); }
      const got = cleanSlots(raw), m = mergeSlots(G.slots, got); Cloud.state = 'on'; for (const n of m.down) { if (G.S && n === G.slot) newer(G, n, got[n]); else G.slots[n] = m.slots[n]; }
      for (const n of m.up) Cloud.want[n] = 1; if (m.down.length) writeJson(KEY, G.slots); pushCloud(G);
    }, e => { Cloud.state = 'off'; Cloud.err = (e && e.code) || ''; });
  } catch (_) { Cloud.state = 'off'; }
}
// 正在玩的這一格，雲端有更新的進度：問要用哪一個。沒選以前不上傳，免得蓋掉
function newer(G, n, s) {
  const mine = () => { G.slots[n].at = Math.max(Date.now(), s.at + 1); delete Cloud.hold[n]; Cloud.keep[n] = 1; Cloud.want[n] = 1; writeJson(KEY, G.slots); };
  if (!s.save || Cloud.keep[n]) { mine(); return; } Cloud.hold[n] = 1; const say = v => `玩了 ${Math.floor(v.time / 60)} 分鐘，過了 ${doneOf(v)} 關`;
  UI.ask = { title: '找到比較新的進度', text: `別台：${say(s.save)}　這裡：${say(G.S)}`, yes: ['用新的', () => { G.slots[n] = s; delete Cloud.hold[n]; writeJson(KEY, G.slots); G.load(n); }, '#ff9f7a'], no: '用這裡的', onNo: mine };
}
function pushCloud(G) {
  if (Cloud.state !== 'on' || Date.now() < Cloud.wait) return;
  for (const n of SLOT_IDS) { const s = G.slots[n]; if (!Cloud.want[n] || Cloud.busy[n] || Cloud.hold[n] || !s) continue; Cloud.busy[n] = true; delete Cloud.want[n]; Promise.resolve().then(() => Cloud.coll.doc('slot' + n).set(JSON.parse(JSON.stringify(s)))).then(() => { Cloud.tries = 0; }, e => { if (CLOUD_DEAD.includes(e && e.code)) Cloud.state = 'off'; else { Cloud.want[n] = 1; Cloud.wait = Date.now() + Math.min(60000, 4000 * 2 ** Cloud.tries++); } }).then(() => { Cloud.busy[n] = false; }); }
}
function cloudNote() {
  if (Cloud.state === 'on') return Object.values(Cloud.busy).some(Boolean) || Object.keys(Cloud.want).length ? ['正在存到雲端……', '#8a7a9a'] : ['已經存到雲端，換手機或電腦也會在', '#4a9a3a'];
  if (Cloud.state === 'wait' && Date.now() - Cloud.t0 < 12000) return ['正在連到雲端……', '#8a7a9a']; if (noStore) return ['這裡不能存檔，關掉後紀錄會消失', '#d0405a'];
  return [Cloud.state === 'none' ? '自動存在這個瀏覽器' : '現在連不到雲端，先存在這個瀏覽器', '#8a7a9a'];
}
