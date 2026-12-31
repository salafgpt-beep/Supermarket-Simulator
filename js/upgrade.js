// ───────── گەورەبوونی دووکان: کاشێری دووەم، پارکینگ، نهۆمی دووەم (فرۆشتنی بە کۆ) ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, save, crewOf, present, costNow, avgCost, unlocked, canPlace, upOnly, addTo, newFixture } from './state.js';
import { t } from './i18n.js';
import { byId, num, iqd, r250, rand, pick, STYLES, FLOORS, WALLS_C, FIXTURES } from './data.js';
import { A, part, merge, at, box, cyl, ball, soft, canvas, texture, fitText } from './assets.js';
import { T, tint } from './textures.js';
import { W, SIDE, kit, mesh, wall, hit, lampAt, board, inStore, stairK, autoSpot, refreshGoods } from './world.js';
import { car } from './street.js';
import { person, animate } from './people.js';
import { me, ext } from './player.js';
import { LV, LINKS, setFloor } from './floors.js';
import * as F from './homefit.js';
import { tickWhole, setWhole, price, report } from './whole.js';
import { soldNow, bump } from './goals.js';
import { unload, bagIn } from './carts.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

export const up = k => !!S.up?.[k];

// ───── مێزەکانی کاشێر: یەکێکی تر لە خوارەوە، دووان لە سەرەوە، و خۆخزمەتگوزاری ─────
const LK = ['cashier2', 'cashier3', 'cashier4', 'self'];
/** ناو ← {line: ڕیزی کڕیار, sv: ئەوەی ئێستا دەژمێردرێت} */
export const lanes = Object.fromEntries(LK.map(k => [k, { line: [], sv: null }]));
export const laneFix = k => (k === 'self' ? S.fixtures.find(f => f.kind === 'self') : k === 'cashier2' ? S.fixtures.find(f => f.kind === 'till' && !f.fl) : S.fixtures.filter(f => f.kind === 'till' && f.fl)[k === 'cashier3' ? 0 : 1]);
export const laneOn = k => { const f = laneFix(k); return !!f && (!f.fl || !!W.stair) && (k === 'self' || present(k)); };
/** مێزە کراوەکانی نهۆمێک */
export const openLanes = fl => LK.filter(k => laneOn(k) && !!laneFix(k).fl === !!fl);
const local = (f, x, z) => { const a = f.r * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); return [f.x + x * c + z * s, f.z - x * s + z * c]; };
/** شوێنی کاشێرەکە لە پشت مێزەکەی */
export const laneHome = k => { const f = laneFix(k); if (!f) return [3.4, -4.6, 0, 0]; const [x, z] = local(f, 0.35, -0.42); return [x, z, f.r * Math.PI / 2, f.fl ? 1 : 0]; };
export const laneSpot = (i, k) => { const f = laneFix(k); return [...local(f, 0.35 - i * 0.92, 1.2), f.fl ? 1 : 0]; };
export const laneFace = (i, k) => { const f = laneFix(k), a = f.r * Math.PI / 2; return i ? a + Math.PI / 2 : a + Math.PI; };
export function tickTill(dt, leave) { for (const k of LK) if (lanes[k].line.length || lanes[k].sv) tickLane(k, lanes[k], dt, leave); }
function tickLane(k, Q, dt, leave) {
  const f = laneFix(k); if (!f) return stop(Q); const H = f.fl ? W.stair?.y || 0 : 0;
  if (!Q.sv) { const c = Q.line[0]; if (!c?.ready || !laneOn(k)) return; Q.sv = { c, i: 0, t: 0.8, sum: 0, m: [] }; unload(c); c.items.forEach((it, i) => { const [x, z] = local(f, 0.95 - (i % 4) * 0.26, 0.28 + Math.floor(i / 4) * 0.24), m = new THREE.Mesh(A.product[it.id].geo, A.mat); m.position.set(x, 0.945 + H, z); m.rotation.y = laneFace(0, k); m.castShadow = true; W.scene.add(m); Q.sv.m.push(m); }); return; }
  const sv = Q.sv, c = sv.c; if (!Q.line.includes(c)) return stop(Q); if (H) for (const m of sv.m) m.visible = !!W.upOn; if ((sv.t -= dt * (laneOn(k) ? (k === 'self' ? 0.62 : crewOf(k).sp) : 0)) > 0) return; const near = Math.hypot(me.x - c.x, me.z - c.z) < 9 && !!f.fl === (me.fl === 1); if (sv.i < c.items.length) { const m = sv.m[sv.i]; W.scene.remove(m); sv.sum += c.items[sv.i].price; sv.i++; sv.t = 0.85; if (near) sfx.scan(); c.pay = k === 'self' || sv.i === c.items.length; return; }
  const d = S.today, v = sv.sum; S.money += v; S.total += v; d.revenue += v; d.cogs += c.items.reduce((a, i) => a + avgCost(i.id) * i.n, 0); d.served++; bump('served'); soldNow(c.items); d.sold += c.items.length; S.xp += c.items.length; c.pay = false; c.items = []; if (!bagIn(c)) c.o.bag.visible = true; if (near) sfx.drawer(); ui.hud(); stop(Q); leave(c, true); save();
}
function stop(Q) { Q.sv?.m.forEach(m => W.scene.remove(m)); Q.sv = null; }
export const resetTill = () => { for (const k of LK) { stop(lanes[k]); lanes[k].line.length = 0; } };
/** خۆخزمەتگوزاری: دوو شاشە و سکانەر، بێ کاشێر */
export function selfBody(K) { tillBody(K); for (const s of [-0.35, 0.75]) { K.q(0.06, 0.5, 0.06, s, 1.16, 0.18, '#2b2d33'); K.p(at(box(0.44, 0.34, 0.03).rotateX(-0.12), s, 1.5, 0.2), '#16323a'); K.p(at(box(0.38, 0.28, 0.01).rotateX(-0.12), s, 1.5, 0.219), '#4fb3a5'); K.q(0.05, 0.62, 0.05, s + 0.32, 1.62, 0.1, '#c9d0d3'); K.p(at(ball(0.06, 10, 8), s + 0.32, 1.96, 0.1), '#58c46a'); } K.q(2.3, 0.5, 0.05, 0, 0.55, 0.69, '#1f6f6b'); }
export function tillBody(K) { K.w(2.3, 0.74, 0.6, 0, 0.5, 0.36, '#ffe8bd'); K.q(2.26, 0.13, 0.56, 0, 0.065, 0.36, '#6f767a'); K.q(2.42, 0.035, 0.72, 0, 0.905, 0.36, '#d3d8da'); K.q(2.44, 0.03, 0.74, 0, 0.88, 0.36, '#9aa2a6'); for (const s of [-1.15, 1.15]) K.q(0.03, 0.75, 0.03, s, 0.5, 0.66, '#b9c0c3'); K.q(1.3, 0.012, 0.44, 0.45, 0.937, 0.4, '#3a4a48'); K.q(0.4, 0.09, 0.34, -0.55, 0.975, 0.26, '#2b2d33'); K.q(0.05, 0.24, 0.05, -0.55, 1.12, 0.26, '#2b2d33'); K.p(at(box(0.4, 0.27, 0.035).rotateX(0.18), -0.55, 1.33, 0.26), '#22242a'); K.q(0.2, 0.045, 0.11, -0.95, 0.96, 0.5, '#26313a'); }

// ───── پارکینگ ─────
const COL = ['#c8453a', '#e9e3d2', '#3f6fae', '#4b5a4a', '#d9a63a']; const slots = [0, 1, 2].map(i => ({ i, o: null, s: '', t: 0 }));
export const lotX = () => W.hw + 16.2 + SIDE; const sx = q => lotX() - 2.7 + q.i * 2.7;
export function buildLot(add) {
  if (!up('park')) return false; const x = lotX(), P = [], b = (w, h, d, X, y, z, c) => P.push(part(at(box(w, h, d), x + X, y, z), c)); const g = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(8.6, 8.4).rotateX(-Math.PI / 2), x, 0.012, -3.9), '#ffffff'), T.road); g.receiveShadow = true; add(g); for (let i = 0; i < 4; i++) b(0.1, 0.01, 5.2, -4.05 + i * 2.7, 0.02, -4.6, '#fff4dc'); for (let i = 0; i < 3; i++) b(1.5, 0.14, 0.22, -2.7 + i * 2.7, 0.08, -7, '#e0b13a'); b(8.8, 1.1, 0.2, 0, 0.55, -8.1, '#d9c096'); for (const s of [-1, 1]) b(0.2, 1.1, 8, s * 4.35, 0.55, -4.1, '#d9c096'); b(0.12, 2.6, 0.12, 3.9, 1.3, 0.25, '#3a3f45'); add(mesh(merge(P), A.outMat)); { const [c, q] = canvas(256, 256); q.fillStyle = '#1f5f9a'; q.fillRect(0, 0, 256, 256); q.strokeStyle = '#fff'; q.lineWidth = 12; q.strokeRect(12, 12, 232, 232); q.fillStyle = '#fff'; fitText(q, 'P', 128, 104, 160, 170); fitText(q, t('پارکینگ'), 128, 206, 210, 46); for (const r of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.6 })); m.rotation.y = r; add(m, x + 3.9, 2.5, 0.25 + (r ? -0.07 : 0.07)); } }
  wall(x - 4.45, x - 4.25, -8, -0.1); wall(x + 4.25, x + 4.45, -8, -0.1); wall(x - 4.4, x + 4.4, -8.3, -8); W.zones.push([x - 4.2, x + 4.2, -8, 0]); return true;
}
/** کڕیارێک بە ئۆتۆمبێل دێت؛ spawn کاتێک وەستا بانگ دەکرێت */
export function driveIn(spawn) { const q = slots.find(k => !k.s); if (!q || !up('park')) return false; q.o = car(); W.scene.add(q.o); Object.assign(q, { s: 'in', t: 0, spawn }); return true; }
export const driveOut = i => { const q = slots[i]; if (q?.s === 'wait') Object.assign(q, { s: 'out', t: 0 }); };
export const exitTo = i => { const q = slots[i], x = sx(q); return [[x + 1.3, 3.2], [x + 1.3, -3.6]]; };
const curve = (q, k) => { const x = sx(q), R = 3; if (k < 0.62) { const e = k / 0.62; return [x + R + (1 - e) * 34, 7.05, Math.PI]; } if (k < 0.8) { const a = (k - 0.62) / 0.18 * Math.PI / 2; return [x + R - Math.sin(a) * R, 7.05 - (1 - Math.cos(a)) * R, Math.PI - a]; } const e = (k - 0.8) / 0.2; return [x, 4.05 - (1 - (1 - e) ** 2) * 8.4, Math.PI / 2]; };
export function tickLot(dt) {
  for (const q of slots) { if (!q.s) continue; if (!up('park')) { W.scene.remove(q.o); Object.assign(q, { s: '', o: null }); continue; } const near = Math.hypot(me.x - q.o.position.x, me.z - q.o.position.z) < 3.4; if (q.s !== 'wait' && !near) q.t += dt / 6.5; const k = q.s === 'in' ? Math.min(1, q.t) : q.s === 'out' ? Math.max(0, 1 - q.t) : 1, [x0, z, r] = curve(q, k), x = q.s === 'out' && k < 0.62 ? sx(q) + 3 - (1 - k / 0.62) * 34 : x0; q.o.position.set(x, z > 5.3 ? -0.12 : 0, z); q.o.rotation.y = q.s === 'out' && k < 0.8 ? r : r; if (q.s === 'in' && q.t >= 1) { q.s = 'wait'; sfx.box(); q.spawn({ x: sx(q) + 1.3, z: -3.4, car: q.i }); } if (q.s === 'out' && q.t >= 1) { W.scene.remove(q.o); Object.assign(q, { s: '', o: null }); } }
}
export function clearLot() { for (const q of slots) if (q.s) { W.scene.remove(q.o); Object.assign(q, { s: '', o: null }); } }

// ───── قاتی دووەم: جل و پێڵاو و نوسینگە. ژێرزەمین: کۆگای گەورەی کۆ ─────
const Y = 4.72, YB = -4.1, PAL = 16, MAXC = 6; let F2 = null, B1 = null, rects = [], hits = [], rB = [], hB = [], stackG = null;
const f2 = () => { const f = (S.f2 ??= { pal: [], sold: 0 }); while (f.pal.length < PAL) f.pal.push({ id: null, n: 0 }); return f; };
const palAt = i => { const n = PAL / 2, w = W.hw * 2 - 1.6; return [-W.hw + 0.8 + (i % n + 0.5) * w / n, i < n ? -W.D + 1.2 : -W.D / 2 - 0.6]; };
const inR = (R, x, z) => x > -W.hw + 0.35 && (x < W.hw - 0.4 || inCab(x, z)) && x < W.hw - 0.32 && z > -W.D + 0.35 && z < -0.4 && !R.some(r => x > r[0] - 0.28 && x < r[1] + 0.28 && z > r[2] - 0.28 && z < r[3] + 0.28);
const onStair = (x, z) => { const p = W.stair; return !!p && x > p.x0 + 0.22 && x < W.hw - 0.32 && z > p.zt - 0.4 && z < p.zf - 0.1; };
LV[1] = { y: Y, hits: () => [...hits, ...W.upHits], show: () => {}, can: (x, z) => onStair(x, z) || (inR(rects, x, z) && !W.upWalls.some(q => x > q.x0 - 0.26 && x < q.x1 + 0.26 && z > q.z0 - 0.26 && z < q.z1 + 0.26)) }; LV[4] = { y: YB, hits: () => hB, show: on => { if (B1) B1.visible = !!on; }, can: (x, z) => inR(rB, x, z) };
function room(y, H, floorC, wallC, vis) {
  const { hw, D } = W, g = new THREE.Group(), pl = [], p = y > 0 && W.stair; g.position.y = y; g.visible = vis; for (const s of [-1, 1]) pl.push(tint(at(box(0.04, H, D), s * (hw - 0.02), H / 2, -D / 2), wallC)); pl.push(tint(at(box(hw * 2, H, 0.04), 0, H / 2, -D + 0.02), wallC)); if (y < 0) pl.push(tint(at(box(hw * 2, H, 0.04), 0, H / 2, -0.22), wallC)); g.add(mesh(merge(pl), T.plaster, false));
  { const u = g.userData.top = new THREE.Group(); u.add(mesh(tint(at(box(hw * 2, 0.04, D), 0, H, -D / 2), '#fffaf0'), T.plaster, false)); if (y > 0) { const K = kit(); K.wg(at(box(hw * 2, 0.05, D), 0, H - 0.05, -D / 2), '#c08a4e'); for (let z = -0.7; z > -D; z -= 1.3) K.w(hw * 2, 0.16, 0.14, 0, H - 0.15, z, '#a06a38'); for (const s of [-1, 1]) K.w(0.18, 0.2, D, s * hw / 2, H - 0.3, -D / 2, '#8a5a30'); const q = new THREE.Group(); K.into(q, false); u.add(q); } g.add(u); } const F0 = FLOORS[S.look.floor] || FLOORS[0], m = y < 0 ? T.pave : { tile: T.floor, wood: T.wood, pave: T.pave }[F0[1]], fl = (a, b, c, d) => tint(at(new THREE.PlaneGeometry(b - a, d - c).rotateX(-Math.PI / 2), (a + b) / 2, 0.005, (c + d) / 2), y < 0 ? floorC : F0[2], y < 0 || F0[1] === 'wood' ? 'grain' : true);
  const f = new THREE.Mesh(merge(p ? [fl(-hw, p.x0 - 0.04, -D, 0), fl(p.x0 - 0.04, hw, p.zh, 0), fl(p.x0 - 0.04, hw, -D, p.zt)] : [fl(-hw, hw, -D, 0)]), m); f.receiveShadow = true; g.add(f); return g;
}
const tools = (g, R, L) => { const K = kit(), a = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; }; return { K, a, box3: (w, h, d, x, y, z, data) => { const m = new THREE.Mesh(box(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.userData = data; a(m, x, y, z); L.push(m); }, W2: (x, z, p, q) => R.push([x - p, x + p, z - q, z + q]), end: () => { const o = new THREE.Group(); K.into(o); g.add(o); g.updateMatrixWorld(true); } }; };
// ───── ئاسانسۆر: ژوورێکی ڕاستەقینە لە هەر نهۆمێکدا ─────
const LIFT = { at: {}, ride: null, open: 0, meshes: {}, shown: '' }, LNAME = { 1: 'قاتی سەرەوە', 0: 'دووکان', 4: 'ژێرزەمین' };
const liftFloors = () => [[1, up('floor2')], [0, 1], [4, up('depot')]].filter(q => q[1]).map(q => q[0]);
/** xw دیواری ڕاست، z ناوەند. hitAt(w,h,d,x,y,z,data)، block(x0,x1,z0,z1) */
function cabin(add, fl, xw, z, hitAt, block) {
  const K = kit(), g = new THREE.Group(), X = xw - 1.5, ST = '#aeb6bb', IN = '#d5dadd', q = (w, h, d, x, y, zz, c) => K.q(w, h, d, x, y, zz, c); LIFT.at[fl] = { x: xw, z };
  q(0.04, 2.3, 1.5, xw - 0.03, 1.15, z, IN); for (const s of [-1, 1]) { q(1.5, 2.3, 0.05, xw - 0.75, 1.15, z + s * 0.76, IN); q(1.5, 2.42, 0.03, xw - 0.75, 1.21, z + s * 0.8, ST); q(1.34, 0.05, 0.04, xw - 0.75, 0.95, z + s * 0.71, '#c9a45a'); q(0.07, 2.42, 0.32, X, 1.21, z + s * 0.66, ST); } q(0.07, 0.34, 1.0, X, 2.25, z, ST); q(1.56, 0.06, 1.64, xw - 0.75, 2.4, z, ST); q(1.46, 0.03, 1.48, xw - 0.75, 0.015, z, '#5b4a3a'); for (const u of [-0.35, 0.35]) q(0.9, 0.02, 0.14, xw - 0.75, 2.355, z + u, '#fffbe6');
  // دوگمەکان لەسەر دیواری پشتەوە
  const L = liftFloors(), n = L.length; q(0.03, 0.36 * n + 0.42, 0.74, xw - 0.06, 1.42, z, '#3a4248'); const [c, x2] = canvas(512, 256 + n * 256); x2.fillStyle = '#3a4248'; x2.fillRect(0, 0, 512, c.height);
  const paint = (txt, on) => { x2.fillStyle = '#12181b'; x2.beginPath(); x2.roundRect(24, 24, 464, 190, 26); x2.fill(); x2.fillStyle = '#ffb648'; fitText(x2, txt, 256, 122, 420, 104); L.forEach((k, i) => { const y = 250 + i * 256; x2.fillStyle = on === k ? '#e2ab3f' : '#eef2f3'; x2.beginPath(); x2.roundRect(24, y, 464, 220, 34); x2.fill(); x2.fillStyle = '#1a2228'; fitText(x2, t(LNAME[k]), 256, y + 114, 410, 96); }); tx.needsUpdate = true; }, tx = texture(c), H = 0.34 * (n + 1), m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, H), new THREE.MeshBasicMaterial({ map: tx })); m.rotation.y = -Math.PI / 2; m.userData.keep = true; m.position.set(xw - 0.08, 1.42, z); g.add(m); paint(t(LNAME[fl]), fl);
  const top = 1.42 + H / 2, u = H / c.height; L.forEach((k, i) => hitAt(0.12, 0.33, 0.74, xw - 0.1, top - (250 + i * 256 + 110) * u, z, { type: 'lift', ref: k })); hitAt(0.16, 2.2, 1.5, X, 1.1, z, { type: 'liftd', ref: fl });
  K.into(g); add(g); const lv = [-1, 1].map(s => { const k2 = kit(), d = new THREE.Group(); k2.q(0.035, 2.08, 0.5, 0, 1.05, 0, '#c9cfd2'); k2.q(0.045, 2.0, 0.02, 0, 1.05, -s * 0.24, '#8d9296'); k2.into(d); add(d, X + 0.05, 0, z + s * 0.25); return { d, s, z }; }); LIFT.meshes[fl] = { lv, paint }; board(add, 'ئاسانسۆر', X - 0.05, 2.62, z, 1.1); LIFT.shown = '';
  for (const s of [-1, 1]) { block(X, xw, z + s * 0.76 - 0.04, z + s * 0.76 + 0.04); block(X - 0.04, X + 0.04, s < 0 ? z - 0.82 : z + 0.52, s < 0 ? z - 0.52 : z + 0.82); }
}
const inCab = (x, z, k = me.fl || 0) => { const a = LIFT.at[k]; return !!a && x > a.x - 1.44 && x < a.x && Math.abs(z - a.z) < 0.72; };
/** دوگمەیەک داگیرا */
export function pressLift(k) { const f = me.fl || 0; if (LIFT.ride) return; if (!inCab(me.x, me.z)) return ui.toast(t('سەرەتا بچۆ ناو ئاسانسۆرەکە')); sfx.tap(); if (k === f) return ui.toast(t('ئێستا لەم نهۆمەیت')); LIFT.ride = { from: f, to: k, t: 0, n: 0 }; me.path = null; }
export const liftLabel = u => (LIFT.ride ? '' : u.type === 'liftd' ? (inCab(me.x, me.z) ? '' : t('بچۆ ناو ئاسانسۆرەکە')) : `${t('ئاسانسۆر')}: ${t(LNAME[u.ref])}`);
function tickLift(dt) {
  const f = me.fl || 0, a = LIFT.at[f]; if (!a || !LIFT.meshes[f]) { LIFT.ride = null; ext.cage = null; return; } const r = LIFT.ride;
  const near = !r && Math.abs(me.z - a.z) < 1.5 && me.x > a.x - 3 && me.x < a.x + 0.1, want = r ? (r.t > 0.5 && r.n > 1 ? 1 : 0) : near ? 1 : 0; const o0 = LIFT.open; LIFT.open += Math.sign(want - LIFT.open) * Math.min(Math.abs(want - LIFT.open), dt * 1.5); if (o0 === 0 && want) sfx.door();
  const M = LIFT.meshes[f]; for (const q of M.lv) q.d.position.z = q.z + q.s * (0.25 + LIFT.open * 0.47); ext.cage = r ? (x, z) => x > a.x - 1.12 && x < a.x - 0.34 && Math.abs(z - a.z) < 0.42 : null;
  if (r) {
    if (r.n === 0) { if (LIFT.open <= 0) { r.n = 1; r.t = 0; r.len = 1.6 + Math.abs((LV[r.to]?.y ?? 0) - (LV[r.from]?.y ?? 0)) * 0.22; sfx.scale(); } }
    else if (r.n === 1) { r.t += dt; const e = r.t / r.len, H0 = LV[r.from]?.y ?? 0, H1 = LV[r.to]?.y ?? 0; me.shake = Math.sin(r.t * 34) * 0.003 + Math.sign(H1 - H0) * -0.03 * Math.sin(Math.min(1, e) * Math.PI); const s = `${H1 > H0 ? '▲' : '▼'} ${t(LNAME[e < 0.5 ? r.from : r.to])}`; if (LIFT.shown !== s + f) { LIFT.shown = s + f; M.paint(s, r.to); }
      if (e >= 0.5 && f === r.from) { const b = LIFT.at[r.to]; const dx = me.x - a.x, dz = me.z - a.z; setFloor(r.to); me.x = b.x + dx; me.z = b.z + dz; me.dip = 0; ext.moved?.(); for (const q of LIFT.meshes[r.to].lv) q.d.position.z = q.z + q.s * 0.25; LIFT.shown = ''; } if (e >= 1) { r.n = 2; r.t = 0.51; me.shake = 0; sfx.note(); } }
    else if (LIFT.open >= 0.95) { LIFT.ride = null; }
  } else if (LIFT.shown !== 'x' + f) { LIFT.shown = 'x' + f; M.paint(t(LNAME[f]), f); }
}
/** پلیکانەی دار: پلە، دەستگرە، دیواری لاوە و تابلۆ */
function stairBody(add) {
  const p = W.stair, K = kit(), g = new THREE.Group(), n = 24, run = (p.zf - p.zt) / n, rise = p.y / n, w = p.x1 - p.x0, cx = (p.x0 + p.x1) / 2, H = W.CEIL;
  for (let i = 0; i < n; i++) { const z = p.zf - (i + 0.5) * run, y = (i + 1) * rise; K.w(w, 0.05, run + 0.04, cx, y - 0.025, z + 0.01, i % 2 ? '#b9804a' : '#ad7541'); K.q(w - 0.04, rise, 0.02, cx, y - rise / 2 - 0.02, z + run / 2 - 0.01, '#f4ead6'); K.q(w - 0.3, 0.012, 0.03, cx, y + 0.002, z + run / 2, '#5a3c22'); }
  // دیواری لا: سێگۆشەیەکی گەچ، و لێواری دار
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(p.zf - p.zt, 0); sh.lineTo(p.zf - p.zt, Math.min(H, p.y)); sh.lineTo((p.zf - p.zt) * H / p.y, H); sh.closePath(); const tri = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }).rotateY(Math.PI / 2).translate(p.x0 - 0.07, 0, p.zf); g.add(mesh(tint(tri, '#fff3dc'), T.plaster)); K.q(w, H, 0.06, cx, H / 2, p.zt + 0.03, '#f4e6c8');
  const len = Math.hypot(p.zf - p.zt, p.y), a = Math.atan2(p.y, p.zf - p.zt), mz = (p.zf + p.zt) / 2; K.wg(at(box(0.1, 0.2, len).rotateX(a), p.x0 - 0.035, p.y / 2 + 0.02, mz), '#7a4c26'); for (const x of [p.x0 - 0.035]) K.p(at(cyl(0.03, 0.03, len, 10).rotateX(Math.PI / 2).rotateX(a), x, p.y / 2 + 0.95, mz), '#6b421f'); for (let i = 0; i <= n; i += 2) { const z = p.zf - i * run, y = i * rise; K.q(0.025, 0.9, 0.025, p.x0 - 0.035, y + 0.48, z, '#2b3238'); } for (const z of [p.zf]) { K.w(0.13, 1.2, 0.13, p.x0 - 0.035, 0.6, z, '#7a4c26'); K.p(at(ball(0.09, 12, 9), p.x0 - 0.035, 1.27, z), '#c98a35'); }
  // دیوارەکانی کونەکە لەنێوان بنمیچ و زەوی سەرەوە
  K.q(0.07, p.y - H + 0.3, p.zh - p.zt + 0.1, W.hw - 0.02, (p.y + H) / 2, (p.zh + p.zt) / 2, '#f6ecd6'); K.q(0.07, p.y - H + 0.02, p.zh - p.zt, p.x0 - 0.03, (p.y + H) / 2, (p.zh + p.zt) / 2, '#efe2c6'); for (const z of [p.zh, p.zt]) K.q(w + 0.1, p.y - H + 0.02, 0.07, cx, (p.y + H) / 2, z, '#efe2c6'); K.into(g); add(g);
  const z0 = p.zt - 0.05; wall(p.x0 - 0.1, p.x0 + 0.02, z0, p.zf - 0.02); wall(p.x0 - 0.1, W.hw, z0 - 0.1, z0 + 0.02);
  const [c, q] = canvas(1024, 256); q.fillStyle = '#1f6f6b'; q.beginPath(); q.roundRect(4, 4, 1016, 248, 40); q.fill(); q.strokeStyle = '#e9c46a'; q.lineWidth = 9; q.beginPath(); q.roundRect(18, 18, 988, 220, 30); q.stroke(); q.fillStyle = '#fff6dc'; fitText(q, t('قاتی سەرەوە: کاڵای زیاتر'), 580, 134, 800, 118); q.strokeStyle = '#ffd24a'; q.lineWidth = 18; q.lineCap = 'round'; q.beginPath(); q.moveTo(100, 180); q.lineTo(100, 78); q.moveTo(62, 116); q.lineTo(100, 76); q.lineTo(138, 116); q.stroke();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.575), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.6, transparent: true })); m.rotation.y = -Math.PI / 2; add(m, p.x0 - 0.08, 1.3, p.zt + 1.45);
}
/** کۆنەکان: جلی سەر دەستگاکان و ڕەفە سەرەتاییەکان دەگوازرێنەوە بۆ قاتی نوێ */
function openUp() {
  if (S.f2u) return; S.f2u = 1; for (const k of ['shelf', 'shelf', 'fridge', 'wear', 'shelf', 'shelf']) { const s = autoSpot(k, 1); if (s) S.fixtures.push({ ...newFixture(k, s.x, s.z, s.r), fl: 1 }); }
  for (const s of S.f2?.st || []) { if (!s.id) continue; let n = s.n; const p = byId[s.id]; for (const f of S.fixtures) if (f.fl) for (const q of f.slots) while (n > 0 && p.zones.includes(f.kind) && !canPlace(f.kind, q, s.id)) { addTo(q, s.id, S.day + (p.life || 400)); n--; } if (n > 0) S.boxes.push({ id: s.id, n, exp: S.day + (p.life || 400), y: 0, r: 0, x: 0, z: -99 }); s.id = null; s.n = 0; }
}
/** یەک جار: ئەو کاڵایانەی تەنها لە سەرەوە دادەنرێن، لە ڕەفەکانی خوارەوە دەگوازرێنەوە */
export function liftGoods() {
  if (!up('floor2') || S.upm) return; S.upm = 1; const U = W.slots.filter(s => s.fl); for (const s of W.slots) { const q = s.slot; if (s.fl || !q.n || !upOnly(q.id)) continue; while (q.n > 0) { const d = U.find(u => !canPlace(u.kind, u.slot, q.id)); if (!d) break; addTo(d.slot, q.id, q.exp); q.n--; } if (!q.n) q.id = null; }
}
export function buildUp(add) {
  rects = []; hits = []; rB = []; hB = []; F2 = B1 = null; stackG = null; const { hw, D } = W; if (up('floor2') && !S.f2v) { S.f2v = 1; if (S.f2?.pal?.some(p => p.n)) (S.up ??= {}).depot = 1; }      // کۆی پێشوو دەچێتە کۆگای ژێرزەمین
  if (up('floor2')) {
    openUp(); for (const f of S.fixtures) if (f.fl) { const F = FIXTURES[f.kind], hx = (f.r % 2 ? F.d : F.w) / 2, hz = (f.r % 2 ? F.w : F.d) / 2; if (f.x + hx > W.hw - 1.7 && f.z + hz > -4.6 && f.z - hz < -2.8) { const s = autoSpot(f.kind, 1); if (s) Object.assign(f, s); } } stairBody(add); const p = W.stair, g = F2 = W.F2 = room(Y, 3.1, '#c69a68', (WALLS_C[S.look.wall] || WALLS_C[0])[1], !!W.upOn); add(g, 0, Y, 0); const { K, a, box3, W2, end } = tools(g, rects, hits);
    // نوسینگەکەت: دیواری شووشە، مێز، کورسی، قاسە و کتێبخانە
    const ox = -hw + 4.4, oz = -4.3, gl = new THREE.MeshStandardMaterial({ color: '#c4dde3', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }); for (const [w, x, z, r] of [[4.1, ox, -2.25, 1], [2.9, -hw + 1.45, oz, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.3), gl); m.rotation.y = r ? Math.PI / 2 : 0; a(m, x, 1.25, z); for (const y of [0.06, 2.42]) r ? K.q(0.06, 0.09, w, x, y, z, '#2b3238') : K.q(w, 0.09, 0.06, x, y, z, '#2b3238'); for (let i = 0; i <= 3; i++) r ? K.q(0.05, 2.4, 0.05, x, 1.2, z - w / 2 + i * w / 3, '#2b3238') : K.q(0.05, 2.4, 0.05, x - w / 2 + i * w / 3, 1.2, z, '#2b3238'); } rects.push([ox - 0.05, ox + 0.05, -4.3, -0.2], [-hw, -hw + 2.9, oz - 0.05, oz + 0.05]);
    { const x = -hw + 1.5, z = -2.0; K.w(0.8, 0.76, 1.9, x, 0.38, z, '#6b3a1e'); K.w(0.92, 0.06, 2.02, x, 0.79, z, '#8a5230'); K.q(0.05, 0.36, 0.56, x - 0.05, 1.06, z - 0.3, '#22242a'); K.q(0.12, 0.12, 0.08, x - 0.05, 0.86, z - 0.3, '#22242a'); K.q(0.28, 0.02, 0.2, x + 0.1, 0.83, z + 0.4, '#f4efe2'); K.p(at(cyl(0.05, 0.04, 0.1, 12), x + 0.15, 0.87, z + 0.75), '#fff6e6'); W2(x, z, 0.46, 1.02); box3(1.2, 1.5, 2.1, x, 0.8, z, { type: 'computer' }); const c = x - 0.85; K.q(0.55, 0.1, 0.56, c, 0.5, z, '#26272b'); K.q(0.1, 0.75, 0.54, c - 0.27, 0.92, z, '#26272b'); K.p(at(cyl(0.04, 0.04, 0.42, 8), c, 0.25, z), '#8d9296'); K.p(at(cyl(0.28, 0.3, 0.04, 16), c, 0.03, z), '#3a3f45');
      F.carpet(a, 2.4, 3.2, -hw + 2.3, -2.2); F.lowSofa(K, ox - 0.62, -2.2, 2.4, -Math.PI / 2, '#1f6f6b', '#e2b579'); W2(ox - 0.6, -2.2, 0.42, 1.25); K.q(0.6, 0.8, 0.6, -hw + 0.45, 0.4, -3.85, '#4b5157'); K.p(at(cyl(0.1, 0.1, 0.05, 16).rotateZ(Math.PI / 2), -hw + 0.77, 0.45, -3.85), '#c9cdd0'); W2(-hw + 0.4, -3.85, 0.4, 0.38); F.painting(K, q => at(q.rotateY(Math.PI / 2), -hw + 0.03, 1.75, -2.0), 1.2, 0.8); board(a, 'نوسینگەی بەڕێوەبەر', -hw + 1.45, 2.65, oz - 0.06, 2.2); const bk = g.children.at(-1); bk.rotation.y = Math.PI; }
    // پەرژینی دەوری کونی پلیکانەکە
    { const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 0.16)), ry = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) K.q(0.022, 0.92, 0.022, x0 + (x1 - x0) * i / n, 0.48, z0 + (z1 - z0) * i / n, '#2b3238'); for (const y of [0.1, 0.96]) K.wg(at(box(y > 0.5 ? 0.08 : 0.04, y > 0.5 ? 0.06 : 0.03, l + 0.04).rotateY(ry), (x0 + x1) / 2, y, (z0 + z1) / 2), '#7a4c26'); }; rail(p.x0 - 0.05, p.zt + 0.06, p.x0 - 0.05, p.zh); rail(p.x0 - 0.05, p.zh, hw - 0.05, p.zh); rects.push([p.x0 - 0.1, hw, p.zt + 0.02, p.zh + 0.05]); W.upWalls.push({ x0: p.x0 - 0.1, x1: hw, z0: p.zt + 0.02, z1: p.zh + 0.05 }, { x0: hw - 0.01, x1: hw, z0: -4.5, z1: -2.9 }); W.upNav = [{ x0: -hw, x1: -hw + 4.45, z0: -4.35, z1: -0.2 }]; }
    { cabin(a, 1, hw - 0.04, -3.7, box3, (...q) => rects.push(q)); W.upNav.push({ x0: hw - 1.62, x1: hw, z0: -4.55, z1: -2.85 }); }
    for (const x of [-hw / 2, hw / 2]) for (let z = -5.5; z > -D + 1; z -= 3.6) lampAt(a, x, 2.3, z); board(a, 'قاتی سەرەوە', 0, 2.62, -D + 0.06, 2.6); end();
  }
  if (up('depot')) {
    const g = B1 = room(YB, 3.3, '#a9a49a', '#d9d3c4', me.fl === 4); add(g, 0, YB, 0); const { K, a, box3, W2, end } = tools(g, rB, hB); for (let i = 0; i < PAL; i++) { const [x, z] = palAt(i); for (let k = 0; k < 5; k++) K.w(0.2, 0.05, 1.05, x - 0.5 + k * 0.25, 0.16, z, k % 2 ? '#c98d55' : '#b98550'); for (const e of [-0.42, 0, 0.42]) K.w(1.2, 0.09, 0.1, x, 0.08, z + e, '#8a5a30'); W2(x, z, 0.62, 0.55); box3(1.3, 1.7, 1.2, x, 0.85, z, { type: 'pallet', ref: i }); }
    const dx = -hw + 1.9; K.w(2.2, 0.84, 0.7, dx, 0.44, -1.6, '#9a6234'); K.w(2.3, 0.07, 0.8, dx, 0.89, -1.6, '#c98d55'); K.q(0.46, 0.32, 0.04, dx - 0.4, 1.16, -1.65, '#22242a'); K.q(0.05, 0.12, 0.05, dx - 0.4, 0.98, -1.65, '#22242a'); W2(dx, -1.6, 1.15, 0.42); box3(2.4, 1.5, 1, dx, 0.8, -1.6, { type: 'desk2' }); cabin(a, 4, hw - 0.04, -1.6, box3, (...q) => rB.push(q)); for (const x of [-hw + 0.1, hw - 0.1]) for (let z = -3; z > -D; z -= 3.5) K.q(0.3, 3.3, 0.3, x, 1.65, z, '#b9b2a2'); for (const x of [-hw / 2, hw / 2]) for (let z = -2.4; z > -D + 1; z -= 3.6) { K.q(1.6, 0.06, 0.16, x, 3.2, z, '#fffbe8'); } board(a, 'کۆگای کۆ', 0, 2.65, -D + 0.06, 3.4); stackG = new THREE.Group(); g.add(stackG); end(); stack();
  }
}
/** دەرگای ئاسانسۆر لە کۆگا */
export function buildLift(add) { LIFT.at = {}; LIFT.meshes = {}; LIFT.ride = null; if (!up('floor2') && !up('depot')) return; cabin((o, x = 0, y = 0, z = 0) => add(o, x, y, z), 0, W.room.x1 - 0.04, -1.35, (w, h, d, x, y, z, data) => hit(box(w, h, d), x, y, z, data), wall); }
function stack() { if (!stackG) return; stackG.clear(); f2().pal.forEach((p, i) => { const [x, z] = palAt(i); for (let k = 0; k < p.n; k++) { const m = new THREE.Mesh(A.boxGeo, A.boxMat[p.id] || A.boxMat.rice); m.castShadow = true; m.userData.keep = true; m.position.set(x + (k % 2 ? 0.29 : -0.29), 0.19 + Math.floor(k / 2) * 0.365, z + 0.1); m.rotation.y = (k * 7 % 3 - 1) * 0.04; stackG.add(m); } }); }

/** کارتۆنێک لەسەر پالێت دادەنێت؛ true ئەگەر دانرا */
export function putPallet(i, b) { const p = f2().pal[i]; if (b.n < byId[b.id].box) return ui.toast(t('تەنها کارتۆنی پڕ بە کۆ دەفرۆشرێت'), 'bad'); if (p.n && p.id !== b.id) return ui.toast(t('ئەم خانەیە کاڵای تری تێدایە'), 'bad'); if (p.n >= MAXC) return ui.toast(t('پڕە'), 'bad'); p.id = b.id; p.n++; S.boxes.splice(S.boxes.indexOf(b), 1); stack(); sfx.box(); save(); return true; }
setWhole({ f2, stack: () => stack(), palAt, MAXC });
export const palLabel = (i, hand) => { const p = f2().pal[i]; if (hand && !hand.parcel) return `${t('دانانی')} ${t(byId[hand.id].name)} (${num(p.n)}/${num(MAXC)})`; return p.n ? `${t(byId[p.id].name)} · ${t('{x} کارتۆن', { x: num(p.n) })}` : ''; };
export function deskUp() {
  const L = unlocked().filter(p => !p.made), p2 = f2().pal; ui.modal(`<h2>${t('فرۆشتنی بە کۆ')}</h2><p>${t('دووکاندارانی گەڕەک کارتۆنی پڕ دەکڕن. کارتۆن لە کۆگاوە بە ئاسانسۆر بهێنە، یان لێرەوە ڕاستەوخۆ داوا بکە.')}</p><p>${t('کارتۆنی فرۆشراو')}: <b>${num(f2().sold)}</b></p>${report()}<div class="pals">${p2.map((p, i) => `<button data-pal="${i}">${p.n ? `<img src="${A.thumb[p.id]}" alt=""><b>${num(p.n)}/${num(MAXC)}</b><small>${iqd(price(p.id))}</small>` : `<b>+</b><small>${t('بەتاڵ')}</small>`}</button>`).join('')}</div><button class="go" data-resume>${t('گەڕانەوە')}</button>`, 'wide'); void L;
}
export function palMenu(i, id) {
  const p = f2().pal[i]; if (id) { const c = costNow(byId[id]) * byId[id].box; if (S.money < c) return ui.toast(t('پارەت بەش ناکات'), 'bad'); if ((p.n && p.id !== id) || p.n >= MAXC) return; S.money -= c; const have = p.n; p.id = id; p.n++; p.cost = Math.round(((p.cost || c) * have + c) / (have + 1)); stack(); sfx.box(); ui.hud(); save(); return p.n >= MAXC ? deskUp() : palMenu(i); }
  const L = p.n ? [byId[p.id]] : unlocked().filter(q => !q.made); ui.modal(`<h2>${t('داواکردن بۆ پالێتی {x}', { x: num(i + 1) })}</h2><div class="pals">${L.map(q => { const c = costNow(q) * q.box; return `<button data-pal="${i}" data-id="${q.id}" ${c > S.money ? 'disabled' : ''}><img src="${A.thumb[q.id]}" alt=""><b>${t(q.name)}</b><small>${iqd(c)} ← ${iqd(price(q.id))}</small></button>`; }).join('')}</div><button class="go" data-pal="">${t('گەڕانەوە')}</button>`, 'wide');
}
/** سەرکەوتن بە پێ: لە نیوەی پلیکانەکەدا نهۆمەکە دەگۆڕێت، و قاتی سەرەوە تەنها کاتێک دەکێشرێت کە پێویستە */
/** کە لە سەرەوەیت، کەلوپەلی قاتی خوارەوە ناکێشرێت، تا مۆبایل قورس نەبێت */
export function hideDown(off) { W.downOff = off ? 1 : 0; for (const r of W.fix) if (!r.f.fl) r.g.visible = !off; W.hideBats?.(off); refreshGoods(); }
function floorTick() {
  if (W.editing) return; const p = W.stair; if (!p) { if (W.upOn) W.upOn = 0; if (W.downOff) hideDown(0); return; } const k = stairK(me.x, me.z), P = me.path;
  if (!me.fl && k > 0.5) { me.dip = (me.dip || 0) - k * p.y; setFloor(1); me.path = P; } else if (me.fl === 1 && k >= 0 && k < 0.46) { me.dip = (me.dip || 0) + k * p.y; me.fl = 0; me.path = P; } if (me.fl === 1) me.fy = k >= 0 ? k * p.y : p.y;
  const on = me.fl === 1 || (!me.fl && me.x > p.x0 - 4.5 && me.x < W.hw && me.z < -2 && me.z > -W.D) ? 1 : 0; if (on !== (W.upOn || 0)) { W.upOn = on; if (F2) F2.visible = !!on; refreshGoods(); }
  const off = me.fl === 1 && !(me.x > p.x0 - 2.4 && me.z < p.zh + 1.6 && me.z > p.zt - 1.8) ? 1 : 0; if (off !== (W.downOff || 0)) hideDown(off);
}
export function tickUp(dt) {
  floorTick(); tickLift(dt);
  tickWhole(dt, B1);
}
// ───── گواستنەوەی کاڵا: کارمەند لەنێوان کۆگا، ژێرزەمین و قاتی دووەمدا ─────
/** کارتۆنێک لە ژێرزەمین بۆ دووکان: کاڵایەک کە لە خوارەوە کەمە */
export function depotTake(low) { if (!up('depot')) return null; const p = f2().pal.find(q => q.n && low(q.id)); if (!p) return null; const id = p.id, c = p.cost || costNow(byId[id]) * byId[id].box; p.n--; if (!p.n) p.cost = 0; stack(); return { id, n: byId[id].box, cost: c / byId[id].box }; }
/** کارتۆنی زیادە دەچێتە ژێرزەمین؛ ئایا شوێن هەیە؟ */
const depotSpot = b => up('depot') && b.n >= byId[b.id].box ? f2().pal.find(p => p.n && p.id === b.id && p.n < MAXC) || f2().pal.find(p => !p.n) : null;
export const depotRoom = b => !!depotSpot(b);
export function depotGive(b) { const p = depotSpot(b); if (!p) return false; const c = avgCost(b.id) * b.n; p.cost = Math.round(((p.cost || c) * p.n + c) / (p.n + 1)); p.id = b.id; p.n++; stack(); return true; }
