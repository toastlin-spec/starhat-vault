// ============================================================
//  數值和資料：難度、魔法、寶物（不碰畫面，Node 就能測）
// ============================================================
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
const TS = 64;                      // 一格的大小
const STEP = 1 / 60;                // 規則一次走多久
// 維維：走路沒聲音、跑步有聲音。body 是腳下碰撞的半寬半高
const PV = { walk: 184, run: 300, vase: 84, bx: 15, by: 10, noise: 200, bell: 320, reach: 78 };
// 小貓：巡邏和追人的速度、轉頭多快、看多遠（暗處一定看到 near，亮處看到 far）、看多寬（半角）
const CAT = { walk: 114, hurry: 170, chase: 236, turn: 6.2, near: 215, far: 420, half: 0.42, grab: 40, bump: 34, give: 3 };
const DIFFS = {
  easy: { n: '輕鬆', t: '小貓走得慢、看得近。快被看到時，咕咕會先叫你', see: 2, walk: 0.8, range: 0.82, chase: 0.8, king: 50, warn: 1, bait: 1, help: 1, back: 'hide' },
  normal: { n: '普通', t: '被看到還有一點時間躲。被抓到，回上一個衣櫃', see: 1.2, walk: 1, range: 1, chase: 1, king: 60, warn: 0, bait: 1, help: 1, back: 'hide' },
  hard: { n: '挑戰', t: '小貓比較快，一下子就認出你。被抓到，回到窗邊', see: 0.7, walk: 1.16, range: 1, chase: 1.1, king: 72, warn: 0, bait: 0, help: 0, back: 'start' },
};
// 魔法：用過以後等幾秒
const SPELLS = {
  yarn: { n: '毛線球', wait: 8, play: 5, far: 4.4, hear: 330 },
  vase: { n: '變花瓶', wait: 5, last: 10 },
};
// 第幾層開始有什麼魔法（打完前一層的夢遊關就學會）
const spellsOf = floors => ({ yarn: true, vase: floors >= 1 });
const FLOORS = [
  { n: '廚房和餐廳', sub: '好香的味道，還有好多小貓', song: 'sneak', gain: 'vase', open: true },
  { n: '毛線大廳', sub: '踩到鈴鐺地毯會叮叮響', song: 'sneak', gain: '', open: false },
  { n: '泡泡澡堂', sub: '濕濕的腳印會洩漏祕密', song: 'sneak', gain: '', open: false },
  { n: '鏡子書房', sub: '月光會轉彎', song: 'sneak', gain: '', open: false },
  { n: '月光寶庫', sub: '寶物最多的地方', song: 'sneak', gain: '', open: false },
];
const GAINS = { vase: ['變花瓶', '變成一個花瓶，不動就不會被懷疑。走動的花瓶，小貓會覺得怪怪的'] };
// 寶物：名字、主人、拿到時咕咕說的話
const TREASURES = {
  cup: { n: '師父的茶杯', who: 'master' },
  scope: { n: '鉤鉤船長的望遠鏡', who: 'hook' },
  bell: { n: '麋鹿王的鈴鐺', who: 'deer' },
  quilt: { n: '飛龍小時候的毯子', who: 'dragon' },
};
