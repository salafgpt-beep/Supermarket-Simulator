// ───────── ماڵ: ژوورەکان، حەوشە، باخچە، مریشک و منداڵەکان (تەنها بەشی بینین) ─────────
import { NB } from './rahim.js';
import { buildDeco } from './deco.js';
import { buildFarm } from './farm.js';
import * as THREE from '../vendor/three.module.min.js';
import { S, feast } from './state.js';
import { t } from './i18n.js';
import { rand, pick } from './data.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture, fitText } from './assets.js';
import { T, tint, kilimTexture } from './textures.js';
import { W, kit, mesh, wall, hit, roomShell, lampAt, board, doorAt } from './world.js';
import { person, barefoot, animate, pray } from './people.js';
import { sfx } from './audio.js';

const has = k => !!S.home.items[k];
let P0 = null;                    // شوێنەکانی ماڵ بۆ جووڵەی منداڵ و مریشک
const rug = (add, a, b, c, r, x, z, y = 0.014) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: kilimTexture(c, r), roughness: 0.97 })); m.receiveShadow = true; add(m, x, y, z); };

export function home(add, hw) {
  const big = has('big'), cx = -hw - 5.1 - NB, w = 9.6, wing = big && has('wing'), d = wing ? 13.6 : big ? 9.4 : 6, h = 3, bx = cx + 1.35;
  W.home = { x: cx, door: { x: cx, z: 0.6 }, bed: { x: cx + 3.1, z: -4.6 }, table: { x: cx - 1.6, z: -3.6 }, jar: { x: cx - 4, z: -1.2 }, w, d, back: { x: bx, z: -d - 0.4 } };
  W.zones.push([cx - w / 2, cx + w / 2, -d - 9.6, 0]);
  roomShell(add, { cx, w, d, h, outer: '#ecd6ab', inner: has('diwan') ? '#fdeed0' : '#fbf3e2', top: 6.2, back: bx });
  add(mesh(tint(new THREE.PlaneGeometry(w - 0.3, d + 0.4).rotateX(-Math.PI / 2), '#b58a5c', 'grain'), T.wood, false), cx, 0.004, -d / 2 - 0.35);
  rug(add, 3.9, 2.9, 8, 6, cx - 1.6, -3.6); rug(add, 1.2, 2.1, 3, 5, cx + 1.35, -3);
  const K = kit(), { bed, table, jar } = W.home;
  const C1 = has('diwan') ? '#1f6f6b' : '#a3242f', C2 = has('diwan') ? '#dd8a2c' : '#1c2f55';
  for (const [x, z, a, b] of [[-3.55, -3.6, 0.55, 2.7], [-1.6, -5.45, 3.2, 0.55]]) { K.p(at(soft(a, 0.17, b, 0.06), cx + x, 0.1, z), C1); K.p(at(soft(a > b ? b : 0.2, 0.42, a > b ? 0.2 : b, 0.07).scale(a > b ? a / b : 1, 1, 1), cx + x - (a > b ? 0 : 0.28), 0.34, z - (a > b ? 0.3 : 0)), C2); }      // دۆشەک و پشتی
  K.p(at(cyl(0.72, 0.72, 0.02, 28), table.x, 0.03, table.z), '#f1e2c2'); K.p(at(lathe([[0, 0], [0.24, 0], [0.3, 0.05], [0.28, 0.05], [0.22, 0.02], [0, 0.02]], 22), table.x, 0.045, table.z), '#c98a35'); K.p(at(ball(0.22, 16, 8).scale(1, 0.42, 1), table.x, 0.07, table.z), '#fbf5e6');      // قاپی برنج
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5, x = table.x + Math.cos(a) * 0.5, z = table.z + Math.sin(a) * 0.5; K.p(at(lathe([[0, 0], [0.07, 0], [0.12, 0.05], [0.11, 0.05], [0.06, 0.012], [0, 0.012]], 14), x, 0.042, z), '#fff6e6'); K.p(at(cyl(0.09, 0.09, 0.012, 14), x, 0.075, z), ['#b3401f', '#f8f4ea', '#6b8f3a', '#b3401f'][i]); } for (let i = 0; i < 3; i++) K.p(at(cyl(0.14, 0.14, 0.012, 16), table.x + 0.36, 0.05 + i * 0.013, table.z - 0.34), '#d9a864');
  K.p(at(lathe([[0, 0], [0.14, 0], [0.27, 0.26], [0.28, 0.48], [0.14, 0.74], [0.13, 0.82], [0.17, 0.86], [0, 0.8]], 20), jar.x, 0.28, jar.z), '#b5683c'); K.w(0.62, 0.26, 0.62, jar.x, 0.14, jar.z, '#8a5a30'); K.p(at(cyl(0.05, 0.04, 0.09, 12), jar.x + 0.2, 0.32, jar.z + 0.2), '#c98a35');
  bedFor(K, bed.x, bed.z, 1.5, 2.15, '#1f6f6b'); wall(bed.x - 0.75, bed.x + 0.75, bed.z - 1.1, bed.z + 1.05);
  { const X = cx + w / 2 - 0.42, z = -1.95; K.w(0.42, 1.7, 1.3, X, 0.85, z, '#a87040'); for (const s of [-0.32, 0.32]) K.wg(at(box(0.04, 0.3, 0.3).rotateX(Math.PI / 4), X - 0.22, 1, z + s), '#d9ab4c'); wall(X - 0.24, X + 0.24, z - 0.68, z + 0.68); }
  if (has('diwan')) diwan(add, K, cx);
  if (has('books')) books(K, cx);
  if (big) secondRoom(add, K, cx, bx, 9.4); if (wing) { const z = -9.72, G = [], pl = (a, b, y0, y1) => G.push(tint(at(box(b - a, y1 - y0, 0.16), (a + b) / 2, (y0 + y1) / 2, z), '#fbf3e2')); pl(cx - 4.7, bx - 0.75, 0, 3); pl(bx + 0.75, cx + 4.7, 0, 3); pl(bx - 0.75, bx + 0.75, 2.25, 3); add(mesh(merge(G), T.plaster, false)); wall(cx - 4.8, bx - 0.75, z - 0.12, z + 0.12); wall(bx + 0.75, cx + 4.8, z - 0.12, z + 0.12); for (const s of [-1, 1]) K.w(0.09, 2.25, 0.24, bx + s * 0.75, 1.12, z, '#7a4c26'); K.w(1.6, 0.1, 0.24, bx, 2.28, z, '#7a4c26'); lampAt(add, cx - 2.2, 2.25, -11.8); lampAt(add, cx + 2.4, 2.25, -11.8); }
  { const g = new THREE.Group(); K.into(g); add(g); } lampAt(add, cx - 1.6, 2.25, -3.4); lampAt(add, cx + 2.6, 2.25, -3.2); if (big) { lampAt(add, cx - 2.2, 2.25, -8); lampAt(add, cx + 2.8, 2.25, -8); }
  wall(jar.x - 0.35, jar.x + 0.35, jar.z - 0.35, jar.z + 0.35); wall(cx - 4.7, cx - 3.25, -5, -2.2); wall(cx - 3.3, cx + 0.05, -6, -5.1); wall(table.x - 0.55, table.x + 0.55, table.z - 0.55, table.z + 0.55);
  hit(box(1.7, 1.3, 2.3), bed.x, 0.5, bed.z, { type: 'bed' }); hit(cyl(0.85, 0.85, 0.6, 12), table.x, 0.25, table.z, { type: 'meal' }); hit(box(0.8, 1.4, 0.8), jar.x, 0.7, jar.z, { type: 'jar' });
  doorAt(add, { key: 'home', x: cx, z: -0.14, w: 1.38, color: '#a3542f' }); doorAt(add, { key: 'yard', x: bx, z: -d - 0.38, w: 1.14, h: 2.06, color: '#8a6a34' });
  board(add, 'ماڵەوە', cx, 2.62, 0.02, 1.5);
  yard(add, cx, bx, -d - 0.5); buildFarm(); buildDeco(add);
  // ڕێگای منداڵەکان: زنجیرەیەک لە خاڵ لە پێشەوە تا حەوشە
  const y = -d - 0.5; P0 = { cx, y, nodes: [[cx - 2.9, -1.5], [cx - 0.3, -1.6], [cx + 1.3, -1.8], [cx + 1.35, -3.6], [bx, -5.2], ...(big ? [[bx, -7.1], [cx - 1.3, -8.3], [bx, -8.7]] : []), ...(wing ? [[bx, -10.6], [cx - 1, -11.8], [bx, -12.8]] : []), [bx, y + 0.1], [bx, y - 0.8], [cx + 0.5, y - 3.9], [cx - 1.3, y - 4.9], [cx + 1.3, y - 5.6]], room: 4, ball: [[cx - 1.5, y - 4.7], [cx + 1.1, y - 5.6]] };
  for (const c of kids) Object.assign(c, place(c.i));
}
function bedFor(K, x, z, w, l, c) { K.w(w, 0.22, l, x, 0.13, z, '#8a5a30'); K.p(at(soft(w - 0.08, 0.2, l - 0.09, 0.07), x, 0.32, z), '#f7f0e0'); K.p(at(soft(w - 0.04, 0.12, l * 0.65, 0.05), x, 0.43, z + l * 0.158), c); K.p(at(soft(w * 0.41, 0.13, 0.36, 0.06), x, 0.47, z - l * 0.353), '#ffffff'); K.w(w, 0.7, 0.07, x, 0.4, z - l / 2, '#8a5a30'); }
/** دیوەخان: بەڕەی دیوار، پەردە، سەماوەر و پشتیی زیاتر */
function diwan(add, K, cx) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.25), new THREE.MeshStandardMaterial({ map: kilimTexture(9, 4), roughness: 0.97 })); m.rotation.y = Math.PI / 2; add(m, cx - 4.55, 1.78, -3.6); K.wg(at(cyl(0.028, 0.028, 2.8, 8).rotateX(Math.PI / 2), cx - 4.52, 2.43, -3.6), '#7a4c26');
  K.p(at(soft(2.2, 0.17, 0.55, 0.06), cx - 1.5, 0.1, -1.35 - 0.35), '#1f6f6b'); for (const x of [-2.2, -0.85]) K.p(at(ball(0.2, 14, 10).scale(1.5, 0.8, 0.8), cx + x, 0.3, -1.6), '#dd8a2c');
  K.w(0.5, 0.42, 0.5, cx - 3.6, 0.21, -5.4, '#8a5a30'); K.p(at(lathe([[0, 0], [0.13, 0], [0.09, 0.09], [0.17, 0.2], [0.18, 0.36], [0.13, 0.5], [0.09, 0.54], [0.1, 0.58], [0, 0.6]], 20), cx - 3.6, 0.42, -5.4), '#d9a24a'); K.p(at(cyl(0.015, 0.015, 0.12, 6).rotateX(1.3), cx - 3.6, 0.6, -5.2), '#b77c33');
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) K.p(at(cyl(0.045, 0.06, 2, 8), cx - 4.5, 1.55, -3.6 + s * (1.5 + i * 0.075)), i % 2 ? '#b3402f' : '#c95842');
}
/** کتێبخانە و مێزی خوێندن */
function books(K, cx) {
  const x = cx + 2.7, z = -0.55; K.w(1.8, 2, 0.05, x, 1, z + 0.17, '#a87040'); for (const s of [-0.9, 0.9]) K.w(0.05, 2, 0.34, x + s, 1, z, '#8a5a30'); for (let j = 0; j < 5; j++) { K.w(1.8, 0.04, 0.34, x, 0.06 + j * 0.47, z, '#c98d55'); if (j < 4) for (let i = 0; i < 15; i++) if ((i * 7 + j * 3) % 11) K.q(0.085, 0.28 + ((i * 5 + j) % 4) * 0.025, 0.22, x - 0.78 + i * 0.111, 0.23 + j * 0.47 + ((i * 5 + j) % 4) * 0.0125, z - 0.02, ['#1f4f4a', '#7a2433', '#8a6a24', '#2f4f8a', '#4d6b3a'][(i + j * 2) % 5]); }
  wall(x - 0.95, x + 0.95, z - 0.2, 0);
  for (const s of [-1, 1]) K.wg(at(box(0.36, 0.03, 0.26).rotateX(s * 0.5), cx - 0.6, 0.42, -1.45 + s * 0.09), '#b5793f'); K.q(0.3, 0.03, 0.2, cx - 0.6, 0.5, -1.45, '#fdf8ea'); K.w(0.05, 0.4, 0.2, cx - 0.6, 0.2, -1.45, '#8a5a30');      // ڕەحلە
}
/** بەشی نوێی ماڵ: ژووری منداڵان و چێشتخانە */
function secondRoom(add, K, cx, bx, d) {
  const z = -6.35, G = [], pl = (a, b, y0, y1) => G.push(tint(at(box(b - a, y1 - y0, 0.16), (a + b) / 2, (y0 + y1) / 2, z), '#fbf3e2')); pl(cx - 4.7, bx - 0.75, 0, 3); pl(bx + 0.75, cx + 4.7, 0, 3); pl(bx - 0.75, bx + 0.75, 2.25, 3); add(mesh(merge(G), T.plaster, false)); wall(cx - 4.8, bx - 0.75, z - 0.12, z + 0.12); wall(bx + 0.75, cx + 4.8, z - 0.12, z + 0.12);
  for (const s of [-1, 1]) K.w(0.09, 2.25, 0.24, bx + s * 0.75, 1.12, z, '#7a4c26'); K.w(1.6, 0.1, 0.24, bx, 2.28, z, '#7a4c26'); { const G2 = []; G2.push(tint(at(box(0.14, 3, 1.1), cx + 2.25, 1.5, -d + 0.3), '#fbf3e2')); add(mesh(merge(G2), T.plaster, false)); wall(cx + 2.1, cx + 2.4, -d - 0.2, -d + 0.85); }
  if (has('kids')) {
    bedFor(K, cx - 4.05, -7.75, 0.95, 1.8, '#e2a93b'); bedFor(K, cx - 2.7, -8.6, 0.95, 1.6, '#d9573f'); wall(cx - 4.6, cx - 3.55, -8.7, -6.8); wall(cx - 3.2, cx - 2.2, -9.5, -7.75); rug(add, 1.7, 1.2, 4, 3, cx - 1.1, -7.5);
    K.w(1.2, 0.5, 0.5, cx - 1.1, 0.25, -d + 0.05, '#4a86c5'); K.w(1.26, 0.05, 0.56, cx - 1.1, 0.52, -d + 0.05, '#c98d55'); for (let i = 0; i < 4; i++) K.p(at(soft(0.16, 0.16, 0.16, 0.02), cx - 1.5 + i * 0.27, 0.63 + (i === 1 ? 0.16 : 0), -d + 0.05), ['#d9342b', '#f0c75e', '#5fa04e', '#2f86d1'][i]); wall(cx - 1.8, cx - 0.4, -d - 0.3, -d + 0.35);
    K.p(at(soft(0.32, 0.13, 0.18, 0.04), cx - 0.8, 0.12, -7.3), '#d9342b'); K.p(at(soft(0.17, 0.1, 0.16, 0.03), cx - 0.82, 0.22, -7.3), '#fff6e6'); for (const a of [-0.1, 0.1]) for (const b of [-0.08, 0.08]) K.p(at(cyl(0.035, 0.035, 0.03, 10).rotateX(Math.PI / 2), cx - 0.8 + a, 0.045, -7.3 + b), '#26262b');
    const [c, g] = canvas(420, 250); g.fillStyle = '#fdf8ea'; g.fillRect(0, 0, 420, 250); g.strokeStyle = '#2f86d1'; g.lineWidth = 10; g.strokeRect(8, 8, 404, 234); g.fillStyle = '#d9342b'; fitText(g, t('ئەحمەد و یوسف'), 210, 90, 360, 66); g.fillStyle = '#5fa04e'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(60 + i * 60, 185, 18, 0, 7); g.fillStyle = ['#f0c75e', '#5fa04e', '#2f86d1', '#d9573f', '#8a4fd0', '#f09a2e'][i]; g.fill(); } add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.71), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.8 })), cx - 1.1, 1.75, -d - 0.22);
  }
  if (has('kitchen')) {
    const x = cx + w0(1) - 0.45; K.q(0.62, 0.84, 2.4, x, 0.42, -7.9, '#e9dcc0'); K.w(0.68, 0.06, 2.46, x, 0.87, -7.9, '#8a5a30'); K.q(0.6, 0.03, 0.62, x, 0.915, -8.5, '#2b2d33'); for (const [a, b] of [[-0.14, -8.66], [0.14, -8.66], [-0.14, -8.36], [0.14, -8.36]]) K.p(at(new THREE.TorusGeometry(0.08, 0.012, 6, 16).rotateX(Math.PI / 2), x + a, 0.94, b), '#8d9296');
    K.p(at(lathe([[0, 0], [0.17, 0], [0.19, 0.2], [0.2, 0.21], [0, 0.22]], 18), x - 0.02, 0.95, -8.5), '#c98a35'); K.p(at(lathe([[0, 0], [0.12, 0], [0.13, 0.14], [0.05, 0.2], [0, 0.22]], 16), x, 0.9, -7.7), '#a3242f'); K.q(0.4, 0.03, 0.5, x, 0.905, -7.15, '#b9c4c8'); K.q(0.32, 0.05, 0.42, x, 0.885, -7.15, '#7d8a90'); K.p(at(cyl(0.015, 0.015, 0.24, 8), x + 0.2, 1.02, -7.15), '#c9d0d3');
    for (const y of [1.5, 1.95]) { K.w(0.3, 0.04, 2.2, x + 0.15, y, -7.9, '#8a5a30'); for (let i = 0; i < 8; i++) K.p(at(i % 3 ? cyl(0.075, 0.06, 0.17, 12) : lathe([[0, 0], [0.09, 0], [0.12, 0.12], [0.06, 0.19], [0, 0.2]], 14), x + 0.13, y + (i % 3 ? 0.105 : 0.02), -8.8 + i * 0.26), ['#1f6f6b', '#e2a93b', '#f7f0e0', '#a3242f'][i % 4]); } wall(x - 0.36, x + 0.4, -9.2, -6.6);
  }
}
const w0 = s => s * 4.6;

// ───────── حەوشە ─────────
const YD = 8.8;
function yard(add, cx, bx, y) {
  const Q = [], K = kit(), N = [], g = has('garden'), sw = (a, b, c, x, h, z) => N.push(tint(at(box(a, b, c), x, h, z), '#ead2a4'));
  add(mesh(tint(new THREE.PlaneGeometry(9.5, YD + 0.2).rotateX(-Math.PI / 2), '#ffffff'), new THREE.MeshStandardMaterial({ color: g ? '#6f9c40' : '#b89c6c', roughness: 1 }), false), cx, 0.0, y - YD / 2);
  for (const s of [-1, 1]) { sw(0.24, 2.3, YD + 0.3, cx + s * 4.72, 1.15, y - YD / 2); wall(cx + s * 4.72 - 0.15, cx + s * 4.72 + 0.15, y - YD - 0.3, y); } { sw(9.6, 2.3, 0.24, cx, 1.15, y - YD); wall(cx - 4.9, cx + 4.9, y - YD - 0.3, y - YD + 0.15); sw(9.7, 0.1, 0.34, cx, 2.33, y - YD); } for (const s of [-1, 1]) sw(0.34, 0.1, YD + 0.3, cx + s * 4.72, 2.33, y - YD / 2);
  add(mesh(merge(N), T.stoneOut));
  const pv = []; for (let i = 0; i < 9; i++) pv.push(tint(at(cyl(0.42, 0.42, 0.04, 9).rotateY(i).scale(1 + (i % 3) * 0.12, 1, 0.8), bx + ((i * 7) % 3 - 1) * 0.09, 0.012, y - 0.45 - i * 0.86), '#e6d8c0')); add(mesh(merge(pv), T.pave, false));
  const B = (a, b, c, x, h, z, col) => Q.push(part(at(box(a, b, c), x, h, z), col)), q = (ge, col) => Q.push(part(ge, col));
  if (!g) { for (let i = 0; i < 22; i++) { const x = cx - 4.2 + ((i * 53) % 84) / 10, z = y - 1 - ((i * 37) % 72) / 10; if (Math.abs(x - bx) < 0.7) continue; for (let k = 0; k < 3; k++) q(at(new THREE.ConeGeometry(0.03, 0.24 + (i % 3) * 0.07, 4).rotateZ((k - 1) * 0.35), x + (k - 1) * 0.06, 0.12, z), '#a5924e'); } for (let i = 0; i < 6; i++) q(at(ball(0.13 + (i % 3) * 0.05, 8, 6).scale(1.2, 0.7, 1), cx - 3.9 + i * 0.32, 0.07, y - 7.8 + (i % 2) * 0.3), '#a89a83'); }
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
export function greetHome() { if (!kids.length) return; play = null; const n = P0.nodes; kids.forEach((c, i) => Object.assign(c, { x: n[3][0] + i * 0.3, z: n[3][1] - i * 0.7, at: 3, to: 1, wait: 0, run: 1.7 })); }
export function updateHome(dt, me, busy) {
  if (!P0) return; if (!kids.length) makeKids();
  const near = Math.abs(me.x - P0.cx) < 15 && me.z < 6, talk = busy;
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
      const L = P0.nodes.length; if (c.at >= L - 3 && kids[1 - c.i].at >= L - 3 && kids[1 - c.i].at === kids[1 - c.i].to && has('garden')) { play = { t: 16, k: 0, d: 0 }; c.wait = 2; } else { c.to = Math.random() < (has('garden') ? 0.6 : 0.3) ? L - 1 - Math.floor(Math.random() * 3) : Math.floor(Math.random() * (L - 4)); c.wait = 3; }
    }
    let a = c.face - c.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); c.rot += a * Math.min(1, dt * 8); animate(c.o, dt, c.x, c.z, c.rot, mv, sp * 1.5, { reach: 0 }); if (play && play.k < 0.2 && play.d !== c.i && c.o.legR) c.o.legR.rotation.x = -Math.sin(play.k / 0.2 * Math.PI) * 0.8;
    if (c.bubble && (c.bubbleT -= dt) <= 0) { c.o.g.remove(c.bubble); c.bubble = null; }
  }
  if (ballM.visible) { if (play) { const [a, b] = play.d ? [P0.ball[0], P0.ball[1]] : [P0.ball[1], P0.ball[0]], k = play.k; ballM.position.set(a[0] + (b[0] - a[0]) * k, 0.11 + Math.sin(k * Math.PI) * 0.75, a[1] + (b[1] - a[1]) * k); ballM.rotation.x += dt * 9; } else ballM.position.set(P0.cx + 0.2, 0.11, P0.y - 5.2); }
}

// ───────── میوان ─────────
export function setGuest(kind) {
  if (guestP) { W.scene.remove(guestP.g); W.things.splice(W.things.indexOf(guestP.hit), 1); guestP = null; } if (!kind || !P0) return;
  const o = barefoot(person(kind)); o.g.position.set(P0.cx - 1.6, 0.06, -4.95); o.g.rotation.y = 0; W.scene.add(o.g); o.hit = hitFor(o.g, 'guest', 0.6, 0.6); guestP = o; for (let i = 0; i < 30; i++) pray(o, 'sit', 0.1);
}
export const guestSpot = () => guestP && { x: guestP.g.position.x, z: guestP.g.position.z, y: 1.6 };
export const kidSpot = i => ({ x: kids[i].x, z: kids[i].z, y: 1.65 });
/** منداڵەکە ڕووی لە یاریزان دەکات و کەمێک دوور دەوەستێت */
export function faceKid(i, me) { const c = kids[i]; play = null; c.to = c.at; c.wait = 5; c.run = 0; c.rot = c.face = Math.atan2(me.x - c.x, me.z - c.z); return c; }
