// ============================================================
//  數值和資料：難度、魔法、寶物（不碰畫面，Node 就能測）
// ============================================================
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
const TS = 64;                      // 一格的大小
const STEP = 1 / 60;                // 規則一次走多久
// 維維：走路沒聲音、跑步有聲音。body 是腳下碰撞的半寬半高
const PV = { walk: 184, run: 300, vase: 84, bx: 15, by: 10, noise: 200, bell: 320, jingle: 420, reach: 78 };
// 小貓：巡邏和追人的速度、轉頭多快、看多遠（暗處一定看到 near，亮處看到 far）、看多寬（半角）
const CAT = { walk: 114, hurry: 170, chase: 236, turn: 6.2, near: 215, far: 420, half: 0.42, grab: 40, bump: 34, give: 3 };
// 密道：爬多快（比跑步快）、咕咕的羅盤多近開始亮（有風、很近）
const TUN = { v: 420, warm: 620, hot: 250 };
// 每一種房間用什麼東西蓋住密道（畫面照這個畫，咕咕也照這個說）
const COVER = { tile: 'pic', wood: 'pic', stone: 'brick', hall: 'cloth', wool: 'cloth', bath: 'vent', study: 'book', vault: 'badge' };
const COVERN = { pic: '歪歪的月貓畫', brick: '紫色的磚頭', cloth: '飄來飄去的掛毯', vent: '圓圓的通風口', book: '有一本紅書的小書架', badge: '歪歪的月亮徽章', mat: '翹起一角的小地毯' };
// 胖胖貓：睡著時擋路的大小（半寬半高），醒來以後走得慢、追得慢
const FAT = { w: 56, h: 34, walk: 0.82, chase: 0.84, see: 0.92, yawn: 0.9, look: 2.6 };
// 濕腳印：濕了以後走多遠才會自己乾、每隔多遠一個腳印、腳印留幾秒。雙胞胎貓：站在中心旁邊多遠、一秒轉多少（弧度）
const WET = { far: 760, gap: 40, life: 12, fade: 3 };
const PAIR = { r: 21, spin: 0.66 };
// 貓頭鷹石像：視線多窄、看多遠（比小貓遠）、叫多久、叫聲傳多遠、光移走以後多久才醒；sweep 掃過去幾秒，hold 在兩邊停多久
const STONE = { half: 0.88, see: 2, call: 1.5, hear: 1000, wake: 1, sweep: 2.1, hold: 0.5 };
// 毛線貓大王：提著燈籠，暗處和亮處都看得比較遠（倍數）、走得慢一點、吹哨子傳多遠、玩毛線球幾秒
const CHIEF = { near: 1.45, far: 1.2, walk: 0.86, chase: 0.95, call: 640, play: 3 };
// 雲：飄走以前幾秒開始預告。最後的搖籃曲：一句幾秒、沒按準算多少、唱多近、太早按不算
const CLOUD = { soon: 1.6 };
const SONG = { beat: 1.7, miss: 0.25, reach: 130, early: 0.5 };
const DIFFS = {
  easy: { n: '輕鬆', t: '小貓走得慢、看得近。快被看到時，咕咕會先叫你', see: 2, walk: 0.8, range: 0.82, chase: 0.8, king: 58, cloud: 1.25, sing: 0.45, warn: 1, bait: 1, help: 1, back: 'hide' },
  normal: { n: '普通', t: '被看到還有一點時間躲。被抓到，回上一個衣櫃', see: 1.2, walk: 1, range: 1, chase: 1, king: 69, cloud: 1, sing: 0.34, warn: 0, bait: 1, help: 1, back: 'hide' },
  hard: { n: '挑戰', t: '小貓比較快，一下子就認出你。被抓到，回到窗邊', see: 0.7, walk: 1.16, range: 1, chase: 1.1, king: 83, cloud: 0.86, sing: 0.26, warn: 0, bait: 0, help: 0, back: 'start' },
};
// 魔法：用過以後等幾秒
const SPELLS = {
  yarn: { n: '毛線球', wait: 8, play: 5, far: 4.4, hear: 330 },
  vase: { n: '變花瓶', wait: 5, last: 10 },
  twin: { n: '分身', wait: 12, last: 4, near: 260 },
  mist: { n: '星霧隱身', wait: 14, last: 3 },
  lull: { n: '搖籃曲', wait: 18, last: 8, far: 460 },
};
// 第幾層開始有什麼魔法（打完前一層的夢遊關就學會）
const spellsOf = floors => ({ yarn: true, vase: floors >= 1, twin: floors >= 2, mist: floors >= 3, lull: floors >= 4 });
const FLOORS = [
  { n: '廚房和餐廳', sub: '好香的味道，還有好多小貓', song: 'sneak', gain: 'vase', open: true },
  { n: '毛線大廳', sub: '踩到鈴鐺地毯會叮叮響', song: 'wool', gain: 'twin', open: true },
  { n: '泡泡澡堂', sub: '濕濕的腳印會洩漏祕密', song: 'bath', gain: 'mist', open: true },
  { n: '鏡子書房', sub: '月光會轉彎', song: 'study', gain: 'lull', open: true },
  { n: '月光寶庫', sub: '雲飄過來，月光就不見了', song: 'moonlit', gain: '', open: true },
];
const GAINS = { vase: ['變花瓶', '變成花瓶站著不動，小貓就認不出來。走動會被懷疑'], twin: ['分身', '原地留下一個分身。小貓跑去追它的時候，你趕快溜走'], mist: ['星霧隱身', '3 秒內小貓看不見你，可以走動。跑步的聲音和濕腳印還是會被發現'], lull: ['搖籃曲', '唱給最近的一隻小貓聽，牠會睡 8 秒。正在追你的也會睡著'] };
// 寶物：名字、主人、拿到時咕咕說的話
const TREASURES = {
  cup: { n: '師父的茶杯', who: 'master' },
  scope: { n: '鉤鉤船長的望遠鏡', who: 'hook' },
  bell: { n: '麋鹿王的鈴鐺', who: 'deer' },
  quilt: { n: '飛龍小時候的毯子', who: 'dragon' },
  crown: { n: '巴頓的王冠', who: 'barton' },
  scarf: { n: '雪姬的紅圍巾', who: 'yuki' },
  basket: { n: '團團的籃子', who: 'tuan' },
  lamp: { n: '小影的小夜燈', who: 'shade' },
  duck: { n: '克拉肯的泡澡鴨子', who: 'kraken' },
  conch: { n: '鯨魚的大海螺', who: 'whale' },
  ship: { n: '老船長的船鈴', who: 'keeper' },
  stars: { n: '諾克斯的星星瓶', who: 'noxx' },
  gear: { n: '鐘錶匠的小齒輪', who: 'clocker' },
  quill: { n: '渡鴉的羽毛筆', who: 'raven' },
  tome: { n: '莫恩的舊魔法書', who: 'moen' },
  music: { n: '媽媽的月亮音樂盒', who: 'mama' },
  acorn: { n: '歐克的第一顆橡實', who: 'oak' },
  glove: { n: '爸爸的旅行手套', who: 'papa' },
  pillow: { n: '夢魘的枕頭', who: 'night' },
  cookie: { n: '月貓王的餅乾盒', who: 'king' },
};
