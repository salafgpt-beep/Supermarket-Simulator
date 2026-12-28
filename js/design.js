// ───────── دیزاینەری دووکان: ڕەفەکان ڕیز دەکات، کاڵا هاوشێوەکان لە تەنیشت یەک دادەنێت و ڕەنگی دووکانەکە دەگۆڕێت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { FIXTURES, iqd } from './data.js';
import { canvas, texture, fitText } from './assets.js';
import { S, save, present, addDayHook } from './state.js';
import { t } from './i18n.js';
import { W, fits, refreshGoods, storeSpot, autoSpot } from './world.js';
import { me } from './player.js';
import { customers } from './customers.js';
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

/** کاڵاکان بەش بە بەش: هەر بەشێک ڕەفەی خۆی هەیە. هیچ شتێک کەم یان زیاد نابێت */
export function sortGoods() {
  let moved = 0; for (const kind of new Set(S.fixtures.map(f => f.kind))) {
    const F = S.fixtures.filter(f => f.kind === kind && f.slots.length); if (!F.length) continue; const per = F[0].slots.length, by = {};
    for (const f of F) for (const s of f.slots) if (s.n) (by[groupOf(s.id)] ??= []).push({ ...s }); const G = Object.keys(by).map(Number).sort((a, b) => a - b).map(k => by[k].sort((a, b) => rankOf(a.id) - rankOf(b.id) || a.exp - b.exp));
    const need = G.reduce((a, g) => a + Math.ceil(g.length / per), 0), put = (s, v) => { if (s.id !== v.id) moved++; for (const k in s) delete s[k]; Object.assign(s, v); }, none = () => ({ id: null, n: 0, exp: 0 });
    if (need <= F.length) {
      // ڕەفە زیادەکان دەدرێن بەو بەشانەی کاڵای زۆرتریان هەیە
      const n = G.map(g => Math.ceil(g.length / per)); let spare = F.length - need; while (spare > 0 && G.length) { let b = -1; for (let i = 0; i < G.length; i++) if (n[i] < G[i].length && (b < 0 || G[i].length / n[i] > G[b].length / n[b])) b = i; if (b < 0) break; n[b]++; spare--; }
      let k = 0; G.forEach((g, i) => { for (let j = 0; j < n[i]; j++, k++) { const part = g.slice(Math.floor(g.length * j / n[i]), Math.floor(g.length * (j + 1) / n[i])); F[k].slots.forEach((s, q) => put(s, part[q] || none())); } }); for (; k < F.length; k++) F[k].slots.forEach(s => put(s, none()));
    } else { const all = G.flat(); let i = 0; for (const f of F) for (const s of f.slots) put(s, all[i++] || none()); }
  }
  return moved;
}

// ───── شوێنی ڕەفەکان: ساردەکان لە پشتەوە، ڕەفەی دیوار، و ڕیزی جووت لە ناوەڕاست بە ڕاڕەوی پان ─────
const AISLE = 1.95, SD = 0.62;
function spots(kind) {
  const { hw, D } = W, h = FIXTURES[kind].d / 2 + 0.02, back = [], left = [], right = [], mid = [];
  for (let x = -hw + 1.22; x <= hw - 1.2; x += 0.06) back.push([x, -D + h, 0]); for (let z = -D + 1.9; z <= -3.4; z += 0.06) { left.push([-hw + h, z, 1]); right.push([hw - h, z, 3]); }
  const x0 = -hw + SD + AISLE, x1 = hw - SD - AISLE, pw = SD * 2 + 0.04, n = Math.floor((x1 - x0 + AISLE) / (pw + AISLE)), z0 = -D + SD + AISLE, z1 = -4.05, m = Math.floor((z1 - z0) / 2.42);
  if (n > 0) for (let i = 0; i < n; i++) { const cx = n === 1 ? 0 : x0 + pw / 2 + (x1 - x0 - pw) * i / (n - 1); for (let j = 0; j < m; j++) { const z = z1 - 1.21 - j * 2.42; mid.push([cx - h, z, 3], [cx + h, z, 1]); } }
  return ['fridge', 'meat', 'oven'].includes(kind) ? [...back, ...right, ...left, ...mid] : kind === 'shelf' ? [...left, ...mid, ...right, ...back] : [...right, ...left, ...mid, ...back];
}
const RANK = { till: 0, fridge: 1, meat: 2, oven: 3, bakery: 4, produce: 5, paper: 6, toys: 7, wear: 8, libr: 8, scent: 8, tech: 8, shelf: 9 };
/** ڕەفەکان ڕیز دەکات؛ ئەوانەی جێگەیان نابێتەوە دەگەڕێنێتەوە */
export function layout() {
  const list = S.fixtures.filter(f => f.kind !== 'till' && !f.fl).sort((a, b) => (RANK[a.kind] ?? 9) - (RANK[b.kind] ?? 9)), out = []; S.fixtures = S.fixtures.filter(f => f.kind === 'till' || f.fl);
  for (const f of list) { const s = spots(f.kind).find(([x, z, r]) => fits(f.kind, x, z, r)); if (!s) { const u = W.stair && f.kind !== 'oven' && autoSpot(f.kind, 1); if (u) { Object.assign(f, u, { fl: 1 }); S.fixtures.push(f); } else out.push(f); continue; } Object.assign(f, { x: +s[0].toFixed(3), z: +s[1].toFixed(3), r: s[2] }); S.fixtures.push(f); }
  return out;
}
let cap = [-1, 0];
/** چەند ڕەفە لەم دووکانەدا جێگەی دەبێتەوە، بە ڕاڕەوی پانەوە */
export function rackLimit() {
  if (cap[0] === S.stage + W.hw) return cap[1]; const keep = S.fixtures; S.fixtures = keep.filter(f => f.kind === 'till'); let n = 0; for (const [x, z, r] of spots('shelf')) if (fits('shelf', x, z, r)) { S.fixtures.push({ kind: 'shelf', x, z, r, slots: [] }); n++; } S.fixtures = keep; cap = [S.stage + W.hw, n]; return n;
}
export const rackCount = () => S.fixtures.filter(f => f.kind !== 'till' && !f.fl).length, upCount = () => S.fixtures.filter(f => f.fl).length;
let capU = [-1, 0];
/** چەند ڕەفە لە قاتی سەرەوەدا جێگەی دەبێتەوە */
export function upLimit() {
  if (!W.stair) return 0; if (capU[0] === S.stage + W.hw) return capU[1]; const keep = S.fixtures; S.fixtures = []; let n = 0; for (const [x, z, r] of spots('shelf')) if (fits('shelf', x, z, r, null, 1)) { S.fixtures.push({ kind: 'shelf', x, z, r, slots: [], fl: 1 }); n++; } S.fixtures = keep; capU = [S.stage + W.hw, n]; return n;
}
/** شوێنی ڕەفەی نوێ: سەرەتا ئەو نهۆمەی تۆی لێیت، ئینجا ئەوەی تر */
export function rackSpot(kind) {
  const dn = () => (kind === 'till' || rackCount() < rackLimit()) && autoSpot(kind), up = () => { const s = W.stair && !['till', 'oven'].includes(kind) && upCount() < upLimit() && autoSpot(kind, 1); return s && { ...s, fl: 1 }; }; return me.fl === 1 ? up() || dn() : dn() || up();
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
  if (!S.staff.designer) return; for (const f of S.fixtures) { const F = FIXTURES[f.kind]; if (f.kind === 'till' || !KIND_SIGN[f.kind] || (f.fl && !W.F2)) continue; const m = {}; for (const s of f.slots) if (s.n) { const k = groupOf(s.id); m[k] = (m[k] || 0) + 1; } const top = Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0], [n, c] = GROUPS[top] && ['shelf', 'fridge'].includes(f.kind) ? GROUPS[top] : KIND_SIGN[f.kind];
    const g = new THREE.Group(), y = Math.max(F.h, 1.9) + 0.26, p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.33), signMat(n, c)); p.position.set(0, y, F.d / 2 - 0.1); g.add(p); for (const s of [-0.6, 0.6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.32, 0.025), frameMat); b.position.set(s, y - 0.2, F.d / 2 - 0.125); g.add(b); } if (f.fl) { g.position.set(f.x, 0, f.z); W.F2.add(g); } else add(g, f.x, 0, f.z); g.rotation.y = f.r * Math.PI / 2; }
};
const inside = (x, z, e = 0.25) => S.fixtures.some(f => { if (f.fl) return false; const F = FIXTURES[f.kind], a = (f.r % 2 ? F.d : F.w) / 2 + e, b = (f.r % 2 ? F.w : F.d) / 2 + e; return Math.abs(x - f.x) < a && Math.abs(z - f.z) < b; });
const busy = () => customers.some(c => c.state !== 'leaving' && c.z < 0.6);
function run() {
  const p = plan; plan = null; hooks.fade(() => {
    let back = 0; if (p.theme) { const [, style, wall, floor] = THEMES[p.theme], L = S.look; Object.assign(L, { style, wall, floor }); Object.assign(L.own, { ['style' + style]: 1, ['wall' + wall]: 1, ['floor' + floor]: 1, plants: 1, lights: 1 }); S.theme = p.theme; }
    if (p.shelves) { const out = layout(); back = sellOff(out); sortGoods(); }
    for (const b of S.boxes) if (!b.held && inside(b.x, b.z)) Object.assign(b, storeSpot(b.id));
    hooks.rebuild(!!p.theme); if (Math.abs(me.x) < W.hw && me.z < 0 && inside(me.x, me.z, 0.35)) Object.assign(me, { x: -2, z: -1 });
    sfx.place(); save(); ui.hud(); ui.toast(p.theme ? t('دیزاینەکە تەواو بوو') : back ? t('ڕەفەکان ڕیز کران. ئەوانەی جێگەیان نەبووەوە فرۆشرانەوە: {x}', { x: iqd(back) }) : t('ڕەفەکان بەش بە بەش ڕیز کران'), 'good');
  });
}
export function designAct(v) {
  if (!S.staff.designer) return; plan = { ...plan, ...(v === 'shelves' ? { shelves: 1 } : { theme: v }) }; if (!v.length || (v !== 'shelves' && !THEMES[v])) { plan = null; return; }
  if (busy()) ui.toast(t('دیزاینەرەکە چاوەڕێ دەکات تا کڕیارەکان دەڕۆن'), 'good'); hooks.close();
}
/** هەر کە دووکانەکە کڕیاری تێدا نەما، کارەکە دەکات */
export function tickDesign(playing) { if (plan && playing && present('designer') && !busy()) run(); }
export const designCard = () => `<nav class="duties design"><button class="go" data-design="shelves">${t('ڕەفەکان بە جوانی ڕیز بکە')}</button><p>${t('ڕەنگ و شێوازی دووکانەکە هەڵبژێرە، بێ پارەی زیادە:')}</p><div>${Object.entries(THEMES).map(([k, [n, , , , a, b]]) => `<button class="pale" data-design="${k}" aria-pressed="${S.theme === k}"><i style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></i>${t(n)}</button>`).join('')}</div></nav>`;
export function hired() { plan = { shelves: 1 }; }
// هەموو بەیانییەک کاڵاکان دەخاتەوە شوێنی خۆیان؛ شوێنی ڕەفەکان وەک خۆت داتناوە دەمێنێتەوە
addDayHook(() => { if (S.staff.designer && sortGoods()) { hooks.rebuild(false); refreshGoods(); } });
