// ───────── ئامرازی یوتیوبەران: تەحەدا، وێنەی ڤیدیۆ، پێش و دوا، و ڕکابەری لەگەڵ هاوڕێ ─────────
import { S, save, level, addDayHook } from './state.js';
import { num, iqd } from './data.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';
import { fx } from './events.js';
import { FONT } from './assets.js';
import { ui } from './ui.js';

let H = {}; export const setTube = o => { H = o; }; const $ = id => document.getElementById(id);
const big = v => iqd(v), aim = v => Math.round(v * (1 + level() * 0.35) / 5000) * 5000;
/** key: ژمارەکە لە S.today، sec: کات بە چرکە (٠ = تا کۆتایی ڕۆژ) */
const CH = {
  a: { name: 'دە کڕیار', text: 'لە چوار خولەکدا دە کڕیار بەڕێ بکە.', key: 'served', sec: 240, goal: () => 10, pay: 15000 },
  b: { name: 'فرۆشی خێرا', text: 'لە پێنج خولەکدا هەرچەندە دەتوانیت پارە کۆ بکەرەوە.', key: 'revenue', sec: 300, goal: () => aim(60000), money: 1, pay: 20000 },
  c: { name: 'چل کاڵا', text: 'چل کاڵا لە پێنج خولەکدا بفرۆشە.', key: 'sold', sec: 300, goal: () => 40, pay: 20000 },
  d: { name: 'کەس دڵگران نەبێت', text: 'دوانزە کڕیار بەڕێ بکە، بەبێ ئەوەی یەک کەس بە دڵگرانی بڕوات.', key: 'served', sec: 420, goal: () => 12, pure: 1, pay: 25000 },
  e: { name: 'ڕۆژی گەورە', text: 'تا کۆتایی ئەمڕۆ گەورەترین فرۆش تۆمار بکە.', key: 'revenue', sec: 0, goal: () => aim(300000), money: 1, pay: 50000 },
  f: { name: 'سێ خولەکی خێرا', text: 'لە سێ خولەکدا چەند کاڵا دەفرۆشیت؟ بێ وەستان!', key: 'sold', sec: 180, goal: () => 25, pay: 20000 },
};
let C = null, el = null;
const show = (c, v) => (c.money ? big(v) : num(v));
export function start(k, rival) { const c = CH[k]; if (!c) return; C = { k, t: c.sec, base: S.today[c.key] || 0, left: S.today.left || 0, day: S.day, goal: rival?.v ?? c.goal(), race: rival ? 1 : 0, foe: rival?.n || '' }; H.close?.(); sfx.place(); ui.toast(t('تەحەداکە دەستی پێ کرد: {x}', { x: t(c.name) }), 'good'); if (!S.open) ui.toast(t('دووکانەکە بکەرەوە')); chip(); }
export const quit = () => { C = null; chip(); };
const val = () => Math.max(0, (S.today[CH[C.k].key] || 0) - C.base);
function chip() { if (!el) { el = document.createElement('div'); el.id = 'chal'; $('guide').after(el); } if (!C) { el.className = ''; return; } const c = CH[C.k], v = val(), s = Math.max(0, Math.ceil(C.t)); el.className = 'show'; el.innerHTML = `<b>${t(c.name)}</b><span>${show(c, v)} / ${show(c, C.goal)}</span>${c.sec ? `<em class="${s < 20 ? 'low' : ''}">${num(Math.floor(s / 60))}:${s % 60 < 10 ? num(0) : ''}${num(s % 60)}</em>` : ''}<i><u style="width:${Math.min(100, v / C.goal * 100)}%"></u></i>`; }
let tk = 0;
export function tickTube(dt, active) {
  if (!C) return; const c = CH[C.k]; if (S.day !== C.day) { C = null; return chip(); } if (active && S.open && c.sec) C.t -= dt; if ((tk += dt) < 0.25) return; tk = 0; chip();
  const v = val(); if (c.pure && (S.today.left || 0) > C.left) return end(false); if (!C.race && v >= C.goal && c.sec) return end(true); if (c.sec && C.t <= 0) return end(C.race ? v > C.goal : v >= C.goal);
}
addDayHook(() => { if (C && !CH[C.k].sec) end(val() >= C.goal, 1); });
const KEY = 31, sum = s => [...s].reduce((a, q) => (a * KEY + q.charCodeAt(0)) % 1296, 7);
/** کۆدی ڕکابەری: تەحەداکە و ئەنجامەکە */
export const codeOf = (k, v) => { const b = (k + Math.round(v / (CH[k].money ? 250 : 1)).toString(36)).toUpperCase(); return `${b}-${sum(b).toString(36).padStart(2, '0').toUpperCase()}`; };
export function readCode(s) { const m = /^([A-F])([0-9A-Z]+)-([0-9A-Z]{2})$/.exec(String(s).trim().toUpperCase()); if (!m || sum(m[1] + m[2]).toString(36).padStart(2, '0').toUpperCase() !== m[3]) return null; const k = m[1].toLowerCase(); return { k, v: parseInt(m[2], 36) * (CH[k].money ? 250 : 1) }; }
function end(ok, quiet) {
  const c = CH[C.k], v = val(), k = C.k, race = C.race, goal = C.goal; C = null; chip(); const R = (S.tube ??= {}), rec = v > (R[k] || 0); if (rec) R[k] = v; if (ok && !race) fx((R.won ??= {})[k] === S.day ? 0 : c.pay, 0, 0); if (ok) (R.won ??= {})[k] = S.day; save(); if (quiet) return ui.toast(`${t(c.name)}: ${t(ok ? 'سەرکەوتیت!' : 'ئەمجارە نەبوو')}`, ok ? 'good' : 'bad'); sfx[ok ? 'cash' : 'no']?.();
  ui.modal(`<h2>${t(race ? (ok ? 'لە هاوڕێکەت بردتەوە!' : 'هاوڕێکەت لە پێشە') : ok ? 'سەرکەوتیت!' : 'ئەمجارە نەبوو')}</h2><p class="bigscore">${show(c, v)}</p><p>${t(race ? 'ئەنجامی هاوڕێکەت' : 'ئامانج')}: ${show(c, goal)}${rec ? ` · ${t('باشترین ئەنجامی خۆت!')}` : ''}${ok && !race ? ` · + ${iqd(c.pay)}` : ''}</p><p>${t('ئەم کۆدە بنێرە بۆ هاوڕێکەت تا هەوڵ بدات لێت ببات')}: <b class="kode">${codeOf(k, v)}</b></p><div class="btns"><button class="go" data-tube="share" data-k="${codeOf(k, v)}">${t('ناردن')}</button><button class="go teal" data-tube="go" data-k="${k}">${t('دووبارە')}</button><button class="pale" data-resume>${t('داخستن')}</button></div>`);
}
export function page() {
  const R = S.tube || {}; return `<div class="tube"><h3>${t('تەحەدای ئامادە')}</h3><p>${t('بۆ ڤیدیۆ و پەخشی ڕاستەوخۆ. کات و ئەنجامەکە لەسەر شاشە دەردەکەوێت.')}</p><div class="chals">${Object.entries(CH).map(([k, c]) => `<article><h4>${t(c.name)}</h4><p>${t(c.text)}</p>${R[k] ? `<small>${t('باشترین')}: ${show(c, R[k])}</small>` : ''}<button class="go" data-tube="go" data-k="${k}">${t('دەستپێکردن')}</button></article>`).join('')}</div>${C ? `<button class="pale" data-tube="quit">${t('وازهێنان لە تەحەداکە')}</button>` : ''}
  <h3>${t('ڕکابەری لەگەڵ هاوڕێ')}</h3><p>${t('کۆدی هاوڕێکەت بنووسە. هەمان تەحەدا دەکەیت و دەبێت لەو زیاتر بهێنیت.')}</p><div class="race"><input id="race" dir="ltr" maxlength="14" autocomplete="off" placeholder="A12-XX"><button class="go teal" data-tube="race">${t('دەستپێکردن')}</button></div>
  <h3>${t('وێنەی ڤیدیۆ (تەمبنەیڵ)')}</h3><p>${t('لە دیمەنی یارییەکە وێنەیەکی گەورە دروست دەکات و نووسینەکەی خۆتی لەسەر دادەنێت.')}</p><button class="go" data-tube="thumb">${t('دروستکردنی وێنە')}</button>
  <h3>${t('پێش و دوا')}</h3><p>${t('وێنەیەکی ئێستای دووکانەکەت هەڵبگرە. دوای گەورەکردن، هەردووکیان لە یەک وێنەدا دەبینیت.')}</p><div class="btns"><button class="pale" data-tube="snap">${t(before() ? 'وێنەی «پێش» نوێ بکەوە' : 'وێنەی «پێش» بگرە')}</button><button class="go teal" data-tube="ba" ${before() ? '' : 'disabled'}>${t('پێش و دوا ببینە')}</button></div></div>`;
}

// ───── وێنەکان ─────
const BK = 'market-before', before = () => { try { return JSON.parse(localStorage.getItem(BK)); } catch { return null; } };
/** پێش گەورەکردن خۆی وێنەیەک هەڵدەگرێت */
export function snap(auto) { if (auto && before()) return; try { const c = H.shoot(800, 450, 'front'); localStorage.setItem(BK, JSON.stringify({ u: c.toDataURL('image/jpeg', 0.72), day: S.day })); if (!auto) { sfx.snip?.(); ui.toast(t('وێنەکە هەڵگیرا'), 'good'); ui.pc(); } } catch { /* بیرگە پڕە */ } }
let shot = null, st = { txt: '', c: 0, v: 'front', p: 0 }; const TXT = () => [t('لە سفرەوە بۆ ملیۆنێر!'), t('گەورەترین مارکێتی کوردستان'), t('تەحەدای ڕۆژی گەورە'), t('دووکانە نوێیەکەم ببینن'), t('ڕۆژی {x}: چی ڕوویدا؟', { x: num(S.day) })], COL = [['#ffd23f', '#16181d'], ['#ffffff', '#b3121f'], ['#16181d', '#ffd23f'], ['#ffffff', '#0f6b64']];
/** دێڕەکان وا دابەش دەبن کە لە شوێنەکەدا جێیان ببێتەوە */
function lines(g, s, w, size) { let L; for (; size > 40; size -= 6) { g.font = `${size}px ${FONT}`; L = ['']; for (const q of s.split(/\s+/)) { const n = L.at(-1) ? `${L.at(-1)} ${q}` : q; if (g.measureText(n).width > w && L.at(-1)) L.push(q); else L[L.length - 1] = n; } if (L.length <= 2 && L.every(x => g.measureText(x).width <= w)) break; } return [L, size]; }
function paint(c) {
  const g = c.getContext('2d'), W = c.width, Hh = c.height; g.drawImage(shot, 0, 0, W, Hh); const top = st.p === 1, gr = g.createLinearGradient(0, top ? 0 : Hh, 0, top ? Hh * 0.55 : Hh * 0.45); gr.addColorStop(0, '#000c'); gr.addColorStop(1, '#0000'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const [ink, bg] = COL[st.c], [L, z] = lines(g, st.txt || TXT()[0], W * 0.86, 132), lh = z * 1.42, y0 = top ? lh * 0.75 : Hh - lh * (L.length - 0.35) - 24;
  L.forEach((s, i) => { const y = y0 + i * lh, w = g.measureText(s).width + z * 0.7; g.fillStyle = bg; g.beginPath(); g.roundRect(W / 2 - w / 2, y - lh * 0.47, w, lh * 0.94, 14); g.fill(); g.fillStyle = ink; g.fillText(s, W / 2, y); }); if (S.channel) { g.font = `44px ${FONT}`; const w = g.measureText(S.channel).width + 46; g.fillStyle = '#16181de0'; g.beginPath(); g.roundRect(24, top ? Hh - 92 : 24, w, 68, 10); g.fill(); g.fillStyle = '#fff'; g.fillText(S.channel, 24 + w / 2, (top ? Hh - 92 : 24) + 35); }
}
function editor(fresh) {
  if (fresh || !shot) shot = H.shoot(1280, 720, st.v); if (!st.txt) st.txt = TXT()[0]; ui.modal(`<div class="thumb"><div><canvas id="thumb" width="1280" height="720"></canvas><div class="btns"><button class="go" data-tube="save">${t('هەڵگرتنی وێنە')}</button><button class="pale" data-resume>${t('داخستن')}</button></div></div><div><input id="thumbt" maxlength="46" value="${st.txt.replace(/"/g, '&quot;')}"><div class="chips">${TXT().map((s, i) => `<button class="pale" data-tube="txt" data-k="${i}">${s}</button>`).join('')}</div><div class="chips">${COL.map(([a, b], i) => `<button data-tube="col" data-k="${i}" aria-label="${num(i + 1)}" style="background:${b};color:${a}" aria-pressed="${st.c === i}">ئا</button>`).join('')}<button class="pale" data-tube="pos">${t(st.p ? 'نووسین لە خوارەوە' : 'نووسین لە سەرەوە')}</button></div><div class="chips">${[['front', 'بەردەم دووکان'], ['in', 'ناو دووکان'], ['now', 'دیمەنی ئێستا']].map(([k, n]) => `<button class="pale" data-tube="view" data-k="${k}" aria-pressed="${st.v === k}">${t(n)}</button>`).join('')}</div></div></div>`, 'wide');
  const c = $('thumb'), i = $('thumbt'); paint(c); i.oninput = () => { st.txt = i.value; paint(c); };
}
async function duo() {
  const b = before(); if (!b) return; const im = new Image(); im.src = b.u; await im.decode().catch(() => {}); const now = H.shoot(1280, 720, 'front'); ui.modal(`<div class="thumb"><canvas id="thumb" width="1280" height="720"></canvas><div class="btns"><button class="go" data-tube="save">${t('هەڵگرتنی وێنە')}</button><button class="pale" data-resume>${t('داخستن')}</button></div></div>`, 'wide');
  const g = $('thumb').getContext('2d'); g.drawImage(im, im.width * 0.25, 0, im.width * 0.5, im.height, 644, 0, 636, 720); g.drawImage(now, 320, 0, 640, 720, 0, 0, 636, 720); g.fillStyle = '#fff'; g.fillRect(636, 0, 8, 720); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [x, s, c] of [[962, t('پێش'), '#b3121f'], [318, t('ئێستا'), '#0f6b64']]) { g.fillStyle = c; g.beginPath(); g.roundRect(x - 130, 590, 260, 100, 14); g.fill(); g.fillStyle = '#fff'; g.font = `68px ${FONT}`; g.fillText(s, x, 641); }
}
const share = async (d, f) => { try { if (navigator.canShare?.(d)) { await navigator.share(d); return; } } catch { return; } f(); };
export function act(v, d) {
  if (v === 'go') { ui.closeModal(); start(d.k); } else if (v === 'quit') { quit(); ui.pc(); } else if (v === 'race') { const r = readCode($('race').value); if (!r) return ui.toast(t('کۆدەکە هەڵەیە'), 'bad'); start(r.k, r); } else if (v === 'snap') snap(); else if (v === 'ba') duo(); else if (v === 'thumb') editor(1); else if (v === 'txt') { st.txt = TXT()[+d.k]; editor(); } else if (v === 'col') { st.c = +d.k; editor(); } else if (v === 'pos') { st.p = st.p ? 0 : 1; editor(); } else if (v === 'view') { st.v = d.k; editor(1); }
  else if (v === 'share') share({ text: `${t('مارکێتەکەم')}: ${d.k}` }, () => navigator.clipboard?.writeText(d.k).then(() => ui.toast(t('کۆدەکە کۆپی کرا'), 'good'), () => {}));
  else if (v === 'save') $('thumb').toBlob(b => { const f = new File([b], 'marketakam-video.png', { type: 'image/png' }); share({ files: [f] }, () => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }); }, 'image/png');
}
