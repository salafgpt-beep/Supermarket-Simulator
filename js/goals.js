// ───────── ئامانجی ڕۆژانە، مەدالیا، ئەستێرەی دووکان و ڕاپۆرتی هەفتانە ─────────
import { PRODUCTS, STAFF, STAGES, LEVELS, OPEN_MIN, byId, num, iqd, r250, clamp } from './data.js';
import { S, level, unlocked, allSlots, onShelf, save, addDayHook } from './state.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';
import { A } from './assets.js';

const stat = k => S.stat?.[k] || 0; export const bump = (k, n = 1) => { (S.stat ??= {})[k] = stat(k) + n; };
/** ئەو کاڵایانەی ئەمڕۆ فرۆشران */
export function soldNow(items) { const b = (S.today.by ??= {}); for (const i of items) b[i.id] = (b[i.id] || 0) + (i.n || 1); bump('sold', items.reduce((a, i) => a + (i.n || 1), 0)); }

// ───── ئامانجی ڕۆژانە ─────
const past = k => { const h = S.history.slice(-3); return h.length ? h.reduce((a, d) => a + (d[k] || 0), 0) / h.length : 0; }, up = (v, lo, step) => Math.max(lo, Math.round(v * 1.05 / step) * step);
const KIND = {
  served: { n: () => up(past('served') || 40, 40, 5), now: () => S.today.served, text: g => t('{n} کڕیار بەڕێ بکە', { n: num(g.n) }) },
  sold: { n: () => up(past('sold') || 110, 110, 10), now: () => S.today.sold, text: g => t('{n} کاڵا بفرۆشە', { n: num(g.n) }) },
  rev: { n: () => up(past('revenue') || 250000, 250000, 25000), now: () => S.today.revenue, cash: 1, text: g => t('بە {x} کاڵا بفرۆشە', { x: iqd(g.n) }) },
  item: { n: g => Math.max(12, Math.round(((S.history.at(-1)?.by?.[g.p] || 10) * 1.2) / 2) * 2), now: g => S.today.by?.[g.p] || 0, text: g => t('{n} دانە {x} بفرۆشە', { n: num(g.n), x: t(byId[g.p].name) }) },
  orders: { n: () => 5, now: () => S.today.orders, text: g => t('{n} داواکاریی تەلەفۆن بگەیەنە', { n: num(g.n) }) },
  happy: { n: () => 3, end: () => S.today.left <= 3 && S.today.served >= 30, now: () => S.today.left, low: 1, text: () => t('نابێت لە ٣ کڕیار زیاتر بەبێ کڕین بڕۆن') },
  clean: { n: () => 1, end: () => S.dirt.length <= 1 && (S.trash || 0) < 5, now: () => 0, low: 1, text: () => t('تا کۆتایی ڕۆژ زەوی و سەبەتەی زبڵ پاک بن') },
};
export function goal() {
  if (S.week) return null; if (S.goal?.day === S.day) return S.goal; const o = ['served', 'sold', 'rev', 'item', 'happy', 'clean']; if (level() >= 2) o.push('orders'); let k = S.day === 1 ? 'served' : o[(S.day * 5 + Math.floor(S.day / o.length)) % o.length]; const g = { day: S.day, k, done: 0 };
  if (k === 'item') { const h = [...new Set(allSlots().filter(s => s.n).map(s => s.id))].filter(id => byId[id] && !byId[id].made && !byId[id].kg); if (h.length) g.p = h[(S.day * 7) % h.length]; else g.k = k = 'sold'; } g.n = S.day === 1 ? 15 : KIND[k].n(g); g.pay = r250(clamp((past('revenue') || 150000) * 0.04, 6000, 45000)); return S.goal = g;
}
export const goalText = g => KIND[g.k].text(g);
export function goalState(g = goal()) { if (!g) return null; const K = KIND[g.k], v = K.now(g); return { v, n: g.n, k: g.done ? 1 : K.low ? 0 : Math.min(1, v / g.n), low: K.low, cash: K.cash, late: !!K.end }; }
function win(g) { g.done = 1; S.money += g.pay; S.today.event = (S.today.event || 0) + g.pay; bump('goals'); sfx.scale(); ui.hud(); ui.toast(t('ئامانجی ئەمڕۆ تەواو بوو! خەڵات: {x}', { x: iqd(g.pay) }), 'good'); save(); }

// ───── ئەستێرەی دووکان ─────
export const PARTS = { goods: 'کاڵا و ڕەفەی پڕ', clean: 'پاکی', price: 'نرخی ڕەوا', serve: 'خزمەت', trust: 'ئەمانەت' }, WT = { goods: 0.25, clean: 0.2, price: 0.2, serve: 0.2, trust: 0.15 };
export function rating() {
  const out = S.front.flatMap(f => f.slots), sl = allSlots().filter(s => s.n || !out.includes(s)), full = sl.filter(s => s.n), kinds = new Set(full.map(s => s.id)), y = S.history.at(-1), d = S.today.served + S.today.left >= 8 || !y ? S.today : y, all = d.served + d.left, r = [...kinds].map(id => S.prices[id] / byId[id].market);
  const p = { goods: clamp((full.length / Math.max(1, sl.length)) * 0.55 + Math.min(1, kinds.size / Math.min(22, unlocked().length * 0.6)) * 0.45, 0, 1), clean: clamp(1 - S.dirt.length * 0.06 - (S.dust || 0) * 0.2 - Math.min(1, (S.trash || 0) / 10) * 0.25 - (S.fixtures.some(f => f.broken) ? 0.15 : 0), 0, 1), price: r.length ? clamp(1 - Math.max(0, r.reduce((a, b) => a + b, 0) / r.length - 1) * 2.6, 0, 1) : 0.6, serve: all ? clamp(1 - d.left / all * 5, 0, 1) : 0.7, trust: S.amana / 100 };
  const v = Object.keys(WT).reduce((a, k) => a + p[k] * WT[k], 0); return { p, v, stars: Math.max(1, Math.round((1 + v * 4) * 2) / 2) };
}
let R = null, rT = 0; export const stars = () => (R ??= rating()).stars;
/** ٣ ئەستێرە ئاساییە؛ زیاتر کڕیاری زیاتر دەهێنێت */
export const pull = () => 0.88 + stars() * 0.042;
export const starRow5 = n => `<span class="stars five" role="img" aria-label="${num(n)}">${[0, 1, 2, 3, 4].map(i => `<svg viewBox="0 0 24 24"><path class="b" d="M12 2.600l2.900 6.100 6.600.800-4.900 4.600 1.300 6.600-5.900-3.300-5.900 3.300 1.300-6.600L2.500 9.500l6.600-.800z"/>${n > i ? `<path class="f" ${n - i < 1 ? 'style="clip-path:inset(0 0 0 50%)"' : ''} d="M12 2.600l2.900 6.100 6.600.800-4.900 4.600 1.300 6.600-5.900-3.300-5.900 3.300 1.300-6.600L2.500 9.500l6.600-.800z"/>` : ''}</svg>`).join('')}</span>`;

// ───── مەدالیا: تەنها بۆ کار و ڕەوشتی دووکانداری، نەک بۆ عیبادەت ─────
const fixedPrices = () => Object.keys(S.prices).every(id => !byId[id] || S.prices[id] <= byId[id].market * 1.06);
/** [ناو، دەق، پلە ١ برۆنز ٢ زیو ٣ زێڕ، ئێستا، پێویست، نیشانە] */
export const MEDALS = {
  first: ['یەکەم کڕیار', 'یەکەم کڕیارت بەڕێ کرد.', 1, () => stat('served'), 1, 'hand'], c100: ['سەد کڕیار', '١٠٠ کڕیار بەڕێ بکە.', 1, () => stat('served'), 100, 'staff'], c1000: ['هەزار کڕیار', '١٠٠٠ کڕیار بەڕێ بکە.', 2, () => stat('served'), 1000, 'staff'], c5000: ['خۆشەویستی گەڕەک', '٥٠٠٠ کڕیار بەڕێ بکە.', 3, () => stat('served'), 5000, 'staff'],
  s1: ['دە هەزار کاڵا', '١٠٠٠٠ کاڵا بفرۆشە.', 2, () => stat('sold'), 10000, 'buy'], m1: ['ملیۆنی یەکەم', 'بە ملیۆنێک دینار کاڵا بفرۆشە.', 1, () => S.total, 1e6, 'price'], m10: ['دە ملیۆن', 'بە دە ملیۆن دینار کاڵا بفرۆشە.', 2, () => S.total, 1e7, 'price'], m100: ['بازرگانی گەورە', 'بە سەد ملیۆن دینار کاڵا بفرۆشە.', 3, () => S.total, 1e8, 'price'],
  d7: ['هەفتەیەک کار', '٧ ڕۆژ دووکانەکەت بکەرەوە.', 1, () => S.day - 1, 7, 'home'], d30: ['مانگێک کار', '٣٠ ڕۆژ دووکانەکەت بکەرەوە.', 2, () => S.day - 1, 30, 'home'], d100: ['سەد ڕۆژ', '١٠٠ ڕۆژ دووکانەکەت بکەرەوە.', 3, () => S.day - 1, 100, 'home'],
  happy: ['هەموو ڕازی', 'ڕۆژێک کەس بەبێ کڕین نەڕوات.', 1, () => stat('perfect'), 1, 'hand'], happy10: ['خزمەتی بێ کەموکوڕی', '١٠ ڕۆژ کەس بەبێ کڕین نەڕوات.', 3, () => stat('perfect'), 10, 'hand'], g5: ['ئامانجپێک', '٥ ئامانجی ڕۆژانە تەواو بکە.', 1, () => stat('goals'), 5, 'goal'], g25: ['شارەزای ئامانج', '٢٥ ئامانجی ڕۆژانە تەواو بکە.', 3, () => stat('goals'), 25, 'goal'],
  fair: ['نرخی ڕەوا', '٧ ڕۆژ لەسەریەک نرخەکانت ڕەوا بن.', 2, () => stat('fair'), 7, 'debt'], exact: ['باقیی ڕێک', '١٠٠ جار باقی بە ڕێکی بدەرەوە.', 1, () => stat('exact'), 100, 'debt'], clean: ['دووکانی پاک', '١٠٠ جار زەوی پاک بکەرەوە.', 2, () => stat('clean'), 100, 'look'], win: ['پەنجەرەی بریسکەدار', '٢٠ پەنجەرە پاک بکەرەوە.', 1, () => stat('window'), 20, 'look'], bin: ['بێ زبڵ', '٢٠ کیسەی زبڵ فڕێ بدە.', 1, () => stat('bin'), 20, 'look'], fix: ['وەستای ساردکەرەوە', '٣ ساردکەرەوە چاک بکەرەوە.', 2, () => stat('fix'), 3, 'grow'],
  bake: ['نانەوا', '٢٠ جار نان لە تەنوور بکە.', 2, () => stat('bake'), 20, 'home'], tr: ['کرێکاری کۆگا', '١٠٠ کارتۆن بە عەرەبانە بگوازەرەوە.', 1, () => stat('trolley'), 100, 'buy'], big: ['دووکانی گەورە', 'دووکانەکەت گەورە بکە.', 2, () => S.stage, 1, 'grow'], huge: ['مارکێتی گەورە', 'دووکانەکەت بگەیەنە گەورەترین قەبارە.', 3, () => S.stage, STAGES.length - 1, 'grow'],
  team: ['تیمی تەواو', 'هەموو کارمەندەکان دابمەزرێنە.', 3, () => Object.keys(STAFF).filter(k => S.staff[k]).length, Object.keys(STAFF).length, 'staff'], five: ['پێنج ئەستێرە', 'دووکانەکەت بگاتە ٥ ئەستێرە.', 3, () => (S.day > 1 && stars() >= 5 ? 1 : 0), 1, 'goal'],
};
export const medals = () => (S.medals ??= {});
function checkMedals() { for (const k in MEDALS) { const [n, , lv, now, need] = MEDALS[k]; if (medals()[k] || now() < need) continue; medals()[k] = S.day; sfx.scale(); ui.medal(k, n, lv); save(); return; } }
export const medalArt = (lv, icon, on) => { const [a, b, c] = on ? [['#c98a55', '#8f5a2e', '#f0c49a'], ['#c3cad0', '#7f8a93', '#f3f6f8'], ['#e6b23e', '#a87413', '#ffe9a8']][lv - 1] : ['#cfc4a8', '#b3a688', '#ded4ba']; return `<svg viewBox="0 0 64 76" class="medal"><path d="M20 0h10l6 26-10 4zM44 0H34l-6 26 10 4z" fill="${on ? '#a3242f' : '#bcb096'}"/><path d="M30 0h4l3 24h-10z" fill="${on ? '#1f6f6b' : '#ada083'}"/><circle cx="32" cy="48" r="26" fill="${b}"/><circle cx="32" cy="47" r="24.500" fill="${a}"/><g fill="none" stroke="${c}" stroke-width="1.600"><circle cx="32" cy="47" r="20.500"/>${[...Array(12)].map((_, i) => `<path d="M32 24.500v3.200" transform="rotate(${i * 30} 32 47)"/>`).join('')}</g><svg x="19" y="34" width="26" height="26" viewBox="0 0 24 24" color="${on ? '#3a2410' : '#8d8166'}"><use href="#i-${icon}"/></svg></svg>`; };

// ───── ڕاپۆرتی هەفتانە ─────
const sum = (h, k) => h.reduce((a, d) => a + (d[k] || 0), 0);
export const weekEnd = () => !S.week && S.history.length > 0 && (S.day - 1) % 7 === 0;
export function weekReport(n = (S.day - 1) % 7 || 7) {
  const h = S.history.slice(-n), o = S.history.slice(-n - 7, -n); if (!h.length) return `<p>${t('هێشتا هیچ ڕۆژێک تەواو نەبووە.')}</p>`; const top = Math.max(1, ...h.map(d => Math.abs(d.net))), neg = h.some(d => d.net < 0), H = 118, zero = neg ? 74 : 104, sc = (neg ? 52 : 82) / top, best = h.reduce((a, d) => (d.net > a.net ? d : a)), by = {}; for (const d of h) for (const k in d.by || {}) by[k] = (by[k] || 0) + d.by[k]; const list = Object.entries(by).filter(([k]) => byId[k]).sort((a, b) => b[1] - a[1]).slice(0, 5), w = 340 / Math.max(7, h.length);
  const diff = k => { if (o.length < 7) return ''; const a = sum(h, k) / h.length, b = sum(o, k) / o.length; if (!b) return ''; const v = Math.round((a - b) / Math.abs(b) * 100); return v ? `<i class="${v > 0 ? 'plus' : 'minus'}">${v > 0 ? '▲' : '▼'} ٪${num(Math.abs(v))}</i>` : ''; };
  return `<div class="tiles"><div><span>${t('فرۆشتن')}</span><b>${iqd(sum(h, 'revenue'))}</b>${diff('revenue')}</div><div><span>${t('قازانج')}</span><b class="${sum(h, 'net') < 0 ? 'minus' : ''}">${sum(h, 'net') < 0 ? '-' : ''}${iqd(sum(h, 'net'))}</b>${diff('net')}</div><div><span>${t('کڕیار')}</span><b>${num(sum(h, 'served'))}</b>${diff('served')}</div><div><span>${t('کاڵای فرۆشراو')}</span><b>${num(sum(h, 'sold'))}</b>${diff('sold')}</div></div>
    <h3>${t('قازانجی هەر ڕۆژێک (بە هەزار دینار)')}</h3><svg class="wk" viewBox="0 0 340 ${H + 18}" role="img" aria-label="${t('قازانجی هەر ڕۆژێک (بە هەزار دینار)')}"><path d="M0 ${zero + 0.5}h340" stroke="#1c223040"/>${h.map((d, i) => { const x = 340 - (i + 1) * w, b = Math.max(2, Math.abs(d.net) * sc), y = d.net < 0 ? zero : zero - b; return `<rect x="${x + w * 0.2}" y="${y}" width="${w * 0.6}" height="${b}" rx="3" fill="${d.net < 0 ? '#a3242f' : '#1f7a72'}" ${d === best ? '' : 'opacity=".78"'}/><text x="${x + w / 2}" y="${d.net < 0 ? y + b + 12 : y - 5}" text-anchor="middle">${d.net < 0 ? '-' : ''}${num(Math.round(Math.abs(d.net) / 1000))}</text><text class="d" x="${x + w / 2}" y="${H + 14}" text-anchor="middle">${num(d.day)}</text>`; }).join('')}</svg>
    ${list.length ? `<h3>${t('زۆرترین کاڵای فرۆشراو')}</h3><div class="tops">${list.map(([k, v]) => `<div><img src="${A.thumb[k]}" alt=""><span>${t(byId[k].name)}</span><i><u style="width:${v / list[0][1] * 100}%"></u></i><b>${num(v)}</b></div>`).join('')}</div>` : ''}<p>${t('باشترین ڕۆژ: ڕۆژی {a} بە {b} قازانج.', { a: num(best.day), b: iqd(Math.max(0, best.net)) })} ${t('ئەستێرەی دووکان')}: ${starRow5(stars())}</p>`;
}
/** پەڕەی ئامانجەکان لە دەفتەرەکەدا */
export function goalPage() {
  const g = goal(), s = goalState(g), r = R = rating(), got = Object.keys(medals()).length;
  return `<div class="two"><div>${g ? `<h3>${t('ئامانجی ئەمڕۆ')}</h3><div class="aim ${g.done ? 'on' : ''}"><b>${goalText(g)}</b>${s.low ? '' : `<i><u style="width:${s.k * 100}%"></u></i>`}<p>${g.done ? t('تەواو بوو') : s.late ? t('لە کۆتایی ڕۆژدا دیاری دەکرێت') : `${num(s.v)} / ${num(s.n)}`} · ${t('خەڵات')}: ${iqd(g.pay)}</p></div>` : ''}</div>
    <div><h3>${t('ئەستێرەی دووکان')} ${starRow5(r.stars)}</h3><div class="parts rate">${Object.entries(PARTS).map(([k, n]) => `<div><span>${t(n)}</span><i><u style="width:${r.p[k] * 100}%"></u></i><span>٪${num(r.p[k] * 100)}</span></div>`).join('')}</div></div></div>
    <h3>${t('مەدالیاکان')} · ${num(got)}/${num(Object.keys(MEDALS).length)}</h3><div class="medals">${Object.entries(MEDALS).sort((a, b) => !!medals()[b[0]] - !!medals()[a[0]]).map(([k, [n, x, lv, now, need, ic]]) => { const on = medals()[k], v = Math.min(need, now()); return `<article class="${on ? 'on' : ''}">${medalArt(lv, ic, on)}<h4>${t(n)}</h4><p>${t(x)}</p>${on ? `<small>${t('ڕۆژی')} ${num(on)}</small>` : `<i><u style="width:${v / need * 100}%"></u></i>`}</article>`; }).join('')}</div>`;
}

// ───── خول ─────
let gT = 0; export function tickGoals(dt, idle) {
  if ((gT -= dt) > 0) return; gT = 0.8; const g = goal(); if (g && !g.done) { const K = KIND[g.k]; if (K.end ? !S.open && S.time > OPEN_MIN + 5 && idle && K.end() : K.now(g) >= g.n) win(g); } if ((rT -= 0.8) < 0) { rT = 4; const o = R?.stars; R = rating(); if (R.stars !== o) onStars(R.stars); } checkMedals();
}
let onStars = () => {}; export const setStars = f => { onStars = f; f(stars()); };
addDayHook(d => { const g = S.goal?.day === S.day ? S.goal : null; d.aim = g ? (g.done ? 1 : -1) : 0; if (d.served >= 40 && !d.left) bump('perfect'); S.stat ??= {}; S.stat.fair = fixedPrices() && d.served > 10 ? stat('fair') + 1 : 0; d.stars = rating().stars; R = null; });
/** یارییە کۆنەکان: ژماردنەکان لە مێژووەوە */
export function seedStats() { if (S.stat) return; S.stat = { served: S.history.reduce((a, d) => a + d.served, 0), sold: S.xp }; for (const k in MEDALS) if (MEDALS[k][3]() >= MEDALS[k][4] && !['five'].includes(k)) medals()[k] = Math.max(1, S.day - 1); }
