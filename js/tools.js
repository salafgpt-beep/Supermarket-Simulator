// ───────── کاری دەستی لە دووکان: عەرەبانە، گسک و سڕەرەوە، زبڵ، پەنجەرە، چاککردنەوە، تەنوور و ئاگاداریی کاڵا ─────────
import * as THREE from '../vendor/three.module.min.js';
import { byId, capacity, num, iqd, r250, rand, FIXTURES } from './data.js';
import { racks, S, addDayHook, allSlots, onShelf, inBoxes, canPlace, addTo, costNow, order, save, avgCost } from './state.js';
import { t } from './i18n.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft } from './assets.js';
import { W, refreshGoods, refreshBoxes, slotPos, mesh, storeSpot, drawBoard } from './world.js';
import { me, camera } from './player.js';
import { clean } from './staff.js';
import { duty } from './manager.js';
import { amana } from './faith.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';
import { bump } from './goals.js';

let H = {}; export const setToolHooks = h => { H = h; };
const smooth = k => k * k * (3 - 2 * k), v = new THREE.Vector3(), v2 = new THREE.Vector3();

// ───── فڕینی کاڵا لەنێوان دەست و ڕەفەدا ─────
const fly = [];
/** کاڵایەک لە from ـەوە دەچێت بۆ خانەیەک (s) یان لەوێوە دێت. back: بەرەو دەست */
export function flyGoods(s, id, from, back) {
  const i = Math.max(0, s.slot.n - (back ? 0 : 1)), m = new THREE.Mesh(A.product[id].geo, A.mat), r = slotPos(s, id, i, v2); m.castShadow = true; m.userData = { a: back ? v2.clone() : from.clone(), b: back ? from.clone() : v2.clone(), t: 0, s, back, r, sp: 3.4 }; m.position.copy(m.userData.a); m.rotation.y = r; W.scene.add(m); fly.push(m); if (!back) s.air = (s.air || 0) + 1; refreshGoods();
}
export const handPos = () => { v.set(0.08, -0.34, -0.72); return camera.localToWorld(v.clone()); };
function tickFly(dt) { for (let i = fly.length - 1; i >= 0; i--) { const m = fly[i], u = m.userData; u.t = Math.min(1, u.t + dt * u.sp); const k = smooth(u.t); m.position.lerpVectors(u.a, u.b, k); m.position.y += Math.sin(k * Math.PI) * 0.13; m.rotation.y = u.r + (1 - k) * (u.back ? 0 : 0.8); m.scale.setScalar(u.back ? 1 - k * 0.35 : 0.65 + 0.35 * k); if (u.t >= 1) { W.scene.remove(m); fly.splice(i, 1); if (!u.back) { u.s.air = Math.max(0, u.s.air - 1); refreshGoods(); } } } }

// ───── ئامێری ناو دەست ─────
let kit = null, work = null, bag = null;
function makeKit() {
  const g = new THREE.Group(), add = (k, P) => { const m = new THREE.Mesh(merge(P), A.mat); m.visible = false; m.name = k; g.add(m); return m; }, p = (q, c) => part(q, c);
  const pole = c => p(at(cyl(0.013, 0.013, 1.25, 9), 0, 0.55), c), strands = [...Array(22)].map((_, i) => { const a = i * 2.4, r = 0.03 + (i % 5) * 0.012; return p(cyl(0.011, 0.014, 0.2, 5).rotateZ(Math.cos(a) * 0.5).rotateX(Math.sin(a) * 0.5).translate(Math.cos(a) * r * 1.7, -0.14, Math.sin(a) * r * 1.7), i % 3 ? '#e9e2d0' : '#cfc7b4'); });
  add('mop', [pole('#3f7fa8'), p(at(cyl(0.035, 0.05, 0.07, 12), 0, -0.05), '#2d5f80'), ...strands]);
  add('broom', [pole('#a8743f'), p(at(soft(0.3, 0.05, 0.07, 0.015), 0, -0.07), '#8a3a2a'), ...[...Array(30)].map((_, i) => p(cyl(0.005, 0.008, 0.17, 4).rotateZ((i % 15 - 7) * 0.03).translate((i % 15 - 7) * 0.02, -0.17, (i < 15 ? -1 : 1) * 0.015), i % 2 ? '#d9b45c' : '#c79a42'))]);
  add('cloth', [p(at(soft(0.2, 0.035, 0.16, 0.015), 0, 0), '#3f9c92'), p(at(soft(0.15, 0.03, 0.12, 0.012), 0.02, 0.03, 0.01), '#56b5a9'), p(at(cyl(0.028, 0.028, 0.13, 12), 0.2, 0.02), '#bfe4f5'), p(at(cyl(0.012, 0.02, 0.05, 8), 0.2, 0.11), '#d9342b')]);
  add('wrench', [p(at(soft(0.03, 0.26, 0.014, 0.006), 0, 0), '#9aa1a6'), p(at(new THREE.TorusGeometry(0.036, 0.013, 8, 18, 4.6).rotateZ(-0.7), 0, 0.155), '#9aa1a6'), p(at(new THREE.TorusGeometry(0.024, 0.01, 8, 16), 0, -0.15), '#9aa1a6'), p(at(soft(0.034, 0.1, 0.02, 0.008), 0, -0.07), '#a3242f')]);
  camera.add(g); kit = g; bag = new THREE.Mesh(merge([p(at(ball(0.2, 18, 14).scale(1, 1.05, 0.9), 0, 0), '#26292e'), p(at(new THREE.ConeGeometry(0.09, 0.14, 12), 0, 0.24), '#1c1f23'), p(at(new THREE.TorusGeometry(0.04, 0.012, 6, 14).rotateX(Math.PI / 2), 0, 0.2), '#d9342b')]), A.mat); bag.visible = false; camera.add(bag);
}
/** کارێک کە کەمێک کاتی دەوێت: k ئامێر، T ماوە */
function start(k, T, label, done, step) { if (work) return true; work = { k, T, t: 0, done, step, x: me.x, z: me.z, beat: 0, label }; const e = document.getElementById('work'); e.hidden = false; e.innerHTML = `<b>${label}</b><i><u></u></i>`; return true; }
export const working = () => work;
function stop() { work = null; document.getElementById('work').hidden = true; if (kit) kit.children.forEach(m => { m.visible = false; }); }
function tickWork(dt) {
  if (!kit) makeKit(); if (!work) return; const w = work; if (Math.hypot(me.x - w.x, me.z - w.z) > 0.9) return stop(); w.t += dt; const k = Math.min(1, w.t / w.T), m = kit.getObjectByName(w.k); kit.children.forEach(q => { q.visible = q === m && S.view !== 3; }); const a = w.t * (w.k === 'wrench' ? 5 : 7);
  if (w.k === 'mop' || w.k === 'broom') { m.position.set(0.1 + Math.sin(a) * 0.26, -0.56, -1.42 + Math.cos(a * 2) * 0.06); m.rotation.set(0.62, 0, -0.42 + Math.sin(a) * 0.16); } else if (w.k === 'cloth') { m.position.set(Math.sin(a) * 0.24, -0.02 + Math.cos(a) * 0.15, -0.72); m.rotation.set(1.35, 0, Math.sin(a) * 0.3); } else { m.scale.setScalar(0.75); m.position.set(0.14, -0.13, -0.68); m.rotation.set(0.1, -0.4, 0.5 + Math.sin(a) * 0.45); }
  if ((w.beat -= dt) < 0) { w.beat = w.k === 'wrench' ? 0.62 : 0.48; w.k === 'wrench' ? sfx.box() : sfx.mop(); } w.step?.(k); document.querySelector('#work u').style.width = k * 100 + '%'; if (k >= 1) { const f = w.done; stop(); f(); }
}

// ───── عەرەبانەی گواستنەوە ─────
export const tr = { on: false, x: 0, z: 0, r: 0, load: [], g: null, home: '' }; const MAX = 6;
function makeTrolley() {
  const P = [], q = (g, c) => P.push(part(g, c)); q(at(soft(0.72, 0.045, 1.12, 0.018), 0, 0.2), '#2d6f94'); q(at(box(0.68, 0.012, 1.08), 0, 0.228), '#3a4a52'); for (const x of [-0.31, 0.31]) q(at(cyl(0.018, 0.018, 0.86, 10), x, 0.63, 0.53), '#c9cdd0'); q(at(cyl(0.02, 0.02, 0.66, 10).rotateZ(Math.PI / 2), 0, 1.06, 0.53), '#c9cdd0'); q(at(cyl(0.027, 0.027, 0.4, 12).rotateZ(Math.PI / 2), 0, 1.06, 0.53), '#a3242f'); q(at(cyl(0.012, 0.012, 0.62, 8).rotateZ(Math.PI / 2), 0, 0.72, 0.53), '#c9cdd0');
  for (const x of [-0.28, 0.28]) for (const z of [-0.44, 0.44]) { q(at(cyl(0.075, 0.075, 0.045, 18).rotateZ(Math.PI / 2), x, 0.08, z), '#17181a'); q(at(cyl(0.035, 0.035, 0.05, 12).rotateZ(Math.PI / 2), x, 0.08, z), '#b4b8bb'); q(at(box(0.05, 0.1, 0.05), x, 0.14, z), '#5d6266'); }
  tr.g = new THREE.Group(); const m = mesh(merge(P), A.mat); tr.g.add(m); tr.stack = new THREE.Group(); tr.g.add(tr.stack); const h = new THREE.Mesh(box(0.8, 1.2, 1.2), new THREE.MeshBasicMaterial({ visible: false })); h.position.y = 0.6; h.userData = { type: 'trolley' }; tr.g.add(h); tr.hit = h; W.things.push(h); W.scene.add(tr.g);
}
function park() { const k = W.room.x0 + ',' + W.room.z; if (tr.home === k) return; tr.home = k; if (!tr.on) { tr.x = W.room.x0 + 2.55; tr.z = -1.25; tr.r = 0; } }
function restack() { tr.load = tr.load.filter(b => S.boxes.includes(b) && b.n > 0); tr.stack.clear(); tr.load.forEach((b, i) => { const m = new THREE.Mesh(A.boxGeo, b.parcel ? A.parcelMat : A.boxMat[b.id]); m.castShadow = true; m.position.set((i % 2 ? 1 : -1) * 0.02, 0.235 + Math.floor(i / 2) * 0.365, i % 2 ? 0.23 : -0.25); m.rotation.y = (i * 7 % 3 - 1) * 0.05; tr.stack.add(m); }); }
export function grabTrolley() { tr.on = true; sfx.box(); }
export function releaseTrolley() { if (!tr.on) return false; tr.on = false; sfx.box(); return true; }
export function loadBox(b) { if (tr.load.length >= MAX) return ui.toast(t('عەرەبانەکە پڕە'), 'bad'); b.held = true; tr.load.push(b); restack(); refreshBoxes(); sfx.box(); }
/** ئەو کارتۆنەی کاڵاکەی بەم خانەیە دەشێت */
const fit = s => tr.load.find(b => !b.parcel && s.slot.id === b.id && !canPlace(s.kind, s.slot, b.id)) || (s.slot.n ? null : tr.load.find(b => !b.parcel && !canPlace(s.kind, s.slot, b.id) && !allSlots().some(q => q.id === b.id && q.n && q.n < capacity(byId[b.id]))) || tr.load.find(b => !b.parcel && !canPlace(s.kind, s.slot, b.id)));
export function putTrolley(s, quiet) { const b = fit(s); if (!b) { if (!quiet) { sfx.no(); ui.toast(t('هیچ کارتۆنێکی عەرەبانەکە بۆ ئێرە ناشێت'), 'bad'); } return; } addTo(s.slot, b.id, b.exp); b.n--; flyGoods(s, b.id, tr.g.localToWorld(new THREE.Vector3(0, 0.9, 0))); sfx.place(); if (!b.n) { S.boxes.splice(S.boxes.indexOf(b), 1); trash(0.5); bump('trolley'); restack(); sfx.tear(); } }
function emptyTrolley() { for (const b of tr.load) Object.assign(b, storeSpot(b.id), { held: false, r: 0 }); tr.load = []; restack(); refreshBoxes(); }
function tickTrolley(dt, playing) { if (!tr.g) makeTrolley(); park(); if (tr.on && playing) { const s = Math.sin(me.yaw), c = Math.cos(me.yaw), k = Math.min(1, dt * 14); tr.x += (me.x - s * 1.12 - tr.x) * k; tr.z += (me.z - c * 1.12 - tr.z) * k; let d = me.yaw - tr.r; d = Math.atan2(Math.sin(d), Math.cos(d)); tr.r += d * k; } if (tr.load.some(b => !S.boxes.includes(b))) restack(); tr.g.position.set(tr.x, 0, tr.z); tr.g.rotation.y = tr.r; tr.hit.visible = !tr.on; }

// ───── زبڵ ─────
/** جامێک پاک دەکرێتەوە؛ true ئەگەر ئەمە دوا جام بوو */
export function wipePane(i) { (S.wiped ??= {})[i] = 1; const all = Object.keys(S.wiped).length >= W.panes; if (all) { S.dust = 0; S.wiped = {}; } W.syncDust(); return all; }
export const FULL = 10; export const trash = n => { S.trash = Math.min(16, (S.trash || 0) + n); };
// ───── تەنوور ─────
const BAKE = 22, DOUGH = 4200, LOAVES = 12, ovenOf = f => f.kind === 'oven';
function bake(f) { if (S.money < DOUGH) return ui.toast(t('پارەت بەش ناکات'), 'bad'); S.money -= DOUGH; const have = onShelf('naan') + inBoxes('naan'); S.avg.naan = Math.round((avgCost('naan') * have + DOUGH) / (have + LOAVES)); f.bake = BAKE; bump('bake'); sfx.box(); ui.hud(); save(); ui.toast(t('هەویرەکە خرایە تەنوورەکە'), 'good'); }
function baked(f) { let n = LOAVES; for (const s of [...f.slots, ...allSlots()]) while (n && !canPlace(f.slots.includes(s) ? 'oven' : racks().find(q => q.slots.includes(s)).kind, s, 'naan') && (f.slots.includes(s) || s.id === 'naan')) { addTo(s, 'naan', S.day + byId.naan.life); n--; } if (n) S.boxes.push({ id: 'naan', n, exp: S.day + byId.naan.life, ...storeSpot('naan'), r: 0 }); refreshGoods(); refreshBoxes(); sfx.scale(); ui.toast(t('نانی گەرم ئامادەیە'), 'good'); save(); }

// ───── دەستلێدان ─────
const broken = s => { const f = S.fixtures.find(q => q.slots.includes(s)); return f?.broken ? f : null; };
/** true: ئەم فایلە کارەکەی کرد */
export function toolUse(u, hand) {
  if (work) return true;
  if (u.type === 'dirt') { const d = u.ref, k = Math.floor(d.r) % 2 ? 'broom' : 'mop'; return start(k, 0.85, t('پاککردنەوە'), () => { clean(d); bump('clean'); if (Math.random() < 0.34) amana(1, 'دووکانەکەت پاک ڕاگرت'); }, q => { const m = W.dirt.find(e => e.userData.ref === d); if (m) m.scale.setScalar(1 - q * 0.7); }); }
  if (u.type === 'trolley') { if (hand) { if (hand.trash || hand.parcel) return true; if (tr.load.length >= MAX) { ui.toast(t('عەرەبانەکە پڕە'), 'bad'); return true; } H.release(); tr.load.push(hand); hand.held = true; restack(); sfx.box(); return true; } grabTrolley(); return true; }
  if (tr.on) { if (u.type === 'box') loadBox(u.ref); else if (u.type === 'slot') putTrolley(u.ref); else if (u.type === 'door') return false; else if (u.type !== 'stock') ui.toast(t('سەرەتا عەرەبانەکە بەربدە')); return true; }
  if (u.type === 'bin') { if (hand) return true; if ((S.trash || 0) < 3) { ui.toast(t('سەبەتەی زبڵ هێشتا بەتاڵە')); return true; } S.trash = 0; W.syncTrash?.(0); H.carry({ parcel: true, trash: 1, order: { name: 'زبڵ' } }); sfx.tear(); return true; }
  if (u.type === 'dump') { if (hand?.trash) { H.carry(null); sfx.tear(); bump('bin'); amana(0.5, 'دووکانەکەت پاک ڕاگرت'); ui.toast(t('زبڵەکە فڕێدرا'), 'good'); save(); } return true; }
  if (hand?.trash) return ['slot', 'counter', 'bike', 'box'].includes(u.type);
  if (u.type === 'window') { if ((S.dust || 0) < 0.35 || S.wiped?.[u.ref]) return true; return start('cloth', 1.5, t('پاککردنەوەی پەنجەرە'), () => { bump('window'); if (wipePane(u.ref)) { amana(1, 'پەنجەرەکانت پاک کردەوە'); ui.toast(t('هەموو پەنجەرەکان دەبریسکێنەوە'), 'good'); } save(); }); }
  if (u.type === 'oven') { if (hand) return true; const f = u.ref; if (f.bake > 0) ui.toast(t('نانەکە هێشتا دەبرژێت')); else bake(f); return true; }
  if (u.type === 'slot' && !hand) { const f = broken(u.ref.slot); if (f) { if (S.money < 8000) { ui.toast(t('پارەت بەش ناکات'), 'bad'); return true; } return start('wrench', 2.8, t('چاککردنەوەی ساردکەرەوە'), () => { S.money -= 8000; S.today.event = (S.today.event || 0) - 8000; f.broken = 0; bump('fix'); W.syncBroken(); sfx.scale(); ui.hud(); ui.toast(t('ساردکەرەوەکە چاک بووەوە'), 'good'); save(); }); } }
  return false;
}
export function toolLabel(u, hand) {
  if (work) return ''; if (u.type === 'trolley') return hand ? (hand.parcel ? '' : t('دانان لەسەر عەرەبانە')) : t('گرتنی عەرەبانە');
  if (tr.on) { if (u.type === 'box') return u.ref.parcel ? '' : `${t('هەڵگرتنی')} ${t(byId[u.ref.id].name)} (${num(tr.load.length)}/${num(MAX)})`; if (u.type === 'slot') { const b = fit(u.ref); return b ? `${t('دانانی')} ${t(byId[b.id].name)} (${num(u.ref.slot.n)}/${num(capacity(byId[b.id]))})` : ''; } return u.type === 'door' ? null : ''; }
  if (u.type === 'bin') return hand ? '' : S.trash >= FULL ? t('هەڵگرتنی زبڵی پڕ') : S.trash >= 3 ? t('هەڵگرتنی زبڵ') : ''; if (u.type === 'dump') return hand?.trash ? t('فڕێدانی زبڵ') : ''; if (hand?.trash) return u.type === 'door' ? null : '';
  if (u.type === 'window') return (S.dust || 0) >= 0.35 && !S.wiped?.[u.ref] && !hand ? t('پاککردنەوەی پەنجەرە') : ''; if (u.type === 'oven') return hand ? '' : u.ref.bake > 0 ? t('دەبرژێت: {x}', { x: num(Math.ceil(u.ref.bake)) }) : t('نانکردن: {x}', { x: iqd(DOUGH) });
  if (u.type === 'slot' && !hand && broken(u.ref.slot)) return t('چاککردنەوە: {x}', { x: iqd(8000) }); return null;
}

// ───── ئاگاداریی کەمبوون و داواکردنی خۆکار ─────
const total = id => onShelf(id) + inBoxes(id), told = {}; let scan = 3, say = 0;
export const lowOf = id => total(id) <= Math.max(2, Math.round(byId[id].box * 0.3));
/** ئەو کاڵایانەی لەم دووکانەدا فرۆشراون یان لەسەر ڕەفەن */
export function known() { const k = (S.known2 ??= []); for (const s of allSlots()) if (s.n && !k.includes(s.id)) k.push(s.id); return k.filter(id => byId[id]); }
export const lows = () => known().filter(id => !byId[id].made && lowOf(id));
function watch() {
  for (const id of known()) { const p = byId[id], n = total(id); if (p.made) continue; if (!lowOf(id)) { told[id] = 0; continue; }
    if (S.autoBuy?.[id] && !S.pending.some(b => b.id === id) && S.money > costNow(p) * p.box + 10000) { order(id, 1); told[id] = 1; sfx.place(); ui.hud(); ui.toast(t('خۆکار داوا کرا: {x}', { x: t(p.name) }), 'good'); return; }
    if (!told[id] && say <= 0 && S.open && !duty('buy')) { told[id] = 1; say = 7; ui.toast(n ? t('{x} خەریکە تەواو بێت، {n} ماوە', { x: t(p.name), n: num(n) }) : t('{x} تەواو بوو', { x: t(p.name) }), 'bad'); return; } }
}

/** playing: یاریزان ئازادە؛ here: لە دووکانە */
export function tickTools(dt, { playing, hand, twice }) {
  if (twice) { for (const f of S.fixtures) if (ovenOf(f) && f.bake > 0.1) f.bake = Math.max(0.05, f.bake - dt); return; }
  tickFly(dt); tickWork(playing ? dt : 0); tickTrolley(dt, playing); if (work && !playing) stop(); if (bag) { bag.visible = !!hand?.trash && S.view !== 3; bag.position.set(0.02, -0.44 + Math.sin(me.bob * 6.28) * 0.012, -0.72); }
  if (W.fire) { let on = 0; for (const f of S.fixtures) if (ovenOf(f)) { if (f.bake > 0) { on = 1; if (playing || S.open) f.bake -= dt; if (f.bake <= 0) { f.bake = 0; baked(f); } } else if (duty('buy') && S.open && total('naan') < 6 && S.money > 40000) bake(f); } const q = on ? 1.6 + Math.sin(performance.now() * 0.011) * 0.35 : 0.32; W.fire.color.setRGB(q, q * 0.36, q * 0.07); }
  say -= dt; if ((scan -= dt) < 0) { scan = 1.5; watch(); W.syncTrash?.(Math.min(1, (S.trash || 0) / FULL)); drawBoard(known()); }
}
addDayHook(() => {
  S.dust = Math.min(1, (S.dust || 0) + (S.weather === 'rain' || S.weather === 'snow' ? 0.5 : 0.3) * (S.staff.cleaner ? 0.35 : 1)); S.wiped = {}; for (const f of S.fixtures) if (f.broken) for (const s of f.slots) if (s.n) s.exp -= 2;
  if (S.tools?.cold && S.day % 2) for (const b of S.boxes) if (!b.parcel && coldBox(b.id)) b.exp++;
  const cold = S.fixtures.filter(f => FIXTURES[f.kind].power && f.kind !== 'oven' && !f.broken); if (S.day > 3 && cold.length && !S.fixtures.some(f => f.broken) && Math.random() < 0.13) cold[Math.floor(rand(0, cold.length))].broken = 1; setTimeout(() => { W.syncBroken?.(); W.syncDust?.(); });
});
export const coldBox = id => ['cold', 'meat', 'produce'].includes(byId[id].dept);
export const resetTools = () => { stop(); if (tr.g) { tr.on = false; emptyTrolley(); tr.home = ''; } };
