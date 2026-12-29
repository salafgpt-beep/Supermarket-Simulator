// ───────── شەقام: خانوو، دار، گوڵدان، ئۆتۆمبێل، گڵۆپی شەقام و شتە وردەکان ─────────
import * as THREE from '../vendor/three.module.min.js';
import { T, tint } from './textures.js';
import { vehicle, lampsOf } from './vehicles.js';
import { pack, A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture } from './assets.js';
import { tag, TAG, U, tier } from './look.js';

const R = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, PI = Math.PI;
const C1 = new THREE.Color(), C2 = new THREE.Color();

// ───── دار و گوڵ ─────
/** کۆمەڵە گەڵایەک: لێوارەکەی ناڕێکە، سەرەوەی ڕووناکترە */
function clump(r, i, c, sway = 1, det = 2) {
  const g = new THREE.IcosahedronGeometry(r, det), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k) / r, y = p.getY(k) / r, z = p.getZ(k) / r, s = 1 + 0.13 * Math.sin(x * 7 + i) * Math.cos(y * 6 - i * 2) + 0.1 * Math.sin(z * 9 + y * 5 + i * 3); p.setXYZ(k, x * r * s, y * r * s * 0.88, z * r * s); }
  { const n0 = g.attributes.normal, w = new THREE.Vector3(); for (let k = 0; k < p.count; k++) { w.fromBufferAttribute(p, k).normalize(); n0.setXYZ(k, w.x, w.y, w.z); } } const q = part(g, c), a = q.attributes.color, n = q.attributes.normal, b = q.attributes.position; for (let k = 0; k < a.count; k++) { const v = 0.66 + 0.34 * (b.getY(k) / r * 0.5 + 0.5) + n.getY(k) * 0.1 + (R(Math.floor(k / 3) + i * 77) - 0.5) * 0.16; a.setXYZ(k, a.getX(k) * v * (n.getY(k) > 0.3 ? 1.08 : 1), a.getY(k) * v, a.getZ(k) * v); } return tag(q, TAG.leaf, sway);
}
/** گەڵای تاک بۆ ئەوەی سنووری دارەکە سروشتی بێت */
function leaves(n, r, i, cols, sway = 1.4) {
  const P = new Float32Array(n * 18), N = new Float32Array(n * 18), K = new Float32Array(n * 18); let o = 0; const a = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
  for (let k = 0; k < n; k++) {
    a.set(R(k + i * 31) - 0.5, R(k * 3 + i) - 0.42, R(k * 7 + i * 5) - 0.5).normalize(); t.set(R(k * 11) - 0.5, R(k * 13) - 0.7, R(k * 17) - 0.5).cross(a).normalize(); b.crossVectors(a, t).lerp(a, 0.5).normalize(); const d = r * (0.94 + R(k * 19) * 0.16), l = 0.13 + R(k * 23) * 0.09, w = l * 0.38, m = a.clone().multiplyScalar(d); m.y *= 0.88;
    const v = [m, m.clone().addScaledVector(b, l * 0.5).addScaledVector(t, w), m.clone().addScaledVector(b, l), m, m.clone().addScaledVector(b, l), m.clone().addScaledVector(b, l * 0.5).addScaledVector(t, -w)]; C1.set(cols[k % cols.length]).multiplyScalar(0.8 + a.y * 0.24 + R(k * 29) * 0.12);
    for (const q of v) { q.toArray(P, o); N[o] = a.x; N[o + 1] = a.y + 0.3; N[o + 2] = a.z; C1.toArray(K, o); o += 3; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 12), 2)); return tag(g, TAG.leaf, sway);
}
let treeN = 0; const TREE = [];
/** lite: داری سووکتر بۆ گەڕەک و مۆبایلی لاواز */
export function tree(P, x, z, lite = tier() === 0) {
  const v = treeN++ % 3, L = TREE[v + (lite ? 3 : 0)] ??= (() => {
    const Q = [part(at(cyl(0.1, 0.2, 1.5, 9), 0, 0.72), '#77543a')]; for (const [a, h, l] of [[0.3, 1.7, 0.75], [2.3, 1.62, 0.8], [4.3, 1.75, 0.7]]) Q.push(part(at(cyl(0.045, 0.09, l * 1.5, 7), 0, l * 0.65).rotateZ(-0.62).rotateY(a + v).translate(0, h - 0.42, 0), '#6d4c34')); for (let i = 0; i < 5; i++) { const a = i * 1.26 + v; Q.push(part(at(cyl(0.02, 0.06, 0.34, 5).rotateX(1.1), 0, 0.05, 0.2).rotateY(a), '#77543a')); }
    const G = [['#4e8a31', '#5d9c3a', '#6fae45'], ['#467f36', '#568f3f', '#6aa54a'], ['#5b8f33', '#6da03b', '#82b54b']][v];
    for (let i = 0; i < 12; i++) { const q = i / 12, y = 1.95 + q * 1.55, a = i * 2.4 + v, r = (0.92 - 0.55 * Math.max(0, q - 0.45) * 1.8) * (i % 3 === 2 ? 0.35 : 0.8), s = 0.4 + R(i + v * 13) * 0.2; Q.push(clump(s, i + v * 9, G[i % 3], 1, lite ? 1 : 2).translate(Math.cos(a) * r, y, Math.sin(a) * r), leaves(lite ? 20 : 34, s * 1.04, i + v * 9, G, 1.5).translate(Math.cos(a) * r, y, Math.sin(a) * r)); }
    for (let i = 0; i < 11; i++) { const a = i * 2.1 + v, y = 1.9 + (i % 5) * 0.27, r = 1.12 + (i % 2) * 0.06; Q.push(tag(part(at(ball(0.078, lite ? 6 : 9, lite ? 4 : 7), Math.cos(a) * r, y, Math.sin(a) * r), '#c8323c'), TAG.leaf, 1), tag(part(at(new THREE.ConeGeometry(0.03, 0.045, 5), Math.cos(a) * r, y - 0.085, Math.sin(a) * r), '#a8453a'), TAG.leaf, 1)); }
    return Q;
  })(), r = R(x * 3 + z) * 6.28; for (const g of L) P.push(g.clone().rotateY(r).translate(x, 0, z));
  // بازنەی خۆڵ و بەرد لە بنی دارەکە
  P.push(part(at(new THREE.TorusGeometry(0.5, 0.06, 5, 18).rotateX(PI / 2), x, 0.02, z), '#a99a82'), part(at(cyl(0.48, 0.48, 0.03, 18), x, 0.01, z), '#6b4c33'));
}
let POT;
export function pot(P, x, z) {
  POT ??= [0, 1, 2].map(v => { const Q = [part(lathe([[0, 0], [0.16, 0], [0.18, 0.05], [0.24, 0.27], [0.28, 0.29], [0.28, 0.36], [0.24, 0.35], [0, 0.33]], 18), '#b9603a'), part(at(new THREE.TorusGeometry(0.222, 0.012, 5, 22).rotateX(PI / 2), 0, 0.2), '#e6c79a'), clump(0.24, v + 3, '#4f8c37', 0.7).scale(1.1, 0.8, 1.1).translate(0, 0.46, 0), leaves(16, 0.26, v + 40, ['#5b9a3d', '#75b04c'], 0.9).translate(0, 0.47, 0)]; const F = [['#d63f4a', '#f2b33a', '#ffffff'], ['#d65a9c', '#ffffff', '#f2b33a'], ['#e4703a', '#f7d774', '#c23a3a']][v];
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.07 + (i % 4) * 0.062, y = 0.69 - r * 0.62; for (let k = 0; k < 5; k++) Q.push(tag(part(at(new THREE.CircleGeometry(0.026, 5).rotateX(-1.1), 0, 0, 0.026).rotateY(k * 1.257).translate(Math.cos(a) * r, y, Math.sin(a) * r), F[i % 3]), TAG.leaf, 0.9)); Q.push(tag(part(at(ball(0.014, 5, 4), Math.cos(a) * r, y + 0.008, Math.sin(a) * r), i % 3 === 1 ? '#8a5a24' : '#ffd84f'), TAG.leaf, 0.9)); } return Q; });
  const v = Math.abs(Math.round(x * 3 + z)) % 3; for (const g of POT[v]) P.push(g.clone().translate(x, 0, z));
}

// ───── خانووی کوردی ─────
/** پەنجەرەی کەوانەیی: شەوان بەشێکیان ڕووناک دەبن */
function window1(P, x, y, z, f, w, h, frame, seed) {
  const o = (g, c) => P.push(part(g, c)), gl = g => P.push(tag(part(g, '#7fb4cc'), TAG.win, seed)), r = w / 2, F = f > 0 ? 1 : -1;
  o(at(box(w + 0.16, h, 0.08), x, y, z), frame); o(at(cyl(r + 0.08, r + 0.08, 0.08, 16, false).rotateX(PI / 2), x, y + h / 2, z), frame); gl(at(box(w, h - 0.06, 0.1), x, y, z)); gl(at(cyl(r, r, 0.1, 16).rotateX(PI / 2), x, y + h / 2 - 0.03, z));
  o(at(box(0.045, h + r * 0.9, 0.13), x, y + r * 0.42, z), frame); for (const k of [-0.2, 0.34]) o(at(box(w, 0.04, 0.13), x, y + h * k, z), frame); o(at(box(w + 0.36, 0.1, 0.26), x, y - h / 2 - 0.05, z + F * 0.05), '#cbb68c');
  for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * PI; o(box(0.15, 0.2, 0.13).rotateZ(a).translate(x + Math.cos(a) * (r + 0.17), y + h / 2 + Math.sin(a) * (r + 0.17), z), i === 4 ? '#b5764a' : i % 2 ? '#e6d5ae' : '#d8c497'); }
}
/** دیواری هەموو خانوو و دووکانەکان: هەمان بەرد و ڕەنگی دووکانی یاریزان */
export const cityWalls = P => { const L = pack(shadeLift(merge(P.walls), -1)), G = new THREE.Group(); P.walls = null; for (const g of L) { const m = new THREE.Mesh(g, T.city); m.receiveShadow = true; G.add(m); } return L.length > 1 ? G : G.children[0]; };
/** ڕووی باکوور هەمیشە لە سێبەردایە: کەمێک ڕووناکتر دەکرێت تا بەردەکە تاریک نەبێت. s ئاراستەی باکوور لە شوێنی خۆیدا */
export function shadeLift(g, s, k = 1.3) { const n = g.attributes.normal, c = g.attributes.color; for (let i = 0; i < n.count; i++) if (n.getZ(i) * s > 0.5) c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k * 0.99); return g; }
export function house(P, x, z, w, h, c, f, i) {
  const o = (g, col) => P.push(part(g, col)), B = (a, b, d, px, y, pz, col) => o(at(box(a, b, d), px, y, pz), col), front = z + f * 3, sd = R(i * 3 + x), frame = ['#1f6f68', '#8f4a32', '#2d5b8c', '#7a5228'][i % 4], stone = i % 2 === 0, body = g => (P.walls ??= []).push(tint(g, '#ffffff'));
  body(at(box(w, h, 6), x, h / 2, z), c, stone); if (!stone) body(at(box(w + 0.1, 1, 6.1), x, 0.5, z), '#cdb58a', true); B(w + 0.36, 0.14, 6.36, x, h + 0.02, z, '#b39a70'); B(w + 0.2, 0.12, 6.2, x, h - 0.12, z, '#cdb68a'); body(at(box(w, 0.55, 0.16), x, h + 0.32, front - f * 0.1), c, stone); B(w + 0.1, 0.08, 0.26, x, h + 0.62, front - f * 0.1, '#b39a70'); for (const s of [-1, 1]) body(at(box(0.16, 0.55, 5.8), x + s * (w / 2 - 0.08), h + 0.32, z), c, stone);
  if (h > 5) { B(w + 0.12, 0.13, 0.2, x, 3.2, front, '#d9c79e'); for (let k = -w / 2 + 0.2; k < w / 2; k += 0.4) B(0.14, 0.1, 0.16, x + k, h - 0.23, front + f * 0.03, '#b98f5c'); }
  let q = 0; for (let y = 4.1; y < h - 0.7; y += 2.2) for (let k = -w / 2 + 1.05; k <= w / 2 - 0.9; k += 1.75) {
    window1(P, x + k, y, front, f, 0.78, 1, frame, R(i * 17 + q++ * 5 + x)); if (i !== 1 && Math.abs(front) > 8 && q % 2) { B(0.86, 0.15, 0.2, x + k, y - 0.48, front + f * 0.2, '#a8623a'); for (let e = 0; e < 7; e++) P.push(tag(part(at(ball(0.07, 6, 5), x + k - 0.36 + e * 0.12, y - 0.36 + (e % 2) * 0.04, front + f * 0.22), ['#d6434c', '#4f8c37', '#f0b43c', '#5d9c3a'][e % 4]), TAG.leaf, 0.5)); }
  }
  // باڵکۆنی دار
  if (h > 7 && Math.abs(front) > 8) { const bx = x + (i % 2 ? -1 : 1) * w * 0.2, y = 5.42; B(2.5, 0.1, 0.95, bx, y - 0.02, front + f * 0.46, '#8a5a30'); for (let k = 0; k < 4; k++) B(0.1, 0.12, 0.9, bx - 1.1 + k * 0.74, y - 0.13, front + f * 0.45, '#6b421f'); for (let k = 0; k <= 12; k++) B(0.035, 0.62, 0.035, bx - 1.2 + k * 0.2, y + 0.34, front + f * 0.9, '#7a4c26'); B(2.5, 0.06, 0.07, bx, y + 0.67, front + f * 0.9, '#6b421f'); for (const s of [-1, 1]) B(0.05, 0.06, 0.9, bx + s * 1.22, y + 0.67, front + f * 0.46, '#6b421f'); }
  // نهۆمی خوارەوە: دەرگا و دووکانێکی بچووک
  const s = i % 2 ? 1 : -1, dx = x + s * w * 0.3, sx = x - s * w * 0.17, sw = w * 0.46; o(at(cyl(0.62, 0.62, 0.1, 18).rotateX(PI / 2), dx, 2.1, front), '#d8c497'); B(1.24, 2.1, 0.1, dx, 1.05, front, '#d8c497'); o(at(cyl(0.5, 0.5, 0.14, 18).rotateX(PI / 2), dx, 2.1, front), '#6b421f'); B(1, 2.1, 0.14, dx, 1.05, front, '#7d5230'); B(0.03, 2.5, 0.16, dx, 1.27, front, '#4d2f17'); for (const e of [-0.25, 0.25]) for (const y of [0.55, 1.55]) o(box(0.24, 0.24, 0.17).rotateZ(PI / 4).translate(dx + e, y, front), '#c49a4a'); B(1.3, 0.14, 0.5, dx, 0.07, front + f * 0.2, '#c7b48c');
  const ac = ['#2d7a72', '#a8452f', '#38679c'][i % 3]; B(sw + 0.2, 2.5, 0.1, sx, 1.25, front, '#6b421f'); P.push(tag(part(at(box(sw, 1.72, 0.13), sx, 1.5, front), '#7fb4cc'), TAG.win, 0.5 + R(i + 60) * 0.49)); B(sw, 0.55, 0.16, sx, 0.33, front, '#8a5a30'); for (let k = 0; k <= 4; k++) B(0.06, 1.75, 0.17, sx - sw / 2 + k * sw / 4, 1.5, front, '#5b3a1f'); B(sw + 0.3, 0.07, 0.4, sx, 0.62, front + f * 0.14, '#a97a48');
  for (let k = 0; k < 10; k++) o(box(sw / 10 + 0.045, 0.03, 1.15).rotateX(f * 0.36).translate(sx - sw / 2 - 0.05 + (k + 0.5) * (sw + 0.1) / 10, 2.68, front + f * 0.55), k % 2 ? '#efe3c8' : ac); for (let k = 0; k < 10; k++) o(at(cyl(0.001, sw / 20, 0.16, 3).rotateX(PI), sx - sw / 2 - 0.05 + (k + 0.5) * (sw + 0.1) / 10, 2.4, front + f * 1.09), k % 2 ? '#efe3c8' : ac);
  for (let k = 0; k < 4; k++) { const X = sx - sw / 2 + 0.35 + k * (sw - 0.7) / 3; B(0.42, 0.24, 0.34, X, 0.77, front + f * 0.2, '#b0824e'); for (let e = 0; e < 6; e++) o(at(ball(0.075, 7, 5), X - 0.12 + (e % 3) * 0.12, 0.92, front + f * (0.13 + Math.floor(e / 3) * 0.13)), [['#d9543a', '#e0772f'], ['#7aa83e', '#5f9438'], ['#e9b23a', '#f0c75e'], ['#8f3550', '#b04a5e']][(k + i) % 4][e % 2]); }
  // سەربان: تانکی، ئانتێن، جلوبەرگ، کۆندیشن
  o(at(cyl(0.5, 0.5, 1.1, 14), x - w * 0.3, h + 0.95, z), i % 2 ? '#c4cdd1' : '#a34a3e'); o(at(cyl(0.12, 0.5, 0.14, 14), x - w * 0.3, h + 1.57, z), i % 2 ? '#d5dcdf' : '#b45a4c'); B(1, 0.3, 1, x - w * 0.3, h + 0.2, z, '#8d7a5c'); o(at(cyl(0.02, 0.02, 1.4, 5), x + w * 0.3, h + 0.7, z + 1), '#5b6166'); o(new THREE.SphereGeometry(0.42, 14, 6, 0, 6.3, 0, 1).rotateX(f * 1).translate(x + w * 0.3, h + 1.15, z + 1), '#d9dbd8');
  if (h > 5) { B(0.8, 0.5, 0.3, x + (i % 2 ? 1 : -1) * (w / 2 - 0.62), 3.62, front + f * 0.16, '#e4e4de'); o(at(cyl(0.18, 0.18, 0.02, 14).rotateX(PI / 2), x + (i % 2 ? 1 : -1) * (w / 2 - 0.72), 3.62, front + f * 0.32), '#8f9599'); }
}

// ───── ئۆتۆمبێل ─────
const shape = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const ext = (s, d, b, seg = 2) => { const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: seg, curveSegments: 10 }); return g.translate(0, 0, -(d - b * 2) / 2); };
let glowTex; const NIGHT = [];
/** ماددەیەکی ڕووناک کە تەنها بە شەو دیارە */
export function shine(color, k, map) { const m = new THREE.MeshBasicMaterial({ map: map || null, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color, side: THREE.DoubleSide }); m.userData = { c: new THREE.Color(color), k }; NIGHT.push(m); m.visible = false; return m; }
export function nightShine(n) { for (const m of NIGHT) { m.visible = n > 0.04; m.color.copy(m.userData.c).multiplyScalar(n * m.userData.k); } }
const radial = () => glowTex ??= (() => { const [c, g] = canvas(128, 128), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.18, 'rgba(255,255,255,.55)'); q.addColorStop(0.5, 'rgba(255,255,255,.14)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return texture(c); })();
let beamM, beamG;
const FLEET = [['sedan'], ['taxi'], ['suv'], ['old'], ['sedan'], ['oldblue'], ['suv', '#b9cbf0'], ['oldwhite'], ['pickup']]; let turn = 0, lampM; const lampG = {};
/** kind: ناوی جۆرەکە، یان ژمارە بۆ هەڵبژاردنی یەک لە دوای یەک */
export function car(kind) {
  const [key, tint] = typeof kind === 'string' ? [kind] : FLEET[turn++ % FLEET.length], g = new THREE.Group(); g.add(vehicle(key, tint));
  beamM ??= (() => { const [cv, q] = canvas(128, 64), l = q.createLinearGradient(0, 0, 128, 0); l.addColorStop(0, 'rgba(255,255,255,.9)'); l.addColorStop(1, 'rgba(255,255,255,0)'); q.filter = 'blur(5px)'; q.fillStyle = l; q.beginPath(); q.moveTo(0, 26); q.lineTo(128, 4); q.lineTo(128, 60); q.lineTo(0, 38); q.fill(); return shine('#fff0c8', 0.26, texture(cv)); })(); beamG ??= new THREE.PlaneGeometry(8, 4.4).rotateX(-PI / 2).translate(6, 0.03, 0);
  lampM ??= (() => { const m = shine('#ffffff', 0.9, radial()); m.vertexColors = true; return m; })();
  lampG[key] ??= merge(lampsOf(key).map(([x, y, z, r]) => { const q = new THREE.PlaneGeometry(0.42, 0.42).rotateY(r ? -PI / 2 : PI / 2).translate(x + (r ? -0.04 : 0.04), y, z).toNonIndexed(), n = q.attributes.position.count, c = r ? [1, 0.07, 0.04] : [1, 0.9, 0.68], k = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.set(c, i * 3); q.setAttribute('color', new THREE.BufferAttribute(k, 3)); return q; }));
  g.add(new THREE.Mesh(beamG, beamM), new THREE.Mesh(lampG[key], lampM)); return g;
}

// ───── گڵۆپی شەقام ─────
export const LAMPS = [...[-51, -34, -23.6, 14, 34, 57.5].map(x => [x, 4.7, 1]), ...[-51, -34.2, -18.45, -3.2, 6.95, 21.85, 33.8, 51].map(x => [x, 13.9, -1])];
export function lampPosts(P, scene) {
  const o = (g, c) => P.push(part(g, c)), CN = [], GL = new Float32Array(LAMPS.length * 3), L = [];
  LAMPS.forEach(([x, z, s], i) => {
    o(at(cyl(0.05, 0.075, 4.5, 10), x, 2.25, z), '#2e3338'); o(at(lathe([[0, 0], [0.16, 0], [0.17, 0.08], [0.1, 0.2], [0.085, 0.5], [0, 0.5]], 12), x, 0, z), '#2e3338'); for (const y of [1.2, 3.6]) o(at(new THREE.TorusGeometry(0.075, 0.018, 5, 12).rotateX(PI / 2), x, y, z), '#c49a4a'); o(at(new THREE.TorusGeometry(0.34, 0.026, 6, 14, PI).rotateY(PI / 2), x, 4.48, z + s * 0.34), '#2e3338');
    const Z = z + s * 0.68; o(at(new THREE.ConeGeometry(0.21, 0.16, 8), x, 4.52, Z), '#2e3338'); o(at(cyl(0.21, 0.21, 0.03, 8), x, 4.43, Z), '#c49a4a'); L.push(tag(part(at(cyl(0.15, 0.09, 0.24, 8), x, 4.3, Z), '#ffe3a6'), TAG.glow)); o(at(cyl(0.1, 0.05, 0.05, 8), x, 4.15, Z), '#2e3338'); GL.set([x, 4.3, Z], i * 3);
    const c = new THREE.CylinderGeometry(0.14, 1.5, 4.1, 20, 1, true).translate(x, 2.12, Z); CN.push(c);
  });
  P.push(...L);
  const cone = new THREE.Mesh(merge(CN.map(g => part(g, '#ffffff'))), (() => { const m = shine('#ffca78', 0.17); m.vertexColors = false; m.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float cy;varying vec3 cn,cv;').replace('#include <project_vertex>', '#include <project_vertex>\ncy=position.y;cn=normalMatrix*normal;cv=-mvPosition.xyz;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float cy;varying vec3 cn,cv;').replace('#include <opaque_fragment>', 'float e=abs(dot(normalize(cn),normalize(cv)));outgoingLight*=e*e*smoothstep(0.,4.1,cy)*smoothstep(0.,4.1,cy);\n#include <opaque_fragment>'); }; return m; })()); cone.renderOrder = 3; scene.add(cone);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(GL, 3)); const pm = new THREE.PointsMaterial({ map: radial(), size: 2.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: '#ffc870' }); pm.userData = { c: new THREE.Color('#ffc870'), k: 0.75 }; NIGHT.push(pm); const p = new THREE.Points(pg, pm); p.renderOrder = 4; scene.add(p); scene.userData.lampG = [cone, p];
  poles(o);
  // تەلی کارەبا
  for (const z of [4.7]) for (let k = -3; k < 3; k++) for (let j = 0; j < 10; j++) { const a = k * 17 + j * 1.7, y = v => 4.42 - Math.sin(v / 10 * PI) * 0.55, y0 = y(j), y1 = y(j + 1); if (z < 5 && (k === -1 || k === 0)) continue; o(box(Math.hypot(1.7, y1 - y0) + 0.01, 0.014, 0.014).rotateZ(Math.atan2(y1 - y0, 1.7)).translate(a + 0.85, (y0 + y1) / 2, z), '#2a2d30'); }
}
/** ستوونی کارەبا بە تەل، ترانسفۆرمەر و پەیوەندیی ماڵەکان، وەک شەقامەکانی کوردستان */
function poles(o) {
  const X = LAMPS.filter(l => l[2] < 0).map(l => l[0]), z = 13.9, H = 7.5, wire = (a, b, sag, n = 9, r = 0.018, c = '#2a2d30') => { const p = k => { const q = k / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * PI) * sag, a[2] + (b[2] - a[2]) * q); }; for (let k = 0; k < n; k++) { const u = p(k), v = p(k + 1), d = v.clone().sub(u), l = d.length(), m = new THREE.Matrix4().lookAt(u, v, new THREE.Vector3(0, 1, 0)); m.setPosition(u.add(v).multiplyScalar(0.5)); o(box(r, r, l + 0.01).applyMatrix4(m), c); } };
  X.forEach((x, i) => {
    o(at(cyl(0.085, 0.13, H, 10), x, H / 2, z), '#8c8a84'); for (const y of [5.9, 6.9]) { o(at(box(0.09, 0.1, 1.7), x, y, z), '#6f6a62'); for (const e of [-0.72, 0, 0.72]) if (e || y > 6) o(at(lathe([[0, 0], [0.045, 0], [0.03, 0.04], [0.05, 0.07], [0.03, 0.11], [0, 0.13]], 7), x, y + 0.05, z + e), '#d9d4c6'); } for (const e of [-1, 1]) o(box(0.04, 0.62, 0.04).rotateX(e * 0.95).translate(x, 5.72, z + e * 0.27), '#6f6a62');
    if (i % 3 === 2) { o(at(cyl(0.27, 0.27, 0.78, 14), x + 0.36, 5.1, z), '#9aa4a6'); o(at(cyl(0.29, 0.29, 0.05, 14), x + 0.36, 5.5, z), '#7f898c'); for (const e of [-0.12, 0.12]) o(at(cyl(0.03, 0.04, 0.16, 7), x + 0.36, 5.6, z + e), '#b5643c'); for (let k = 0; k < 6; k++) o(at(box(0.02, 0.6, 0.62), x + 0.21 + k * 0.06, 5.08, z), '#8a9497'); } else { o(at(box(0.26, 0.4, 0.18), x + 0.02, 2.2, z - 0.17), '#b9bfc0'); o(at(box(0.02, 3.2, 0.02), x + 0.05, 3.9, z - 0.13), '#2a2d30'); }
    if (i < X.length - 1) { const b = X[i + 1]; for (const [y, e] of [[7.05, -0.72], [7.05, 0], [7.05, 0.72], [6.05, -0.72], [6.05, 0.72]]) wire([x, y, z + e], [b, y, z + e], 0.35 + (b - x) * 0.022); wire([x, 5.55, z], [b, 5.55, z], 0.5 + (b - x) * 0.02, 9, 0.035); }
    if (Math.abs(x) < 26) for (const [dx, y, zz] of [[-1.9, i % 2 ? 5.9 : 4.2, 15.5], [2.1, i % 2 ? 4.3 : 6, 15.5]]) wire([x, 5.85, z], [x + dx, y, zz], 0.4, 6, 0.014);
  });
}
/** پەڕینەوە، کورسی، سەبەتەی زبڵ، پاسکیل و دەرگای ئاوەڕۆ. BITS شوێنەکانیان بۆ بەرکەوتن */
export const BITS = [[-21.6, 4.45, 0.75], [31, 4.45, 0.75], [-24.6, 13.75, 0.75], [25.4, 13.75, 0.75], [-20.4, 4.45, 0.22], [32.2, 4.45, 0.22], [-23.2, 13.75, 0.22], [36.4, 4.5, 0.6]];
export function streetBits(P, G) {
  const o = (g, c, q = P) => q.push(part(g, c)), B = (a, b, d, x, y, z, c, q = P) => o(at(box(a, b, d), x, y, z), c, q);
  for (let i = 0; i < 9; i++) B(2.7, 0.012, 0.46, -2, -0.113, 5.75 + i * 0.86, '#ece6d6', G); for (const x of [-9.5, 11, 27, -31]) { o(at(cyl(0.36, 0.36, 0.012, 20), x, -0.112, 8), '#4a4b4f', G); o(at(new THREE.TorusGeometry(0.3, 0.02, 4, 20).rotateX(PI / 2), x, -0.106, 8), '#6a6b70', G); } for (const z of [5.45, 12.95]) for (let x = -72; x < 72; x += 14.5) for (let k = 0; k < 5; k++) B(0.05, 0.012, 0.26, x + k * 0.1, -0.112, z, '#3d3e42', G);
  // تۆڕی ئاوەڕۆ و پینەی قیر
  for (const z of [5.5, 12.9]) for (const x of [-24.5, -5.2, 12.2, 29.5]) { B(0.95, 0.014, 0.36, x, -0.111, z, '#33363a', G); for (let k = 0; k < 9; k++) B(0.035, 0.02, 0.3, x - 0.4 + k * 0.1, -0.108, z, '#6a6d70', G); } for (const [x, z, w, d] of [[-14, 7.6, 2.4, 1.1], [6, 11, 1.7, 1.5], [21, 7.3, 3.1, 0.9], [-29, 10.7, 2, 1.3], [40, 10.4, 2.6, 1]]) B(w, 0.008, d, x, -0.117, z, '#5b5d62', G);
  const bench = (x, z, f) => { for (let k = 0; k < 4; k++) B(1.5, 0.035, 0.09, x, 0.46, z - 0.17 + k * 0.115, '#a8743f'); for (let k = 0; k < 3; k++) B(1.5, 0.09, 0.03, x, 0.62 + k * 0.13, z + f * (0.24 + k * 0.02), '#a8743f'); for (const s of [-0.62, 0.62]) { B(0.05, 0.46, 0.05, x + s, 0.23, z - 0.15, '#2e3338'); B(0.05, 0.95, 0.05, x + s, 0.47, z + f * 0.22, '#2e3338'); B(0.05, 0.04, 0.44, x + s, 0.42, z, '#2e3338'); } };
  bench(-21.6, 4.45, 1); bench(31, 4.45, 1); bench(-24.6, 13.75, -1); bench(25.4, 13.75, -1); for (const [x, z] of [[-20.4, 4.45], [32.2, 4.45], [-23.2, 13.75]]) { o(at(cyl(0.2, 0.17, 0.62, 14), x, 0.42, z), '#2d7a72'); o(at(cyl(0.215, 0.215, 0.05, 14), x, 0.74, z), '#c49a4a'); o(at(cyl(0.17, 0.17, 0.02, 14), x, 0.757, z), '#1b1d1f'); B(0.05, 0.9, 0.05, x + 0.22, 0.45, z, '#2e3338'); }
  { const x = 36.4, z = 4.5; for (const s of [-0.5, 0.5]) { o(at(new THREE.TorusGeometry(0.31, 0.02, 6, 24), x + s, 0.33, z), '#1d1d20'); for (let k = 0; k < 6; k++) o(at(box(0.008, 0.6, 0.008), 0, 0).rotateZ(k * 0.523).translate(x + s, 0.33, z), '#aeb3b7'); } const tb = (a, b, r = 0.017, c = '#2f66a8') => { const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v); o(cyl(r, r, l, 6).rotateZ(Math.atan2(v[1], v[0]) - PI / 2).translate(x + (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z), c); }; tb([-0.5, 0.33], [-0.05, 0.32]); tb([-0.05, 0.32], [-0.18, 0.8]); tb([-0.05, 0.32], [0.34, 0.78]); tb([-0.16, 0.74], [0.34, 0.78]); tb([-0.5, 0.33], [-0.16, 0.74]); tb([0.5, 0.33], [0.32, 0.95]); o(at(soft(0.24, 0.05, 0.13, 0.02), x - 0.19, 0.84, z), '#26262b'); o(at(cyl(0.013, 0.013, 0.46, 6).rotateX(PI / 2), x + 0.32, 0.95, z), '#26262b'); o(at(new THREE.TorusGeometry(0.07, 0.012, 5, 14), x - 0.05, 0.32, z), '#aeb3b7'); }
}
export { radial };
