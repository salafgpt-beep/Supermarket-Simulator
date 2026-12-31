// ───────── ئامێرە نوێیەکان: جێبی گرانبەها، پاس، لۆری و تراکتۆر؛ ژوورەوەی سەیارە و ترافیک لایت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { A, part, merge, at, box, cyl, soft, canvas, texture, fitText } from './assets.js';
import { mesh, W } from './world.js';
import { tag, TAG } from './look.js';
import { vehicle } from './vehicles.js';
import { t } from './i18n.js';

const RX = Math.PI / 2, tyre = (P, x, z, r, w) => { P.push(part(at(cyl(r, r, w, 22).rotateX(RX), x, r, z), '#1b1c1f'), part(at(cyl(r * 0.56, r * 0.56, w + 0.02, 16).rotateX(RX), x, r, z), '#b9bec2'), part(at(cyl(r * 0.18, r * 0.18, w + 0.05, 10).rotateX(RX), x, r, z), '#5b6166')); };
/** پێشەوە بەرەو +x، وەک ئۆتۆمبێلەکانی تر */
const BUILD = {
  jeep(c) {
    const P = [], b = (w, h, d, x, y, z, k = c) => P.push(part(at(soft(w, h, d, 0.05), x, y, z), k)), q = (w, h, d, x, y, z, k) => P.push(part(at(box(w, h, d), x, y, z), k)); for (const x of [1.42, -1.42]) for (const z of [-0.86, 0.86]) tyre(P, x, z, 0.43, 0.3);
    b(4.5, 0.62, 1.86, 0, 0.88, 0); b(1.35, 0.22, 1.78, 1.45, 1.26, 0); b(2.95, 0.74, 1.76, -0.62, 1.6, 0); q(2.7, 0.06, 1.7, -0.62, 1.99, 0, '#17181b'); for (const x of [1.42, -1.42]) for (const z of [-0.95, 0.95]) q(1.1, 0.1, 0.1, x, 1.0, z, '#17181b');
    for (const s of [-1, 1]) { for (const [x, w] of [[0.32, 0.72], [-0.55, 0.86], [-1.5, 0.82]]) q(w, 0.46, 0.02, x, 1.64, s * 0.885, '#1c2a33'); q(0.05, 0.04, 0.24, 0.1, 1.16, s * 0.94, '#c9cdd0'); q(0.05, 0.04, 0.24, -0.9, 1.16, s * 0.94, '#c9cdd0'); q(2.3, 0.07, 0.2, 0, 0.5, s * 1.0, '#17181b'); b(0.12, 0.2, 0.22, 0.78, 1.5, s * 1.04, '#17181b'); q(2.4, 0.05, 0.05, -0.62, 2.08, s * 0.72, '#c9cdd0'); }
    q(0.02, 0.5, 1.5, 0.87, 1.62, 0, '#1c2a33'); q(0.02, 0.44, 1.4, -2.1, 1.66, 0, '#1c2a33'); q(0.08, 0.36, 1.1, 2.26, 1.05, 0, '#17181b'); for (let i = -3; i < 4; i++) q(0.1, 0.32, 0.06, 2.28, 1.05, i * 0.15, '#c9cdd0'); b(0.2, 0.24, 1.9, 2.3, 0.62, 0, '#2b2e33'); b(0.2, 0.24, 1.9, -2.3, 0.62, 0, '#2b2e33');
    for (const s of [-1, 1]) { P.push(tag(part(at(cyl(0.13, 0.13, 0.06, 16).rotateZ(RX), 2.27, 1.08, s * 0.72), '#fff6dc'), TAG.glow)); q(0.05, 0.3, 0.12, -2.27, 1.12, s * 0.82, '#c8202c'); } P.push(part(at(cyl(0.36, 0.36, 0.22, 20).rotateZ(RX), -2.44, 1.3, 0), '#1b1c1f'), part(at(cyl(0.22, 0.22, 0.24, 16).rotateZ(RX), -2.45, 1.3, 0), c)); return P;
  },
  bus(c) {
    const P = [], b = (w, h, d, x, y, z, k = c) => P.push(part(at(soft(w, h, d, 0.08), x, y, z), k)), q = (w, h, d, x, y, z, k) => P.push(part(at(box(w, h, d), x, y, z), k)); for (const x of [2.3, -2.2]) for (const z of [-0.98, 0.98]) tyre(P, x, z, 0.46, 0.28); b(7.6, 1.15, 2.3, 0, 1.0, 0); b(7.6, 1.35, 2.26, 0, 2.2, 0, '#f4f1e8'); q(7.4, 0.1, 2.32, 0, 1.55, 0, '#ffffff'); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) q(1.0, 0.8, 0.02, -3.05 + i * 1.12, 2.16, s * 1.14, '#1c2a33'); q(0.05, 0.3, 0.2, -3.8, 1.0, s * 0.95, '#c8202c'); P.push(tag(part(at(cyl(0.14, 0.14, 0.05, 14).rotateZ(RX), 3.8, 0.9, s * 0.85), '#fff6dc'), TAG.glow)); } q(0.02, 1.0, 2.0, 3.81, 2.1, 0, '#1c2a33'); q(0.95, 1.95, 0.03, 3.05, 1.5, 1.16, '#26323c'); q(0.1, 0.26, 2.2, 3.8, 0.55, 0, '#2b2e33'); q(2.6, 0.2, 1.4, -0.6, 2.95, 0, '#dfe2e0'); return P;
  },
  tractor(c) {
    const P = [], b = (w, h, d, x, y, z, k = c) => P.push(part(at(soft(w, h, d, 0.05), x, y, z), k)), q = (w, h, d, x, y, z, k) => P.push(part(at(box(w, h, d), x, y, z), k)); for (const z of [-0.86, 0.86]) { tyre(P, -0.85, z, 0.78, 0.4); tyre(P, 1.15, z * 0.82, 0.42, 0.26); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.push(part(box(0.12, 0.05, 0.42).rotateZ(a).translate(-0.85 + Math.cos(a) * 0.79, 0.78 + Math.sin(a) * 0.79, z), '#232427')); } b(1.3, 0.1, 0.5, -0.85, 1.62, z); }
    b(1.7, 0.7, 0.76, 0.85, 1.18, 0); q(0.04, 0.5, 0.6, 1.71, 1.16, 0, '#26272b'); q(1.4, 0.4, 0.5, 0.2, 0.75, 0, '#33383d'); b(1.1, 0.4, 0.9, -0.8, 1.2, 0, '#33383d'); b(0.5, 0.14, 0.5, -0.95, 1.5, 0, '#1c1d20'); b(0.12, 0.5, 0.5, -1.2, 1.75, 0, '#1c1d20'); P.push(part(at(cyl(0.05, 0.05, 0.9, 10), 1.1, 1.9, 0.24), '#4b5157'), part(at(new THREE.TorusGeometry(0.2, 0.025, 6, 18).rotateY(RX).rotateZ(-0.5), -0.25, 1.75, 0), '#1c1d20')); for (const x of [-1.4, -0.1]) for (const z of [-0.55, 0.55]) q(0.05, 1.3, 0.05, x, 2.1, z, '#2b2e33'); b(1.7, 0.08, 1.35, -0.75, 2.78, 0); for (const s of [-1, 1]) P.push(tag(part(at(cyl(0.1, 0.1, 0.05, 12).rotateZ(RX), 1.72, 1.35, s * 0.28), '#fff6dc'), TAG.glow)); return P;
  },
};
const GEO = {};
/** ئۆتۆمبێلێک بە ڕەنگ و پیسییەوە. d: ٠ پاک تا ٣ پیس */
export function fleetModel(k, tint, d = 0) {
  const c = new THREE.Color(tint || '#ffffff').lerp(new THREE.Color('#9a8460'), d * 0.17); if (!BUILD[k]) return vehicle(k, tint || d ? '#' + c.getHexString() : undefined, tint ? (k === 'suv' ? 2.1 : 1.25) : 1);
  const base = new THREE.Color(tint || { jeep: '#1d2024', bus: '#1f6fb0', tractor: '#c8202c' }[k]).lerp(new THREE.Color('#9a8460'), d * 0.17), id = k + base.getHexString(), g = new THREE.Group(), m = mesh(GEO[id] ??= merge(BUILD[k]('#' + base.getHexString())), A.outMat); m.userData.keep = true; g.add(m); return g;
}
/** ژوورەوەی سەیارە: داشبۆرد، سوکان و پایەی جام. پێشەوە بەرەو +z، شۆفێر لە لای چەپ */
let cab = null;
export function cabin(y = 0) {
  if (!cab) { const P = [], b = (w, h, d, x, Y, z, c, rx = 0) => P.push(part(at(soft(w, h, d, 0.03).rotateX(rx), x, Y, z), c)); b(1.7, 0.26, 0.42, 0, 0.98, 1.0, '#565c66', 0.12); b(1.7, 0.05, 0.5, 0, 1.12, 1.04, '#6a717c', 0.1); b(0.44, 0.16, 0.06, 0.36, 1.16, 0.86, '#3a3f47', -0.4); b(0.4, 0.2, 0.05, -0.1, 1.06, 0.79, '#1f5f7a', -0.15); b(0.1, 0.62, 0.08, 0.86, 1.4, 0.92, '#5a606a', -0.5); b(0.1, 0.62, 0.08, -0.86, 1.4, 0.92, '#5a606a', -0.5); b(1.7, 0.08, 0.1, 0, 1.68, 0.78, '#5a606a'); b(0.26, 0.09, 0.03, 0, 1.58, 0.76, '#8fa3ad'); P.push(tag(part(at(box(0.34, 0.09, 0.01).rotateX(-0.4), 0.36, 1.17, 0.825), '#8df0b8'), TAG.glow));
    const g = new THREE.Group(); g.add(mesh(merge(P), A.outMat, false)); const w = new THREE.Group(); w.position.set(0.36, 1.06, 0.66); w.rotation.x = -0.45; w.add(mesh(merge([part(new THREE.TorusGeometry(0.175, 0.02, 8, 30), '#3a3f47'), part(box(0.32, 0.035, 0.025), '#4a505a'), part(at(box(0.035, 0.16, 0.025), 0, -0.08), '#26282d'), part(at(cyl(0.05, 0.05, 0.04, 16).rotateX(RX), 0, 0), '#3a3f45')]), A.outMat, false)); g.add(w); g.traverse(o => { o.userData.keep = true; o.frustumCulled = false; }); g.userData.w = w; cab = g; }
  cab.position.y = y; return cab;
}

// ───── ترافیک لایت و کامێرای خێرایی ─────
export const LIGHT = { x: -2, red: false, t: 0 }; let L3 = null;
export function buildLights(scene) {
  if (L3) return; const P = [], g = new THREE.Group(), b = (w, h, d, x, y, z, c) => P.push(part(at(box(w, h, d), x, y, z), c)); for (const [x, z, s] of [[LIGHT.x - 2.9, 13.45, 1], [LIGHT.x + 2.4, 5.0, -1]]) { P.push(part(at(cyl(0.04, 0.05, 3.6, 10), x, 1.8, z), '#33383d')); b(0.32, 0.92, 0.3, x, 3.4, z, '#1c1f24'); } { const x = LIGHT.x + 16; P.push(part(at(cyl(0.06, 0.08, 3.2, 10), x, 1.6, 5.0), '#8d9296')); b(0.5, 0.34, 0.36, x, 3.3, 5.0, '#e9ecec'); P.push(part(at(cyl(0.1, 0.1, 0.1, 14).rotateZ(RX), x - 0.28, 3.3, 5.0), '#17181b')); const [c, q] = canvas(256, 256); q.fillStyle = '#fff'; q.beginPath(); q.arc(128, 128, 124, 0, 7); q.fill(); q.strokeStyle = '#c8202c'; q.lineWidth = 26; q.beginPath(); q.arc(128, 128, 108, 0, 7); q.stroke(); q.fillStyle = '#17181b'; fitText(q, t('٥٠'), 128, 136, 150, 120); for (const r of [1, -1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.34, 28), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.6 })); m.position.set(x + r * 0.02, 2.4, 4.9); m.rotation.y = r * RX; g.add(m); } }
  g.add(mesh(merge(P), A.outMat)); g.userData.b = []; for (const [x, z, s] of [[LIGHT.x - 2.9, 13.45, -1], [LIGHT.x + 2.4, 5.0, 1]]) for (const [i, y] of [[0, 3.68], [1, 3.4], [2, 3.12]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshBasicMaterial({ color: '#222' })); m.position.set(x + s * 0.15, y, z); g.add(m); g.userData.b.push([i, m]); } g.traverse(o => { o.userData.keep = true; }); scene.add(g); L3 = g;
}
/** سوور ٨ چرکە، سەوز ١٤، زەرد ٢ */
export const hideLights = v => { if (L3) L3.visible = !v; };
export function tickLights(dt) { LIGHT.t = (LIGHT.t + dt) % 24; const k = LIGHT.t < 8 ? 0 : LIGHT.t < 22 ? 2 : 1; LIGHT.red = k === 0; W.redX = LIGHT.red ? LIGHT.x : undefined; if (L3 && L3.userData.k !== k) { L3.userData.k = k; for (const [i, m] of L3.userData.b) m.material.color.set(i === k ? ['#ff3b2f', '#ffc22f', '#3be06a'][i] : '#262a2e'); } }
