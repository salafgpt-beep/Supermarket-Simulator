// ───────── گەراجی گەورە: خانووەکەی تەنیشت ماڵ، نهۆمی خوارەوەی بۆ سەیارەکانت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S } from './state.js';
import { t } from './i18n.js';
import { A, part, merge, at, box, cyl, soft } from './assets.js';
import { W, kit, mesh, wall, hit, lampAt, board, streetHit, STREET } from './world.js';
import { T, tint } from './textures.js';
import { villa } from './villa.js';
import { NB } from './rahim.js';
import { fleetModel } from './fleet.js';
import { CARS, myCar, lookOf } from './plus.js';

export const garageOwn = () => !!S.home.items.biggar;
const DEP = 11.6, H = 3.02, COL = [0, -2.55, 2.55]; export const garX = () => -W.hw - 14.2 - NB;
/** دار، ستوونی گڵۆپ و کورسیی بەردەم گەراجەکە لادەبرێن، تا سەیارە بە ئاسانی بچێتە دەرەوە */
let fkey = 'null';
function clearFront(R) {
  const k = String(R); if (k === fkey) return; fkey = k; W.gone = R; const L = R ? STREET.filter(([a, b]) => b < 6 && a > R[0] && a < R[1]).map(([a, b, r]) => [a, b, b === 4.4 ? 1.9 : r === 0.12 ? 0.95 : r + 0.3]) : [];
  const NR = []; W.near.traverse(m => { if (m.geometry) NR.push(m); }); for (const m of [...NR, ...(W.scene.userData.lampG || [])]) { const p = m.geometry?.attributes.position; if (!p) continue; const o = m.geometry.userData.o ??= p.array.slice(), cone = !NR.includes(m); p.array.set(o); const ix = m.geometry.index?.array, n = ix ? ix.length : p.count, at3 = i => (ix ? ix[i] : i) * 3;
    if (L.length) for (let i = 0; i < n; i += cone && !ix && n < 60 ? 1 : 3) { const V = cone && !ix && n < 60 ? [at3(i)] : [at3(i), at3(i + 1), at3(i + 2)], av = k => V.reduce((a, v) => a + o[v + k], 0) / V.length, x = av(0), y = av(1), z = av(2); if ((cone || y > -0.05) && L.some(([a, b, r]) => (cone ? r === 0.95 && Math.abs(x - a) < 1.6 && z > 3 && z < 8 : Math.hypot(x - a, z - b) < r && (r > 0.94 && r !== 1.05 || y < 1.35)))) for (const v of V) { p.array[v] = L[0][0]; p.array[v + 1] = -40; p.array[v + 2] = 4; } } p.needsUpdate = true; }
}
/** نهۆمی سەرەوەی خانووەکە دەمێنێت، خوارەوەی کراوەیە و سەیارەکانت تێیدا ڕادەوەستن */
export function buildGarage(P, add) {
  const x = garX(); W.garage2 = null; clearFront(garageOwn() ? [x - 4.1, x + 4.1] : null); if (!garageOwn()) { villa(P, { x, z: -0.2, w: 8, d: 6, i: 51 }); wall(x - 4, x + 4, -6.2, -0.1); return; }
  villa(P, { x, z: -0.2, w: 8, d: DEP, i: 51, home: 1, gar: 1 }); const zb = -0.2 - DEP, K = kit(), g = new THREE.Group(), pl = [], cl = [], Wl = P.walls;
  W.garage2 = { x0: x - 3.85, x1: x + 3.85, z0: zb + 0.15 }; W.zones.push([x - 3.95, x + 3.95, zb, 0]);
  for (const s of [-1, 1]) { Wl.push(tint(at(box(0.16, H, DEP), x + s * 3.92, H / 2, -0.2 - DEP / 2), '#ffffff')); pl.push(tint(at(box(0.03, H, DEP - 0.1), x + s * 3.82, H / 2, -0.2 - DEP / 2), '#eef0ec')); K.q(0.035, 0.9, DEP - 0.1, x + s * 3.805, 0.45, -0.2 - DEP / 2, '#8d9aa0'); K.q(0.04, 0.05, DEP - 0.1, x + s * 3.8, 0.92, -0.2 - DEP / 2, '#e0a93e'); wall(x + s * 3.92 - 0.14, x + s * 3.92 + 0.14, zb, -0.05); }
  Wl.push(tint(at(box(8, H, 0.16), x, H / 2, zb + 0.08), '#ffffff')); pl.push(tint(at(box(7.7, H, 0.03), x, H / 2, zb + 0.18), '#eef0ec')); K.q(7.7, 0.9, 0.03, x, 0.45, zb + 0.2, '#8d9aa0'); K.q(7.7, 0.05, 0.035, x, 0.92, zb + 0.2, '#e0a93e'); wall(x - 4, x + 4, zb - 0.05, zb + 0.2);
  // بنمیچ، کەرە، دەرگای لوولکراو و زەوی
  cl.push(tint(at(box(7.8, 0.05, DEP), x, H, -0.2 - DEP / 2), '#f4f3ee')); for (let z = -2.2; z > zb + 1; z -= 2.6) K.q(7.7, 0.14, 0.16, x, H - 0.08, z, '#6f7a80'); K.q(7.7, 0.34, 0.3, x, H - 0.16, -0.3, '#3a4248'); for (let i = 0; i < 6; i++) K.q(7.5, 0.035, 0.05, x, H - 0.36 - i * 0.045, -0.24, i % 2 ? '#aeb6bb' : '#8d979c'); for (const s of [-1, 1]) K.q(0.12, H - 0.3, 0.2, x + s * 3.8, (H - 0.3) / 2, -0.25, '#3a4248');
  const fl = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(7.75, DEP + 0.35).rotateX(-Math.PI / 2), x, 0.02, -0.05 - DEP / 2), '#b9bab4', 'grain'), T.pave); fl.receiveShadow = true; add(fl); for (const c of [-1.275, 1.275]) K.q(0.07, 0.006, DEP - 1.4, x + c, 0.03, -0.7 - DEP / 2 + 0.3, '#f4d35e');
  // مێزی کار، ئامراز، تایە و قاپی زەیت: شوشتن و چاککردنەوە لێرەیە
  { const z = zb + 0.62, wx = x + 2.55; K.w(2.0, 0.08, 0.6, wx, 0.9, z, '#b98550'); K.q(1.9, 0.75, 0.5, wx, 0.45, z, '#c0392b'); for (const e of [-0.6, 0, 0.6]) for (const y of [0.25, 0.5, 0.72]) K.q(0.5, 0.02, 0.02, wx + e, y, z + 0.27, '#e9edee'); K.w(2.0, 1.0, 0.04, wx, 1.75, zb + 0.24, '#8a5a30'); for (let i = 0; i < 9; i++) K.q(0.05, 0.3 + (i % 3) * 0.12, 0.03, wx - 0.85 + i * 0.21, 1.8, zb + 0.29, ['#c9cdd0', '#d9482f', '#e0a93e'][i % 3]); K.p(at(soft(0.36, 0.2, 0.22, 0.03), wx + 0.6, 1.04, z), '#d9482f'); for (let i = 0; i < 4; i++) K.p(at(cyl(0.05, 0.05, 0.2, 10), wx - 0.75 + i * 0.13, 1.04, z), ['#2f6fb0', '#e0a93e', '#3f7a43', '#26272b'][i]); hit(box(2.1, 2.2, 0.9), wx, 1.1, z, { type: 'gfix', ref: 1 }); wall(wx - 1.02, wx + 1.02, zb, zb + 0.95); }
  for (let i = 0; i < 4; i++) { K.p(at(cyl(0.31, 0.31, 0.2, 20), x - 3.35, 0.13 + i * 0.21, zb + 0.6), '#1f2023'); K.p(at(cyl(0.15, 0.15, 0.205, 14), x - 3.35, 0.13 + i * 0.21, zb + 0.6), '#aeb6bb'); } wall(x - 3.7, x - 3.0, zb, zb + 0.95);
  g.add(mesh(merge(pl), T.plaster, false), mesh(merge(cl), T.plaster, false)); K.into(g); add(g); for (const c of [-2, 2]) for (const z of [-3, -8.6]) lampAt(add, x + c, H - 0.45, z); board(add, 'گەراجی سەیارەکان', x, H - 0.14, -0.1, 2.6);
}

// ───── ڕیزکردنی سەیارەکان ─────
let parked = [], order = null, okey = '';
const free = x => [3.6, 4.2, 4.8, 5.3].every(z => !streetHit(x, z, 0.98));
/** ستوونەکان: سەرەتا ئەوانەی ڕێگایان بەرەو شەقام کراوەیە */
const cols = () => { const k = W.hw; if (okey !== k || !order) { okey = k; const x = garX(); order = COL.map(c => x + c).sort((a, b) => free(b) - free(a)); } return order; };
const LEN = { jeep: 4.8, lorry: 6.6, bus: 7.8, tractor: 3.6 }, front = i => ({ x: cols()[i], r: 0 });
/** شوێنی ئەو سەیارەیەی ئێستا بەکاری دەهێنیت، و پیکابەکە */
export const garageSpot = k => { const L = k === 'truck' ? 4.9 : LEN[myCar()?.k] || 4.6; return { ...front(k === 'truck' ? 1 : 0), z: -0.55 - L / 2 }; };
export function parkGarage() {
  for (const p of parked) { p.g.removeFromParent(); const i = W.things.indexOf(p.h); if (i >= 0) W.things.splice(i, 1); } parked = []; for (let i = W.colliders.length - 1; i >= 0; i--) if (W.colliders[i].gar) W.colliders.splice(i, 1); if (!garageOwn() || !W.garage2) return;
  const end = -W.garage2.z0 - 0.95, C = cols().map((x, i) => ({ x, d: i === 0 && myCar() ? 0.55 + (LEN[myCar().k] || 4.6) + 0.35 : i === 1 && S.truck ? 5.8 : 0.55 })); const rest = (S.cars || []).map((c, i) => [c, i]).filter(q => q[1] !== (S.car || 0)).sort((a, b) => (LEN[b[0].k] || 4.6) - (LEN[a[0].k] || 4.6));
  for (const [c, i] of rest) { const L = LEN[c.k] || 4.6, q = C.slice().sort((a, b) => a.d - b.d).find(q => q.d + L <= end); if (!q) continue; const g = new THREE.Group(), b = fleetModel(...lookOf(c)), z = -q.d - L / 2; b.rotation.y = -Math.PI / 2; g.add(b); g.position.set(q.x, 0.02, z); W.scene.add(g); const h = new THREE.Mesh(box(2.1, 1.9, L), new THREE.MeshBasicMaterial({ visible: false })); h.position.y = 0.95; h.userData = { type: 'gcar', ref: i }; g.add(h); g.updateMatrixWorld(true); W.things.push(h); parked.push({ g, h, x: q.x, z, L }); W.colliders.push({ x0: q.x - 0.88, x1: q.x + 0.88, z0: z - L / 2, z1: z + L / 2, gar: 1 }); q.d += L + 0.3; }
}
/** ئەو سەیارە ڕاوەستاوەی لە تەنیشتیدایت */
export function nearParked(me) { let b = null, bd = 1.3; for (const p of parked) { const d = Math.hypot(Math.max(0, Math.abs(me.x - p.x) - 0.88), Math.max(0, Math.abs(me.z - p.z) - p.L / 2)); if (d < bd) { bd = d; b = p; } } return b ? { data: b.h.userData, d: bd } : null; }
export const parkedLabel = i => { const c = S.cars?.[i]; return c ? `${t('سواربوونی')} ${t(CARS[c.k][0])}` : ''; };
export const parkedList = () => parked;
