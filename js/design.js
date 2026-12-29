// ───────── دیزاینەری دووکان: ڕەفەکان ڕیز دەکات، کاڵا هاوشێوەکان لە تەنیشت یەک دادەنێت و ڕەنگی دووکانەکە دەگۆڕێت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { FIXTURES, iqd, isTill, UP_DEPT, byId } from './data.js';
import { canvas, texture, fitText } from './assets.js';
import { S, save, present, addDayHook } from './state.js';
import { t } from './i18n.js';
import { W, fits, refreshGoods, storeSpot, autoSpot } from './world.js';
import { me } from './player.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

/** [ناو, شێوازی پێشەوە, ڕەنگی دیوار, زەوی, دوو ڕەنگ بۆ دوگمەکە] */
const THEMES = { classic: ['کلاسیک', 'base', 0, 0, '#f4e2bd', '#2f6f6b'], wood: ['داری گەرم', 'hewler', 1, 1, '#eab773', '#7a3b22'], modern: ['مۆدێرن', 'slemani', 4, 3, '#cfe5f7', '#2f5f9c'], green: ['سەوزی چیا', 'duhok', 3, 2, '#cfeedd', '#3f7a43'], rose: ['گوڵی', 'base', 5, 1, '#f9d6de', '#c08a55'] };
let hooks = {}, plan = null; export const setDesignHooks = h => { hooks = h; };
/** بەشەکانی دووکان بەپێی جۆری کاڵا: [ناو, ڕەنگ, کاڵاکان] */
const GROUPS = [
  ['چپس و پسکیت', '#c8202c', ['chips', 'chipshot', 'puffs', 'seeds', 'biscuit', 'wafer', 'cake', 'gum', 'gummint', 'candy', 'choco']],
  ['شیرینی و وشکەمیوە', '#a8562a', ['baklava', 'kulicha', 'sweets', 'dates', 'walnut', 'raisin', 'fig']],
  ['برنج و دانەوێڵە', '#8a6a24', ['rice', 'burghul', 'lentil', 'chickpea', 'flour']],
  ['مەعکەڕۆنی و ئەندۆمی', '#d9862a', ['macaroni', 'spaghetti', 'indomie']],
  ['چا و قاوە و شەکر', '#6b3d1c', ['tea', 'coffee', 'sugar']],
  ['هەنگوین و مرەبا', '#b5721c', ['honey', 'jam', 'dushaw', 'tahin']],
  ['ڕۆن و بەهارات', '#4d7a38', ['oliveoil', 'cookoil', 'ghee', 'salt', 'spice', 'tompaste', 'tuna']],
  ['نان', '#a3642f', ['bread', 'tiri', 'hawrami', 'naan']],
  ['سوننەت و عەتر', '#1f6f6b', ['siwak', 'books', 'musk', 'attar']],
  ['پاککەرەوە', '#2a62b5', ['soap', 'detergent', 'dish', 'tissue', 'shampoo', 'toothpaste', 'diaper', 'umbrella']],
  ['شیر و ماست و هێلکە', '#2f86d1', ['yogurt', 'milk', 'cheese', 'mastaw', 'egg']],
  ['خواردنەوە و ئایسکرێم', '#1f8fc9', ['water', 'sherbet', 'juice', 'soda', 'icecream']],
];
const KIND_SIGN = { produce: ['میوە و سەوزە', '#3f7a43'], bakery: ['نانەواخانە', '#a3642f'], meat: ['گۆشتی حەڵاڵ', '#a3242f'], oven: ['نانی گەرم', '#a3642f'], wear: ['جلی کوردی', '#7a3b22'], paper: ['کتێب و قورتاسییە', '#2f5f9c'], toys: ['یاریی منداڵان', '#d9862a'], tech: ['مۆبایل و کارەبا', '#26323c'], libr: ['کتێبخانەی ئیسلامی', '#123f3b'], scent: ['عەتر و بخوور', '#6b3d1c'], shelf: ['خۆراک', '#1f6f6b'], fridge: ['ساردەمەنی', '#2f86d1'] };
const groupOf = id => { const i = GROUPS.findIndex(g => g[2].includes(id)); return i < 0 ? 99 : i; }, rankOf = id => GROUPS[groupOf(id)]?.[2].indexOf(id) ?? 0;

/** کاڵاکان بەش بە بەش: هەر بەشێک ڕەفەی خۆی هەیە، و کاڵای قاتی سەرەوە دەچێتە سەرەوە. هیچ شتێک کەم یان زیاد نابێت */
export function sortGoods() {
  let moved = 0; for (const kind of new Set(S.fixtures.map(f => f.kind))) {
    const all = S.fixtures.filter(f => f.kind === kind && f.slots.length); if (!all.length) continue; const dn = all.filter(f => !f.fl), up = all.filter(f => f.fl), goods = all.flatMap(f => f.slots.filter(s => s.n).map(s => ({ ...s })));
    if (!dn.length || !up.length) { moved += fillPool(all, goods); continue; }
    const cap = F => F.length * F[0].slots.length, U = goods.filter(g => UP_DEPT.has(byId[g.id].dept)), D = goods.filter(g => !UP_DEPT.has(byId[g.id].dept)); while (U.length > cap(up)) D.push(U.pop()); while (D.length > cap(dn)) U.push(D.pop()); moved += fillPool(dn, D) + fillPool(up, U);
  }
  return moved;
}
function fillPool(F, goods) {
  let moved = 0; const per = F[0].slots.length, by = {}; for (const s of goods) (by[groupOf(s.id)] ??= []).push(s); const G = Object.keys(by).map(Number).sort((a, b) => a - b).map(k => by[k].sort((a, b) => rankOf(a.id) - rankOf(b.id) || (a.id < b.id ? -1 : a.id > b.id ? 1 : a.exp - b.exp)));
  const need = G.reduce((a, g) => a + Math.ceil(g.length / per), 0), put = (s, v) => { if (s.id !== v.id) moved++; for (const k in s) delete s[k]; Object.assign(s, v); }, none = () => ({ id: null, n: 0, exp: 0 });
  if (need <= F.length) {
    // ڕەفە زیادەکان دەدرێن بەو بەشانەی کاڵای زۆرتریان هەیە
    const n = G.map(g => Math.ceil(g.length / per)); let spare = F.length - need; while (spare > 0 && G.length) { let b = -1; for (let i = 0; i < G.length; i++) if (n[i] < G[i].length && (b < 0 || G[i].length / n[i] > G[b].length / n[b])) b = i; if (b < 0) break; n[b]++; spare--; }
    let k = 0; G.forEach((g, i) => { for (let j = 0; j < n[i]; j++, k++) { const part = g.slice(Math.floor(g.length * j / n[i]), Math.floor(g.length * (j + 1) / n[i])); F[k].slots.forEach((s, q) => put(s, part[q] || none())); } }); for (; k < F.length; k++) F[k].slots.forEach(s => put(s, none()));
  } else { const all = G.flat(); let i = 0; for (const f of F) for (const s of f.slots) put(s, all[i++] || none()); }
  return moved;
}

// ───── نەخشەی دووکان: ساردەکان لە پشتەوە، بەشە تازەکان لەسەر دیوار، و ڕیزی جووتی یەکسان لە ناوەڕاست ─────
const STEP = 2.42, WALLD = 0.62, PW = 1.28;
const RANK = { fridge: 1, meat: 2, oven: 3, bakery: 4, produce: 5, shelf: 6, paper: 7, libr: 8, toys: 9, wear: 10, tech: 11, scent: 12 }, UP_KIND = new Set(['wear', 'paper', 'toys', 'tech', 'libr', 'scent']);
/** شوێنەکانی سەر دیوار بۆ جۆرێک: پشت، ڕاست، چەپ */
function wallSpots(fl) {
  const { hw, D } = W, p = W.stair, run = (a, b) => { const n = Math.max(0, Math.floor((b - a + 0.01) / STEP)), o = (b - a - n * STEP) / 2; return Array.from({ length: n }, (_, i) => a + o + (i + 0.5) * STEP); };
  const zb = -D + 1.75, side = (x, r, z1) => run(zb, z1).reverse().map(z => ({ x, z, r })), right = fl ? p.zt - 1.4 : p ? p.zt - 0.25 : -4.1;
  return { back: run(-hw + 0.05, hw - 0.05).map(x => ({ x, z: -D, r: 0 })), left: side(-hw, 1, fl ? -4.6 : -3), right: side(hw, 3, right) };
}
const seat = (q, kind) => { const h = FIXTURES[kind].d / 2 + 0.02; return q.r === 0 ? { x: q.x, z: q.z + h, r: 0 } : { x: q.x + (q.r === 1 ? h : -h), z: q.z, r: q.r }; };
/** ڕیزە جووتەکانی ناوەڕاست بۆ R ڕەفە، بە ڕاڕەوی یەکسان؛ بەپێی ڕاڕەو ڕیز کراون */
function midSpots(fl, R, exact) {
  const { hw, D } = W, xl = -hw + WALLD, xr = W.stair ? hw - (fl ? 1.55 : 1.5) : hw - WALLD, z1 = fl ? -4.9 : -4.7, z0 = -D + WALLD + 1.85, M = Math.floor((z1 - z0) / STEP), Wt = xr - xl, aisle = c => (Wt - c * PW) / (c + 1); let best = null;
  if (M < 1 || R < 1) return []; for (let c = 1; aisle(c) >= 1.6; c++) { const r = exact ? Math.min(M, Math.floor(R / (2 * c))) : Math.ceil(R / (2 * c)), full = r > M; if (!r) continue; const s = full ? 100 - c : Math.abs(aisle(c) - 2.6) + (M - r) + (exact ? (R - 2 * c * r) * 0.45 : 0); if (!best || s < best.s) best = { c, r: Math.min(r, M), s }; } if (!best) return [];
  const { c, r } = best, slack = z1 - z0 - r * STEP, cross = r >= 4 || (r >= 2 && slack > 6) ? Math.min(r >= 4 ? 2.6 : 2.2, slack) : 0, top = z1 - (slack - cross) * 0.35, half = Math.ceil(r / 2), zAt = j => top - (j + 0.5) * STEP - (j >= half ? cross : 0), xAt = i => xl + aisle(c) * (i + 1) + PW * (i + 0.5), mid = (c - 1) / 2;
  const cells = []; for (let j = 0; j < r; j++) for (const i of [...Array(c).keys()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b)) cells.push([i, j]);
  return cells.slice(0, exact ? cells.length : Math.ceil(R / 2)).flatMap(([i, j]) => [{ x: xAt(i), z: zAt(j), r: 3, a: i }, { x: xAt(i), z: zAt(j), r: 1, a: i + 1 }]).sort((p, q) => p.a - q.a || q.z - p.z || p.r - q.r);
}
const place = (f, s, fl) => { Object.assign(f, { x: +s.x.toFixed(3), z: +s.z.toFixed(3), r: s.r }); if (fl) f.fl = 1; else delete f.fl; S.fixtures.push(f); };
/** ڕەفەکانی یەک نهۆم دادەنێت؛ ئەوەی جێی نەبێتەوە دەگەڕێتەوە */
function arrange(fl, list) {
  const w = wallSpots(fl), out = [], take = (L, f) => { const i = L.findIndex(q => { const s = seat(q, f.kind); return fits(f.kind, s.x, s.z, s.r, null, fl); }); if (i < 0) return false; place(f, seat(L[i], f.kind), fl); L.splice(i, 1); return true; };
  list = [...list].sort((a, b) => (RANK[a.kind] ?? 20) - (RANK[b.kind] ?? 20)); const rest = []; for (const f of list) { const cold = ['fridge', 'meat', 'oven'].includes(f.kind), side = ['bakery', 'produce'].includes(f.kind); if (!(cold ? [w.back, w.right, w.left] : side ? [w.left, w.right] : []).some(L => take(L, f))) rest.push(f); }
  // نیوەی ڕەفە ئاساییەکان دەچنە ناوەڕاست، تا دووکانەکە ناوەڕاستی چۆڵ نەبێت
  const mid = [], sh = rest.filter(f => f.kind === 'shelf'), want = sh.length >= (fl ? 4 : 8) ? midSpots(fl, Math.round(sh.length * (fl ? 1 : 0.62)), 1) : []; let keep = sh.length - want.length;
  for (const f of [...rest.filter(f => f.kind !== 'shelf'), ...sh]) { if (f.kind === 'shelf' && keep-- <= 0) { mid.push(f); continue; } if (rest.length > 3 && f.kind === 'produce') { mid.push(f); continue; } if (![w.back, w.left, w.right].some(L => take(L, f))) mid.push(f); }
  const spots = mid.length === want.length ? want : midSpots(fl, mid.length); for (const f of mid) { let ok = false; while (spots.length && !ok) { const s = seat(spots.shift(), f.kind); if (fits(f.kind, s.x, s.z, s.r, null, fl)) { place(f, s, fl); ok = true; } } if (!ok && ![w.back, w.left, w.right].some(L => take(L, f))) out.push(f); }
  return out;
}
/** شوێنە باشەکانی مێزی کاشێر: لە تەنیشت یەک لە پێشەوە */
const tillSeats = (kind, fl) => (kind === 'self' ? [[-6.4, -1.5, 3], [-5.6, -1.5, 3]] : fl ? [[3.4, -1.5, 3], [0, -1.5, 3], [2.6, -1.5, 3]] : [[6.9, -1.5, 3], [3.9, -5.4, 3], [3.4, -5.4, 3]]);
function tillSpot(kind, fl) { const s = tillSeats(kind, fl).find(([x, z, r]) => fits(kind, x, z, r, null, fl)); return s ? { x: s[0], z: s[1], r: s[2] } : autoSpot(kind, fl); }
/** هەموو دووکانەکە ڕیز دەکات، هەردوو نهۆم؛ ئەوانەی جێگەیان نابێتەوە دەگەڕێنێتەوە */
export function layout() {
  const all = S.fixtures, tills = all.filter(f => isTill(f.kind)), racks = all.filter(f => !isTill(f.kind)), hasUp = !!W.stair; S.fixtures = [];
  let gr = 0; for (const f of tills) { const u = hasUp && f.kind === 'till' && (f.fl || gr++ > 0) ? 1 : 0, s = tillSpot(f.kind, u); if (s) place(f, s, u); else S.fixtures.push(f); }
  if (!hasUp) return arrange(0, racks).filter(f => { const s = autoSpot(f.kind); if (s) place(f, s, 0); return !s; });
  const shelves = racks.filter(f => f.kind === 'shelf'), cnt = u => shelves.reduce((a, f) => a + f.slots.filter(s => s.n && UP_DEPT.has(byId[s.id].dept) === u).length, 0), q = Math.max(0, Math.min(shelves.length - Math.ceil(cnt(false) / 6), Math.max(Math.ceil(cnt(true) / 6) + 1, Math.round(shelves.length * 0.42)))), upS = new Set([...shelves].sort((a, b) => (b.fl || 0) - (a.fl || 0)).slice(0, q));
  const up = racks.filter(f => UP_KIND.has(f.kind) || upS.has(f)), dn = racks.filter(f => !up.includes(f)), l0 = arrange(0, dn), l1 = arrange(1, [...up, ...l0.filter(f => f.kind !== 'oven')]), out = l0.filter(f => f.kind === 'oven');
  for (const f of l1) { const a = autoSpot(f.kind, 1), b = !a && autoSpot(f.kind); if (a || b) place(f, a || b, a ? 1 : 0); else out.push(f); } return out;
}
const caps = {};
/** چەند ڕەفە لەم نهۆمەدا جێگەی دەبێتەوە، و شوێنەکانیان */
function capacityOf(fl) {
  if (fl && !W.stair) return []; const key = [fl, S.stage, W.hw, !!W.stair].join(); if (caps[key]) return caps[key]; const keep = S.fixtures; S.fixtures = keep.filter(f => isTill(f.kind) && !!f.fl === !!fl); const n = S.fixtures.length, L = Array.from({ length: 200 }, () => ({ kind: 'shelf', slots: [] })); arrange(fl, L); const got = S.fixtures.slice(n).map(({ x, z, r }) => ({ x, z, r })); S.fixtures = keep; return caps[key] = got;
}
export const rackLimit = () => capacityOf(0).length, upLimit = () => capacityOf(1).length;
export const rackCount = () => S.fixtures.filter(f => !isTill(f.kind) && !f.fl).length, upCount = () => S.fixtures.filter(f => f.fl && !isTill(f.kind)).length;
/** شوێنی ڕەفەی نوێ: سەرەتا ئەو نهۆمەی تۆی لێیت، ئینجا ئەوەی تر */
export function rackSpot(kind) {
  if (isTill(kind)) { const n = fl => S.fixtures.filter(f => f.kind === kind && !!f.fl === !!fl).length, d = n(0) < 1 && tillSpot(kind, 0), u = kind === 'till' && W.stair && n(1) < 2 && (s => s && { ...s, fl: 1 })(tillSpot(kind, 1)); return me.fl === 1 ? u || d : d || u; }
  const neat = fl => capacityOf(fl).find(q => fits(kind, q.x, q.z, q.r, null, fl)) || autoSpot(kind, fl), dn = () => rackCount() < rackLimit() && neat(0), up = () => { const s = W.stair && kind !== 'oven' && upCount() < upLimit() && neat(1); return s && { ...s, fl: 1 }; }; return me.fl === 1 || (W.stair && UP_KIND.has(kind)) ? up() || dn() : dn() || up();
}
/** ڕەفە زیادەکان بە هەمان نرخ دەفرۆشرێنەوە؛ کاڵاکانیان دەچنە خانەی بەتاڵ یان کارتۆن لە کۆگا */
function sellOff(out) {
  let v = 0; for (const f of out) { v += FIXTURES[f.kind].cost; for (const s of f.slots) if (s.n) { const q = S.fixtures.filter(o => o.kind === f.kind).flatMap(o => o.slots).find(o => !o.n); if (q) Object.assign(q, { ...s }); else S.boxes.push({ id: s.id, n: s.n, exp: s.exp, y: 0, r: 0, ...storeSpot(s.id) }); } } S.money += v; return v;
}

// ───── تابلۆی ناوی بەشەکان ─────
const signs = {}; function signMat(name, color) { return signs[name + S.lang] ??= (() => { const [c, g] = canvas(512, 112); g.fillStyle = color; g.beginPath(); g.roundRect(2, 2, 508, 108, 26); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.beginPath(); g.roundRect(12, 12, 488, 88, 18); g.stroke(); g.fillStyle = '#fff'; fitText(g, t(name), 256, 58, 440, 66); return new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.6, transparent: true }); })(); }
const frameMat = new THREE.MeshStandardMaterial({ color: '#3a3f45', roughness: 0.6 });
/** لە کۆتایی دروستکردنی دووکانەکەدا بانگ دەکرێت */
W.after = add => {
  if (!S.staff.designer) return; for (const f of S.fixtures) { const F = FIXTURES[f.kind]; if (isTill(f.kind) || !KIND_SIGN[f.kind] || (f.fl && !W.F2)) continue; const m = {}; for (const s of f.slots) if (s.n) { const k = groupOf(s.id); m[k] = (m[k] || 0) + 1; } const top = Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0], [n, c] = GROUPS[top] && ['shelf', 'fridge'].includes(f.kind) ? GROUPS[top] : KIND_SIGN[f.kind];
    const g = new THREE.Group(), y = Math.max(F.h, 1.9) + 0.26, p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.33), signMat(n, c)); p.position.set(0, y, F.d / 2 - 0.1); g.add(p); for (const s of [-0.6, 0.6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.32, 0.025), frameMat); b.position.set(s, y - 0.2, F.d / 2 - 0.125); g.add(b); } if (f.fl) { g.position.set(f.x, 0, f.z); W.F2.add(g); } else add(g, f.x, 0, f.z); g.rotation.y = f.r * Math.PI / 2; }
};
const inside = (x, z, e = 0.25, fl = 0) => S.fixtures.some(f => { if (!!f.fl !== !!fl) return false; const F = FIXTURES[f.kind], a = (f.r % 2 ? F.d : F.w) / 2 + e, b = (f.r % 2 ? F.w : F.d) / 2 + e; return Math.abs(x - f.x) < a && Math.abs(z - f.z) < b; });
function run() {
  const p = plan; plan = null; hooks.fade(() => {
    let back = 0; if (p.theme) { const [, style, wall, floor] = THEMES[p.theme], L = S.look; Object.assign(L, { style, wall, floor }); Object.assign(L.own, { ['style' + style]: 1, ['wall' + wall]: 1, ['floor' + floor]: 1, plants: 1, lights: 1 }); S.theme = p.theme; }
    if (p.shelves) { const out = layout(); back = sellOff(out); sortGoods(); }
    for (const b of S.boxes) if (!b.held && inside(b.x, b.z)) Object.assign(b, storeSpot(b.id));
    hooks.rebuild(!!p.theme); if (Math.abs(me.x) < W.hw && me.z < 0 && !(me.fl > 1) && inside(me.x, me.z, 0.35, me.fl)) Object.assign(me, me.fl ? { x: W.stair.x - 1.4, z: W.stair.zt - 0.5 } : { x: -2, z: -1 });
    sfx.place(); save(); ui.hud(); ui.toast(p.theme ? t('دیزاینەکە تەواو بوو') : back ? t('ڕەفەکان ڕیز کران. ئەوانەی جێگەیان نەبووەوە فرۆشرانەوە: {x}', { x: iqd(back) }) : t('ڕەفەکان بەش بە بەش ڕیز کران'), 'good');
  });
}
export function designAct(v) {
  if (!S.staff.designer) return; plan = { ...plan, ...(v === 'shelves' ? { shelves: 1 } : { theme: v }) }; if (!v.length || (v !== 'shelves' && !THEMES[v])) { plan = null; return; }
  if (v === 'shelves') S.handmade = 0; hooks.close();
}
/** دەستبەجێ کارەکە دەکات؛ کڕیارەکان ڕێگای نوێ دەدۆزنەوە */
export function tickDesign(playing) { if (!S.staff.designer || !playing) return; if (S.dz !== 77) { S.dz = 77; plan = { ...plan, shelves: 1 }; } if (plan && present('designer')) run(); }
/** دوای کڕینی ڕەفە یان گەورەکردن: ئەگەر خۆت شوێنت بۆ دانەنابێت، دیزاینەرەکە خۆی ڕیزی دەکاتەوە */
export const autoPlan = () => { if (S.staff.designer && !S.handmade) plan = { ...plan, shelves: 1 }; };
export const designCard = () => `<nav class="duties design"><button class="go" data-design="shelves">${t('ڕەفەکان بە جوانی ڕیز بکە')}</button><p>${t('ڕەنگ و شێوازی دووکانەکە هەڵبژێرە، بێ پارەی زیادە:')}</p><div>${Object.entries(THEMES).map(([k, [n, , , , a, b]]) => `<button class="pale" data-design="${k}" aria-pressed="${S.theme === k}"><i style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></i>${t(n)}</button>`).join('')}</div></nav>`;
export function hired() { S.dz = 77; S.handmade = 0; plan = { shelves: 1 }; }
// هەموو بەیانییەک کاڵاکان دەخاتەوە شوێنی خۆیان؛ شوێنی ڕەفەکان وەک خۆت داتناوە دەمێنێتەوە
addDayHook(() => { if (S.staff.designer && sortGoods()) { hooks.rebuild(false); refreshGoods(); } });
