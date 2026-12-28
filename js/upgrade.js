// ───────── گەورەبوونی دووکان: کاشێری دووەم، پارکینگ، نهۆمی دووەم (فرۆشتنی بە کۆ) ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, save, crewOf, present, costNow, avgCost, unlocked, addDayHook } from './state.js';
import { t } from './i18n.js';
import { byId, num, iqd, r250, rand, pick, STYLES } from './data.js';
import { A, part, merge, at, box, cyl, ball, soft, canvas, texture, fitText } from './assets.js';
import { T, tint } from './textures.js';
import { W, SIDE, kit, mesh, wall, hit, lampAt, board, inStore } from './world.js';
import { car } from './street.js';
import { person, animate } from './people.js';
import { me, cut } from './player.js';
import { LV, LINKS, setFloor } from './floors.js';
import * as F from './homefit.js';
import { soldNow, bump } from './goals.js';
import { unload, bagIn } from './carts.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

export const up = k => !!S.up?.[k];

// ───── کاشێری دووەم ─────
export const lane2 = []; let sv = null;
export const tillFix = () => S.fixtures.find(f => f.kind === 'till');
export const till2 = () => !!tillFix() && present('cashier2');
const local = (f, x, z) => { const a = f.r * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); return [f.x + x * c + z * s, f.z - x * s + z * c]; };
/** شوێنی کاشێرەکە لە پشت مێزی دووەم */
export const till2Home = () => { const f = tillFix(); if (!f) return [3.4, -4.6, 0]; const [x, z] = local(f, 0.35, -0.42); return [x, z, f.r * Math.PI / 2]; };
export const laneSpot = i => { const f = tillFix(); return local(f, 0.35 - i * 0.92, 1.2); };
export const laneFace = i => { const f = tillFix(), a = f.r * Math.PI / 2; return i ? a + Math.PI / 2 : a + Math.PI; };
export function tickTill(dt, leave) {
  if (!sv) { const c = lane2[0]; if (!c?.ready || !till2()) return; sv = { c, i: 0, t: 0.8, sum: 0, m: [] }; unload(c); c.items.forEach((it, i) => { const [x, z] = local(tillFix(), 0.95 - (i % 4) * 0.26, 0.28 + Math.floor(i / 4) * 0.24), m = new THREE.Mesh(A.product[it.id].geo, A.mat); m.position.set(x, 0.945, z); m.rotation.y = laneFace(0); m.castShadow = true; W.scene.add(m); sv.m.push(m); }); return; }
  const c = sv.c; if (!lane2.includes(c)) return stop(); if ((sv.t -= dt * (till2() ? crewOf('cashier2').sp : 0)) > 0) return; if (sv.i < c.items.length) { const m = sv.m[sv.i]; W.scene.remove(m); sv.sum += c.items[sv.i].price; sv.i++; sv.t = 0.85; if (Math.hypot(me.x - c.x, me.z - c.z) < 9) sfx.scan(); c.pay = sv.i === c.items.length; return; }
  const d = S.today, v = sv.sum; S.money += v; S.total += v; d.revenue += v; d.cogs += c.items.reduce((a, i) => a + avgCost(i.id) * i.n, 0); d.served++; bump('served'); soldNow(c.items); d.sold += c.items.length; S.xp += c.items.length; c.pay = false; c.items = []; if (!bagIn(c)) c.o.bag.visible = true; if (Math.hypot(me.x - c.x, me.z - c.z) < 9) sfx.drawer(); ui.hud(); stop(); leave(c, true); save();
}
function stop() { sv?.m.forEach(m => W.scene.remove(m)); sv = null; }
export const resetTill = () => { stop(); lane2.length = 0; };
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
const Y = 4.72, YB = -4.1, PAL = 16, MAXC = 6, ST = 10, SMAX = 12; let F2 = null, B1 = null, rects = [], hits = [], rB = [], hB = [], stackG = null, clothG = null, crowd = [], crowdB = [], sale = 20, buy = 8;
const f2 = () => { const f = (S.f2 ??= { pal: [], sold: 0 }); while (f.pal.length < PAL) f.pal.push({ id: null, n: 0 }); f.st ??= []; while (f.st.length < ST) f.st.push({ id: null, n: 0 }); return f; };
const palAt = i => { const n = PAL / 2, w = W.hw * 2 - 1.6; return [-W.hw + 0.8 + (i % n + 0.5) * w / n, i < n ? -W.D + 1.2 : -W.D / 2 - 0.6]; };
/** شوێنی دەستگاکانی جل: دوو ڕیز */
const stAt = i => { const n = ST / 2, w = W.hw * 2 - 2.4; return [-W.hw + 1.2 + (i % n + 0.5) * w / n, i < n ? -W.D + 0.95 : -W.D / 2 - 1.3, i < n]; };
const inR = (R, x, z) => x > -W.hw + 0.35 && x < W.hw - 0.4 && z > -W.D + 0.35 && z < -0.4 && !R.some(r => x > r[0] - 0.28 && x < r[1] + 0.28 && z > r[2] - 0.28 && z < r[3] + 0.28);
LV[1] = { y: Y, hits: () => hits, show: on => { if (F2) F2.visible = !!on; }, can: (x, z) => inR(rects, x, z) }; LV[4] = { y: YB, hits: () => hB, show: on => { if (B1) B1.visible = !!on; }, can: (x, z) => inR(rB, x, z) };
/** ناوەندی پلیکانە پێچاوەکە */
export const spiral = () => (up('floor2') ? { x: W.hw - 1.05, z: -1.25 } : null);
Object.assign(LINKS, { s_up: { fl: 1, label: 'سەرکەوتن بۆ قاتی دووەم', to: () => ({ x: W.hw - 2.5, z: -1.5, yaw: Math.PI / 2, pitch: -0.08 }) }, s_down: { fl: 0, label: 'دابەزین بۆ دووکان', to: () => ({ x: W.hw - 2.3, z: -1.4, yaw: Math.PI / 2, pitch: -0.05 }) } });
function room(y, H, floorC, wallC, vis) {
  const { hw, D } = W, g = new THREE.Group(), pl = []; g.position.y = y; g.visible = vis; for (const s of [-1, 1]) pl.push(tint(at(box(0.04, H, D), s * (hw - 0.02), H / 2, -D / 2), wallC)); pl.push(tint(at(box(hw * 2, H, 0.04), 0, H / 2, -D + 0.02), wallC)); if (y < 0) pl.push(tint(at(box(hw * 2, H, 0.04), 0, H / 2, -0.22), wallC)); pl.push(tint(at(box(hw * 2, 0.04, D), 0, H, -D / 2), '#fffaf0')); g.add(mesh(merge(pl), T.plaster, false));
  const f = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(hw * 2, D).rotateX(-Math.PI / 2), 0, 0.005, -D / 2), floorC, 'grain'), y < 0 ? T.pave : T.wood); f.receiveShadow = true; g.add(f); return g;
}
const tools = (g, R, L) => { const K = kit(), a = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; }; return { K, a, box3: (w, h, d, x, y, z, data) => { const m = new THREE.Mesh(box(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.userData = data; a(m, x, y, z); L.push(m); }, W2: (x, z, p, q) => R.push([x - p, x + p, z - q, z + q]), end: () => { const o = new THREE.Group(); K.into(o); g.add(o); g.updateMatrixWorld(true); } }; };
const liftDoor = (K, box3, lx, z) => { K.q(0.1, 2.3, 1.5, lx, 1.15, z, '#8d9296'); for (const s of [-0.34, 0.34]) K.q(0.12, 2.1, 0.64, lx - 0.03, 1.06, z + s, '#c9cdd0'); K.q(0.04, 0.16, 0.1, lx - 0.06, 1.2, z + 0.88, '#f0a62e'); box3(0.6, 2.3, 1.7, lx, 1.15, z, { type: 'lift' }); };
/** پلیکانەی ئاسنی پێچاو */
function spiralBody(K, x, z, h, turn = 1.25) { const n = Math.round(h / 0.2), c = '#2b3238'; K.p(at(cyl(0.055, 0.055, h + 0.9, 12), x, (h + 0.9) / 2, z), c); for (let i = 0; i < n; i++) { const a = i / n * turn * Math.PI * 2 + Math.PI * 0.75; K.p(box(0.78, 0.04, 0.3).translate(0.44, 0, 0).rotateY(-a).translate(x, (i + 1) * h / n, z), i % 2 ? '#a8703f' : '#9a6234'); K.p(at(cyl(0.012, 0.012, 0.85, 5), x + Math.cos(a) * 0.8, (i + 1) * h / n + 0.42, z + Math.sin(a) * 0.8), c); } const P = new THREE.CatmullRomCurve3(Array.from({ length: n }, (_, i) => { const a = i / n * turn * Math.PI * 2 + Math.PI * 0.75; return new THREE.Vector3(x + Math.cos(a) * 0.8, (i + 1) * h / n + 0.86, z + Math.sin(a) * 0.8); })); K.p(new THREE.TubeGeometry(P, 40, 0.024, 6), '#7a4c26'); }
export function buildUp(add) {
  rects = []; hits = []; rB = []; hB = []; F2 = B1 = null; stackG = clothG = null; const { hw, D } = W; if (up('floor2') && !S.f2v) { S.f2v = 1; if (S.f2?.pal?.some(p => p.n)) (S.up ??= {}).depot = 1; }      // کۆی پێشوو دەچێتە کۆگای ژێرزەمین
  if (up('floor2')) {
    const sp = spiral(); { const K = kit(), g = new THREE.Group(); spiralBody(K, sp.x, sp.z, 3.7); K.p(at(cyl(0.98, 0.98, 0.03, 30), sp.x, W.CEIL - 0.3, sp.z), '#1c1f24'); K.p(at(new THREE.TorusGeometry(0.98, 0.04, 8, 30).rotateX(Math.PI / 2), sp.x, W.CEIL - 0.31, sp.z), '#7a4c26'); K.into(g); add(g); wall(sp.x - 0.8, sp.x + 0.95, sp.z - 0.8, sp.z + 0.85); hit(box(1.9, 2.2, 1.9), sp.x, 1.1, sp.z, { type: 'stairs', ref: 's_up' }); board(add, 'قاتی دووەم: جل و پێڵاو', sp.x - 1.0, 2.45, sp.z, 1.5); }
    const g = F2 = room(Y, 3.1, '#c69a68', '#f7ecd2', me.fl === 1); add(g, 0, Y, 0); const { K, a, box3, W2, end } = tools(g, rects, hits);
    // دەستگای جل و پێڵاو
    for (let i = 0; i < ST; i++) { const [x, z, back] = stAt(i); K.w(1.9, 0.05, 0.62, x, 0.78, z, '#cf9a64'); K.w(1.9, 0.05, 0.62, x, 0.3, z, '#cf9a64'); for (const u of [-0.92, 0.92]) for (const v of [-0.27, 0.27]) K.w(0.05, 0.78, 0.05, x + u, 0.39, z + v, '#8a5a30'); for (const u of [-0.92, 0.92]) K.p(at(cyl(0.018, 0.018, 1.25, 8), x + u, 1.4, z - 0.24), '#8d9296'); K.p(at(cyl(0.016, 0.016, 1.86, 8).rotateZ(Math.PI / 2), x, 2.02, z - 0.24), '#8d9296'); W2(x, z, 0.98, 0.34); box3(2, 2.1, 0.9, x, 1.05, z + 0.05, { type: 'stand', ref: i }); }
    // نوسینگەکەت: دیواری شووشە، مێز، کورسی، قاسە و کتێبخانە
    const ox = -hw + 4.4, oz = -4.3, gl = new THREE.MeshStandardMaterial({ color: '#c4dde3', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }); for (const [w, x, z, r] of [[4.1, ox, -2.25, 1], [2.9, -hw + 1.45, oz, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.3), gl); m.rotation.y = r ? Math.PI / 2 : 0; a(m, x, 1.25, z); for (const y of [0.06, 2.42]) r ? K.q(0.06, 0.09, w, x, y, z, '#2b3238') : K.q(w, 0.09, 0.06, x, y, z, '#2b3238'); for (let i = 0; i <= 3; i++) r ? K.q(0.05, 2.4, 0.05, x, 1.2, z - w / 2 + i * w / 3, '#2b3238') : K.q(0.05, 2.4, 0.05, x - w / 2 + i * w / 3, 1.2, z, '#2b3238'); } rects.push([ox - 0.05, ox + 0.05, -4.3, -0.2], [-hw, -hw + 2.9, oz - 0.05, oz + 0.05]);
    { const x = -hw + 1.5, z = -2.0; K.w(0.8, 0.76, 1.9, x, 0.38, z, '#6b3a1e'); K.w(0.92, 0.06, 2.02, x, 0.79, z, '#8a5230'); K.q(0.05, 0.36, 0.56, x - 0.05, 1.06, z - 0.3, '#22242a'); K.q(0.12, 0.12, 0.08, x - 0.05, 0.86, z - 0.3, '#22242a'); K.q(0.28, 0.02, 0.2, x + 0.1, 0.83, z + 0.4, '#f4efe2'); K.p(at(cyl(0.05, 0.04, 0.1, 12), x + 0.15, 0.87, z + 0.75), '#fff6e6'); W2(x, z, 0.46, 1.02); box3(1.2, 1.5, 2.1, x, 0.8, z, { type: 'computer' }); const c = x - 0.85; K.q(0.55, 0.1, 0.56, c, 0.5, z, '#26272b'); K.q(0.1, 0.75, 0.54, c - 0.27, 0.92, z, '#26272b'); K.p(at(cyl(0.04, 0.04, 0.42, 8), c, 0.25, z), '#8d9296'); K.p(at(cyl(0.28, 0.3, 0.04, 16), c, 0.03, z), '#3a3f45');
      F.carpet(a, 2.4, 3.2, -hw + 2.3, -2.2); F.lowSofa(K, ox - 0.62, -2.2, 2.4, -Math.PI / 2, '#1f6f6b', '#e2b579'); W2(ox - 0.6, -2.2, 0.42, 1.25); K.q(0.6, 0.8, 0.6, -hw + 0.45, 0.4, -3.85, '#4b5157'); K.p(at(cyl(0.1, 0.1, 0.05, 16).rotateZ(Math.PI / 2), -hw + 0.77, 0.45, -3.85), '#c9cdd0'); W2(-hw + 0.4, -3.85, 0.4, 0.38); F.painting(K, q => at(q.rotateY(Math.PI / 2), -hw + 0.03, 1.75, -2.0), 1.2, 0.8); board(a, 'نوسینگەی بەڕێوەبەر', -hw + 1.45, 2.65, oz - 0.06, 2.2); const bk = g.children.at(-1); bk.rotation.y = Math.PI; }
    // کونی پلیکانەکە
    K.p(at(cyl(0.98, 0.98, 0.02, 30), sp.x, 0.015, sp.z), '#1c1f24'); for (let i = 0; i < 22; i++) { const q = i / 22 * Math.PI * 2; if (q > 2.7 && q < 3.6) continue; K.p(at(cyl(0.014, 0.014, 0.9, 5), sp.x + Math.cos(q) * 0.98, 0.45, sp.z + Math.sin(q) * 0.98), '#2b3238'); } K.p(at(new THREE.TorusGeometry(0.98, 0.025, 6, 30, 5.3).rotateX(Math.PI / 2).rotateY(0.47 + Math.PI), sp.x, 0.92, sp.z), '#7a4c26'); K.p(at(cyl(0.055, 0.055, 1.0, 12), sp.x, 0.5, sp.z), '#2b3238'); W2(sp.x, sp.z, 0.85, 0.85); box3(1.9, 1.6, 1.9, sp.x, 0.8, sp.z, { type: 'stairs', ref: 's_down' }); liftDoor(K, box3, hw - 0.1, -3.7);
    for (const x of [-hw / 2, hw / 2]) for (let z = -5.5; z > -D + 1; z -= 3.6) lampAt(a, x, 2.35, z); board(a, 'جل و پێڵاو', 0, 2.55, -D + 0.06, 3.0); F.carpet(a, 3.4, 2.2, 0.8, -5.6, 1); clothG = new THREE.Group(); g.add(clothG); end(); cloth2(); crowd.forEach(c => g.add(c.o.g));
  }
  if (up('depot')) {
    const g = B1 = room(YB, 3.3, '#a9a49a', '#d9d3c4', me.fl === 4); add(g, 0, YB, 0); const { K, a, box3, W2, end } = tools(g, rB, hB); for (let i = 0; i < PAL; i++) { const [x, z] = palAt(i); for (let k = 0; k < 5; k++) K.w(0.2, 0.05, 1.05, x - 0.5 + k * 0.25, 0.16, z, k % 2 ? '#c98d55' : '#b98550'); for (const e of [-0.42, 0, 0.42]) K.w(1.2, 0.09, 0.1, x, 0.08, z + e, '#8a5a30'); W2(x, z, 0.62, 0.55); box3(1.3, 1.7, 1.2, x, 0.85, z, { type: 'pallet', ref: i }); }
    const dx = -hw + 1.9; K.w(2.2, 0.84, 0.7, dx, 0.44, -1.6, '#9a6234'); K.w(2.3, 0.07, 0.8, dx, 0.89, -1.6, '#c98d55'); K.q(0.46, 0.32, 0.04, dx - 0.4, 1.16, -1.65, '#22242a'); K.q(0.05, 0.12, 0.05, dx - 0.4, 0.98, -1.65, '#22242a'); W2(dx, -1.6, 1.15, 0.42); box3(2.4, 1.5, 1, dx, 0.8, -1.6, { type: 'desk2' }); liftDoor(K, box3, hw - 0.1, -1.6); for (const x of [-hw + 0.1, hw - 0.1]) for (let z = -3; z > -D; z -= 3.5) K.q(0.3, 3.3, 0.3, x, 1.65, z, '#b9b2a2'); for (const x of [-hw / 2, hw / 2]) for (let z = -2.4; z > -D + 1; z -= 3.6) { K.q(1.6, 0.06, 0.16, x, 3.2, z, '#fffbe8'); } board(a, 'کۆگای کۆ', 0, 2.65, -D + 0.06, 3.4); stackG = new THREE.Group(); g.add(stackG); end(); stack(); crowdB.forEach(c => g.add(c.o.g));
  }
}
/** دەرگای ئاسانسۆر لە کۆگا */
export function buildLift(add) { if (!up('floor2') && !up('depot')) return; const x = W.room.x1 - 0.06, z = -1.35, K = kit(), g = new THREE.Group(); K.q(0.1, 2.35, 1.4, x, 1.17, z, '#8d9296'); for (const s of [-0.31, 0.31]) K.q(0.12, 2.12, 0.59, x - 0.03, 1.07, z + s, '#c9cdd0'); K.q(0.04, 0.16, 0.1, x - 0.06, 1.2, z + 0.8, '#f0a62e'); K.into(g); add(g); hit(box(0.7, 2.3, 1.5), x - 0.1, 1.15, z, { type: 'lift' }); board(add, 'ئاسانسۆر', x - 0.07, 2.55, z, 1.3); }
function stack() { if (!stackG) return; stackG.clear(); f2().pal.forEach((p, i) => { const [x, z] = palAt(i); for (let k = 0; k < p.n; k++) { const m = new THREE.Mesh(A.boxGeo, A.boxMat[p.id] || A.boxMat.rice); m.castShadow = true; m.userData.keep = true; m.position.set(x + (k % 2 ? 0.29 : -0.29), 0.19 + Math.floor(k / 2) * 0.365, z + 0.1); m.rotation.y = (k * 7 % 3 - 1) * 0.04; stackG.add(m); } }); }
/** جلی هەڵواسراو و کاڵای سەر مێزەکان */
function cloth2() {
  if (!clothG) return; clothG.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); clothG.clear(); const P = []; f2().st.forEach((s, i) => { if (!s.n) return; const [x, z] = stAt(i), a = A.product[s.id], c = byId[s.id].color; for (let k = 0; k < Math.min(s.n, 8); k++) { const m = new THREE.Mesh(a.geo, A.mat); m.userData.keep = true; m.position.set(x - 0.66 + (k % 4) * 0.44, k < 4 ? 0.81 : 0.33, z + 0.08); clothG.add(m); }
    if (byId[s.id].shape !== 'shoes') for (let k = 0; k < Math.min(8, s.n); k++) { const X = x - 0.75 + k * 0.21, v = new THREE.Color(c).offsetHSL(0, 0, (k % 3 - 1) * 0.05); P.push(part(at(box(0.035, 0.72, 0.36), X, 1.6, z - 0.24), v), part(at(box(0.04, 0.28, 0.52), X, 1.8, z - 0.24), v), part(at(cyl(0.008, 0.008, 0.08, 5), X, 1.99, z - 0.24), '#c9cdd0')); } }); if (P.length) clothG.add(mesh(merge(P), A.outMat));
}
/** ئاسانسۆر: هەموو نهۆمەکان لە یەک لیستدا */
export function liftMenu() { const L = [[1, 'قاتی دووەم: جل و نوسینگە', up('floor2')], [0, 'قاتی خوارەوە: دووکان', 1], [4, 'ژێرزەمین: کۆگای کۆ', up('depot')]]; ui.modal(`<h2>${t('ئاسانسۆر')}</h2><div class="btns">${L.map(([k, n, ok]) => `<button class="${k === (me.fl || 0) ? 'pale' : 'go'}" data-lift="${k}" ${!ok || k === (me.fl || 0) ? 'disabled' : ''} style="grid-column:1/-1">${t(n)}</button>`).join('')}<button class="pale" data-resume>${t('داخستن')}</button></div>`); }
export function lift(k, fade) { ui.closeModal(); fade(() => { sfx.scale(); setFloor(+k); Object.assign(me, +k === 1 ? { x: W.hw - 1.1, z: -3.7, yaw: Math.PI / 2, pitch: -0.08 } : +k === 4 ? { x: W.hw - 1.1, z: -1.6, yaw: Math.PI / 2, pitch: -0.08 } : { x: W.room.x1 - 1, z: -1.35, yaw: Math.PI / 2, pitch: -0.05 }); cut(); }); }

// ───── دەستگای جل: کڕین بە کارتۆن، فرۆشتن بە دانە ─────
const wears = () => unlocked().filter(p => p.dept === 'dress' || p.dept === 'wear');
export const standLabel = i => { const s = f2().st[i]; return s.n ? `${t(byId[s.id].name)} · ${num(s.n)}/${num(SMAX)}` : t('دەستگای بەتاڵ: کاڵای بۆ هەڵبژێرە'); };
export function standMenu(i, id) {
  const s = f2().st[i]; if (id === '-') { if (s.n) S.money += Math.round((s.cost || 0) * s.n); s.id = null; s.n = 0; } else if (id) { const p = byId[id], n = Math.min(p.box, SMAX - (s.id === id ? s.n : 0)), c = costNow(p) * n; if (S.money < c || (s.n && s.id !== id) || n < 1) return; S.money -= c; const had = s.id === id ? s.n : 0; s.cost = Math.round(((s.cost || 0) * had + c) / (had + n)); s.id = id; s.n = had + n; sfx.box(); }
  if (id) { cloth2(); save(); ui.hud(); } const L = s.n ? [byId[s.id]] : wears();
  ui.modal(`<h2>${t('جل و پێڵاو')}</h2><p>${s.n ? `${t(byId[s.id].name)}: ${num(s.n)} / ${num(SMAX)}` : t('ئەم دەستگایە بەتاڵە. چی لێ دابنێین؟')}</p><div class="pals">${L.map(q => { const n = Math.min(q.box, SMAX - s.n), c = costNow(q) * n; return `<button data-stand="${i}" data-id="${q.id}" ${n < 1 || c > S.money ? 'disabled' : ''}><img src="${A.thumb[q.id]}" alt=""><b>${t(q.name)}</b><small>${n > 0 ? `${num(n)} × ${iqd(costNow(q))}` : t('پڕە')}</small></button>`; }).join('')}</div>${s.n ? `<button class="pale" data-stand="${i}" data-id="-">${t('بەتاڵی بکەوە و پارەکە بگەڕێنەوە')}</button>` : ''}<button class="go" data-resume>${t('گەڕانەوە')}</button>`, 'wide');
}
/** پڕکردنەوەی خۆکار: هەر بەیانییەک، ئەگەر کارمەندی ڕەفەت هەبێت */
addDayHook(() => { if (!up('floor2') || !S.staff.stocker) return; for (const s of f2().st) if (s.id && s.n < 4) { const n = SMAX - s.n, c = costNow(byId[s.id]) * n; if (S.money > c * 4) { S.money -= c; s.cost = costNow(byId[s.id]); s.n = SMAX; } } cloth2(); });
/** کارتۆنێک لەسەر پالێت دادەنێت؛ true ئەگەر دانرا */
export function putPallet(i, b) { const p = f2().pal[i]; if (b.n < byId[b.id].box) return ui.toast(t('تەنها کارتۆنی پڕ بە کۆ دەفرۆشرێت'), 'bad'); if (p.n && p.id !== b.id) return ui.toast(t('ئەم خانەیە کاڵای تری تێدایە'), 'bad'); if (p.n >= MAXC) return ui.toast(t('پڕە'), 'bad'); p.id = b.id; p.n++; S.boxes.splice(S.boxes.indexOf(b), 1); stack(); sfx.box(); save(); return true; }
const price = id => r250(byId[id].market * 0.92 * byId[id].box);
export const palLabel = (i, hand) => { const p = f2().pal[i]; if (hand && !hand.parcel) return `${t('دانانی')} ${t(byId[hand.id].name)} (${num(p.n)}/${num(MAXC)})`; return p.n ? `${t(byId[p.id].name)} · ${t('{x} کارتۆن', { x: num(p.n) })}` : ''; };
export function deskUp() {
  const L = unlocked().filter(p => !p.made), p2 = f2().pal; ui.modal(`<h2>${t('فرۆشتنی بە کۆ')}</h2><p>${t('دووکاندارانی گەڕەک کارتۆنی پڕ دەکڕن. کارتۆن لە کۆگاوە بە ئاسانسۆر بهێنە، یان لێرەوە ڕاستەوخۆ داوا بکە.')}</p><p>${t('کارتۆنی فرۆشراو')}: <b>${num(f2().sold)}</b></p><div class="pals">${p2.map((p, i) => `<button data-pal="${i}">${p.n ? `<img src="${A.thumb[p.id]}" alt=""><b>${num(p.n)}/${num(MAXC)}</b><small>${iqd(price(p.id))}</small>` : `<b>+</b><small>${t('بەتاڵ')}</small>`}</button>`).join('')}</div><button class="go" data-resume>${t('گەڕانەوە')}</button>`, 'wide'); void L;
}
export function palMenu(i, id) {
  const p = f2().pal[i]; if (id) { const c = costNow(byId[id]) * byId[id].box; if (S.money < c) return ui.toast(t('پارەت بەش ناکات'), 'bad'); if ((p.n && p.id !== id) || p.n >= MAXC) return; S.money -= c; const have = p.n; p.id = id; p.n++; p.cost = Math.round(((p.cost || c) * have + c) / (have + 1)); stack(); sfx.box(); ui.hud(); save(); return p.n >= MAXC ? deskUp() : palMenu(i); }
  const L = p.n ? [byId[p.id]] : unlocked().filter(q => !q.made); ui.modal(`<h2>${t('داواکردن بۆ پالێتی {x}', { x: num(i + 1) })}</h2><div class="pals">${L.map(q => { const c = costNow(q) * q.box; return `<button data-pal="${i}" data-id="${q.id}" ${c > S.money ? 'disabled' : ''}><img src="${A.thumb[q.id]}" alt=""><b>${t(q.name)}</b><small>${iqd(c)} ← ${iqd(price(q.id))}</small></button>`; }).join('')}</div><button class="go" data-pal="">${t('گەڕانەوە')}</button>`, 'wide');
}
export function tickUp(dt) {
  if (S.open && up('floor2') && (buy -= dt) < 0) { buy = rand(14, 26); const L = f2().st.filter(s => s.n); if (L.length) { const s = pick(L), p = byId[s.id], v = p.market, n = Math.random() < 0.3 && s.n > 1 ? 2 : 1, d = S.today; s.n -= n; S.money += v * n; S.total += v * n; d.revenue += v * n; d.cogs += (s.cost || p.cost) * n; d.sold += n; d.served++; S.xp += 2; soldNow([{ id: p.id, n }]); if (!s.n) ui.toast(`${t('قاتی دووەم')}: ${t(p.name)} ${t('تەواو بوو')}`, 'bad'); cloth2(); ui.hud(); if (me.fl === 1) ui.toast(`${t(p.name)} · ${iqd(v * n)} +`, 'good'); } }
  if (S.open && up('depot') && (sale -= dt) < 0) { sale = rand(24, 40); const L = f2().pal.map((p, i) => i).filter(i => f2().pal[i].n); if (L.length) { const i = pick(L), p = f2().pal[i], v = price(p.id), c = p.cost || avgCost(p.id) * byId[p.id].box, id = p.id; p.n--; f2().sold++; if (!p.n) p.cost = 0; S.money += v; S.total += v; const d = S.today; d.revenue += v; d.cogs += c; d.sold += byId[id].box; soldNow([{ id, n: byId[id].box }]); S.xp += 3; stack(); ui.hud(); ui.toast(`${t('بە کۆ')}: ${t(byId[id].name)} · ${iqd(v)} +`, 'good'); } }
  if (me.fl === 1 && F2) walkers(crowd, F2, ['men', 'elders', 'women', 'cashier2'], i => { const [x, z] = stAt(i); return [x, z + 0.85]; }, ST, dt); if (me.fl === 4 && B1) walkers(crowdB, B1, ['men', 'elders', 'stocker'], i => { const [x, z] = palAt(i); return [x, z + 1.05]; }, PAL, dt);
}
/** خەڵکی نهۆمەکان: لە دەستگایەکەوە بۆ یەکێکی تر، بە ڕاڕەوی ناوەڕاستدا */
function walkers(L, g, kinds, spot, n, dt) {
  if (!L.length) for (const k of kinds) { const o = person(k); o.indoor = 1; o.g.traverse(q => { q.userData.keep = true; }); if (o.basket) o.basket.visible = false; g.add(o.g); const [x, z] = spot(Math.floor(rand(0, n))); L.push({ o, x, z, r: Math.PI, wait: rand(0, 4), path: [] }); }
  for (const c of L) { if (c.o.g.parent !== g) g.add(c.o.g); let mv = false; if (c.path.length) { const [tx, tz] = c.path[0], dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz), s = 1.15 * dt; if (d <= s) { c.x = tx; c.z = tz; c.path.shift(); if (!c.path.length) { c.wait = rand(3, 8); c.r = Math.PI; } } else if (Math.hypot(me.x - c.x - dx / d * 0.7, me.z - c.z - dz / d * 0.7) > 0.5) { c.x += dx / d * s; c.z += dz / d * s; c.r = Math.atan2(dx, dz); mv = true; } } else if ((c.wait -= dt) < 0) { const [x, z] = spot(Math.floor(rand(0, n))), side = c.x > 0 ? W.hw - 0.75 : -W.hw + 0.75; c.path = Math.abs(z - c.z) < 0.3 ? [[x, z]] : [[side, c.z], [side, z], [x, z]]; } animate(c.o, dt, c.x, c.z, c.r, mv, 1.15, { reach: !mv ? Math.max(0, Math.sin(c.o.idle * 0.7)) * 0.6 : 0 }); }
}

// ───── گواستنەوەی کاڵا: کارمەند لەنێوان کۆگا، ژێرزەمین و قاتی دووەمدا ─────
/** کارتۆنێک لە ژێرزەمین بۆ دووکان: کاڵایەک کە لە خوارەوە کەمە */
export function depotTake(low) { if (!up('depot')) return null; const p = f2().pal.find(q => q.n && low(q.id)); if (!p) return null; const id = p.id, c = p.cost || costNow(byId[id]) * byId[id].box; p.n--; if (!p.n) p.cost = 0; stack(); return { id, n: byId[id].box, cost: c / byId[id].box }; }
/** کارتۆنی زیادە دەچێتە ژێرزەمین؛ ئایا شوێن هەیە؟ */
const depotSpot = b => up('depot') && b.n >= byId[b.id].box ? f2().pal.find(p => p.n && p.id === b.id && p.n < MAXC) || f2().pal.find(p => !p.n) : null;
export const depotRoom = b => !!depotSpot(b);
export function depotGive(b) { const p = depotSpot(b); if (!p) return false; const c = avgCost(b.id) * b.n; p.cost = Math.round(((p.cost || c) * p.n + c) / (p.n + 1)); p.id = b.id; p.n++; stack(); return true; }
/** دەستگایەکی قاتی دووەم کە خەریکە بەتاڵ دەبێت */
export const lowStand = () => (up('floor2') ? f2().st.findIndex(s => s.id && s.n <= SMAX / 2 && S.money > costNow(byId[s.id]) * (SMAX - s.n) * 4) : -1);
export function fillStand(i) { const s = f2().st[i]; if (!s?.id) return; const n = Math.min(byId[s.id].box, SMAX - s.n), c = costNow(byId[s.id]) * n; if (n < 1 || S.money < c) return; S.money -= c; s.cost = Math.round(((s.cost || 0) * s.n + c) / (s.n + n)); s.n += n; cloth2(); ui.hud(); }
