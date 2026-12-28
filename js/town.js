// ───────── شار: ئەو بیناگەلەی بە خێر دروست دەبن، دووکانی دووەم، پیکاب و ڕێبواران (بەشی بینین) ─────────
import * as THREE from '../vendor/three.module.min.js';
import { vehicle } from './vehicles.js';
import { S } from './state.js';
import { t } from './i18n.js';
import { PROJECTS, PRODUCTS, byId, num, rand, pick } from './data.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture, fitText } from './assets.js';
import { T, tint } from './textures.js';
import { cityWalls } from './street.js';
import { SIDE, doorAt, W, kit, mesh, wall, hit, roomShell, lampAt, board, tree, pot, house } from './world.js';
import { person, animate } from './people.js';
import { lower, spans, leaf } from './front.js';
import { NB, tickRahim } from './rahim.js';
import { mood } from './faith.js';
import { MAIN } from './district.js';
import { U, tag, TAG, tier } from './look.js';

const WIN = '#8fc6dc';
/** شوێنەکان: near لای خۆمان، far ئەوبەری شەقام */
export const site = k => ({ aw: { x: -W.hw - 25.2 - NB, near: 1, w: 11 }, qutabi: { x: -W.hw - 39 - NB, near: 1, w: 14 }, naxosh: { x: W.hw + 26.6 + SIDE, near: 1, w: 10 }, shop2: { x: W.hw + 38 + SIDE, near: 1, w: 9.6 }, faqir: { x: -43, w: 19 }, yatim: { x: 46, w: 11 }, mizgawt: { x: W.hw + 6.2 + SIDE, near: 1, w: 11.6 } })[k];
export const share = k => { const p = PROJECTS.find(q => q.id === k); return Math.min(1, (S.city[k] || 0) / p.cost); };
export const built = k => share(k) >= 1;
export const doneCount = () => PROJECTS.filter(p => built(p.id)).length;
/** قۆناغی دروستکردن: ٠ زەوی، ١-٣ بیناکردن، ٤ تەواو */
export const phase = k => (built(k) ? 4 : Math.ceil(share(k) * 3.999));

// ───── شێوەی بیناکان: ڕوویان لە +z، پێشەوەیان لە z=0 ─────
const mk = P => ({ glass: (g, r) => P.push(tag(part(g, WIN), TAG.win, r)), b: (w, h, d, x, y, z, c) => P.push(part(at(box(w, h, d), x, y, z), c)), q: (g, c) => P.push(part(g, c)) });
function win(m0, x, y, z, w = 0.9, h = 1.1, frame = '#1f7a72') { const { b, q } = m0; b(w + 0.16, h, 0.08, x, y, z, frame); { const sd = (Math.abs(x * 7.3 + y * 3.1) % 1); m0.glass(at(box(w, h - 0.1, 0.1), x, y, z), sd); m0.glass(at(cyl(w / 2, w / 2, 0.1, 16).rotateX(Math.PI / 2), x, y + h / 2 - 0.05, z), sd); } q(at(cyl(w / 2 + 0.08, w / 2 + 0.08, 0.08, 16).rotateX(Math.PI / 2), x, y + h / 2, z), frame); b(0.05, h + w / 2, 0.12, x, y + w / 4, z, frame); b(w + 0.36, 0.09, 0.26, x, y - h / 2 - 0.03, z, '#a98d62'); }
function flowers({ q }, x, z, n = 7, r = 0.5) { q(at(ball(r, 14, 8).scale(1, 0.42, 1), x, 0.12, z), '#5a9e3c'); for (let i = 0; i < n; i++) { const a = i * 2.4, k = 0.3 + (i % 3) * 0.24; q(at(ball(0.075, 8, 6), x + Math.cos(a) * r * k, 0.33 - k * 0.12, z + Math.sin(a) * r * k), ['#e5484d', '#f5b83d', '#ffffff', '#d96bb0'][i % 4]); } }
function bench({ b }, x, z) { b(1.5, 0.07, 0.42, x, 0.46, z, '#b5793f'); b(1.5, 0.36, 0.06, x, 0.76, z - 0.2, '#b5793f'); for (const s of [-0.62, 0.62]) b(0.08, 0.46, 0.4, x + s, 0.23, z, '#3a3f45'); }
const GEN = {
  aw(m, P) {
    const { b, q } = m; b(10.6, 0.04, 8.6, 0, 0.0, -4.5, '#6fa043'); b(2.2, 0.05, 8.4, 0, 0.015, -4.4, '#e6d8c0'); b(10.4, 0.05, 1.6, 0, 0.015, -4.5, '#e6d8c0');
    q(at(cyl(1.75, 1.85, 0.5, 8), 0, 0.25, -4.5), '#e9d6ab'); q(at(cyl(1.5, 1.5, 0.04, 8), 0, 0.49, -4.5), '#4fb3dd'); q(at(lathe([[0, 0], [0.34, 0], [0.24, 0.5], [0.7, 0.8], [0.62, 0.84], [0.14, 0.72], [0.12, 1.3], [0.36, 1.45], [0.3, 1.5], [0, 1.45]], 20), 0, 0.45, -4.5), '#f4e6c3'); for (let i = 0; i < 10; i++) { const a = i * 0.628; for (let k = 0; k < 3; k++) q(at(ball(0.045 - k * 0.006, 7, 5).scale(1, 1.9, 1), Math.cos(a) * (0.45 + k * 0.22), 1.72 - k * k * 0.21, -4.5 + Math.sin(a) * (0.45 + k * 0.22)), '#c4ecfa'); }
    // دیواری کانییەکە بۆ ئاو خواردنەوە
    b(3.4, 2, 0.4, 0, 1, -8.5, '#ecd6ab'); b(3.7, 0.2, 0.55, 0, 2.06, -8.5, '#c98a4a'); for (const x of [-1.1, 0, 1.1]) { q(at(cyl(0.36, 0.36, 0.06, 18).rotateX(Math.PI / 2), x, 1.3, -8.28), '#1f7a72'); q(at(cyl(0.04, 0.04, 0.2, 8).rotateX(Math.PI / 2), x, 1.16, -8.18), '#d9a24a'); b(0.04, 0.5, 0.04, x, 0.88, -8.09, '#bfe8f7'); } b(3.2, 0.34, 0.6, 0, 0.45, -8.05, '#e0c998'); b(3, 0.03, 0.42, 0, 0.62, -8.03, '#4fb3dd');
    for (const [x, z] of [[-4.2, -2], [4.2, -2], [-4.2, -7.4], [4.2, -7.4]]) tree(P, x, z); for (const [x, z] of [[-2.4, -1.4], [2.4, -1.4], [-2.6, -7.6], [2.6, -7.6]]) flowers(m, x, z); bench(m, -3.4, -5.9); bench(m, 3.4, -5.9); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b(0.09, 0.62, 0.09, s * (1.6 + i * 0.72), 0.31, -0.2, '#7a4c26'), i < 5 && b(0.72, 0.06, 0.05, s * (1.96 + i * 0.72), 0.5, -0.2, '#b5793f');
  },
  qutabi(m) {
    const { b, q } = m, z = -4.2; b(13.6, 0.04, 4, 0, 0, -2.2, '#d8c9a8'); b(13, 6.6, 6, 0, 3.3, z - 3, '#f7e3ae'); b(13.3, 0.22, 6.3, 0, 6.65, z - 3, '#c98a4a'); b(13, 0.9, 0.1, 0, 0.45, z + 0.03, '#b8542f'); b(3.6, 7.5, 0.5, 0, 3.75, z + 0.1, '#fff1cc'); b(3.9, 0.24, 0.8, 0, 7.55, z + 0.1, '#c98a4a');
    for (const y of [1.95, 4.75]) for (const x of [-5.3, -3.7, 3.7, 5.3, -2.35, 2.35]) win(m, x, y, z + 0.05, 0.85, 1.15, '#2f66a8'); win(m, 0, 4.8, z + 0.37, 1.5, 1.2, '#2f66a8'); b(1.7, 2.5, 0.1, 0, 1.25, z + 0.36, '#7a4c26'); b(0.05, 2.4, 0.12, 0, 1.2, z + 0.37, '#5a3520'); for (const s of [-1, 1]) q(at(cyl(0.13, 0.15, 2.9, 12), s * 1.35, 1.45, z + 1.2), '#fff6dd'); b(3.2, 0.18, 1.7, 0, 2.98, z + 0.95, '#c98a4a');
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) b(0.1, 0.9, 0.1, s * (1.6 + i * 0.74), 0.45, -0.3, '#2f66a8'); b(5.3, 0.07, 0.06, s * 4.2, 0.78, -0.3, '#2f66a8'); b(5.3, 0.07, 0.06, s * 4.2, 0.36, -0.3, '#2f66a8'); flowers(m, s * 6, -3.4); } q(at(cyl(0.05, 0.06, 3, 8), 5, 1.5, -1.6), '#8d9296'); b(0.9, 0.65, 0.05, 5, 2.9, -1.55, '#fffaf0'); q(at(new THREE.TorusGeometry(0.22, 0.02, 6, 18).rotateX(Math.PI / 2), 5, 2.65, -1.3), '#d9573f');
  },
  naxosh(m) {
    const { b, q } = m, z = -1.6; b(9.4, 5.4, 6, 0, 2.7, z - 3, '#f6f7f2'); b(9.7, 0.2, 6.3, 0, 5.45, z - 3, '#9fc9c4'); b(9.4, 0.5, 0.08, 0, 3.05, z + 0.04, '#3f9c92'); for (const y of [1.75, 4.2]) for (const x of [-3.6, -2.2, 2.2, 3.6]) win(m, x, y, z + 0.05, 0.8, 0.95, '#3f9c92'); win(m, 0, 4.15, z + 0.05, 0.9, 0.9, '#3f9c92');
    b(2, 2.4, 0.1, 0, 1.2, z + 0.06, '#cfe9ee'); b(0.05, 2.4, 0.12, 0, 1.2, z + 0.07, '#3f9c92'); b(3, 0.16, 1.5, 0, 2.6, z + 0.75, '#3f9c92'); for (const s of [-1.3, 1.3]) q(at(cyl(0.07, 0.07, 2.55, 10), s, 1.27, z + 1.4), '#dfe9e8'); b(9.4, 0.04, 1.5, 0, 0, -0.8, '#dcd3c0');
    // هیلالی سوور
    q(at(cyl(0.72, 0.72, 0.1, 30).rotateX(Math.PI / 2), 0, 6.15, z + 0.05), '#ffffff'); q(at(cyl(0.5, 0.5, 0.12, 26).rotateX(Math.PI / 2), 0, 6.15, z + 0.06), '#d8232a'); q(at(cyl(0.42, 0.42, 0.14, 26).rotateX(Math.PI / 2), 0.17, 6.15, z + 0.07), '#ffffff'); flowers(m, -4, -0.8); flowers(m, 4, -0.8);
  },
  yatim(m, P) {
    const { b, q } = m, z = -4; b(10.4, 0.04, 9, 0, 0, -4.6, '#73a446'); b(1.6, 0.05, 4, 0, 0.015, -2, '#e6d8c0'); b(9, 5.6, 5, 0, 2.8, z - 2.5, '#ffd58a'); for (const s of [-1, 1]) q(at(box(9.6, 0.16, 3.5).rotateX(s * 0.62), 0, 6.45, z - 2.5 + s * 1.36), '#c0452f'); q(at(new THREE.CylinderGeometry(0.01, 2.72, 1.9, 4, 1).rotateY(Math.PI / 4).scale(2.3, 1, 1), 0, 6.4, z - 2.5), '#ffd58a');
    for (const y of [1.8, 4.3]) for (const x of [-3.5, -1.95, 1.95, 3.5]) win(m, x, y, z + 0.05, 0.85, 1.05, ['#c0452f', '#2f66a8'][(x > 0) ^ (y > 3) ? 1 : 0]); win(m, 0, 4.3, z + 0.05, 1, 1.05, '#1f7a72'); b(1.4, 2.3, 0.1, 0, 1.15, z + 0.06, '#1f7a72'); q(at(ball(0.05, 8, 6), 0.45, 1.1, z + 0.14), '#d9a24a');
    // جۆلانە و خلیسکێنە
    for (const s of [-1, 1]) for (const k of [-1, 1]) q(at(cyl(0.05, 0.05, 2.5, 8).rotateX(k * 0.28), -3.2 + s * 1.2, 1.18, -1.9 + k * 0.33), '#d9342b'); q(at(cyl(0.05, 0.05, 2.5, 8).rotateZ(Math.PI / 2), -3.2, 2.36, -1.9), '#d9342b'); for (const s of [-0.55, 0.55]) { b(0.5, 0.05, 0.24, -3.2 + s, 0.62, -1.9, '#f0c75e'); for (const e of [-0.22, 0.22]) b(0.025, 1.72, 0.025, -3.2 + s + e, 1.5, -1.9, '#8d9296'); }
    q(at(box(0.6, 0.06, 2.6).rotateX(0.6), 3.3, 0.86, -1.7), '#f0c75e'); for (const s of [-0.3, 0.3]) q(at(box(0.05, 0.2, 2.6).rotateX(0.6), 3.3 + s, 0.94, -1.7), '#2f86d1'); for (const s of [-0.26, 0.26]) b(0.07, 1.6, 0.07, 3.3 + s, 0.8, -2.85, '#2f86d1'); flowers(m, -1.4, -3.4); flowers(m, 1.4, -3.4); tree(P, 4.6, -7.5);
  },
  faqir(m, P) {
    const { b, q } = m; [[-6, '#f3d08a', '#b8452f'], [0, '#cfe3c4', '#1f7a72'], [6, '#f2c4a0', '#2f66a8']].forEach(([x, c, f], i) => { b(5, 3.4, 5, x, 1.7, -3.4, c); b(5.3, 0.2, 5.3, x, 3.45, -3.4, '#a98d62'); b(5, 0.42, 0.14, x, 3.74, -0.95, c); b(1, 2.1, 0.1, x - 1.2, 1.05, -0.86, '#7a4c26'); win(m, x + 0.9, 1.75, -0.87, 1, 1, f); q(at(cyl(0.42, 0.42, 0.9, 14), x - 1.4, 4.05, -4), i % 2 ? '#c9d2d6' : '#a8443a'); pot(P, x + 2, -0.4); pot(P, x - 2.1, -0.4); });
    for (const s of [-1, 1]) q(at(cyl(0.035, 0.035, 2.2, 6), 3 + s * 0.45, 1.1, -0.6 - (s > 0 ? 2.6 : 0)), '#7a4c26'); for (let i = 0; i < 4; i++) q(at(box(0.03, 0.55, 0.42), 2.75 + i * 0.18, 1.8, -0.95 - i * 0.55), ['#e5484d', '#ffffff', '#3f7fd0', '#f5b83d'][i]);
  },
  mizgawt(m) {
    const { b, q } = m, z = -2; b(16.4, 0.05, 2, 0, 0, -1, '#e6d8c0'); b(15, 5.6, 11, 0, 2.8, z - 5.5, '#fbeecb'); b(15.3, 0.3, 11.3, 0, 5.7, z - 5.5, '#d9c48f'); for (let i = 0; i < 16; i++) q(at(cyl(0.2, 0.2, 0.3, 12, 1).rotateX(Math.PI / 2), -7.1 + i * 0.947, 6, z + 0.05), '#f4e2b4');
    q(at(cyl(3.5, 3.6, 1.3, 32), 0, 6.4, z - 5.5), '#ecdcae'); q(at(new THREE.SphereGeometry(3.45, 36, 18, 0, 6.3, 0, 1.571).scale(1, 1.12, 1), 0, 7, z - 5.5), '#2f8f86'); q(at(cyl(0.05, 0.1, 0.9, 8), 0, 11.2, z - 5.5), '#d9a24a'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b(0.01, 0.01, 0.01, 0, -1, 0, '#000'); q(at(box(0.4, 0.7, 0.06), 0, 0, 3.6).rotateY(a).translate(0, 6.4, z - 5.5), WIN); }
    q(at(cyl(2.1, 2.1, 0.16, 30).rotateX(Math.PI / 2), 0, 3.1, z + 0.03), '#1f6f6b'); b(4.2, 3.1, 0.16, 0, 1.55, z + 0.03, '#1f6f6b'); q(at(cyl(1.75, 1.75, 0.2, 30).rotateX(Math.PI / 2), 0, 3, z + 0.04), '#fff6dd'); b(3.5, 3, 0.2, 0, 1.5, z + 0.04, '#fff6dd'); b(2.2, 3, 0.24, 0, 1.5, z + 0.05, '#7a4c26'); q(at(cyl(1.1, 1.1, 0.24, 26).rotateX(Math.PI / 2), 0, 3, z + 0.05), '#7a4c26'); for (const x of [-0.55, 0.55]) q(at(box(0.5, 0.5, 0.05).rotateZ(Math.PI / 4), x, 1.6, z + 0.18), '#d9ab4c');
    for (const x of [-6, -4.2, 4.2, 6]) win(m, x, 2.5, z + 0.05, 1, 2, '#1f7a72');
    for (const s of [-1, 1]) { const x = s * 7.6, zz = z - 0.6; b(1.7, 7, 1.7, x, 3.5, zz, '#f4e2b4'); q(at(cyl(0.72, 0.78, 6, 20), x, 10, zz), '#fbeecb'); for (const y of [7.1, 11.8]) q(at(cyl(1.12, 0.85, 0.35, 20), x, y, zz), '#d9c48f'); q(at(cyl(0.55, 0.6, 2, 18), x, 13.9, zz), '#fbeecb'); q(at(new THREE.ConeGeometry(0.72, 1.9, 18), x, 15.8, zz), '#2f8f86'); q(at(ball(0.1, 8, 6), x, 16.8, zz), '#d9a24a'); }
  },
};
/** زەوی یان بینای ناتەواو */
function yardWork(m, w, ph, k) {
  const { b, q } = m, W0 = w - 1.6, D0 = k === 'aw' ? 7 : 5.5, z0 = -1.6; b(w - 0.6, 0.03, 8, 0, 0, -4.4, '#c7a877');
  if (!ph) { for (const x of [-W0 / 2, W0 / 2]) for (const z of [z0, z0 - D0]) b(0.07, 0.6, 0.07, x, 0.3, z, '#b5793f'); for (const z of [z0, z0 - D0]) b(W0, 0.02, 0.02, 0, 0.5, z, '#f4f0e0'); for (const x of [-W0 / 2, W0 / 2]) b(0.02, 0.02, D0, x, 0.5, z0 - D0 / 2, '#f4f0e0'); for (let i = 0; i < 9; i++) q(at(ball(0.14 + (i % 3) * 0.06, 8, 6).scale(1.3, 0.7, 1), -W0 / 2 + 1 + ((i * 37) % 60) / 60 * (W0 - 2), 0.07, z0 - 1 - ((i * 23) % 40) / 10), '#a89a83'); return; }
  b(W0 + 0.4, 0.26, D0 + 0.4, 0, 0.13, z0 - D0 / 2, '#b9b2a4'); const h = [0, 0.8, 1.9, 3.2][ph], c = '#d08a5a', gap = 1.3;
  const wallX = (x0, x1, z) => { for (let y = 0; y < h; y += 0.2) for (let x = x0 + (Math.round(y / 0.2) % 2) * 0.2; x < x1 - 0.1; x += 0.42) { if (y > h - 0.45 && (Math.round(x * 7 + y * 11) % 4) === 0) continue; b(0.4, 0.18, 0.24, x + 0.2, 0.36 + y, z, Math.round(x * 5 + y * 9) % 3 ? c : '#bf7748'); } };
  wallX(-W0 / 2, -gap, z0); wallX(gap, W0 / 2, z0); b(W0, h, 0.24, 0, 0.26 + h / 2, z0 - D0, c); for (const s of [-1, 1]) b(0.24, h, D0, s * W0 / 2, 0.26 + h / 2, z0 - D0 / 2, '#c98052');
  for (let x = -W0 / 2; x <= W0 / 2 + 0.1; x += W0 / 5) { q(at(cyl(0.04, 0.04, h + 1.6, 6), x, (h + 1.6) / 2, z0 + 0.75), '#c9a066'); } for (let y = 1.3; y < h + 1; y += 1.3) { b(W0, 0.05, 0.05, 0, y, z0 + 0.75, '#c9a066'); b(W0, 0.05, 0.5, 0, y + 0.05, z0 + 0.5, '#a87848'); }
  q(at(new THREE.ConeGeometry(0.9, 0.75, 16), -W0 / 2 + 1, 0.37, -0.35 - 0.3), '#e3c88f'); for (let i = 0; i < 12; i++) b(0.38, 0.17, 0.2, W0 / 2 - 1 + (i % 4) * 0.4 - 0.6, 0.1 + Math.floor(i / 4) * 0.18, -0.55, i % 2 ? c : '#bf7748'); for (let i = 0; i < 3; i++) q(at(soft(0.55, 0.18, 0.36, 0.06), W0 / 2 - 2.6, 0.1 + i * 0.17, -0.55), '#cfc9ba');
}
// ───── شەقامەکە بە ڕەوشتی تۆ ئاوەدان یان چۆڵ دەبێت ─────
/** −2 چۆڵ، ٠ ئاسایی، ٢ ئاوەدان */
export const streetLevel = () => { const m = mood(); return m <= -5 ? -2 : m <= -2.5 ? -1 : m >= 5 ? 2 : m >= 2.5 ? 1 : 0; };
function stall(P, x, z, c, i, r = 0) { const L = [], q = (g, k) => L.push(part(g, k)), b = (w, h, d, X, y, Z, k) => q(at(box(w, h, d), X, y, Z), k); b(1.8, 0.72, 0.8, 0, 0.5, 0, '#b5793f'); b(1.9, 0.06, 0.9, 0, 0.88, 0, '#e0b67c'); for (const s of [-0.82, 0.82]) for (const k of [-0.34, 0.34]) b(0.06, 2.1, 0.06, s, 1.05, k, '#6b421f'); for (let k = 0; k < 6; k++) q(at(box(0.36, 0.05, 1.3).rotateX(0.16), -0.9 + k * 0.36, 2.14, 0), k % 2 ? '#fbf0d6' : c); for (let k = 0; k < 15; k++) q(at(ball(0.1, 7, 5), -0.66 + (k % 5) * 0.33, 0.98, -0.24 + Math.floor(k / 5) * 0.24), [['#d9402f', '#e8792b', '#8fb84a'], ['#f0b43c', '#7a4a9a', '#c8323c'], ['#e9d9b0', '#c98d55', '#b06a3a']][i % 3][Math.floor(k / 5)]); for (const g of L) P.push(r ? g.rotateY(r).translate(x, 0, z) : g.translate(x, 0, z)); wall(x - (r ? 0.5 : 0.95), x + (r ? 0.5 : 0.95), z - (r ? 0.95 : 0.5), z + (r ? 0.95 : 0.5)); }
function streetLife(lv) {
  const P = [], K = mk(P), RGB = ['#e5484d', '#f5b83d', '#2f9e8f', '#fff4dc', '#3f7fd0']; W.shut = new Set(lv <= -2 ? ['veg', 'repair', 'barber'] : lv < 0 ? ['repair'] : []); sat = [];
  for (const h of MAIN) if (W.shut.has(h.shop)) { const x = h.x - (h.solo ? 0 : (h.i % 2 ? -1 : 1) * 0.775), z = h.g - 0.04; for (let i = 0; i < 17; i++) K.b(5.62, 0.15, 0.05 + (i % 2) * 0.02, x, 0.08 + i * 0.148, z, i % 2 ? '#8b9196' : '#9ba1a6'); K.b(5.7, 0.1, 0.12, x, 0.05, z, '#6b7176'); board((g, X, y, Z) => { g.position.set(X, y, Z); g.rotation.y = Math.PI; G.add(g); }, lv <= -2 ? 'بۆ کرێ' : 'داخراوە', x, 1.5, z - 0.09, 2.2); wall(x - 2.85, x + 2.85, z - 0.1, z + 0.12); }
  if (lv < 0) for (let i = 0; i < (lv < -1 ? 26 : 12); i++) { const x = -22 + (i * 7.3) % 44, z = [3.9, 14.3, 13.5, 4.6][i % 4] + ((i * 3) % 5) * 0.12; P.push(part(at(box(0.22, 0.008, 0.16).rotateY(i), x, 0.012, z), ['#e9e4d6', '#c9b48a', '#b9c4c9'][i % 3])); if (i % 5 === 0) P.push(part(at(cyl(0.04, 0.04, 0.13, 7).rotateZ(1.57).rotateY(i), x + 0.3, 0.05, z), '#a8443a')); }
  if (lv > 0) {
    for (const x0 of [-19, -11.6, 14.2, 20.6]) for (let i = 0; i <= 22; i++) { const v = i / 22, z = 5 + v * 9, y = 5.3 - Math.sin(v * Math.PI) * 0.8; P.push(tag(part(at(ball(0.06, 7, 5), x0, y, z), ['#ffd97a', '#ffb06a', '#fff0c0'][i % 3]), TAG.glow)); if (i < 22) P.push(part(at(box(0.015, 0.015, 0.42), x0, y + 0.06, z + 0.2), '#4a4038')); }
    stall(P, -14.8, 4.35, '#2f9e8f', 0); for (const [x, z] of [[-17.2, 14.1], [-9.6, 14.1], [7.0, 14.35], [19.6, 14.1], [24, 14.1]]) flowers(K, x, z, 7, 0.34);
    const B2 = (x, z) => { bench(K, x, z); wall(x - 0.8, x + 0.8, z - 0.25, z + 0.25); sat.push([x - 0.36, z, 'elders'], [x + 0.36, z, 'men']); }; B2(-21.7, 14.55);
  }
  if (lv > 1) { stall(P, 24.6, 13.95, '#e5484d', 1); stall(P, -27.2, 4.3, '#f5b83d', 2); for (let i = 0; i <= 40; i++) { const v = i / 40, x = -24 + v * 50; K.q(at(new THREE.CylinderGeometry(0.14, 0.14, 0.01, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI), x, 4.7 - Math.sin((v * 6 % 1) * Math.PI) * 0.35, 14.9), RGB[i % 5]); } }
  if (S.app?.done === 'good') { stall(P, 14.7, 13.95, '#1f6f6b', 0); board((g, X, y, Z) => { g.position.set(X, y, Z); G.add(g); }, 'دووکانی دیار', 14.7, 2.5, 14.55, 1.7); sat.push([14.7, 14.75, 'men', 1]); }
  if (P.length) G.add(mesh(merge(P), A.outMat));
}
let sat = [], sitters = [], runners = [];
/** ئەوانەی لەسەر کورسییەکان دانیشتوون، و منداڵانی یاریکەر */
function tickLife(dt, me) {
  const near = Math.abs(me.z - 10) < 40, want = near ? sat : []; while (sitters.length > want.length) W.scene.remove(sitters.pop().o.g); want.forEach((s, i) => { let q = sitters[i]; if (!q || q.k !== s[2]) { if (q) W.scene.remove(q.o.g); const o = person(s[2]); o.umbrella = false; W.scene.add(o.g); q = sitters[i] = { o, k: s[2] }; } q.T = (q.T || i * 3) + dt; const on = Math.abs(s[0] - me.x) < 40; q.o.g.visible = on; if (!on) return; animate(q.o, dt, s[0], s[1], (s[3] ? Math.PI : Math.PI) + Math.sin(q.T * 0.4) * 0.25, false, 1, s[3] ? { reach: Math.max(0, Math.sin(q.T * 0.8)) * 0.6 } : {}); if (!s[3]) { q.o.g.position.y = -0.4 * q.o.k; for (const e of ['L', 'R']) { q.o.bones['leg' + e].rotation.x = -1.45; q.o.bones['shin' + e].rotation.x = 1.4; } } });
  const n = near && streetLevel() > 1 && S.time < 19.5 * 60 ? (tier() ? 3 : 2) : 0; while (runners.length > n) W.scene.remove(runners.pop().o.g); while (runners.length < n) { const o = person('kids'); o.umbrella = false; W.scene.add(o.g); runners.push({ o, a: runners.length * 0.7 }); }
  for (const q of runners) { q.a += dt * 0.62; const x = -33.4 + Math.cos(q.a) * 3, z = 3 + Math.sin(q.a) * 1.1, r = Math.atan2(-Math.sin(q.a) * 3, Math.cos(q.a) * 1.1); q.o.g.visible = Math.abs(x - me.x) < 40; if (q.o.g.visible) animate(q.o, dt, x, z, r, true, 2.2); }
}
let G = null, last = '', cache = { c: [], h: [], z: [] }, folk = [], crew = [], goods = null;
const addTo = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); G.add(o); return o; };
/** لە کۆتایی buildStoreـەوە بانگ دەکرێت؛ تەنها کاتێک شتێک گۆڕابێت سەرلەنوێ دروستی دەکاتەوە */
export function buildTown() {
  const key = [W.hw, ...PROJECTS.map(p => phase(p.id)), S.shop2 ? 1 : 0, S.truck, S.lang, S.name, streetLevel(), S.app?.done === 'good'].join();
  if (key !== last) {
    last = key; if (G) { W.scene.remove(G); G.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); } G = new THREE.Group(); W.scene.add(G);
    const c0 = W.colliders.length, h0 = W.hits.length, z0 = W.zones.length, d0 = W.doors.length; crew = [];
    { const P = []; house(P, 54.9, 18.5, 6.6, 6.6, '#ecd9b0', -1, 3); G.add(cityWalls(P), mesh(merge(P), A.outMat, false)); }
    for (const p of PROJECTS) {
      const s = site(p.id), ph = phase(p.id), P = [], m = mk(P); if (p.id === 'mizgawt') { if (ph < 4) { const o = new THREE.Group(); o.position.set(s.x + 3.9, 0, 0.12); sign(o, p, s, ph); G.add(o); hit(box(2.2, 2.4, 0.6), s.x + 3.9, 1.3, 0.15, { type: 'plot', ref: p.id }, G); wall(s.x + 2.95, s.x + 4.85, -0.1, 0.3); } continue; } ph === 4 ? GEN[p.id](m, P) : yardWork(m, s.w, ph, p.id);
      const o = new THREE.Group(); o.add(mesh(merge(P), A.outMat, !!s.near)); o.position.set(s.x, 0, s.near ? -0.1 : 15.4); if (!s.near) o.rotation.y = Math.PI; G.add(o);
      if (ph < 4) sign(o, p, s, ph); else if (!['faqir'].includes(p.id)) { const y = { aw: 2.45, qutabi: 3.42, naxosh: 2.95, yatim: 3, mizgawt: 5.1 }[p.id], z = { aw: -8.2, qutabi: -2.32, naxosh: -0.07, yatim: -3.9, mizgawt: -1.85 }[p.id]; board((g, x, yy, zz) => { g.position.set(x, yy, zz); o.add(g); }, p.name, 0, y, z, { mizgawt: 3.6, qutabi: 3 }[p.id] || 2.6); }
      if (!s.near && ph < 4) hit(box(4, 3.2, 0.7), s.x, 1.7, 15.3, { type: 'plot', ref: p.id }, G);
      if (s.near) { const e = s.w / 2 - 0.4; if (p.id === 'aw' && ph === 4) { W.zones.push([s.x - 5.2, s.x + 5.2, -8, 0]); wall(s.x - 5.4, s.x - 1.4, -0.4, -0.2); wall(s.x + 1.4, s.x + 5.4, -0.4, -0.2); wall(s.x - 1.8, s.x + 1.8, -6.4, -2.8); wall(s.x - 5.4, s.x + 5.4, -9.4, -7.9); for (const [x, z] of [[-4.2, -2.1], [4.2, -2.1], [-4.2, -7.5], [4.2, -7.5]]) wall(s.x + x - 0.2, s.x + x + 0.2, z - 0.2, z + 0.2); hit(box(3.4, 1.8, 1.4), s.x, 1, -8, { type: 'spring' }, G); } else { wall(s.x - e, s.x + e, -7, -0.35); if (ph < 4) hit(box(2.2, 2.4, 0.6), s.x, 1.3, -0.2, { type: 'plot', ref: p.id }, G); } }
    }
    secondShop(); tourStop(); streetLife(streetLevel());
    cache = { c: W.colliders.slice(c0), h: W.hits.slice(h0), z: W.zones.slice(z0), d: W.doors.slice(d0) };
  } else { W.colliders.push(...cache.c); W.hits.push(...cache.h); W.zones.push(...cache.z); W.doors.push(...cache.d); }
  stockShelves(); makeFolk();
}
function sign(o, p, s, ph) {
  const [c, g] = canvas(640, 380); g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 640, 380); g.fillStyle = '#1f6f6b'; g.fillRect(0, 0, 640, 96); g.fillStyle = '#fff6e0'; fitText(g, t(p.name), 320, 52, 590, 58); g.fillStyle = '#2a2118'; fitText(g, t(ph ? 'لە ژێر دروستکردندایە' : 'چاوەڕێی خێری تۆیە'), 320, 158, 560, 46); g.fillStyle = '#ead9b8'; g.fillRect(50, 214, 540, 50); g.fillStyle = '#dd8a2c'; g.fillRect(590 - 540 * share(p.id), 214, 540 * share(p.id), 50); g.fillStyle = '#a3242f'; fitText(g, `٪${num(Math.floor(share(p.id) * 100))}`, 320, 318, 300, 66);
  const k = s.near ? 1 : 1.9, m = new THREE.Mesh(new THREE.PlaneGeometry(1.9 * k, 1.13 * k), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.8 })); m.position.set(0, 1.55 * k, 0.05); o.add(m); const L = []; for (const x of [-0.8, 0.8]) L.push(part(at(box(0.09, 2.1 * k, 0.07), x * k, 1.05 * k, 0), '#7a4c26')); o.add(mesh(merge(L), A.outMat));
}
// ───── دووکانی دووەم ─────
const SHELF = [];
/** ڕووکاری مۆدێرن: شووشەی گەورە، دەرگای شووشە و تابلۆی ڕووناک */
const G2 = { frame: '#2b3238', stone: '#e9e6df' };
function glassFront(x, hw) {
  const K = kit(), add = (o, a = 0, b = 0, c = 0) => addTo(o, x + a, b, c), SP = spans(hw), h = SP.y1 - SP.y0, cy = (SP.y0 + SP.y1) / 2; lower({ add, mesh }, hw, G2, K, '#fff8ea', T.city);
  const glass = new THREE.MeshStandardMaterial({ color: '#c4dde3', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }); for (const [a, b] of [...SP.panes, [-0.96, -0.72]]) add(new THREE.Mesh(new THREE.PlaneGeometry(b - a, h), glass), (a + b) / 2, cy, 0); add(new THREE.Mesh(new THREE.PlaneGeometry(2.02, SP.y1 - SP.rail), glass), -2, (SP.y1 + SP.rail) / 2, 0);
  K.q(0.04, SP.y1 - SP.rail, 0.06, -2, (SP.y1 + SP.rail) / 2, 0, G2.frame); K.w(2.4, 0.02, 1.1, -2, 0.02, 0.75, '#2f6f4f'); { const g = new THREE.Group(); K.into(g); add(g); }
  doorAt(addTo, { key: 'shop2', x: x - 2, z: 0.02, w: 1.98, double: true, leaf: s => leaf(s, G2, kit, glass) }); wall(x - hw - 0.3, x - 3.02, -0.2, 0.18); wall(x - 0.98, x + hw + 0.3, -0.2, 0.18);
  const [c, g] = canvas(1536, 224); g.fillStyle = '#c8202c'; g.fillRect(0, 0, 1536, 224); g.fillStyle = '#ffffff'; g.fillRect(0, 200, 1536, 24); g.fillStyle = '#fff'; fitText(g, `${S.name} ٢`, 768, 108, 1380, 150); const tx = texture(c); add(new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 0.5, 1.12, 0.16), new THREE.MeshStandardMaterial({ color: '#8f1620', roughness: 0.6 })), 0, 3.78, 0.32); add(new THREE.Mesh(new THREE.PlaneGeometry(hw * 2 + 0.4, 1.0), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.3 })), 0, 3.78, 0.41);
}
function secondShop() {
  const { x, w } = site('shop2'), d = 7.4, own = !!S.shop2; goods = null; SHELF.length = 0;
  if (!own) { const P = [], m = mk(P); m.b(9.2, 4.2, 6.6, 0, 2.1, -3.5, '#d9c49a'); m.b(9.5, 0.2, 6.9, 0, 4.25, -3.5, '#a98d62'); m.b(3.4, 2.5, 0.1, 0, 1.25, -0.16, '#8d9296'); for (let i = 0; i < 9; i++) m.b(3.4, 0.03, 0.13, 0, 0.2 + i * 0.27, -0.15, '#6f757a'); for (const s of [-1, 1]) win(m, s * 3.1, 1.6, -0.17, 1.2, 1.3, '#7d7466'); addTo(mesh(merge(P), A.outMat), x, 0, 0); board(addTo, 'دووکانێک بۆ فرۆشتن', x, 3.3, -0.06, 3.2); wall(x - 4.7, x + 4.7, -7, -0.1); hit(box(3.6, 2.8, 0.8), x, 1.3, -0.1, { type: 'plot', ref: 'shop2' }, G); return; }
  roomShell(addTo, { cx: x, w, d, h: 3.2, door: 0.95, outer: '#ffffff', inner: '#fff8ea', top: 4.6, slot: 3, mat: T.city, front: 1, plain: true }); W.zones.push([x - w / 2, x + w / 2, -d - 1, 0]); glassFront(x, w / 2);
  addTo(mesh(tint(new THREE.PlaneGeometry(w - 0.3, d).rotateX(-Math.PI / 2), '#e2d6c2'), T.floor, false), x, 0.005, -d / 2 - 0.25);
  const K = kit(); for (const [sx, sz, r] of [[-4.2, -2.6, 1], [-4.2, -5.2, 1], [-2.1, -7.2, 0], [0.6, -7.2, 0], [4.2, -5.6, 3]]) {
    const g = new THREE.Group(), q = kit(); q.w(2.3, 2, 0.05, 0, 1, -0.27, '#a87040'); for (const s of [-1.13, 1.13]) q.w(0.05, 2, 0.55, s, 1, 0, '#8a5a30'); for (const y of [0.2, 0.82, 1.44]) { q.w(2.26, 0.04, 0.55, 0, y - 0.02, 0, '#cf9a64'); q.w(2.26, 0.12, 0.03, 0, y - 0.08, 0.28, '#1f6f6b'); } q.w(2.4, 0.07, 0.64, 0, 2.03, 0, '#7a4c26'); q.into(g); addTo(g, x + sx, 0, sz); g.rotation.y = r * Math.PI / 2; g.updateMatrix(); SHELF.push(g.matrix.clone()); r % 2 ? wall(x + sx - 0.32, x + sx + 0.32, sz - 1.2, sz + 1.2) : wall(x + sx - 1.2, x + sx + 1.2, sz - 0.35, sz + 0.35);
  }
  K.w(0.8, 0.86, 1.9, x + 2.5, 0.43, -2.4, '#9a6234'); K.w(0.92, 0.07, 2, x + 2.5, 0.89, -2.4, '#c98d55'); K.q(0.34, 0.09, 0.4, x + 2.55, 0.97, -2.9, '#2b2d33'); K.p(at(box(0.035, 0.27, 0.4).rotateZ(-0.18), x + 2.55, 1.2, -2.9), '#22242a'); K.p(at(cyl(0.17, 0.15, 0.03, 20), x + 2.5, 0.96, -1.8), '#d5d9db'); wall(x + 2.05, x + 2.95, -3.4, -1.4); { const g = new THREE.Group(); K.into(g); addTo(g); }
  lampAt(addTo, x - 1.6, 2.45, -2.6); lampAt(addTo, x + 1.6, 2.45, -5.2); 
  const o = person(S.shop2.mgr); o.g.traverse(q => { q.userData.keep = true; }); addTo(o.g, x + 3.45, 0, -2.4); o.g.rotation.y = -Math.PI / 2; crew.push({ o, x: x + 3.45, z: -2.4, r: -Math.PI / 2 }); hit(box(1.9, 2, 2.1), x + 3, 1, -2.4, { type: 'manager' }, G);
  { const at = { stocker: [[-3.3, -4], [-3.3, -6.2], [-0.8, -6.1], [1.5, -6.1], [3.1, -6]], cashier: [[3.45, -1.5], [3.45, -3.3], [4.1, -1.9], [4.1, -2.9], [4.1, -3.7]], cleaner: [[-0.6, -4], [1, -3.6], [-1.6, -5], [0.4, -5], [1.8, -4.8]], courier: [[-1.9, -0.9], [-2.7, -0.9], [-3.5, -0.9], [1.6, -0.8], [-4.2, -0.9]] }; for (const [k, P] of Object.entries(at)) for (let i = 0; i < Math.min(5, S.shop2.team?.[k] || 0); i++) { const c = person(k), [a, b] = P[i], r = k === 'cashier' ? -Math.PI / 2 : k === 'stocker' ? (a < -3 ? -Math.PI / 2 : a > 3 ? Math.PI / 2 : Math.PI) : 0.3 - i * 0.5; c.g.traverse(q => { q.userData.keep = true; }); addTo(c.g, x + a, 0, b); crew.push({ o: c, x: x + a, z: b, r }); } }
  for (const [k, a, b, r] of [['men', -2.9, -2.9, -Math.PI / 2], ['elders', 0.5, -6, Math.PI]]) { const c = person(k); c.g.traverse(q => { q.userData.keep = true; }); c.basket.visible = true; addTo(c.g, x + a, 0, b); crew.push({ o: c, x: x + a, z: b, r, shopper: 1 }); }
}
const M4 = new THREE.Matrix4();
/** ژمارەی کاڵای سەر ڕەفەکان بەپێی کۆگای دووکانی دووەم */
export function stockShelves() {
  if (!S.shop2 || !SHELF.length) return; const ids = ['rice', 'tea', 'dates', 'oliveoil', 'honey', 'lentil', 'kulicha', 'sugar', 'soap', 'raisin']; if (!goods) { goods = ids.map(id => { const m = new THREE.InstancedMesh(A.product[id].geo, A.mat, 70); m.userData.keep = true; m.castShadow = false; m.frustumCulled = false; G.add(m); return m; }); }
  const full = Math.min(1, S.shop2.stock / 1000000); goods.forEach(m => { m.count = 0; }); let i = 0;
  for (const sm of SHELF) for (const y of [0.2, 0.82, 1.44]) for (const s of [-1, 1]) { const g = goods[i % ids.length], p = byId[ids[i % ids.length]], a = A.product[p.id], cols = Math.max(2, Math.min(4, Math.floor(1 / (a.w * 1.1)))), n = cols * 2, sx = 1.05 / cols, k = Math.round(n * Math.max(0, Math.min(1, full * 1.6 - ((i * 7) % 10) / 16))); i++; for (let j = 0; j < k && g.count < 70; j++) { M4.makeTranslation(s * 0.56 + (j % cols - (cols - 1) / 2) * sx, y, 0.24 - a.d / 2 - Math.floor(j / cols) * a.d * 1.15).premultiply(sm); g.setMatrixAt(g.count++, M4); } }
  goods.forEach(m => { m.instanceMatrix.needsUpdate = true; m.visible = m.count > 0; });
}
// ───── پیکاب ─────
export function pickupModel(load = 0) {
  const g = new THREE.Group(); g.add(vehicle('pickup'));
  if (load) { const ids = ['rice', 'tea', 'dates', 'soap', 'sugar', 'honey', 'lentil', 'milk'].filter(k => A.boxMat[k]); g.userData.boxes = []; for (let i = 0; i < Math.min(12, load); i++) { const m = mesh(A.boxGeo, A.boxMat[ids[i % ids.length]]); m.userData.keep = true; m.position.set(-1.9 + (i % 4) * 0.46, 0.68 + Math.floor(i / 8) * 0.36, -0.36 + (Math.floor(i / 4) % 2) * 0.72); g.add(m); g.userData.boxes.push(m); } } return g;
}
export const parking = () => ({ x: -W.hw - 14.2 - NB, z: 2.2 });

// ───── وێستگەی گەڕان ─────
export const STOP = { x: -11.6, z: 4.45 };
function tourStop() {
  const { x, z } = STOP, P = [], { b, q } = mk(P); q(at(cyl(0.055, 0.07, 2.9, 12), 0, 1.45, 0), '#3a3f45'); q(at(cyl(0.19, 0.22, 0.12, 18), 0, 0.06, 0), '#6f757a'); q(at(cyl(0.43, 0.43, 0.07, 32).rotateX(Math.PI / 2), 0, 2.75, 0), '#d9ab4c'); for (const s of [-1, 1]) { q(at(cyl(0.37, 0.37, 0.02, 32).rotateX(Math.PI / 2), 0, 2.75, s * 0.036), '#1f6f6b'); q(at(new THREE.ConeGeometry(0.17, 0.26, 3).scale(1, 1, 0.12), -0.06, 2.72, s * 0.05), '#fff3d6'); q(at(new THREE.ConeGeometry(0.12, 0.17, 3).scale(1, 1, 0.12), 0.13, 2.68, s * 0.055), '#cfe9ee'); q(at(cyl(0.05, 0.05, 0.02, 14).rotateX(Math.PI / 2), 0.13, 2.93, s * 0.048), '#f5b83d'); }
  b(1.5, 0.07, 0.42, 1.1, 0.47, 0, '#b5793f'); b(1.5, 0.32, 0.06, 1.1, 0.82, 0.2, '#b5793f'); for (const s of [-0.62, 0.62]) { b(0.07, 0.46, 0.4, 1.1 + s, 0.23, 0, '#3a3f45'); b(0.06, 0.55, 0.06, 1.1 + s, 0.72, 0.22, '#3a3f45'); } addTo(mesh(merge(P), A.outMat), x, 0, z); wall(x - 0.12, x + 0.12, z - 0.12, z + 0.12); wall(x + 0.35, x + 1.85, z - 0.2, z + 0.25);
  board(addTo, 'گەڕان', x, 2.05, z - 0.075, 0.95); G.children.at(-1).rotation.y = Math.PI; board(addTo, 'گەڕان', x, 2.05, z + 0.075, 0.95); hit(box(2.9, 3.1, 0.7), x + 0.9, 1.55, z, { type: 'tour' }, G);
}

// ───── ڕێبواران: لەگەڵ گەشەی شاردا زیاد دەبن ─────
function makeFolk() {
  const lv = streetLevel(), n = tier() === 0 ? Math.max(1, 3 + lv) : Math.max(2, Math.min(11, 3 + doneCount() + lv * 2)); while (folk.length > n) W.scene.remove(folk.pop().o.g);
  while (folk.length < n) { const i = folk.length, kind = ['men', 'women', 'elders', 'men', 'kids', 'women', 'men', 'kids'][i], o = person(kind), v = i % 2 ? -1 : 1; if (i % 3 === 0) o.bag.visible = true; W.scene.add(o.g); folk.push({ o, x: rand(-40, 40), z: 14.35 + (i % 3) * 0.22, v, s: kind === 'elders' ? 0.85 : rand(1.05, 1.4), stop: 0 }); }
}
export function updateTown(dt, me, on) {
  tickLife(dt, me); if (!on) return; tickRahim(dt, me); const L = 58; for (const f of folk) { let mv = true; if (f.stop > 0) { f.stop -= dt; mv = false; } else { f.x += f.v * f.s * dt; if (Math.random() < dt * 0.03) f.stop = rand(2, 5); if (Math.abs(f.x) > L) f.v = -Math.sign(f.x); } const near = Math.abs(f.x - me.x) < 45; f.o.g.visible = near; if (near) animate(f.o, dt, f.x, f.z, mv ? f.v * Math.PI / 2 : Math.PI, mv, f.s); }
  const s = site('shop2'); if (S.shop2 && Math.abs(me.x - s.x) < 18) for (const c of crew) animate(c.o, dt, c.x, c.z, c.r, false, 1, { reach: c.shopper ? Math.max(0, Math.sin(c.o.idle * 0.7)) * 0.7 : 0 });
}

// ───── وێنەی بچووکی بیناکان بۆ دەفتەرەکە ─────
const pics = {};
export function cityPics() {
  if (Object.keys(pics).length) return pics; const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(300, 190, false); const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 300 / 190, 0.5, 90), sun = new THREE.DirectionalLight('#fff1d8', 2.4), old = A.outMat.color.clone(), n0 = U.uNight.value, s0 = U.uSnow.value; U.uNight.value = U.uSnow.value = 0; sun.position.set(6, 11, 12); sc.add(sun, new THREE.HemisphereLight('#ffffff', '#c9b8a0', 1.9)); A.outMat.color.set('#ffffff');
  for (const p of PROJECTS) { const P = []; GEN[p.id](mk(P), P); const m = new THREE.Mesh(merge(P), A.outMat), k = { mizgawt: [30, 15, 7.4], qutabi: [21, 8, 3.2], faqir: [22, 7, 1.8], aw: [17, 9, 0.4], yatim: [19, 7, 3.2], naxosh: [17, 6, 2.9] }[p.id]; sc.add(m); cam.position.set(k[0] * 0.42, k[1], k[0] * 0.78); cam.lookAt(0, k[2], -4); r.render(sc, cam); pics[p.id] = r.domElement.toDataURL('image/png'); sc.remove(m); m.geometry.dispose(); }
  U.uNight.value = n0; U.uSnow.value = s0; A.outMat.color.copy(old); A.outMat.needsUpdate = A.mat.needsUpdate = true; r.dispose(); r.forceContextLoss(); return pics;
}
