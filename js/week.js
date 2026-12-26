// ───────── تەحەدای هەفتانە ─────────
// هەفتە لە شەممەوە دەست پێدەکات. هەموو یاریزانێک لە هەمان هەفتەدا هەمان تەحەدا، هەمان نرخی کۆ، کەشوهەوا و ڕووداوی هەیە.
// یاریی سەرەکی دەستی لێ نادرێت: تەحەداکە پاشەکەوتی خۆی هەیە.
import { LEVELS, num, iqd } from './data.js';
import { S, WEEK, WHITE, WHITE_KEY, onWeek, MAIN_KEY, WEEK_KEY, startFixtures, newFixture, snapshot } from './state.js';
import { t } from './i18n.js';

const DAY = 864e5, SAT = Date.UTC(1970, 0, 3), local = () => Date.now() + 3 * 36e5;      // کاتی کوردستان
const nth = d => Math.floor((d - SAT) / (7 * DAY)), FIRST = nth(Date.UTC(2026, 11, 19));
export const weekNo = () => Math.max(0, nth(local()) - FIRST);
export const daysLeft = () => Math.max(1, Math.ceil(((weekNo() + FIRST + 1) * 7 * DAY + SAT - local()) / DAY));

const net = () => S.history.reduce((a, d) => a + d.net, 0) + (S.today.revenue - S.today.cogs - S.today.lost), sum = k => S.history.reduce((a, d) => a + (d[k] || 0), 0) + (S.today[k] || 0);
const shop = (...kinds) => { const f = startFixtures(); f.push(...kinds.map(([k, x, z, r]) => newFixture(k, x, z, r))); return f; };
/** stars: سنووری ١ و ٢ و ٣ ئەستێرە */
export const WEEKS = [
  { name: 'سەد هەزار دینار', text: 'تەنها بە سەد هەزار دینار دەست پێ بکە. لە یەک ڕۆژدا چەند قازانج دەکەیت؟', days: 1, score: net, money: 1, stars: [40000, 104000, 192000], set: { money: 100000 } },
  { name: 'بازاڕی ڕەمەزان', text: 'یەکەم ڕۆژی ڕەمەزانە. خورما، شەربەت و نیسک زۆر دەخوازرێن. چەند کاڵا دەفرۆشیت؟', days: 1, score: () => sum('sold'), stars: [255, 345, 450], lvl: 4, set: { money: 230000, day: 7, zakatDay: 7 } },
  { name: 'ناوبانگی باش', text: 'ئەمانەت و بەرەکەتت زۆر کەمن. لە یەک ڕۆژدا متمانەی گەڕەک بەدەست بهێنەرەوە.', days: 1, score: () => Math.round(S.amana + S.baraka), stars: [70, 110, 150], set: { money: 150000, amana: 15, baraka: 15 } },
  { name: 'زستانی سەخت', text: 'بەفر دەبارێت و کڕیار کەمن. چای، هەنگوین و نیسک ڕزگارت دەکەن. چەند قازانج دەکەیت؟', days: 1, score: net, money: 1, stars: [40000, 104000, 176000], lvl: 5, weather: ['snow', 'rain', 'snow'], set: { money: 180000, day: 22, zakatDay: 22 } },
  { name: 'کڕیار، کڕیار!', text: 'چەند کڕیار بە دڵخۆشی بەڕێ دەکەیت لە یەک ڕۆژدا؟ ڕەفەی پڕ و زەوی پاک گرنگن.', days: 1, score: () => sum('served'), stars: [90, 115, 140], lvl: 3, set: { money: 200000 } },
  { name: 'لە قەرزەوە بۆ قازانج', text: 'سەد و بیست هەزار قەرزاری دراوسێکانیت. قەرزەکە بدەرەوە و پارە بۆ خۆت بهێڵەرەوە.', days: 1, score: () => S.money - (S.ev.help || 0), money: 1, stars: [-20000, 32000, 112000], set: { money: 90000 }, ev: { help: 120000 } },
  { name: 'نرخی ڕەوا', text: 'نرخەکان لەسەر نرخی بازاڕ قوفڵ کراون. تەنها بە هەڵبژاردنی کاڵا و خزمەتی باش قازانج بکە.', days: 1, score: net, money: 1, stars: [48000, 120000, 200000], lvl: 4, lock: 1, set: { money: 170000 } },
  { name: 'دووکانە گەورەکە', text: 'دووکانێکی گەورەیان داوەتە دەستت، بەڵام ڕەفەکان بەتاڵن. کرێ و مووچە چاوەڕێ ناکەن.', days: 1, score: net, money: 1, stars: [48000, 136000, 240000], lvl: 6, set: { money: 420000, stage: 1, staff: { cashier: true, cleaner: true } }, fix: () => shop(['shelf', 4.66, -8.2, 3], ['produce', 1.5, -12.4, 0]) },
];
export const weekOf = n => WEEKS[n % WEEKS.length];
/** تەحەدای ئێستا کە یاریزان تێیدایە */
export const live = () => (WEEK && S.week ? weekOf(S.week.n) : null);
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch { /* بیرگە نییە */ } };
const BOOK = 'market-weeks', PRIZE = 'market-prize', PAY = [0, 20000, 40000, 75000];
export const book = () => read(BOOK) || {};
export const starsFor = (w, v) => w.stars.filter(s => v >= s).length;
export const show = (w, v) => (w.money ? `${v < 0 ? '-' : ''}${iqd(v)}` : num(v));

/** دەستپێکردن: دۆخی تەحەداکە ئامادە دەکات و لاپەڕەکە نوێ دەبێتەوە */
export function enterWeek(fresh) {
  const n = weekNo(), w = weekOf(n), old = read(WEEK_KEY); if (!WEEK && !WHITE) write(MAIN_KEY, snapshot());
  if (fresh || !old || old.week?.n !== n || old.week.over) write(WEEK_KEY, { begin: n, keep: { name: S.name, lang: S.lang, sound: S.sound, gfx: S.gfx, view: S.view, look: S.look, logo: S.logo, channel: S.channel, intro: S.intro } }); write('market-mode', 'week'); location.reload();
}
/** چوونە بەشی هەینی سپی؛ fresh: لە ڕۆژی یەکەمەوە */
export function enterWhite(fresh) {
  if (!WEEK && !WHITE) write(MAIN_KEY, snapshot());
  if (fresh || !read(WHITE_KEY)) write(WHITE_KEY, { money: 500000, step: Math.max(S.step, 5), name: S.name, lang: S.lang, sound: S.sound, gfx: S.gfx, view: S.view, look: S.look, logo: S.logo, channel: S.channel, intro: 0, asked: 1, map: S.map, wear: S.wear, cut: S.cut }); write('market-mode', 'white'); location.reload();
}
export const whiteDay = () => read(WHITE_KEY)?.day || 0;
export function leaveWeek() { write('market-mode', null); location.reload(); }
/** لە state.loadـەوە: یارییەکی نوێی تەحەدا */
export function setupWeek(d) {
  const w = weekOf(d.begin); Object.assign(S, d.keep, w.set, { week: { n: d.begin, days: w.days, from: w.set.day || 1, sky: w.weather, lock: w.lock }, step: 5, xp: LEVELS[(w.lvl || 1) - 1] }); S.ev = { ...S.ev, ...(w.ev || {}), epi: 1 }; if (w.fix) S.fixtures = w.fix();
}
export const onWeekSetup = () => onWeek(setupWeek);
export const weekScore = () => live().score();
export const weekDay = () => S.day - S.week.from + 1;
export const weekOver = () => !!live() && S.day - S.week.from >= S.week.days;
/** کۆتایی: ئەنجام تۆمار دەکات و خەڵاتی یەکەم جار دەخاتە یاریی سەرەکی */
export function finishWeek() {
  const w = live(), v = weekScore(), st = starsFor(w, v), b = book(), o = b[S.week.n] || { best: -1e12, stars: 0, tries: 0 }, record = v > o.best; let prize = 0;
  if (!S.week.over) { prize = PAY[st] - PAY[o.stars] > 0 ? PAY[st] - PAY[o.stars] : 0; o.tries++; o.best = Math.max(o.best, v); o.stars = Math.max(o.stars, st); b[S.week.n] = o; write(BOOK, b); if (prize) write(PRIZE, (read(PRIZE) || 0) + prize); S.week.over = 1; S.week.prize = prize; } return { w, v, st, o, record, prize: S.week.prize || 0 };
}
export function takePrize() { const p = WEEK || WHITE ? 0 : read(PRIZE) || 0; if (p) { write(PRIZE, null); S.money += p; } return p; }

export const starRow = n => `<span class="stars">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6-5.9-3.3-5.9 3.3 1.3-6.6L2.5 9.500l6.600-.8z"/></svg>`).join('')}</span>`;
export function weekCard() {
  const n = weekNo(), w = weekOf(n), o = book()[n], past = Object.entries(book()).filter(([k]) => +k !== n).sort((a, b) => b[0] - a[0]).slice(0, 4);
  return `<h2>${t('تەحەدای هەفتەی {x}', { x: num(n + 1) })}: ${t(w.name)}</h2><p class="say">${t(w.text)}</p><div class="goals">${w.stars.map((s, i) => `<div>${starRow(i + 1)}<b>${show(w, s)}</b></div>`).join('')}</div>
    <p>${t('هەموو یاریزانان ئەم هەفتەیە هەمان تەحەدایان هەیە: هەمان پارە، هەمان نرخی کۆ و هەمان کەشوهەوا. {x} ڕۆژی ماوە.', { x: num(daysLeft()) })}</p>${o ? `<p><b>${t('باشترین ئەنجامت')}: ${show(w, o.best)}</b> ${starRow(o.stars)}</p>` : `<p>${t('خەڵات بۆ یارییە سەرەکییەکەت: تا {x}.', { x: iqd(PAY[3]) })}</p>`}
    <div class="btns"><button class="go" data-week="go">${t(o ? 'دووبارە هەوڵ بدەرەوە' : 'دەستپێکردنی تەحەدا')}</button><button class="pale" data-week="x">${t('گەڕانەوە')}</button></div>${past.length ? `<table class="sum">${past.map(([k, r]) => `<tr><td>${t('هەفتەی {x}', { x: num(+k + 1) })}: ${t(weekOf(+k).name)}</td><td>${show(weekOf(+k), r.best)} ${starRow(r.stars)}</td></tr>`).join('')}</table>` : ''}`;
}
export function resultCard() {
  const { w, v, st, o, record, prize } = finishWeek();
  return `<small class="tag">${t('هەفتەی {x}', { x: num(S.week.n + 1) })} · ${t(w.name)}</small><h2>${S.name}</h2><div class="bigstars">${starRow(st)}</div><p class="score">${show(w, v)}</p>${record && o.tries > 1 ? `<p class="plus">${t('ژمارەی پێوانەیی نوێ!')}</p>` : ''}<p>${st < 3 ? t('بۆ ئەستێرەی داهاتوو: {x}', { x: show(w, w.stars[st]) }) : t('هەر سێ ئەستێرەکەت بەدەست هێنا!')}</p>${prize ? `<p>${t('{x} خرایە سەر یارییە سەرەکییەکەت.', { x: iqd(prize) })}</p>` : ''}<div class="btns"><button class="go" data-week="again">${t('دووبارە هەوڵ بدەرەوە')}</button><button class="pale" data-week="home">${t('گەڕانەوە بۆ یارییەکەم')}</button></div>`;
}
