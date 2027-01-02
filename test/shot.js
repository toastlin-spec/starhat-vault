// 截圖：node test/shot.js 場景[,場景…]　寬x高　touch（可省略）。要看的圖放在 SHOTS
const { chromium } = require('playwright'), path = require('path'), OUT = process.env.SHOTS || path.join(require('os').tmpdir(), 'starhat-shots'), [w, h] = (process.argv[3] || '1280x720').split('x').map(Number), touch = process.argv[4] === 'touch'; require('fs').mkdirSync(OUT, { recursive: true });
// 每個場景：準備好狀態的程式（在頁面裡跑）
const SC = {
  title: () => {},
  title2: () => { GAME.G.start(1); GAME.G.S.seen.intro = 1; GAME.G.toTitle(); },
  pick: () => { GAME.G.start(1); GAME.G.toTitle(); GAME.UI.slotMode = 'pick'; },
  diff: () => GAME.G.start(1),
  house: () => { PRE(); GAME.UI.screen = 'house'; },
  house2: () => { PRE(); for (const [i, s] of [['1-1', 7], ['1-2', 5]]) GAME.G.S.lv[i] = { c: 1, s, f: s & 2 ? 7 : 3, t: 72, o: 1 }; GAME.UI.screen = 'house'; },
  house3: () => { PRE(); GAME.G.S.w = 1; GAME.UI.screen = 'house'; },
  help: () => { PRE(); GAME.UI.screen = 'help'; },
  pause: () => { PRE(); PLAY('1-1'); RUN(1); GAME.UI.over = 'menu'; },
  res1: () => { PRE(); PLAY('1-1'); const G = GAME.X().G; G.over = true; G.stamps = 7; G.fish = 7; G.t = 83; GAME.G.S.seen['e1-1'] = 1; GAME.G.finish(); },
  res4: () => { PRE(); PLAY('1-4'); const G = GAME.X().G; G.over = true; G.stamps = 5; G.t = 96; G.king.bumps = 2; GAME.G.S.seen['e1-4'] = 1; GAME.G.finish(); },
  s0: () => TALE('intro', 1),
  s1: () => TALE('intro', 3),
  s2: () => TALE('intro', 6),
  s3: () => TALE('e1-1', 0),
  s4: () => TALE('e1-2', 0),
  s5: () => TALE('e1-3', 0),
  s6: () => TALE('e1-4', 1),
  s7: () => TALE('e1-4', 0),
  house4: () => { ALL(); GAME.G.S.w = 1; GAME.UI.screen = 'house'; },
  help2: () => { ALL(); GAME.UI.helpP = 1; GAME.UI.screen = 'help'; },
  help3: () => { ALL(); GAME.UI.screen = 'help'; },
  house5: () => { ALL3(); GAME.G.S.w = 2; GAME.UI.screen = 'house'; },
  help4: () => { ALL3(); GAME.UI.helpP = 2; GAME.UI.screen = 'help'; },
  help5: () => { ALL3(); GAME.G.S.lv['3-4'] = GAME.G.S.lv['1-1']; for (const i of ['3-1', '3-2', '3-3']) GAME.G.S.lv[i] = GAME.G.S.lv['1-1']; GAME.UI.helpP = 2; GAME.UI.screen = 'help'; },
  res12: () => { ALL3(); GOT3(); delete GAME.G.S.lv['3-4']; PLAY('3-4'); const G = GAME.X().G; G.over = true; G.stamps = 7; G.t = 118; GAME.G.S.seen['e3-4'] = 1; GAME.G.finish(); },
  w1: () => TALE('e3-1', 0),
  w2: () => TALE('e3-2', 0),
  w3: () => TALE('e3-3', 0),
  w4: () => TALE('e3-4', 1),
  w5: () => TALE('e3-4', 0),
  house6: () => { ALL4(); GAME.G.S.w = 3; GAME.UI.screen = 'house'; },
  help6: () => { ALL4(); GAME.UI.helpP = 3; GAME.UI.screen = 'help'; },
  help7: () => { GOT4(); GAME.UI.helpP = 3; GAME.UI.screen = 'help'; },
  res16: () => { GOT4(); delete GAME.G.S.lv['4-4']; PLAY('4-4'); const G = GAME.X().G; G.over = true; G.stamps = 7; G.t = 118; GAME.G.S.seen['e4-4'] = 1; GAME.G.finish(); },
  v1: () => TALE('e4-1', 0),
  v2: () => TALE('e4-2', 0),
  v3: () => TALE('e4-3', 0),
  v4: () => TALE('e4-4', 1),
  v5: () => TALE('e4-4', 0),
  res8: () => { ALL(); PLAY('2-4'); const G = GAME.X().G; G.over = true; G.stamps = 7; G.t = 96; GAME.G.S.seen['e2-4'] = 1; GAME.G.finish(); },
  t1: () => TALE('e2-1', 1),
  t2: () => TALE('e2-2', 1),
  t3: () => TALE('e2-3', 0),
  t4: () => TALE('e2-4', 1),
};
// 關卡裡的場景寫成「關卡@哪裡」，照地圖上的東西找位置，地圖改了也能用：
//  1-1@start、1-1@tre（寶物）、1-1@tun0（密道）、1-1@hide0、1-1@tip2、1-1@fish1、1-1@12_9（格子）
//  後面可以加 :act（按空白鍵）:act2（按兩次）:hint（問咕咕）:vase :twin :mist :lull :run秒數 :all（全部的魔法）
const AT = (id, at, opts) => { const o = new Set(opts); PRE(); for (const l of GAME.R.LEVELS) GAME.G.S.lv[l.id] = { c: 1, s: 7, f: 0, t: 72, o: 1, p: 0 }; if (!o.has('all')) for (const l of GAME.R.LEVELS) if (l.f >= +id[0] - 1) delete GAME.G.S.lv[l.id]; PLAY(id); const L = GAME.X().L, m = /^([a-z]+)(\d*)$/.exec(at), k = m && m[1], i = m ? +m[2] || 0 : 0, q = k === 'start' ? L.start : k === 'tre' ? { x: L.tre.x, y: L.tre.y + 70 } : k === 'tun' ? GAME.R.tunOf(L)[i] : k === 'hide' ? L.hides[i] : k === 'tip' ? L.tips[i] : k === 'fish' ? L.fish[i] : null, [a, b] = q ? [q.x / 64 - 0.5, q.y / 64 - 0.5] : at.split('_').map(Number); PUT(a, b + (q && k !== 'start' ? 0.1 : 0)); RUN(0.2); if (o.has('act') || o.has('act2')) { GAME.In.press.act = 1; RUN(0.5); } if (o.has('act2')) { GAME.In.press.act = 1; RUN(0.9); } for (const k of ['hint', 'vase', 'twin', 'mist', 'lull']) if (o.has(k)) GAME.In.press[k] = 1; const r = opts.find(x => x.startsWith('run')); RUN(r ? +r.slice(3) : 0.4); };
const LIB = () => { window.ALL4 = () => { ALL3(); for (const i of ['3-1', '3-2', '3-3', '3-4']) GAME.G.S.lv[i] = { c: 1, s: 7, f: i === '3-4' ? 0 : 7, t: 91, o: 1 }; }; window.GOT4 = () => { ALL4(); for (const i of ['4-1', '4-2', '4-3', '4-4']) GAME.G.S.lv[i] = { c: 1, s: 7, f: i === '4-4' ? 0 : 7, t: 95, o: 1 }; }; window.PRE = () => { GAME.G.start(1); GAME.G.S.seen.intro = 1; GAME.G.S.diff = 'normal'; }; window.ALL = () => { PRE(); for (const i of ['1-1', '1-2', '1-3', '1-4', '2-1']) GAME.G.S.lv[i] = { c: 1, s: 7, f: i === '1-4' ? 0 : 7, t: 72, o: 1 }; }; window.ALL3 = () => { ALL(); for (const i of ['2-2', '2-3', '2-4']) GAME.G.S.lv[i] = { c: 1, s: 7, f: i === '2-4' ? 0 : 7, t: 88, o: 1 }; }; window.GOT3 = () => { for (const i of ['3-1', '3-2', '3-3', '3-4']) GAME.G.S.lv[i] = { c: 1, s: 7, f: 7, t: 88, o: 1 }; }; window.PLAY = id => GAME.G.play(id); window.PUT = (x, y) => { const P = GAME.X().G.P; P.x = (x + 0.5) * 64; P.y = (y + 0.5) * 64; GAME.R.snapCam(); }; window.RUN = s => { for (let i = 0; i < s * 60; i++) GAME.update(1 / 60); }; window.TALE = (k, i) => { PRE(); GAME.G.S.seen = {}; GAME.G.tell(k, () => {}); GAME.UI.tale.i = i; GAME.UI.tale.t = 9; }; };
(async () => {
  const b = await chromium.launch(), list = (process.argv[2] || 'title').split(','), pages = 3; let i = 0, errs = []; const work = async () => { while (i < list.length) { const s = list[i++], c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DPR || 1), hasTouch: touch }), p = await c.newPage(); p.on('pageerror', e => errs.push(s + '：' + e.stack.split('\n').slice(0, 3).join(' | '))); await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?test'); await p.evaluate(LIB); await p.evaluate(t => { GAME.G.touch = t; }, touch); try { if (s.includes('@')) { const [id, r] = s.split('@'), [at, ...opts] = r.split(':'); await p.evaluate(`(${AT})(${JSON.stringify(id)}, ${JSON.stringify(at)}, ${JSON.stringify(opts)})`); } else await p.evaluate(`(${SC[s].toString()})()`); } catch (e) { errs.push(s + '：' + e.message.split('\n')[0]); } await p.waitForTimeout(s.startsWith('res') ? 1700 : 260); await p.screenshot({ path: path.join(OUT, `${s.replace(/[@:,]/g, '_')}${touch ? '-t' : ''}${w === 1280 ? '' : '-' + w}.png`) }); await c.close(); } };
  await Promise.all(Array.from({ length: pages }, work)); await b.close(); console.log(errs.length ? errs.join('\n') : '沒有錯誤', list.length + ' 張');
})();
