// ───────── گەیشتنی بار: بارهەڵگرێک لەبەردەم کۆگا دەوەستێت و کرێکارێک کارتۆنەکان دەباتە ژوورەوە ─────────
import { S, save } from './state.js';
import { t } from './i18n.js';
import { num } from './data.js';
import { A } from './assets.js';
import { W, mesh, refreshBoxes, storeSpot } from './world.js';
import { person, animate } from './people.js';
import { lorry } from './drive.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

let truck, man, box, D = null;
const ROAD = 6.95, put = b => { S.pending.splice(S.pending.indexOf(b), 1); S.boxes.push({ id: b.id, n: b.n, exp: b.exp, ...storeSpot(b.id), r: (Math.random() - 0.5) * 0.1 }); };
/** کرێکارەکە، بۆ کردنەوەی دەرگای کۆگا */
export const porter = () => (D?.man ? { x: D.x, z: D.z } : null);
export const deliveryAt = () => (D && D.phase !== 'out' ? { x: W.room.cx, z: 1, y: 2.9 } : null);
export function tickDelivery(dt) {
  // ئەوەی خۆت بە پیکاب هێناوتە، ڕاستەوخۆ دەچێتە کۆگا
  let own = 0; for (let i = S.pending.length - 1; i >= 0; i--) { const b = S.pending[i]; if (b.t > 0) b.t -= dt; if (b.own && b.t <= 0) { put(b); own++; } } if (own) arrived(own);
  const wait = S.pending.filter(b => !b.own), due = wait.filter(b => b.t <= 0);
  if (!D) {
    if (!wait.some(b => b.t < 4) || W.bulk || W.jum) return;
    if (!truck) { truck = lorry('#c9402f'); man = person('courier'); box = mesh(A.boxGeo, A.boxMat.rice); box.userData.keep = true; box.position.set(0, 0.92, 0.36); box.scale.setScalar(0.85); man.g.add(box); W.scene.add(truck, man.g); }
    truck.visible = true; man.g.visible = false; D = { phase: 'in', tx: W.room.cx + 38, v: 15, n: 0, man: false, T: 0 }; ui.toast(t('بارهەڵگرەکە بەڕێوەیە')); sfx.truck();
  }
  const d = D, stop = W.room.cx - 1.6; d.T += dt;
  if (d.phase === 'in') { const left = d.tx - stop, q = W.walker, gap = q && Math.abs(q.z - ROAD) < 1.9 ? d.tx - q.x - 3 : 99; d.v = gap > -1 && gap < 6 ? 0 : Math.max(1.2, Math.min(15, left * 1.25)); { const ah = Math.min(99, ...(W.cars || []).filter(c => c.userData.v < 0 && c.position.x < d.tx).map(c => d.tx - c.position.x)); if (ah < 14) d.v = ah < 7 ? 0 : Math.min(d.v, 5); } d.tx -= d.v * dt; if (d.tx <= stop + 0.04) { d.tx = stop; W.truckAt = stop; Object.assign(d, { phase: 'work', man: true, x: stop + 3.2, z: 6.1, rot: Math.PI, path: [], trip: 0 }); sfx.door(); } }
  else if (d.phase === 'work') {
    if (!d.path.length && !d.load) {                                    // لای بارهەڵگرەکە: کارتۆن هەڵدەگرێت
      if (due.length) { d.load = due.slice(0, Math.max(1, Math.ceil(due.length / Math.max(1, 3 - d.trip)))); d.trip++; box.material = A.boxMat[d.load[0].id]; sfx.box(); d.path = [[W.room.cx, 4.4], [W.room.cx, -0.5], [W.room.cx + 0.4, -2.9]]; }
      else if (!wait.length) { d.phase = 'out'; d.man = false; d.v = 0; W.truckAt = undefined; sfx.truck(); arrived(d.n); }
      else d.trip = 0;
    }
    const p = d.path[0]; let mv = false;
    if (p) { const dx = p[0] - d.x, dz = p[1] - d.z, l = Math.hypot(dx, dz), st = 3.1 * dt; mv = true; if (l <= st) { d.x = p[0]; d.z = p[1]; d.path.shift(); if (!d.path.length) { if (d.load) { for (const b of d.load) if (S.pending.includes(b)) { put(b); d.n++; } d.load = null; refreshBoxes(); sfx.box(); save(); d.path = [[W.room.cx, -0.5], [W.room.cx, 4.4], [stop + 3.2, 6.1]]; } } } else { d.x += dx / l * st; d.z += dz / l * st; d.face = Math.atan2(dx, dz); } }
    let a = (d.face ?? Math.PI) - d.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); d.rot += a * Math.min(1, dt * 10); animate(man, dt, d.x, d.z, d.rot, mv, 2, { hold: !!d.load }); box.visible = !!d.load;
  } else { d.v = Math.min(14, d.v + dt * 5); d.tx -= d.v * dt; if (d.tx < stop - 60) { truck.visible = false; D = null; } }
  man.g.visible = !!D?.man; if (D) truck.position.set(D.tx, -0.12, ROAD), truck.rotation.y = Math.PI; if (D && D.phase !== 'work' && wait.some(b => b.t <= 0) && D.phase === 'out') { truck.visible = false; D = null; }
}
function arrived(n) { if (!n) return; refreshBoxes(); ui.toast(t('{x} کارتۆن گەیشتە کۆگا', { x: num(n) }), 'good'); save(); }
