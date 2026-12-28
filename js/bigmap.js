// ───────── نەخشەی گەورە: ناوی کڕیاری داواکارییەکان، گەورەکردن و دیاریکردنی شوێن ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, save } from './state.js';
import { byId, num, iqd, RIVAL } from './data.js';
import { t } from './i18n.js';
import { W } from './world.js';
import { me, can } from './player.js';
import { sfx } from './audio.js';
import { site, STOP } from './town.js';
import { homeAt, homeName, NEWH, MAIN } from './district.js';
import { SHOPS } from './minishops.js';
import { call, sent } from './staff.js';
import { canvas, texture } from './assets.js';
import { groundMap, BOX, setGuide } from './hud.js';
import { walkTo } from './walk.js';
import { find } from './ride.js';
import { ui } from './ui.js';

const $ = id => document.getElementById(id), K = 3; let base = null, el = null, cv = null, g = null, V = { x: 0, z: 0, s: 8 }, P = new Map(), pinch = 0, moved = 0, shut = null;
/** شوێنە گرنگەکانی شار */
const places = () => [[0, -W.D / 2, '#a3242f', 'دووکانەکەت'], [W.home.x, -2.5, '#dd8a2c', 'ماڵەکەت'], [W.mosque.x, W.mosque.z - 4, '#1f7a72', 'مزگەوت'], [W.friend?.in ?? 0, -2, '#7a5aa0', 'دووکانی مام ڕەحیم'], [STOP.x, STOP.z, '#2f66a8', 'گەڕان'], [1.95, 19.5, '#33567f', RIVAL], ...(S.shop2 ? [[site('shop2').x, -3, '#a3242f', 'دووکانی دووەم']] : []), [-3, 54, '#2f4f8a', 'قوتابخانە'], [13, 54, '#8a5a30', 'کتێبخانە'], [-30, 56, '#3f8f3a', 'پارکی گەڕەک'], [-62, 19, '#e0a21c', 'بەنزینخانە'], [-98, 45, '#7a4c26', 'کێڵگە'], ...[...NEWH, ...MAIN].filter(h => h.shop).map(h => [h.x, h.g + h.f * 1.2, SHOPS[h.shop].a, SHOPS[h.shop].n, 1])];
/** هەموو داواکارییە کراوەکان: کێ داوای کردووە، چی، و لە کوێیە */
export function orders() {
  const L = [], add = (o, st) => o && !L.some(q => q.o === o) && L.push({ o, st, ...homeAt(o.name) }); const mo = find('moto')?.order; if (mo) add(mo, 'لەگەڵتدایە'); for (const b of S.boxes) if (b.parcel) add(b.order, b.held ? 'لە دەستتدایە' : 'پاکەتەکە ئامادەیە'); if (call.order) add(call.order, 'لەسەر تەلەفۆنە'); for (const s of sent) add(s.o, 'گەیێنەر دەیبات'); return L;
}
const dist = (x, z) => Math.hypot(x - me.x, z - me.z), metres = d => t('{x} مەتر', { x: num(Math.max(1, Math.round(d))) }), RED = '#ff5a3c', GOLD = '#ffd24a';
/** ئامانجی ئێستا: کڕیارەکە لە کاتی گەیاندندا، ئەگەرنا نیشانەکەی خۆت */
let JOB = { target: () => null, pins: () => [] }; export const setJobs = o => { JOB = o; };
function target() { const jb = JOB.target(); if (jb) return jb; const o = find('moto')?.order; if (o) { const h = homeAt(o.name); return { x: h.x, z: h.z, n: t(o.name), c: RED, order: 1 }; } const b = S.boxes.find(q => q.parcel && q.held); if (S.mark) return { ...S.mark, n: S.mark.n ? t(S.mark.n) : t('نیشانەکەت'), c: GOLD }; if (b) { const h = homeAt(b.order.name); return { x: h.x, z: h.z, n: t(b.order.name), c: RED, order: 1 }; } return null; }

// ───── تیشکی ڕێنیشاندەر لە شاردا ─────
let beam = null, tick = 0, info = '';
export function tickGuide(dt, on) {
  const q = on ? target() : null; if (!beam) { const [c, x] = canvas(8, 128), l = x.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,.85)'); x.fillStyle = l; x.fillRect(0, 0, 8, 128); beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 13, 18, 1, true).translate(0, 6.5, 0), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.renderOrder = 4; beam.add(new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 36).rotateX(-Math.PI / 2).translate(0, 0.09, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false }))); W.scene.add(beam); }
  beam.visible = !!q; setGuide(q); if (q) { beam.position.set(q.x, 0, q.z); beam.material.color.set(q.c); beam.children[0].material.color.set(q.c); const k = 1 + Math.sin(performance.now() / 260) * 0.12; beam.children[0].scale.set(k, 1, k); beam.material.opacity = 0.75 * Math.min(1, Math.max(0.12, (dist(q.x, q.z) - 1.5) / 6)); }
  if ((tick -= dt) > 0) return; tick = 0.25; const e = $('guide'), s = q ? `${q.n} · ${metres(dist(q.x, q.z))}` : ''; if (s !== info) { info = s; e.hidden = !s; e.textContent = s; e.classList.toggle('red', !!q?.order); } if (q && !q.order && dist(q.x, q.z) < (can(q.x, q.z) ? 2.6 : 5.5)) { S.mark = null; sfx.place(); ui.toast(t('گەیشتیت بە نیشانەکەت'), 'good'); save(); }
}

// ───── پەنجەرەی نەخشە ─────
export const mapOpen = () => !!el && !el.hidden;
export function openMap(done) {
  shut = done; if (!el) build(); base = groundMap(K); el.hidden = false; const q = target(); V = { x: q ? (q.x + me.x) / 2 : me.x, z: q ? (q.z + me.z) / 2 : Math.max(me.z, 12), s: 0 }; size(); V.s = q ? Math.max(fit(), Math.min(9, cv.clientWidth * 0.62 / Math.max(20, Math.abs(q.x - me.x)), cv.clientHeight * 0.6 / Math.max(16, Math.abs(q.z - me.z)))) : Math.max(fit(), 6); clamp(); panel(); draw(); sfx.tap();
}
export function closeMap() { if (!mapOpen()) return; el.hidden = true; P.clear(); base = null; sfx.tap(); shut?.(); }
const fit = () => Math.max(cv.clientWidth / BOX.w, cv.clientHeight / BOX.h);
function size() { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } }
function clamp() { V.s = Math.max(fit(), Math.min(26, V.s)); const a = cv.clientWidth / V.s / 2, b = cv.clientHeight / V.s / 2; V.x = Math.max(BOX.x + a, Math.min(BOX.x + BOX.w - a, V.x)); V.z = Math.max(BOX.z + b, Math.min(BOX.z + BOX.h - b, V.z)); }
const toS = (x, z) => [cv.clientWidth / 2 + (x - V.x) * V.s, cv.clientHeight / 2 + (z - V.z) * V.s], toW = (a, b) => [V.x + (a - cv.clientWidth / 2) / V.s, V.z + (b - cv.clientHeight / 2) / V.s];
function zoom(k, a = cv.clientWidth / 2, b = cv.clientHeight / 2) { const [x, z] = toW(a, b); V.s = Math.max(fit(), Math.min(26, V.s * k)); const [x2, z2] = toW(a, b); V.x += x - x2; V.z += z - z2; clamp(); draw(); }
function build() {
  el = document.createElement('section'); el.id = 'bigmap'; el.hidden = true; el.innerHTML = '<canvas></canvas><aside></aside><div class="zm"><button data-m="in">+</button><button data-m="out">−</button><button data-m="me"><svg viewBox="0 0 24 24"><path d="M12 3l7 18-7-4-7 4z" fill="currentColor"/></svg></button></div>'; $('guide').after(el); cv = el.querySelector('canvas'); g = cv.getContext('2d');
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture?.(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); if (P.size === 1) moved = 0; else moved = 99; pinch = 0; });
  cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const n = [e.offsetX, e.offsetY]; if (P.size === 1) { moved += Math.hypot(n[0] - p[0], n[1] - p[1]); P.set(e.pointerId, n); if (moved > 7) { V.x -= (n[0] - p[0]) / V.s; V.z -= (n[1] - p[1]) / V.s; clamp(); draw(); } return; } P.set(e.pointerId, n); const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; });
  const up = (e, ok) => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); pinch = 0; if (ok && !P.size && moved < 8) pickAt(...p); }; cv.addEventListener('pointerup', e => up(e, 1)); cv.addEventListener('pointercancel', e => up(e, 0)); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.18 : 0.85, e.offsetX, e.offsetY); }, { passive: false });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const m = b.dataset.m; if (m === 'x') return closeMap(); if (m === 'in' || m === 'out') return zoom(m === 'in' ? 1.45 : 0.69); if (m === 'me') { V.x = me.x; V.z = me.z; V.s = Math.max(V.s, 9); clamp(); return draw(); } if (m === 'del') { S.mark = null; sfx.tap(); save(); panel(); return draw(); } if (m === 'go') { const q = S.mark; closeMap(); if (q && (me.ride || !walkTo(q.x, q.z))) ui.toast(t('بەدوای تیشکە زەردەکەدا بڕۆ.')); return; } if (b.dataset.o) { const o = orders()[+b.dataset.o]; if (o) { mark(o.x, o.z, o.o.name); V.x = o.x; V.z = o.z; V.s = Math.max(V.s, 9); clamp(); draw(); } } });
  addEventListener('resize', () => { if (mapOpen()) setTimeout(() => { size(); clamp(); draw(); }, 60); });
}
function mark(x, z, n = '') { S.mark = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, n }; sfx.place(); save(); panel(); }
/** دەستلێدان: لەسەر کڕیار یان شوێنێک، ئەو هەڵدەبژێرێت؛ لە شوێنی بەتاڵ، نیشانەیەک دادەنێت */
function pickAt(a, b) {
  const near = (x, z, r) => { const [p, q] = toS(x, z); return Math.hypot(p - a, q - b) < r; }; if (S.mark && near(S.mark.x, S.mark.z, 18)) { S.mark = null; sfx.tap(); save(); panel(); return draw(); }
  const o = orders().find(q => near(q.x, q.z, 24)); if (o) mark(o.x, o.z, o.o.name); else { const p = places().find(q => near(q[0], q[1], 20)); if (p) mark(p[0], Math.max(p[1], p[1] < 0 ? 2.2 : -99), p[3]); else mark(...toW(a, b)); } draw();
}
function panel() {
  const L = orders(), q = S.mark, e = el.querySelector('aside'); e.innerHTML = `<header><b>${t('نەخشە')}</b><button data-m="x" aria-label="${t('داخستن')}">×</button></header><div class="ls">${q ? `<div class="mk"><i></i><b>${q.n ? t(q.n) : t('نیشانەکەت')}</b><small>${metres(dist(q.x, q.z))}</small><div><button class="go" data-m="go">${t('بڕۆ بۆ ئەوێ')}</button><button class="pale" data-m="del">${t('سڕینەوە')}</button></div></div>` : `<p>${t('دەست لە هەر شوێنێکی نەخشەکە بدە تا نیشانەی بکەیت. بە دوو پەنجە گەورەی بکە.')}</p>`}<h3>${t('داواکارییەکان')}</h3>${L.map((o, i) => `<button class="or" data-o="${i}"><i>${num(i + 1)}</i><span><b>${t(o.o.name)}</b><small>${homeName(o.o.name)} · ${metres(dist(o.x, o.z))}</small><small>${o.o.items.map(k => `${t(byId[k.id].name)} × ${num(k.n)}`).join('، ')}</small><small class="st">${t(o.st)} · ${iqd(o.o.total)}</small></span></button>`).join('') || `<p>${t('ئێستا هیچ داواکارییەک نییە. کاتێک کڕیارێک تەلەفۆن بکات، ناو و ماڵەکەی لێرە دەردەکەوێت.')}</p>`}</div>`;
}
function draw() {
  const d = cv.width / Math.max(1, cv.clientWidth), w = cv.clientWidth, h = cv.clientHeight; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#7f9f5a'; g.fillRect(0, 0, w, h); const [x0, z0] = toW(0, 0); g.imageSmoothingEnabled = true; g.drawImage(base, (x0 - BOX.x) * K, (z0 - BOX.z) * K, w / V.s * K, h / V.s * K, 0, 0, w, h);
  const q = target(), m = toS(me.x, me.z), label = (x, y, txt, bg, fg, big) => { g.font = `${big ? 15 : 12.5}px Rudaw`; g.textAlign = 'center'; g.textBaseline = 'middle'; const lw = g.measureText(txt).width + (big ? 18 : 12), lh = big ? 24 : 18; g.fillStyle = bg; g.beginPath(); g.roundRect(x - lw / 2, y - lh / 2, lw, lh, 4); g.fill(); g.fillStyle = fg; g.fillText(txt, x, y + 1); }, dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r + 2.5, 0, 7); g.fillStyle = '#fff8e4'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
  if (q) { const p = toS(q.x, q.z); g.setLineDash([9, 7]); g.lineWidth = 4; g.strokeStyle = '#1c2230aa'; g.beginPath(); g.moveTo(...m); g.lineTo(...p); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = q.c; g.stroke(); g.setLineDash([]); }
  for (const p of JOB.pins()) { const [a, b] = toS(p.x, p.z); dot(a, b, 10, '#e0a21c'); g.fillStyle = '#1c2230'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', a, b + 1); label(a, b - 22, t(p.n), '#e0a21c', '#1c2230', 1); }
  for (const [x, z, c, n, sm] of places()) { const [a, b] = toS(x, z); dot(a, b, sm ? 5 : 6.5, c); if (!sm || V.s > 7.5) label(a, b + (n === 'دووکانەکەت' || n === 'ماڵەکەت' ? -18 : 19), t(n), '#1c2230d0', '#fbf0d6'); }
  orders().forEach((o, i) => { const [a, b] = toS(o.x, o.z); g.beginPath(); g.moveTo(a, b); g.lineTo(a - 9, b - 17); g.lineTo(a + 9, b - 17); g.closePath(); g.fillStyle = '#fff8e4'; g.fill(); dot(a, b - 24, 13, RED); g.fillStyle = '#fff'; g.font = '15px Rudaw'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num(i + 1), a, b - 23); label(a, b - 54, t(o.o.name), RED, '#fff', 1); });
  if (S.mark && !orders().some(o => Math.hypot(o.x - S.mark.x, o.z - S.mark.z) < 1)) { const [a, b] = toS(S.mark.x, S.mark.z); g.lineWidth = 3; g.strokeStyle = '#1c2230'; g.beginPath(); g.moveTo(a, b); g.lineTo(a, b - 34); g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.moveTo(a, b - 34); g.lineTo(a + 24, b - 26); g.lineTo(a, b - 17); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); dot(a, b, 4, '#1c2230'); }
  g.save(); g.translate(...m); g.rotate(-(me.ride ? me.ride.r - Math.PI : me.yaw)); g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fillStyle = '#ffd24a'; g.strokeStyle = '#1c2230'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore(); label(m[0], m[1] + 24, t('تۆ'), '#ffd24a', '#1c2230');
}
