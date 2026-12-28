// ───────── وردەکارییەکانی ناو دووکان: مس، سەبەتەی میوە، کیسە، کاتژمێر، ڕۆژژمێر و گوڵدان ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, cal, dateText, isFriday, feast, feastName } from './state.js';
import { num } from './data.js';
import { t } from './i18n.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture, fitText } from './assets.js';
import { tag, TAG, natural } from './look.js';

const PI = Math.PI, CU = '#c4743a', CU2 = '#d78b4a', BR = '#d2a347';
let copper; export const metal = () => copper ??= natural(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.72, roughness: 0.34, envMapIntensity: 2.1 }), 'lit');
// ───── دەفری مس ─────
export const M = {
  tray(r, c = CU) { const P = [part(lathe([[0, 0], [r * 0.86, 0], [r, r * 0.12], [r * 0.97, r * 0.13], [r * 0.84, r * 0.03], [0, r * 0.03]], 30).rotateX(PI / 2), c)]; for (const k of [0.3, 0.62]) P.push(part(at(new THREE.TorusGeometry(r * k, r * 0.018, 4, 30), 0, 0, r * 0.035), BR)); for (let i = 0; i < 12; i++) P.push(part(at(ball(r * 0.045, 6, 4).scale(1, 1, 0.4), Math.cos(i * PI / 6) * r * 0.46, Math.sin(i * PI / 6) * r * 0.46, r * 0.035), BR)); return P; },
  jug(k, c = CU) { const h = PI / 2; return [part(lathe([[0, 0], [0.06, 0], [0.045, 0.02], [0.085, 0.08], [0.095, 0.14], [0.07, 0.21], [0.032, 0.26], [0.036, 0.31], [0.05, 0.33], [0, 0.33]], 20).scale(k, k, k), c), part(at(new THREE.SphereGeometry(0.045, 14, 6, 0, 6.3, 0, h), 0, 0.33).scale(k, k, k), c), part(at(ball(0.012, 8, 6), 0, 0.385).scale(k, k, k), BR), part(new THREE.TorusGeometry(0.08, 0.009, 6, 14, PI).rotateZ(-h).translate(0.055, 0.215, 0).scale(k, k, k), BR), part(cyl(0.008, 0.018, 0.17, 8).rotateZ(0.75).translate(-0.13, 0.2, 0).scale(k, k, k), c), part(at(new THREE.TorusGeometry(0.09, 0.006, 5, 22).rotateX(h), 0, 0.14).scale(k, k, k), BR)]; },
  pot(k, c = CU2) { return [part(lathe([[0, 0], [0.13, 0], [0.155, 0.03], [0.15, 0.14], [0.165, 0.15], [0.15, 0.155], [0.14, 0.15], [0.14, 0.03], [0, 0.02]], 22).scale(k, k, k), c), ...[-1, 1].map(s => part(new THREE.TorusGeometry(0.03, 0.007, 5, 10, PI).rotateZ(-s * PI / 2).translate(s * 0.153, 0.11, 0).scale(k, k, k), BR))]; },
  pan(r, c = CU) { return [part(lathe([[0, 0], [r * 0.85, 0], [r, r * 0.3], [r * 0.96, r * 0.3], [r * 0.82, r * 0.05], [0, r * 0.05]], 24).rotateX(PI / 2).translate(0, -r - 0.24, 0), c), part(at(box(0.024, 0.28, 0.01), 0, -0.13, 0.02), BR), part(at(new THREE.TorusGeometry(0.014, 0.004, 5, 10), 0, 0.012, 0.02), BR)]; },
};
export const move = (P, x, y, z, r = 0) => P.map(g => g.rotateY(r).translate(x, y, z));
/** سەبەتەی چنراو */
function basket(P, x, y, z, r, h, c = '#b98647') { for (let i = 0; i < 4; i++) P.push(part(at(new THREE.TorusGeometry(r * (0.86 + i * 0.05), h / 7, 6, 26).rotateX(PI / 2), x, y + h * (0.14 + i * 0.235), z), i % 2 ? c : '#9c6d36')); P.push(part(at(cyl(r * 0.96, r * 0.82, h * 0.9, 20, true), x, y + h / 2, z), '#a87840'), part(at(cyl(r * 0.84, r * 0.84, 0.01, 18), x, y + 0.01, z), '#8a5f2e')); }
const FRUIT = [['#c2333d', '#a82c3a'], ['#e88a2c', '#f09a3c'], ['#7fae3e', '#94bf4c'], ['#e6b93a', '#d9a42c']];
function fruits(P, x, y, z, r, k) { const [a, b] = FRUIT[k]; let i = 0; for (const [n, q, h] of [[8, 0.68, 0], [5, 0.38, 0.055], [1, 0, 0.1]]) for (let j = 0; j < n; j++, i++) { const an = j / n * 6.283 + h * 9, X = x + Math.cos(an) * r * q, Z = z + Math.sin(an) * r * q; P.push(part(at(ball(0.055, 10, 8).scale(1, 0.94, 1), X, y + h, Z), i % 2 ? a : b)); if (k === 0) P.push(part(at(cyl(0.012, 0.018, 0.022, 6), X, y + h + 0.058, Z), '#8a4a34')); else if (k === 2) P.push(part(at(cyl(0.003, 0.004, 0.03, 4), X, y + h + 0.06, Z), '#5b3a20')); } }
/** سەرەوەی ڕەفە: سەبەتە و دەفری مس */
export function shelfTop(g, i) {
  const P = [], C = [], y = 2.07; if (i % 3 === 0) { basket(P, -0.8, y, 0, 0.17, 0.17); C.push(...move(M.jug(0.95), 0.75, y, 0, 0.6), ...move(M.pot(0.9), 0.32, y, -0.02)); } else if (i % 3 === 1) { C.push(...move(M.tray(0.2).map(q => q.rotateX(-0.22)), -0.7, y + 0.2, -0.12), ...move(M.jug(0.8, CU2), -0.25, y, 0.04, 2.4)); basket(P, 0.72, y, 0, 0.2, 0.14); } else { basket(P, 0, y, 0, 0.19, 0.16); C.push(...move(M.pot(1.05, CU), -0.72, y, 0), ...move(M.jug(0.85), 0.8, y, 0, -0.5)); }
  const a = new THREE.Mesh(merge(P), A.mat), b = new THREE.Mesh(merge(C), metal()); a.receiveShadow = b.receiveShadow = true; g.add(a, b);
}

// ───── کاتژمێر و ڕۆژژمێر ─────
let hands = null, calTex = null, calCtx = null, day = 0;
const FA = ['١٢', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١'];
function clock(add, x, y, z) {
  const [c, g] = canvas(256, 256); g.fillStyle = '#fbf3df'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#1f6f6b'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke(); g.fillStyle = '#2a2118'; FA.forEach((s, i) => { const a = i * PI / 6; g.font = "34px 'Rudaw'"; g.fillText(s, 128 + Math.sin(a) * 90, 130 - Math.cos(a) * 90); }); for (let i = 0; i < 60; i++) { const a = i * PI / 30; g.fillRect(128 + Math.sin(a) * 110 - 1.5, 128 - Math.cos(a) * 110 - 1.5, 3, 3); }
  const o = new THREE.Group(), P = [part(at(new THREE.TorusGeometry(0.25, 0.028, 10, 36), 0, 0, 0.02), '#7a4c26'), part(cyl(0.25, 0.25, 0.03, 30).rotateX(PI / 2), '#5b3a1f')]; for (let i = 0; i < 8; i++) P.push(part(box(0.05, 0.05, 0.03).rotateZ(PI / 4).translate(Math.cos(i * PI / 4) * 0.285, Math.sin(i * PI / 4) * 0.285, 0.01), '#d2a347')); o.add(new THREE.Mesh(merge(P), A.mat)); const f = new THREE.Mesh(new THREE.CircleGeometry(0.235, 36), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.5 })); f.position.z = 0.02; o.add(f);
  const hm = new THREE.MeshBasicMaterial({ color: '#1c1a18' }), mk = (w, l, zz, col) => { const m = new THREE.Mesh(at(box(w, l, 0.004), 0, l / 2 - 0.02, zz), col || hm); o.add(m); return m; }; hands = [mk(0.016, 0.13, 0.03), mk(0.011, 0.19, 0.034)]; o.add(new THREE.Mesh(at(cyl(0.012, 0.012, 0.012, 10).rotateX(PI / 2), 0, 0, 0.036), hm)); o.rotation.y = -PI / 2; add(o, x, y, z);
}
function drawCal() {
  const g = calCtx; g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 256, 320); const f = feast(), hol = f || isFriday(); g.fillStyle = hol ? '#a3242f' : '#1f6f6b'; g.fillRect(0, 0, 256, 74); g.fillStyle = '#fff6e0'; fitText(g, t(dateText()), 128, 40, 226, 40); g.fillStyle = '#1c2230'; g.font = "150px 'Rudaw'"; g.fillText(num(cal().i + 1), 128, 172); g.fillStyle = '#7a6a52'; fitText(g, f ? t(feastName(f)) : isFriday() ? t('هەینی') : `${t('ڕۆژی')} ${num(S.day)}`, 128, 284, 220, 36); g.fillStyle = '#e4d8bf'; g.fillRect(20, 250, 216, 3); calTex.needsUpdate = true; day = S.day;
}
/** کاتژمێرەکە کاتی ڕاستەقینەی یارییەکە پیشان دەدات */
export function tickInterior() { if (!hands) return; const m = S.time; hands[0].rotation.z = -(m / 720) * PI * 2; hands[1].rotation.z = -(m % 60) / 60 * PI * 2; if (day !== S.day) drawCal(); }

/** W: جیهان، K: کۆکەرەوەی دار، wall: بەرکەوتن */
export function details(add, W, K, wall) {
  const hw = W.hw, D = W.D, P = [], C = [], H = W.CEIL;
  // ڕەفەی مس لەسەر مێزی کۆمپیوتەرەکە
  { const x = -hw + 0.17, y = 1.84, z = -1.2; K.w(0.3, 0.045, 1.6, x, y, z, '#8a5a30'); for (const s of [-0.62, 0, 0.62]) { K.w(0.2, 0.05, 0.05, x - 0.04, y - 0.06, z + s, '#6b421f'); K.wg(box(0.04, 0.24, 0.05).rotateZ(-0.7).translate(x - 0.03, y - 0.12, z + s), '#6b421f'); } C.push(...move(M.jug(1.05), x + 0.02, y + 0.022, z - 0.62, 1.9), ...move(M.pot(0.95), x + 0.02, y + 0.022, z - 0.24), ...move(M.tray(0.17).map(q => q.rotateX(-0.2)), x - 0.08, y + 0.19, z + 0.16, PI / 2), ...move(M.jug(0.8, CU2), x + 0.03, y + 0.022, z + 0.58, 2.6)); }
  // تاوە مسەکان بە بنمیچەوە
  { const y = 2.98, z = -0.62; K.wg(at(cyl(0.022, 0.022, 1.9, 8).rotateZ(PI / 2), 1.35, y, z), '#5b3a1f'); for (const x of [0.5, 2.2]) P.push(part(at(cyl(0.006, 0.006, H - y - 0.05, 5), x, (H + y) / 2, z), '#3a3f45')); [0.17, 0.13, 0.2, 0.12, 0.15].forEach((r, i) => C.push(...move(M.pan(r, i % 2 ? CU2 : CU), 0.62 + i * 0.37, y - 0.025, z, 0.25 - i * 0.1))); }
  // سەبەتەی میوە لە ژێر پەنجەرەکە
  { const z = -0.46; K.w(1.86, 0.05, 0.44, 1.12, 0.4, z, '#a8743f'); K.w(1.7, 0.09, 0.04, 1.12, 0.33, z - 0.19, '#7a4c26'); for (const s of [-0.84, 0.84]) for (const q of [-0.16, 0.16]) K.w(0.06, 0.4, 0.06, 1.12 + s, 0.2, z + q, '#7a4c26'); for (let i = 0; i < 4; i++) { const x = 0.42 + i * 0.467; const c = i % 2 ? '#c4924f' : '#b98647'; K.w(0.43, 0.03, 0.4, x, 0.435, z, '#8a5a30'); for (const s of [-1, 1]) { K.w(0.43, 0.13, 0.025, x, 0.48, z + s * 0.2, c); K.w(0.025, 0.13, 0.4, x + s * 0.205, 0.48, z, c); } } wall(0.15, 2.1, -0.72, -0.15); }
  // گوڵدانی گەورە لای دەرگا
  for (const [x, z] of [[-0.45, -0.46], [-3.5, -0.46]]) { if (x < -hw + 1.3) continue; P.push(part(at(lathe([[0, 0], [0.15, 0], [0.2, 0.1], [0.21, 0.3], [0.17, 0.4], [0.2, 0.44], [0.17, 0.44], [0, 0.41]], 20), x, 0, z), '#2d6f78')); for (let k = 0; k < 10; k++) P.push(part(box(0.05, 0.05, 0.012).rotateZ(PI / 4).translate(0, 0.2, 0.205).rotateY(k * 0.628).translate(x, 0, z), k % 2 ? '#e2b04a' : '#f4ead2')); for (let k = 0; k < 15; k++) { const a = k * 2.4, l = 0.55 + (k % 4) * 0.13, tl = 0.24 + (k % 3) * 0.2, n = 5; for (let q = 0; q < n; q++) { const v = (q + 0.5) / n, w = 0.05 * Math.sin(PI * Math.min(1, v * 0.9 + 0.12)); P.push(part(box(w * 2, l / n * 1.06, 0.006).rotateX(tl * v * 1.8).translate(0, 0.4 + l * v * (1 - tl * v * 0.42), l * v * v * tl * 1.25).rotateY(a).translate(x, 0, z), ['#3f7d3a', '#4f9146', '#35702f'][k % 3])); } } wall(x - 0.2, x + 0.2, z - 0.2, z + 0.3); }
  // کیسەکان: شوێنی هەڵواسین لە تەنیشت کاشێر
  { const x = hw - 0.42, z = -0.46; for (const s of [-0.3, 0.3]) { P.push(part(at(cyl(0.018, 0.018, 1.25, 8), x + s, 0.62, z), '#5b3a1f'), part(at(box(0.05, 0.03, 0.4), x + s, 0.015, z), '#5b3a1f')); } P.push(part(at(cyl(0.014, 0.014, 0.62, 8).rotateZ(PI / 2), x, 1.24, z), '#c49a4a')); for (let i = 0; i < 5; i++) { const Z = z - 0.12 + i * 0.05; P.push(part(at(box(0.42, 0.52, 0.03), x, 0.86, Z), i % 2 ? '#e9d8b4' : '#f3e6c8'), part(at(box(0.424, 0.07, 0.032), x, 0.8, Z), '#a3242f')); for (const s of [-0.1, 0.1]) P.push(part(at(new THREE.TorusGeometry(0.05, 0.006, 5, 10, PI), x + s, 1.12, Z), '#8a5a30')); } wall(x - 0.4, x + 0.42, z - 0.25, z + 0.3); }
  // پەراوێزی دار بە نەخشی لۆزە لە ژێر بنمیچ
  for (const s of [-1, 1]) { K.w(0.08, 0.13, D, s * (hw - 0.04), H - 0.2, -D / 2, '#7a4c26'); for (let z = -0.4; z > -D; z -= 0.55) K.wg(box(0.03, 0.09, 0.09).rotateX(PI / 4).translate(s * (hw - 0.085), H - 0.2, z), Math.round(z / 0.55) % 2 ? '#c49a4a' : '#2d7a72'); } K.w(hw * 2, 0.13, 0.08, 0, H - 0.2, -D + 0.04, '#7a4c26'); for (let x = -hw + 0.35; x < hw; x += 0.55) K.wg(box(0.09, 0.09, 0.03).rotateZ(PI / 4).translate(x, H - 0.2, -D + 0.085), Math.round(x / 0.55) % 2 ? '#c49a4a' : '#2d7a72');
  clock(add, hw - 0.03, 2.42, -0.45); const [c, g] = canvas(256, 320); calCtx = g; calTex = texture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.45), new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.85 })); m.rotation.y = -PI / 2; add(m, hw - 0.025, 1.76, -0.45); P.push(part(at(box(0.02, 0.05, 0.4), hw - 0.02, 2, -0.45), '#7a4c26')); drawCal(); tickInterior();
  const a = new THREE.Mesh(merge(P), A.mat), b = new THREE.Mesh(merge(C), metal()); for (const o of [a, b]) { o.castShadow = o.receiveShadow = true; add(o); }
}
