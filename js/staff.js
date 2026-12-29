// ───────── کارمەندەکان و داواکارییە تەلەفۆنییەکان ─────────
import { STAFF, byId, rand, pick, capacity, NAMES } from './data.js';
import { S, crewOf, present, canPlace, addTo, unlocked, onShelf, inBoxes, racks, priceNow, avgCost, level, save, allSlots, HELP } from './state.js';
import { t } from './i18n.js';
import { A } from './assets.js';
import { W, refreshGoods, refreshBoxes, refreshDirt, storeSpot } from './world.js';
import { person, animate } from './people.js';
import { findPath } from './nav.js';
import { sfx, voice, hears, hushVoice } from './audio.js';
import { line } from './lines.js';
import { reply } from './customers.js';
import { baraka } from './faith.js';
import { teamBoost, tickManager } from './manager.js';
import { part, merge, at, box, cyl, ball } from './assets.js';
import { lookAt } from './people.js';
import { ui } from './ui.js';
import { openGlass } from './cooler.js';
import { flyGoods, trash, wipePane } from './tools.js';
import { soldNow } from './goals.js';
import { laneHome, laneFix, depotTake, depotRoom, depotGive } from './upgrade.js';
import * as THREE from '../vendor/three.module.min.js';

const crew = {};
/** گسک و سڕەرەوە بە دەستی پاککەرەوەوە */
export const mopMesh = () => { const m = new THREE.Mesh(merge([part(at(cyl(0.013, 0.013, 1.3, 8), 0, 0.68, 0), '#3f7fa8'), part(at(cyl(0.035, 0.05, 0.07, 10), 0, 0.08, 0), '#2d5f80'), ...[...Array(14)].map((_, i) => part(at(box(0.022, 0.1, 0.022), Math.cos(i * 2.4) * (0.03 + i * 0.005), 0.05, Math.sin(i * 2.4) * (0.03 + i * 0.005)), i % 3 ? '#e9e2d0' : '#cfc7b4'))]), A.mat); m.castShadow = true; m.position.set(-0.2, 0, 0.3); m.rotation.x = 0.16; return m; };
/** شوێنی یارمەتیدەرەکان لە تەنیشت کارمەندە سەرەکییەکە */
const spotOf = (k, n) => { const [x, z, r] = HOME[k](); if (!n) return [x, z, r]; return k === 'cashier' ? [3.95 + (n > 2 ? 0.62 : 0), -1.9 + [0.85, -0.85, 0.4, -0.4, 0][n - 1], r] : k === 'courier' ? [x - 0.8 * n, z, r] : [x, z - 0.75 * n, r]; };
const HOME = { loader: () => [W.hw - 1.5, -2.35, -Math.PI / 2], designer: () => [-W.hw + 1.1, -2.1, Math.PI / 2], manager: () => [W.desk.x + 1.02, -1.2, -Math.PI / 2],  guard: () => [-0.62, -0.62, -Math.PI / 2],  cashier: () => [3.95, -1.9, -Math.PI / 2], cashier2: () => laneHome('cashier2'), cashier3: () => laneHome('cashier3'), cashier4: () => laneHome('cashier4'), stocker: () => [W.hw - 1.5, -3.3, -Math.PI / 2], cleaner: () => [-W.hw + 0.8, -2.9, Math.PI / 2], courier: () => [W.bike.x - 1.3, 2.3, 0.3] };
export function syncStaff() {
  const want = {}; for (const k in STAFF) if (S.staff[k] && k !== 'farmer' && k !== 'whole') want[k] = [k, 0]; for (const r in HELP) for (let i = 1; i <= (S.team?.[r] || 0); i++) want[r + ':' + i] = [r, i];
  for (const id of new Set([...Object.keys(want), ...Object.keys(crew)])) { const [k, nth] = want[id] || [];
    if (k && !crew[id]) { const [x, z, r] = spotOf(k, nth), o = person(k); W.scene.add(o.g); crew[id] = { role: k, nth, o, x, z, rot: r, face: r, path: [] }; if (k === 'stocker' || k === 'loader') { const b = new THREE.Mesh(A.boxGeo, A.boxMat.rice); b.position.set(0, 0.92, 0.36); b.scale.setScalar(0.85); b.visible = false; o.g.add(b); crew[id].box = b; } if (k === 'cleaner') { const m = mopMesh(); o.g.add(m); crew[id].mop = m; } if (k === 'manager') { const m = new THREE.Mesh(merge([part(at(box(0.2, 0.28, 0.012), 0, 0, 0), '#8a5a30'), part(at(box(0.17, 0.23, 0.014), 0, -0.012, 0.002), '#fffdf4'), part(at(box(0.07, 0.025, 0.02), 0, 0.128, 0.004), '#c9cdd0'), ...[0, 1, 2, 3, 4].map(i => part(at(box(0.12 - (i % 2) * 0.03, 0.006, 0.016), 0.005, 0.07 - i * 0.036, 0.003), '#7a7264'))]), A.mat); m.position.set(-0.06, 0.02, 0.09); m.rotation.set(1.25, 0, 0); o.handR.add(m); o.board = m; o.umbrella = false; } }
    if (!k) { drop(crew[id]); W.scene.remove(crew[id].o.g); delete crew[id]; }
  }
}
/** شوێنی کارمەندەکان بۆ دەرگا خۆکارەکان */
export const movers = () => Object.values(crew);
export function sendHome() { for (const k in crew) { const c = crew[k]; drop(c); const [x, z, r] = spotOf(c.role, c.nth); Object.assign(c, { x, z, y: 0, fl: 0, face: r, path: [], then: null, busy: 0, job: null }); } }
function drop(c) { if (c.sack) c.sack.visible = false; c.away = 0; c.down = 0; if (c.role === 'loader') c.o.g.visible = true; c.back = null; if (c.carrying) { c.carrying = 0; c.box.visible = false; } if (!c.carry) return; Object.assign(c.carry, storeSpot(c.carry.id), { held: false }); c.carry = null; c.box.visible = false; refreshBoxes(); }
const go = (c, to, then) => { const p = findPath([c.x, c.z, c.fl], to); if (!p) return false; c.path = p; c.then = then; return true; };

export function updateStaff(real, playerCashier) {
  let dt = real;
  for (const id in crew) {
    const c = crew[id], k = c.role, on = c.nth ? true : present(k), sp = (c.nth ? 1 : crewOf(k).sp) * teamBoost(k); let mv = false; if (!on) { c.o.g.visible = false; continue; } if (!c.on) { c.on = 1; c.o.g.visible = true; } dt = real * sp;
    if (W.jum === 2 && !c.jum) { c.jum = 1; c.busy = 0; const y = c.y, f = c.fl; drop(c); c.y = y; c.fl = f; if (c.off) { c.gone = 1; } const p = c.off ? null : findPath([c.x, c.z, c.fl], [-2, -0.7]), m = W.mosque, s = rand(-0.5, 0.5); c.path = p ? [...p, [-2, 1.7], [m.x + s, 2.3 + s], [m.x + s, -1.2], [m.x + 1.85, -3.3], [m.x + 1.85, -7.6], [m.x, m.z + 1], [m.x, m.z - 1.4]] : []; c.then = () => { c.gone = 1; }; if (!p) c.gone = 1; }
    if (c.jum && W.jum !== 2) { const [x, z, r] = spotOf(c.role, c.nth); Object.assign(c, { jum: 0, gone: 0, x, z, y: 0, fl: 0, face: r, path: [], then: null, busy: rand(0.5, 2) }); c.o.g.visible = true; }
    if (c.gone) { c.o.g.visible = false; continue; } if (c.jum) dt = Math.max(dt, real * 1.15);
    if (c.busy > 0) c.busy -= dt;
    else if (c.path.length) { const [x, z] = c.path[0], dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), st = 1.55 * dt; const ty = c.path[0][2]; if (ty === undefined && c.y && !(W.stair && c.x > W.stair.x0 - 0.3 && c.z < W.stair.zf + 0.4 && c.z > W.stair.zt - 0.3)) { const H = W.stair?.y || 0, u = c.y > H / 2 ? H : 0; c.y = u; c.fl = u ? 1 : 0; } if (d <= st) { c.x = x; c.z = z; if (ty !== undefined) { c.y = ty; c.fl = ty > 1 ? 1 : 0; } c.path.shift(); if (!c.path.length) { const f = c.then; c.then = null; f?.(); } } else { if (ty !== undefined) c.y = (c.y || 0) + (ty - (c.y || 0)) * st / d; c.x += dx / d * st; c.z += dz / d * st; c.face = Math.atan2(dx, dz); mv = true; } }
    else if (!c.jum) ({ stocker, loader, cleaner, manager, designer: tidy }[k])?.(c, dt);
    if (!c.jum && HOME[k] && k.startsWith('cashier') && k !== 'cashier') { const f = laneFix(k), h = HOME[k](); c.x = h[0]; c.z = h[1]; c.face = h[2]; c.y = h[3] ? W.stair?.y || 0 : 0; c.fl = h[3]; c.off = !f || (h[3] && !W.stair); c.o.g.visible = !c.off; }
    if (k === 'cashier' && !c.jum) { c.o.g.visible = !!c.nth || !playerCashier; const h = spotOf('cashier', c.nth); c.x = h[0]; c.z = h[1]; c.face = h[2]; }
    if (c.busy <= 0) c.win = 0; if (c.mop) { c.mop.visible = !c.win && !c.sack?.visible; const b = c.busy > 0 && c.scrub ? Math.sin(c.busy * 6) : 0; c.mop.position.z = 0.24 + (c.scrub ? 0.2 : 0) + b * 0.16; c.mop.position.x = c.scrub ? -0.16 : -0.34; c.mop.rotation.x = c.scrub ? -0.1 - b * 0.08 : 0.08; if (c.busy <= 0) c.scrub = 0; }
    let a = c.face - c.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); c.rot += a * Math.min(1, dt * 9); animate(c.o, dt, c.x, c.z, c.rot, mv, 1.55, { hold: !!c.carry || !!c.carrying, write: k === 'manager' && !mv, h: c.win ? 1.5 : k === 'cleaner' ? 0.5 : 1.2, reach: k === 'cleaner' && c.busy > 0 ? 0.6 + Math.sin(c.busy * 6) * 0.25 : k === 'designer' && !mv && c.busy > 0 ? 0.7 + Math.sin(c.busy * 2) * 0.2 : 0 }); if (c.y) { c.o.g.position.y += c.y; c.o.g.visible = !c.off && (!(c.y > 2) || !!W.upOn); c.was = 1; } else if (c.was) { c.was = 0; c.o.g.visible = true; }
  }
}
/** باشترین خانە بۆ کاڵایەک: سەرەتا ئەوەی هەمان کاڵای تێدایە، ئینجا خانەی بەتاڵ */
function slotFor(id) {
  const ok = W.slots.filter(s => !canPlace(s.kind, s.slot, id)).sort((a, b) => (b.kind === 'counter') - (a.kind === 'counter')), same = ok.filter(s => s.slot.id === id && s.slot.n); if (same.length) return same.sort((a, b) => a.slot.n - b.slot.n)[0];
  if (allSlots().some(s => s.id === id && s.n)) { const spare = ok.filter(s => !s.slot.n); return spare.length > 3 ? spare[0] : null; } return ok.find(s => !s.slot.n);
}
/** دیزاینەر: لەبەردەم ڕەفەکاندا دەگەڕێت و دەستیان لێ دەدات */
function tidy(c) { const s = pick(W.slots.filter(q => !q.out)); if (!s || !go(c, [s.front.x, s.front.z, s.fl ? 1 : 0], () => { c.face = s.face + Math.PI; c.busy = rand(2.5, 5); c.touch = 1; lookAt(c.o, rand(-0.3, 0.3), rand(0, 0.35)); })) c.busy = 2; }
function stocker(c) {
  if (c.carry) {
    const b = c.carry, s = slotFor(b.id); if (!s || !go(c, [s.front.x, s.front.z, s.fl ? 1 : 0], () => { c.face = s.face + Math.PI; fill(c, s); })) { drop(c); c.busy = 1; } return;
  }
  const jobs = S.boxes.filter(b => !b.held && !b.parcel && slotFor(b.id)).sort((a, b) => onShelf(a.id) / capacity(byId[a.id]) - onShelf(b.id) / capacity(byId[b.id])), b = jobs[0];
  if (!b) { const [x, z, r] = spotOf('stocker', c.nth); if (Math.hypot(c.x - x, c.z - z) > 0.4 && go(c, [x, z], () => { c.face = r; })) return; c.busy = 1.2; return; }
  if (!go(c, [b.x, b.z + 0.75], () => { if (b.held || !S.boxes.includes(b)) return; b.held = true; c.carry = b; c.box.visible = true; c.box.material = A.boxMat[b.id]; refreshBoxes(); sfx.box(); })) c.busy = 2;
}
/** گوازەرەوە: لە بەردەرگاوە بۆ کۆگا، لە ژێرزەمینەوە بۆ دووکان، زیادە بۆ ژێرزەمین، و کاڵا بۆ قاتی دووەم */
const liftAt = () => [W.room.x1 - 0.95, -1.35], hold = (c, id) => { c.box.visible = true; c.box.material = A.boxMat[id] || A.boxMat.rice; c.carrying = 1; }, rest = c => { c.box.visible = false; c.carrying = 0; };
/** سواری ئاسانسۆر دەبێت و دوای چەند چرکەیەک دەگەڕێتەوە */
const ride = (c, back) => { sfx.scale(); c.away = 3.2; c.back = back; };
const stray = b => !b.held && !b.parcel && !b.claim && !(b.x > W.room.x0 - 0.1 && b.x < W.room.x1 + 0.1 && b.z > W.room.z - 0.1 && b.z < 0) && b.z > -W.D - 1 && b.z < 6;
function loader(c, dt) {
  if (c.away > 0) { c.o.g.visible = false; c.away -= dt; if (c.away <= 0) { c.o.g.visible = true; const f = c.back; c.back = null; f?.(); } return; }
  const store = b => { const s = storeSpot(b.id); return go(c, [s.x, Math.min(s.z + 0.85, -0.7)], () => { Object.assign(b, storeSpot(b.id), { held: false, claim: 0 }); c.carry = null; rest(c); refreshBoxes(); sfx.box(); c.busy = 0.5; }); };
  if (c.carry && c.shelf) return stocker(c); c.shelf = 0; if (c.carry) { const b = c.carry; if (c.down) { c.down = 0; if (go(c, liftAt(), () => ride(c, () => { if (depotGive(b)) { S.boxes.splice(S.boxes.indexOf(b), 1); c.carry = null; rest(c); refreshBoxes(); } }))) return; } if (!store(b)) { drop(c); rest(c); c.busy = 1; } return; }
  const grab = (b, f) => { b.claim = 1; if (go(c, [b.x, b.z + 0.75], () => { b.claim = 0; if (b.held || !S.boxes.includes(b)) return; b.held = true; c.carry = b; f?.(); hold(c, b.id); refreshBoxes(); sfx.box(); })) return true; b.claim = 0; };
  const out = S.boxes.find(stray); if (out && grab(out)) return;
  const kinds = new Set(racks().map(f => f.kind)), low = id => byId[id].zones.some(z => kinds.has(z)) && inBoxes(id) < 1 && onShelf(id) < byId[id].box * 1.5;
  const b = depotTake(low); if (b) { if (go(c, liftAt(), () => ride(c, () => { const have = onShelf(b.id) + inBoxes(b.id); S.avg[b.id] = Math.round(((S.avg[b.id] || b.cost) * have + b.cost * b.n) / (have + b.n)); const q = { id: b.id, n: b.n, exp: S.day + (byId[b.id].life || 400), x: c.x, z: c.z, held: true }; S.boxes.push(q); c.carry = q; hold(c, b.id); }))) return; const q = { id: b.id, n: b.n, exp: S.day + (byId[b.id].life || 400), ...storeSpot(b.id) }; S.boxes.push(q); refreshBoxes(); }
  if (S.boxes.filter(q => !q.parcel).length > 16) { const q = S.boxes.filter(q => !q.held && !q.parcel && !q.claim && depotRoom(q) && inBoxes(q.id) > q.n).pop(); if (q && grab(q, () => { c.down = 1; })) return; }
  if (!S.staff.stocker) { c.shelf = 1; return stocker(c); } const [x, z, r] = spotOf('loader', c.nth); if (Math.hypot(c.x - x, c.z - z) > 0.4 && go(c, [x, z], () => { c.face = r; })) return; c.busy = 1.2;
}
function fill(c, s) {
  const b = c.carry; if (!b || canPlace(s.kind, s.slot, b.id)) return; openGlass(s, 1); addTo(s.slot, b.id, b.exp); b.n--; flyGoods(s, b.id, new THREE.Vector3(c.x, 1.05 + (c.y || 0), c.z)); sfx.place();
  if (!b.n) { trash(0.5); S.boxes.splice(S.boxes.indexOf(b), 1); c.carry = null; c.box.visible = false; c.busy = 0.4; } else { c.busy = 0.24; c.path = [[c.x, c.z]]; c.then = () => fill(c, s); }
}
/** بەڕێوەبەر: لەنێوان مێزی کۆمپیوتەر و ڕەفەکاندا دەگەڕێت و دەنووسێت */
let hooks = {}; export const setManagerHooks = h => { hooks = h; };
function manager(c) {
  const desk = () => { const [x, z, r] = HOME.manager(); if (Math.hypot(c.x - x, c.z - z) > 0.3) return go(c, [x, z], () => { c.face = r; c.busy = 3; lookAt(c.o, 0, 0.22); }); c.face = r; c.busy = 3; return true; };
  if ((c.turn = (c.turn || 0) + 1) % 4 === 0) return desk(); const s = pick(W.slots); if (!s || !go(c, [s.front.x, s.front.z, s.fl ? 1 : 0], () => { c.face = s.face + Math.PI; c.busy = rand(1.6, 3); lookAt(c.o, rand(-0.3, 0.3), rand(0, 0.35)); })) desk();
}
export function updateManager(dt, closed) { return tickManager(dt, { open: () => hooks.open?.(), closed }); }
const sackOf = c => c.sack ??= (() => { const m = new THREE.Mesh(merge([part(at(ball(0.17, 12, 9).scale(1, 1.1, 1), 0, -0.2), '#26282c'), part(at(cyl(0.02, 0.06, 0.1, 8), 0, -0.03), '#26282c')]), A.mat); m.castShadow = true; m.userData.keep = true; c.o.handR.add(m); return m; })();
function cleaner(c) {
  if (!S.dirt.length && !c.nth && (S.trash || 0) >= 5 && W.binAt && go(c, [W.binAt.x - 0.2, W.binAt.z - 0.7], () => { c.face = 0; c.busy = 1; S.trash = 0; W.syncTrash?.(0); sfx.tear(); sackOf(c).visible = true; c.path = [[c.x, c.z]]; c.then = () => { if (!go(c, [W.room.cx + 2.1, 1.7], () => { c.face = Math.PI; c.busy = 0.8; c.sack.visible = false; sfx.box(); })) c.sack.visible = false; }; })) return;
  if (!S.dirt.length && !c.nth && (S.dust || 0) >= 0.35) { const w = W.hits.find(h => h.userData.type === 'window' && !S.wiped?.[h.userData.ref] && Math.abs(h.position.x) < W.hw); if (w && go(c, [w.position.x, -0.95], () => { c.face = 0; c.busy = 2.4; c.win = 1; c.path = [[c.x, c.z]]; c.then = () => { wipePane(w.userData.ref); sfx.wipe?.(); }; })) return; }
  const d = S.dirt[c.nth] || S.dirt[0]; if (!d) { const [x, z, r] = spotOf('cleaner', c.nth); if (Math.hypot(c.x - x, c.z - z) > 0.4 && go(c, [x, z], () => { c.face = r; })) return; c.busy = 1.5; return; }
  if (!go(c, [d.x, d.z + 0.45], () => { c.busy = 1.8; c.scrub = 1; c.face = Math.PI; sfx.mop(); clean(d); })) clean(d);
}
export function clean(d) { const i = S.dirt.indexOf(d); if (i >= 0) { S.dirt.splice(i, 1); refreshDirt(); } }

// ───────── داواکاریی تەلەفۆن ─────────
export const call = { order: null, t: 0, ringing: false, said: null }; let ring = 70, bell = 0; export const sent = [];
const noCall = () => { call.order = null; call.ringing = false; ui.call(); };
export function updateOrders(dt) {
  for (let i = sent.length - 1; i >= 0; i--) if ((sent[i].t -= dt) < 0) { paid(sent[i].o); sent.splice(i, 1); }
  if (call.order) {
    if (call.ringing && (bell -= dt) < 0) { bell = 2.6; sfx.ring(); }
    if ((call.t -= dt) < 0) { const missed = call.ringing; noCall(); if (missed && hears()) ui.toast(t('وەڵامی تەلەفۆنەکەت نەدایەوە')); } return;
  }
  if (!S.open || level() < 2 || !hears()) return; ring -= dt; if (ring > 0) return; ring = rand(50, 95);
  const have = unlocked().filter(p => onShelf(p.id) >= 2); if (have.length < 2) return;
  const items = [...new Set([pick(have), pick(have), pick(have)])].map(p => ({ id: p.id, n: Math.min(onShelf(p.id), 1 + Math.floor(Math.random() * 2)) }));
  call.order = { name: pick(NAMES), items, total: items.reduce((a, i) => a + priceNow(i.id) * i.n, 0), fee: pick([1000, 1500, 2000]) }; call.t = 20; call.ringing = true; bell = 0; ui.call();
}
/** وەڵامدانەوە: ئینجا کڕیارەکە قسە دەکات */
export function pickUp() { if (!call.order || !call.ringing) return; call.ringing = false; call.t = 45; call.said = line('phone', 'p'); sfx.tap(); ui.call(); voice(call.said, 'p', true); }
export function hangUp() { sfx.tap(); noCall(); }
export function acceptOrder() {
  const o = call.order; call.order = null; if (!o) return; hushVoice(); let short = false;
  for (const i of o.items) for (let k = 0; k < i.n; k++) { const s = allSlots().find(q => q.id === i.id && q.n); if (s) { s.n--; if (!s.n) s.id = null; } else short = true; }
  refreshGoods(); reply('phone_yes'); if (short) o.total = Math.round(o.total * 0.7 / 250) * 250; ui.call(); sfx.box();
  const cn = S.team?.courier || 0; if (present('courier') || cn) { o.by = 1; sent.push({ o, t: 22 / ((present('courier') ? crewOf('courier').sp : 0) + cn) }); ui.toast(t('گەیێنەر بەڕێکەوت'), 'good'); }
  else { S.boxes.push({ parcel: true, order: o, n: 1, exp: 1e9, x: 1.2 + Math.random() * 0.5, z: -0.75, y: 0, r: 0.2 }); refreshBoxes(); ui.toast(t('پاکەتەکە ئامادەیە، بیبە بۆ لای ماتۆڕەکە'), 'good'); }
}
export function declineOrder() { call.order = null; hushVoice(); reply('phone_no'); ui.call(); }
/** گەیاندن بە دەستی خۆت: پارەکە یەکسەر دێت */
export function payOrder(o, tip) { paid({ ...o, by: 0, fee: o.fee + tip }); }
export function shipParcel(b) { S.boxes.splice(S.boxes.indexOf(b), 1); sent.push({ o: b.order, t: 8 }); ui.toast(t('پاکەتەکە بەڕێکرا'), 'good'); sfx.box(); }
/** پارەی گەیاندن: بۆ گەیێنەرەکەیە؛ ئەگەر خۆت بەڕێت کردبێت، بۆ خۆتە */
function paid(o) { const v = o.total + (o.by ? 0 : o.fee); S.money += v; S.total += v; const d = S.today; d.revenue += v; d.cogs += o.items.reduce((a, i) => a + avgCost(i.id) * i.n, 0); d.orders++; soldNow(o.items); S.xp += o.items.length; baraka(0.5); sfx.note(); ui.toast(`${t('گەیاندن')}: ${o.name} · ${ui.iqd(v)} +${o.by ? ` (${t('{x} بۆ گەیێنەر', { x: ui.iqd(o.fee) })})` : ''}`, 'good'); save(); }
