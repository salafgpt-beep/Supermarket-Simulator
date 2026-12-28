// ───────── کێڵگەی چۆڵەوانی: مریشک، مەڕ و مانگا، دوور لە ماڵەکان و پەرژینکراو ─────────
import * as THREE from '../vendor/three.module.min.js';
import { tier } from './look.js';
import { S, save, present, crewOf, onShelf, inBoxes, addDayHook } from './state.js';
import { person, animate } from './people.js';
import { t } from './i18n.js';
import { iqd, num, rand, byId } from './data.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture, fitText } from './assets.js';
import { W, mesh, tree, storeSpot, refreshBoxes, seeStore } from './world.js';
import { sheep } from './drive.js';
import { me } from './player.js';
import { herd, tickAnimals } from './animals.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

/** سنووری کێڵگەکە و ڕێگا خاکییەکەی */
export const FIELD = { x0: -112, x1: -84, z0: 31, z1: 59 }, TRACK = { x0: -84.2, x1: -49, z: 44, w: 2.6 };
export const farmArea = (x, z) => (x > FIELD.x0 + 0.3 && x < FIELD.x1 + 0.1 && z > FIELD.z0 + 0.3 && z < FIELD.z1 - 0.3) || (x > TRACK.x0 && x < TRACK.x1 && Math.abs(z - TRACK.z) < TRACK.w + 0.6);
export const farmTrack = (x, z) => x < TRACK.x1 && z > FIELD.z0 && z < FIELD.z1;
const walls = []; const wall = (a, b, c, d) => walls.push([Math.min(a, b), Math.max(a, b), Math.min(c, d), Math.max(c, d)]);
export const hitF = (x, z, r) => x < -80 && (walls.some(b => x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r) || beasts.some(o => Math.hypot(o.x - x, o.z - z) < o.rad + r));
export const farmMap = r => { for (const [a, b, c, d] of [[-79.5, -57, 28, 40.3], [-79.5, -57, 47.7, 62]]) r(a, b, c, d, '#8fb24e'); r(TRACK.x0, TRACK.x1, TRACK.z - TRACK.w, TRACK.z + TRACK.w, '#c9a873'); r(FIELD.x0, FIELD.x1, FIELD.z0, FIELD.z1, '#8fbf56'); for (const b of walls) r(b[0], b[1], b[2], Math.max(b[3], b[2] + 0.4), '#8a5a30'); };
const b = (w, h, d, x, y, z, c) => part(at(box(w, h, d), x, y, z), c), q = (g, c) => part(g, c), has = k => !!S.home.items[k];
let G = null, still = null, own = [], beasts = [];
export function cowModel() { const c = '#f4ede0', k = '#5a3a28', P2 = [q(at(ball(0.5, 20, 14).scale(0.82, 0.86, 1.5), 0, 1, 0), c), q(at(ball(0.3, 16, 12).scale(0.9, 1, 1.05), 0, 1.02, -0.52), k), q(at(ball(0.26, 14, 10).scale(0.5, 1.1, 1.2), 0.32, 1.12, 0.1), k), q(at(ball(0.24, 14, 10).scale(0.5, 1, 1.1), -0.33, 1, 0.3), k), q(at(cyl(0.2, 0.27, 0.5, 12).rotateX(0.9), 0, 1.22, 0.78), c), q(at(soft(0.3, 0.34, 0.48, 0.12), 0, 1.4, 1.08), k), q(at(soft(0.26, 0.2, 0.2, 0.08), 0, 1.3, 1.34), '#e8b8a4'), q(at(ball(0.16, 12, 9).scale(1, 0.7, 1), 0, 0.62, -0.28), '#e8b8a4'), q(at(cyl(0.02, 0.03, 0.75, 6), 0, 0.85, -0.78), k), q(at(ball(0.05, 8, 6).scale(1, 1.8, 1), 0, 0.46, -0.78), '#2b1c14')]; for (const s of [-1, 1]) { P2.push(q(at(cyl(0.012, 0.035, 0.2, 8).rotateZ(-s * 0.7), s * 0.17, 1.62, 1.02), '#efe6d2'), q(at(ball(0.09, 9, 7).scale(1.7, 0.5, 0.9), s * 0.24, 1.48, 0.96), k)); for (const z of [-0.5, 0.48]) P2.push(q(at(cyl(0.075, 0.06, 0.62, 9), s * 0.24, 0.35, z), c), q(at(cyl(0.065, 0.07, 0.08, 9), s * 0.24, 0.04, z), '#2b1c14')); } const g = new THREE.Group(); g.add(mesh(merge(P2), A.outMat)); return g; }
const bigHit = (g, type, w, h, d) => { const m = new THREE.Mesh(box(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.y = h / 2; m.userData = { type }; g.add(m); own.push(m); W.things.push(m); return m; };
const reg = (w, h, d, x, y, z, type) => { const m = new THREE.Mesh(box(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData = { type }; G.add(m); own.push(m); W.things.push(m); };
const R = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.545; return v - Math.floor(v); };
/** زەوی، گیا، دار و پەرژین: جارێک دروست دەکرێن */
function ground() {
  still = new THREE.Group(); const P = [], Q = [], N = [], { x0, x1, z0, z1 } = FIELD, B = (...a) => P.push(b(...a)); const plane = (w, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.position.set(x, y, z); m.receiveShadow = true; still.add(m); };
  plane(x1 - x0, z1 - z0, (x0 + x1) / 2, 0.004, (z0 + z1) / 2, '#7fae48'); plane(TRACK.x1 - TRACK.x0, TRACK.w * 2, (TRACK.x0 + TRACK.x1) / 2, 0.006, TRACK.z, '#c7a06a'); for (const s of [-1, 1]) plane(TRACK.x1 - TRACK.x0 + 6, 0.55, (TRACK.x0 + TRACK.x1) / 2 - 3, 0.012, TRACK.z + s * 0.85, '#b18a55'); plane(7, 5.5, -88, 0.01, TRACK.z, '#c7a06a');
  // پەرژین: ستوون و سێ تەختە، دەرگا کراوەیە
  const rail = (a, c, e, f, h = 1.25, n = Math.max(1, Math.round(Math.hypot(c - a, f - e) / 2.2))) => { const L = Math.hypot(c - a, f - e), r = Math.atan2(c - a, f - e); for (let i = 0; i <= n; i++) P.push(q(at(cyl(0.07, 0.085, h + 0.1, 7), a + (c - a) * i / n, (h + 0.1) / 2, e + (f - e) * i / n), '#7a4c26')); for (const y of [0.32, 0.6, 0.88]) P.push(q(at(box(0.05, 0.11, L).rotateY(r), (a + c) / 2, y * h, (e + f) / 2), '#a8743f')); wall(a - 0.08, c + 0.08, e - 0.08, f + 0.08); };
  rail(x0, x1, z0, z0); rail(x0, x1, z1, z1); rail(x0, x0, z0, z1); rail(x1, x1, z0, TRACK.z - 2.7); rail(x1, x1, TRACK.z + 2.7, z1); for (const s of [-1, 1]) { P.push(q(at(cyl(0.16, 0.19, 3.7, 10), x1, 1.85, TRACK.z + s * 2.7), '#6b421f')); rail(x1 - 2.6, x1, TRACK.z + s * 2.9, TRACK.z + s * 2.9, 1.15, 2); } B(0.24, 0.26, 6.6, x1, 3.6, TRACK.z, '#7a4c26'); B(0.1, 0.9, 3.6, x1, 2.95, TRACK.z, '#8a5a30');
  { const [c, x] = canvas(768, 192); x.fillStyle = '#8a5a30'; x.fillRect(0, 0, 768, 192); x.strokeStyle = '#f3dfb4'; x.lineWidth = 8; x.strokeRect(12, 12, 744, 168); x.fillStyle = '#fff3d6'; fitText(x, t('کێڵگەکەم'), 384, 100, 640, 130); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.8 })); m.position.set(x1 + s * 0.06, 2.95, TRACK.z); m.rotation.y = s * Math.PI / 2; still.add(m); } }
  // داری سێبەر، بیر، گیا و گوڵی کێوی
  for (const [x, z] of [[-98.5, 52.5], [-109.5, 55.5], [-88, 33.6]]) { tree(Q, x, z); wall(x - 0.3, x + 0.3, z - 0.3, z + 0.3); } for (const [x, z] of [[-76, 51.5], [-70, 36], [-62, 53], [-118, 40], [-80, 63], [-103, 65], [-95, 24.5], [-120, 54]]) tree(Q, x, z);
  { const x = -93.5, z = 34.4; P.push(q(at(cyl(0.85, 0.92, 0.85, 20), x, 0.42, z), '#b8a68a'), q(at(cyl(0.68, 0.68, 0.03, 18), x, 0.86, z), '#2f6f8a')); for (const s of [-1, 1]) B(0.13, 2.1, 0.13, x + s * 0.8, 1.05, z, '#7a4c26'); P.push(q(at(cyl(0.07, 0.07, 1.7, 9).rotateZ(Math.PI / 2), x, 1.85, z), '#a8743f'), q(at(cyl(0.012, 0.012, 0.7, 5), x, 1.5, z), '#d9c69a'), q(at(cyl(0.15, 0.12, 0.24, 12), x, 1.06, z), '#7a8a90')); for (const s of [-1, 1]) P.push(q(at(box(2.1, 0.06, 0.85).rotateX(s * 0.6), x, 2.28, z + s * 0.32), '#a3242f')); wall(x - 0.92, x + 0.92, z - 0.92, z + 0.92); }
  for (let i = 0; i < 520; i++) { const out = i > 330, x = out ? -126 + R(i) * 78 : x0 + 0.6 + R(i) * (x1 - x0 - 1.2), z = out ? 20 + R(i + 900) * 50 : z0 + 0.6 + R(i + 900) * (z1 - z0 - 1.2); if (Math.abs(z - TRACK.z) < 3.1 && x > -92 || out && x > x0 - 0.5 && x < x1 + 0.5 && z > z0 - 0.5 && z < z1 + 0.5 || out && x > -56 && z < 60 || x < -100 && x > -110 && z < 39 || x > -92.3 && x < -85 && z > 50.3 && z < 57.5) continue; const f = i % 9 === 0; for (let k = 0; k < 3; k++) N.push(q(at(new THREE.ConeGeometry(0.035, 0.2 + R(i + k) * 0.22, 4).rotateZ((k - 1) * 0.35), x + (k - 1) * 0.07, 0.1, z), ['#5f9a38', '#74ad44', '#4f8a30'][(i + k) % 3])); if (f) N.push(q(at(ball(0.06, 7, 5).scale(1, 0.6, 1), x, 0.3, z), ['#ffffff', '#e5484d', '#f5c93d', '#b06ad0'][(i / 9 | 0) % 4])); }
  for (let i = 0; i < 9; i++) P.push(q(at(ball(0.2 + R(i) * 0.25, 9, 7).scale(1.2, 0.7, 1), -80 + R(i + 5) * 24, 0.08, i % 2 ? 48.4 : 39.4), '#a89a83')); still.add(mesh(merge(P), A.outMat), mesh(merge(Q), A.outMat), mesh(merge(N), A.outMat, false)); still.userData.n = walls.length;
}
/** ئەوەی دەگۆڕێت: گەوڕ، کولانە، ئالیک و ئاژەڵەکان */
export function buildFarm() {
  if (!still) ground(); walls.length = still.userData.n; for (const h of own) { const i = W.things.indexOf(h); if (i >= 0) W.things.splice(i, 1); } own = []; const old = new Map(beasts.map(o => [o.id, o])); for (const o of beasts) W.scene.remove(o.g); beasts = []; if (G) { G.remove(still); W.scene.remove(G); } G = new THREE.Group(); G.add(still); W.scene.add(G); const P = [], B = (...a) => P.push(b(...a));
  const N = herd().n, add = (o, x, z, r) => { const k = old.get(o.id); Object.assign(o, k ? { x: k.x, z: k.z, r: k.r, w: k.w, go: 0 } : { x, z, r, w: rand(0, 4), go: 0 }); W.scene.add(o.g); o.g.position.set(o.x, 0, o.z); beasts.push(o); };
  if (has('farm')) {
    const x = -105, z = 35, w = 8, d = 5; B(w, 2.9, 0.16, x, 1.45, z - d / 2, '#b5522f'); for (const s of [-1, 1]) B(0.16, 2.9, d, x + s * w / 2, 1.45, z, '#b5522f'); for (let i = 0; i < 20; i++) B(0.05, 2.9, 0.03, x - 3.8 + i * 0.4, 1.45, z - d / 2 + 0.1, '#9a4326'); for (const s of [-1, 1]) { P.push(q(at(box(w + 0.8, 0.14, 3.15).rotateX(s * 0.42), x, 3.5, z + s * 1.36), '#6b421f')); for (const y of [0.9, 2]) B(0.03, 0.1, d, x + s * (w / 2 + 0.09), y, z, '#f1e2c2'); } for (const e of [-1, 1]) P.push(q(at(new THREE.CylinderGeometry(0.01, 2.7, 1.2, 3, 1).rotateY(Math.PI).scale(1.02, 1, 0.05).rotateY(e * Math.PI / 2), x + e * (w / 2 - 0.02), 3.45, z), '#b5522f'));
    for (const s of [-w / 2 + 0.1, 0, w / 2 - 0.1]) B(0.18, 2.95, 0.18, x + s, 1.47, z + d / 2, '#f1e2c2'); B(w, 0.2, 0.2, x, 2.95, z + d / 2, '#f1e2c2'); B(w - 0.3, 0.05, d - 0.2, x, 0.03, z, '#d9b86a'); wall(x - w / 2 - 0.1, x + w / 2 + 0.1, z - d / 2 - 0.1, z - d / 2 + 0.1); for (const s of [-1, 1]) wall(x + s * w / 2 - 0.1, x + s * w / 2 + 0.1, z - d / 2, z + d / 2);
    for (const [a, y, c] of [[-3.1, 0.5, -1.7], [-2, 0.5, -1.7], [-2.6, 1.4, -1.7], [-3.1, 0.5, -0.6]]) P.push(q(at(cyl(0.48, 0.48, 0.95, 20).rotateX(Math.PI / 2), x + a, y, z + c), '#e0b655')); wall(x - 3.7, x - 1.5, z - 2.3, z - 0.1); for (const [a, c] of [[-94.4, 56.6], [-96, 57.1]]) { P.push(q(at(cyl(0.6, 0.6, 1.15, 22).rotateZ(Math.PI / 2), a, 0.6, c), '#e0b655')); wall(a - 0.6, a + 0.6, c - 0.6, c + 0.6); }
    const fx = -97.5, fz = 37; B(3, 0.4, 0.7, fx, 0.3, fz, '#8a5a30'); B(2.8, 0.06, 0.55, fx, 0.5, fz, S.home.fed === S.day ? '#9ab84a' : '#5b3a1f'); for (const s of [-1, 1]) B(0.12, 0.3, 0.8, fx + s * 1.3, 0.12, fz, '#6b421f'); wall(fx - 1.6, fx + 1.6, fz - 0.4, fz + 0.4); reg(3.2, 1.1, 1.2, fx, 0.5, fz, 'trough'); B(2, 0.42, 0.9, -92.6, 0.21, 38, '#9aa0a4'); B(1.8, 0.03, 0.72, -92.6, 0.41, 38, '#4fb3dd'); wall(-93.7, -91.5, 37.5, 38.5);
    for (let i = 0; i < N.sheep; i++) { const g = sheep(i % 4 === 3 ? 4 : i % 4 + 1); g.scale.setScalar(i === 3 ? 0.62 : 1); const o = { id: 's' + i, g, rad: i === 3 ? 0.3 : 0.45, v: 0.55, box: [-109, -94, 40.5, 56], h: bigHit(g, 'flock', 0.8, 1.1, 1.3) }; add(o, -104 + (i % 4) * 2.6, 44.5 + (i % 2) * 2.2 + (i > 3 ? 5 : 0), i * 1.7); }
  }
  for (let i = 0; i < N.cow; i++) { const g = cowModel(); add({ id: 'cow' + i, cow: 1, g, rad: 0.75, v: 0.4, box: [-109, -95.5, 41, 55], h: bigHit(g, 'cow', 1.3, 1.8, 2.8) }, [-99.5, -103, -106.5][i], [42, 53.5, 42.5][i], 0.9 + i * 2); }
  if (has('coop')) {
    // حەوشەی مریشک: پەرژینی نزم و کولانە
    const X0 = -92, X1 = -85.4, Z0 = 50.6, Z1 = 57.2, net = (a, c, e, f) => { const n = Math.round(Math.hypot(c - a, f - e) / 0.42); for (let i = 0; i <= n; i++) P.push(q(at(box(0.07, 0.78, 0.07), a + (c - a) * i / n, 0.39, e + (f - e) * i / n), i % 4 ? '#f4ead2' : '#c98d55')); for (const y of [0.25, 0.6]) P.push(q(at(box(Math.abs(c - a) + 0.05, 0.05, Math.abs(f - e) + 0.05), (a + c) / 2, y, (e + f) / 2), '#c98d55')); wall(a - 0.05, c + 0.05, e - 0.05, f + 0.05); }; B(X1 - X0, 0.01, Z1 - Z0, (X0 + X1) / 2, 0.008, (Z0 + Z1) / 2, '#cdb27a'); net(X0, X0, Z0, Z1); net(X1, X1, Z0, Z1); net(X0, X1, Z1, Z1); net(X0, -90, Z0, Z0); net(-88.4, X1, Z0, Z0);
    const x = -86.8, z = 55.9; B(1.9, 1, 1.3, x, 0.85, z, '#c98d55'); for (const a of [-0.85, 0.85]) for (const c of [-0.55, 0.55]) B(0.09, 0.4, 0.09, x + a, 0.18, z + c, '#7a4c26'); for (const s of [-1, 1]) P.push(q(at(box(2.2, 0.07, 0.92).rotateX(s * 0.55), x, 1.54, z + s * 0.38), '#a3242f')); B(0.4, 0.46, 0.03, x - 0.45, 0.75, z - 0.66, '#2b1c14'); P.push(q(at(box(0.34, 0.03, 0.85).rotateX(-0.6), x - 0.45, 0.28, z - 0.98), '#8a5a30')); for (let i = 0; i < 3; i++) B(0.05, 0.42, 0.03, x + 0.2 + i * 0.22, 0.85, z - 0.66, '#7a4c26'); P.push(q(at(cyl(0.3, 0.34, 0.14, 16), -90.6, 0.07, 56.2), '#8a8f94'), q(at(cyl(0.27, 0.27, 0.02, 16), -90.6, 0.14, 56.2), '#4fb3dd'));
    const e = S.home.eggs; if (e) { P.push(q(at(lathe([[0, 0], [0.18, 0], [0.26, 0.12], [0.24, 0.12], [0.15, 0.03], [0, 0.03]], 16), x + 0.55, 0.01, z - 1.05), '#c9a066')); for (let i = 0; i < Math.min(6, e); i++) P.push(q(at(ball(0.055, 10, 8).scale(1, 1.25, 1), x + 0.55 + Math.cos(i * 1.2) * 0.09, 0.1 + (i > 3 ? 0.05 : 0), z - 1.05 + Math.sin(i * 1.2) * 0.09), i % 2 ? '#f3dcc0' : '#fffaf0')); } wall(x - 1, x + 1, z - 0.7, z + 0.7); reg(2.2, 1.9, 2.2, x, 0.9, z - 0.25, 'coop');
  }
  if (P.length) G.add(mesh(merge(P), A.outMat)); if (!hens.length) makeHens();
}
export function tickFarm(dt, see) {
  tickAnimals(dt); if (!G) return; seeStore(!(me.x < -70 && me.z > 24)); { const lo = tier() === 0; G.visible = see && me.x < (lo ? -12 : 12); if (still) still.children.at(-1).visible = me.x < (lo ? -46 : -26); } const near = G.visible && me.x < -48 && me.z > 13; for (const h of hens) { h.g.visible = near && has('coop') && h.i < herd().n.hen; if (h.g.visible) hen(h, dt); }
  tickHand(dt, near);
  for (const s of beasts) {
    s.g.visible = near; if (!near) continue; s.t = (s.t || 0) + dt; if ((s.w -= dt) < 0) { s.go = s.go ? 0 : 1; s.w = s.go ? rand(2, 5) : rand(3, 9); if (s.go) s.tr = Math.atan2(rand(s.box[0], s.box[1]) - s.x, rand(s.box[2], s.box[3]) - s.z); }
    if (s.go) { let a = s.tr - s.r; a = Math.atan2(Math.sin(a), Math.cos(a)); s.r += a * Math.min(1, dt * 2.4); const x = s.x + Math.sin(s.r) * dt * s.v, z = s.z + Math.cos(s.r) * dt * s.v, B = s.box; if (x > B[0] && x < B[1] && z > B[2] && z < B[3] && Math.hypot(x - me.x, z - me.z) > s.rad + 0.6 + (me.ride ? 1.6 : 0) && !(man && Math.hypot(x - man.x, z - man.z) < s.rad + 0.5) && !walls.some(w => x > w[0] - s.rad && x < w[1] + s.rad && z > w[2] - s.rad && z < w[3] + s.rad) && !beasts.some(o => o !== s && Math.hypot(o.x - x, o.z - z) < o.rad + s.rad + 0.25)) { s.x = x; s.z = z; } else s.w = 0; }
    s.g.position.set(s.x, s.go && !s.cow ? Math.abs(Math.sin(s.t * 7)) * 0.03 : 0, s.z); s.g.rotation.set(s.cow ? (s.go ? 0 : Math.max(0, Math.sin(s.t * 0.5)) * 0.05) : s.go ? 0 : Math.max(0, Math.sin(s.t * 1.2)) * 0.12, s.r, s.go ? Math.sin(s.t * 5) * 0.012 : 0); if (s.cow) s.g.scale.y = 1 + Math.sin(s.t * 1.6) * 0.006;
  }
}
export function farmUse(k, by) {
  const say = (m, c) => (by ? 0 : ui.toast(m, c)), snd = f => (by ? 0 : sfx[f]());
  const h = S.home; if (k === 'trough') { if (h.fed === S.day) return say(t('ئەمڕۆ ئالیکت داونەتێ')); const N = herd().n, c = Math.max(500, N.sheep * 250 + N.cow * 500); if (!N.sheep && !N.cow) return say(t('هیچ ئاژەڵێک لە گەوڕەکە نییە')); if (S.money < c) return say(t('پارەت بەش ناکات'), 'bad'); S.money -= c; S.today.event = (S.today.event || 0) - c; h.fed = S.day; h.fedN = (h.fedN || 0) + 1; h.fam = Math.min(100, h.fam + 2); snd('mop'); buildFarm(); ui.hud(); save(); return say(t('ئالیکت بۆ ئاژەڵەکان دانا'), 'good'); }
  if (k === 'cow') { if (h.milked === S.day) return say(t('ئەمڕۆ دۆشراوە')); if (h.fed !== S.day) return say(t('سەرەتا ئالیکی پێ بدە')); h.milked = S.day; for (let i = 0; i < herd().n.cow; i++) S.boxes.push({ id: 'milk', n: byId.milk.box, exp: S.day + 5, ...storeSpot('milk'), r: 0 }); refreshBoxes(); h.fam = Math.min(100, h.fam + 2); snd('splash'); save(); return say(t('شیری تازە: کارتۆنێک چووە کۆگای دووکانەکە'), 'good'); }
  if ((h.fedN || 0) >= 5) { const w = herd().n.sheep * 3000; h.fedN = 0; S.money += w; S.today.event = (S.today.event || 0) + w; snd('note'); ui.hud(); save(); return say(t('خوریی مەڕەکانت فرۆشت: {x}', { x: iqd(w) }), 'good'); } say(t('مەڕەکان ئارامن. دوای {x} ڕۆژی ئالیک، خورییەکەیان ئامادەیە.', { x: num(5 - (h.fedN || 0)) }));
}
export const farmLabel = k => (k === 'trough' ? (S.home.fed === S.day ? '' : t('ئالیکدان')) : k === 'cow' ? (S.home.milked === S.day ? '' : t('دۆشینی مانگا')) : (S.home.fedN || 0) >= 5 ? t('بڕینەوەی خوری') : t('سەیرکردنی مەڕەکان'));

// ───── مریشکەکان ─────
const hens = [];
export function henModel(i) {
    const g = new THREE.Group(), cock = !i, c = ['#8f3a1e', '#fbf4e4', '#c98a4a', '#fbf4e4', '#6b4a35'][i % 5], q = [part(at(ball(0.13, 16, 11).scale(0.82, 0.9, 1.25), 0, 0.2), c), part(at(ball(0.07, 12, 9), 0, 0.37, 0.12), c), part(at(cyl(0.05, 0.09, 0.14, 10).rotateX(0.35), 0, 0.29, 0.085), c), part(at(new THREE.ConeGeometry(0.022, 0.06, 6).rotateX(Math.PI / 2), 0, 0.365, 0.205), '#f0a62e'), part(at(ball(0.02, 7, 5), 0, 0.325, 0.18), '#d9241f')];
    for (let k = 0; k < 3; k++) q.push(part(at(ball(cock ? 0.03 : 0.02, 7, 5), 0, 0.44 + (k === 1 ? 0.012 : 0), 0.09 + k * 0.03), '#d9241f')); for (let k = 0; k < 4; k++) q.push(part(at(box(0.02, cock ? 0.24 : 0.13, 0.06).rotateX(-0.7 - k * 0.12), (k - 1.5) * 0.022, 0.27 + (cock ? 0.06 : 0), -0.17), cock ? ['#1f5f4a', '#26402f', '#1f5f4a', '#b3402f'][k] : c)); for (const s of [-1, 1]) q.push(part(at(ball(0.08, 10, 8).scale(0.35, 0.75, 1.2), s * 0.1, 0.21, -0.01), new THREE.Color(c).offsetHSL(0, 0, -0.07)), part(at(cyl(0.01, 0.01, 0.12, 5), s * 0.05, 0.05), '#e0932a'));
    const m = new THREE.Mesh(merge(q), A.outMat); m.castShadow = true; g.add(m); g.scale.setScalar(1.15); return g;
}
function makeHens() {
  for (let i = 0; i < 12; i++) { const g = henModel(i), m = g.children[0]; W.scene.add(g); hens.push({ g, m, i, x: 0, z: 0, tx: 0, tz: 0, rot: 0, wait: rand(0, 3), k: 0 });
  } placeHens();
}
const HR = () => ({ x0: -91.2, x1: -86.2, z0: 51.6, z1: 56.4 });
function placeHens() { const r = HR(); for (const h of hens) { h.x = h.tx = rand(r.x0, r.x1); h.z = h.tz = rand(r.z0, r.z1); } }
function hen(h, dt) {
  const dx = h.tx - h.x, dz = h.tz - h.z, d = Math.hypot(dx, dz); h.k += dt;
  if (d > 0.04) { const s = Math.min(d, 0.55 * dt); h.x += dx / d * s; h.z += dz / d * s; const a = Math.atan2(dx, dz) - h.rot; h.rot += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); h.m.position.y = Math.abs(Math.sin(h.k * 11)) * 0.018; h.m.rotation.x = Math.sin(h.k * 11) * 0.05; }
  else { h.m.position.y = 0; h.m.rotation.x = Math.max(0, Math.sin(h.k * 5 + h.i)) * 0.65; if ((h.wait -= dt) < 0) { const r = HR(); h.tx = rand(r.x0, r.x1); h.tz = rand(r.z0, r.z1); h.wait = rand(1.5, 5); } }
  h.g.position.set(h.x, 0, h.z); h.g.rotation.y = h.rot;
}


// ───── کرێکاری کێڵگە: کارەکانی ڕۆژ، و جووڵەی لەناو کێڵگەکەدا ─────
const give = (id, n) => { if (n <= 0) return; const have = onShelf(id) + inBoxes(id), p = byId[id]; S.avg[id] = Math.round((S.avg[id] || p.cost) * have / (have + n)); S.boxes.push({ id, n, exp: S.day + Math.min(p.life || 5, 6), ...storeSpot(id), r: 0 }); };
let gardenDo = null; export const setGarden = f => { gardenDo = f; };
/** [ناو، کاتژمێر، کار]؛ ئەگەر false گەڕایەوە، دواتر هەوڵ دەداتەوە */
const JOBS = [
  ['ئالیک و ئاو', 8.3, () => { const h = S.home, N = herd().n; if (!has('farm') || h.fed === S.day || !(N.sheep || N.cow)) return 0; farmUse('trough', 1); return h.fed === S.day ? 1 : false; }],
  ['دۆشینی مانگا', 9.2, () => { const h = S.home; if (!herd().n.cow || h.milked === S.day) return 0; if (h.fed !== S.day) return false; farmUse('cow', 1); return 1; }],
  ['کۆکردنەوەی هێلکە', 9.8, () => { const n = S.home.eggs; if (!has('coop') || !n) return 0; S.home.eggs = 0; give('egg', n); buildFarm(); return 1; }],
  ['بڕینەوەی خوری', 10.3, () => { if ((S.home.fedN || 0) < 5 || !herd().n.sheep) return 0; farmUse('flock', 1); return 1; }],
  ['ئاودانی باخچە', 10.8, () => (has('garden') && gardenDo ? gardenDo(give) : 0)],
];
const log = () => (S.hand?.day === S.day ? S.hand : (S.hand = { day: S.day, n: 0, did: [] }));
function work(all) {
  if (!S.staff.farmer || (!all && !present('farmer'))) return; const L = log(), late = 1.4 - Math.min(1.4, crewOf('farmer').sp); let any = 0;
  while (L.n < JOBS.length) { const [name, at, f] = JOBS[L.n]; if (!all && S.time < (at + late) * 60) break; const r = f(); if (r === false && !all) { if (!L.poor) { L.poor = 1; ui.toast(t('کرێکارەکەت پارەی ئالیکی نییە'), 'bad'); } break; } if (r) L.did.push(name); L.n++; any = 1; }
  if (any) { refreshBoxes(); if (L.n >= JOBS.length && L.did.length && !all) ui.toast(t('کرێکارەکەت کارەکانی تەواو کرد: {x}', { x: L.did.map(q => t(q)).join('، ') }), 'good'); save(); }
}
addDayHook(() => work(true));
/** قسە لەگەڵ کرێکارەکە */
export function handTalk() { const L = log(); sfx.tap(); if (man) man.o.greetT = 1.9; ui.toast(L.did.length ? t('السلام عليكم گەورەم. ئەمڕۆ ئەمانەم کرد: {x}', { x: L.did.map(q => t(q)).join('، ') }) : t('السلام عليكم گەورەم. ئێستا دەست پێ دەکەم.'), 'good'); }
let man = null, jobT = 0, bucket = null;
/** بازنەی کارەکە: [x، z، ڕوو، چرکە، جۆر] */
const ROUTE = () => [...(has('farm') ? [[-103.6, 38.7, Math.PI, 3, 'hay'], [-99.8, 38.7], [-97.5, 38.2, Math.PI, 4, 'pour'], [-95.1, 38.8], [-95, 35.2, Math.PI / 2, 3.5, 'draw'], [-95, 38.9], [-92.6, 39.3, Math.PI, 4, 'pour'], [-96.5, 44, 0, 0, 'cow'], [-92, 46]] : []), ...(has('coop') ? [[-89.2, 49.4], [-89.2, 52.6, 0.3, 4, 'pour'], [-88.4, 54.4, 0.6, 3, 'pick'], [-89.2, 49.4], [-91, 44.5]] : [])];
function tickHand(dt, near) {
  if ((jobT -= dt) < 0) { jobT = 1; work(); } const on = S.staff.farmer && (has('farm') || has('coop')) && present('farmer') && S.time < 21 * 60;
  if (!man) { if (!on || !near) return; const o = person('farmer'); o.umbrella = false; o.g.traverse(q => { q.userData.keep = true; }); bucket = new THREE.Mesh(merge([part(at(cyl(0.13, 0.1, 0.2, 14), 0, -0.22), '#9aa0a4'), part(at(cyl(0.118, 0.118, 0.01, 14), 0, -0.13), '#4fb3dd'), part(at(new THREE.TorusGeometry(0.12, 0.008, 5, 16, Math.PI), 0, -0.13), '#6f757a')]), A.mat); bucket.castShadow = true; bucket.userData.keep = true; o.handL.add(bucket); o.bag2 = bucket; W.scene.add(o.g); man = { o, x: -100, z: 41, r: 0, face: 0, i: 0, t: 0 }; const m = new THREE.Mesh(box(0.8, 1.8, 0.8), new THREE.MeshBasicMaterial({ visible: false })); m.position.y = 0.9; m.userData = { type: 'hand' }; o.g.add(m); man.h = m; W.things.push(m); }
  man.o.g.visible = !!(on && near); man.h.position.y = on ? 0.9 : -50; if (!on || !near) return; const L = ROUTE(), c = man, sp = 1.35 * dt; let mv = false;
  if (c.t > 0) { if ((c.t -= dt) <= 0) c.i++; } else {
    let [x, z, r, t2, k] = L[c.i %= L.length]; const cow = k === 'cow' && beasts.find(b => b.cow); if (k === 'cow') { if (!cow) { c.i++; return; } x = cow.x + Math.cos(cow.r) * 1.35; z = cow.z - Math.sin(cow.r) * 1.35; } const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz);
    if (d < 0.1 || (cow && d < 0.35)) { if (cow) { c.face = Math.atan2(cow.x - c.x, cow.z - c.z); c.t = 5; c.k = 'milk'; } else if (t2) { c.face = r; c.t = t2; c.k = k; } else c.i++; }
    else { let ax = dx / d, az = dz / d; for (const b of [...beasts, { x: me.x, z: me.z, rad: 0.3 }]) { if (b === cow) continue; const ex = b.x - c.x, ez = b.z - c.z, e = Math.hypot(ex, ez), w = (b.rad || 0.4) + 0.75; if (e < w && ex * ax + ez * az > 0) { const s = ex * az - ez * ax > 0 ? -1 : 1, q = (w - e) * 1.8; ax += dz / d * s * q; az -= dx / d * s * q; } } const l = Math.hypot(ax, az); c.x += ax / l * Math.min(d, sp); c.z += az / l * Math.min(d, sp); c.face = Math.atan2(ax, az); mv = true; c.k = ''; }
  }
  let a = c.face - c.r; a = Math.atan2(Math.sin(a), Math.cos(a)); c.r += a * Math.min(1, dt * 7); const w = c.t > 0 && c.k ? 1 : 0; bucket.visible = c.k !== 'hay'; animate(c.o, dt, c.x, c.z, c.r, mv, 1.35, { reach: w ? 0.55 + Math.sin(c.t * 4) * 0.3 : 0, h: c.k === 'milk' || c.k === 'pour' ? 0.6 : 0.95 });
}
