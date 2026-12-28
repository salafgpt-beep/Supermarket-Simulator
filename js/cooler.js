// ───────── سەلاجەکان: دەرگای شووشەی دووکان و سەلاجەی ماڵەوە، هەردووکیان دەکرێنەوە ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, save, consume, onShelf, inBoxes, avgCost, fasting, addDayHook } from './state.js';
import { EAT, byId, num, clamp } from './data.js';
import { t } from './i18n.js';
import { A, part, merge, at, box, soft } from './assets.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

// ───── دووکان: دوو دەرگای شووشە بۆ هەر ساردکەرەوەیەک ─────
let doorGeo = null, glass = null; const recs = [];
/** g: کۆمەڵەی ساردکەرەوەکە، rec: تۆمارەکەی لە W.fix */
export function glassDoors(g, rec) {
  glass ??= new THREE.MeshStandardMaterial({ color: '#d9f2f7', transparent: true, opacity: 0.13, roughness: 0.05, depthWrite: false }); doorGeo ??= merge([...[0.025, 1.135].map(x => part(at(box(0.05, 1.98, 0.03), x, 0, 0), '#c9d0d3')), ...[-0.985, 0.98].map(y => part(at(box(1.16, 0.045, 0.03), 0.58, y, 0), '#c9d0d3')), part(at(box(0.022, 0.62, 0.022), 1.07, 0.12, 0.055), '#3a4147'), ...[-0.16, 0.4].map(y => part(at(box(0.02, 0.02, 0.05), 1.07, y, 0.03), '#3a4147'))]); doorGeo.userData.keep = 1;
  rec.doors = [-1, 1].map(s => { const p = new THREE.Group(), m = new THREE.Mesh(doorGeo, A.mat), q = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.92), glass); p.position.set(s * 1.185, 1.03, 0.33); m.userData.keep = true; q.position.set(0.58, 0, 0); p.add(m, q); if (s > 0) p.scale.x = -1; g.add(p); return { p, s, o: 0, ask: 0 }; }); recs.push(rec); if (recs.length > 60) recs.splice(0, recs.length - 60);
}
/** دەرگای لای ئەم خانەیە بکەوە بۆ چەند چرکەیەک */
export function openGlass(s, sec = 1.6) { const d = s?.rec?.doors?.[s.L.x < 0 ? 0 : 1]; if (!d) return false; if (d.ask <= 0 && d.o < 0.1) sfx.cooler?.(); d.ask = Math.max(d.ask, sec); return true; }
export const glassOpen = s => (s?.rec?.doors?.[s.L.x < 0 ? 0 : 1]?.ask || 0) > 0;
export function tapGlass(s) { const d = s?.rec?.doors?.[s.L.x < 0 ? 0 : 1]; if (!d) return false; if (d.ask > 0) { d.ask = 0; sfx.box(); } else openGlass(s, 9); return true; }

// ───── ماڵەوە ─────
const SHELF = [0.24, 0.52, 0.8, 1.3], MAX = 12, stock = () => (S.cooler ??= {}), count = () => Object.values(stock()).reduce((a, b) => a + b, 0);
/** سەلاجەی ماڵ: x لای دیوار، z ناوەند، ڕووی لە −x ـە */
export function homeFridge(K, add, x, z) {
  const c = '#c2cacd', w = '#f4f8f9'; K.q(0.05, 1.74, 0.66, x + 0.28, 0.91, z, c); for (const e of [-0.32, 0.32]) K.q(0.6, 1.74, 0.04, x, 0.91, z + e, c); for (const [y, h] of [[0.08, 0.12], [1.78, 0.05]]) K.q(0.6, h, 0.66, x, y, z, c); K.q(0.02, 1.62, 0.6, x + 0.25, 0.95, z, w); for (const e of [-0.295, 0.295]) K.q(0.52, 1.62, 0.012, x, 0.95, z + e, w); K.q(0.54, 0.05, 0.6, x, 1.24, z, w); for (const y of SHELF) K.q(0.5, 0.014, 0.58, x, y - 0.007, z, '#dbe9ee');
  const g = new THREE.Group(), P = (geo, col) => part(geo, col), d = new THREE.Mesh(merge([P(at(soft(0.055, 1.12, 0.66, 0.02), 0, 0.71, 0.33), c), P(at(soft(0.055, 0.5, 0.66, 0.02), 0, 1.54, 0.33), c), P(at(box(0.02, 1.02, 0.56), 0.03, 0.71, 0.33), w), P(at(box(0.02, 0.42, 0.56), 0.03, 1.54, 0.33), w), ...[0.45, 0.8].map(y => P(at(box(0.08, 0.05, 0.5), 0.06, y, 0.33), '#dbe9ee')), P(at(box(0.03, 0.42, 0.025), -0.045, 0.98, 0.58), '#8d9599'), P(at(box(0.03, 0.28, 0.025), -0.045, 1.48, 0.58), '#8d9599')]), A.mat), items = new THREE.Group(); d.castShadow = true; g.add(d); add(g, x - 0.325, 0, z - 0.33); add(items, x, 0, z); const rec = { g, items, o: 0, ask: 0 }; fill(rec); homes.push(rec); if (homes.length > 3) homes.shift(); return rec;
}
const homes = [];
function fill(r) { r.items.clear(); let i = 0; for (const [id, n] of Object.entries(stock())) for (let k = 0; k < n && i < MAX; k++, i++) { const a = A.product[id]; if (!a) continue; const m = new THREE.Mesh(a.geo, A.mat); m.userData.keep = true; m.rotation.y = -Math.PI / 2; m.scale.setScalar(Math.min(1, 0.2 / Math.max(a.w, a.d), 0.24 / a.h)); m.position.set(-0.06, SHELF[Math.floor(i / 3)], -0.18 + (i % 3) * 0.18); r.items.add(m); } }
let view = null; const line = () => t('ناو سەلاجەکە: {a} لە {b}', { a: num(count()), b: num(MAX) });
export function openHome(rec = homes.at(-1)) { view = rec; if (rec && !rec.ask) { sfx.cooler?.(); rec.ask = 1; } setTimeout(menu, rec ? 420 : 0); }
export function menu(note = '') {
  const C = stock(), have = Object.keys(EAT).filter(id => onShelf(id) + inBoxes(id) > 0), eat = Object.entries(C).filter(([, n]) => n > 0), card = (v, id, s, off) => `<button data-cool="${v}:${id}" ${off ? 'disabled' : ''}><img src="${A.thumb[id]}" alt=""><b>${t(byId[id].name)}</b><small>${s}</small></button>`;
  ui.modal(`<div class="mallh"><div><h2>${t('سەلاجەی ماڵەوە')}</h2><p>${note || line()}</p></div><button class="go" data-cool="close:">${t('داخستن')}</button></div>${eat.length ? `<div class="pals">${eat.map(([id, n]) => card('eat', id, `${num(n)} · ${t(EAT[id][0] >= EAT[id][1] ? 'بیخۆ' : 'بیخۆرەوە')}`)).join('')}</div>` : `<p>${t('بەتاڵە. لە دووکانەکەتەوە شتێکی بۆ بهێنە.')}</p>`}<h3>${t('لە دووکانەکەوە بیهێنە')}</h3><p>${t('شەوانە خێزانەکەت لێی دەخۆن و دڵخۆش دەبن.')}</p><div class="pals">${have.map(id => card('add', id, `+ ${num(1)}`, count() >= MAX)).join('') || `<p>${t('هیچ خواردنێک لە دووکانەکەدا نەماوە.')}</p>`}</div>`, 'wide');
}
export function act(v) {
  const [k, id] = v.split(':'), C = stock(); if (k === 'close') { if (view) view.ask = 0; view = null; ui.closeModal(); return save(); }
  if (k === 'add') { if (count() >= MAX || !EAT[id] || !consume(id, 1)) return menu(); C[id] = (C[id] || 0) + 1; S.today.home = (S.today.home || 0) + avgCost(id); sfx.place(); goods?.(); }
  if (k === 'eat') { if (fasting()) return menu(t('بەڕۆژوویت. دوای مەغریب فەرموو')); if (!C[id]) return; const [f, w] = EAT[id]; C[id]--; if (!C[id]) delete C[id]; S.food = clamp(S.food + f, 0, 100); S.water = clamp(S.water + w, 0, 100); sfx.place(); }
  homes.forEach(fill); save(); ui.hud(); menu();
}
let goods = null; export const setCooler = f => { goods = f; };
/** شەوانە: خێزان لە سەلاجەکە دەخۆن */
addDayHook(() => { const C = stock(); let n = 0; for (const id of Object.keys(C)) while (n < 4 && C[id] > 0) { C[id]--; n++; if (!C[id]) delete C[id]; } if (n && S.home) S.home.fam = clamp((S.home.fam || 0) + n, 0, 100); homes.forEach(fill); });
export function tickCooler(dt) {
  for (const r of recs) for (const d of r.doors) { if (d.ask > 0) d.ask -= dt; const g = d.ask > 0 ? 1 : 0; if (Math.abs(g - d.o) < 0.002) continue; d.o += (g - d.o) * Math.min(1, dt * 6); d.p.rotation.y = d.s * d.o * 1.45; }
  for (const h of homes) { const g = h.ask ? 1 : 0; if (Math.abs(g - h.o) < 0.002) continue; h.o += (g - h.o) * Math.min(1, dt * 5); h.g.rotation.y = -h.o * 1.75; h.items.visible = h.o > 0.02; }
}
