// ───────── دەوروبەری شار: شەقام و خانوو تا ئاسۆ، سنووری ڕۆیشتن، و باخ و پەرژینی دراوسێکان ─────────
import * as THREE from '../vendor/three.module.min.js';
import { tier } from './look.js';
import { part, at, box, cyl, ball, merge, A, canvas, texture, fitText } from './assets.js';
import { T, tint } from './textures.js';
import { W, mesh, tree } from './world.js';
import { cityWalls } from './street.js';
import { sheep } from './drive.js';
import { cowModel, henModel } from './farm.js';
import { person, animate } from './people.js';
import { me } from './player.js';
import { gaps, tickCity, lift, bendAll, flats, kerb, endX, warp } from './city.js';
import { rand } from './data.js';
import { t } from './i18n.js';
import { ui } from './ui.js';

const R = i => { const v = Math.sin(i * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); }, FAR = 318, STONE = ['#f1e0bd', '#e9d3a6', '#f4e8d0', '#e3cda4', '#efd9c0'], TRIM = '#b39a70', FR = ['#1f6f68', '#8f4a32', '#2d5b8c', '#7a5228'];
const pl = (w, h, x, y, z, f) => at(new THREE.PlaneGeometry(w, h).rotateY(f > 0 ? 0 : Math.PI), x, y, z);
/** خانوویەکی سووک: fine = ئەوانەی لە نزیکەوە دەبینرێن */
function home(P, x, z, w, h, f, i, fine) {
  const q = (g, c) => P.push(part(g, c)), front = z + f * 3, c = STONE[i % 5], fr = FR[i % 4]; (P.walls ??= []).push(lift(tint(at(box(w, h + 0.5, 6), x, (h + 0.5) / 2, z), c), 1.2)); q(at(box(w + 0.3, 0.14, 6.3), x, h, z), TRIM); q(at(box(w + 0.16, 0.1, 6.16), x, h + 0.52, z), TRIM); if (h > 5) q(at(box(w + 0.12, 0.13, 0.2), x, 3.2, front), '#d9c79e');
  const dx = x + (i % 2 ? 1 : -1) * w * 0.27; q(at(box(1.3, 2.3, 0.1), dx, 1.15, front), '#d8c497'); q(at(box(1.02, 2.1, 0.14), dx, 1.05, front), fr); const shop = i % 5 === 2, sx = x - (i % 2 ? 1 : -1) * w * 0.2;
  if (shop) { q(at(box(w * 0.46, 2.4, 0.1), sx, 1.2, front), '#6b421f'); q(pl(w * 0.42, 1.6, sx, 1.45, front + f * 0.07, f), '#7fb4cc'); q(at(box(w * 0.52, 0.06, 1.1).rotateX(f * 0.36), sx, 2.68, front + f * 0.5), fr); } else for (const k of [-0.8, 0.8]) { if (fine) q(at(box(1.05, 1.25, 0.08), sx + k, 1.75, front), fr); q(pl(0.85, 1.05, sx + k, 1.75, front + f * 0.06, f), '#8fc0d6'); }
  for (let y = 4.4; y < h - 0.6; y += 2.7) for (let k = -w / 2 + 1.2; k <= w / 2 - 1; k += 2.1) { if (fine) { q(at(box(1, 1.25, 0.08), x + k, y, front), fr); q(at(box(1.15, 0.08, 0.22), x + k, y - 0.67, front + f * 0.08), '#d9c79e'); } q(pl(0.8, 1.05, x + k, y, front + f * 0.06, f), '#8fc0d6'); }
  if (fine) { const bk = z - f * 3; for (let y = 1.8; y < h - 0.6; y += y < 2 ? 2.7 : 2.6) for (let k = -w / 2 + 1.7; k <= w / 2 - 1.4; k += 2.9) { q(at(box(0.92, 1.1, 0.08), x + k, y, bk), fr); q(pl(0.72, 0.9, x + k, y, bk - f * 0.06, -f), '#8fc0d6'); } q(at(cyl(0.05, 0.05, h, 6), x + w / 2 - 0.4, h / 2, bk - f * 0.08), '#c9ccc8'); }
  if (fine && h > 6 && i % 3 === 0) { q(at(box(2.6, 0.1, 0.95), x, 3.42, front + f * 0.46), '#8a5a30'); for (let k = 0; k < 8; k++) q(at(box(0.05, 0.7, 0.05), x - 1.22 + k * 0.348, 3.8, front + f * 0.9), '#7a4c26'); q(at(box(2.6, 0.06, 0.07), x, 4.16, front + f * 0.9), '#6b421f'); }
  q(at(cyl(0.5, 0.5, 1, fine ? 12 : 7), x - w * 0.28, h + 1.1, z), i % 2 ? '#c4cdd1' : '#a34a3e'); if (fine) q(at(box(0.8, 0.5, 0.3), x + w / 2 - 0.7, 3.7, front + f * 0.16), '#e4e4de');
}
const blob = (P, x, z, i) => { const s = 0.85 + R(i) * 0.4; P.push(part(at(cyl(0.1, 0.17, 1.7 * s, 6), x, 0.85 * s, z), '#77543a')); for (const [a, y, r] of [[0, 2.5, 1], [2.1, 2.1, 0.74], [4.2, 2.2, 0.7]]) P.push(part(at(new THREE.IcosahedronGeometry(r * s, 1).scale(1, 0.86, 1), x + Math.cos(a + i) * 0.5 * s, y * s, z + Math.sin(a + i) * 0.5 * s), ['#5d9c3a', '#6aa54a', '#4f8d3a'][i % 3])); };

let G = null, flock = [], folk = [], plots = null;
const flat = (x0, x1, z0, z1, y, m, c) => { const o = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), (x0 + x1) / 2, y, (z0 + z1) / 2), c), m); o.receiveShadow = true; G.add(o); };
/** شەقامێک بە هەردوو ڕیزی خانووەکانییەوە. n و s: لە کوێوە خانوو دەست پێدەکات */
function street(a, dir, [p0, r0, r1, p1], n, s, seed, y0 = -0.02) {
  let P = []; const flush = () => { if (!P.length) return; if (P.walls) G.add(bendAll(cityWalls(P))); G.add(bendAll(mesh(merge([...P]), A.outMat, false))); P = []; }; const e = dir * endX(y0 === -0.02 ? (r0 + r1) / 2 : 9.2, dir), Q = new THREE.Group(), X = (u, v) => [Math.min(u, v), Math.max(u, v)], [x0, x1] = X(a, e); for (let x = x0; x < x1 - 0.1; x += 40) flats(Q, [[x, Math.min(x1, x + 40), r0, r1]], y0, T.road, '#ffffff'); for (const [u, v, c] of [[p0, r0, r0], [r1, p1, r1]]) for (const [m, k] of gaps(x0 + (dir < 0 ? 7 : 0), x1 - (dir > 0 ? 7 : 0), u)) { for (let x = m; x < k - 0.1; x += 40) flats(Q, [[x, Math.min(k, x + 40), u, v]], 0.05, T.pave, '#e6dccb'); kerb(P, m, k, c, 0.14); }
  if (y0 !== -0.02) { const rp = new THREE.Mesh(tint(new THREE.PlaneGeometry(5, r1 - r0).rotateX(-Math.PI / 2).rotateZ(dir * 0.0172).translate(a - dir * 1.5, -0.075, (r0 + r1) / 2), '#ffffff'), T.road); rp.receiveShadow = true; G.add(rp); } for (let x = a + dir * 2; Math.abs(x) < 300; x += dir * 5) P.push(part(at(new THREE.PlaneGeometry(1.9, 0.14).rotateX(-Math.PI / 2), x, y0 + 0.025, (r0 + r1) / 2), '#f1ecdf'));
  for (const [from, z, f, k] of [[n, p0 - 3, 1, 0], [s, p1 + 3, -1, 1]]) { let x = from, i = seed + k * 40; while (Math.abs(x) < 297) { const w = 7.2 + R(i) * 2.4, near = tier() > 0 || Math.abs(x) < 126, h = [3.7, 6.3, 6.3, 6.3, 9][Math.floor(R(i + 7) * 5)]; { const o = x + dir * w / 2, q = gaps(o - w / 2 - 0.4, o + w / 2 + 0.4, f > 0 ? p0 : p1); if (q.length === 1 && q[0][1] - q[0][0] > w + 0.75) home(P, o, z, w, h + (i % 7 === 5 ? 3 : 0), f, i, near); } if (i % 6 === 5) flush(); if (i % 3 === 0 && Math.abs(x) < 300 && gaps(x - 1.2, x + 1.2, f > 0 ? p0 : p1)[0]?.[1] - gaps(x - 1.2, x + 1.2, f > 0 ? p0 : p1)[0]?.[0] > 2.3) blob(P, x - dir * 0.4, f > 0 ? p0 + 0.7 : p1 - 0.7, i); x += dir * (w + 0.35 + (i % 4 === 1 ? 2.2 : 0)); i++; } }
  flush(); G.add(bendAll(Q));
}
/** دەروازەی سنوور */
function sign(txt, w, h, x, y, z, ry, bg = '#1f5f5a') { const [c, g] = canvas(768, 192); g.fillStyle = bg; g.fillRect(0, 0, 768, 192); g.strokeStyle = '#f3dfb4'; g.lineWidth = 9; g.strokeRect(12, 12, 744, 168); g.fillStyle = '#fff3d6'; fitText(g, t(txt), 384, 100, 660, 120); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.8 })); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); }
function gates() {
  const P = [], b = (w, h, d, x, y, z, c) => P.push(part(at(box(w, h, d), x, y, z), c)), post = (x, z) => { P.push(part(at(cyl(0.09, 0.11, 0.95, 10), x, 0.47, z), '#f4efe2')); for (const y of [0.3, 0.72]) P.push(part(at(cyl(0.115, 0.115, 0.14, 10), x, y, z), '#c0392b')); };
  for (const s of [-1, 1]) { const [x, dz] = [s * 303, warp(s * 303, 9.25)[1] - 9.25], n0 = P.length; for (const z of [4.3, 14.2]) { b(0.55, 5.6, 0.55, x, 2.8, z, '#d9c08e'); b(0.75, 0.4, 0.75, x, 0.2, z, '#b39a70'); b(0.7, 0.2, 0.7, x, 5.5, z, '#b39a70'); } b(0.5, 1, 10.5, x, 5.1, 9.25, '#d9c08e'); b(0.62, 0.14, 10.7, x, 5.66, 9.25, '#b39a70'); sign('بەخێر بێن بۆ شار', 5.6, 0.86, x - s * 0.27, 5.1, 9.25 + dz, -s * Math.PI / 2); for (let k = 0; k < 10; k++) b(0.5, 0.012, 0.79, x - s * 0.6, -0.02, 5.7 + k * 0.785, k % 2 ? '#f4efe2' : '#c0392b'); for (const z of [0.6, 1.7, 2.8, 15.3, 16.4, 17.5]) post(x, z); for (const g of P.slice(n0)) g.translate(0, 0, dz); }
  G.add(mesh(merge(P), A.outMat));
}
// ───── باخ و پەرژینی دراوسێکان ─────
/** x0,x1,z0,z1، ناو، لای دەرگا، و جۆر */
export const PLOTS = [[-79.5, -57, 28, 40.3, 'باخی مام حەسەن', 1, 'orchard'], [-79.5, -57, 47.7, 62, 'کێڵگەی کاک هێمن', -1, 'flock'], [-142, -115, 31, 59, 'کێڵگەی حاجی مەحموود', 0, 'cows'], [-171, -145, 31, 59, 'باخی مام ساڵح', 0, 'orchard']];
function farms() {
  plots = new THREE.Group(); G.add(plots); const P = [], Q = [], q = (g, c) => P.push(part(g, c)), B = (w, h, d, x, y, z, c) => q(at(box(w, h, d), x, y, z), c), lite = tier() === 0;
  const rail = (a, c, e, f) => { const L = Math.hypot(c - a, f - e), n = Math.max(1, Math.round(L / 2.6)); for (let i = 0; i <= n; i++) q(at(cyl(0.07, 0.085, 1.3, 6), a + (c - a) * i / n, 0.65, e + (f - e) * i / n), '#7a4c26'); for (const y of [0.4, 0.75, 1.1]) q(at(box(0.05, 0.1, L).rotateY(Math.atan2(c - a, f - e)), (a + c) / 2, y, (e + f) / 2), '#a8743f'); };
  PLOTS.forEach(([x0, x1, z0, z1, name, side, kind], n) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, zg = side > 0 ? z1 : side < 0 ? z0 : 0; const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: kind === 'orchard' ? '#8fb24e' : '#84b04c', roughness: 1 })); m.position.set(cx, 0.003, cz); m.receiveShadow = true; plots.add(m);
    for (const [a, c, e, f] of [[x0, x1, z0, z0], [x0, x1, z1, z1], [x0, x0, z0, z1], [x1, x1, z0, z1]]) rail(a, c, e, f);
    if (side) { for (const s of [-1, 1]) q(at(cyl(0.13, 0.15, 3, 9), cx + s * 1.8, 1.5, zg), '#6b421f'); B(4.4, 0.2, 0.22, cx, 2.95, zg, '#7a4c26'); sign(name, 3.2, 0.8, cx, 2.42, zg + side * 0.07, side > 0 ? 0 : Math.PI, '#8a5a30'); for (const y of [0.3, 0.62, 0.94, 1.26]) B(3.3, 0.12, 0.07, cx, y, zg + side * 0.06, '#c98d55'); } else { sign(name, 4.2, 1.05, x1 - 0.1, 2.3, cz, Math.PI / 2, '#8a5a30'); for (const s of [-1, 1]) q(at(cyl(0.1, 0.12, 2.9, 8), x1 - 0.2, 1.45, cz + s * 2.2), '#6b421f'); }
    if (kind === 'orchard') {
      const S = side ? 1 : 2; for (let i = 0; i < 4 * S; i++) for (let j = 0; j < (S > 1 ? 4 : 2); j++) { const x = x0 + 3 + i * (x1 - x0 - 6) / (4 * S - 1), z = (S > 1 ? z0 + 4 : z0 + 2.6) + j * (S > 1 ? 6.6 : 4.4); if (S > 1 || lite) blob(Q, x, z, i + j * 3); else tree(Q, x, z, true); if (S > 1 || lite) for (let k = 0; k < 6; k++) Q.push(part(at(ball(0.09, 6, 4), x + Math.cos(k * 1.05) * 0.95, 2 + (k % 3) * 0.25, z + Math.sin(k * 1.05) * 0.95), i % 2 ? '#e0772f' : '#c8323c')); }
      if (side) for (let r = 0; r < 3; r++) { const z = z0 + 9.2 + r * 1; B(x1 - x0 - 8, 0.12, 0.5, cx - 2.6, 0.05, z, '#7a5230'); for (let k = 0; k < 15; k++) { const x = x0 + 1.9 + k * 0.92; Q.push(part(at(new THREE.IcosahedronGeometry(0.2, 0).scale(1, 0.8, 1), x, 0.24, z), ['#4f8d3a', '#6aa54a', '#7dae3e'][r])); if (k % 2) Q.push(part(at(ball(0.075, 6, 5), x + 0.12, 0.3, z + 0.14), ['#d9412f', '#7b3f8f', '#f0b43c'][r])); } }
      for (let k = 0; k < 3; k++) { const x = x1 - 1.4 - k * 1.2, z = z0 + 1.2; B(0.7, 0.55, 0.6, x, 0.55, z, ['#f0c75e', '#e9e2cf', '#7fb0c9'][k]); B(0.8, 0.08, 0.7, x, 0.86, z, '#8a5a30'); for (const s of [-0.25, 0.25]) B(0.08, 0.28, 0.5, x + s, 0.14, z, '#6b421f'); }
    } else {
      const x = kind === 'flock' ? x0 + 4 : x0 + 5, z = z1 - 3.2, w = 6, d = 4, c = kind === 'flock' ? '#3f6f8f' : '#b5522f'; B(w, 2.6, 0.15, x, 1.3, z + d / 2, c); for (const s of [-1, 1]) B(0.15, 2.6, d, x + s * w / 2, 1.3, z, c); for (const s of [-1, 1]) q(at(box(w + 0.7, 0.12, 2.5).rotateX(s * 0.4), x, 3.05, z + s * 1.08), '#6b421f'); B(w, 0.18, 0.18, x, 2.6, z - d / 2, '#f1e2c2'); for (const s of [-1, 0, 1]) B(0.16, 2.6, 0.16, x + s * (w / 2 - 0.08), 1.3, z - d / 2, '#f1e2c2'); B(w - 0.3, 0.05, d - 0.2, x, 0.03, z, '#d9b86a'); for (const [a, y] of [[-1.7, 0.5], [-0.6, 0.5], [-1.15, 1.35]]) q(at(cyl(0.48, 0.48, 0.95, 14).rotateX(Math.PI / 2), x + a, y, z + 1), '#e0b655');
      const tx = cx + 3, tz = z1 - 1.6; B(2.6, 0.4, 0.7, tx, 0.28, tz, '#8a5a30'); B(2.4, 0.05, 0.55, tx, 0.48, tz, '#9ab84a'); B(1.8, 0.4, 0.8, tx + 3.4, 0.2, tz, '#9aa0a4'); B(1.6, 0.03, 0.62, tx + 3.4, 0.4, tz, '#4fb3dd'); blob(Q, x1 - 2.4, z1 - 3, n); blob(Q, x1 - 3, z0 + 2.6, n + 4);
      const N = lite ? 2 : kind === 'flock' ? 5 : 3, zone = [x0 + 1.2, x1 - 1.2, z0 + 1.3, z1 - 6]; for (let i = 0; i < N; i++) { const g = kind === 'flock' ? sheep(i % 4 + 1) : cowModel(); plots.add(g); flock.push({ g, x: rand(zone[0], zone[1]), z: rand(zone[2], zone[3]), r: rand(0, 6), w: rand(0, 5), go: 0, v: kind === 'flock' ? 0.55 : 0.4, zone, cow: kind !== 'flock' }); }
      if (kind === 'flock') for (let i = 0; i < (lite ? 2 : 4); i++) { const h = henModel(i), g = h.g || h; plots.add(g); flock.push({ g, x: cx + 2 + i, z: z0 + 2 + i * 0.6, r: i, w: i, go: 0, v: 0.7, zone: [cx, x1 - 1.2, z0 + 1.2, z0 + 6], hen: 1 }); }
    }
    if (side) { const o = person(n ? 'men' : 'elders'); o.g.position.set(cx + 3.2, 0, zg - side * 1.4); plots.add(o.g); folk.push({ o, x: cx + 3.2, z: zg - side * 1.4, r: side > 0 ? 0 : Math.PI }); }
  });
  plots.add(mesh(merge(P), A.outMat), mesh(merge(Q), A.outMat));
}
export function buildSuburb() {
  G = new THREE.Group(); W.scene.add(G); const g = '#6d9d45', M = A.outMat, gr = (x0, x1, z0, z1, y) => { const o = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), (x0 + x1) / 2, y, (z0 + z1) / 2), g), M); G.add(o); };
  for (const [a, b] of [[-120, 0], [18, 37.6], [50.4, 70.6], [83.4, 120]]) gr(74.5, FAR + 30, a, b, -0.05); for (const [a, b] of [[-120, 0], [18, 70.6], [83.4, 120]]) gr(-FAR - 30, -154, a, b, -0.05); gr(-155, -84, -120, -74, -0.08); gr(-155, -74, 94, 120, -0.08); gr(84, 90, -120, -90, -0.08);
  const main = [0, 5.2, 13.1, 18], mid = [37.6, 40, 48, 50.4], low = [70.6, 73, 81, 83.4]; street(75, 1, main, 52, 79, 3, -0.035); street(-75, -1, main, -52, -80, 100, -0.035); street(56, 1, mid, 60, 60, 200); street(56, 1, low, 60, 60, 300); street(-54, -1, low, -59, -59, 400);
  gates(); farms();
}
/** سنووری ڕۆیشتن: لەوێ ئاگادار دەکرێتەوە */
export const edge = () => false;
export function tickSuburb(dt, play) {
  if (!G) buildSuburb(); tickCity(dt, me, play); const see = me.z > 0 && me.x < (tier() ? 0 : -20); plots.visible = see; if (!see || me.x > -36) { for (const a of flock) a.g.visible = false; for (const f of folk) f.o.g.visible = false; return; }
  for (const f of folk) { f.o.g.visible = true; const d = Math.hypot(me.x - f.x, me.z - f.z), r = d < 9 ? Math.atan2(me.x - f.x, me.z - f.z) : f.r; animate(f.o, dt, f.x, f.z, r, false, 1); }
  for (const a of flock) {
    a.g.visible = Math.hypot(me.x - a.x, me.z - a.z) < 62; if (!a.g.visible) continue; a.t = (a.t || a.r) + dt; if ((a.w -= dt) < 0) { a.go = a.go ? 0 : 1; a.w = a.go ? rand(2, 5) : rand(3, 9); if (a.go) a.tr = Math.atan2(rand(a.zone[0], a.zone[1]) - a.x, rand(a.zone[2], a.zone[3]) - a.z); }
    if (a.go) { let e = a.tr - a.r; e = Math.atan2(Math.sin(e), Math.cos(e)); a.r += e * Math.min(1, dt * 2.4); const x = a.x + Math.sin(a.r) * dt * a.v, z = a.z + Math.cos(a.r) * dt * a.v, k = a.cow ? 1.7 : 0.9; if (x > a.zone[0] && x < a.zone[1] && z > a.zone[2] && z < a.zone[3] && !flock.some(o => o !== a && Math.hypot(o.x - x, o.z - z) < k)) { a.x = x; a.z = z; } else a.w = 0; }
    a.g.position.set(a.x, a.go && !a.cow ? Math.abs(Math.sin(a.t * 7)) * 0.03 : 0, a.z); a.g.rotation.set(a.go ? 0 : Math.max(0, Math.sin(a.t * 0.8)) * 0.1, a.r, 0);
  }
}
