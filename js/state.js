// ───────── دۆخی یاری، پاشەکەوتکردن و حیسابات ─────────
import { isTill, UP_DEPT, FRONT, TOOLS, PRODUCTS, FIXTURES, EAT, PRAYERS, YEAR_DAYS, START_MONEY, OPEN_MIN, CLOSE_MIN, FAJR_MIN, LEVELS, STAGES, STAFF, OFFER_CUT, CITY, MONTHS, MONTH_LEN, FIRST_MONTH, SEASON_DAYS, PARTNER, CREW, MANAGERS, PAY_DAYS, PAY_MIN, PAY_MAX, PAY_RAISE, capacity, byId, r250, rand, clamp } from './data.js';

export const MAIN_KEY = 'kurdish-market-v2', WEEK_KEY = 'kurdish-market-week'; const OLD = 'kurdish-market-v1';
/** ئایا یاریزان لەناو تەحەدای هەفتانەدایە؟ */
export const WEEK = (() => { try { return localStorage.getItem('market-mode') === 'week'; } catch { return false; } })();
/** بەشی «هەینی سپی»: ١٠٠ ڕۆژی چوار خولەکی، تەنها کڕین و فرۆشتن، بە پاشەکەوتی خۆی */
export const WHITE_KEY = 'kurdish-market-white', WHITE = (() => { try { return localStorage.getItem('market-mode') === 'white'; } catch { return false; } })(), WHITE_PACE = (CLOSE_MIN - OPEN_MIN) / 240;
const KEY = WEEK ? WEEK_KEY : WHITE ? WHITE_KEY : MAIN_KEY; let weekSetup = null;
export const onWeek = f => { weekSetup = f; };
/** هەڕەمەکیی جێگیر: لە تەحەدادا هەموو یاریزانێک هەمان نرخ، کەشوهەوا و ڕووداوی بەردەکەوێت */
export function seeded(k, f) { if (!S.week) return f(); const r = Math.random; let a = (S.week.n * 7919 + S.day * 104729 + k) >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = r; } }
export const newFixture = (kind, x, z, r) => ({ kind, x, z, r, slots: Array.from({ length: isTill(kind) ? 0 : 6 }, () => ({ id: null, n: 0, exp: 0 })) });
export const startFixtures = () => [newFixture('shelf', -4.66, -5.3, 1), newFixture('shelf', -4.66, -7.75, 1), newFixture('fridge', -1.7, -8.66, 0)];
export const startFront = () => FRONT.map(([kind, , L]) => ({ kind, slots: L.map(() => ({ id: null, n: 0, exp: 0 })) }));
/** هەموو ڕەفەکان: ناوەوە و بەردەم دووکان */
export const racks = () => [...S.fixtures, ...S.front];
const emptyDay = () => ({ revenue: 0, cogs: 0, lost: 0, spoiled: 0, home: 0, fine: 0, event: 0, charity: 0, served: 0, left: 0, sold: 0, orders: 0 });

function fresh() {
  return {
    name: 'مارکێتی کوردستان', lang: 'ckb', sound: true, view: 1, gfx: 'auto',
    money: START_MONEY, day: 1, time: OPEN_MIN, open: false, stage: 0, xp: 0, step: 0, total: 0,
    amana: 50, baraka: 50, log: [], zakatDay: 1, given: 0, visited: -1, met: 0, khutba: { n: 1, at: 0 }, food: 85, water: 85,
    prices: Object.fromEntries(PRODUCTS.map(p => [p.id, p.market])),
    mult: {}, avg: {}, offers: [],
    fixtures: startFixtures(), front: startFront(), ev: { due: {}, last: {}, plan: [] },
    home: { fam: 60, items: {}, n: 0, grow: 0, eggs: 0 }, city: {}, opened: [], shop2: null, truck: 0, crew: {}, long: 1, monthly: 1, look: { style: 'base', wall: 0, floor: 0, own: {} }, logo: '', week: null,
    boxes: [], pending: [], dirt: [], staff: {}, debts: [], sent: [], partner: false, rival: null, weather: 'clear', prayed: 0,
    today: emptyDay(), history: [], carry: [], tools: {}, up: {}, sup: 'alwa', last: {}, autoBuy: {}, channel: '', fast: 0, trash: 0, dust: 0.1, wiped: {}, rcpt: 0,
  };
}
export const S = fresh();

let carrying = () => [];
export const setCarrying = f => { carrying = f; };
export const snapshot = () => JSON.stringify({ ...S, carry: carrying() });
let frozen = false;
/** یارییەکی تر (لە Firebaseـەوە) لە جێگەی ئەمە دادەنێت؛ دوای ئەوە لاپەڕەکە نوێ دەکرێتەوە */
export function restore(data) { try { if (typeof JSON.parse(data).money !== 'number') return false; localStorage.setItem(KEY, data); frozen = true; return true; } catch { return false; } }
export function save() {
  if (frozen) return; try { localStorage.setItem(KEY, snapshot()); } catch { /* مۆڵەتی بیرگە نییە */ }
}
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d?.begin !== undefined && weekSetup) { weekSetup(d); newDayWorld(); save(); return false; }
    if (d) {
      S.long = S.monthly = 0; Object.assign(S, d, { prices: { ...S.prices, ...d.prices } });
      for (const id of S.carry) putBack(id, 1);                         // ئەو کاڵایانەی لە دەستی کڕیاردا بوون
      if (!S.long) { S.long = 1; if (S.shop2) S.shop2.wage = Math.round(S.shop2.wage * 3.5 / 250) * 250; }      // وەشانی ڕۆژە درێژەکان: کرێی ڕۆژانە گەورەترە
      if (!S.monthly) { S.monthly = 1; for (const c of [...Object.values(S.crew || {}), ...Object.values(S.known || {})]) { c.raise = Math.round((c.raise || 0) / 1500) * PAY_RAISE; c.due = 0; } if (S.shop2) { S.shop2.wage = MANAGERS[S.shop2.mgr].wage; S.shop2.due = 0; } }      // مووچەی ڕۆژانە بوو بە مانگانە
      S.pending.forEach(b => { if (b.t > 60) b.t = 4; });                // گەمەکە لە ناوەڕاستی لێخوڕیندا داخراوە
      const had = S.front.length; startFront().forEach((f, i) => { S.front[i] ??= f; }); if (had === 5 && S.step >= 5) ['tomato', 'cucumber', 'potato', 'onion'].forEach((id, i) => { Object.assign(S.front[5].slots[i], { id, n: 8, exp: S.day + 4 }); });               // ستاندی سەر مێز لە پاشەکەوتە کۆنەکاندا نەبوو
      S.carry = []; S.boxes.forEach(b => { b.held = false; delete b.claim; });
      return true;
    }
    if (WEEK || WHITE) return false;
    const o = JSON.parse(localStorage.getItem(OLD));                    // هێنانەوەی پارە و ئاستی وەشانی یەکەم
    if (o) { S.name = o.name; S.money = Math.max(START_MONEY, o.money); S.xp = o.xp; S.day = o.day; S.step = o.step >= 5 ? 5 : 0; newDayWorld(); return true; }
  } catch { /* داتای تێکچوو */ }
  return false;
}
export function reset() {
  const { name, sound, lang, gfx, view, logo, channel, intro, asked, map, tap, sens } = S;
  Object.assign(S, fresh(), { name, sound, lang, gfx, view, logo, channel, intro, asked, map, tap, sens }); save();
}

// ───────── پرسیارەکان لە دۆخەکە ─────────
export const level = () => { let l = 1; while (l < LEVELS.length && S.xp >= LEVELS[l]) l++; return l; };
export const unlocked = () => PRODUCTS.filter(p => p.level <= level());
export const allSlots = () => racks().flatMap(f => f.slots);
export const onShelf = id => allSlots().reduce((a, s) => a + (s.id === id ? s.n : 0), 0);
export const inBoxes = id => [...S.boxes, ...S.pending].reduce((a, b) => a + (b.id === id ? b.n : 0), 0);
/** هەینی سپی: هەموو ١٠٠ ڕۆژ جارێک. دوو ڕۆژ پێشتر عەلوە هەرزان دەبێت */
export const WHITE_BUY = 0.6, WHITE_SELL = 0.8;
export const isWhite = (d = S.day) => WHITE && d % 100 === 0, whiteIn = (d = S.day) => (100 - d % 100) % 100, whiteBuy = () => WHITE && whiteIn() <= 2;
/** یارمەتیدەرەکان: تا پێنج کەس بۆ هەر دووکانێک، بەپێی ئاست */
export const HELP = { stocker: 'پڕکەرەوەی ڕەفە', loader: 'گوازەرەوە', cashier: 'کاشێر', cleaner: 'پاککەرەوە', courier: 'گەیێنەر' }, HELP_PAY = PAY_MIN, HELP_MAX = 5;
export const teamN = T => Object.values(T || {}).reduce((a, b) => a + b, 0), slotsNow = () => clamp(level() - 1, 0, HELP_MAX), teamDay = T => teamN(T) * HELP_PAY / PAY_DAYS;
export const costNow = p => Math.max(25, Math.round(p.cost * (S.mult[p.id] || 1) * (whiteBuy() ? WHITE_BUY : 1) * (S.own?.[p.id] ? 0.65 : 1) / 25) * 25);
export const avgCost = id => S.avg[id] || byId[id].cost;
export const priceNow = id => (S.offers.includes(id) ? Math.max(250, r250(S.prices[id] * (1 - OFFER_CUT))) : isWhite() ? Math.max(250, r250(S.prices[id] * WHITE_SELL)) : S.prices[id]);
export const stockValue = () => PRODUCTS.reduce((a, p) => a + (onShelf(p.id) + inBoxes(p.id)) * p.market, 0);
/** کارمەندی ئێستا: {i ژمارەی کەس، sp خێرایی، raise زیادکردنی مووچە} */
export const crewOf = k => { const c = S.crew[k] ??= { i: 2, sp: CREW[k][2][1], raise: 0, from: S.day }; const [name, , pay, trait, text] = CREW[k][c.i]; return { c, name, trait, text, sp: c.sp, wage: wageOf(k, c.i, c.raise) }; };
/** مووچەی مانگانەی کەسێک. گەیێنەر مووچەی نییە: پارەی گەیاندن بۆ خۆیەتی */
export const wageOf = (k, i, raise = 0) => (STAFF[k].wage ? clamp(Math.round((STAFF[k].wage * CREW[k][i][2] + raise) / 5000) * 5000, PAY_MIN, PAY_MAX) : 0);
/** مووچەی کۆبووەوەی کارمەندێک کە هێشتا نەدراوە */
export const owed = k => r250(S.crew[k]?.due || 0);
/** چەند ڕۆژ ماوە بۆ ڕۆژی مووچە (٠: ئەمڕۆ) */
export const toPayday = () => (PAY_DAYS - (S.day % PAY_DAYS)) % PAY_DAYS;
const staffOn = () => Object.keys(STAFF).filter(k => S.staff[k]);
/** ئەوەی لە ڕۆژی مووچەی داهاتوودا دەدرێت، ئەگەر هەمان کارمەند بمێننەوە */
export const nextPay = () => staffOn().reduce((a, k) => a + owed(k) + crewOf(k).wage / PAY_DAYS * (toPayday() + 1), 0) + (S.teamDue || 0) + teamDay(S.team) * (toPayday() + 1) + (S.shop2 ? (S.shop2.due || 0) + (S.shop2.wage / PAY_DAYS + teamDay(S.shop2.team)) * (toPayday() + 1) : 0);
/** ئایا ئێستا لەسەر کارە؟ خەواڵووەکان لە کاتژمێر دەوە دێن */
export const present = k => !!S.staff[k] && !(crewOf(k).trait === 'late' && S.time < 600 && !S.staff.manager);
export const dayCosts = () => ({
  rent: STAGES[S.stage].rent, power: S.fixtures.reduce((a, f) => a + FIXTURES[f.kind].power, 0) + (S.tools?.cold ? TOOLS.cold.power : 0),
  wages: toPayday() ? 0 : r250(staffOn().reduce((a, k) => a + (crewOf(k).c.due || 0) + crewOf(k).wage / PAY_DAYS, 0) + (S.teamDue || 0) + teamDay(S.team)),
});
export const rank = () => 1 + CITY.filter(c => c[1] > S.total).length;

// ───────── ساڵنامە ─────────
/** ڕۆژی یاری ← {m: مانگ, i: ڕۆژی مانگ لە ٠ەوە, len} */
export function cal(d = S.day) { let m = FIRST_MONTH, k = d - 1; while (k >= MONTH_LEN[m]) { k -= MONTH_LEN[m]; m = (m + 1) % 12; } return { m, i: k, len: MONTH_LEN[m] }; }
export const monthOf = (d = S.day) => cal(d).m;
export const seasonOf = (d = S.day) => Math.floor((d - 1) / SEASON_DAYS) % 4;
export const dateText = () => MONTHS[monthOf()];
export const yearOf = (d = S.day) => Math.floor((d + 8) / YEAR_DAYS);
/** لە ڕەمەزاندا لە بەیانییەوە تا مەغریب */
export const fasting = () => feast() === 'ramadan' && S.time >= FAJR_MIN && S.time < PRAYERS[2][0];
export function eat(id) { const [f, w] = EAT[id]; if (fasting() || !consume(id, 1)) return false; S.food = Math.min(100, S.food + f); S.water = Math.min(100, S.water + w); S.today.home += avgCost(id); return true; }
export const isFriday = (d = S.day) => !WHITE && d % 7 === 0;
export function feast(d = S.day) {
  if (WHITE) return '';
  const { m, i } = cal(d), first = i === 0;
  return m === 8 ? 'ramadan' : m === 9 && first ? 'fitr' : m === 11 && !first ? 'adha' : '';
}
export const feastName = f => ({ ramadan: 'ڕەمەزان', fitr: 'جەژنی ڕەمەزان', adha: 'جەژنی قوربان' })[f] || '';

/** داواکاری لەسەر هەر کاڵایەک بەپێی وەرز، بۆنە، ئۆفەر و کەشوهەوا */
export function demand(p) {
  let k = 1; const f = feast(), s = seasonOf(), up = (ids, v) => { if (ids.includes(p.id)) k *= v; };
  if (f === 'ramadan') up(['dates', 'sherbet', 'lentil', 'mastaw', 'sweets'], 3);
  if (f || isFriday()) up(['siwak', 'musk', 'attar'], 2);
  if (f === 'fitr') up(['kulicha', 'sweets', 'baklava', 'walnut', 'tea'], 3.5);
  if (f === 'adha') up(['lamb', 'mince', 'rice', 'sweets', 'baklava'], 3);
  if (f === 'fitr' || f === 'adha') up(['choco', 'candy', 'biscuit', 'juice'], 2.5);
  if (S.weather === 'rain' || S.weather === 'snow') up(['umbrella'], 9); if (f) up(['mushaf', 'dhikr', 'oud', 'bakhur'], 2);
  if (S.weather === 'hot') up(['water', 'sherbet', 'mastaw', 'cucumber', 'grape', 'juice', 'soda', 'icecream'], 2.6);
  if (s === 3) up(['tea', 'honey', 'lentil', 'dushaw', 'raisin', 'fig', 'oliveoil'], 2);
  if (s === 2) up(['pomeg', 'grape', 'apple', 'walnut'], 2);
  if (S.offers.includes(p.id)) k *= 2.4;
  if (S.rival?.id === p.id) k *= 0.55;
  return k;
}

// ───────── دانان لەسەر ڕەفە ─────────
/** خانەکانی قاتی سەرەوە، و ئەو جۆرە ڕەفانەی لەوێ هەن؛ world.js پڕیان دەکاتەوە */
export const upSlots = new Set(), upKinds = new Set();
/** ئایا ئەم کاڵایە تەنها لە قاتی سەرەوە دادەنرێت؟ */
export const upOnly = id => { const p = byId[id]; return upKinds.size > 0 && UP_DEPT.has(p.dept) && p.zones.some(z => upKinds.has(z)); };
export function canPlace(kind, slot, id) {
  const p = byId[id];
  if (!p.zones.includes(kind)) return 'zone';
  if (kind !== 'counter' && slot.id !== id && !upSlots.has(slot) && upOnly(id)) return 'up';
  if (slot.n > 0 && slot.id !== id) return 'other';
  return slot.n >= capacity(p) ? 'full' : '';
}
export function addTo(slot, id, exp) {
  slot.exp = slot.n ? Math.round((slot.exp * slot.n + exp) / (slot.n + 1)) : exp;
  slot.id = id; slot.n++;
}
export function putBack(id, n) {
  for (const f of racks()) for (const s of f.slots) while (n > 0 && s.id === id && !canPlace(f.kind, s, id)) { addTo(s, id, s.exp || S.day + 2); n--; }
  if (n > 0) S.boxes.push({ id, n, exp: S.day + 2, x: 0, z: -99 });
}
export function order(id, boxes, off = 0, sec) {
  const p = byId[id], c = costNow(p) * (1 - off), n = boxes * p.box, have = onShelf(id) + inBoxes(id);
  S.avg[id] = Math.round(have ? (avgCost(id) * have + c * n) / (have + n) : c);
  for (let i = 0; i < boxes; i++) S.pending.push({ id, n: p.box, t: sec ?? (S.ev.slow >= S.day ? 24 : S.ev.fast >= S.day ? 2.5 : 6), exp: S.day + p.life });
  S.money -= Math.round(c * n);
}

// ───────── کۆتایی ڕۆژ ─────────
const dayHooks = [];
/** کارێک لە کۆتایی هەموو ڕۆژێکدا (خێزان، دووکانی دووەم) */
export const addDayHook = f => dayHooks.push(f);
export function closeDay() {
  const c = dayCosts(), t = S.today;
  t.spoiled += spoil();
  let net = t.revenue - t.cogs - t.lost - t.spoiled - t.home - t.fine + (t.event || 0) - c.rent - c.power - c.wages, partner = 0;
  if (S.partner) { partner = Math.round(net * PARTNER.share / 250) * 250; net -= partner; S.money -= partner; }
  t.branch = 0; for (const f of dayHooks) f(t); net += t.branch;
  const rec = { day: S.day, ...t, ...c, partner, net };
  S.money -= c.rent + c.power + c.wages; for (const k of staffOn()) { const m = crewOf(k); m.c.due = toPayday() ? (m.c.due || 0) + m.wage / PAY_DAYS : 0; } S.teamDue = toPayday() ? (S.teamDue || 0) + teamDay(S.team) : 0; if (isWhite()) S.white = { day: S.day, rev: t.revenue, n: t.served };
  S.history.push(rec); if (S.history.length > 30) S.history.shift();
  S.day++; S.time = FAJR_MIN; S.open = false; S.prayed = 0; S.today = emptyDay();
  newDayWorld(); save();
  return rec;
}
/** کاڵای بەسەرچوو لادەبرێت و زیانەکەی حیساب دەکرێت */
function spoil() {
  let v = 0; const next = S.day + 1;
  for (const s of allSlots()) if (s.n && s.exp < next) { v += avgCost(s.id) * s.n; s.n = 0; s.id = null; }
  S.boxes = S.boxes.filter(b => b.exp >= next || (v += avgCost(b.id) * b.n, false));
  return S.staff.stocker && crewOf('stocker').trait === 'careful' ? Math.round(v / 2) : v;   // کارمەندی وریا نیوەی زیانەکە کەم دەکاتەوە
}
export const expiring = () => allSlots().filter(s => s.n && s.exp <= S.day).reduce((a, s) => a + s.n, 0);

/** کاڵایەک لە ڕەفەوە یان لە کۆگاوە بۆ خۆت هەڵبگرە */
export function consume(id, n) {
  for (const s of allSlots()) while (n > 0 && s.id === id && s.n) { s.n--; n--; if (!s.n) s.id = null; }
  for (const b of S.boxes) while (n > 0 && b.id === id && b.n && !b.held) { b.n--; n--; }
  S.boxes = S.boxes.filter(b => b.n > 0); return n === 0;
}
export const newDayWorld = () => seeded(1, dayWorld);
function dayWorld() {
  for (const p of PRODUCTS) S.mult[p.id] = clamp((S.mult[p.id] || 1) * rand(0.9, 1.11), 0.8, 1.25);
  const r = Math.random(), s = seasonOf();
  S.weather = [r < 0.35 ? 'rain' : 'clear', r < 0.6 ? 'hot' : 'clear', r < 0.4 ? 'rain' : 'cloudy', r < 0.55 ? 'snow' : r < 0.75 ? 'rain' : 'cloudy'][s];
  if (S.week?.sky) S.weather = S.week.sky[(S.day - S.week.from) % S.week.sky.length];
  const u = unlocked(); S.rival = S.day > 2 && Math.random() < 0.4 ? { id: u[Math.floor(Math.random() * u.length)].id } : null;
}
if (!Object.keys(S.mult).length) for (const p of PRODUCTS) S.mult[p.id] = 1;
