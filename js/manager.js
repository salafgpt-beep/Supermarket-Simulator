// ───────── بەڕێوەبەری دووکان: بێ قسە و بێ دەنگ. کاڵا دەکڕێت، نرخی ڕەوا دادەنێت، کار دابەش دەکات و دووکان دەکاتەوە ─────────
import { OPEN_MIN, CLOSE_MIN, MAX_OFFERS, byId, capacity, num, iqd, clamp, r250 } from './data.js';
import { racks, S, present, unlocked, allSlots, onShelf, inBoxes, demand, costNow, order, nextPay, toPayday, dayCosts, save } from './state.js';
import { t } from './i18n.js';
import { drawTags } from './assets.js';
import { baraka } from './faith.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

export const DUTIES = { buy: 'کڕینی کاڵا', price: 'نرخی ڕەوا', team: 'دابەشکردنی کار', open: 'کردنەوە و داخستن' };
/** تۆماری بەڕێوەبەر: off کارە ناچالاکەکان، ids کاڵا ناسراوەکان، day/cost/box خەرجیی ئەمڕۆ */
export const M = () => (S.mgr ??= { off: {}, ids: [], day: 0, cost: 0, box: 0 });
export const duty = k => present('manager') && !M().off[k];
export const toggleDuty = k => { const o = M().off; o[k] ? delete o[k] : (o[k] = 1); save(); };
/** کاتێک کارەکە دابەش کراوە، کارمەندەکان خێراترن و خەواڵوویان نامێنێت */
export const teamBoost = k => (k !== 'manager' && duty('team') ? 1.15 : 1);

/** پارەیەک کە نابێت دەستی لێ بدرێت: کرێ، کارەبا، و مووچە ئەگەر نزیک بێت */
const reserve = () => { const c = dayCosts(); return 25000 + c.rent + c.power + (toPayday() < 3 ? nextPay() : 0); };
/** لیستی پێویست: ئەوەی کەم بووە یەکەم جار */
export function needs() {
  const m = M(), zones = new Set(racks().map(f => f.kind)); for (const s of allSlots()) if (s.n && !m.ids.includes(s.id)) m.ids.push(s.id);
  const ok = p => p.zones.some(z => zones.has(z)); m.ids = m.ids.filter(id => byId[id] && !byId[id].made && ok(byId[id])); const out = [];
  for (const id of m.ids) { const p = byId[id], cap = capacity(p), have = onShelf(id) + inBoxes(id), want = cap * (p.life < 4 ? 0.9 : 1.35) * clamp(demand(p), 0.8, 2.2); if (have < want * 0.62) out.push({ id, n: Math.min(4, Math.max(1, Math.ceil((want - have) / p.box))), k: have / want }); }
  // خانەی بەتاڵ: کاڵایەکی نوێ بۆ دووکانەکە
  for (const f of racks()) { const free = f.slots.filter(s => !s.n).length, soon = m.ids.filter(id => byId[id].zones.includes(f.kind) && !onShelf(id)).length; if (free > soon + 1) { const p = unlocked().find(q => !q.made && q.zones.includes(f.kind) && !m.ids.includes(q.id) && !out.some(o => o.id === q.id)); if (p) out.push({ id: p.id, n: 1, k: 0.5 }); } }
  return out.sort((a, b) => a.k - b.k);
}
function buy() {
  let left = S.money - reserve(), room = 30 - S.boxes.length - S.pending.length, boxes = 0, cost = 0; if (left < 0 || room < 1) return false;
  for (const o of needs()) { const p = byId[o.id], one = costNow(p) * p.box, n = Math.min(o.n, room, Math.floor(left / one)); if (n < 1) continue; order(o.id, n); left -= one * n; room -= n; boxes += n; cost += one * n; if (!M().ids.includes(o.id)) M().ids.push(o.id); if (boxes >= 8) break; }
  if (!boxes) return false; const m = M(); if (m.day !== S.day) Object.assign(m, { day: S.day, cost: 0, box: 0 }); m.cost += cost; m.box += boxes; sfx.place(); ui.toast(t('بەڕێوەبەرەکەت {a} کارتۆنی داوا کرد: {b}', { a: num(boxes), b: iqd(r250(cost)) }), 'good'); ui.hud(); return true;
}
/** نرخی بازاڕ، نە گرانتر؛ ئەوەی سبەینێ بەسەر دەچێت، دادەشکێنرێت */
function prices() {
  if (S.week?.lock) return false; let k = 0; for (const p of unlocked()) { const v = Math.max(250, r250(p.market * (S.rival?.id === p.id ? 0.9 : 1))); if (S.prices[p.id] !== v) { S.prices[p.id] = v; k++; } }
  const old = allSlots().filter(s => s.n && s.exp <= S.day).map(s => s.id), was = S.offers.join(); S.offers = S.offers.filter(id => old.includes(id) || !M().off_ids?.includes(id)); for (const id of new Set(old)) if (S.offers.length < MAX_OFFERS && !S.offers.includes(id) && S.prices[id] > 500) { S.offers.push(id); (M().off_ids ??= []).push(id); } if (k || was !== S.offers.join()) { drawTags(); return true; } return false;
}
let wait = 3, priced = 0;
/** هەموو چەند چرکەیەک جارێک. open: دووکان دەکاتەوە. دەگەڕێنێتەوە: چ کارێکی کرد */
export function tickManager(dt, { open, closed }) {
  if (!present('manager') || (wait -= dt) > 0) return ''; wait = 4;
  if (duty('price') && priced !== S.day) { priced = S.day; if (prices()) return 'price'; }
  if (duty('buy') && S.time < CLOSE_MIN - 60 && buy()) return 'buy';
  if (duty('open') && !S.open && closed && S.time <= OPEN_MIN + 5 && S.time >= 7 * 60 && allSlots().some(s => s.n)) { wait = 6; open(); return 'open'; }
  return '';
}
/** لە کۆتایی ڕۆژدا: ئەمانەتی بەڕێوەبەرێکی بەتەقوا بەرەکەت دەهێنێت */
export function managerDay() { if (S.staff.manager) baraka(1); }

