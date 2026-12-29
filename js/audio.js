// ───────── دەنگەکان ─────────
// هیچ مۆسیقایەک نییە. هەموو دەنگەکان دەنگی سرووشتی و ژینگەیین (با، چۆلەکە، سیسرک،
// پێ، کارتۆن، کاغەز، سکانەر) و ڕاستەوخۆ بە Web Audio دروست دەکرێن، بۆیە فایلی دەنگ پێویست نییە.
import { EVENT_VOICES } from './evoices.js';
import { S } from './state.js';
import { LINES, line, RECORDED, TRACKS, TRACK_FILES, KHUTBA_FILES, KHUTBA_COUNT, AUDIO_EXT } from './lines.js';
import { unzip } from './unzip.js';

let ctx, out, noise, wind, crickets, hum, rain, drops, traffic;

export function startAudio() {
  if (!ctx) unlockAudio();
  if (ctx) { ctx.resume?.(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  out = ctx.createGain();
  out.gain.value = S.sound ? 0.9 : 0;
  out.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  wind = loop('lowpass', 380, 0.7);
  hum = loop('bandpass', 118, 9);
  crickets = loop('bandpass', 4600, 22);
  rain = loop('highpass', 1500, 0.3); drops = loop('bandpass', 620, 0.6); traffic = loop('lowpass', 210, 0.9);
  const lfo = ctx.createOscillator(), g = ctx.createGain();   // هەڵکردنی با
  lfo.frequency.value = 0.09; g.gain.value = 170;
  lfo.connect(g).connect(wind.filter.frequency); lfo.start();
}
export function setSound(on) {
  S.sound = on; if (!on) hushVoice();
  if (now) now.volume = on ? 1 : 0;
  if (ctx) out.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05);
}
export function suspend(hidden) { if (now && !held) hidden ? now.pause() : now.play().catch(() => {}); if (ctx) hidden ? ctx.suspend() : ctx.resume(); }

function loop(type, freq, q) {
  const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  src.buffer = noise; src.loop = true;
  filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(out);
  src.start(0, Math.random());
  return { filter, gain };
}
/** تەقەیەکی کورتی ژاوەژاو: بنەمای زۆربەی دەنگە سرووشتییەکان */
function burst({ type = 'bandpass', f = 1000, to = f, q = 1, dur = 0.1, vol = 0.3, delay = 0 }) {
  if (!ctx || deaf) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise;
  fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(out);
  s.start(t, Math.random() * 1.5, dur + 0.05);
}
/** دەنگی یەکسان، وەک تووتی تەلەفۆن */
function steady(f, dur, vol) {
  if (!ctx || deaf) return; const t = ctx.currentTime, g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + dur - 0.03); g.gain.linearRampToValueAtTime(0.0001, t + dur); g.connect(out);
  for (const [k, v] of [[1, 1], [2, 0.22], [3, 0.1]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.frequency.value = f * k; q.gain.value = v; o.connect(q); q.connect(g); o.start(t); o.stop(t + dur + 0.02); }
}
function tone(f, to, dur, vol, delay = 0) {
  if (!ctx || deaf) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}

export const sfx = {
  step: (v = 1) => burst({ type: 'lowpass', f: 420 + Math.random() * 160, to: 130, dur: 0.09, vol: 0.2 * v }),
  toot: () => steady(425, 0.85, 0.2),      // تووت
  hang: () => { for (const d of [0, 0.16]) tone(480, 480, 0.09, 0.1, d); }, sms: () => { tone(1320, 1320, 0.09, 0.11); tone(1760, 1760, 0.16, 0.11, 0.12); },
  alarm: (v = 1) => { tone(980, 1240, 0.24, 0.11 * v); tone(1240, 940, 0.26, 0.11 * v, 0.27); },
  scan: () => tone(1850, 1850, 0.09, 0.13),                       // سکانەری ڕاستەقینە
  place: () => { burst({ f: 900, to: 300, dur: 0.07, vol: 0.32 }); burst({ type: 'lowpass', f: 220, to: 90, dur: 0.1, vol: 0.4 }); },
  box: () => { burst({ type: 'lowpass', f: 600, to: 140, dur: 0.2, vol: 0.45 }); burst({ f: 2200, to: 900, dur: 0.12, vol: 0.08, delay: 0.05 }); },
  tear: () => { for (let i = 0; i < 4; i++) burst({ f: 1500 + Math.random() * 1500, dur: 0.06, vol: 0.12, delay: i * 0.05 }); },
  snip: () => { for (const d of [0, 0.13]) { burst({ type: 'highpass', f: 5200, to: 7600, dur: 0.035, vol: 0.2, delay: d }); burst({ type: 'bandpass', f: 3100, to: 4300, q: 3, dur: 0.045, vol: 0.16, delay: d + 0.035 }); } },
  note: () => { burst({ type: 'highpass', f: 2600, to: 5200, dur: 0.09, vol: 0.12 }); burst({ type: 'highpass', f: 4200, to: 2500, dur: 0.07, vol: 0.08, delay: 0.08 }); },
  drawer: () => { burst({ type: 'lowpass', f: 900, to: 200, dur: 0.22, vol: 0.4 }); for (let i = 0; i < 5; i++) burst({ f: 5200 + Math.random() * 2600, q: 18, dur: 0.07, vol: 0.3, delay: 0.08 + Math.random() * 0.16 }); },
  cooler: () => { burst({ type: 'lowpass', f: 900, to: 300, dur: 0.16, vol: 0.2 }); burst({ type: 'bandpass', f: 220, to: 160, q: 2, dur: 0.6, vol: 0.05 }); },
  door: () => burst({ type: 'bandpass', f: 320, to: 900, q: 0.8, dur: 0.5, vol: 0.12 }),
  tap: () => burst({ f: 1700, to: 800, dur: 0.035, vol: 0.14 }),
  no: () => burst({ type: 'lowpass', f: 260, to: 110, dur: 0.16, vol: 0.4 }),
  phone: () => { for (const d of [0, 0.32, 1.1, 1.42]) burst({ type: 'bandpass', f: 175, to: 165, q: 6, dur: 0.26, vol: 1.1, delay: d }); },      // لەرینەوەی مۆبایل
  ring: () => { for (const d of [0, 0.62]) for (let i = 0; i < 9; i++) { tone(1180, 1175, 0.024, 0.075, d + i * 0.05); tone(1470, 1465, 0.022, 0.055, d + i * 0.05 + 0.025); burst({ f: 3300, q: 14, dur: 0.03, vol: 0.12, delay: d + i * 0.05 }); } },      // زەنگی تەلەفۆنی دووکان
  mop: () => { burst({ type: 'bandpass', f: 700, to: 1700, q: 0.7, dur: 0.28, vol: 0.16 }); burst({ type: 'bandpass', f: 1600, to: 600, q: 0.7, dur: 0.3, vol: 0.14, delay: 0.26 }); },
  thunder: () => { burst({ type: 'lowpass', f: 900, to: 90, dur: 0.5, vol: 0.7 }); burst({ type: 'lowpass', f: 160, to: 45, dur: 2.4, vol: 1.3, delay: 0.22 }); burst({ type: 'lowpass', f: 110, to: 40, dur: 1.8, vol: 0.9, delay: 1.3 }); },
  meow: () => { tone(560, 820, 0.16, 0.1); tone(820, 470, 0.34, 0.09, 0.15); },
  crackle: (v = 1) => { for (let i = 0; i < 7; i++) burst({ f: 900 + Math.random() * 2600, to: 500, dur: 0.04, vol: 0.22 * v, delay: Math.random() * 0.5 }); burst({ type: 'lowpass', f: 260, to: 120, dur: 0.7, vol: 0.3 * v }); },
  splash: () => { burst({ type: 'highpass', f: 1500, to: 700, dur: 0.32, vol: 0.22 }); burst({ type: 'lowpass', f: 700, to: 200, dur: 0.2, vol: 0.3 }); },
  flap: () => { for (let i = 0; i < 9; i++) burst({ type: 'bandpass', f: 900 + Math.random() * 700, to: 420, q: 1.2, dur: 0.05, vol: 0.2 - i * 0.012, delay: 0.25 + i * 0.075 + Math.random() * 0.02 }); },
  scale: () => burst({ f: 2600, to: 1500, q: 5, dur: 0.07, vol: 0.2 }),
  pour: () => { burst({ type: 'bandpass', f: 420 + Math.random() * 160, to: 300, q: 2.4, dur: 0.24, vol: 0.2 }); burst({ type: 'lowpass', f: 180, to: 140, dur: 0.24, vol: 0.12 }); },
  engine: (hi, k) => burst({ type: 'lowpass', f: (hi ? 150 : 80) + k * (hi ? 190 : 110), to: (hi ? 130 : 70) + k * (hi ? 170 : 90), dur: 0.2, vol: 0.13 + k * 0.1 }),
  truck: () => { burst({ type: 'lowpass', f: 90, to: 170, dur: 1.3, vol: 0.6 }); burst({ type: 'lowpass', f: 500, to: 120, dur: 0.25, vol: 0.5, delay: 1.25 }); },
};

// ───────── دەنگی تۆمارکراو: قسەکان، بانگ، قورئان و وتار ─────────
// iPhone تەنها ڕێگە بەو Audioـە دەدات کە لە کاتی دەستلێداندا کراوەتەوە، بۆیە دوو دانەی هاوبەش بەکاردێن
const long = new Audio(), short = new Audio(), SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
export function unlockAudio() { for (const a of [long, short]) { a.src = SILENT; a.play().catch(() => {}); } }
const tracks = {}; let now = null, playing = false, url = null;      // tracks: ناو ← ناونیشان، Blob، یان STORED (لە ئامێرەکەدایە و هێشتا نەخوێنراوەتەوە)
/**
 * ڕستەیەکی کورت؛ topic یان {id} لە lines.js. نووسین و دەنگ هەمیشە پێکەوە دەردەکەون:
 * show(درێژی بە چرکە): کاتێک دەنگەکە بەڕاستی دەست پێدەکات (یان یەکسەر بە ٠، ئەگەر دەنگ نەبێت). end: کە تەواو بوو
 * now: قسەی پێشوو دەبڕێت. me: قسەی خۆت (دووکاندار)، پێش قسەی کڕیاران دەکەوێت. wait: چەند چرکە لە نۆرەدا دەمێنێتەوە
 * دەگەڕێنێتەوە: ئایا دەنگەکە دەبیسترێت؟
 */
export function voice(l, who, now = false, me = false, { show, end, wait = me ? 5 : 2.2 } = {}) {
  const id = typeof l === 'string' ? line(l, who).id : l.id, src = 'v' + id; if (now) hushVoice();
  if (!S.sound || !tracks[src] || deaf) { show?.(0); return false; }
  const x = { src, me, show, end }; if (!cur) { speak(x); return true; }
  const k = me ? lineQ.findIndex(q => !q.me) : -1; k < 0 ? lineQ.push(x) : lineQ.splice(k, 0, x);
  x.late = setTimeout(() => { const i = lineQ.indexOf(x); if (i < 0) return; lineQ.splice(i, 1); x.show?.(0); x.end?.(); }, wait * 1000); return true;
}
/** هەموو قسەکان دەبڕێت */
export function hushVoice() { for (const q of lineQ) clearTimeout(q.late); lineQ.length = 0; if (cur) { clearTimeout(cur.guard); cur = null; said++; short.pause(); } }
export const talkingNow = () => !!cur;
const lineQ = []; let cur = null, said = 0;
async function speak(x) {
  clearTimeout(x.late); cur = x; const mine = ++said, k = x.src; let done = false, shown = false;
  const over = () => { if (mine !== said || done) return; done = true; clearTimeout(x.guard); cur = null; if (!shown) x.show?.(0); x.end?.(); if (!cur && lineQ.length) speak(lineQ.shift()); };
  x.guard = setTimeout(over, 9000);
  const src = typeof tracks[k] === 'string' || tracks[k] instanceof Blob ? tracks[k] : await fetchTrack(k); if (mine !== said) return; if (!src) return over();
  if (shortUrl) URL.revokeObjectURL(shortUrl); shortUrl = typeof src === 'string' ? null : URL.createObjectURL(src);
  short.onplaying = () => { if (mine !== said || shown) return; shown = true; const d = isFinite(short.duration) ? short.duration : 4; clearTimeout(x.guard); x.guard = setTimeout(over, (d + 1.5) * 1000); x.show?.(d); };
  short.onended = short.onerror = over; short.src = shortUrl || src; short.play().catch(over);
}
/** کاتێک یاریزان لە دووکان نییە، هیچ دەنگێکی ناو دووکان نابیستێت: from(ئایا لەوێیە؟، کارەکە) */
let deaf = false;
export function from(here, f) { const o = deaf; deaf = !here; try { return f(); } finally { deaf = o; } }
export const hears = () => !deaf;
/** کارێک دوای ماوەیەک، بە هەمان دۆخی بیستنەوە */
export function later(f, ms) { const d = deaf; setTimeout(() => from(!d, f), ms); }
/** پێشوەختە دابەزاندنی دەنگەکان، تا لە کاتی قسەکردندا دوا نەکەون */
export async function warm(ids) { for (const id of ids) { const u = tracks['v' + id]; if (typeof u === 'string') await fetch(u).then(r => r.blob()).catch(() => {}); } }
let shortUrl = null; let every = null;
/** هەموو ژمارەکانی دەنگ */
const VOICES = () => { if (every) return every; every = new Set([...LINES.map(l => l[0]), ...EVENT_VOICES, 541]); for (let i = 1; i <= 40; i++) every.add(150 + i).add(500 + i); return every; };
export const voiceCount = () => [Object.keys(tracks).filter(k => /^v\d+$/.test(k)).length, VOICES().size];
const STORED = 1, CLOUD = 2; let base = null, fromCloud = null;
const db = () => base ??= new Promise((ok, no) => { const q = indexedDB.open('kurdish-market', 2); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('f')) q.result.createObjectStore('f'); }; q.onsuccess = () => ok(q.result); q.onerror = no; }).catch(e => { base = null; throw e; });
/** دەنگێک لە بیرگەی ئامێرەکە دەخوێنێتەوە */
async function fetchTrack(k) {
  if (tracks[k] === CLOUD) { const b = await Promise.resolve(fromCloud?.(k)).catch(() => null); if (b) await saveTrack(k, b); return b; }
  if (tracks[k] !== STORED) return tracks[k];
  try { const q = (await db()).transaction('f').objectStore('f').get(k); const b = await new Promise(ok => { q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); if (tracks[k] === STORED) { if (b) tracks[k] = b; else delete tracks[k]; } return tracks[k]; } catch { return null; }
}
/** ئەو دەنگانەی لەسەر ئەم ئامێرە (یان لەناو وێبسایتەکەدا) هەن */
export const deviceTracks = () => Object.keys(tracks).filter(k => tracks[k] && tracks[k] !== CLOUD);
export async function blobOf(k) { const x = tracks[k]; if (typeof x === 'string') { const r = await fetch(x); return r.ok ? r.blob() : null; } return x instanceof Blob ? x : fetchTrack(k); }
/** دەنگەکانی Firebase: تەنها کاتێک پێویست بن دادەبەزن، دواتر لەسەر ئامێرەکە دەمێننەوە */
export function setCloud(keys, get) { fromCloud = get; for (const k in tracks) if (tracks[k] === CLOUD) delete tracks[k]; for (const k of keys) tracks[k] ??= CLOUD; }
export async function saveTrack(k, file) {
  tracks[k] = file;
  try { const tx = (await db()).transaction('f', 'readwrite'); tx.objectStore('f').put(file, k); return await new Promise(ok => { tx.oncomplete = () => ok(true); tx.onerror = tx.onabort = () => ok(false); }); } catch { return false; }      // false: تەنها بۆ ئەم جارە
}
export async function loadTracks() {
  if (TRACK_FILES) for (const k in TRACKS) if (!(TRACK_FILES === 'short' && k.startsWith('khutba'))) tracks[k] = `audio/tracks/${k}.${AUDIO_EXT}`; for (const id of RECORDED) tracks['v' + id] = `audio/voice/${id}.${AUDIO_EXT}`;
  for (let i = 1; i <= KHUTBA_FILES; i++) tracks['khutba' + i] = `audio/khutba/${String(i).padStart(2, '0')}.${AUDIO_EXT}`;
  try { const q = (await db()).transaction('f').objectStore('f').getAllKeys(); await new Promise(ok => { q.onsuccess = () => { for (const k of q.result) if (!(tracks[k] instanceof Blob)) tracks[k] = STORED; ok(); }; q.onerror = ok; }); } catch { /* نییە */ }
}
export const hasTrack = k => !!tracks[k];
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
export const khutbas = () => Array.from({ length: KHUTBA_COUNT }, (_, i) => i + 1).filter(n => tracks['khutba' + n]);
/** ژمارەی وتار لە ناوی فایلەوە: «٠١_زنجیرە…» یان 01.mp3 */
export function khutbaNumber(name) { const m = digits(name.split('/').pop().replace(/\.\w+$/, '')).match(/\d+/), n = m ? +m[0] : 0; return n >= 1 && n <= KHUTBA_COUNT ? n : 0; }
/** ناوی دەنگ لە ناوی فایلەوە: adhan.mp3، fajr1.mp3، khutbafitr.mp3 … یان ژمارەی وتار */
export function trackOf(name) { const b = name.split('/').pop().replace(/\.\w+$/, '').trim().toLowerCase(); if (b in TRACKS) return b; const v = +(digits(b).match(/^\d+/)?.[0] || 0); if (VOICES().has(v)) return 'v' + v; const n = khutbaNumber(name); return n ? 'khutba' + n : ''; }
/** چەند فایلێک یان یەک zip پێکەوە زیاد دەکات */
export async function importKhutbas(files, tick) {
  const list = []; for (const f of files) if (/\.zip$/i.test(f.name) || f.type.includes('zip')) list.push(...await unzip(f)); else list.push({ name: f.name, blob: f });
  let ok = 0, kept = true; const audio = list.filter(x => /\.(mp3|m4a|aac|ogg|opus|wav)$/i.test(x.name)); try { await navigator.storage?.persist?.(); } catch { /* گرنگ نییە */ }
  for (const x of audio) { const k = trackOf(x.name); if (!k) continue; kept = await saveTrack(k, x.blob) && kept; tick?.(++ok, audio.length); } return { ok, kept };
}
let lock = null; const awake = on => { try { if (on) navigator.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => {}); else { lock?.release(); lock = null; } } catch { /* پشتگیری نییە */ } };
export async function playTrack(k, from = 0, loop = false) {
  stopTrack(); if (!tracks[k]) return; playing = true; const mine = ++turn, src = typeof tracks[k] === 'number' ? await fetchTrack(k) : tracks[k]; if (mine !== turn) return; if (!src) { setTimeout(() => { if (mine === turn) playing = false; }, 8000); return; }      // ئەگەر ئینتەرنێت نەبوو، نوێژەکە بێدەنگ بەردەوام دەبێت
  url = typeof src === 'string' ? null : URL.createObjectURL(src); const a = now = long; a.loop = loop; a.src = url || src; a.volume = S.sound ? 1 : 0;
  a.onloadedmetadata = () => { if (from > 0) a.currentTime = Math.min(from, a.duration - 5); };
  a.onended = a.onerror = () => { if (mine === turn) playing = false; }; a.play().catch(() => { if (mine === turn) playing = false; }); awake(true);
}
export function stopTrack() { held = false; turn++; now?.pause(); if (url) URL.revokeObjectURL(url); now = url = null; playing = false; awake(false); }
export const trackDone = () => !playing;
export const trackInfo = () => (now ? { at: now.currentTime, len: now.duration || 0, paused: held } : null);
let held = false, turn = 0;
export function seekTrack(d) { if (now) now.currentTime = Math.max(0, Math.min((now.duration || 1e9) - 1, now.currentTime + d)); }
export function holdTrack() { if (!now) return; held = !held; held ? now.pause() : now.play().catch(() => {}); }

let nextBird = 2, chirp = 0, nextThunder = 12;
/** ژینگە: لە ڕۆژدا چۆلەکە و با، لە شەودا سیسرک، نزیک ساردکەرەوە گڤەگڤ */
export function ambience(dt, { outside, night, fridge, car = 99, water = 0 }) {
  if (!ctx) return;
  const t = ctx.currentTime, set = (n, v) => n.gain.gain.setTargetAtTime(v, t, 0.4);
  set(wind, 0.05 + outside * 0.16);
  set(hum, 0.5 * fridge);
  const wet = S.weather === 'rain' ? 1 : 0;
  set(rain, wet * (0.02 + outside * 0.05) + water * water * 0.075); set(drops, wet * (0.05 + outside * 0.09) + water * 0.13); set(traffic, (0.25 + outside * 0.75) * 0.5 * Math.max(0, 1 - car / 16) ** 2);
  if (wet && (nextThunder -= dt) < 0) { nextThunder = 18 + Math.random() * 35; sfx.thunder(); }
  chirp += dt;
  crickets.gain.gain.setTargetAtTime((wet || S.weather === 'snow' ? 0 : night) * (0.25 + outside * 0.6) * (Math.sin(chirp * 21) > 0.2 && (chirp % 1.4) < 0.75 ? 1 : 0), t, 0.012);
  nextBird -= dt;
  if (nextBird < 0) {
    nextBird = 1.5 + Math.random() * 6;
    if (night < 0.3 && !wet && S.weather !== 'snow') {
      const v = 0.012 + outside * 0.035, base = 2600 + Math.random() * 1700, n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) tone(base * (0.9 + Math.random() * 0.3), base * (1.1 + Math.random() * 0.5), 0.06 + Math.random() * 0.05, v, i * (0.1 + Math.random() * 0.05));
    }
  }
}

/** هەموو دەنگەکان دادەبەزێنێت بۆ ناو ئامێرەکە، تا یارییەکە بەبێ ئینتەرنێت تەواو کاربکات */
export const soundFiles = () => [...new Set(Object.values(tracks).filter(v => typeof v === 'string' && v.startsWith('audio/')))];
export async function savedSounds() { try { const c = await caches.open('audio-v1'), have = new Set((await c.keys()).map(r => r.url)); return soundFiles().filter(f => have.has(new URL(f, location.href).href)).length; } catch { return 0; } }
export async function fetchSounds(tick) {
  const c = await caches.open('audio-v1'), list = soundFiles(); let n = 0, bad = 0; const one = async f => { const u = new URL(f, location.href).href; if (!await c.match(u)) { try { const r = await fetch(u); r.ok ? await c.put(u, r) : bad++; } catch { bad++; } } tick(++n, list.length); };
  const q = [...list]; await Promise.all(Array.from({ length: 4 }, async () => { while (q.length && bad < 12) await one(q.shift()); })); return { n: n - bad, bad };
}
