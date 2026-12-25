// ───────── عەرەبانەی بازاڕکردن، سەبەتە و نیشانەی سەرە ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S } from './state.js';
import { A, part, merge, at, box, cyl, soft, texture, canvas } from './assets.js';
import { W } from './world.js';

const BAY = { x: -3.5, z: 0.66, step: 0.19 }; export const TAKE = [-2.95, 1.62];
let geo = null, rest = [], free = 0; export const total = () => 4 + S.stage;
function cart() {
  if (geo) return geo; const P = [], q = (g, c) => P.push(part(g, c)), M = '#c3c8cb', R = '#1f8a80'; const L = 0.52, w = 0.4;
  for (let i = 0; i < 4; i++) { const y = 0.5 + i * 0.09, k = 1 + i * 0.035; for (const s of [-1, 1]) q(at(cyl(0.006, 0.006, L * k, 5).rotateX(Math.PI / 2), s * w / 2 * k, y, 0), M); for (const s of [-1, 1]) q(at(cyl(0.006, 0.006, w * k, 5).rotateZ(Math.PI / 2), 0, y, s * L / 2 * k), M); }
  for (let i = 0; i < 7; i++) { const z = -L / 2 + L * i / 6; for (const s of [-1, 1]) q(at(cyl(0.004, 0.004, 0.29, 4).rotateZ(-s * 0.075), s * (w / 2 + 0.011), 0.635, z), M); q(at(cyl(0.004, 0.004, w, 4).rotateZ(Math.PI / 2), 0, 0.5, z), M); } for (let i = 1; i < 6; i++) { const x = -w / 2 + w * i / 6; q(at(cyl(0.004, 0.004, L, 4).rotateX(Math.PI / 2), x, 0.5, 0), M); for (const s of [-1, 1]) q(at(cyl(0.004, 0.004, 0.29, 4), x, 0.635, s * (L / 2 + 0.011)), M); }
  for (const s of [-1, 1]) { q(at(cyl(0.012, 0.012, 0.52, 7).rotateX(-0.12), s * 0.19, 0.74, -L / 2 - 0.045), M); q(at(cyl(0.012, 0.012, 0.6, 7).rotateX(Math.PI / 2), s * 0.17, 0.15, 0), M); q(at(cyl(0.012, 0.012, 0.4, 7).rotateX(0.2), s * 0.18, 0.33, -L / 2 + 0.03), M); q(at(cyl(0.012, 0.012, 0.4, 7).rotateX(-0.2), s * 0.18, 0.33, L / 2 - 0.05), M); for (const z of [-0.27, 0.27]) { q(at(cyl(0.05, 0.05, 0.028, 14).rotateZ(Math.PI / 2), s * 0.17, 0.05, z), '#22252a'); q(at(cyl(0.02, 0.02, 0.032, 8).rotateZ(Math.PI / 2), s * 0.17, 0.05, z), M); q(at(box(0.02, 0.07, 0.02), s * 0.17, 0.12, z), '#8d9296'); } }
  q(at(cyl(0.017, 0.017, 0.42, 10).rotateZ(Math.PI / 2), 0, 0.985, -L / 2 - 0.075), R); q(at(soft(0.2, 0.08, 0.012, 0.005), 0, 0.72, L / 2 + 0.03), R); return geo = merge(P);
}
const make = () => { const m = new THREE.Mesh(cart(), A.mat); m.castShadow = true; m.userData.keep = true; return m; };
/** عەرەبانە ڕیزکراوەکان لە بەردەم دووکان، سەبەتەکان و نیشانەی سەر زەوی */
export function buildBay(add, wall, queue) {
  rest = []; for (let i = 0; i < total(); i++) { const m = make(); m.rotation.y = Math.PI / 2; add(m, BAY.x - i * BAY.step, 0, BAY.z); rest.push(m); } free = total() - used(); show(); const n = total() * BAY.step; wall(BAY.x - n - 0.2, BAY.x + 0.32, BAY.z - 0.24, BAY.z + 0.24);
  const P = []; P.push(part(at(cyl(0.022, 0.022, n + 0.75, 10).rotateZ(Math.PI / 2), BAY.x - n / 2 + 0.05, 0.62, BAY.z + 0.33), '#c49a4a')); for (const x of [BAY.x + 0.42, BAY.x - n - 0.32]) { P.push(part(at(cyl(0.022, 0.022, 0.62, 10), x, 0.31, BAY.z + 0.33), '#c49a4a')); P.push(part(at(cyl(0.06, 0.07, 0.03, 14), x, 0.015, BAY.z + 0.33), '#5b3a1f')); } const g = new THREE.Mesh(merge(P), A.outMat); g.castShadow = true; add(g);
  const [c, x] = canvas(128, 128); x.fillStyle = '#f3d27a'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#1f6f6b'; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill(); x.fillStyle = '#fbf0d6'; for (const s of [-1, 1]) { x.save(); x.translate(64 + s * 17, 64); x.rotate(s * 0.12); x.beginPath(); x.ellipse(0, -10, 10, 17, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, 18, 8, 10, 0, 0, 7); x.fill(); x.restore(); }
  const mt = new THREE.MeshStandardMaterial({ map: texture(c), transparent: true, opacity: 0.86, roughness: 0.6, depthWrite: false }); queue.forEach(([qx, qz, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44).rotateX(-Math.PI / 2).rotateY(r + Math.PI), mt); m.receiveShadow = true; add(m, qx, 0.009, qz); });
}
const out = new Set(), used = () => out.size, show = () => rest.forEach((m, i) => { m.visible = i >= total() - free; });
export function takeCart(c) { if (free <= 0 || c.cart) return false; free--; const m = make(), g = new THREE.Group(); g.add(m); W.scene.add(g); c.cart = { g, x: c.x, z: c.z + 0.1, r: c.rot, n: 0, side: 0 }; out.add(c); show(); return true; }
const mini = id => { const p = A.product[id], m = new THREE.Mesh(p.geo, A.mat); m.userData.keep = true; m.castShadow = true; m.scale.setScalar(Math.min(1, 0.22 / Math.max(p.w, p.h, p.d))); return m; };
/** کاڵایەک دەخاتە عەرەبانە یان سەبەتەکەوە */
export function carry(c, id) {
  const m = mini(id); if (c.cart) { const i = c.cart.n++; m.position.set((i % 2 ? 1 : -1) * 0.09 + (i % 3 - 1) * 0.012, 0.512 + Math.floor(i / 6) * 0.12, -0.16 + (Math.floor(i / 2) % 3) * 0.16); m.rotation.y = i * 1.3; m.userData.good = 1; c.cart.g.add(m); return; }
  const b = c.o.basket, i = b.children.length; if (i > 3) return; m.scale.multiplyScalar(0.72); m.position.set([0.04, -0.05, 0.02, -0.02][i], -0.31 + (i > 1 ? 0.04 : 0), [0.03, 0, -0.06, 0.05][i]); m.rotation.y = i * 1.7; b.add(m);
}
export function unload(c) { c.o.basket.visible = false; c.o.basket.clear(); if (c.cart) for (const m of [...c.cart.g.children]) if (m.userData.good) c.cart.g.remove(m); }
/** کیسەکە دەچێتە ناو عەرەبانەکە */
export function bagIn(c) { if (!c.cart) return false; const m = new THREE.Mesh(c.o.bag.geometry, A.mat); m.castShadow = true; m.userData = { keep: true, good: 1 }; m.position.set(0, 0.9, 0.02); m.rotation.y = Math.PI / 2; c.cart.g.add(m); c.cart.bag = 1; return true; }
export function giveCart(c) { if (!c.cart) return; W.scene.remove(c.cart.g); if (c.cart.bag) c.o.bag.visible = true; c.cart = null; out.delete(c); free = Math.min(total(), free + 1); show(); }
/** کاتی ڕۆیشتن لەپێشەوەیە، کاتی وەستان لە تەنیشتەوە */
export function tickCart(c, dt, moving) {
  const k = c.cart; if (!k) return false; const s = Math.sin(c.rot), q = Math.cos(c.rot), f = moving || (c.state === 'queue' && c.spot > 0) ? 1 : 0, e = c.mates?.[0].grip ? 1 : -1; k.side += (f - k.side) * Math.min(1, dt * 5); const a = k.side, X = c.x + s * 0.66 * a + (e * q * 0.5 - s * 0.05) * (1 - a), Z = c.z + q * 0.66 * a + (-e * s * 0.5 - q * 0.05) * (1 - a), v = Math.min(1, dt * 13); k.x += (X - k.x) * v; k.z += (Z - k.z) * v; let d = c.rot - k.r; d = Math.atan2(Math.sin(d), Math.cos(d)); k.r += d * v; k.g.position.set(k.x, 0, k.z); k.g.rotation.y = k.r; return a > 0.6;
}
export function clearCarts(list) { for (const c of list) if (c.cart) { W.scene.remove(c.cart.g); c.cart = null; } out.clear(); free = total(); show(); }
