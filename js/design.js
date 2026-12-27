// ───────── دیزاینەری دووکان: ڕەفەکان ڕیز دەکات، کاڵا هاوشێوەکان لە تەنیشت یەک دادەنێت و ڕەنگی دووکانەکە دەگۆڕێت ─────────
import { FIXTURES, byId } from './data.js';
import { S, save, present, addDayHook } from './state.js';
import { t } from './i18n.js';
import { W, fits, refreshGoods, storeSpot } from './world.js';
import { me } from './player.js';
import { customers } from './customers.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

/** [ناو, شێوازی پێشەوە, ڕەنگی دیوار, زەوی, دوو ڕەنگ بۆ دوگمەکە] */
const THEMES = { classic: ['کلاسیک', 'base', 0, 0, '#f4e2bd', '#2f6f6b'], wood: ['داری گەرم', 'hewler', 1, 1, '#eab773', '#7a3b22'], modern: ['مۆدێرن', 'slemani', 4, 3, '#cfe5f7', '#2f5f9c'], green: ['سەوزی چیا', 'duhok', 3, 2, '#cfeedd', '#3f7a43'], rose: ['گوڵی', 'base', 5, 1, '#f9d6de', '#c08a55'] };
let hooks = {}, plan = null; export const setDesignHooks = h => { hooks = h; };
const DEPT = ['food', 'sunnah', 'clean', 'cold', 'bakery', 'produce', 'meat', 'wear', 'paper', 'toys'];
/** کورتەخۆراک، پاشان خۆراکی چێشتخانە، بەپێی شێوە؛ هاوڕەنگەکان لە تەنیشت یەک */
const key = id => { const p = byId[id]; return [String(DEPT.indexOf(p.dept)).padStart(2, '0'), p.snack ? 0 : 1, p.shape, p.color, id].join(); };

/** کاڵاکان: تەنها جێگۆڕکێ دەکەن، هیچ شتێک کەم یان زیاد نابێت */
export function sortGoods() {
  let moved = 0; for (const kind of new Set(S.fixtures.map(f => f.kind))) {
    const slots = S.fixtures.filter(f => f.kind === kind).flatMap(f => f.slots), full = slots.filter(s => s.n).map(s => ({ ...s })).sort((a, b) => key(a.id).localeCompare(key(b.id)) || a.exp - b.exp);
    // خانە بەتاڵەکان بە یەکسانی بڵاو دەبنەوە تا هیچ ڕەفەیەک بەتاڵ دیار نەبێت
    const gap = slots.length / Math.max(1, full.length), at = new Set(full.map((_, i) => Math.floor(i * gap)));
    let i = 0; slots.forEach((s, j) => { const v = at.has(j) ? full[i++] : { id: null, n: 0, exp: 0 }; if (s.id !== v.id) moved++; for (const k in s) delete s[k]; Object.assign(s, v); });
  }
  return moved;
}
/** ڕەفەکان: ساردەکان لە پشتەوە، ئەوانی تر بە دیواری چەپ و ڕاستەوە، و ئەوەی ماوە لە ناوەڕاستدا بە ڕیز */
export function layout() {
  const old = S.fixtures.map(f => ({ f, x: f.x, z: f.z, r: f.r })), all = old.map(o => o.f), { hw, D } = W, rank = k => ({ till: 0, fridge: 1, meat: 2, oven: 3, bakery: 4, shelf: 5, produce: 6, paper: 7, toys: 8, wear: 9 })[k] ?? 9;
  const list = all.filter(f => f.kind !== 'till').sort((a, b) => rank(a.kind) - rank(b.kind)); S.fixtures = all.filter(f => f.kind === 'till');
  for (const f of list) {
    const h = FIXTURES[f.kind].d / 2 + 0.03, back = [], left = [], right = [], mid = [];
    for (let x = -hw + 1.25; x <= hw - 1.2; x += 0.05) back.push([x, -D + h, 0]);
    for (let z = -D + 1.25; z <= -3.4; z += 0.05) { left.push([-hw + h, z, 1]); right.push([hw - h, z, 3]); }
    for (let x = -hw + 2.4; x <= hw - 2.2; x += 0.1) for (let z = -D + 2.6; z <= -4.4; z += 0.1) mid.push([x, z, 1], [x, z, 3]);
    const cold = ['fridge', 'meat', 'oven'].includes(f.kind), s = (cold ? [...back, ...right, ...left, ...mid] : [...left, ...right, ...back, ...mid]).find(([x, z, r]) => fits(f.kind, x, z, r));
    if (!s) { for (const o of old) Object.assign(o.f, { x: o.x, z: o.z, r: o.r }); S.fixtures = all; return false; }
    Object.assign(f, { x: +s[0].toFixed(3), z: +s[1].toFixed(3), r: s[2] }); S.fixtures.push(f);
  }
  return true;
}
const inside = (x, z, e = 0.25) => S.fixtures.some(f => { const F = FIXTURES[f.kind], a = (f.r % 2 ? F.d : F.w) / 2 + e, b = (f.r % 2 ? F.w : F.d) / 2 + e; return Math.abs(x - f.x) < a && Math.abs(z - f.z) < b; });
const busy = () => customers.some(c => c.state !== 'leaving' && c.z < 0.6);
function run() {
  const p = plan; plan = null; hooks.fade(() => {
    let ok = true; if (p.theme) { const [, style, wall, floor] = THEMES[p.theme], L = S.look; Object.assign(L, { style, wall, floor }); Object.assign(L.own, { ['style' + style]: 1, ['wall' + wall]: 1, ['floor' + floor]: 1, plants: 1, lights: 1 }); S.theme = p.theme; }
    if (p.shelves) { ok = layout(); sortGoods(); }
    for (const b of S.boxes) if (!b.held && inside(b.x, b.z)) Object.assign(b, storeSpot(b.id));
    hooks.rebuild(!!p.theme); if (Math.abs(me.x) < W.hw && me.z < 0 && inside(me.x, me.z, 0.35)) Object.assign(me, { x: -2, z: -1 });
    sfx.place(); save(); ui.toast(t(p.theme ? 'دیزاینەکە تەواو بوو' : ok ? 'ڕەفەکان ڕێک خران و کاڵا هاوشێوەکان لە تەنیشت یەک دانران' : 'کاڵاکان ڕێک خران. شوێن بەش ناکات بۆ گۆڕینی ڕەفەکان'), 'good');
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
addDayHook(() => { if (S.staff.designer && sortGoods()) refreshGoods(); });
