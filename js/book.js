// ───────── دەفتەری ژیان: چیرۆکی خۆت، لەو شتانەی کە بەڕاستی کردووتن ─────────
import { S, save, addDayHook, cal, WEEK, WHITE } from './state.js';
import { num, PROJECTS, YEAR_DAYS } from './data.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';
import { mood } from './faith.js';
import { ui } from './ui.js';

const B = () => (S.book ??= []), live = () => !WEEK && !WHITE && !S.week;
export function note(x, d = S.day) { if (!live()) return; const L = B(), s = t(x); if (L.some(q => q[1] === s && d - q[0] < 6)) return; L.push([d, s]); if (L.length > 170) L.splice(1, L.length - 170); }
/** هەموو ڕۆژێک: ئەوەی گۆڕاوە لەگەڵ ڕۆژی پێشوو بەراورد دەکرێت */
const snap = () => ({ st: S.stage, s2: S.shop2 ? 1 : 0, car: S.cars?.length || 0, tr: S.truck ? 1 : 0, cy: PROJECTS.filter(p => (S.city[p.id] || 0) >= p.cost).map(p => p.id), em: Object.fromEntries(Object.entries(S.emp || {}).map(([k, L]) => [k, L.filter(d => S.day >= d).length])), sf: Object.keys(S.staff || {}).filter(k => S.staff[k]).length, w: S.home?.items?.wing ? 1 : 0, coop: S.home?.items?.coop ? 1 : 0 });
const EMP = { mall: 'مۆڵێکت کردەوە. دوانزە دووکاندار نانی خێزانەکانیان لێیەوە دەردێنن.', villa: 'ڤێلایەکت لەسەر شاخ تەواو کرد، و خێزانەکەت بەهاریان لەوێ بردە سەر.', well: 'بیرێکی ئاو لە لادێیەک لێدرا. ئافرەتەکان ئیتر دوو کاتژمێر بۆ ئاو ناڕۆن.', house: 'خێزانێکی هەژار کلیلی ماڵی خۆیان وەرگرت.', mosque: 'مزگەوتە کۆنەکەی گەڕەک گەورە کرا. هەمان دیوار، هەمان بانگ، و سەفی زیاتر.', hospital: 'نەخۆشخانەیەکی بێبەرامبەر دەرگای کردەوە.', field: 'کێڵگەکەت یەکەم بەرهەمی دا.' };
function diff(a, b) {
  const L = []; if (b.st > a.st) L.push(['دووکانەکەت تەنگ بوو بە کڕیار، بۆیە گەورەترت کرد.', 'دیوارێکت لا برد و دووکانەکە فراوانتر بوو.'][b.st % 2]); if (b.s2 && !a.s2) L.push('دووکانی دووەمت کردەوە. لە دووکانێکی بچووکەوە بوو بە دوو.'); if (b.tr && !a.tr) L.push('پیکابێکت کڕی، و ڕێگاکان درێژتر بوون.'); if (b.car > a.car) L.push('ئۆتۆمبێلێکت کڕی و منداڵەکان هەموو ئێوارەکە لەناویدا دانیشتن.');
  if (b.sf > a.sf) L.push(a.sf ? 'کەسێکی تر هات بۆ کارکردن لەگەڵت.' : 'یەکەم کارمەندت دامەزراند. ئیتر بەرپرسیاری ڕزقی کەسێکی تریت.'); if (b.w && !a.w) L.push('ماڵەکەت گەورەتر بوو و دەنگی منداڵان زیاتر.'); if (b.coop && !a.coop) L.push('مریشکەکان هاتن. یەکەم هێلکە بۆ دراوسێکەت بوو.'); for (const k of b.cy) if (!a.cy.includes(k)) { const p = PROJECTS.find(q => q.id === k); L.push(`${t(p.name)}. ${t(p.done)}`); }
  for (const k in b.em) if (b.em[k] > (a.em[k] || 0)) L.push(EMP[k] || 'کارێکی نوێت تەواو کرد، و دەیان کەس تێیدا کار دەکەن.'); return L;
}
function start() { if (S.book) return; S.book = [[1, t('دەرگای دووکانێکی بچووکت کردەوە و وتت: بسم الله.')]]; const now = snap(); if (S.day > 2) for (const x of diff({ st: 0, s2: 0, car: 0, tr: 0, cy: [], em: {}, sf: 0, w: 0, coop: 0 }, now)) S.book.push([S.day - 1, t(x)]); S.bk = now; }
addDayHook(() => { if (!live()) return; start(); const now = snap(); for (const x of diff(S.bk || now, now)) note(x); S.bk = now; const y = Math.floor(S.day / YEAR_DAYS); if (S.day % YEAR_DAYS === 0 && y > (S.bkY || 0)) { S.bkY = y; S.bkNew = 1; } });

const KINDS = { mercy: 'دڵنەرم', loan: 'دڵنەرم', honest: 'ڕاستگۆ', clean: 'ڕاستگۆ', help: 'دراوسێی باش', stand: 'دراوسێی باش', peace: 'پیاوماقووڵ', cheat: 'سەرگەردان', greed: 'سەرگەردان', harsh: 'سەرگەردان', bribe: 'سەرگەردان' };
const name = () => { const c = {}; for (const m of S.mem || []) { const k = KINDS[m.k]; if (k && !(m.heal && m.w < 0)) c[k] = (c[k] || 0) + Math.abs(m.w); } if ((S.sulh?.n || 0) >= 3) c['پیاوماقووڵ'] = 99; const k = Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0]; return { 'دڵنەرم': 'دووکانداری دڵنەرم', 'ڕاستگۆ': 'بازرگانی ڕاستگۆ', 'دراوسێی باش': 'دراوسێیەکی باش', 'پیاوماقووڵ': 'پیاوماقووڵی گەڕەک', 'سەرگەردان': 'ڕێگایەک کە هێشتا دەگۆڕدرێت' }[k] || 'چیرۆکی دووکانێک'; };
const SAY = m => (m >= 4 ? ['ئەگەر ئەو نەبووایە، ئەم گەڕەکە ئەم گەڕەکە نەدەبوو.', 'کوڕەکەم دەڵێت دەمەوێت وەک ئەو بم.', 'خوا لێی ڕازی بێت، هیچ جارێک شەرمەزاری نەکردین.'] : m >= 1 ? ['پیاوێکی باشە. کەم قسەیە و زۆر کردار.', 'دەرگاکەی هەمیشە کراوە بوو.', 'هێشتا دەیناسین، بەڵام تا ئێستا باشە.'] : m > -3 ? ['وەک هەموو دووکاندارێک.', 'نازانم. هێشتا هیچ شتێکی لێ نەدیوم کە لەبیرم بمێنێت.', 'با بزانین.'] : ['باسی مەکە.', 'شتی باشی دەفرۆشت، بەڵام...', 'خوا هیدایەتی بدات. هێشتا کاتی ماوە.']);
/** لاپەڕەکان: بەرگ، بەش بە بەش (هەر وەرزێک بەشێک)، و دوا لاپەڕە */
function pages() {
  start(); const SEASON = ['بەهار', 'هاوین', 'پایز', 'زستان'], P = [`<div class="cover"><small>${t('دەفتەری ژیان')}</small><h2>${t(name())}</h2><i></i><p>${S.name}</p><small>${t('ڕۆژی')} ${num(1)} – ${num(S.day)}</small></div>`], by = {}; for (const [d, x] of [...B()].sort((a, b) => a[0] - b[0])) (by[Math.floor((d - 1) / 7)] ??= []).push([d, x]);
  Object.entries(by).forEach(([k, L], n) => { let rest = L, first = 1; while (rest.length) { let size = first ? 60 : 0, i = 0; while (i < rest.length && (i === 0 || size + rest[i][1].length < 330) && i < 4) { size += rest[i][1].length + 40; i++; } P.push(`<div class="leaf">${first ? `<h3>${t('بەشی {x}', { x: num(n + 1) })} · ${t(SEASON[k % 4])}</h3>` : ''}${rest.slice(0, i).map(([d, x]) => `<p><b>${t('ڕۆژی')} ${num(d)}</b>${x}</p>`).join('')}<u>${num(P.length)}</u></div>`); rest = rest.slice(i); first = 0; } });
  const s = S.night?.n || 0; P.push(`<div class="leaf"><h3>${t('خەڵکی گەڕەک دەڵێن')}</h3>${SAY(mood()).map(x => `<p class="q">«${t(x)}»</p>`).join('')}<u>${num(P.length)}</u></div>`, `<div class="leaf end"><h3>${t('لاپەڕەیەکی بەتاڵ')}</h3><p>${t(s ? 'شتێک لەم دەفتەرەدا نەنووسراوە، چونکە تەنها خوا و تۆ دەیزانن.' : 'هەندێک چاکە لێرە نانووسرێن. باشترینیان ئەوانەن کە تەنها خوا دەیانزانێت.')}</p><p>${t('ماوەی ئەم دەفتەرە هێشتا سپییە. تۆ دەینووسیت.')}</p><u>${num(P.length + 1)}</u></div>`); return P;
}
let P = [], at = 0;
function draw(dir = '') { ui.modal(`<div class="lifeb ${dir}">${P[at]}</div><div class="bnav"><button class="pale" data-book="next" ${at >= P.length - 1 ? 'disabled' : ''}>${t('لاپەڕەی دواتر')}</button><button class="pale" data-book="prev" ${at ? '' : 'disabled'}>${t('پێشوو')}</button><button class="go" data-book="close">${t('داخستن')}</button></div>`, 'bookm'); }
export function openBook() { P = pages(); at = 0; S.bkNew = 0; save(); sfx.paper?.(); draw(); }
export function bookAct(v) { if (v === 'close') return ui.closeModal(); if (v === 'open') return openBook(); at = Math.max(0, Math.min(P.length - 1, at + (v === 'next' ? 1 : -1))); (sfx.paper || sfx.tap)(); draw(v === 'next' ? 'fwd' : 'bwd'); }
export const bookNew = () => !!S.bkNew;
