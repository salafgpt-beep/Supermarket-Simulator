// ───────── لێخوڕینی پیکاب: ڕێگای عەلوە تا دووکان ─────────
// ڕێگاکە بەرەو یاریزان دێت؛ چەمانەوە و بەرزی و نزمی بە دوو شەپۆل دروست دەکرێن.
import * as THREE from '../vendor/three.module.min.js';
import { t } from './i18n.js';
import { num, rand, pick } from './data.js';
import { A, part, merge, at, box, cyl, ball, soft, canvas, texture, fitText } from './assets.js';
import { W, mesh, tree, house } from './world.js';
import { camera } from './player.js';
import { pickupModel } from './town.js';
import { sfx } from './audio.js';

const LEN = 640, HALF = 4.1, VIEW = 170, ROWS = 58;
let D = null;
export const driving = () => !!D;
const curve = s => Math.sin(s / 63) * 15 + Math.sin(s / 29) * 3.2, hill = s => Math.sin(s / 47) * 2.3 + Math.sin(s / 21 + 1) * 0.6;
const slope = s => (curve(s + 1) - curve(s - 1)) / 2;
const strip = (mat, uvk) => { const g = new THREE.BufferGeometry(), n = (ROWS + 1) * 2, I = []; for (let i = 0; i < ROWS; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); for (const [k, z] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * z), z)); g.attributes.normal.array.forEach((_, i, a) => { a[i] = i % 3 === 1 ? 1 : 0; }); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; return m; };
const color = (m, c) => { const q = new THREE.Color(c), a = m.geometry.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, q.r, q.g, q.b); };

export function sheep(k) { const g = new THREE.Group(), c = k % 4 ? '#f7f1e2' : '#4a3a30', P = [part(at(ball(0.36, 16, 11).scale(0.85, 0.85, 1.25), 0, 0.62), c)]; for (let i = 0; i < 9; i++) { const a = i * 2.4; P.push(part(at(ball(0.17, 9, 7), Math.cos(a) * 0.2, 0.72 + (i % 3) * 0.06, (i / 9 - 0.5) * 0.75), c)); } P.push(part(at(ball(0.15, 11, 8).scale(0.8, 1, 1.15), 0, 0.82, 0.5), '#3b2d26')); for (const s of [-1, 1]) { P.push(part(at(ball(0.06, 7, 5).scale(1.5, 0.5, 0.8), s * 0.16, 0.86, 0.46), '#3b2d26')); for (const z of [-0.25, 0.25]) P.push(part(at(cyl(0.045, 0.04, 0.4, 7), s * 0.16, 0.2, z), '#3b2d26')); } g.add(mesh(merge(P), A.outMat)); return g; }
export function lorry(c) { const g = new THREE.Group(), P = [part(at(soft(1.7, 1.9, 2.1, 0.12), 2.1, 1.35), c), part(at(box(0.06, 0.75, 1.8), 2.95, 1.75), '#26313a'), part(at(box(3.9, 2.2, 2.2), -0.9, 1.65), '#f3e6c8'), part(at(box(3.94, 0.4, 2.24), -0.9, 1.5), '#1f6f6b'), part(at(box(6, 0.2, 1.6), 0, 0.5), '#2b2d33')]; for (const s of [-1, 1]) { for (const x of [-2.2, -1.1, 2]) P.push(part(at(cyl(0.45, 0.45, 0.3, 16).rotateX(Math.PI / 2), x, 0.45, s * 0.95), '#1d1d20')); P.push(part(at(box(0.05, 0.2, 0.3), -2.87, 0.75, s * 0.85), '#d8232a')); } g.add(mesh(merge(P), A.outMat)); return g; }
function smallCar(c) { const g = new THREE.Group(), P = [part(at(soft(4, 0.62, 1.7, 0.18), 0, 0.62), c), part(at(soft(2.1, 0.6, 1.5, 0.2), -0.15, 1.15), c), part(at(box(2.12, 0.34, 1.36), -0.15, 1.17), '#26313a'), part(at(box(1.5, 0.34, 1.52), -0.15, 1.17), '#26313a')]; for (const s of [-1, 1]) { P.push(part(at(box(0.06, 0.14, 0.4), 1.99, 0.68, s * 0.5), '#fff3cf'), part(at(box(0.06, 0.14, 0.4), -1.99, 0.68, s * 0.5), '#d8232a')); for (const x of [-1.25, 1.25]) P.push(part(at(cyl(0.33, 0.33, 0.22, 14).rotateX(Math.PI / 2), x, 0.33, s * 0.78), '#1d1d20')); } g.add(mesh(merge(P), A.outMat)); return g; }
const hole = () => { const g = new THREE.Group(); g.add(mesh(merge([part(at(cyl(0.85, 0.85, 0.02, 14).scale(1, 1, 0.72), 0, 0.02), '#3a3438'), part(at(cyl(0.62, 0.62, 0.02, 12).scale(1, 1, 0.7), 0.06, 0.03), '#231f22')]), A.outMat, false)); return g; };

/** load: ژمارەی کارتۆن؛ done(زیان لە ٠ تا ١) */
export function startDrive({ load = 8, done, el }) {
  const g = new THREE.Group(), hidden = W.scene.children.filter(o => o.visible && o.isObject3D && !o.isLight && o !== camera && o.renderOrder !== -1 && !o.parent?.isLight && o.type !== 'Object3D'); hidden.forEach(o => { o.visible = false; });
  const road = strip(A.outMat), edge = strip(A.outMat), land = strip(A.outMat), hillsL = strip(A.outMat); color(road, '#8a8590'); color(edge, '#d9c49a'); color(land, '#73a344'); color(hillsL, '#638f3c');
  D = { g, hidden, done, el, s: 0, v: 9, x: 1.9, vx: 0, yaw: 0, hp: 1, hits: 0, shake: 0, k: { l: 0, r: 0, b: 0 }, strips: [[hillsL, 78, -1.6], [land, 34, -0.12], [edge, HALF + 0.7, -0.03], [road, HALF, 0]], obs: [], deco: [], dash: [], truck: pickupModel(load), T: 0, msg: 0 };
  for (const [m] of D.strips) { g.add(m); } g.add(D.truck);
  const dg = merge([part(box(0.16, 0.015, 2.2), '#f4ead2')]); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(dg, A.outMat); g.add(m); D.dash.push(m); }
  // دەوروبەر: دار، خانوو و چیا
  const mt = []; for (let i = 0; i < 15; i++) { const a = -1.35 + i * 0.193, h = 24 + (i * 7) % 5 * 5; mt.push(part(at(new THREE.ConeGeometry(25, h, 7, 2), Math.sin(a) * 150, h / 2 - 7, -Math.cos(a) * 150), ['#7fa98d', '#8fb0d4', '#76a86a'][i % 3])); if (h > 35) mt.push(part(at(new THREE.ConeGeometry(7.6, h * 0.3, 7), Math.sin(a) * 150, h * 0.85 - 7, -Math.cos(a) * 150), '#f3f4f5')); } D.mt = mesh(merge(mt), A.outMat, false); g.add(D.mt);
  const T1 = []; tree(T1, 0, 0); const tg = merge(T1), Pl = merge([part(at(cyl(0.09, 0.12, 6.5, 8), 0, 3.25), '#7a5a3a'), part(at(box(1.5, 0.1, 0.1), 0, 6.1), '#7a5a3a')]), rk = merge([part(at(ball(0.9, 9, 6).scale(1.3, 0.7, 1), 0, 0.3), '#b0a48e'), part(at(ball(0.5, 8, 6), 1, 0.2, 0.3), '#9c917d')]);
  for (let i = 0; i < 66; i++) { const s = 8 + i * 11.6, side = i % 2 ? 1 : -1, k = i % 8, m = new THREE.Mesh(k === 3 ? Pl : k === 6 ? rk : tg, A.outMat); m.castShadow = i % 2 === 0; m.scale.setScalar(k === 3 ? 1 : 0.9 + (i * 7 % 5) * 0.13); put(m, s, side * (k === 3 ? 6.2 : 7.6 + (i * 13 % 9) * 1.5)); }
  for (let i = 0; i < 9; i++) { const P = []; house(P, 0, 0, 7 + i % 3, 5 + (i % 4), ['#f3d08a', '#e9a27c', '#cfe3c4', '#f7e6bf'][i % 4], 1, i); const m = mesh(merge(P), A.outMat, false); m.rotation.y = (i % 2 ? -1 : 1) * Math.PI / 2; put(m, i < 4 ? 26 + i * 15 : LEN - 74 + (i - 4) * 17, (i % 2 ? 1 : -1) * 12.5); }
  gate(30, 'عەلوەی شار'); gate(LEN - 14, 'گەڕەکەکەمان');
  // کۆسپەکان: لای ڕاست هی خۆمانە، لای چەپ بەرانبەر دێن
  const sheepAt = 250 + rand(-20, 60); for (let s = 70; s < LEN - 60; s += rand(24, 34)) { if (Math.abs(s - sheepAt) < 34) continue; const r = Math.random(); r < 0.36 ? ob(hole(), s, pick([-2, 0.4, 2, 2.4]), { r: 0.95, l: 1, hole: 1 }) : r < 0.62 ? ob(lorry(pick(['#c9402f', '#2f66a8', '#d98a1f'])), s, 2.05, { r: 2, l: 3.4, v: 7 }) : ob(smallCar(pick(['#b9302c', '#2f5fa8', '#e9e4da', '#3f8f5a'])), s + 40, -2.05, { r: 1.75, l: 2.6, v: -11 }); }
  for (let i = 0; i < 9; i++) { const o = sheep(i); ob(o, sheepAt + (i % 3) * 1.5, -9 - i * 1.25, { r: 1.25, l: 1.1, sheep: 1, k: i }); }
  function put(m, s, x) { g.add(m); D.deco.push({ m, s, x }); } function ob(m, s, x, o) { g.add(m); D.obs.push({ m, s, x, ...o }); }
  function gate(s, txt) { const P = [-1, 1].map(k => part(at(cyl(0.16, 0.2, 5.4, 10), k * 6, 2.7), '#7a4c26')); P.push(part(at(box(12.4, 1.5, 0.2), 0, 5.4), '#1f6f6b')); const m = new THREE.Group(); m.add(mesh(merge(P), A.outMat)); const [c, x] = canvas(1024, 128); x.fillStyle = '#1f6f6b'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#fff3d6'; fitText(x, t(txt), 512, 68, 900, 92); const q = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.4), new THREE.MeshBasicMaterial({ map: texture(c) })); q.position.set(0, 5.4, 0.12); m.add(q); put(m, s, 0); }
  W.scene.add(g); controls(el); lay(0);
}
/** پێدانەکان: بەنزین و ئیستاپ */
export const pedals = () => `<button data-k="b" class="ped"><svg viewBox="0 0 40 40"><rect x="5" y="9" width="30" height="20" rx="4" fill="#3a3f45" stroke="#fff" stroke-width="2"/><path d="M11 15h18M11 19h18M11 23h18" stroke="#fff9" stroke-width="2"/></svg><span>${t('ئیستاپ')}</span></button><button data-k="g" class="ped"><svg viewBox="0 0 40 40"><path d="M13 4h14l3 28a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#3a3f45" stroke="#fff" stroke-width="2"/><path d="M15 11h10M14.500 17h11M14 23h12M13.500 29h13" stroke="#fff9" stroke-width="2"/></svg><span>${t('بەنزین')}</span></button>`;
function controls(el) {
  el.hidden = false; el.innerHTML = `<div class="top"><p>${t('ڕێگای عەلوە')}</p><i><u></u></i><b></b></div><em></em><button data-k="l" aria-label="${t('چەپ')}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></button><button data-k="r" aria-label="${t('ڕاست')}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></button>${pedals()}`;
  el.querySelectorAll('button').forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); if (D) D.k[k] = 1; try { b.setPointerCapture(e.pointerId); } catch { /* */ } }; b.onpointerup = b.onpointercancel = () => { if (D) D.k[k] = 0; }; });
  D.key = e => { const k = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'b', KeyS: 'b', Space: 'b', ArrowUp: 'g', KeyW: 'g' }[e.code]; if (k && D) { D.k[k] = e.type === 'keydown' ? 1 : 0; e.preventDefault(); } }; addEventListener('keydown', D.key); addEventListener('keyup', D.key);
}
const X = d => curve(D.s + d) - curve(D.s) - slope(D.s) * d * 0.82, Y = d => hill(D.s + d) - hill(D.s);
/** هەموو شتێک بەپێی شوێنی پیکابەکە دادەنێتەوە */
function lay() {
  for (const [m, w, y] of D.strips) { const p = m.geometry.attributes.position; for (let i = 0; i <= ROWS; i++) { const d = -14 + (i / ROWS) ** 1.7 * (VIEW + 14), x = X(d), h = Y(d) + y; p.setXYZ(i * 2, x - w, h, -d); p.setXYZ(i * 2 + 1, x + w, h, -d); } p.needsUpdate = true; }
  D.dash.forEach((m, i) => { const d = ((i * 6.4 - D.s % 6.4)) - 8, e = X(d + 1) - X(d - 1); m.position.set(X(d), Y(d) + 0.015, -d); m.rotation.set(0, -Math.atan2(e, 2), 0); });
  const set = (m, s, x, turn) => { const d = s - D.s; m.visible = d > -16 && d < VIEW; if (!m.visible) return; m.position.set(X(d) + x, Y(d), -d); if (turn !== undefined) m.rotation.y = turn - Math.atan2(X(d + 1) - X(d - 1), 2); };
  for (const o of D.deco) set(o.m, o.s, o.x); for (const o of D.obs) set(o.m, o.s, o.x, o.sheep ? Math.PI / 2 : o.v < 0 ? -Math.PI / 2 : Math.PI / 2);
  D.truck.position.set(D.x, 0, 0); D.truck.rotation.set(0, Math.PI / 2 - D.vx * 0.035, 0); D.truck.rotation.z = Math.sin(D.T * 23) * 0.004 * D.v / 20 + D.shake * Math.sin(D.T * 40) * 0.05; D.mt.position.x = -curve(D.s) * 0.4 + slope(D.s) * -60; D.mt.position.y = -hill(D.s) * 0.3;
}
export function tickDrive(dt) {
  if (!D) return; const d = D; d.T += dt; if (d.over) { d.over -= dt; d.v *= 1 - dt * 1.6; if (d.over <= 0) return finish(); }
  const want = d.over ? 4 : d.k.b ? 0 : d.k.g ? 23 : 0; d.v += Math.max((d.k.b || d.over ? -26 : -3.2) * dt, Math.min((d.k.b ? 30 : 9) * dt, want - d.v)); if (!d.k.g && !d.over && d.v < 0.5 && d.T > 2 && !(d.msg > 0)) msg(t('پێ بنێ بە بەنزیندا')); if (d.k.b) d.v = Math.max(0, d.v - 9 * dt); const ds = d.v * dt; d.s += ds;
  const st = d.k.r - d.k.l; d.vx += (st * 6.6 - d.vx) * Math.min(1, dt * 7); d.x += d.vx * dt * Math.min(1, d.v / 9); d.x -= (slope(d.s + 2) - slope(d.s - 2)) * ds * 0.42; const lim = HALF - 0.85; if (Math.abs(d.x) > lim) { d.x = Math.sign(d.x) * lim; d.vx *= 0.3; d.shake = Math.max(d.shake, 0.25); } d.shake = Math.max(0, d.shake - dt * 1.4);
  for (const o of d.obs) {
    if (o.v) o.s += o.v * dt * (o.s - d.s < 160 ? 1 : 0); const q = o.s - d.s;
    if (o.sheep && q < 74) { o.x += dt * (1.75 + (o.k % 3) * 0.1); o.m.position.y += Math.abs(Math.sin(d.T * 8 + o.k)) * 0.04; if (!d.bell && q < 62) { d.bell = 1; msg(t('ڕانەمەڕێک دەپەڕێتەوە! بوەستە')); sfx.phone(); } }
    if (!o.hit && Math.abs(q) < o.l + 1.6 && Math.abs(o.x - d.x) < (o.hole ? 1.35 : o.r)) { if (o.sheep && d.v < 5) { d.v = 0; continue; } o.hit = 1; d.hits++; const dm = o.hole ? 0.04 : o.sheep ? 0.07 : 0.1; d.hp = Math.max(0.55, d.hp - dm * (0.5 + d.v / 40)); d.shake = 1; d.v *= o.hole ? 0.7 : 0.25; o.hole ? sfx.box() : (sfx.no(), sfx.box()); if (!o.hole && !o.sheep) { d.vx = (d.x > o.x ? 1 : -1) * 6; o.s += 4; } if (o.sheep) o.x += 3; msg(t(o.hole ? 'چاڵ! هەندێک کاڵا شکا' : o.sheep ? 'ئاگاداری مەڕەکان بە!' : 'پێکدادان! هەندێک کاڵا شکا')); const b = d.truck.userData.boxes; if (b?.length && !o.hole) b.pop().visible = false; }
  }
  if (!d.over && d.s > LEN - 16) d.over = 1.3; if (d.msg > 0 && (d.msg -= dt) <= 0) d.el.querySelector('em').textContent = '';
  lay(); const el = d.el; el.querySelector('u').style.width = Math.min(100, d.s / LEN * 100) + '%'; el.querySelector('b').textContent = t('کاڵای ساغ: ٪{x}', { x: num(d.hp * 100) });
  const shake = d.shake * 0.08; camera.position.set(d.x * 0.72 + Math.sin(d.T * 47) * shake, 3.75 + Math.cos(d.T * 53) * shake, 8.2); camera.lookAt(d.x * 0.5 + X(16) * 0.75, 1.1 + Y(18) * 0.55, -16);
}
export const driveSpeed = () => (D ? D.v / 23 : 0);
export const driveState = () => D;
function msg(s) { D.el.querySelector('em').textContent = s; D.msg = 2.2; }
function finish() { const d = D; D = null; removeEventListener('keydown', d.key); removeEventListener('keyup', d.key); W.scene.remove(d.g); d.g.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); d.hidden.forEach(o => { o.visible = true; }); d.el.hidden = true; d.el.innerHTML = ''; d.done(1 - d.hp, d.hits); }
/** بۆ تێپەڕاندن و تاقیکردنەوە */
export const endDrive = () => { if (D) finish(); };
