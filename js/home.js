// ───────── ماڵ: ژوورەکان، حەوشە، باخچە، مریشک و منداڵەکان (تەنها بەشی بینین) ─────────
import { homeFridge } from './cooler.js';
import { NB } from './rahim.js';
import * as F from './homefit.js';
import { villa, potted, bush, globe, ironGate } from './villa.js';
import { cityWalls } from './street.js';
import { natural, tag, TAG } from './look.js';
import { buildDeco, DECO } from './deco.js';
import { buildFarm } from './farm.js';
import * as THREE from '../vendor/three.module.min.js';
import { S, feast } from './state.js';
import { t } from './i18n.js';
import { rand, pick } from './data.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture, fitText } from './assets.js';
import { T, tint, kilimTexture } from './textures.js';
import { W, kit, mesh, wall, hit, roomShell, board, doorAt, shift } from './world.js';
import { me } from './player.js';
import { LV, LINKS, RAMPS, rampY } from './floors.js';
import { ui } from './ui.js';
import { person, barefoot, animate, pray } from './people.js';
import { sfx } from './audio.js';

const has = k => !!S.home.items[k];
let P0 = null;                    // شوێنەکانی ماڵ بۆ جووڵەی منداڵ و مریشک
const rug = (add, a, b, c, r, x, z, y = 0.014) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: kilimTexture(c, r), roughness: 0.97 })); m.receiveShadow = true; add(m, x, y, z); };

/** قووڵایی حەوشەی پێشەوە: ماڵەکە لە پشتیەوەیە */
export const OUT = 5.4;
const HD = 12, UP = 3.22, ROOF = 6.4, SX = 1.05;      // قووڵایی ماڵ، بەرزی قاتی دووەم و سەربان، نیوەی پانیی ڕاڕەو
/** پلیکانەی ناوەوە: لە x0ـەوە بەرەو چەپ تا x1؛ hx کونی بنمیچەکە */
const ST1 = { x0: -1.15, x1: -3.85, hx0: -4.62, hx1: -1.5 };
/** پلیکانەی سەربان: لە z0ـەوە بەرەو پشت تا z1، لەلای دیواری ڕاست */
const ST2 = { z0: -8.3, z1: -11.55, x0: 3.45, x1: 4.6, hz: -9.0, front: -8.8 };
let upG = null, upR = [], upH = [], rfR = [], rfH = [];
const RX = Math.PI / 2;
export function home(add0, hw) {
  W.ramp = rampY; shift(-OUT); const add = (o, x = 0, y = 0, z = 0) => add0(o, x, y, z - OUT);
  const cx = -hw - 5.1 - NB, w = 9.6, d = HD, h = 3, bx = cx, wing = has('wing'), Lx = cx - 4.6, Rr = cx + 4.6, lo = -d - 0.25, X = (x, y, z, r = 0) => g => at(g.rotateY(r), x, y, z);
  W.home = { x: cx, f: OUT, door: { x: cx, z: 0.6 }, bed: { x: cx + 3.05, z: -4.35 - OUT }, table: { x: cx + 2.35, z: -10.6 - OUT }, jar: { x: cx + 1.6, z: -11.6 - OUT }, w, d, back: { x: bx, z: -d - 0.4 - OUT } };
  W.zones.push([cx - w / 2, cx + w / 2, -d - 9.6 - OUT, 0]);
  roomShell(add, { cx, w, d, h, outer: '#ffffff', mat: T.city, inner: '#fbf3e2', top: 3.1, back: bx, bare: true, plain: true, hole: wing ? [cx + ST1.hx0, cx + ST1.hx1, -6.45, -5.15] : null });
  { const P = []; villa(P, { x: cx, z: 0, w, d: d + 0.5, i: 4, e: -1, home: 1, bx: 0, open: wing && has('roof') ? ST2 : null }); add(cityWalls(P)); add(mesh(merge(P), A.outMat)); }
  add(mesh(tint(new THREE.PlaneGeometry(w - 0.3, d + 0.4).rotateX(-Math.PI / 2), '#f3e6cf', true), T.tile, false), cx, 0.004, -d / 2 - 0.35);
  const K = kit(), G = [], bed = { x: W.home.bed.x, z: -4.35 }, table = { x: W.home.table.x, z: -10.6 }, jar = { x: W.home.jar.x, z: -11.6 }, C1 = has('diwan') ? '#1f6f6b' : '#a8402f', C2 = '#e2b579';
  // دیوارەکانی ناوەوە؛ هەر کراوەیەک [ناوەند, پانی]
  const seg = (a, b, y0, y1, k, along) => G.push(tint(at(along ? box(0.14, y1 - y0, b - a) : box(b - a, y1 - y0, 0.14), along ? k : (a + b) / 2, (y0 + y1) / 2, along ? (a + b) / 2 : k), '#fbf3e2'));
  const line = (a, b, k, along, gaps = []) => { let p = a; for (const [c, gw, t = 2.12] of [...gaps].sort((u, v) => u[0] - v[0])) { const l = c - gw / 2, r = c + gw / 2; if (l > p) { seg(p, l, 0, h, k, along); along ? wall(k - 0.09, k + 0.09, p, l) : wall(p, l, k - 0.09, k + 0.09); } if (t < h) seg(l, r, t, h, k, along); for (const e of [l, r]) along ? K.w(0.2, t, 0.09, k, t / 2, e, '#7a4c26') : K.w(0.09, t, 0.2, e, t / 2, k, '#7a4c26'); along ? K.w(0.2, 0.1, gw + 0.18, k, t + 0.03, c, '#7a4c26') : K.w(gw + 0.18, 0.1, 0.2, c, t + 0.03, k, '#7a4c26'); p = r; } if (b > p) { seg(p, b, 0, h, k, along); along ? wall(k - 0.09, k + 0.09, p, b) : wall(p, b, k - 0.09, k + 0.09); } };
  const lx = cx - SX, rx = cx + SX, DW = 0.92, room = (key, x, z, dir) => doorAt(add, { key, x, z, w: DW - 0.04, h: 2.08, along: 'z', face: 1, dir });
  line(lo, -0.25, lx, 1, [[-2.7, DW], [-5.8, 1.24, 2.7], ...(has('big') ? [[-8.4, DW]] : [])]); line(lo, -0.25, rx, 1, [[-2.5, DW], [-7.4, DW]]); line(Lx, lx, -5.08, 0); line(Lx, lx, -6.52, 0); line(rx, Rr, -5.62, 0);
  room('h1', lx, -2.7, -1); room('h2', rx, -2.5, 1); room('h3', rx, -7.4, 1); if (has('big')) room('h4', lx, -8.4, -1);
  add(mesh(merge(G), T.plaster, false));
  for (const [x0, x1, z0, z1] of [[Lx, lx - 0.07, -5.0, -0.29], [rx + 0.07, Rr, -5.55, -0.29], [rx + 0.07, Rr, lo, -5.7], [lx + 0.07, rx - 0.07, lo, -0.29]]) F.molding(K, x0, x1, z0, z1, h);
  // ── مەدخەل: جێپێڵاو، جلهەڵواسین و فەرشی درێژ ──
  F.carpet(add, 1.05, 3.4, cx, -2.6, 1); F.carpet(add, 1.05, 3.4, cx, -8.8, 1); F.ceilLamp(add, K, cx, h, -2.2); F.ceilLamp(add, K, cx, h, -8.6); K.q(1.1, 0.02, 0.6, cx, 0.02, -0.62, '#5b4632');
  { const x = rx - 0.24, z = -1.05; for (const y of [0.1, 0.38, 0.68]) K.w(0.32, 0.03, 1.15, x, y, z, '#c98d55'); for (const e of [-0.58, 0.58]) K.w(0.32, 0.72, 0.03, x, 0.36, z + e, '#8a5a30'); [['#3a2418', -0.4, 0], ['#7a2433', -0.02, 0], ['#26262b', 0.36, 0], ['#8a5a30', -0.36, 1], ['#e9dfc9', 0.02, 1], ['#2f4f8a', 0.38, 1]].forEach(([c, q, l]) => { for (const e of [-0.055, 0.055]) K.p(at(soft(0.25, 0.08, 0.09, 0.035), x, 0.16 + l * 0.28, z + q + e), c); }); K.w(0.05, 0.1, 1.15, rx - 0.1, 1.72, z, '#8a5a30'); [['#5b4a3a', -0.38], ['#1f4f4a', -0.02], ['#7d6a4a', 0.34]].forEach(([c, q]) => { K.p(at(soft(0.16, 0.95, 0.3, 0.06), x + 0.08, 1.2, z + q), c); }); wall(rx - 0.4, rx, z - 0.6, z + 0.6); }
  F.painting(K, X(lx + 0.08, 1.7, -4.2, RX), 0.7, 0.55); F.painting(K, X(rx - 0.08, 1.7, -4.6, -RX), 0.9, 0.6);
  // ── دیوەخان ──
  F.lowSofa(K, cx - 4.05, -2.75, 3.3, RX, C1, C2); F.lowSofa(K, cx - 2.55, -4.55, 2.1, 0, C1, C2); wall(cx - 4.7, cx - 3.6, -4.5, -1.1); wall(cx - 3.7, cx - 1.45, -5.0, -4.05); F.carpet(add, 2.2, 3.1, cx - 2.45, -2.45); F.chandelier(add, K, cx - 2.8, h, -2.7);
  { const [a, q] = [cx - 4.15, -4.55]; K.w(0.5, 0.045, 0.5, a, 0.5, q, '#7f4c2a'); for (const u of [-0.2, 0.2]) for (const v of [-0.2, 0.2]) K.w(0.045, 0.48, 0.045, a + u, 0.24, q + v, '#a5683c'); K.p(at(lathe([[0, 0], [0.09, 0], [0.13, 0.17], [0.14, 0.18], [0, 0.17]], 14), a, 0.52, q), '#e9dfc9'); for (let i = 0; i < 10; i++) K.p(box(0.05, 0.34, 0.01).translate(0, 0.17, 0).rotateX(0.35 + (i % 3) * 0.25).rotateY(i * 2.4).translate(a, 0.68, q), i % 2 ? '#4c8a3c' : '#6aa84a'); }
  if (has('books') && !wing) books(K, cx - 2.95, 0.02); else F.inWin(K, X(cx - 2.95, 1.62, -0.29, Math.PI)); if (has('diwan')) diwan(add, K, cx); else F.inWin(K, X(Lx, 1.7, -2.75, RX), 1.5, 1.2); F.painting(K, X(cx - 2.55, 1.9, -5.0), 1.1, 0.75);
  // ── ژووری نووستن ──
  F.bed(K, bed.x, bed.z, 1.55, 2.15); F.nightstand(add, K, bed.x + 1.08, bed.z - 0.8); wall(bed.x - 0.78, bed.x + 1.4, bed.z - 1.1, bed.z + 1.05); F.wardrobe(K, Rr - 0.27, -1.6); wall(Rr - 0.6, Rr + 0.1, -2.35, -0.85); F.carpet(add, 1.0, 1.7, cx + 1.85, -4.0, 1); F.inWin(K, X(cx + 2.95, 1.62, -0.29, Math.PI)); F.ceilLamp(add, K, cx + 2.8, h, -2.9); F.painting(K, X(bed.x, 2.05, -5.54), 0.95, 0.7); F.wallRehal(K, X(Rr, 1.55, -3.0, -RX));
  // ── مەتبەق و نانخواردن ──
  if (has('kitchen')) { F.kitchen(add, K, cx + 4.26, -6.0, -9.0); wall(cx + 3.88, Rr + 0.1, -9.0, -6.0); hit(box(0.8, 1.8, 0.8), cx + 4.24, 0.92, -6.36, { type: 'cooler' }); }
  else { homeFridge(K, add, cx + 4.24, -8.75); wall(cx + 3.88, Rr + 0.1, -9.1, -8.4); hit(box(0.8, 1.8, 0.8), cx + 4.24, 0.92, -8.75, { type: 'cooler' }); const x = cx + 4.28, z = -7.2; K.w(0.56, 0.82, 1.9, x, 0.41, z, '#a5683c'); K.q(0.6, 0.04, 1.94, x, 0.84, z, '#8d9296'); K.q(0.42, 0.06, 0.55, x, 0.89, z - 0.4, '#3a3f45'); for (const e of [-0.14, 0.14]) K.p(at(cyl(0.08, 0.08, 0.02, 14), x, 0.93, z - 0.4 + e), '#1c1d20'); K.p(at(lathe([[0, 0], [0.12, 0], [0.13, 0.14], [0, 0.15]], 16), x, 0.94, z - 0.54), '#c3cacd'); K.q(0.36, 0.012, 0.44, x, 0.865, z + 0.45, '#6f767a'); wall(cx + 3.95, Rr + 0.1, z - 1, z + 1); F.ceilLamp(add, K, cx + 2.6, h, -7.6); }
  F.carpet(add, 2.3, 2.3, table.x, table.z); F.ceilLamp(add, K, table.x + 0.2, h, table.z); F.painting(K, X(Rr, 1.75, -10.6, -RX), 0.9, 0.65);
  K.p(at(cyl(0.72, 0.72, 0.02, 28), table.x, 0.03, table.z), '#f1e2c2'); K.p(at(lathe([[0, 0], [0.24, 0], [0.3, 0.05], [0.28, 0.05], [0.22, 0.02], [0, 0.02]], 22), table.x, 0.045, table.z), '#c98a35'); K.p(at(ball(0.22, 16, 8).scale(1, 0.42, 1), table.x, 0.07, table.z), '#fbf5e6');      // قاپی برنج
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5, x = table.x + Math.cos(a) * 0.5, z = table.z + Math.sin(a) * 0.5; K.p(at(lathe([[0, 0], [0.07, 0], [0.12, 0.05], [0.11, 0.05], [0.06, 0.012], [0, 0.012]], 14), x, 0.042, z), '#fff6e6'); K.p(at(cyl(0.09, 0.09, 0.012, 14), x, 0.075, z), ['#b3401f', '#f8f4ea', '#6b8f3a', '#b3401f'][i]); } for (let i = 0; i < 3; i++) K.p(at(cyl(0.14, 0.14, 0.012, 16), table.x + 0.36, 0.05 + i * 0.013, table.z - 0.34), '#d9a864');
  for (const [u, v] of [[-1.0, 0], [1.0, 0], [0, -1.0], [0, 1.0]]) K.p(at(soft(0.52, 0.09, 0.52, 0.04), table.x + u, 0.06, table.z + v), '#a3242f');
  K.p(at(lathe([[0, 0], [0.14, 0], [0.27, 0.26], [0.28, 0.48], [0.14, 0.74], [0.13, 0.82], [0.17, 0.86], [0, 0.8]], 20), jar.x, 0.28, jar.z), '#b5683c'); K.w(0.62, 0.26, 0.62, jar.x, 0.14, jar.z, '#8a5a30'); K.p(at(cyl(0.05, 0.04, 0.09, 12), jar.x + 0.2, 0.32, jar.z + 0.2), '#c98a35');
  wall(jar.x - 0.35, jar.x + 0.35, jar.z - 0.35, jar.z + 0.35); wall(table.x - 0.55, table.x + 0.55, table.z - 0.55, table.z + 0.55);
  // ── ژووری منداڵان ──
  if (has('big')) { F.ceilLamp(add, K, cx - 2.8, h, -9.2); F.molding(K, Lx, lx - 0.07, lo, -6.6, h); F.inWin(K, X(cx - 3.1, 1.66, lo), 1.7, 1.2); if (has('kids')) kidsRoom(add, K, cx, lo); }
  else { K.w(0.05, 0.5, 0.75, lx + 0.1, 1.5, -8.4, '#8a5a30'); }
  stairs(add, K, cx, lx, wing); if (wing) upstairs(add, cx); if (wing) roof(add, cx);
  { const g = new THREE.Group(); K.into(g); add(g); }
  hit(box(1.7, 1.3, 2.3), bed.x, 0.5, bed.z, { type: 'bed' }); hit(cyl(0.85, 0.85, 0.6, 12), table.x, 0.25, table.z, { type: 'meal' }); hit(box(0.8, 1.4, 0.8), jar.x, 0.7, jar.z, { type: 'jar' });
  doorAt(add, { key: 'home', x: cx, z: -0.14, w: 1.38, face: 1 }); doorAt(add, { key: 'yard', x: bx, z: -d - 0.38, w: 1.14, h: 2.06, face: 1 });
  board(add, 'ماڵەوە', cx + 1.32, 1.95, 0.02, 0.85); frontYard(add, cx); yard(add, cx, bx, -d - 0.5); shift(0); buildFarm();
  if (S.home.v !== 2) { S.home.v = 2; let v = 0; for (const q of S.home.deco || []) v += DECO[q.k]?.cost || 0; S.home.deco = []; S.money += v; }      // نەخشەی ماڵ گۆڕا: شتە دانراوەکان بە نرخی تەواو دەگەڕێنەوە
  buildDeco(add0);
  // ڕێگای منداڵەکان: زنجیرەیەک لە خاڵ لە دیوەخانەوە تا حەوشە
  const y = -d - 0.5 - OUT, n = (a, b) => [cx + a, b - OUT]; P0 = { cx, y, guest: { x: cx - 2.5, z: -3.55 - OUT }, nodes: [n(-2.7, -1.5), n(-2.5, -2.7), n(-0.25, -2.7), n(0, -4.4), n(0, -6.4), n(0, -9), n(0, -11.6), [bx, y + 0.1], [bx, y - 0.8], [cx + 0.5, y - 3.9], [cx - 1.3, y - 4.9], [cx + 1.3, y - 5.6]], ball: [[cx - 1.5, y - 4.7], [cx + 1.1, y - 5.6]] };
  for (const c of kids) Object.assign(c, place(c.i));
}
/** پلیکانەی ناوەوە: لە ڕاڕەوەوە بەرەو چەپ سەردەکەوێت */
function stairs(add, K, cx, lx, open) {
  const n = 14, L = ST1.x0 - ST1.x1, x0 = cx + ST1.x0, up = UP / n, a = Math.atan2(UP, L); for (let i = 0; i < n; i++) { const y = (i + 1) * up, x = x0 - (i + 0.5) * L / n; K.w(L / n + 0.03, y, 1.26, x, y / 2, -5.8, i % 2 ? '#d9b98a' : '#d2b07e'); K.q(L / n - 0.02, 0.012, 0.72, x, y + 0.006, -5.8, '#a3242f'); }
  for (let i = 0; i < n; i += 2) K.p(at(cyl(0.016, 0.016, 0.85, 6), x0 - (i + 0.5) * L / n, (i + 1) * up + 0.42, -6.38), '#6b432e'); K.p(box(Math.hypot(L, UP), 0.055, 0.06).rotateZ(-a).translate(x0 - L / 2, UP / 2 + 0.98, -6.38), '#7a4c26'); K.p(at(cyl(0.05, 0.06, 1.15, 10), x0 + 0.02, 0.57, -6.38), '#7a4c26'); K.p(at(ball(0.075, 12, 8), x0 + 0.02, 1.18, -6.38), '#d2a347');
  RAMPS.home = open ? { a: 0, b: 2, y0: 0, y1: UP, k: (x, z) => { const u = x - W.home.x, v = z + OUT; return v > -6.52 && v < -5.08 && u < ST1.x0 && u > -4.6 ? Math.min(1, (ST1.x0 - u) / (ST1.x0 - ST1.x1)) : -1; } } : null;
  if (!open) { wall(lx - 3.6, lx - 0.12, -6.5, -5.1); hit(box(0.9, 2.4, 1.24), lx - 0.35, 1.2, -5.8, { type: 'stairs', ref: 'shut' }); return; }
  // لێواری کونی بنمیچەکە
  for (const z of [-6.45, -5.15]) K.q(ST1.hx1 - ST1.hx0, UP - 2.96, 0.05, cx + (ST1.hx0 + ST1.hx1) / 2, (UP + 2.96) / 2, z, '#f4ead2'); K.q(0.05, UP - 2.96, 1.3, cx + ST1.hx1, (UP + 2.96) / 2, -5.8, '#f4ead2'); K.w(0.8, 0.12, 1.3, cx - 4.22, UP - 0.055, -5.8, '#c69a68');
}
const hx = () => W.home.x;
Object.assign(LINKS, {
  roof: { label: 'سەربان', ok: () => !has('roof') && 'سەربان هێشتا نەکڕاوە. دەفتەر، بەشی «ماڵ».' },
  shut: { label: 'قاتی دووەم', ok: () => 'قاتی دووەم هێشتا نەکڕاوە. دەفتەر، بەشی «ماڵ».' },
});
/** لەسەر پلیکانەی ماڵ / سەربان */
const on1 = (x, z) => { const u = x - W.home.x, v = z + OUT; return u > -4.3 && u < ST1.x0 + 0.3 && v > -6.24 && v < -5.36; }, on2 = (x, z) => { const u = x - W.home.x, v = z + OUT; return u > ST2.x0 + 0.24 && u < 4.34 && v < ST2.z0 + 0.35 && v > ST2.z1 - 0.4; };
const free = (R, x, z, x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1 && !R.some(r => x > r[0] - 0.26 && x < r[1] + 0.26 && z > r[2] - 0.26 && z < r[3] + 0.26);
LV[2] = { y: UP, ramp: 1, hits: () => upH, can: (x, z) => (RAMPS.home && on1(x, z)) || (RAMPS.roof && on2(x, z)) || free(upR, x - W.home.x, z + OUT, -4.35, 4.35, -11.95, -1.75) };
LV[3] = { y: ROOF, ramp: 1, hits: () => rfH, can: (x, z) => (RAMPS.roof && on2(x, z)) || free(rfR, x - W.home.x, z + OUT, -4.35, 4.35, -11.95, -0.55) };
const probe = (g, list, w, h, d, x, y, z, data) => { const m = new THREE.Mesh(box(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData = data; g.add(m); list.push(m); };
/** قاتی دووەم: دیوەخانی گەورەی میوان لە پێشەوە، ژووری نوێژ و کتێبخانە لە پشتەوە */
function upstairs(add, cx) {
  const g = new THREE.Group(); upG = g; upR = []; upH = []; add(g, cx, UP, 0); g.visible = me.fl === 2; const roofed = has('roof'), a2 = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; }, K = kit(), G = [], H = 2.95, B = (w, h, d, x, y, z) => G.push(tint(at(box(w, h, d), x, y, z), '#fbf3e2')), R = (a, b, c, d) => upR.push([a, b, c, d]), X = (x, y, z, r = 0) => q => at(q.rotateY(r), x, y, z);
  for (const s of [-1, 1]) B(0.06, H, 10.9, s * 4.63, H / 2, -6.85); B(9.3, H, 0.06, 0, H / 2, -12.28); B(9.3, H, 0.06, 0, H / 2, -1.42);
  const wl = (x0, x1, z, gx) => { for (const [a, b] of [[x0, gx - 0.55], [gx + 0.55, x1]]) { B(b - a, H, 0.14, (a + b) / 2, H / 2, z); R(a, b, z - 0.08, z + 0.08); } B(1.1, H - 2.2, 0.14, gx, (H + 2.2) / 2, z); for (const e of [-0.55, 0.55]) K.w(0.09, 2.2, 0.2, gx + e, 1.1, z, '#7a4c26'); K.w(1.28, 0.1, 0.2, gx, 2.23, z, '#7a4c26'); };
  wl(-4.6, 4.6, -5.02, 0.9); wl(-4.6, 0, -7.5, -1.6); wl(0, 4.6, -7.5, 1.6); B(0.14, H, 4.72, 0, H / 2, -9.92); R(-0.08, 0.08, -12.3, -7.5); a2(mesh(merge(G), T.plaster, false)); { const cut = (L, rot) => merge(L.map(([p, q, u, v]) => { const m = new THREE.PlaneGeometry(q - p, v - u).rotateX(rot).translate((p + q) / 2, 0, (u + v) / 2); return rot < 0 ? tint(m, '#c69a68', 'grain') : part(m, '#ffffff'); })), f = new THREE.Mesh(cut([[-4.65, 4.65, -12.3, -6.45], [-4.65, 4.65, -5.15, -1.4], [ST1.hx1, 4.65, -6.45, -5.15]], -RX), T.wood); f.receiveShadow = true; a2(f, 0, 0.004, 0); const c = new THREE.Mesh(cut(roofed ? [[-4.65, ST2.x0, -12.3, -1.4], [ST2.x0, 4.65, ST2.hz, -1.4], [ST2.x0, 4.65, -12.3, -11.9]] : [[-4.65, 4.65, -12.3, -1.4]], RX), new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 1, emissive: '#ffe9c8', emissiveIntensity: 0.42 })); a2(c, 0, H, 0); }
  // کونی پلیکانەکە و کەتیبەکەی
  { const bar = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 0.28)); for (let i = 0; i <= n; i++) K.p(at(cyl(0.016, 0.016, 0.85, 6), x0 + (x1 - x0) * i / n, 0.43, z0 + (z1 - z0) * i / n), '#6b432e'); K.wg(at(box(0.07, 0.06, l + 0.06).rotateY(Math.atan2(x1 - x0, z1 - z0)), (x0 + x1) / 2, 0.88, (z0 + z1) / 2), '#7a4c26'); };
    bar(-3.7, -6.5, ST1.hx1 + 0.04, -6.5); bar(ST1.hx1 + 0.04, -6.5, ST1.hx1 + 0.04, -5.12); R(-3.6, ST1.hx1 + 0.08, -6.54, -5.0);
    // پلیکانەی سەربان: لەلای دیواری ڕاستی کتێبخانەکە
    const n = 14, d = (ST2.z0 - ST2.z1) / n, rise = (ROOF - UP) / n, w = ST2.x1 - ST2.x0, sx = (ST2.x0 + ST2.x1) / 2; for (let i = 0; i < n; i++) { const y = (i + 1) * rise, z = ST2.z0 - (i + 0.5) * d; K.w(w, y, d + 0.02, sx, y / 2, z, i % 2 ? '#d9b98a' : '#d2b07e'); K.q(w * 0.6, 0.012, d - 0.02, sx, y + 0.006, z, '#1f6f6b'); if (i % 2 === 0) K.p(at(cyl(0.016, 0.016, 0.85, 6), ST2.x0 + 0.04, y + 0.42, z), '#6b432e'); }
    K.p(box(0.06, 0.055, Math.hypot(ST2.z0 - ST2.z1, ROOF - UP)).rotateX(Math.atan2(ROOF - UP, ST2.z0 - ST2.z1)).translate(ST2.x0 + 0.04, (ROOF - UP) / 2 + 0.98, (ST2.z0 + ST2.z1) / 2), '#7a4c26'); R(ST2.x0 - 0.06, ST2.x0 + 0.04, ST2.z1, ST2.z0 - 0.1);
    if (roofed) { K.q(0.05, ROOF - UP - H + 0.02, ST2.hz + 11.6, ST2.x0, (ROOF - UP + H) / 2, (ST2.hz - 11.6) / 2, '#f4ead2'); K.q(w, ROOF - UP - H + 0.02, 0.05, sx, (ROOF - UP + H) / 2, ST2.hz, '#f4ead2'); K.w(w, 0.1, 0.72, sx, ROOF - UP - 0.045, -11.9, '#cfc4ab'); } else { R(ST2.x0, 4.7, ST2.z1, ST2.z0 - 0.05); probe(g, upH, 1.2, 2, 1.0, sx, 1, ST2.z0 - 0.4, { type: 'stairs', ref: 'roof' }); }
    RAMPS.roof = roofed ? { a: 2, b: 3, y0: UP, y1: ROOF, k: (x, z) => { const u = x - W.home.x, v = z + OUT; return u > ST2.x0 && u < 4.7 && v < ST2.z0 && v > -12.3 ? Math.min(1, (ST2.z0 - v) / (ST2.z0 - ST2.z1)) : -1; } } : null; }
  F.carpet(a2, 2.2, 1.0, 1.4, -6.2, 1);
  // دیوەخانی گەورە
  F.lowSofa(K, -4.05, -3.2, 2.9, RX, '#1f6f6b', '#e2b579'); F.lowSofa(K, 4.05, -3.2, 2.9, -RX, '#1f6f6b', '#e2b579'); F.lowSofa(K, -2.0, -4.62, 3.2, 0, '#1f6f6b', '#e2b579'); R(-4.7, -3.6, -4.7, -1.7); R(3.6, 4.7, -4.7, -1.7); R(-3.7, -0.35, -5, -4.15); F.carpet(a2, 3.4, 2.2, -1.75, -2.85); F.carpet(a2, 2.6, 2.0, 1.9, -2.85, 1); F.chandelier(a2, K, 0, H, -3.1); for (const x of [-2.4, 2.4]) F.inWin(K, X(x, 1.62, -1.46, Math.PI)); F.painting(K, X(3.1, 1.8, -4.94), 1.1, 0.75); K.p(at(cyl(0.42, 0.42, 0.04, 26), -1.75, 0.3, -2.85), '#c98a35'); K.p(at(cyl(0.1, 0.16, 0.28, 14), -1.75, 0.14, -2.85), '#8a5a30'); K.p(at(lathe([[0, 0], [0.13, 0], [0.09, 0.09], [0.17, 0.2], [0.18, 0.36], [0.13, 0.5], [0.09, 0.54], [0.1, 0.58], [0, 0.6]], 20), -1.75, 0.32, -2.85), '#d9a24a'); R(-2.1, -1.4, -3.2, -2.5);
  // ژووری نوێژ
  F.carpet(a2, 4.3, 4.3, -2.33, -9.95, 1); for (let i = 0; i < 3; i++) F.carpet(a2, 0.8, 1.35, -3.6 + i * 1.25, -10.9, 0, 0.022); K.q(1.3, 1.5, 0.06, -2.35, 0.75, -12.2, '#1f6f6b'); K.p(at(cyl(0.65, 0.65, 0.06, 30, 1, false, RX, Math.PI).rotateX(RX), -2.35, 1.5, -12.2), '#1f6f6b'); K.q(1.0, 1.45, 0.08, -2.35, 0.75, -12.19, '#f4ead2'); K.p(at(cyl(0.5, 0.5, 0.08, 30, 1, false, RX, Math.PI).rotateX(RX), -2.35, 1.47, -12.19), '#f4ead2'); K.p(at(new THREE.TorusGeometry(0.58, 0.018, 6, 30, Math.PI), -2.35, 1.5, -12.15), '#d9ab4c'); F.wallRehal(K, X(-4.6, 1.5, -9.2, RX)); F.ceilLamp(a2, K, -2.3, H, -9.4); { const [c, q] = canvas(1024, 256); q.fillStyle = '#123f3b'; q.fillRect(0, 0, 1024, 256); q.strokeStyle = '#d9ab4c'; q.lineWidth = 10; q.strokeRect(14, 14, 996, 228); q.fillStyle = '#fbf0d6'; q.font = '700 110px Amiri'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.direction = 'rtl'; q.fillText('رَبِّ زِدْنِي عِلْمًا', 512, 128); a2(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.43), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.8 })), 2.35, 2.45, -12.2); }
  // کتێبخانە
  for (let k = 0; k < 2; k++) { const x = 1.25 + k * 2.15, z = -12.02; K.w(1.95, 2.1, 0.05, x, 1.05, z - 0.16, '#a87040'); for (const s of [-0.97, 0.97]) K.w(0.05, 2.1, 0.34, x + s, 1.05, z, '#8a5a30'); for (let j = 0; j < 5; j++) { K.w(1.95, 0.04, 0.34, x, 0.06 + j * 0.5, z, '#c98d55'); if (j < 4) for (let i = 0; i < 16; i++) if ((i * 7 + j * 3 + k) % 11) K.q(0.088, 0.3 + ((i * 5 + j) % 4) * 0.028, 0.22, x - 0.84 + i * 0.112, 0.24 + j * 0.5 + ((i * 5 + j) % 4) * 0.014, z + 0.03, ['#1f4f4a', '#7a2433', '#8a6a24', '#2f4f8a', '#4d6b3a'][(i + j * 2 + k) % 5]); } } R(0.1, 4.6, -12.3, -11.8);
  K.w(1.5, 0.06, 0.75, 1.9, 0.74, -10.2, '#8a5a30'); for (const u of [-0.68, 0.68]) for (const v of [-0.3, 0.3]) K.w(0.06, 0.72, 0.06, 1.9 + u, 0.36, -10.2 + v, '#6b432e'); K.q(0.34, 0.03, 0.24, 1.8, 0.785, -10.2, '#fdf8ea'); K.w(0.46, 0.06, 0.44, 1.9, 0.46, -9.45, '#a3242f'); K.w(0.46, 0.5, 0.05, 1.9, 0.74, -9.23, '#8a5a30'); for (const u of [-0.19, 0.19]) for (const v of [-0.18, 0.18]) K.w(0.045, 0.45, 0.045, 1.9 + u, 0.22, -9.45 + v, '#6b432e'); R(1.15, 2.65, -10.6, -9.2); F.carpet(a2, 2.6, 2.0, 1.8, -10.1); F.ceilLamp(a2, K, 2.3, H, -9.4);
  { const o = new THREE.Group(); K.into(o); a2(o); } g.updateMatrixWorld(true);
}
/** سەربان: دیمەنی شار، فەرش و پشتی، چرا و گوڵ */
function roof(add, cx) {
  const g = new THREE.Group(); rfR = [[0.8, 1.04, -12.4, -8.7], [0.8, 1.38, -8.92, -8.68], [2.56, 4.8, -8.92, -8.68], [ST2.x0 - 0.1, ST2.x0 + 0.02, -11.2, -8.8], [0.8, 4.8, -12.5, -12.2]]; rfH = []; add(g, cx, ROOF, 0); if (!has('roof')) return; const K = kit(), a2 = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; }, P = [];
  { for (let i = 0; i <= 8; i++) K.p(at(cyl(0.016, 0.016, 0.85, 6), ST2.x0 - 0.04, 0.43, -11.2 + i * 0.29), '#6b432e'); K.w(0.07, 0.06, 2.4, ST2.x0 - 0.04, 0.88, -10.02, '#7a4c26'); K.w(1.1, 0.02, 0.6, 1.97, 0.02, -8.4, '#8a5a30'); }
  F.carpet(a2, 3.4, 2.4, -2.4, -3.3, 0, 0.02); F.lowSofa(K, -4.0, -3.3, 2.5, RX, '#a8402f', '#e2b579'); F.lowSofa(K, -2.4, -4.7, 2.6, 0, '#a8402f', '#e2b579'); rfR.push([-4.7, -3.55, -4.6, -2], [-3.8, -1.0, -5.2, -4.25]); K.p(at(cyl(0.42, 0.42, 0.04, 26), -2.3, 0.3, -3.2), '#c98a35'); K.p(at(cyl(0.1, 0.16, 0.28, 14), -2.3, 0.14, -3.2), '#8a5a30'); for (let i = 0; i < 4; i++) K.p(at(cyl(0.035, 0.028, 0.07, 10), -2.3 + Math.cos(i * 1.57) * 0.24, 0.35, -3.2 + Math.sin(i * 1.57) * 0.24), '#e8c9a0');
  for (const [x, z] of [[-4.4, -1.0], [4.2, -1.0], [4.3, -5], [-4.3, -8.5], [-4.3, -11.5]]) potted(P, q => q, x, 0, z, 1.25); const posts = [[-4.5, -0.8], [-0.4, -0.8], [-0.4, -5.6], [-4.5, -5.6]]; for (const [x, z] of posts) { K.p(at(cyl(0.035, 0.045, 2.5, 8), x, 1.25, z), '#7a4c26'); rfR.push([x - 0.05, x + 0.05, z - 0.05, z + 0.05]); } posts.forEach((a, i) => { const b = posts[(i + 1) % 4], c = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(u => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, 2.48 - Math.sin(u * Math.PI) * 0.28, a[1] + (b[1] - a[1]) * u))); P.push(part(new THREE.TubeGeometry(c, 12, 0.01, 4), '#26282c')); for (let k = 1; k < 8; k++) { const p = c.getPoint(k / 8); P.push(tag(part(at(ball(0.045, 7, 5), p.x, p.y - 0.06, p.z), '#ffe2a0'), TAG.glow)); } });
  a2(mesh(merge(P), A.outMat)); { const o = new THREE.Group(); K.into(o); a2(o); }
}
/** حەوشەی پێشەوە: دیوار و دەرگای ئاسن، باخچە و گەراج */
function frontYard(add, cx) {
  const F0 = OUT, N = [], P = [], K = kit(), gar = has('garage'), s = (a, h, d, x, y, z) => N.push(tint(at(box(a, h, d), x, y, z), '#ffffff')), o = (a, h, d, x, y, z, c = '#d9d2c2') => P.push(part(at(box(a, h, d), x, y, z), c)), H = 1.55, z1 = F0 - 0.16, gx = cx + 1.25;
  add(mesh(tint(new THREE.PlaneGeometry(9.5, F0).rotateX(-RX), '#e4dccb'), T.tileOut, false), cx, 0.012, F0 / 2);
  for (const e of [-1, 1]) { s(0.2, H, F0, cx + e * 4.7, H / 2, F0 / 2); o(0.3, 0.08, F0, cx + e * 4.7, H + 0.04, F0 / 2); wall(cx + e * 4.7 - 0.12, cx + e * 4.7 + 0.12, 0, F0); }
  const pil = x => { s(0.38, 1.95, 0.38, x, 0.975, z1); o(0.48, 0.09, 0.48, x, 1.99, z1); globe(P, q => q, x, 2.03, z1); wall(x - 0.19, x + 0.19, z1 - 0.19, z1 + 0.19); }, wl = (a, b) => { s(b - a, H, 0.2, (a + b) / 2, H / 2, z1); o(b - a, 0.08, 0.3, (a + b) / 2, H + 0.04, z1); wall(a, b, z1 - 0.11, z1 + 0.11); };
  pil(cx - 4.6); pil(cx - 0.85); pil(cx + 0.85); pil(cx + 4.6); wl(cx - 4.4, cx - 1.05);
  { const q = []; ironGate(q, u => u, 0.65, 1.6, 1); const geo = merge(q); doorAt(add, { key: 'gate', x: cx, z: z1, w: 1.32, h: 1.7, double: true, dir: 1, leaf: e => { const m = mesh(geo, A.outMat); m.position.x = e * 0.33; const h = new THREE.Group(); h.add(m); return h; } }); }
  // باخچە
  { const gr = new THREE.Mesh(tint(new THREE.PlaneGeometry(3.3, 4.4).rotateX(-RX), '#7fae52', true), grass ??= natural(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 'stoneOut')); gr.receiveShadow = true; add(gr, cx - 2.9, 0.03, 2.75); for (const [a, b, x, z] of [[3.4, 0.1, cx - 2.9, 0.5], [3.4, 0.1, cx - 2.9, 5.0], [0.1, 4.5, cx - 1.2, 2.75]]) o(a, 0.14, b, x, 0.07, z, '#c9c0ae'); wall(cx - 4.6, cx - 1.2, 0.45, 5.05);
    const tr = (x, z, k, fruit) => { P.push(part(at(cyl(0.06 * k, 0.11 * k, 1.5 * k, 8), x, 0.75 * k, z), '#7d5636')); for (let i = 0; i < 8; i++) P.push(tag(part(at(ball(0.44 * k, 9, 7), x + Math.cos(i * 2.4) * (i ? 0.42 : 0) * k, (1.75 + (i % 3) * 0.28) * k, z + Math.sin(i * 2.4) * (i ? 0.42 : 0) * k), ['#58913c', '#6aa646', '#4a8232'][i % 3]), TAG.leaf, 0.4)); for (let i = 0; i < 9; i++) P.push(part(at(ball(0.065 * k, 7, 6), x + Math.cos(i * 2.1) * 0.8 * k, (1.6 + (i % 4) * 0.25) * k, z + Math.sin(i * 2.1) * 0.8 * k), fruit)); };
    tr(cx - 3.6, 1.7, 1.05, '#f0902c'); tr(cx - 2.1, 3.7, 0.85, '#c8283a'); for (let i = 0; i < 6; i++) bush(P, q => q, cx - 4.3, 0.03, 0.9 + i * 0.75, i % 2 ? 0.8 : 1.05, ['#c8303c', '#ffffff', '#e0457b', '#f2b93b', '#c8303c', '#ffffff'][i]); for (let i = 0; i < 8; i++) { const x = cx - 1.5, z = 0.8 + i * 0.55; P.push(part(at(cyl(0.012, 0.012, 0.26, 5), x, 0.15, z), '#3f8f3a'), part(at(ball(0.08, 9, 7).scale(1, 0.7, 1), x, 0.3, z), ['#e5484d', '#f5b83d', '#ffffff', '#d96bb0'][i % 4])); }
  }
  // گەراج یان شوێنی بەتاڵی
  if (gar) {
    const x0 = cx + 1.1, x1 = cx + 4.4, xm = (x0 + x1) / 2; W.garage = { x0: x0 - 0.05, x1: x1 + 0.05, z0: -OUT + 0.2 }; o(3.7, 0.12, 4.3, xm, 2.62, 2.6, '#b9a88a'); o(3.8, 0.16, 0.12, xm, 2.62, 4.78, '#8a5a30'); for (const [x, z] of [[x0, 0.6], [x0, 4.6], [x1, 0.6], [x1, 4.6]]) { o(0.12, 2.6, 0.12, x, 1.3, z, '#6b432e'); wall(x - 0.07, x + 0.07, z - 0.07, z + 0.07); } for (let i = 0; i < 7; i++) o(3.6, 0.07, 0.07, xm, 2.53, 0.7 + i * 0.63, '#8a5a30'); P.push(tag(part(at(box(0.5, 0.04, 0.14), xm, 2.5, 2.6), '#fff0c8'), TAG.glow)); { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.1, F0 + 0.3).rotateX(-RX), new THREE.MeshStandardMaterial({ color: '#a9a69e', roughness: 0.95 })); m.receiveShadow = true; add(m, xm, 0.02, F0 / 2 + 0.1); }
    K.w(0.3, 1.1, 1.1, x1 - 0.02, 0.55, 0.9, '#7a4c26'); for (let i = 0; i < 3; i++) K.p(at(cyl(0.3, 0.3, 0.18, 18).rotateX(0), x1 - 0.35, 0.1 + i * 0.19, 1.75), '#1f2023');
  } else { W.garage = null; wl(cx + 1.05, cx + 4.4); for (let i = 0; i < 3; i++) bush(P, q => q, cx + 4.2, 0.02, 1.0 + i * 1.5, 1.1, ['#e0457b', '#ffffff', '#f2b93b'][i]); K.w(1.7, 0.07, 0.5, cx + 2.8, 0.46, 0.7, '#b5793f'); for (const e of [-0.7, 0.7]) K.w(0.08, 0.45, 0.45, cx + 2.8 + e, 0.23, 0.7, '#7a4c26'); wall(cx + 1.9, cx + 3.7, 0.4, 1.0); }
  add(cityWalls({ walls: N })); add(mesh(merge(P), A.outMat)); { const g = new THREE.Group(); K.into(g); add(g); }
}
function bedFor(K, x, z, w, l, c) { K.w(w, 0.22, l, x, 0.13, z, '#8a5a30'); K.p(at(soft(w - 0.08, 0.2, l - 0.09, 0.07), x, 0.32, z), '#f7f0e0'); K.p(at(soft(w - 0.04, 0.12, l * 0.65, 0.05), x, 0.43, z + l * 0.158), c); K.p(at(soft(w * 0.41, 0.13, 0.36, 0.06), x, 0.47, z - l * 0.353), '#ffffff'); K.w(w, 0.7, 0.07, x, 0.4, z - l / 2, '#8a5a30'); }
/** دیوەخان: بەڕەی دیوار، سەماوەر و پشتیی زیاتر */
function diwan(add, K, cx) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.25), new THREE.MeshStandardMaterial({ map: kilimTexture(9, 4), roughness: 0.97 })); m.rotation.y = Math.PI / 2; add(m, cx - 4.55, 1.78, -2.75); K.wg(at(cyl(0.028, 0.028, 2.8, 8).rotateX(Math.PI / 2), cx - 4.52, 2.43, -2.75), '#7a4c26');
  K.w(0.5, 0.42, 0.5, cx - 1.45, 0.21, -4.72, '#8a5a30'); K.p(at(lathe([[0, 0], [0.13, 0], [0.09, 0.09], [0.17, 0.2], [0.18, 0.36], [0.13, 0.5], [0.09, 0.54], [0.1, 0.58], [0, 0.6]], 20), cx - 1.45, 0.42, -4.72), '#d9a24a'); K.p(at(cyl(0.015, 0.015, 0.12, 6).rotateX(1.3), cx - 1.45, 0.6, -4.52), '#b77c33');
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) K.p(at(cyl(0.045, 0.06, 2, 8), cx - 4.5, 1.55, -2.75 + s * (1.45 + i * 0.075)), i % 2 ? '#b3402f' : '#c95842');
}
/** کتێبخانە و مێزی خوێندن */
function books(K, x, dz) {
  const z = -0.55 + dz; K.w(1.8, 2, 0.05, x, 1, z + 0.17, '#a87040'); for (const s of [-0.9, 0.9]) K.w(0.05, 2, 0.34, x + s, 1, z, '#8a5a30'); for (let j = 0; j < 5; j++) { K.w(1.8, 0.04, 0.34, x, 0.06 + j * 0.47, z, '#c98d55'); if (j < 4) for (let i = 0; i < 15; i++) if ((i * 7 + j * 3) % 11) K.q(0.085, 0.28 + ((i * 5 + j) % 4) * 0.025, 0.22, x - 0.78 + i * 0.111, 0.23 + j * 0.47 + ((i * 5 + j) % 4) * 0.0125, z - 0.02, ['#1f4f4a', '#7a2433', '#8a6a24', '#2f4f8a', '#4d6b3a'][(i + j * 2) % 5]); } wall(x - 0.95, x + 0.95, z - 0.2, 0);
}
/** ژووری منداڵان: دوو جێگای خەو، سندوقی یاری و تابلۆی ناویان */
function kidsRoom(add, K, cx, lo) {
  bedFor(K, cx - 4.05, -7.75, 0.95, 1.8, '#e2a93b'); bedFor(K, cx - 4.05, -10.6, 0.95, 1.8, '#d9573f'); wall(cx - 4.6, cx - 3.5, -8.7, -6.8); wall(cx - 4.6, cx - 3.5, -11.55, -9.65); F.carpet(add, 1.9, 2.6, cx - 2.4, -9.6, 1);
  K.w(1.2, 0.5, 0.5, cx - 1.85, 0.25, -6.88, '#4a86c5'); K.w(1.26, 0.05, 0.56, cx - 1.85, 0.52, -6.88, '#c98d55'); for (let i = 0; i < 4; i++) K.p(at(soft(0.16, 0.16, 0.16, 0.02), cx - 2.25 + i * 0.27, 0.63 + (i === 1 ? 0.16 : 0), -6.88), ['#d9342b', '#f0c75e', '#5fa04e', '#2f86d1'][i]); wall(cx - 2.55, cx - 1.2, -7.15, -6.6);
  K.p(at(soft(0.32, 0.13, 0.18, 0.04), cx - 2.0, 0.12, -10.6), '#d9342b'); K.p(at(soft(0.17, 0.1, 0.16, 0.03), cx - 2.02, 0.22, -10.6), '#fff6e6'); for (const a of [-0.1, 0.1]) for (const b of [-0.08, 0.08]) K.p(at(cyl(0.035, 0.035, 0.03, 10).rotateX(Math.PI / 2), cx - 2.0 + a, 0.045, -10.6 + b), '#26262b');
  const [c, g] = canvas(420, 250); g.fillStyle = '#fdf8ea'; g.fillRect(0, 0, 420, 250); g.strokeStyle = '#2f86d1'; g.lineWidth = 10; g.strokeRect(8, 8, 404, 234); g.fillStyle = '#d9342b'; fitText(g, t('ئەحمەد و یوسف'), 210, 90, 360, 66); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(60 + i * 60, 185, 18, 0, 7); g.fillStyle = ['#f0c75e', '#5fa04e', '#2f86d1', '#d9573f', '#8a4fd0', '#f09a2e'][i]; g.fill(); } const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.71), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.8 })); m.rotation.y = Math.PI / 2; add(m, cx - 4.58, 1.75, -9.2);
}
let grass = null;

// ───────── حەوشە ─────────
const YD = 8.8;
function yard(add, cx, bx, y) {
  const Q = [], K = kit(), N = [], g = has('garden'), sw = (a, b, c, x, h, z) => N.push(tint(at(box(a, b, c), x, h, z), '#ffffff'));
  add(mesh(tint(new THREE.PlaneGeometry(9.5, YD + 0.2).rotateX(-Math.PI / 2), g ? '#7fae52' : '#e4dccb', !g), g ? grass ??= natural(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 'stoneOut') : T.tileOut, false), cx, 0.0, y - YD / 2); if (g) add(mesh(tint(new THREE.PlaneGeometry(1.5, YD - 0.2).rotateX(-Math.PI / 2), '#e4dccb'), T.tileOut, false), bx, 0.008, y - YD / 2);
  for (const s of [-1, 1]) { sw(0.24, 2.3, YD + 0.3, cx + s * 4.72, 1.15, y - YD / 2); wall(cx + s * 4.72 - 0.15, cx + s * 4.72 + 0.15, y - YD - 0.3, y); } { sw(9.6, 2.3, 0.24, cx, 1.15, y - YD); wall(cx - 4.9, cx + 4.9, y - YD - 0.3, y - YD + 0.15); sw(9.7, 0.1, 0.34, cx, 2.33, y - YD); } for (const s of [-1, 1]) sw(0.34, 0.1, YD + 0.3, cx + s * 4.72, 2.33, y - YD / 2);
  add(mesh(merge(N), T.city));
  const B = (a, b, c, x, h, z, col) => Q.push(part(at(box(a, b, c), x, h, z), col)), q = (ge, col) => Q.push(part(ge, col));
  F.yardFit(Q, cx, bx, y, YD, g, wall);
  if (g) {
    const st = S.home.grow, wet = S.home.wet === S.day;
    [[y - 1.75, 0], [y - 3.2, 1]].forEach(([z, r]) => { B(3.4, 0.2, 1.05, cx - 2.5, 0.09, z, '#8a5a30'); B(3.22, 0.1, 0.9, cx - 2.5, 0.17, z, wet ? '#4a2f1c' : '#7d5636'); for (let i = 0; i < 6; i++) plant(q, cx - 3.95 + i * 0.58, z, st, r, i); wall(cx - 4.25, cx - 0.75, z - 0.55, z + 0.55); });
    hit(box(3.6, 1.1, 2.7), cx - 2.5, 0.5, y - 2.45, { type: 'beds' });
    for (const [x, z] of [[cx - 4.0, y - 6.1], [cx + 3.9, y - 8.0]]) { pomegranate(q, x, z); wall(x - 0.2, x + 0.2, z - 0.2, z + 0.2); }
    q(at(cyl(0.95, 1.02, 0.36, 28), cx + 3.35, 0.18, y - 6.1), '#d8c49a'); q(at(cyl(0.8, 0.8, 0.02, 26), cx + 3.35, 0.365, y - 6.1), '#5bb7dc'); q(at(lathe([[0, 0], [0.1, 0], [0.06, 0.18], [0.16, 0.3], [0, 0.32]], 14), cx + 3.35, 0.36, y - 6.1), '#efe0bb'); for (let i = 0; i < 6; i++) { const a = i * 1.05; q(at(ball(0.035, 6, 5), cx + 3.35 + Math.cos(a) * 0.2, 0.6 - (i % 2) * 0.1, y - 6.1 + Math.sin(a) * 0.2), '#bfe8f7'); } wall(cx + 2.35, cx + 4.35, y - 7.1, y - 5.1);
    for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, z = y - 0.5 - i * 0.55, len = 5 + (i * 7) % 6; for (let k = 0; k < len; k++) for (const e of [-1, 0, 1]) q(at(ball(0.115 - k * 0.006, 7, 5).scale(0.5, 0.8, 1), cx + s * (4.57 - (k ? 0 : 0.03)), 2.36 - k * 0.15 - Math.abs(e) * 0.05, z + e * (0.17 - k * 0.012) + Math.sin(k * 1.7 + i) * 0.05), ['#4f8f3a', '#69a844', '#3f7a32'][(k + e + i + 3) % 3]); if (i % 3 !== 1) for (let k = 0; k < 3; k++) q(at(ball(0.05, 6, 5), cx + s * 4.49, 2.2 - k * 0.27, z + (k - 1) * 0.12), i % 2 ? '#e0457b' : '#fff0f4'); }
    for (let i = 0; i < 9; i++) { const x = cx - 3.4 + i * 0.32; q(at(cyl(0.012, 0.012, 0.3, 5), x, 0.15, y - YD + 0.45), '#3f8f3a'); q(at(ball(0.085, 9, 7).scale(1, 0.7, 1), x, 0.33, y - YD + 0.45), ['#e5484d', '#f5b83d', '#ffffff', '#d96bb0'][i % 4]); }
    K.w(2.3, 0.1, 1.6, cx - 1.7, 0.42, y - 7.5, '#b5793f'); for (const a of [-1.05, 1.05]) for (const b of [-0.7, 0.7]) K.w(0.09, 0.42, 0.09, cx - 1.7 + a, 0.2, y - 7.5 + b, '#7a4c26'); rug(add, 2.15, 1.45, 6, 4, cx - 1.7, y - 7.5, 0.478); for (const a of [-0.8, 0, 0.8]) K.p(at(soft(0.5, 0.3, 0.16, 0.06), cx - 1.7 + a, 0.64, y - 8.15), a ? '#1f6f6b' : '#a3242f'); wall(cx - 2.9, cx - 0.5, y - 8.4, y - 6.65);
  }
  if (has('tannur')) {
    const x = cx + 3.6, z = y - 3.7; Q.push(part(at(lathe([[0.62, 0], [0.6, 0.3], [0.5, 0.62], [0.36, 0.78], [0.3, 0.76], [0.42, 0.5], [0.45, 0.1], [0, 0.08]], 24), x, 0, z), '#b8713f'), part(at(cyl(0.4, 0.4, 0.02, 18), x, 0.16, z), '#ff8a2a'), part(at(ball(0.16, 8, 6), x + 0.1, 0.18, z), '#ffd23f')); K.w(0.7, 0.06, 0.5, x - 0.95, 0.5, z - 0.1, '#b5793f'); for (const a of [-0.3, 0.3]) K.w(0.06, 0.5, 0.4, x - 0.95 + a, 0.24, z - 0.1, '#8a5a30'); if (S.home.bread === S.day) for (let i = 0; i < 4; i++) K.p(at(cyl(0.2, 0.2, 0.018, 18), x - 0.95 + (i % 2) * 0.03, 0.54 + i * 0.02, z - 0.1), '#e0b070'); wall(x - 1.35, x + 0.65, z - 0.6, z + 0.6); hit(box(2.2, 1.3, 1.4), x - 0.3, 0.6, z, { type: 'tannur' });
  }
  if (Q.length) add(mesh(merge(Q), A.outMat)); { const o = new THREE.Group(); K.into(o); add(o); }
}
function plant(q, x, z, st, r, i) {
  if (!st) { q(at(ball(0.05, 7, 5).scale(1, 0.5, 1), x, 0.23, z), '#a87a50'); return; } const h = [0, 0.16, 0.36, 0.56][st];
  q(at(cyl(0.012, 0.018, h, 5), x, 0.2 + h / 2, z), '#4d8a34'); for (let k = 0; k < st * 3; k++) { const a = k * 2.4 + i; q(at(ball(0.07 + st * 0.012, 8, 6).scale(1.2, 0.55, 1), x + Math.cos(a) * 0.1 * st * 0.55, 0.24 + h * (0.35 + (k % 4) * 0.2), z + Math.sin(a) * 0.1 * st * 0.55), k % 2 ? '#5aa53c' : '#79c04c'); }
  if (st === 3) for (let k = 0; k < 4; k++) { const a = k * 1.7 + i; r ? q(at(new THREE.CapsuleGeometry(0.03, 0.13, 3, 8), x + Math.cos(a) * 0.15, 0.36 + (k % 3) * 0.13, z + Math.sin(a) * 0.15), '#3f7f35') : q(at(ball(0.062, 10, 8), x + Math.cos(a) * 0.15, 0.36 + (k % 3) * 0.14, z + Math.sin(a) * 0.15), '#d3301f'); }
}
function pomegranate(q, x, z) { q(at(cyl(0.07, 0.13, 1.5, 9), x, 0.75, z), '#7d5636'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.5 : 0; q(at(ball(0.48 + (i % 3) * 0.1, 12, 9), x + Math.cos(a) * r, 1.85 + (i % 4) * 0.25, z + Math.sin(a) * r), ['#58a03a', '#6fb53f', '#4a8f34'][i % 3]); } for (let i = 0; i < 11; i++) { const a = i * 2.1, y = 1.6 + (i % 5) * 0.24; q(at(ball(0.085, 9, 7), x + Math.cos(a) * 0.95, y, z + Math.sin(a) * 0.95), '#c8283a'); q(at(cyl(0.02, 0.035, 0.05, 6), x + Math.cos(a) * 0.95, y - 0.1, z + Math.sin(a) * 0.95), '#8a2a24'); } }

// ───────── منداڵەکان ─────────
export const kids = [];
export const SONS = ['ئەحمەد', 'یوسف'];
let ballM = null, play = null, guestP = null;
const hitFor = (g, type, r = 0.42, y = 0.6) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); h.position.y = y / g.scale.y; h.userData = { type }; g.add(h); W.things.push(h); return h; };
const place = i => { const n = P0.nodes[1 + i]; return { x: n[0], z: n[1], at: 1 + i, to: 1 + i, path: null, wait: rand(0.5, 3) }; };
function makeKids() {
  for (const i of [0, 1]) { const o = barefoot(person('son' + i)), c = { i, o, rot: 0, face: 0, ...place(i) }; W.scene.add(o.g); hitFor(o.g, 'son' + i); kids.push(c); }
  ballM = new THREE.Mesh(merge([part(ball(0.11, 16, 12), '#ffffff'), ...Array.from({ length: 8 }, (_, i) => part(at(ball(0.04, 8, 6), Math.cos(i * 2.4) * 0.085, ((i * 0.7) % 1.4 - 0.7) * 0.1, Math.sin(i * 2.4) * 0.085), '#1d1d20'))]), A.outMat); ballM.castShadow = true; W.scene.add(ballM);
}
/** منداڵێک بەرەو یاریزان دێت (کاتێک باوکیان دەگاتە ماڵ) */
export function greetHome() { if (!kids.length) return; play = null; const n = P0.nodes; kids.forEach((c, i) => Object.assign(c, { x: n[5][0] + i * 0.3, z: n[5][1] - i * 0.7, at: 5, to: 3, wait: 0, run: 1.7 })); }
export function updateHome(dt, me, busy) {
  if (!P0) return; if (!kids.length) makeKids();
  if (upG) { const u = me.x - P0.cx, v = me.z + OUT; upG.visible = me.fl === 2 || (!me.fl && !!RAMPS.home && u > -5 && u < 1.3 && v < -3.6 && v > -8.5) || (me.fl === 3 && u > 0.4 && v < -8); }
  const near = Math.abs(me.x - P0.cx) < 15 && me.z < 6 && (!me.fl || (me.fl === 2 && RAMPS.home?.k(me.x, me.z) >= 0)), talk = busy;
  for (const c of kids) c.o.g.visible = near; ballM.visible = near && has('garden'); if (guestP) { guestP.g.visible = near; pray(guestP, 'sit', dt); } if (!near) return;
  if (play) { play.t -= dt; play.k += dt * 0.85; if (play.k > 1) { play.k = 0; play.d = 1 - play.d; if (Math.hypot(me.x - P0.ball[0][0], me.z - P0.ball[0][1]) < 7 && !talk) sfx.place(); } if (play.t < 0) play = null; }
  for (const c of kids) {
    let mv = false; const sp = c.run || 1.15;
    if (talk) { c.face = Math.atan2(me.x - c.x, me.z - c.z); }
    else if (play) { const p = P0.ball[c.i], dx = p[0] - c.x, dz = p[1] - c.z, d = Math.hypot(dx, dz); if (d > 0.08) { c.x += dx / d * Math.min(d, 1.8 * dt); c.z += dz / d * Math.min(d, 1.8 * dt); c.face = Math.atan2(dx, dz); mv = true; } else c.face = Math.atan2(P0.ball[1 - c.i][0] - c.x, P0.ball[1 - c.i][1] - c.z); }
    else if (c.at !== c.to) {
      const n = P0.nodes[c.at + Math.sign(c.to - c.at)], off = c.i ? 0.22 : -0.22, dx = n[0] + off - c.x, dz = n[1] - c.z, d = Math.hypot(dx, dz), st = sp * dt, md = Math.hypot(me.x - c.x, me.z - c.z);
      if (md < 1.5 && c.run) { c.to = c.at; c.wait = 6; c.run = 0; c.face = Math.atan2(me.x - c.x, me.z - c.z); }
      else if (d <= st) { c.x = n[0] + off; c.z = n[1]; c.at += Math.sign(c.to - c.at); if (c.at === c.to) { c.wait = rand(2, 7); c.run = 0; c.face = Math.atan2(me.x - c.x, me.z - c.z); } } else { c.x += dx / d * st; c.z += dz / d * st; c.face = Math.atan2(dx, dz); mv = true; }
    } else if ((c.wait -= dt) < 0) {
      const L = P0.nodes.length; if (c.at >= L - 3 && kids[1 - c.i].at >= L - 3 && kids[1 - c.i].at === kids[1 - c.i].to && has('garden')) { play = { t: 16, k: 0, d: 0 }; c.wait = 2; } else { c.to = Math.random() < (has('garden') ? 0.6 : 0.3) ? L - 1 - Math.floor(Math.random() * 3) : [0, 1, 3, 5][Math.floor(Math.random() * 4)]; c.wait = 3; }
    }
    let a = c.face - c.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); c.rot += a * Math.min(1, dt * 8); animate(c.o, dt, c.x, c.z, c.rot, mv, sp * 1.5, { reach: 0 }); if (play && play.k < 0.2 && play.d !== c.i && c.o.legR) c.o.legR.rotation.x = -Math.sin(play.k / 0.2 * Math.PI) * 0.8;
    if (c.bubble && (c.bubbleT -= dt) <= 0) { c.o.g.remove(c.bubble); c.bubble = null; }
  }
  if (ballM.visible) { if (play) { const [a, b] = play.d ? [P0.ball[0], P0.ball[1]] : [P0.ball[1], P0.ball[0]], k = play.k; ballM.position.set(a[0] + (b[0] - a[0]) * k, 0.11 + Math.sin(k * Math.PI) * 0.75, a[1] + (b[1] - a[1]) * k); ballM.rotation.x += dt * 9; } else ballM.position.set(P0.cx + 0.2, 0.11, P0.y - 5.2); }
}

// ───────── میوان ─────────
export function setGuest(kind) {
  if (guestP) { W.scene.remove(guestP.g); W.things.splice(W.things.indexOf(guestP.hit), 1); guestP = null; } if (!kind || !P0) return;
  const o = barefoot(person(kind)); o.g.position.set(P0.guest.x, 0.06, P0.guest.z); o.g.rotation.y = 0; W.scene.add(o.g); o.hit = hitFor(o.g, 'guest', 0.6, 0.6); guestP = o; for (let i = 0; i < 30; i++) pray(o, 'sit', 0.1);
}
export const guestSpot = () => guestP && { x: guestP.g.position.x, z: guestP.g.position.z, y: 1.6 };
export const kidSpot = i => ({ x: kids[i].x, z: kids[i].z, y: 1.65 });
/** منداڵەکە ڕووی لە یاریزان دەکات و کەمێک دوور دەوەستێت */
export function faceKid(i, me) { const c = kids[i]; play = null; c.to = c.at; c.wait = 5; c.run = 0; c.rot = c.face = Math.atan2(me.x - c.x, me.z - c.z); return c; }
