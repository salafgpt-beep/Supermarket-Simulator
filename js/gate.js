// ───────── دەروازەی دژەدزی: وەک هی مۆڵەکان. کاڵاکان نیشانەیان پێوەیە؛ ئەگەر پارە نەدرا، زەنگ لێدەدات و دەرگاکە دادەخرێت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, present } from './state.js';
import { A, part, merge, at, box, cyl } from './assets.js';
import { W, wall, kit } from './world.js';
import { customers } from './customers.js';
import { sfx } from './audio.js';
import { me } from './player.js';

export const gateOn = () => !!S.up?.gate;
const DX = -2, DZ = -0.42; let lamps = null, ring = 0, beep = 0, tm = 0;
export function buildGate(add) {
  lamps = null; if (!gateOn()) { if (W.secTag) W.secTag.count = 0; return; } const K = kit(), g = new THREE.Group();
  for (const s of [-1, 1]) {
    const x = s * 0.86; K.q(0.13, 0.05, 0.62, x, 0.025, 0, '#3a4248'); K.q(0.055, 1.5, 0.06, x, 0.8, -0.25, '#e8edef'); K.q(0.055, 1.5, 0.06, x, 0.8, 0.25, '#e8edef'); K.q(0.055, 0.08, 0.56, x, 1.55, 0, '#e8edef'); for (const y of [0.42, 0.8, 1.18]) K.q(0.03, 0.03, 0.46, x, y, 0, '#aeb9be'); K.q(0.02, 1.02, 0.4, x, 0.8, 0, '#cfe3e6'); K.q(0.065, 0.16, 0.3, x, 0.18, 0, '#1f6f6b');
    wall(DX + x - 0.05, DX + x + 0.05, DZ - 0.28, DZ + 0.28);
  }
  K.into(g); lamps = [-1, 1].map(s => { const m = new THREE.Mesh(box(0.066, 0.07, 0.5), new THREE.MeshBasicMaterial({ color: '#58c46a' })); m.userData.keep = true; m.position.set(s * 0.86, 1.62, 0); g.add(m); return m; }); add(g, DX, 0, DZ);
  if (!W.secTag) { const geo = merge([part(at(cyl(0.021, 0.021, 0.012, 14).rotateX(Math.PI / 2), 0, 0, 0), '#f4f6f6'), part(at(cyl(0.008, 0.008, 0.016, 8).rotateX(Math.PI / 2), 0, 0, 0.002), '#20262a')]); W.secTag = new THREE.InstancedMesh(geo, A.mat, 1200); W.secTag.userData.keep = true; W.secTag.frustumCulled = false; W.secTag.count = 0; W.scene.add(W.secTag); }
}
/** زەنگ لێدەدات؛ ئەگەر who هەبێت دەرگاکە لەسەری دادەخرێت */
export function alarm(who, sec = 6) { ring = sec; beep = 0; if (who) W.locked = who; }
export const unlock = () => { W.locked = null; ring = Math.min(ring, 0.3); };
export function tickGate(dt) {
  if (W.locked && (!gateOn() || !customers.includes(W.locked))) unlock(); if (!lamps) return; tm += dt; const on = ring > 0 || !!W.locked, near = Math.max(0, 1 - Math.hypot(me.x - DX, me.z - DZ) / 26);
  if (ring > 0) { ring -= dt; if ((beep -= dt) <= 0) { beep = 0.62; if (near && (me.fl || 0) < 2) sfx.alarm?.(near); } } const c = on ? (Math.sin(tm * 14) > 0 ? '#ff3b2f' : '#5a1512') : S.open ? '#58c46a' : '#8d9296'; for (const m of lamps) if (m.userData.c !== c) { m.material.color.set(c); m.userData.c = c; }
}

// ───── زەنگی هەڵە: کەسێکی بێتاوان کە نیشانەیەک لەسەر کاڵاکەی ماوەتەوە ─────
/** hold: کڕیارێک کە پارەی داوە و لەبەر دەرگاکەیە */
export const honest = () => customers.find(c => c.state === 'leaving' && !c.quiet && !c.hold && c.o.bag.visible && Math.abs(c.x - DX) < 0.7 && c.z > -1.5 && c.z < -0.3 && !(c.y > 1));
export function halt(c) { c.hold = { path: c.path, then: c.then }; c.path = []; c.then = null; c.wait = 0; c.x = DX; c.z = -0.85; }
export function release(c) { if (!c?.hold) return; c.path = c.hold.path; c.then = c.hold.then; c.hold = null; unlock(); }
export const guardHere = () => present('guard');
