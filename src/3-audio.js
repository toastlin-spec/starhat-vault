// 由 tools/extract-art.py 從第一作抽出，請不要手改
// ============================================================
//  音效與音樂（沿用原作，Web Audio 即時合成）
// ============================================================
let AC = null, noiseBuf = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (AC && AC.state === 'suspended') AC.resume();
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
  if (!AC || save.muted) return;
  const t0 = AC.currentTime + delay;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function ensureNoise() {
  if (noiseBuf) return;
  noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function noise(dur, vol = 0.15, freq = 1200, delay = 0) {
  if (!AC || save.muted) return;
  ensureNoise();
  const t0 = AC.currentTime + delay;
  const src = AC.createBufferSource(); src.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(f).connect(g).connect(AC.destination); src.start(t0, Math.random() * 0.4, Math.min(dur, 0.6));
}
const SOUNDS = {
  click:   [40,  () => tone(660, 0.06, 'triangle', 0.08)],
  fire:    [60,  () => { noise(0.2, 0.08, 2600); tone(320, 0.18, 'sawtooth', 0.04, 0.5); }],
  boom:    [70,  () => { noise(0.35, 0.18, 900); tone(130, 0.3, 'sine', 0.16, 0.4); }],
  ice:     [60,  () => { tone(1700, 0.18, 'triangle', 0.07, 1.6); noise(0.2, 0.06, 6000); }],
  zap:     [60,  () => { for (let i = 0; i < 3; i++) tone(700 + Math.random() * 900, 0.07, 'square', 0.04, 0.3, i * 0.04); noise(0.3, 0.14, 3500); }],
  thunder: [100, () => { noise(0.6, 0.25, 1800); tone(90, 0.5, 'sawtooth', 0.1, 0.5); }],
  shield:  [100, () => { tone(440, 0.4, 'sine', 0.09, 2); tone(660, 0.4, 'sine', 0.06, 2, 0.05); }],
  heal:    [100, () => [523, 659, 784].forEach((f, i) => tone(f, 0.25, 'sine', 0.08, 0, i * 0.07))],
  freeze:  [100, () => { tone(2200, 0.3, 'triangle', 0.07, 0.5); noise(0.4, 0.1, 7000); }],
  timestop:[100, () => { tone(880, 0.6, 'sine', 0.1, 0.25); tone(440, 0.6, 'sine', 0.08, 0.25, 0.1); }],
  star:    [100, () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, 0, i * 0.08))],
  fizzle:  [150, () => tone(220, 0.15, 'square', 0.04, 0.6)],
  castle:  [120, () => noise(0.16, 0.12, 450)],
  blast:   [80,  () => { noise(0.4, 0.2, 700); tone(90, 0.35, 'sine', 0.15, 0.4); }],
  coin:    [70,  () => { tone(988, 0.07, 'square', 0.03); tone(1319, 0.1, 'square', 0.03, 0, 0.06); }],
  heal2:   [200, () => tone(700, 0.2, 'sine', 0.05, 1.3)],
  roar:    [500, () => { noise(0.8, 0.2, 500); tone(110, 0.8, 'sawtooth', 0.12, 0.6); }],
  win:     [500, () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, 0, i * 0.12))],
  lose:    [500, () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, 0, i * 0.16))],
  levelup: [500, () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.2, 'square', 0.05, 0, 0.6 + i * 0.09))],
  buy:     [80,  () => { tone(784, 0.08, 'square', 0.05); tone(1175, 0.15, 'square', 0.05, 0, 0.08); }],
  missile: [80,  () => [1319, 1568, 1760].forEach((f, i) => tone(f, 0.12, 'triangle', 0.04, 1.2, i * 0.05))],
  poof:    [100, () => { noise(0.25, 0.1, 3000); tone(600, 0.2, 'sine', 0.06, 1.8); }],
  wind:    [120, () => noise(0.9, 0.12, 900)],
  quake:   [200, () => { noise(1.0, 0.3, 300); tone(55, 0.9, 'sine', 0.2, 0.6); }],
  holy:    [120, () => [880, 1109, 1319].forEach((f, i) => tone(f, 0.6, 'sine', 0.05, 0, i * 0.04))],
  surge:   [200, () => [523, 784, 1047, 1568].forEach((f, i) => tone(f, 0.25, 'square', 0.04, 1.1, i * 0.06))],
  crack:   [150, () => { noise(0.3, 0.15, 5000); tone(1800, 0.2, 'triangle', 0.05, 0.4); }],
  bell:    [300, () => [523, 784, 1047, 1568].forEach((f, i) => tone(f, 1.4 - i * 0.2, 'sine', 0.1 - i * 0.02, 0, i * 0.02))],
  tick:    [150, () => { tone(1800, 0.04, 'square', 0.04); tone(1200, 0.04, 'square', 0.04, 0, 0.12); }],
};
const sfxLast = {};
const SFX = {};
for (const k in SOUNDS) SFX[k] = () => {
  const n = performance.now();
  if (n - (sfxLast[k] || 0) < SOUNDS[k][0]) return;
  sfxLast[k] = n; SOUNDS[k][1]();
};
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const ALL8 = [0, 1, 2, 3, 4, 5, 6, 7];
const TRACKS = {
  title:   { bpm: 92, lead: 'triangle', leadVol: 0.07, len: 1.8, padVol: 0.018, bassType: 'sine', bassVol: 0.08, bassPat: [0, 4],
             chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], bass: [36, 33, 41, 43],
             mel: [72, 0, 76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 72, 0, 0, 0, 69, 0, 72, 0, 77, 0, 76, 74, 74, 0, 71, 0, 74, 0, 0, 0],
             kick: [0], hat: [2, 6] },
  grass:   { bpm: 120, lead: 'square', leadVol: 0.035, len: 1.2, padVol: 0.015, bassType: 'triangle', bassVol: 0.09, bassPat: [0, 2, 4, 6], bassOct: true,
             chords: [[65, 69, 72], [60, 64, 67], [62, 65, 69], [58, 62, 65]], bass: [41, 36, 38, 46],
             mel: [77, 0, 77, 79, 81, 0, 77, 0, 76, 0, 72, 0, 76, 79, 0, 0, 74, 0, 77, 0, 81, 0, 79, 77, 74, 0, 77, 0, 76, 0, 0, 0],
             kick: [0, 4], snare: [2, 6], hat: ALL8 },
  snow:    { bpm: 96, lead: 'sine', leadVol: 0.08, len: 3, padVol: 0.02, bassType: 'sine', bassVol: 0.08, bassPat: [0],
             chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], bass: [45, 41, 48, 43],
             mel: [76, 0, 0, 72, 74, 0, 76, 0, 77, 0, 0, 76, 72, 0, 69, 0, 72, 0, 76, 0, 79, 0, 0, 76, 74, 0, 0, 71, 74, 0, 0, 0],
             kick: [0], hat: [2, 6] },
  volcano: { bpm: 126, lead: 'square', leadVol: 0.035, len: 1.1, padVol: 0.012, bassType: 'sawtooth', bassVol: 0.045, bassPat: ALL8,
             chords: [[62, 65, 69], [62, 65, 69], [58, 62, 65], [57, 61, 64]], bass: [38, 38, 46, 45],
             mel: [74, 0, 77, 0, 81, 0, 77, 74, 76, 0, 74, 0, 72, 0, 69, 0, 70, 0, 74, 0, 77, 0, 74, 70, 73, 0, 76, 0, 81, 0, 0, 0],
             kick: [0, 3, 4], snare: [2, 6], hat: ALL8 },
  boss:    { bpm: 148, lead: 'square', leadVol: 0.04, len: 1, padVol: 0.012, bassType: 'sawtooth', bassVol: 0.05, bassPat: ALL8, bassOct: true,
             chords: [[64, 67, 71], [60, 64, 67], [62, 66, 69], [59, 63, 66]], bass: [40, 36, 38, 35],
             mel: [76, 0, 79, 76, 83, 0, 79, 0, 72, 0, 76, 72, 79, 0, 76, 0, 74, 0, 78, 74, 81, 0, 78, 74, 71, 0, 75, 78, 83, 0, 0, 0],
             kick: [0, 2, 4, 6], snare: [2, 6], hat: [1, 3, 5, 7] },
  sky:     { bpm: 112, lead: 'triangle', leadVol: 0.07, len: 1.6, padVol: 0.018, bassType: 'triangle', bassVol: 0.08, bassPat: [0, 3, 4], bassOct: true,
             chords: [[67, 71, 74], [64, 67, 71], [60, 64, 67], [62, 66, 69]], bass: [43, 40, 48, 50],
             mel: [79, 0, 83, 0, 86, 0, 83, 81, 79, 0, 76, 0, 79, 0, 0, 0, 76, 0, 79, 0, 84, 0, 83, 81, 81, 0, 78, 0, 81, 0, 0, 0],
             kick: [0, 4], snare: [4], hat: [2, 6] },
  void:    { bpm: 118, lead: 'sine', leadVol: 0.08, len: 2.2, padVol: 0.02, bassType: 'sawtooth', bassVol: 0.04, bassPat: [0, 3, 4, 7],
             chords: [[60, 63, 67], [56, 60, 63], [53, 56, 60], [55, 59, 62]], bass: [36, 32, 41, 43],
             mel: [72, 0, 75, 0, 79, 0, 77, 75, 75, 0, 72, 0, 68, 0, 0, 0, 68, 0, 72, 0, 77, 0, 75, 72, 71, 0, 74, 0, 79, 0, 0, 0],
             kick: [0, 4], snare: [6], hat: ALL8 },
  crystal: { bpm: 104, lead: 'triangle', leadVol: 0.07, len: 1.8, padVol: 0.018, bassType: 'sine', bassVol: 0.08, bassPat: [0, 3, 4, 6],
             chords: [[65, 69, 72], [62, 65, 69], [58, 62, 65], [60, 64, 67]], bass: [41, 38, 46, 48],
             mel: [84, 81, 77, 81, 84, 0, 86, 84, 81, 77, 74, 77, 81, 0, 0, 0, 82, 77, 74, 77, 82, 0, 84, 82, 79, 76, 72, 76, 79, 0, 0, 0],
             kick: [0, 4], hat: [2, 6] },
  forest:  { bpm: 100, lead: 'sine', leadVol: 0.08, len: 2, padVol: 0.02, bassType: 'triangle', bassVol: 0.08, bassPat: [0, 4, 6],
             chords: [[62, 65, 69], [60, 64, 67], [58, 62, 65], [57, 60, 64]], bass: [38, 36, 34, 33],
             mel: [74, 0, 72, 74, 77, 0, 74, 0, 72, 0, 69, 0, 72, 0, 0, 0, 70, 0, 69, 70, 74, 0, 72, 0, 69, 0, 0, 67, 69, 0, 0, 0],
             kick: [0, 4], hat: [2, 6] },
  ocean:   { bpm: 116, lead: 'triangle', leadVol: 0.07, len: 1.5, padVol: 0.018, bassType: 'triangle', bassVol: 0.08, bassPat: [0, 3, 4, 6], bassOct: true,
             chords: [[65, 69, 72], [62, 65, 69], [58, 62, 65], [60, 64, 67]], bass: [41, 38, 46, 48],
             mel: [77, 0, 81, 0, 84, 81, 0, 77, 79, 0, 77, 0, 74, 0, 0, 0, 74, 0, 77, 0, 82, 0, 81, 79, 79, 0, 77, 0, 76, 0, 0, 0],
             kick: [0, 4], snare: [4], hat: [2, 6] },
  clock:   { bpm: 108, lead: 'square', leadVol: 0.035, len: 0.9, padVol: 0.016, bassType: 'triangle', bassVol: 0.08, bassPat: [0, 2, 4, 6],
             chords: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], bass: [45, 41, 43, 40],
             mel: [76, 0, 72, 0, 69, 0, 72, 76, 74, 0, 71, 0, 67, 0, 71, 74, 72, 0, 69, 0, 65, 0, 69, 72, 71, 0, 68, 0, 64, 0, 0, 0],
             kick: [0, 4], hat: ALL8 },
  // 聖誕活動（原創曲，鈴鐺般的高音鼓點）
  xmas:    { bpm: 132, lead: 'triangle', leadVol: 0.07, len: 1.4, padVol: 0.018, bassType: 'triangle', bassVol: 0.08, bassPat: [0, 2, 4, 6], bassOct: true,
             chords: [[60, 64, 67], [65, 69, 72], [62, 65, 69], [55, 59, 62]], bass: [36, 41, 38, 43],
             mel: [72, 0, 76, 79, 84, 0, 79, 0, 81, 79, 77, 76, 77, 0, 0, 0, 77, 0, 81, 0, 84, 81, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0],
             kick: [0, 4], hat: ALL8 },
  dream:   { bpm: 84, lead: 'sine', leadVol: 0.08, len: 3, padVol: 0.02, bassType: 'sine', bassVol: 0.07, bassPat: [0, 4],
             chords: [[65, 69, 72], [62, 65, 69], [58, 62, 65], [60, 64, 67]], bass: [41, 38, 34, 36],
             mel: [84, 0, 81, 0, 77, 0, 81, 0, 79, 0, 0, 0, 76, 0, 0, 0, 81, 0, 77, 0, 74, 0, 77, 0, 76, 0, 0, 0, 72, 0, 0, 0],
             kick: [0], hat: [4] },
};
const Music = { cur: null, step: 0, next: 0, gain: null };
function setMusic(name) {
  if (Music.cur === name) return;
  Music.cur = name; Music.step = 0; Music.next = 0;
}
function mnote(freq, t, dur, type, vol, attack = 0.01) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(Music.gain); o.start(t); o.stop(t + dur + 0.05);
}
function mnoise(t, dur, vol, freq, type = 'highpass') {
  ensureNoise();
  const src = AC.createBufferSource(); src.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(Music.gain); src.start(t, Math.random() * 0.4, dur + 0.02);
}
function scheduleStep(tr, s, t, sd) {
  const bar = s >> 3, beat = s & 7;
  if (tr.mel[s]) mnote(midi(tr.mel[s]), t, sd * tr.len, tr.lead, tr.leadVol);
  if (beat === 0) for (const n of tr.chords[bar]) mnote(midi(n), t, sd * 8, 'sine', tr.padVol, 0.15);
  if (tr.bassPat.includes(beat)) mnote(midi(tr.bass[bar] + (tr.bassOct && beat % 2 ? 12 : 0)), t, sd * 0.9, tr.bassType, tr.bassVol);
  if (tr.kick && tr.kick.includes(beat)) {
    const o = AC.createOscillator(), g = AC.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    o.connect(g).connect(Music.gain); o.start(t); o.stop(t + 0.2);
  }
  if (tr.snare && tr.snare.includes(beat)) mnoise(t, 0.12, 0.08, 1500, 'bandpass');
  if (tr.hat && tr.hat.includes(beat)) mnoise(t, 0.04, 0.03, 7000);
}
function musicTick() {
  if (!AC || document.hidden) return;
  if (!Music.gain) { Music.gain = AC.createGain(); Music.gain.gain.value = 0; Music.gain.connect(AC.destination); }
  const vol = save.musicOff || !Music.cur ? 0 : (Music.duck ? 0.25 : 0.6);
  Music.gain.gain.setTargetAtTime(vol, AC.currentTime, 0.15);
  if (!Music.cur || save.musicOff) return;
  const tr = TRACKS[Music.cur], sd = 60 / tr.bpm / 2;
  if (Music.next < AC.currentTime) Music.next = AC.currentTime + 0.05;
  while (Music.next < AC.currentTime + 0.3) {
    scheduleStep(tr, Music.step, Music.next, sd);
    Music.next += sd; Music.step = (Music.step + 1) % 32;
  }
}
setInterval(musicTick, 80);
