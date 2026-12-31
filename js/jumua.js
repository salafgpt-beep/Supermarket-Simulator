// ───────── ڕۆژی هەینی: بازاڕ دادەخرێت، کار دەوەستێت و خەڵک هەمووی دەچن بۆ مزگەوت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, isFriday } from './state.js';
import { t } from './i18n.js';
import { rand, pick } from './data.js';
import { A, part, merge, at, box, canvas, texture, fitText } from './assets.js';
import { W, mesh } from './world.js';
import { bareSlim, person, barefoot, pray, animate } from './people.js';
import { customers, leave, returnItems, queue } from './customers.js';
import { resetCheckout, pos } from './checkout.js';
import { NB } from './rahim.js';
import { MAIN } from './district.js';
import { site } from './town.js';
import { tier, phone } from './look.js';
import { pr } from './worship.js';
import { me } from './player.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

const PI = Math.PI, NEAR = 11 * 60 + 40; let st = 0, after = 0;
/** ٠ هیچ، ١ نزیکە: دووکانەکان دادەخرێن، ٢ کاتی نوێژ: هیچ کارێک نییە */
export function tickJumua(dt) {
  const n = pr.on === 'jumua' ? 2 : isFriday() && S.open && S.prayed === 0 && S.time >= NEAR ? 1 : 0;
  if (n !== st) { if (n === 1) { ui.toast(t('کاتی نوێژی هەینی نزیکە. بازاڕ دادەخرێت و خەڵک بەرەو مزگەوت دەڕۆن.'), 'good'); sfx.door(); } if (n === 2) everyoneOut(); if (st === 2 && !n) { after = 26; ui.toast(t('نوێژی هەینی تەواو بوو. دووکانەکان دەکرێنەوە.'), 'good'); } st = n; W.jum = n; }
  if (after > 0) after -= dt; shutters(dt); walkers(dt); if (cg) cg.visible = st === 2;
}
/** کاتی بانگ: ئەوەی لە دووکاندایە کاڵاکە دادەنێتەوە و دەڕوات، بێ ئەوەی کەس دڵگران بێت */
function everyoneOut() { resetCheckout(); for (const c of [...customers]) if (c.state !== 'leaving' && c.state !== 'guest' && !c.quiet) { if (c.pay) c.pay = false; returnItems(c); leave(c, false); S.today.left--; } queue.length = 0; void pos; }

// ───── دەرگا لوولکراوەکانی هەموو دووکانەکان ─────
let SH = [], skey = '';
/** x, z ناوەند؛ f: ١ بەرەو باشوور (شەقام)، -١ بەرەو باکوور */
const places = () => { const L = [[0, 0.36, W.hw * 2 - 0.7, 2.86, 1, 'own'], [-W.hw - 0.3 - NB / 2, 0.24, 2.5, 2.46, 1]]; for (const h of MAIN) if (h.shop && !W.shut?.has(h.shop)) L.push([h.x - (h.solo ? 0 : (h.i % 2 ? -1 : 1) * 0.775), h.g - 0.1, 5.6, 2.52, -1]); L.push([1.95, 15.02, 8.5, 2.95, -1]); if (S.shop2) L.push([site('shop2').x, 0.36, 8.8, 2.86, 1]); return L; };
let tag = null; const GEO = {};
function shutters(dt) {
  if (!st && !SH.length) return; const k = [W.hw, !!S.shop2, W.shut?.size].join();
  if (st && k !== skey) { for (const s of SH) s.g.removeFromParent(); skey = k; if (!tag) { const [c, q] = canvas(1024, 256); q.fillStyle = '#1f6f6b'; q.beginPath(); q.roundRect(6, 6, 1012, 244, 36); q.fill(); q.strokeStyle = '#e9c46a'; q.lineWidth = 9; q.beginPath(); q.roundRect(20, 20, 984, 216, 26); q.stroke(); q.fillStyle = '#fff6dc'; fitText(q, t('داخراوە بۆ نوێژی هەینی'), 512, 134, 900, 124); tag = new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.6, transparent: true }); }
    SH = places().map(([x, z, w, h, f, own], i) => { const id = w + '/' + h, geo = GEO[id] ??= (() => { const P = [], n = Math.round(h / 0.15); for (let j = 0; j < n; j++) P.push(part(at(box(w, h / n + 0.004, 0.05 + (j % 2) * 0.022), 0, -(j + 0.5) * h / n, 0), j % 2 ? '#8b9196' : '#9fa6ab')); P.push(part(at(box(w + 0.06, 0.1, 0.12), 0, -h + 0.05, 0), '#5f666b')); return merge(P); })(), g = new THREE.Group(), m = mesh(geo, A.outMat), b = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.5, w * 0.92), Math.min(2.5, w * 0.92) / 4), tag); m.userData.keep = true; g.userData.keep = b.userData.keep = true; b.position.set(own ? -2 : 0, -h * 0.48, f * 0.07); if (f < 0) b.rotation.y = PI; g.add(m, b); g.position.set(x, h, z); g.visible = false; W.scene.add(g); return { g, m, b, x, z, w, h, f, own, i, o: 0, d: i * 0.55 }; }); }
  for (const s of SH) {
    const inside = s.own && Math.abs(me.x) < W.hw + 0.5 && me.z < 1.5, want = s.own ? (st === 2 && !inside ? 1 : 0) : st ? 1 : 0; s.w8 = want !== s.want ? s.d : Math.max(0, (s.w8 || 0) - dt); s.want = want; if (s.w8 > 0 && !(st === 2)) continue;
    const o = s.o; s.o += Math.sign(want - o) * Math.min(Math.abs(want - o), dt * 0.55); if (!o && s.o && Math.hypot(me.x - s.x, me.z - s.z) < 14) sfx.door(); s.g.visible = s.o > 0.01; s.m.scale.y = Math.max(0.02, s.o); s.b.visible = s.o > 0.92;
    const col = W.colliders.some(c => c.jum === s.i), need = s.o > 0.5; if (need && !col) W.colliders.push({ x0: s.x - s.w / 2, x1: s.x + s.w / 2, z0: s.z - 0.1, z1: s.z + 0.1, jum: s.i }); else if (!need && col) W.colliders.splice(W.colliders.findIndex(c => c.jum === s.i), 1);
  }
}

// ───── خەڵکی بەڕێوە بۆ مزگەوت ─────
let WK = [];
const way = () => { const m = W.mosque, s = Math.random() < 0.5 ? -1 : 1, d = Math.random() < 0.62 ? -1 : 1, z = rand(2, 3.1), far = d < 0 ? rand(20, 46) : rand(12, 30), over = Math.random() < 0.3; return [...(over ? [[m.x + d * far, 14.2], [m.x + d * 5, 14.2], [m.x + d * 4, z]] : [[m.x + d * far, z]]), [m.x + s * 0.55, 1.5], [m.x + s * 0.55, -1.2], [m.x + s * 1.85, -3.3], [m.x + s * 1.85, -7.6], [m.x + s * 0.35, m.z + 1.1], [m.x + s * 0.35, m.z - 1.6]]; };
function walkers(dt) {
  const n = st || after > 0 ? (tier() === 0 ? 5 : phone ? 8 : 16) : 0; if (pr.on === 'jumua' && pr.phase === 'pray') { for (const w of WK) w.o.g.visible = false; if (!after) for (const w of WK) w.i = 99; return; }
  while (WK.length > n) W.scene.remove(WK.pop().o.g); while (WK.length < n) { const o = person(pick(['men', 'men', 'men', 'elders'])); o.umbrella = false; o.g.traverse(q => { q.userData.keep = true; }); W.scene.add(o.g); WK.push({ o, i: 99, wait: 0 }); }
  if (!n) return; const back = !st;
  for (const w of WK) {
    if (w.back !== back) { w.back = back; w.i = 99; w.done = 0; } if (!w.p || w.i >= w.p.length) { if (back && w.done) { w.o.g.visible = false; continue; } w.p = way(); if (back) w.p.reverse(); w.done = 1; w.i = 1; [w.x, w.z] = w.p[0]; w.v = w.o.old ? rand(1.05, 1.25) : rand(1.45, 1.9); if (!back && !w.first) { w.first = 1; const q = rand(0, 0.85); w.x += (w.p[1][0] - w.x) * q; w.z += (w.p[1][1] - w.z) * q; } if (back) { w.i = 1 + Math.floor(rand(0, 5)); [w.x, w.z] = w.p[w.i - 1]; } w.wait = back ? rand(0, 7) : rand(0, 1.5); w.r = 0; }
    w.o.g.visible = !(w.wait > 0) && Math.hypot(w.x - me.x, w.z - me.z) < 46; if (w.wait > 0) { w.wait -= dt; continue; }
    const [tx, tz] = w.p[w.i], dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz), s = w.v * dt; let mv = true; if (d <= s) { w.x = tx; w.z = tz; w.i++; } else if (Math.hypot(me.x - w.x - dx / d * 0.7, me.z - w.z - dz / d * 0.7) < 0.55 && !me.ride) { w.x += -dz / d * s * 0.6; w.z += dx / d * s * 0.6; } else { w.x += dx / d * s; w.z += dz / d * s; }
    let a = Math.atan2(dx, dz) - w.r; a = Math.atan2(Math.sin(a), Math.cos(a)); w.r += a * Math.min(1, dt * 8); if (w.o.g.visible) animate(w.o, dt, w.x, w.z, w.r, mv, w.v);
  }
}

// ───── سەفەکان: جەماوەر بە یەک جووڵە، بە کەمترین قورسایی ─────
// چەند کەسێکی نموونە دەجووڵێن؛ شێوەکەیان لە هەموو سەفەکاندا دووبارە دەکرێتەوە
const VAR = ['men', 'men', 'men', 'elders', 'men', 'men']; let cg = null, vs = null, seats = [], ckey = '', bt = 0, ph = '', still = 0, shown = 0;
function skin(v) {
  const o = v.o, src = v.src, P = src.attributes.position.array, N = src.attributes.normal.array, I = src.attributes.skinIndex.array, G = src.attributes.skinWeight.array, B = o.bones.skeleton, out = v.geo.attributes.position.array, on = v.geo.attributes.normal.array, n = src.attributes.position.count, w4 = 1 / 65535, gs = G instanceof Uint16Array ? w4 : G instanceof Uint8Array ? 1 / 255 : 1, ns = N instanceof Int8Array ? 1 / 127 : N instanceof Int16Array ? 1 / 32767 : 1, st4 = src.attributes.normal.itemSize;
  o.g.updateMatrixWorld(true); B.update(); const M = B.boneMatrices;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * st4] * ns, b = N[i * st4 + 1] * ns, c = N[i * st4 + 2] * ns; let X = 0, Y = 0, Z = 0, U = 0, V = 0, Q = 0;
    for (let k = 0; k < 4; k++) { const w = G[i * 4 + k] * gs; if (!w) continue; const m = I[i * 4 + k] * 16; X += w * (M[m] * x + M[m + 4] * y + M[m + 8] * z + M[m + 12]); Y += w * (M[m + 1] * x + M[m + 5] * y + M[m + 9] * z + M[m + 13]); Z += w * (M[m + 2] * x + M[m + 6] * y + M[m + 10] * z + M[m + 14]); U += w * (M[m] * a + M[m + 4] * b + M[m + 8] * c); V += w * (M[m + 1] * a + M[m + 5] * b + M[m + 9] * c); Q += w * (M[m + 2] * a + M[m + 6] * b + M[m + 10] * c); }
    const l = Math.hypot(U, V, Q) || 1; out[i * 3] = X; out[i * 3 + 1] = Y; out[i * 3 + 2] = Z; on[i * 3] = U / l; on[i * 3 + 1] = V / l; on[i * 3 + 2] = Q / l;
  }
  v.geo.attributes.position.needsUpdate = v.geo.attributes.normal.needsUpdate = true;
}
/** شوێنەکانی سەفەکان: ناوەوە لە پێشەوە بۆ پشتەوە، ئینجا حەوشە. ناوەڕاست چۆڵە تا تۆ دەگەیتە شوێنی خۆت */
function layout() {
  const m = W.mosque, bz = m.z - m.d, L = [], half = Math.floor((m.w / 2 - 0.75) / 0.7), used = m.w > 15 && tier() ? 5 : 3; for (let r = 0, z = bz + 3.2; z < m.z - 0.55; r++, z += 1.2) for (let i = 0; i <= half; i++) for (const s of i ? [-1, 1] : [1]) { if (r < 2 && i <= used) continue; L.push({ x: m.x + s * i * 0.7 + rand(-0.05, 0.05), z: z + rand(-0.04, 0.04), mid: r > 1 && i < 1, in: 1 }); }
  const Y = []; for (let z = -8.35; z < -1.6; z += 1.2) for (let i = 1; i < 7; i++) for (const s of [-1, 1]) { const x = m.x + s * (0.42 + i * 0.7); if (Math.abs(x - m.x) > 4.7 || W.colliders.some(c => x > c.x0 - 0.42 && x < c.x1 + 0.42 && z > c.z0 - 0.5 && z < c.z1 + 0.6)) continue; Y.push({ x, z }); }
  const N = tier() === 0 ? 46 : phone ? 84 : 150, a = Math.min(L.length, Math.round(N * 0.68)); return [...L.slice(0, a), ...Y.slice(0, N - a)];
}
const MX = new THREE.Matrix4(), QT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), PI), PO = new THREE.Vector3(), SC = new THREE.Vector3();
function build() {
  if (!vs) { cg = new THREE.Group(); cg.userData.keep = true; W.scene.add(cg); vs = VAR.map(k => { const o = barefoot(person(k)), src = phone ? bareSlim(o.L) : o.away.geometry, geo = new THREE.BufferGeometry(), n = src.attributes.position.count; geo.setIndex(src.index); for (const a of ['color', 'uv']) if (src.attributes[a]) geo.setAttribute(a, src.attributes[a]); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const im = new THREE.InstancedMesh(geo, A.folk, 40); im.userData.keep = true; im.frustumCulled = false; im.castShadow = !phone && tier() > 0; im.receiveShadow = true; im.count = 0; im.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); cg.add(im); return { o, geo, im, src }; }); }
  seats = layout(); seats.forEach((s, i) => { s.v = (i * 7 + Math.floor(i / 6)) % VAR.length; s.k = rand(0.95, 1.05); }); shown = 0; mats();
}
/** بەڕە لە حەوشە بۆ ئەوانەی جێگەیان لە ناوەوە نەبووەتەوە */
let rug = null; function mats() { rug?.removeFromParent(); const P = [], Z = [...new Set(seats.filter(s => !s.in).map(s => s.z))]; for (const z of Z) for (const s of [-1, 1]) { const X = seats.filter(q => !q.in && q.z === z && (q.x - W.mosque.x) * s > 0).map(q => q.x); if (!X.length) continue; const a = Math.min(...X) - 0.36, b = Math.max(...X) + 0.36; P.push(part(at(box(b - a, 0.012, 1.08), (a + b) / 2, 0.03, z - 0.18), '#9c2f2f'), part(at(box(b - a - 0.08, 0.014, 0.05), (a + b) / 2, 0.031, z - 0.66), '#e9c46a'), part(at(box(b - a - 0.08, 0.014, 0.05), (a + b) / 2, 0.031, z + 0.3), '#e9c46a')); } if (P.length) { rug = mesh(merge(P), A.outMat); rug.userData.keep = true; cg.add(rug); } }
/** world.js لەگەڵ جەماوەری ئاساییدا بانگی دەکات */
W.jumCrowd = (show, pose, dt) => {
  if (!show || pr.on !== 'jumua') return; const k = [W.mosque.x, W.mosque.w, W.mosque.key, tier()].join(); if (k !== ckey || !vs) { ckey = k; build(); } const go = pr.phase === 'go';
  if (pose !== ph) { ph = pose; still = 0; } still += dt; for (const v of vs) pray(v.o, pose, dt); if ((bt -= dt) < 0) { bt = still < 2.4 ? 0.045 : 0.6; for (const v of vs) skin(v); }
  const want = go ? Math.min(seats.length, Math.max(shown, seats.length * 0.6) + dt * 1.1) : seats.length; if (Math.floor(want) !== Math.floor(shown) || W.jumGo !== go) { W.jumGo = go; const C = vs.map(() => 0); for (let i = 0; i < Math.floor(want); i++) { const s = seats[i], v = vs[s.v]; if ((s.mid && go) || C[s.v] >= 40) continue; MX.compose(PO.set(s.x, s.in ? 0.01 : 0.035, s.z), QT, SC.setScalar(s.k)); v.im.setMatrixAt(C[s.v]++, MX); } vs.forEach((v, i) => { v.im.count = C[i]; v.im.instanceMatrix.needsUpdate = true; }); } shown = want;
};
export const jumCount = () => [seats.length, vs?.reduce((a, v) => a + v.im.count, 0)];
/** لە کاتی نوێژی هەینیدا کڕین و فرۆشتن و کار نییە */
export function noWork() { if (st !== 2) return false; ui.toast(t('کاتی نوێژی هەینییە. کڕین و فرۆشتن و کار وەستاوە، بڕۆ بۆ مزگەوت.'), 'bad'); return true; }
