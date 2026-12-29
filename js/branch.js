// ───────── خەڵکی دووکانی دووەم: کڕیارەکان دەگەڕێن، پارە دەدەن و دەڕۆن؛ کارمەندەکانیش کار دەکەن ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S } from './state.js';
import { A } from './assets.js';
import { tier } from './look.js';
import { rand, pick } from './data.js';
import { person, animate, lookAt } from './people.js';
import { hit, W } from './world.js';
import { mopMesh } from './staff.js';
import { me } from './player.js';

const PI = Math.PI, TILL = [3.45, -2.4, -PI / 2], PILE = [2.7, -6.35, PI], IN = [-2, -1.05], OUT = [-2, 1.6];
/** شوێنی وەستان لەبەردەم ڕەفەکان: x، z، ڕوو (لە ناوەندی دووکانەکەوە) */
const SPOT = [[-3.25, -2, -PI / 2], [-3.25, -3.1, -PI / 2], [-3.25, -4.7, -PI / 2], [-3.25, -5.8, -PI / 2], [-2.6, -6.3, PI], [-1.5, -6.3, PI], [0.1, -6.3, PI], [1.1, -6.3, PI], [3.3, -5.1, PI / 2]], QUEUE = [[1.5, -2.45], [0.75, -2.8], [0.05, -3.3], [-0.55, -3.95], [-1.1, -4.6]];
let X = 0, L = [], mh = null, line = [], paid = 0;
/** سنووری ڕۆیشتن: ڕەفەکان و مێزی کاشێر */
const keep = c => { if (c.z > -0.55) return; c.x = Math.max(-3.5, Math.min(3.6, c.x)); c.z = Math.max(-6.55, c.z); if (!c.till && c.x > 1.75 && c.x < 3.3 && c.z > -3.75 && c.z < -1.1) c.x = 1.75; };
/** ڕێگا: لە دەرگاکەوە بۆ دەرەوە، و بەدەوری مێزەکەدا بۆ ڕەفەی لای ڕاست */
function walk(c, to, then) {
  const p = [], a = c.z > 0, b = to[1] > 0; if (a !== b) p.push(...(a ? [OUT, IN] : [IN, OUT])); const far = q => q[0] > 1.8 && q[1] < -3.6; if (!a && !b && far([c.x, c.z]) !== far(to)) p.push([1.3, -4.7]); if (a !== b && !b && far(to)) p.push([1.3, -4.7]); if (a !== b && b && far([c.x, c.z])) p.unshift([1.3, -4.7]);
  c.path = [...p, to]; c.then = then || null;
}
const free = n => !L.some(c => c.spot === n), open = () => S.time > 7.5 * 60 && S.time < 22 * 60 && S.shop2.stock > 15000;
const goSpot = (c, then) => { const f = SPOT.map((_, i) => i).filter(free); if (!f.length) { c.busy = 1; return; } const n = pick(f), s = SPOT[n]; c.spot = n; walk(c, s, () => { c.face = s[2]; then(); }); };
const DO = {
  shopper(c) {
    if (c.step === 'out') { if (c.gone > 0) return; if (!open()) { c.gone = 5; return; } c.o.g.visible = true; c.o.bag.visible = false; c.o.basket.visible = true; c.left = Math.floor(rand(2, 5)); c.step = 'shop'; }
    if (c.step === 'shop') { if (c.left-- > 0) return goSpot(c, () => { c.busy = rand(2, 4.5); c.reach = 1; }); c.spot = -1; c.step = 'line'; line.push(c); }
    if (c.step === 'line') { const i = Math.min(line.indexOf(c), QUEUE.length - 1), q = QUEUE[i]; if (Math.hypot(c.x - q[0], c.z - q[1]) > 0.15) return walk(c, q, () => { c.face = i ? Math.atan2(QUEUE[i - 1][0] - q[0], QUEUE[i - 1][1] - q[1]) : PI / 2; }); if (line[0] !== c) { c.busy = 0.4; return; } if (!c.pay) { c.pay = 1; c.busy = Math.max(1.6, 4 - (S.shop2.team?.cashier || 0) * 0.6); paid = c.busy; return; } c.pay = 0; line.shift(); c.o.basket.visible = false; c.o.bag.visible = true; c.step = 'leave'; }
    if (c.step === 'leave') { c.step = 'off'; return walk(c, [(Math.random() < 0.5 ? -1 : 1) * rand(9, 13), 1.9], () => { c.o.g.visible = false; c.step = 'out'; c.gone = rand(2, 9); c.x = (Math.random() < 0.5 ? -1 : 1) * rand(9, 12); c.z = 1.9; }); }
  },
  manager(c) { if (c.post) { c.till = 1; c.busy = 0.5; return; } goSpot(c, () => { c.busy = rand(3, 6); c.write = 1; }); },
  cashier(c) { c.till = 1; c.busy = 0.5; },
  stocker(c) { if (!c.load) return walk(c, [PILE[0] - c.n * 0.35, PILE[1]], () => { c.face = PI; c.busy = 1.2; c.load = 1; c.box.visible = true; c.box.material = A.boxMat[pick(['rice', 'tea', 'sugar', 'soap', 'lentil'])]; }); goSpot(c, () => { c.busy = 3.6; c.reach = 1; c.load = 0; c.drop = 1; }); },
  cleaner(c) { walk(c, [rand(-2.7, 1.2), rand(-5.7, -1.5)], () => { c.busy = rand(1.6, 2.6); c.scrub = 1; c.face = rand(0, 6); }); },
  courier(c) { if (c.step === 'back') { c.step = ''; c.o.g.visible = true; return walk(c, [PILE[0] - 0.3, PILE[1]], () => { c.face = PI; c.busy = 2; c.load = 1; }); } if (c.load) { c.box.visible = true; c.load = 0; return walk(c, [12, 1.9], () => { c.o.g.visible = false; c.box.visible = false; c.step = 'back'; c.busy = rand(9, 16); }); } c.step = 'back'; },
};
function actor(role, kind, x, z, r, o = {}) {
  const p = person(kind); p.umbrella = false; p.indoor = 1; p.g.traverse(q => { q.userData.keep = true; }); const c = { role, o: p, x, z, rot: r, face: r, path: [], busy: 0, spot: -1, ...o };
  if (role === 'stocker' || role === 'courier') { const b = new THREE.Mesh(A.boxGeo, A.boxMat.rice); b.position.set(0, 0.92, 0.36); b.scale.setScalar(0.85); b.visible = false; b.userData.keep = true; p.g.add(b); c.box = b; } if (role === 'cleaner') { c.mop = mopMesh(); c.mop.userData.keep = true; p.g.add(c.mop); }
  L.push(c); return c;
}
/** لەگەڵ دروستکردنی دووکانەکەدا بانگ دەکرێت */
export function buildBranch(addTo, x, G) {
  X = x; L = []; line = []; const b = S.shop2, T = b.team || {}, own = b.mgr === 'me', put = c => addTo(c.o.g, x + c.x, 0, c.z);
  const m = actor('manager', own ? 'cashier2' : b.mgr, ...TILL, { post: own || !T.cashier, boss: 1 }); if (!m.post) Object.assign(m, { x: -0.6, z: -3.8 }); mh = hit(new THREE.BoxGeometry(1.9, 2, 2.1), x + 3, 1, -2.4, { type: 'manager' }, G);
  const n = (k, i) => Math.min(5, T[k] || 0) > i; for (let i = 0; i < 5; i++) { if (n('cashier', i)) { const [a, c2] = [[3.45, -2.4], [3.45, -3.3], [4.1, -1.8], [4.1, -2.8], [4.1, -3.7]][i]; actor('cashier', 'cashier', a, c2, -PI / 2, { n: i }); } if (n('stocker', i)) actor('stocker', 'stocker', 1 - i * 0.8, -5.6, PI, { n: i }); if (n('cleaner', i)) actor('cleaner', 'cleaner', -1.4 + i * 0.6, -3, 0, { n: i }); if (n('courier', i)) actor('courier', 'courier', 2 - i * 0.6, -5.9, PI, { n: i, busy: i * 5 }); }
  const kinds = ['men', 'women', 'elders', 'men', 'kids', 'women', 'men']; for (let i = 0; i < (tier() === 0 ? 4 : 7); i++) { const c = actor('shopper', kinds[i], -2, 1.9, 0, { step: 'out', gone: i * 2.2 }); c.o.g.visible = false; }
  L.forEach(put); for (let i = 0; i < 260; i++) step(0.18, false);      // کاتێک دەگەیتە لای، دووکانەکە لە کاردایە
}
function step(dt, see) {
  paid = Math.max(0, paid - dt); const px = me.x - X, pz = me.z;
  for (const c of L) {
    let mv = false; if (c.gone > 0) c.gone -= dt; if (c.busy > 0) { c.busy -= dt; if (c.busy <= 0) { c.reach = c.write = c.scrub = 0; if (c.drop) { c.drop = 0; c.box.visible = false; } } }
    else if (c.path.length) {
      const [tx, tz] = c.path[0], dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz), sp = (c.o.old ? 0.95 : 1.35) * dt;
      if (d <= Math.max(sp, 0.06)) { c.path.shift(); c.stuck = 0; if (!c.path.length) { c.x = tx; c.z = tz; const f = c.then; c.then = null; f?.(); } }
      else {
        let ax = dx / d, az = dz / d, slow = 1; for (const q of [...L, { x: px, z: pz, you: 1 }]) { if (q === c || (!q.you && !q.o.g.visible)) continue; const ex = q.x - c.x, ez = q.z - c.z, e = Math.hypot(ex, ez); if (e > 0.75 || e < 1e-3) continue; const ahead = (ex * ax + ez * az) / e; if (ahead < 0.1) continue; const side = ex * az - ez * ax > 0 ? -1 : 1; const k = (0.75 - e) * 2.2 * ahead; ax += az * side * k; az -= dx / d * side * k; if (e < 0.42) slow = q.you ? 0 : 0.35; }
        const l = Math.hypot(ax, az) || 1; c.stuck = slow < 0.5 ? (c.stuck || 0) + dt : 0; if (c.stuck > 3) slow = 1; c.x += ax / l * sp * slow; c.z += az / l * sp * slow; if (c.x > -2.8 && c.x < -1.2 || c.z < -0.55 || c.z > 0.6) keep(c); c.face = Math.atan2(ax, az); mv = slow > 0;
      }
    } else DO[c.role](c);
    if (!see) continue; let a = c.face - c.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); c.rot += a * Math.min(1, dt * 8); if (!c.o.g.visible) continue;
    if (c.till && c.role !== 'shopper') lookAt(c.o, 0, paid > 0 && !c.n ? 0.35 : 0.05); if (c.mop) { const b = c.scrub ? Math.sin(c.busy * 6) : 0; c.mop.position.set(c.scrub ? -0.16 : -0.34, 0, 0.24 + (c.scrub ? 0.2 : 0) + b * 0.16); c.mop.rotation.x = c.scrub ? -0.1 - b * 0.08 : 0.08; }
    const T = c.o.idle; animate(c.o, dt, X + c.x, c.z, c.rot, mv, c.o.old ? 0.95 : 1.35, { hold: !!c.box?.visible, write: !!c.write, h: c.role === 'cleaner' ? 0.5 : 1.2, reach: c.scrub ? 0.6 + Math.sin(c.busy * 6) * 0.25 : c.reach ? 0.45 + Math.sin(T * 1.7) * 0.4 : c.till && paid > 0 && (c.role === 'cashier' ? !c.n : c.post) ? 0.4 + Math.sin(T * 4) * 0.25 : c.pay ? 0.5 : 0 });
  }
}
const boss = () => L.find(c => c.boss);
/** شوێنی بەڕێوەبەرەکە ئێستا */
export const mgrAt = () => { const b = boss(); return b ? { x: X + b.x, z: b.z } : { x: X + 3.45, z: -2.4 }; };
/** بۆ دەرگاکە: کێ لە نزیکییەتی */
export const branchMovers = () => (Math.abs(me.x - X) < 34 && S.shop2 ? L.filter(c => c.o.g.visible && Math.abs(c.z) < 2 && !c.till).map(c => ({ x: X + c.x, z: c.z })) : []);
export function tickBranch(dt) {
  if (W.jum === 2) { for (const c of L) if (c.o.g.visible) { c.o.g.visible = false; c.jv = 1; } return; } for (const c of L) if (c.jv) { c.jv = 0; c.o.g.visible = true; }
  if (!S.shop2 || !L.length) return; const d = Math.hypot(me.x - X, me.z + 3); if (d > (tier() === 0 ? 26 : 38)) return; step(Math.min(dt, 0.1), true); const b = boss(); if (mh) { mh.position.set(X + (b.post ? 3 : b.x), 1, b.z); mh.scale.set(b.post ? 1 : 0.42, 1, b.post ? 1 : 0.4); }
}
export const branchCrew = () => L;
