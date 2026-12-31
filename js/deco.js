// ───────── ڕازاندنەوەی ماڵ بە دەستی خۆت، و ئاژەڵەکانی باخچەی گەورە ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, save } from './state.js';
import { t } from './i18n.js';
import { iqd, num, rand, byId } from './data.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft } from './assets.js';
import { kilimTexture } from './textures.js';
import { W, mesh, wall, hit, kit } from './world.js';
import { me } from './player.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';
import { kk, CLOTH } from './kk.js';

const b = (w, h, d, x, y, z, c) => part(at(box(w, h, d), x, y, z), c), q = (g, c) => part(g, c);
/** wall: بە دیوارەوە، flat: بەڕە، r: نیوەی پانی */
export const DECO = {
  rug: { name: 'بەڕەی کوردی', cost: 35000, flat: 1, r: 0 }, sofa: { name: 'قەنەفە', cost: 85000, r: 0.55, w: 1, make: () => [q(at(soft(2, 0.34, 0.85, 0.1), 0, 0.3, 0), '#1f6f6b'), q(at(soft(2, 0.6, 0.24, 0.1), 0, 0.68, -0.34), '#1f6f6b'), ...[-0.92, 0.92].map(x => q(at(soft(0.24, 0.5, 0.85, 0.09), x, 0.46, 0), '#185a57')), ...[-0.48, 0.48].map(x => q(at(soft(0.86, 0.16, 0.6, 0.07), x, 0.52, 0.06), '#2a8a84')), ...[-0.66, 0.66].map((x, i) => q(at(soft(0.42, 0.4, 0.16, 0.08).rotateX(-0.25), x, 0.78, -0.16), i ? '#dd8a2c' : '#a3242f'))] },
  table: { name: 'مێزی نانخواردن', cost: 60000, r: 0.7, make: () => [q(at(cyl(0.75, 0.75, 0.06, 28), 0, 0.74), '#b5793f'), q(at(cyl(0.07, 0.11, 0.7, 12), 0, 0.37), '#7a4c26'), q(at(cyl(0.36, 0.4, 0.05, 20), 0, 0.03), '#7a4c26'), q(at(lathe([[0, 0], [0.1, 0], [0.16, 0.12], [0.14, 0.24], [0.08, 0.28], [0, 0.26]], 16), 0, 0.77), '#c98a35'), ...[0, 1, 2, 3].map(i => q(at(cyl(0.13, 0.13, 0.015, 16), Math.cos(i * 1.57) * 0.48, 0.78, Math.sin(i * 1.57) * 0.48), '#fbf5e6'))] },
  chair: { name: 'کورسی', cost: 18000, r: 0.28, make: () => [b(0.46, 0.05, 0.44, 0, 0.46, 0, '#b5793f'), b(0.46, 0.08, 0.05, 0, 0.92, -0.2, '#8a5a30'), b(0.46, 0.06, 0.04, 0, 0.7, -0.2, '#8a5a30'), ...[[-0.2, -0.2, 0.96], [0.2, -0.2, 0.96], [-0.2, 0.19, 0.46], [0.2, 0.19, 0.46]].map(([x, z, h]) => b(0.05, h, 0.05, x, h / 2, z, '#8a5a30')), q(at(soft(0.42, 0.06, 0.4, 0.03), 0, 0.5, 0), '#a3242f')] },
  lamp: { name: 'چرای زەوی', cost: 22000, r: 0.2, glow: 1, make: () => [q(at(cyl(0.17, 0.2, 0.04, 20), 0, 0.02), '#8a5a30'), q(at(cyl(0.018, 0.018, 1.4, 8), 0, 0.72), '#c98a2e'), q(at(new THREE.CylinderGeometry(0.16, 0.27, 0.34, 20, 1, true), 0, 1.52), '#f7e3b0'), q(at(new THREE.CylinderGeometry(0.155, 0.265, 0.34, 20, 1, true).scale(-1, 1, 1), 0, 1.52), '#ffe9b8')] },
  plant: { name: 'گوڵدانی گەورە', cost: 15000, r: 0.28, make: () => [q(at(lathe([[0, 0], [0.18, 0], [0.25, 0.34], [0.28, 0.38], [0.24, 0.4], [0, 0.34]], 18), 0, 0), '#b5683c'), ...Array.from({ length: 13 }, (_, i) => q(at(ball(0.13, 8, 6).scale(0.45, 2.1, 0.9).rotateZ(0.5 + (i % 3) * 0.2).rotateY(i * 2.4), Math.cos(i * 2.4) * 0.16, 0.72 + (i % 4) * 0.15, Math.sin(i * -2.4) * 0.16), ['#4f8f3a', '#69a844', '#3f7a32'][i % 3]))] },
  vase: { name: 'گوڵدانی گوڵ', cost: 9000, r: 0.16, make: () => [q(at(lathe([[0, 0], [0.09, 0], [0.16, 0.18], [0.07, 0.38], [0.1, 0.44], [0, 0.42]], 18), 0, 0), '#2f5f9a'), ...Array.from({ length: 9 }, (_, i) => q(at(ball(0.075, 9, 7), Math.cos(i * 2.4) * 0.13, 0.66 + (i % 3) * 0.08, Math.sin(i * 2.4) * 0.13), ['#e5484d', '#f5b83d', '#ffffff'][i % 3])), ...Array.from({ length: 5 }, (_, i) => q(at(cyl(0.008, 0.008, 0.3, 4).rotateZ((i - 2) * 0.12), (i - 2) * 0.03, 0.55), '#4f8f3a'))] },
  shelf: { name: 'کتێبخانەی بچووک', cost: 40000, r: 0.45, w: 1, make: () => { const P = [b(1.2, 1.5, 0.04, 0, 0.75, -0.15, '#a87040')]; for (const s of [-0.6, 0.6]) P.push(b(0.05, 1.5, 0.32, s, 0.75, 0, '#8a5a30')); for (let j = 0; j < 4; j++) { P.push(b(1.2, 0.04, 0.32, 0, 0.05 + j * 0.47, 0, '#c98d55')); if (j < 3) for (let i = 0; i < 9; i++) if ((i + j) % 7) P.push(b(0.09, 0.28 + (i % 3) * 0.04, 0.2, -0.5 + i * 0.12, 0.22 + j * 0.47 + (i % 3) * 0.02, 0, ['#1f4f4a', '#7a2433', '#8a6a24', '#2f4f8a'][(i + j) % 4])); } return P; } },
  chest: { name: 'سندوقی کۆن', cost: 30000, r: 0.4, make: () => [b(1.05, 0.48, 0.58, 0, 0.26, 0, '#7a4c26'), q(at(cyl(0.29, 0.29, 1.05, 18, 1, false).rotateZ(Math.PI / 2).scale(1, 0.62, 1), 0, 0.5), '#8a5a30'), ...[-0.4, 0, 0.4].map(x => b(0.07, 0.5, 0.6, x, 0.26, 0, '#d9a24a')), b(0.16, 0.16, 0.04, 0, 0.44, 0.31, '#d9a24a')] },
  jug: { name: 'سەماوەر و مێز', cost: 28000, r: 0.32, make: () => [b(0.6, 0.05, 0.5, 0, 0.56, 0, '#b5793f'), ...[[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]].map(([x, z]) => b(0.05, 0.55, 0.05, x, 0.28, z, '#8a5a30')), q(at(lathe([[0, 0], [0.12, 0], [0.08, 0.08], [0.16, 0.18], [0.17, 0.33], [0.12, 0.46], [0.08, 0.5], [0.1, 0.54], [0, 0.56]], 20), 0, 0.58), '#d9a24a')] },
  picture: { name: 'وێنەی چیا', cost: 14000, wall: 1, make: () => { const P = [b(1.1, 0.75, 0.04, 0, 0, 0, '#7a4c26'), b(1, 0.65, 0.05, 0, 0, 0.005, '#bfe0ee'), b(1, 0.2, 0.055, 0, -0.22, 0.005, '#7fae5a')]; for (const [x, h, c] of [[-0.25, 0.34, '#6f9f86'], [0.12, 0.42, '#8fb0d4'], [0.34, 0.26, '#6f9f86']]) P.push(q(at(new THREE.ConeGeometry(0.22, h, 3).scale(1, 1, 0.06), x, -0.12 + h / 2, 0.03), c)); P.push(q(at(cyl(0.05, 0.05, 0.02, 16).rotateX(Math.PI / 2), -0.36, 0.2, 0.03), '#f7c23d')); return P; } },
  clock: { name: 'کاتژمێری دیوار', cost: 16000, wall: 1, make: () => [q(at(cyl(0.27, 0.27, 0.06, 30).rotateX(Math.PI / 2), 0, 0, 0), '#7a4c26'), q(at(cyl(0.23, 0.23, 0.065, 30).rotateX(Math.PI / 2), 0, 0, 0.005), '#fff8e4'), ...Array.from({ length: 12 }, (_, i) => q(at(box(0.015, 0.04, 0.01), 0, 0.19, 0.042).rotateZ(i * Math.PI / 6), '#1c2230')), b(0.018, 0.15, 0.012, 0, 0.06, 0.045, '#1c2230'), q(at(box(0.018, 0.11, 0.012), 0, 0.045, 0.045).rotateZ(-1.3), '#a3242f')] },
  // کەلوپەلی KayKit؛ hx/hz: نیوەی پانی و قووڵی، col: ڕەنگی قوماش هەڵدەبژێردرێت
  kcouch: { name: 'قەنەفەی نەرم', cost: 145000, hx: 1.02, hz: 0.55, col: 1, kk: ['couch', [0.68, 0.7, 0.68]] },
  karm: { name: 'کورسیی نەرم', cost: 85000, hx: 0.6, hz: 0.55, col: 1, kk: ['arm', [0.66, 0.7, 0.68]] },
  klow: { name: 'مێزی ناو دیوەخان', cost: 45000, hx: 0.66, hz: 0.4, kk: ['low', [0.55, 0.72, 0.52]] },
  kdin: { name: 'مێزی نانی درێژ', cost: 95000, hx: 0.9, hz: 0.5, kk: ['table', [0.6, 0.74, 0.5]] },
  kround: { name: 'مێزی خڕ', cost: 70000, hx: 0.6, hz: 0.6, kk: ['round', [0.42, 0.74, 0.42]] },
  kchair: { name: 'کورسیی دار', cost: 25000, hx: 0.26, hz: 0.29, col: 1, kk: ['chair', [0.68, 0.74, 0.66]] },
  kstool: { name: 'کورسیی بچووک', cost: 14000, hx: 0.24, hz: 0.24, col: 1, kk: ['stool', [0.62, 0.84, 0.62]] },
  kbed2: { name: 'جێگای دوو کەسی', cost: 180000, hx: 0.9, hz: 1.05, col: 1, kk: ['bed2', [0.58, 0.8, 0.7]] },
  kbed1: { name: 'جێگای یەک کەسی', cost: 110000, hx: 0.52, hz: 1.0, col: 1, kk: ['bed1', [0.64, 0.8, 0.67]] },
  kcab: { name: 'دۆڵابی چەکمەجەدار', cost: 75000, hx: 0.7, hz: 0.3, col: 1, kk: ['cab', [0.68, 0.72, 0.58]] },
  kside: { name: 'مێزی لای جێگا', cost: 38000, hx: 0.3, hz: 0.28, glow: 0, col: 1, kk: ['side', [0.55, 0.6, 0.5]] },
  klamp: { name: 'چرای بەرز', cost: 32000, hx: 0.24, hz: 0.24, glow: 1.42, kk: ['lamp', [0.48, 0.66, 0.48]] },
  kshelf: { name: 'ڕەفەی دیوار', cost: 28000, wall: 1, col: 1, kk: ['shelf', [0.6, 0.6, 0.6]] },
  kcactus: { name: 'کاکتوس', cost: 9000, hx: 0.25, hz: 0.25, kk: ['cactus', [0.55, 0.62, 0.55]] },
  kstove: { name: 'تەباخ', cost: 160000, hx: 0.42, hz: 0.36, kk: ['stove', [0.38, 0.85, 0.32]] },
  ksink: { name: 'دەستشۆری مەتبەق', cost: 90000, hx: 0.42, hz: 0.34, kk: ['sink', [0.42, 0.85, 0.33]] },
  kcount: { name: 'کاونتەری مەتبەق', cost: 80000, hx: 0.42, hz: 0.36, kk: ['counter', [0.42, 0.85, 0.32]] },
};
/** نیوەی پانی و قووڵیی شتێک */
const half = k => { const D = DECO[k]; return D.hx ? [D.hx, D.hz] : [D.w ? (k === 'sofa' ? 1 : 0.62) : D.r || 0, D.w ? (k === 'sofa' ? 0.45 : 0.18) : D.r || 0]; };
const L = () => (S.home.deco ??= []), geo = {}; let glowM = null;
function model(k, c = 0) { const D = DECO[k], g = new THREE.Group(); if (D.flat) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: kilimTexture(6, 4), roughness: 0.97 })); m.position.y = 0.022; m.receiveShadow = true; g.add(m); } else { const m = mesh(geo[D.col ? k + c : k] ??= D.kk ? kk(...D.kk, c) : merge(D.make()), A.mat); m.userData.keep = true; g.add(m); } if (D.glow) { glowM ??= new THREE.MeshBasicMaterial({ color: '#ffe9b0' }); const o = new THREE.Mesh(ball(0.08, 12, 9), glowM); o.position.y = D.glow === 1 ? 1.5 : D.glow; g.add(o); } return g; }
/** شتە دانراوەکان لە ماڵ */
export function buildDeco(add) { L().forEach((d, i) => { const D = DECO[d.k]; if (!D) return; const m = model(d.k, d.c), [hx, hz] = half(d.k); m.rotation.y = d.r; add(m, d.x, d.y || 0, d.z); hit(D.wall ? box(1.1, 0.8, 0.3) : D.flat ? box(2.2, 0.12, 1.4) : D.hx ? box(Math.max(0.5, hx * 2), 1.2, Math.max(0.5, hz * 2)) : box(Math.max(0.5, D.w ? 1.6 : D.r * 2), 1.2, 0.7), d.x, D.wall ? d.y : D.flat ? 0.05 : 0.6, d.z, { type: 'deco', ref: i }).rotation.y = d.r; if (hx) { const c = Math.abs(Math.cos(d.r)) > 0.7, a = hx, e = hz; wall(d.x - (c ? a : e), d.x + (c ? a : e), d.z - (c ? e : a), d.z + (c ? e : a)); } }); }

// ───── دانان بە دەست ─────
let P = null, ghost = null, hooks = {}; export const setDecoHooks = h => { hooks = h; }; export const placing = () => P;
const bar = on => { const e = document.getElementById('place'); e.hidden = !on; if (on) { e.innerHTML = `<b>${t(DECO[P.k].name)}</b><button class="go" data-deco="ok">${t('لێرە دایبنێ')}</button><button class="flat" data-deco="turn">${t('سووڕاندن')}</button>${DECO[P.k].col ? `<button class="flat" data-deco="col">${t('ڕەنگ')}<i style="display:inline-block;width:14px;height:14px;border-radius:50%;margin-inline-start:6px;vertical-align:-2px;background:${CLOTH[P.c][0]}"></i></button>` : ''}<button class="flat" data-deco="no">${t('پاشگەزبوونەوە')}</button>`; } };
export function startPlace(k, old) { stopGhost(); P = { k, r: 0, turn: 0, old, c: old?.c || 0 }; ghost = model(k, P.c); ghost.traverse(o => { if (o.isMesh) { o.castShadow = false; } }); W.scene.add(ghost); bar(true); }
function stopGhost() { if (ghost) W.scene.remove(ghost); ghost = null; }
function end() { stopGhost(); P = null; bar(false); }
export function decoBtn(a) {
  if (!P) return; if (a === 'turn') { P.turn = (P.turn + 1) % 4; return sfx.tap(); } if (a === 'col') { P.c = (P.c + 1) % CLOTH.length; W.scene.remove(ghost); ghost = model(P.k, P.c); W.scene.add(ghost); bar(true); return sfx.tap(); } if (a === 'no') { if (P.old) L().push(P.old); end(); hooks.rebuild(); return; }
  if (!P.ok) { sfx.no(); return ui.toast(t('لێرە جێی نابێتەوە'), 'bad'); } if (!P.old) { if (S.home.bought?.[P.k]) S.home.bought[P.k]--; else { if (S.money < DECO[P.k].cost) { end(); return ui.toast(t('پارەت بەش ناکات'), 'bad'); } S.money -= DECO[P.k].cost; } S.home.fam = Math.min(100, S.home.fam + 1); } L().push({ k: P.k, x: +P.x.toFixed(2), z: +P.z.toFixed(2), r: P.r, y: P.y, ...(P.c ? { c: P.c } : {}) }); end(); hooks.rebuild(); sfx.box(); ui.hud(); save(); ui.toast(t('لە ماڵەکەت دانرا'), 'good');
}
/** شتێکی دانراو: گواستنەوە یان فرۆشتن */
export function touchDeco(i) { const d = L()[i]; if (!d || P) return; ui.modal(`<h2>${t(DECO[d.k].name)}</h2><div class="btns"><button class="go" data-decoedit="move" data-i="${i}">${t('گواستنەوە')}</button><button class="pale" data-decoedit="sell" data-i="${i}">${t('فرۆشتن')}: ${iqd(DECO[d.k].cost / 2)}</button><button class="pale" data-resume>${t('گەڕانەوە')}</button></div>`); }
export function decoEdit(a, i) { ui.closeModal(); const [d] = L().splice(i, 1); if (!d) return; if (a === 'sell') { S.money += DECO[d.k].cost / 2; ui.hud(); } hooks.rebuild(); if (a === 'move') startPlace(d.k, d); save(); }
export function tickDeco() {
  if (!P || !ghost) return; const H = W.home, D = DECO[P.k], fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), dist = D.w || D.flat || D.hx > 0.5 ? 2.2 : 1.8; let x = me.x + fx * dist, z = me.z + fz * dist; const x0 = H.x - H.w / 2 + 0.2, x1 = H.x + H.w / 2 - 0.2, z0 = -H.d - 0.2 - H.f, z1 = -0.28 - H.f; let ok = true, y = 0;
  if (D.wall) { const o = [[Math.abs(x - x0), 0], [Math.abs(x1 - x), 1], [Math.abs(z - z0), 2], [Math.abs(z1 - z), 3]].sort((a, b2) => a[0] - b2[0])[0], c = (v, a, b2) => Math.max(a, Math.min(b2, v)); y = 1.75; x = c(x, x0 + 0.6, x1 - 0.6); z = c(z, z0 + 0.6, z1 - 0.6); if (o[1] === 0) { x = x0 + 0.03; P.r = Math.PI / 2; } if (o[1] === 1) { x = x1 - 0.03; P.r = -Math.PI / 2; } if (o[1] === 2) { z = z0 + 0.06; P.r = 0; } if (o[1] === 3) { z = z1 - 0.02; P.r = Math.PI; } ok = o[0] < 1.6 && me.z < -0.2 - H.f && !me.fl && Math.abs(me.x - H.x) < 5; }
  else { P.r = (Math.round((me.yaw) / (Math.PI / 2)) + P.turn) * Math.PI / 2; const c = Math.abs(Math.cos(P.r)) > 0.7, [a, e] = half(P.k), hx = D.flat ? 0 : c ? a : e, hz = D.flat ? 0 : c ? e : a, inn = x - hx > x0 - 0.05 && x + hx < x1 + 0.05 && z - hz > z0 - 0.05 && z + hz < z1; const yard = z + hz < z0 - 0.35 && z - hz > -H.d - 9 - H.f && x - hx > x0 && x + hx < x1; ok = !me.fl && (inn || (yard && !!S.home.items.garden)) && (D.flat || !W.colliders.some(q2 => x + hx > q2.x0 && x - hx < q2.x1 && z + hz > q2.z0 && z - hz < q2.z1)); }
  Object.assign(P, { x, z, y, ok }); ghost.position.set(x, y, z); ghost.rotation.y = P.r; ghost.visible = ok || Math.floor(performance.now() / 160) % 2 === 0;
}
let pics = null; export const decoPics = () => (pics ??= shots(Object.fromEntries(Object.keys(DECO).map(k => [k, () => model(k)]))));
/** وێنەی بچووک لە مۆدێلی 3D */
export function shots(M) {
  const pics = {}; const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(150, 120, false); const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 150 / 120, 0.1, 20), sun = new THREE.DirectionalLight('#fff4e0', 2.4); sun.position.set(2, 4, 3); sc.add(sun, new THREE.HemisphereLight('#ffffff', '#c9b8a8', 2)); for (const k in M) { const g = M[k](), bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()).length(); sc.add(g); cam.position.set(c.x + s * 0.9, c.y + s * 0.75, c.z + s * 1.6); cam.lookAt(c); r.render(sc, cam); pics[k] = r.domElement.toDataURL('image/png'); sc.remove(g); } A.mat.needsUpdate = true; r.dispose(); r.forceContextLoss(); return pics;
}
export const decoCards = () => `<h3>${t('ڕازاندنەوەی ماڵ بە دەستی خۆت')}</h3><p>${t('شتێک هەڵبژێرە، بڕۆ بۆ شوێنەکەی و دایبنێ. بۆ گواستنەوە دەستی لێ بدە.')}</p><div class="pals">${Object.entries(DECO).map(([k, d]) => `<button data-decobuy="${k}" ${S.money < d.cost && !S.home.bought?.[k] ? 'disabled' : ''}><img src="${decoPics()[k]}" alt="" style="width:78px;height:62px"><b>${t(d.name)}</b><small>${S.home.bought?.[k] ? t('هەتە: {x}، دایبنێ', { x: num(S.home.bought[k]) }) : iqd(d.cost)}</small></button>`).join('')}</div>`;

