// ───────── یاریزان: جووڵە، سەیرکردن، ماوس، کیبۆرد و جۆیستیک ─────────
import * as THREE from '../vendor/three.module.min.js';
import { applyCut } from './people.js';
import { S } from './state.js';
import { streetHit, curb, doorShut, W } from './world.js';
import { person, animate, eye, dodge } from './people.js';
import { sfx } from './audio.js';

export const camera = new THREE.PerspectiveCamera(68, 1, 0.05, 400);
export const me = { x: -1.6, z: -2.4, yaw: 0, pitch: -0.08, bob: 0 };
/** k: بچووککردنەوەی ڕووکار لەسەر شاشەی کورت */
export const view = { k: 1 };
export const input = { touch: matchMedia('(pointer:coarse)').matches, hold: false, aim: new THREE.Vector2(), locked: false };
const keys = new Set(), stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0, moved: 0, t: 0 };
const EYE = 1.62, R = 0.28;
/** شوێنەکانی تر (گەڕەکی نوێ، نهۆمی دووەم، ئۆتۆمبێل) لێرەوە دەبەسترێنەوە */
export const ext = { area: () => false, block: () => false, ride: null, up: null, seat: () => 1.3, far: () => 7.4 };
let root, cv, h; let lockT = 0; const hover = { lx: null, ly: 0, x: 0.5, y: 0.5, on: false };
/** لێواری شاشە: ماوسی قوفڵنەکراو ناتوانێت لەوێ زیاتر بچێت، بۆیە کامێراکە خۆی بەردەوام دەبێت */
export function edgeLook(dt) { if (!hover.on || input.locked) return; const f = v => (v < 0.05 ? -(0.05 - v) / 0.05 : v > 0.95 ? (v - 0.95) / 0.05 : 0); turn(f(hover.x) * dt * 2.4, f(hover.y) * dt * 1.2); }

/** ئەگەر مۆبایلەکە بە درێژی گیرا، یارییەکە بە CSS دەسووڕێت؛ لێرەدا خاڵی دەستلێدان دەگۆڕین */
export function local(e) {
  const k = view.k; return root.classList.contains('rot') ? { x: e.clientY / k, y: (innerWidth - e.clientX) / k } : { x: e.clientX / k, y: e.clientY / k };
}
export function initPlayer(rootEl, canvasEl, handlers) {
  root = rootEl; cv = canvasEl; h = handlers;
  const base = root.querySelector('#stick'), knob = base.firstElementChild;

  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
    if (!e.repeat) { keys.add(e.code); h.key(e.code, e); }
  });
  addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyE') input.hold = false; });
  addEventListener('blur', () => { keys.clear(); input.hold = false; });

  const lock = () => {
    if (input.touch || document.pointerLockElement === cv) return;
    try { const p = cv.requestPointerLock(); p?.catch?.(() => {}); } catch { /* ماوسی ئازاد بەکاردێت */ }
  };
  document.addEventListener('pointerlockchange', () => { input.locked = document.pointerLockElement === cv; lockT = performance.now(); hover.lx = null; h.lock?.(input.locked); });
  addEventListener('mousemove', e => { if (input.locked && performance.now() - lockT > 60 && Math.abs(e.movementX) < 220 && Math.abs(e.movementY) < 220) turn(e.movementX * 0.0022, e.movementY * 0.0022); });
  // ئەگەر وێبگەڕەکە ماوسی قوفڵ نەکرد: جووڵەی ماوس بێ کلیکیش کامێراکە دەجووڵێنێت، و لە لێواری شاشە بەردەوام دەبێت
  addEventListener('mousemove', e => { const dx = e.clientX - (hover.lx ?? e.clientX), dy = e.clientY - (hover.ly ?? e.clientY); hover.lx = e.clientX; hover.ly = e.clientY; hover.x = e.clientX / innerWidth; hover.y = e.clientY / innerHeight; hover.on = !input.locked && !input.touch && e.target === cv && ['play', 'cam'].includes(h.mode()); if (hover.on && Math.abs(dx) < 260 && Math.abs(dy) < 260) turn(dx * 0.003, dy * 0.0028); });
  document.addEventListener('mouseleave', () => { hover.on = false; });
  addEventListener('contextmenu', e => e.preventDefault());

  cv.addEventListener('pointerdown', e => {
    input.touch = e.pointerType !== 'mouse'; root.classList.toggle('touch', input.touch);
    if (input.locked) { if (e.button === 0) { input.hold = true; h.act(null, true); } return; }
    const p = local(e), w = root.clientWidth, ht = root.clientHeight;
    if (h.mode() === 'edit') { h.edit('down', ndc(p)); look.id = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch { /* */ } return; }
    if (['play', 'cam'].includes(h.mode()) && !me.ride && input.touch && stick.id === null && p.x < w * 0.42 && p.y > ht * 0.28) {
      Object.assign(stick, { id: e.pointerId, ox: p.x, oy: p.y, x: 0, y: 0 });
      base.style.left = p.x + 'px'; base.style.top = p.y + 'px'; base.classList.add('on');
    } else if (!input.touch && ['play', 'cam'].includes(h.mode())) { lock(); if (e.button === 0 && h.mode() === 'play') { input.hold = true; h.act(null, true); } else if (h.mode() === 'cam') h.act(ndc(p), false); return; }
    else if (look.id === null) Object.assign(look, { id: e.pointerId, x: p.x, y: p.y, moved: 0, t: performance.now() });
    try { cv.setPointerCapture(e.pointerId); } catch { /* گرنگ نییە */ }
  });
  cv.addEventListener('pointermove', e => {
    const p = local(e);
    if (e.pointerId === stick.id) {
      let dx = p.x - stick.ox, dy = p.y - stick.oy; const d = Math.hypot(dx, dy), m = 46;
      if (d > m) { dx *= m / d; dy *= m / d; }
      stick.x = dx / m; stick.y = dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`;
    } else if (e.pointerId === look.id) {
      if (h.mode() === 'edit') return h.edit('move', ndc(p));
      const dx = p.x - look.x, dy = p.y - look.y; look.moved += Math.abs(dx) + Math.abs(dy); look.x = p.x; look.y = p.y;
      if (['play', 'cam'].includes(h.mode())) turn(dx * 0.0052, dy * 0.0046);
    } else if (!input.locked) input.aim.copy(ndc(p));
  });
  const end = e => {
    input.hold = false;
    if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; base.classList.remove('on'); }
    if (e.pointerId === look.id) {
      look.id = null; if (h.mode() === 'edit') return h.edit('up', ndc(local(e)));
      if (look.moved < 10 && performance.now() - look.t < 400) {
        const p = local(e), cashier = h.mode() === 'cashier';
        h.act(ndc(p), false);
      }
    }
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  input.lock = lock;
}
const ndc = p => new THREE.Vector2(p.x / root.clientWidth * 2 - 1, 1 - p.y / root.clientHeight * 2);
function turn(dx, dy) { const k = S.sens || 1; me.yaw -= dx * k; me.pitch = Math.max(-1.35, Math.min(1.2, me.pitch - dy * k)); }
export function jump() { if (!me.jy && !me.ride && h.mode() === 'play') { me.jv = 3.5; me.jy = 0.001; sfx.step(1); } }
export function unlock() { input.hold = false; if (document.pointerLockElement) document.exitPointerLock(); }

/** جۆیستیک و کیبۆرد بەیەکەوە: [لا، پێش/دوا] */
export function axes() { const k = (...c) => (c.some(x => keys.has(x)) ? 1 : 0), x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + stick.x, z = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + stick.y, l = Math.max(1, Math.hypot(x, z)); return [x / l, z / l]; }
export function move(dt) {
  const k = (...c) => (c.some(x => keys.has(x)) ? 1 : 0);
  let fx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + stick.x, fz = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + stick.y;
  if (me.jy) { me.jv -= dt * 10.5; me.jy += me.jv * dt; if (me.jy <= 0) { me.jy = me.jv = 0; sfx.step(1.4); } }
  if (me.ride) { me.path = null; me.moving = false; return ext.ride(dt, fx, fz, keys.has('ShiftLeft')); }
  let len = Math.hypot(fx, fz); if (len > 0.08) me.path = null; else if (me.path?.length) {      // ڕۆیشتنی خۆکار
    let [gx, gz] = me.path[0]; if (Math.hypot(gx - me.x, gz - me.z) < 0.16) { me.path.shift(); if (!me.path.length) me.path = null; else [gx, gz] = me.path[0]; } if (me.path) { const dx = gx - me.x, dz = gz - me.z, l = Math.hypot(dx, dz) || 1, s = Math.sin(me.yaw), c = Math.cos(me.yaw); fx = (dx * c - dz * s) / l; fz = (dx * s + dz * c) / l; len = 1; let a = Math.atan2(-dx, -dz) - me.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (look.id === null) me.yaw += a * Math.min(1, dt * 3.4); }
  }
  const run = (keys.has('ShiftLeft') || me.run) && S.food >= 12 && S.water >= 12; me.moving = len > 0.08; me.pace = Math.min(1, len) * (run ? 5 : 3.5);
  if (len > 0.08) {
    const sp = (run ? 5.7 : 3.6) * (S.food < 12 || S.water < 12 ? 0.62 : 1) * Math.min(1, len) / len * dt, s = Math.sin(me.yaw), c = Math.cos(me.yaw);
    const dx = (fx * c + fz * s) * sp, dz = (fz * c - fx * s) * sp;
    if (free(me.x + dx, me.z)) me.x += dx;
    if (free(me.x, me.z + dz)) me.z += dz;
    const b = me.bob; me.bob += Math.hypot(dx, dz) * 1.35;
    if (Math.floor(b) !== Math.floor(me.bob) && !me.jy) sfx.step(me.z > 0 ? 1.25 : 1);
  }
}
export const can = (x, z) => free(x, z, true);
function free(x, z, anyDoor) {
  if (ext.cage) return ext.cage(x, z);
  if (me.fl) return ext.up(x, z); if (ext.block(x, z, 0.26) && !ext.block(me.x, me.z, 0.26)) return false;
  if ((x < -70 && !ext.area(x, z)) || (x > 70 && !ext.area(x, z)) || (z > 14.85 && !ext.area(x, z)) || (streetHit(x, z, 0.24) && !streetHit(me.x, me.z, 0.24))) return false; if (z < -0.35 && !ext.area(x, z) && !W.zones.some(a => x > a[0] && x < a[1] && z > a[2] && z < a[3])) return false;
  return !W.colliders.some(c => x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R) && (anyDoor || !doorShut(x, z, 0.2));
}

// ───────── کامێرا ─────────
const e2 = new THREE.Vector3(), tp = new THREE.Vector3(), tq = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), mt = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
let body; me.rot = 0;
/** یاریزان خۆی (لە دیمەنی پشتەوەدا دیارە) */
export function updateBody(dt, mode, carrying) {
  if (!body) { applyCut(); body = person('me'); W.scene.add(body.g); dodge.me = body; }
  dodge.on = mode === 'play'; dodge.x = me.x; dodge.z = me.z;
  body.g.visible = (mode === 'play' && (S.view === 3 || me.ride) && me.ride?.kind !== 'truck' && me.ride?.kind !== 'car') || mode === 'cam'; if (!body.g.visible) return; if (mode === 'cam') return animate(body, dt, me.x, me.z, me.rot, false, 0, { hold: carrying });
  let a = me.yaw + Math.PI - me.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); me.rot += a * Math.min(1, dt * 10);
  animate(body, dt, me.x, me.z, me.rot, me.moving, me.pace, { hold: carrying }); body.g.position.y += curb(me.z, me.x) + (me.jy || 0) + (me.fl ? me.fy : 0); if (me.ride) ext.pose?.(body, dt);
}
const hidden = (x, z) => ext.wall?.(x, z, 0.35) || W.colliders.some(c => c.x1 - c.x0 > 1 && c.z1 - c.z0 > 1 && x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3);
function clearDist(x, y, z, dx, dy, dz, max) {
  if (me.fl) return 1.5;
  for (let d = 0.2; d < max; d += 0.1) { const px = x + dx * d, pz = z + dz * d, py = y + dy * d; if (py > W.CEIL - 0.25 && pz < 0.3) return d - 0.1; if (py < 2.1 && W.colliders.some(c => px > c.x0 - 0.12 && px < c.x1 + 0.12 && pz > c.z0 - 0.12 && pz < c.z1 + 0.12)) return d - 0.15; if (pz > 14.4 && py < 3.3 && ext.wall?.(px, pz, 0.1)) return d - 0.15;  }
  return max;
}
const CASH = { from: new THREE.Vector3(4.14, 1.82, -1.82), to: new THREE.Vector3(2.35, 1.06, -1.76) };
let blend = 1;
export const cut = () => { blend = 0; };
export function placeCamera(dt, mode, t) {
  eye.x = camera.position.x; eye.z = camera.position.z;
  if (mode === 'drive' || mode === 'cam') { blend = 0; return; }
  if (mode === 'title') {
    const a = Math.sin(t * 0.12) * 1.1; camera.position.set(1.4 + a, 1.55, 9.4); camera.lookAt(0.3 + a * 0.3, 2.35, 0); return;
  }
  if (mode === 'edit') { const k = Math.tan(camera.fov * Math.PI / 360), h = Math.max(W.hw / k, W.D / 2 / k / camera.aspect) * 1.42; const y0 = W.ef ? W.stair?.y || 0 : 0; camera.position.set(h * 0.075, h + y0, -W.D / 2); camera.up.set(-1, 0, 0); camera.lookAt(h * 0.075, y0, -W.D / 2); camera.up.set(0, 1, 0); blend = 0; return; }
  if (mode === 'pray' && me.cine) {                                      // لە نوێژدا: لە تەنیشتەوە و پێشەوە، بە هێواشی
    const x = W.mosque.x, a = Math.sin(t * 0.09) * 0.7, z0 = W.mosque.spot.z; tp.set(x - 4.75, 1.75 + a * 0.12, z0 - 2.5 + a); mt.lookAt(tp, e2.set(x + 0.5, 0.72, z0 - 0.55), up); tq.setFromRotationMatrix(mt); if (blend === 0 && camera.position.distanceTo(tp) > 2.5) { camera.position.copy(tp); camera.quaternion.copy(tq); } camera.position.lerp(tp, Math.min(1, dt * 3)); camera.quaternion.slerp(tq, Math.min(1, dt * 3)); blend = 0; return;
  }
  if (mode === 'pray') { const p = W.mosque.spot, [h, tilt] = me.pose || [EYE, 0]; tp.set(p.x, h, p.z - tilt * 0.35); e.set(-0.12 - tilt * 0.8, 0, 0); tq.setFromEuler(e); camera.position.lerp(tp, Math.min(1, dt * 5)); camera.quaternion.slerp(tq, Math.min(1, dt * 5)); blend = 0; return; }
  if (mode === 'cashier') { tp.copy(CASH.from); tq.setFromRotationMatrix(mt.lookAt(CASH.from, CASH.to, up)); }
  else { me.dip = (me.dip || 0) + (curb(me.z, me.x) - (me.dip || 0)) * Math.min(1, dt * 10); const Y = EYE + me.dip + (me.jy || 0) + (me.shake || 0) + (me.fl ? me.fy : 0); tp.set(me.x, Y + Math.sin(me.bob * Math.PI * 2) * 0.022, me.z); e.set(me.pitch, me.yaw, 0); tq.setFromEuler(e);
    if (me.ride && S.rcam && (me.ride.kind === 'truck' || me.ride.kind === 'car')) { const v = me.ride, c = Math.cos(v.r), s = Math.sin(v.r), y = ext.seat(v); tp.set(v.x + c * 0.36 + s * 0.12, y + (v.y || 0), v.z - s * 0.36 + c * 0.12); let q = me.yaw - v.r - Math.PI; q = Math.atan2(Math.sin(q), Math.cos(q)); e.set(Math.max(-0.5, Math.min(0.4, me.pitch * 0.6)), v.r + Math.PI + Math.max(-1.2, Math.min(1.2, q)), 0); tq.setFromEuler(e); blend = 1; } else if (me.ride) { const M = ext.far(me.ride); let L = 1.4; while (L < M && !hidden(me.x + Math.sin(me.yaw) * L, me.z + Math.cos(me.yaw) * L)) L += 0.25; const cp = Math.cos(me.pitch), a = me.yaw; tp.set(me.x + Math.sin(a) * cp * L, 1.5 - Math.sin(me.pitch - 0.2) * L, me.z + Math.cos(a) * cp * L); tp.y = Math.max(0.7, tp.y); const GR = [W.garage, W.garage2].find(q => q && me.x > q.x0 - 1 && me.x < q.x1 + 1); if (GR && tp.z < 0.7) { tp.z = Math.max(tp.z, GR.z0 + 0.3); tp.x = Math.max(GR.x0 + 0.3, Math.min(GR.x1 - 0.3, tp.x)); tp.y = GR === W.garage2 ? 2.72 : Math.min(2.2, Math.max(1.9, tp.y)); if (GR === W.garage2) tp.z = Math.max(tp.z, me.z - 2.9); } mt.lookAt(tp, e2.set(me.x, 1.25, me.z), up); tq.setFromRotationMatrix(mt); }
    else if (S.view === 3) { const cp = Math.cos(me.pitch), bx = Math.sin(me.yaw) * cp, by = -Math.sin(me.pitch) + 0.16, bz = Math.cos(me.yaw) * cp, sx = Math.cos(me.yaw) * 0.42, sz = -Math.sin(me.yaw) * 0.42, d = clearDist(me.x, me.fl ? 9 : 1.7, me.z, bx, by, bz, 2.5), k = Math.min(1, d); tp.set(me.x + bx * d + sx * k, Y + 0.08 + by * d, me.z + bz * d + sz * k); } }
  if (blend < 1) { blend = Math.min(1, blend + dt * 2.6); const k = blend * blend; camera.position.lerp(tp, k); camera.quaternion.slerp(tq, k); }
  else { camera.position.copy(tp); camera.quaternion.copy(tq); }
}
