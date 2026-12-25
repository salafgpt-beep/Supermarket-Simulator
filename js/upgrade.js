// ───────── گەورەبوونی دووکان: کاشێری دووەم، پارکینگ، نهۆمی دووەم (فرۆشتنی بە کۆ) ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, save, crewOf, present, costNow, avgCost, unlocked, addDayHook } from './state.js';
import { t } from './i18n.js';
import { byId, num, iqd, r250, rand, pick, STYLES } from './data.js';
import { A, part, merge, at, box, cyl, ball, soft, canvas, texture, fitText } from './assets.js';
import { T, tint } from './textures.js';
import { W, SIDE, kit, mesh, wall, hit, lampAt, board, inStore } from './world.js';
import { car } from './street.js';
import { person, animate } from './people.js';
import { me, ext, cut } from './player.js';
import { soldNow, bump } from './goals.js';
import { unload, bagIn } from './carts.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

export const up = k => !!S.up?.[k];

// ───── کاشێری دووەم ─────
export const lane2 = []; let sv = null;
export const tillFix = () => S.fixtures.find(f => f.kind === 'till');
export const till2 = () => !!tillFix() && present('cashier2');
const local = (f, x, z) => { const a = f.r * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); return [f.x + x * c + z * s, f.z - x * s + z * c]; };
/** شوێنی کاشێرەکە لە پشت مێزی دووەم */
export const till2Home = () => { const f = tillFix(); if (!f) return [3.4, -4.6, 0]; const [x, z] = local(f, 0.35, -0.42); return [x, z, f.r * Math.PI / 2]; };
export const laneSpot = i => { const f = tillFix(); return local(f, 0.35 - i * 0.92, 1.2); };
export const laneFace = i => { const f = tillFix(), a = f.r * Math.PI / 2; return i ? a + Math.PI / 2 : a + Math.PI; };
export function tickTill(dt, leave) {
  if (!sv) { const c = lane2[0]; if (!c?.ready || !till2()) return; sv = { c, i: 0, t: 0.8, sum: 0, m: [] }; unload(c); c.items.forEach((it, i) => { const [x, z] = local(tillFix(), 0.95 - (i % 4) * 0.26, 0.28 + Math.floor(i / 4) * 0.24), m = new THREE.Mesh(A.product[it.id].geo, A.mat); m.position.set(x, 0.945, z); m.rotation.y = laneFace(0); m.castShadow = true; W.scene.add(m); sv.m.push(m); }); return; }
  const c = sv.c; if (!lane2.includes(c)) return stop(); if ((sv.t -= dt * (till2() ? crewOf('cashier2').sp : 0)) > 0) return; if (sv.i < c.items.length) { const m = sv.m[sv.i]; W.scene.remove(m); sv.sum += c.items[sv.i].price; sv.i++; sv.t = 0.85; if (Math.hypot(me.x - c.x, me.z - c.z) < 9) sfx.scan(); c.pay = sv.i === c.items.length; return; }
  const d = S.today, v = sv.sum; S.money += v; S.total += v; d.revenue += v; d.cogs += c.items.reduce((a, i) => a + avgCost(i.id) * i.n, 0); d.served++; bump('served'); soldNow(c.items); d.sold += c.items.length; S.xp += c.items.length; c.pay = false; c.items = []; if (!bagIn(c)) c.o.bag.visible = true; if (Math.hypot(me.x - c.x, me.z - c.z) < 9) sfx.drawer(); ui.hud(); stop(); leave(c, true); save();
}
function stop() { sv?.m.forEach(m => W.scene.remove(m)); sv = null; }
export const resetTill = () => { stop(); lane2.length = 0; };
export function tillBody(K) { K.w(2.3, 0.84, 0.62, 0, 0.44, 0.36, '#9a6234'); K.w(2.42, 0.07, 0.72, 0, 0.895, 0.36, '#c98d55'); K.w(2.34, 0.1, 0.66, 0, 0.05, 0.36, '#5b3a1f'); for (let i = 0; i < 4; i++) { K.w(0.44, 0.56, 0.03, -0.81 + i * 0.54, 0.48, 0.68, '#7a4c26'); K.wg(at(box(0.24, 0.24, 0.045).rotateZ(Math.PI / 4), -0.81 + i * 0.54, 0.48, 0.69), ['#a3242f', '#2f6f6b'][i % 2]); } K.q(1.3, 0.012, 0.44, 0.45, 0.937, 0.4, '#3a4a48'); K.q(0.4, 0.09, 0.34, -0.55, 0.975, 0.26, '#2b2d33'); K.q(0.05, 0.24, 0.05, -0.55, 1.12, 0.26, '#2b2d33'); K.p(at(box(0.4, 0.27, 0.035).rotateX(0.18), -0.55, 1.33, 0.26), '#22242a'); K.q(0.2, 0.045, 0.11, -0.95, 0.96, 0.5, '#26313a'); }

// ───── پارکینگ ─────
const COL = ['#c8453a', '#e9e3d2', '#3f6fae', '#4b5a4a', '#d9a63a']; const slots = [0, 1, 2].map(i => ({ i, o: null, s: '', t: 0 }));
export const lotX = () => W.hw + 16.2 + SIDE; const sx = q => lotX() - 2.7 + q.i * 2.7;
export function buildLot(add) {
  if (!up('park')) return false; const x = lotX(), P = [], b = (w, h, d, X, y, z, c) => P.push(part(at(box(w, h, d), x + X, y, z), c)); const g = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(8.6, 8.4).rotateX(-Math.PI / 2), x, 0.012, -3.9), '#ffffff'), T.road); g.receiveShadow = true; add(g); for (let i = 0; i < 4; i++) b(0.1, 0.01, 5.2, -4.05 + i * 2.7, 0.02, -4.6, '#fff4dc'); for (let i = 0; i < 3; i++) b(1.5, 0.14, 0.22, -2.7 + i * 2.7, 0.08, -7, '#e0b13a'); b(8.8, 1.1, 0.2, 0, 0.55, -8.1, '#d9c096'); for (const s of [-1, 1]) b(0.2, 1.1, 8, s * 4.35, 0.55, -4.1, '#d9c096'); b(0.12, 2.6, 0.12, 3.9, 1.3, 0.25, '#3a3f45'); add(mesh(merge(P), A.outMat)); { const [c, q] = canvas(256, 256); q.fillStyle = '#1f5f9a'; q.fillRect(0, 0, 256, 256); q.strokeStyle = '#fff'; q.lineWidth = 12; q.strokeRect(12, 12, 232, 232); q.fillStyle = '#fff'; fitText(q, 'P', 128, 104, 160, 170); fitText(q, t('پارکینگ'), 128, 206, 210, 46); for (const r of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.6 })); m.rotation.y = r; add(m, x + 3.9, 2.5, 0.25 + (r ? -0.07 : 0.07)); } }
  wall(x - 4.45, x - 4.25, -8, -0.1); wall(x + 4.25, x + 4.45, -8, -0.1); wall(x - 4.4, x + 4.4, -8.3, -8); W.zones.push([x - 4.2, x + 4.2, -8, 0]); return true;
}
/** کڕیارێک بە ئۆتۆمبێل دێت؛ spawn کاتێک وەستا بانگ دەکرێت */
export function driveIn(spawn) { const q = slots.find(k => !k.s); if (!q || !up('park')) return false; q.o = car(pick(COL), Math.floor(rand(0, 2))); W.scene.add(q.o); Object.assign(q, { s: 'in', t: 0, spawn }); return true; }
export const driveOut = i => { const q = slots[i]; if (q?.s === 'wait') Object.assign(q, { s: 'out', t: 0 }); };
export const exitTo = i => { const q = slots[i], x = sx(q); return [[x + 1.3, 3.2], [x + 1.3, -3.6]]; };
const curve = (q, k) => { const x = sx(q), R = 3; if (k < 0.62) { const e = k / 0.62; return [x + R + (1 - e) * 34, 7.05, Math.PI]; } if (k < 0.8) { const a = (k - 0.62) / 0.18 * Math.PI / 2; return [x + R - Math.sin(a) * R, 7.05 - (1 - Math.cos(a)) * R, Math.PI - a]; } const e = (k - 0.8) / 0.2; return [x, 4.05 - (1 - (1 - e) ** 2) * 8.4, Math.PI / 2]; };
export function tickLot(dt) {
  for (const q of slots) { if (!q.s) continue; if (!up('park')) { W.scene.remove(q.o); Object.assign(q, { s: '', o: null }); continue; } const near = Math.hypot(me.x - q.o.position.x, me.z - q.o.position.z) < 3.4; if (q.s !== 'wait' && !near) q.t += dt / 6.5; const k = q.s === 'in' ? Math.min(1, q.t) : q.s === 'out' ? Math.max(0, 1 - q.t) : 1, [x, z, r] = curve(q, k); q.o.position.set(x, z > 5.3 ? -0.12 : 0, z); q.o.rotation.y = q.s === 'out' && k < 0.8 ? r : r; if (q.s === 'in' && q.t >= 1) { q.s = 'wait'; sfx.box(); q.spawn({ x: sx(q) + 1.3, z: -3.4, car: q.i }); } if (q.s === 'out' && q.t >= 1) { W.scene.remove(q.o); Object.assign(q, { s: '', o: null }); } }
}
export function clearLot() { for (const q of slots) if (q.s) { W.scene.remove(q.o); Object.assign(q, { s: '', o: null }); } }

// ───── نهۆمی دووەم ─────
const Y = 4.72, PAL = 8, MAXC = 6; let F2 = null, rects = [], hits = [], stackG = null, crowd = [], sale = 20;
const f2 = () => (S.f2 ??= { pal: Array.from({ length: PAL }, () => ({ id: null, n: 0 })), sold: 0 });
const palAt = i => { const n = PAL / 2, w = W.hw * 2 - 3.4; return [-W.hw + 1.7 + (i % n + 0.5) * w / n, i < n ? -W.D + 1.3 : -W.D / 2 - 0.3]; };
export const liftHits = () => hits;
/** exterior لە هەموو کاتێکدا دیارە */
export function buildUp(add) {
  rects = []; hits = []; F2 = null; if (!up('floor2')) return; const { hw, D } = W, LK = STYLES[S.look.style] || STYLES.base, g = new THREE.Group(), H = 3.1; F2 = g; add(g); g.position.y = Y; const st = [], tn = (ge, x, y, z, c = LK.stone) => st.push(tint(at(ge, x, y, z), c));
  { const sh = new THREE.Shape(); sh.moveTo(-hw - 0.3, -0.2); sh.lineTo(hw + 0.3, -0.2); sh.lineTo(hw + 0.3, H + 0.5); sh.lineTo(-hw - 0.3, H + 0.5); sh.closePath(); const n = Math.floor(hw / 1.25), wn = []; for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * hw * 2 / n; wn.push(x); const p = new THREE.Path(); p.moveTo(x - 0.62, 0.7); p.lineTo(x - 0.62, 1.8); p.absarc(x, 1.8, 0.62, Math.PI, 0, true); p.lineTo(x + 0.62, 0.7); p.closePath(); sh.holes.push(p); } g.add(mesh(tint(new THREE.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -0.18), LK.stone), T.stoneOut, false)); const P = [], gl = new THREE.MeshStandardMaterial({ color: '#a9d3e4', transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }); for (const x of wn) { for (const e of [-0.62, 0, 0.62]) P.push(part(at(box(0.06, 1.75, 0.07), x + e, 1.55, 0), LK.wood)); for (const y of [0.72, 1.4, 1.9]) P.push(part(at(box(1.24, 0.05, 0.07), x, y, 0), LK.wood)); P.push(part(at(box(1.5, 0.12, 0.5), x, 0.62, 0.06), '#fff0cf')); for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * Math.PI; P.push(part(box(0.2, 0.3, 0.46).rotateZ(a).translate(x + Math.cos(a) * 0.74, 1.8 + Math.sin(a) * 0.74, 0), i === 4 ? LK.trim[2] : LK.trim[i % 2])); } const w = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.75), gl); w.position.set(x, 1.6, 0.02); g.add(w); } P.push(part(at(box(hw * 2 + 0.9, 0.2, 0.7), 0, H + 0.55, 0), '#a98d62'), part(at(box(hw * 2 + 0.9, 0.16, 0.6), 0, -0.16, 0.05), '#d9c49a')); g.add(mesh(merge(P), A.outMat)); }
  for (const s of [-1, 1]) tn(box(0.3, H + 0.7, D + 0.3), s * (hw + 0.15), H / 2 + 0.15, -D / 2); tn(box(hw * 2 + 0.6, H + 0.7, 0.3), 0, H / 2 + 0.15, -D - 0.15); tn(box(hw * 2 + 0.7, 0.2, D + 0.4), 0, H + 0.4, -D / 2, '#cdb68a'); g.add(mesh(merge(st), T.stoneOut));
  const inn = new THREE.Group(); inn.userData.inn = 1; g.add(inn); const pl = []; for (const s of [-1, 1]) pl.push(tint(at(box(0.04, H, D), s * (hw - 0.02), H / 2, -D / 2), '#f7ecd2')); pl.push(tint(at(box(hw * 2, H, 0.04), 0, H / 2, -D + 0.02), '#f7ecd2'), tint(at(box(hw * 2, 0.04, D), 0, H, -D / 2), '#fffaf0')); inn.add(mesh(merge(pl), T.plaster, false)); { const f = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(hw * 2, D).rotateX(-Math.PI / 2), 0, 0.005, -D / 2), '#c69a68', 'grain'), T.wood); f.receiveShadow = true; inn.add(f); }
  const K = kit(), a2 = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); inn.add(o); return o; }, box3 = (w, h, d, x, y, z, data) => { const m = new THREE.Mesh(box(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.userData = data; a2(m, x, y, z); hits.push(m); }, W2 = (x, z, a, b) => rects.push([x - a, x + a, z - b, z + b]);
  for (let i = 0; i < PAL; i++) { const [x, z] = palAt(i); for (let k = 0; k < 5; k++) K.w(0.2, 0.05, 1.05, x - 0.5 + k * 0.25, 0.16, z, k % 2 ? '#c98d55' : '#b98550'); for (const e of [-0.42, 0, 0.42]) K.w(1.2, 0.09, 0.1, x, 0.08, z + e, '#8a5a30'); W2(x, z, 0.62, 0.55); box3(1.3, 1.7, 1.2, x, 0.85, z, { type: 'pallet', ref: i }); }
  const dx = -hw + 1.9; K.w(2.2, 0.84, 0.7, dx, 0.44, -1.5, '#9a6234'); K.w(2.3, 0.07, 0.8, dx, 0.89, -1.5, '#c98d55'); K.q(0.46, 0.32, 0.04, dx - 0.4, 1.16, -1.55, '#22242a'); K.q(0.05, 0.12, 0.05, dx - 0.4, 0.98, -1.55, '#22242a'); K.q(0.36, 0.03, 0.26, dx + 0.45, 0.94, -1.45, '#f4efe2'); W2(dx, -1.5, 1.15, 0.42); box3(2.4, 1.5, 1, dx, 0.8, -1.5, { type: 'desk2' }); const lx = hw - 0.1; K.q(0.1, 2.3, 1.5, lx, 1.15, -1.6, '#8d9296'); for (const s of [-0.34, 0.34]) K.q(0.12, 2.1, 0.64, lx - 0.03, 1.06, -1.6 + s, '#c9cdd0'); K.q(0.04, 0.16, 0.1, lx - 0.06, 1.2, -0.72, '#f0a62e'); box3(0.6, 2.3, 1.7, lx, 1.15, -1.6, { type: 'lift', ref: 0 }); for (const x of [-hw / 2, hw / 2]) for (let z = -2.5; z > -D + 1; z -= 3.6) lampAt(a2, x, 2.35, z); { const o = new THREE.Group(); K.into(o); inn.add(o); } board(a2, 'فرۆشتنی بە کۆ', 0, 2.45, -D + 0.06, 3.4); stackG = new THREE.Group(); inn.add(stackG); g.updateMatrixWorld(true); stack(); inn.visible = !!me.fl; crowd.forEach(c => inn.add(c.o.g));
}
/** دەرگای ئاسانسۆر لە کۆگا */
export function buildLift(add) { if (!up('floor2')) return; const x = W.room.x1 - 0.06, z = -1.35, K = kit(), g = new THREE.Group(); K.q(0.1, 2.35, 1.4, x, 1.17, z, '#8d9296'); for (const s of [-0.31, 0.31]) K.q(0.12, 2.12, 0.59, x - 0.03, 1.07, z + s, '#c9cdd0'); K.q(0.04, 0.16, 0.1, x - 0.06, 1.2, z + 0.8, '#f0a62e'); K.into(g); add(g); hit(box(0.7, 2.3, 1.5), x - 0.1, 1.15, z, { type: 'lift', ref: 1 }); board(add, 'نهۆمی دووەم', x - 0.07, 2.55, z, 1.3); const b = W.lastBoard; }
function stack() { if (!stackG) return; stackG.clear(); f2().pal.forEach((p, i) => { const [x, z] = palAt(i); for (let k = 0; k < p.n; k++) { const m = new THREE.Mesh(A.boxGeo, A.boxMat[p.id] || A.boxMat.rice); m.castShadow = true; m.userData.keep = true; m.position.set(x + (k % 2 ? 0.29 : -0.29), 0.19 + Math.floor(k / 2) * 0.365, z + 0.1); m.rotation.y = (k * 7 % 3 - 1) * 0.04; stackG.add(m); } }); }
ext.up = (x, z) => x > -W.hw + 0.35 && x < W.hw - 0.4 && z > -W.D + 0.35 && z < -0.4 && !rects.some(r => x > r[0] - 0.28 && x < r[1] + 0.28 && z > r[2] - 0.28 && z < r[3] + 0.28);
export function lift(goUp, fade) { fade(() => { sfx.scale(); me.fl = goUp ? 1 : 0; me.fy = Y; me.path = null; Object.assign(me, goUp ? { x: W.hw - 1, z: -1.6, yaw: Math.PI / 2, pitch: -0.08 } : { x: W.room.x1 - 1, z: -1.35, yaw: Math.PI / 2, pitch: -0.05 }); if (F2) F2.children.forEach(o => { if (o.userData.inn) o.visible = !!goUp; }); cut(); }); }
export const leaveUp = () => { if (me.fl) { me.fl = 0; F2?.children.forEach(o => { if (o.userData.inn) o.visible = false; }); } };
/** کارتۆنێک لەسەر پالێت دادەنێت؛ true ئەگەر دانرا */
export function putPallet(i, b) { const p = f2().pal[i]; if (b.n < byId[b.id].box) return ui.toast(t('تەنها کارتۆنی پڕ بە کۆ دەفرۆشرێت'), 'bad'); if (p.n && p.id !== b.id) return ui.toast(t('ئەم خانەیە کاڵای تری تێدایە'), 'bad'); if (p.n >= MAXC) return ui.toast(t('پڕە'), 'bad'); p.id = b.id; p.n++; S.boxes.splice(S.boxes.indexOf(b), 1); stack(); sfx.box(); save(); return true; }
const price = id => r250(byId[id].market * 0.92 * byId[id].box);
export const palLabel = (i, hand) => { const p = f2().pal[i]; if (hand && !hand.parcel) return `${t('دانانی')} ${t(byId[hand.id].name)} (${num(p.n)}/${num(MAXC)})`; return p.n ? `${t(byId[p.id].name)} · ${t('{x} کارتۆن', { x: num(p.n) })}` : ''; };
export function deskUp() {
  const L = unlocked().filter(p => !p.made), p2 = f2().pal; ui.modal(`<h2>${t('فرۆشتنی بە کۆ')}</h2><p>${t('دووکاندارانی گەڕەک کارتۆنی پڕ دەکڕن. کارتۆن لە کۆگاوە بە ئاسانسۆر بهێنە، یان لێرەوە ڕاستەوخۆ داوا بکە.')}</p><p>${t('کارتۆنی فرۆشراو')}: <b>${num(f2().sold)}</b></p><div class="pals">${p2.map((p, i) => `<button data-pal="${i}">${p.n ? `<img src="${A.thumb[p.id]}" alt=""><b>${num(p.n)}/${num(MAXC)}</b><small>${iqd(price(p.id))}</small>` : `<b>+</b><small>${t('بەتاڵ')}</small>`}</button>`).join('')}</div><button class="go" data-resume>${t('گەڕانەوە')}</button>`, 'wide'); void L;
}
export function palMenu(i, id) {
  const p = f2().pal[i]; if (id) { const c = costNow(byId[id]) * byId[id].box; if (S.money < c) return ui.toast(t('پارەت بەش ناکات'), 'bad'); if ((p.n && p.id !== id) || p.n >= MAXC) return; S.money -= c; const have = p.n; p.id = id; p.n++; p.cost = Math.round(((p.cost || c) * have + c) / (have + 1)); stack(); sfx.box(); ui.hud(); save(); return p.n >= MAXC ? deskUp() : palMenu(i); }
  const L = p.n ? [byId[p.id]] : unlocked().filter(q => !q.made); ui.modal(`<h2>${t('داواکردن بۆ پالێتی {x}', { x: num(i + 1) })}</h2><div class="pals">${L.map(q => { const c = costNow(q) * q.box; return `<button data-pal="${i}" data-id="${q.id}" ${c > S.money ? 'disabled' : ''}><img src="${A.thumb[q.id]}" alt=""><b>${t(q.name)}</b><small>${iqd(c)} ← ${iqd(price(q.id))}</small></button>`; }).join('')}</div><button class="go" data-pal="">${t('گەڕانەوە')}</button>`, 'wide');
}
export function tickUp(dt) {
  if (!up('floor2') || !F2) return; const inn = F2.children.find(o => o.userData.inn); if (S.open && (sale -= dt) < 0) { sale = rand(26, 44); const L = f2().pal.map((p, i) => i).filter(i => f2().pal[i].n); if (L.length) { const i = pick(L), p = f2().pal[i], v = price(p.id), c = p.cost || avgCost(p.id) * byId[p.id].box; p.n--; f2().sold++; if (!p.n) { p.cost = 0; } S.money += v; S.total += v; const d = S.today; d.revenue += v; d.cogs += c; d.sold += byId[p.id].box; soldNow([{ id: p.id, n: byId[p.id].box }]); S.xp += 3; stack(); ui.hud(); ui.toast(`${t('بە کۆ')}: ${t(byId[p.id].name)} · ${iqd(v)} +`, 'good'); const w = crowd[Math.floor(rand(0, crowd.length))]; if (w) { w.to = i; w.wait = 0; } } }
  if (!me.fl || !inn) return; if (!crowd.length) for (const k of ['men', 'elders', 'manager']) { const o = person(k); o.g.traverse(q => { q.userData.keep = true; }); inn.add(o.g); const s = k === 'manager'; crowd.push({ o, x: s ? -W.hw + 1.9 : rand(-1, 2), z: s ? -0.85 : rand(-4, -3), r: s ? Math.PI : 0, wait: 1, s }); }
  for (const c of crowd) { let mv = false; if (!c.s) { if (c.tx !== undefined) { const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz); if (d < 0.06) { c.tx = undefined; c.wait = rand(2.5, 5); c.r = Math.PI; } else { const s = Math.min(d, 1.2 * dt); c.x += dx / d * s; c.z += dz / d * s; c.r = Math.atan2(dx, dz); mv = true; } } else if ((c.wait -= dt) < 0) { const [x, z] = palAt(c.to ?? Math.floor(rand(0, PAL))); c.to = undefined; if (Math.abs(z + 1.05 - c.z) > 1.2) { const [n] = [-W.hw + 0.9]; c.tx = Math.abs(c.x - n) < 0.2 ? n : n; c.tz = c.z; if (Math.abs(c.x - n) < 0.2) { c.tz = z + 1.05; } c.to = undefined; c.wait = 0; } else { c.tx = x; c.tz = z + 1.05; } } } animate(c.o, dt, c.x, c.z, c.r, mv, 1.2, { reach: !mv && !c.s ? Math.max(0, Math.sin(c.o.idle * 0.7)) * 0.6 : 0, write: false }); }
}
