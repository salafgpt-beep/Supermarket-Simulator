// ───────── سواربوون: ماتۆڕی گەیاندن، پایسکیل و پیکاب، ئازاد لە هەموو شار ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, save } from './state.js';
import { t } from './i18n.js';
import { iqd, num, r250 } from './data.js';
import { A, part, merge, at, box, cyl, ball, soft } from './assets.js';
import { W, streetHit, mesh, curb } from './world.js';
import { me, ext, can, cut, input } from './player.js';
import { pedals } from './drive.js';
import { pickupModel, parking } from './town.js';
import { area, hitD, ADDR, road, FUEL } from './district.js';
import { animate } from './people.js';
import { sfx } from './audio.js';
import { payOrder } from './staff.js';
import { ui } from './ui.js';

const wheel = (r, w, x) => [part(at(new THREE.TorusGeometry(r, w, 9, 26).rotateY(Math.PI / 2), 0, r + w, x), '#1b1c1f'), part(at(cyl(0.05, 0.05, 0.09, 10).rotateZ(Math.PI / 2), 0, r + w, x), '#b9bec2'), ...[0, 1, 2, 3, 4, 5].map(i => part(at(cyl(0.007, 0.007, r * 2, 4), 0, 0).rotateX(i * Math.PI / 6).translate(0, r + w, x), '#c9cdd0'))];
const tube = (a, b, r, c) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length(), g = cyl(r, r, l, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())); return part(at(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c); };
/** پێشەوە بەرەو +z */
function moto() { const c = '#c8322f', P = [...wheel(0.26, 0.065, 0.72), ...wheel(0.26, 0.065, -0.62), tube([0, 0.33, 0.72], [0, 1.02, 0.42], 0.035, '#9aa0a4'), tube([-0.32, 1.06, 0.36], [0.32, 1.06, 0.36], 0.018, '#26262b'), part(at(soft(0.24, 0.26, 0.55, 0.09), 0, 0.78, 0.1), c), part(at(soft(0.26, 0.12, 0.62, 0.05), 0, 0.84, -0.36), '#26262b'), part(at(soft(0.22, 0.3, 0.42, 0.06), 0, 0.46, 0.02), '#5d6266'), part(at(soft(0.2, 0.06, 0.42, 0.03), 0, 0.68, 0.72), c), part(at(soft(0.2, 0.08, 0.46, 0.03), 0, 0.7, -0.66), c), part(at(ball(0.1, 14, 10).scale(1, 1, 0.7), 0, 0.93, 0.52), '#fff3cf'), part(at(cyl(0.05, 0.06, 0.62, 10).rotateX(Math.PI / 2), 0.17, 0.32, -0.42), '#b4b8bb'), part(at(soft(0.44, 0.4, 0.42, 0.04), 0, 1.13, -0.78), '#dd8a2c'), part(at(box(0.45, 0.07, 0.43), 0, 1.2, -0.78), '#fbf0d6'), part(at(box(0.12, 0.06, 0.04), 0, 0.76, -0.9), '#d8232a')]; for (const s of [-1, 1]) P.push(tube([0, 0.44, 0.02], [s * 0.2, 0.36, 0.06], 0.02, '#26262b'), part(at(ball(0.05, 8, 6).scale(1, 0.8, 0.5), s * 0.3, 1.2, 0.36), '#26262b')); return mesh(merge(P), A.outMat); }
function cycle() { const c = '#1f8a80', P = [...wheel(0.32, 0.028, 0.56), ...wheel(0.32, 0.028, -0.5), tube([0, 0.35, 0.56], [0, 0.98, 0.38], 0.02, c), tube([0, 0.78, 0.44], [0, 0.35, 0], 0.024, c), tube([0, 0.82, 0.42], [0, 0.8, -0.18], 0.022, c), tube([0, 0.35, 0], [0, 0.92, -0.22], 0.022, c), tube([0, 0.35, 0], [0, 0.35, -0.5], 0.014, c), tube([0, 0.8, -0.18], [0, 0.35, -0.5], 0.014, c), tube([-0.27, 1.02, 0.34], [0.27, 1.02, 0.34], 0.014, '#26262b'), part(at(soft(0.16, 0.07, 0.28, 0.03), 0, 0.95, -0.23), '#5b3a1f'), part(at(cyl(0.09, 0.09, 0.02, 16).rotateZ(Math.PI / 2), 0.05, 0.35, 0), '#8d9296'), part(at(box(0.3, 0.2, 0.22), 0, 0.93, 0.6), '#a8743f')]; for (const s of [-1, 1]) P.push(part(at(box(0.09, 0.02, 0.07), s * 0.13, 0.35 + s * 0.12, s * 0.05), '#26262b')); return mesh(merge(P), A.outMat); }
export const KIND = { moto: { name: 'ماتۆڕ', max: 10.5, acc: 6.5, turn: 2.1, r: 0.42, len: 0.75, h: [2, 1.6, 2.4] }, cycle: { name: 'پایسکیل', max: 6.4, acc: 4, turn: 2.3, r: 0.34, len: 0.6, h: [1.3, 1.5, 2] }, truck: { name: 'پیکاب', max: 12.5, acc: 6, turn: 1.5, r: 0.95, len: 1.55, h: [2.3, 2, 4.8] } };
/** تانکی بەنزین بە لیتر */
export const TANK = { truck: 60, moto: 12 }, PRICE = 650; const USE = { truck: 0.011, moto: 0.0026 };
export const fuelOf = k => (S.fuel ??= { truck: 42, moto: 9 })[k] ?? TANK[k]; export const burn = (k, l) => { const f = fuelOf(k); S.fuel[k] = Math.max(0, f - l); };
const atPump = v => v && TANK[v.kind] && FUEL.pumps.some(p => Math.hypot(p[0] - v.x, p[1] - v.z) < 4.1), full = v => fuelOf(v.kind) > TANK[v.kind] - 0.3;
const RK = { l: 0, r: 0, g: 0, b: 0, rev: 0 }; let hose = null, fill = null, warned = 0;
/** دوگمەکانی لێخوڕین: چەپ، ڕاست، بەنزین، ئیستاپ */
export function wheelUI(on) {
  const e = document.getElementById('wheel'); if (e.hidden === !on) return; e.hidden = !on; for (const k in RK) RK[k] = 0; if (!on || e.childElementCount) return; const ar = (k, d, n) => `<button data-k="${k}" aria-label="${n}"><svg viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></button>`; e.innerHTML = ar('l', 'M15 5l-7 7 7 7', t('چەپ')) + ar('r', 'M9 5l7 7-7 7', t('ڕاست')) + pedals(); for (const [k, c] of [['l', 'A'], ['r', 'D'], ['g', 'W'], ['b', 'S']]) e.querySelector(`[data-k=${k}]`).dataset.key = c;
  e.querySelectorAll('button').forEach(b => { const k = b.dataset.k; b.onpointerdown = ev => { ev.preventDefault(); if (k === 'b') RK.rev = me.ride && Math.abs(me.ride.v) < 0.5 ? 1 : 0; RK[k] = 1; try { b.setPointerCapture(ev.pointerId); } catch { /* */ } }; b.onpointerup = b.onpointercancel = () => { RK[k] = 0; }; });
}
const list = []; let clk = 0, eng = 0; const homeOf = k => (k === 'moto' ? { x: W.bike.x, z: W.bike.z, r: -0.55 } : k === 'cycle' ? { x: W.bike.x + 1.7, z: 2.7, r: -0.55 } : { ...parking(), r: Math.PI / 2 });
const have = k => (k === 'moto' ? true : k === 'cycle' ? !!S.cycle : !!S.truck);
export const find = k => list.find(v => v.kind === k);
function make(k) { const g = new THREE.Group(), b = k === 'truck' ? pickupModel() : k === 'moto' ? moto() : cycle(); if (k === 'truck') { b.rotation.y = -Math.PI / 2; const w = S.truck > 1; b.scale.setScalar(w ? 1.14 : 1); if (w) { const P = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P.push(part(at(box(0.06, 0.95, 0.06), -2.15 + i * 0.58, 1.85, s * 0.82), '#a3242f')); for (const y of [1.7, 2.02, 2.32]) for (const s of [-1, 1]) P.push(part(at(box(1.85, 0.08, 0.05), -1.3, y, s * 0.82), '#d9a24a')); b.add(mesh(merge(P), A.outMat)); } } g.add(b); const K = KIND[k], h = new THREE.Mesh(box(...K.h), new THREE.MeshBasicMaterial({ visible: false })); h.position.y = K.h[1] / 2; h.userData = { type: k === 'moto' ? 'bike' : k === 'truck' ? 'truck' : 'ride', ref: k }; g.add(h); W.scene.add(g); W.things.push(h); const v = { kind: k, g, body: b, hit: h, ...homeOf(k), v: 0, tilt: 0, size: S.truck }; list.push(v); return v; }
/** هەموو ئۆتۆمبێلەکان دەگەڕێنەوە شوێنی خۆیان */
export function parkAll() { for (const v of list) if (v !== me.ride) Object.assign(v, homeOf(v.kind), { v: 0 }); }
let place = '';
export function syncRides() { for (const k of Object.keys(KIND)) { const v = find(k); if (have(k) && !v) make(k); else if (v && (!have(k) || (k === 'truck' && v.size !== S.truck))) { W.scene.remove(v.g); W.things.splice(W.things.indexOf(v.hit), 1); list.splice(list.indexOf(v), 1); if (have(k)) make(k); } } const p = W.bike.x + ',' + parking().x; if (p !== place) { place = p; parkAll(); } }
const pts = (v, x = v.x, z = v.z, r = v.r) => { const L = KIND[v.kind].len; return [[x, z], [x + Math.sin(r) * L, z + Math.cos(r) * L], [x - Math.sin(r) * L, z - Math.cos(r) * L]]; };
/** ئۆتۆمبێلی وەستاو ڕێگا دەگرێت */
ext.wall = hitD; ext.block = (x, z, r) => hitD(x, z, r) || list.some(v => v !== me.ride && Math.abs(v.x - x) < 4 && Math.abs(v.z - z) < 4 && pts(v).some(p => Math.hypot(p[0] - x, p[1] - z) < KIND[v.kind].r + r * 0.6)); ext.area = area;
const ok = (x, z, r) => (x > -72 || area(x, z)) && x < 72 && z > 0.75 + r && (z < 14.9 - r * 0.4 || area(x, z)) && !streetHit(x, z, r) && !hitD(x, z, r) && !W.colliders.some(c => x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) && !list.some(q => q !== me.ride && pts(q).some(p => Math.hypot(p[0] - x, p[1] - z) < KIND[q.kind].r + r));
export function mount(k, order) {
  const v = find(k); if (!v || me.ride) return false; me.ride = v; v.v = 0; v.last = 0; me.x = v.x; me.z = v.z; me.yaw = v.r + Math.PI; me.pitch = -0.12; me.path = null; cut(); k === 'cycle' ? sfx.tap() : sfx.truck(); if (order) { v.order = order; v.t0 = clk; const far = ADDR.filter(a => Math.hypot(a.x - me.x, a.z - me.z) > 26); v.to = far[Math.floor(Math.random() * far.length)]; ext.pin = v.to; ui.toast(t('پاکەتەکە بگەیەنە خاڵە سوورەکەی سەر نەخشە'), 'good'); } return true;
}
export function dismount(force) {
  const v = me.ride; if (!v) return; const s = Math.cos(v.r), c = -Math.sin(v.r), D = v.kind === 'truck' ? 1.75 : 0.95; me.ride = null; let at = null; for (const [a, b] of [[s, c], [-s, -c], [-Math.sin(v.r) * 1.6, -Math.cos(v.r) * 1.6]]) if (!at && can(v.x + a * D, v.z + b * D)) at = [v.x + a * D, v.z + b * D]; if (!at && !force) { me.ride = v; return ui.toast(t('لێرە جێگەی دابەزین نییە'), 'bad'); } [me.x, me.z] = at || [-2, 2.4]; v.v = 0; me.yaw = v.r + Math.PI; me.pitch = -0.05; cut(); sfx.box(); if (v.order && force) cancel(v); save();
}
function cancel(v) { payOrder(v.order, 0); v.order = v.to = null; ext.pin = null; }
const close = v => v.to && Math.hypot(v.to.x - v.x, v.to.z - v.z) < 5.2;
/** دوگمەی زەرد لە کاتی سواربووندا */
export function rideAct() { const v = me.ride; if (!v || fill) return; if (atPump(v) && !full(v) && !close(v)) { if (Math.abs(v.v) > 0.8) return ui.toast(t('سەرەتا بوەستە')); if (S.money < PRICE) return ui.toast(t('پارەت بەش ناکات'), 'bad'); fill = { v, l: 0 }; v.v = 0; return; } if (close(v)) { if (Math.abs(v.v) > 3) return ui.toast(t('سەرەتا بوەستە')); const sec = clk - v.t0, tip = sec < 45 ? 2000 : sec < 80 ? 1000 : 0; payOrder(v.order, tip); if (tip) ui.toast(t('زوو گەیشتیت! بەخشیش: {x}', { x: iqd(tip) }), 'good'); v.order = v.to = null; ext.pin = null; sfx.place(); return; } if (Math.abs(v.v) > 2.2) return ui.toast(t('سەرەتا بوەستە')); dismount(); }
export const rideLabel = () => (atPump(me.ride) && !full(me.ride) && !close(me.ride) ? t('بەنزین تێکردن (بیگرە)') : close(me.ride) ? t('پێدانی پاکەت') : t('دابەزین'));
export const rideHint = () => { const v = me.ride; if (v && TANK[v.kind] && fuelOf(v.kind) < TANK[v.kind] * 0.15 && !v.to) return { x: atPump(v) ? 'بوەستە و دوگمە زەردەکە بگرە تا تانکییەکەت پڕ دەبێت.' : 'بڕۆ بۆ بەنزینخانە و بەنزین تێبکە.', at: atPump(v) ? null : { x: -62, z: 18, y: 3.2 } }; return v?.to ? { x: 'پاکەتەکە بگەیەنە ماڵی کڕیارەکە.', at: { x: v.to.x, z: v.to.z, y: 2.4 } } : null; };
ext.ride = (dt, fx, fz) => {
  const dry = TANK[me.ride.kind] && fuelOf(me.ride.kind) <= 0; if (RK.l || RK.r) fx = RK.r - RK.l; if (RK.g) fz = -1; if (RK.b) { if (RK.rev) fz = 0.8; else { const q = me.ride; q.v -= Math.sign(q.v) * Math.min(Math.abs(q.v), 17 * dt); fz = 0; } } if (fill) { fx = fz = 0; me.ride.v = 0; }
  const v = me.ride, K = KIND[v.kind], gas = -fz, big = v.kind === 'truck' && S.truck > 1 ? 0.9 : 1, slow = road(v.x, v.z) ? 1 : 0.62, top = (dry ? 1.8 : K.max) * big * slow * (S.food < 12 && v.kind === 'cycle' ? 0.6 : 1);
  if (Math.abs(gas) > 0.1) v.v += gas * K.acc * (v.v * gas < 0 ? 2.4 : 1) * dt; else v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), 3.4 * dt); v.v = Math.max(-3, Math.min(v.v, v.v > top ? Math.max(top, v.v - 7 * dt) : top)); const st = -fx * K.turn * Math.min(1, Math.abs(v.v) / 2.6) * (1 - Math.min(0.55, Math.abs(v.v) / 26)) * Math.sign(v.v || 1), r = v.r + st * dt, x = v.x + Math.sin(r) * v.v * dt, z = v.z + Math.cos(r) * v.v * dt;
  if (pts(v, x, z, r).every(p => ok(p[0], p[1], K.r))) { v.x = x; v.z = z; v.r = r; } else if (pts(v, x, z).every(p => ok(p[0], p[1], K.r))) { v.x = x; v.z = z; v.v *= 0.97; } else { if (Math.abs(v.v) > 3) sfx.box(); v.v *= -0.22; if (pts(v, v.x, v.z, r).every(p => ok(p[0], p[1], K.r * 0.85))) v.r = r; }
  if (TANK[v.kind]) { burn(v.kind, Math.abs(v.v) * dt * USE[v.kind]); const f = fuelOf(v.kind); if (f <= 0 && warned < 2) { warned = 2; ui.toast(t('بەنزینت نەما! بە هێواشی بیبە بۆ بەنزینخانە'), 'bad'); } else if (f > 0 && f < TANK[v.kind] * 0.15 && !warned) { warned = 1; ui.toast(t('بەنزینت کەمە. بەنزینخانە لە کۆتایی شەقامەکەیە'), 'bad'); } else if (f > TANK[v.kind] * 0.3) warned = 0; }
  me.x = v.x; me.z = v.z; const w = v.r + Math.PI - me.yaw; me.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * (Math.abs(v.v) > 0.6 ? 2.6 : 0.4)); if (Math.abs(v.v) > 1) me.pitch += (-0.12 - me.pitch) * Math.min(1, dt); v.tilt += ((v.kind === 'truck' ? 0.02 : -0.24) * -fx * Math.min(1, Math.abs(v.v) / 6) - v.tilt) * Math.min(1, dt * 6);
  if (v.kind !== 'cycle' && (eng -= dt) < 0) { eng = 0.16; sfx.engine?.(v.kind === 'truck' ? 0 : 1, Math.abs(v.v) / K.max); }
};
/** دانیشتنی یاریزان لەسەر ماتۆڕ یان پایسکیل */
ext.pose = (o, dt) => {
  const v = me.ride; if (!v || v.kind === 'truck') return; const B = o.bones, cyc = v.kind === 'cycle', a = cyc ? clk * 0 + (v.crank = (v.crank || 0) + v.v * dt * 1.9) : 0; animate(o, 0.016, v.x, v.z, v.r, false, 1, { push: true }); o.g.position.set(v.x - Math.sin(v.r) * (cyc ? 0.24 : 0.3), curb(v.z, v.x) + (cyc ? 0.1 : 0.04), v.z - Math.cos(v.r) * (cyc ? 0.24 : 0.3)); o.g.rotation.set(0, v.r, v.tilt); B.chest.rotation.x = cyc ? 0.34 : 0.2;
  for (const [n, s] of [['L', 0], ['R', Math.PI]]) { const c = Math.sin(a + s) * 0.3; B['leg' + n].rotation.x = cyc ? -0.95 + c : -1.12; B['shin' + n].rotation.x = cyc ? 1.05 - c * 0.8 : 1.35; B['foot' + n].rotation.x = 0.1; B['leg' + n].rotation.z = (n === 'L' ? -1 : 1) * 0.13; }
};
/** گرتنی دوگمەکە بەنزین تێدەکات؛ لیتر و پارە دەژمێردرێن */
function pump(dt) {
  const e = document.getElementById('fuel'); if (!fill) { if (hose) { W.scene.remove(hose); hose.geometry.dispose(); hose = null; } return; } const v = fill.v, k = v.kind;
  if (!input.hold || me.ride !== v || full(v) || S.money < (fill.l + 1) * PRICE) { if (fill.l > 0) { const c = Math.max(250, Math.round(fill.l * PRICE / 250) * 250); S.money = Math.max(0, S.money - c); S.today.event = (S.today.event || 0) - c; ui.hud(); save(); ui.toast(t('{a} لیتر بەنزین: {b}', { a: num(Math.round(fill.l * 10) / 10), b: iqd(c) }), 'good'); if (full(v)) sfx.scale(); } fill = null; e.hidden = true; return; }
  const d = Math.min(dt * (k === 'truck' ? 7 : 2.4), TANK[k] - fuelOf(k)), pc = Math.round(fill.l * PRICE / 50) * 50; S.fuel[k] = fuelOf(k) + d; fill.l += d; if ((fill.s = (fill.s || 0) - dt) < 0) { fill.s = 0.22; sfx.pour(); } e.hidden = false; e.innerHTML = `<small>${t('لیتر')}</small><b>${num(Math.round(fill.l * 10) / 10)}</b><small>${t('دینار')}</small><b>${num(pc)}</b><i><u style="width:${fuelOf(k) / TANK[k] * 100}%"></u></i>`;
  if (!hose) { const p = FUEL.pumps.reduce((a, q) => (Math.hypot(q[0] - v.x, q[1] - v.z) < Math.hypot(a[0] - v.x, a[1] - v.z) ? q : a)), L = k === 'truck' ? 1.1 : 0, sd = Math.sign((p[0] - v.x) * Math.cos(v.r) - (p[1] - v.z) * Math.sin(v.r)) || 1, W2 = k === 'truck' ? 0.92 : 0.1, X = v.x - Math.sin(v.r) * L + Math.cos(v.r) * W2 * sd, Z = v.z - Math.cos(v.r) * L - Math.sin(v.r) * W2 * sd, V = (a, b, c) => new THREE.Vector3(a, b, c); hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(p[0], 1.1, p[1] + Math.sign(Z - p[1]) * 0.28), V((p[0] * 2 + X) / 3, 0.32, (p[1] * 2 + Z) / 3), V((p[0] + X * 2) / 3, 0.3, (p[1] + Z * 2) / 3), V(X, 0.9, Z)]), 24, 0.03, 7), new THREE.MeshStandardMaterial({ color: '#22252a', roughness: 0.7 })); hose.castShadow = true; W.scene.add(hose); }
}
export const fuelBar = () => (me.ride && TANK[me.ride.kind] ? fuelOf(me.ride.kind) / TANK[me.ride.kind] : -1);
export function tickRide(dt) { pump(dt); clk += dt; for (const v of list) { const y = curb(v.z, v.x); v.y = (v.y ?? y) + (y - (v.y ?? y)) * Math.min(1, dt * 9); v.g.position.set(v.x, v.y, v.z); v.g.rotation.set(0, v.r, v.tilt, 'YXZ'); if (v !== me.ride) v.tilt *= 0.9; v.hit.visible = v !== me.ride; } }
export const speedKmh = () => (me.ride ? num(Math.round(Math.abs(me.ride.v) * 4.2)) : '');
