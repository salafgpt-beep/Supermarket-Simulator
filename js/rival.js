// ───────── مارکێتی ڕۆژهەڵات: دووکانی بەرامبەر، دەتوانیت بچیتە ژوورەوە و نرخەکانیان ببینیت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, priceNow } from './state.js';
import { PRODUCTS, LAYOUT, RIVAL, byId, num, iqd, r250 } from './data.js';
import { t } from './i18n.js';
import { A, part, merge, at, box, canvas, texture, fitText } from './assets.js';
import { T, tint, kilimTexture } from './textures.js';
import { W, kit, mesh, slotPos } from './world.js';
import { lower, upper } from './front.js';
import { shadeLift } from './street.js';
import * as FIT from './shopfit.js';
import { person, animate, W2 } from './people.js';
import { sfx } from './audio.js';
import { amana } from './faith.js';
import { ui } from './ui.js';

const CX = 1.95, Z0 = 15.2, HW = 4.6, D = 8.6, PI = Math.PI, RX = [CX - HW, CX + HW]; let G = null, inn = null, box3 = [], own = [], leaves = [], open = 0, tagC = null, tagT = null, tagKey = '', L = [], folk = [], said = 0;
/** شوێنی ناو دووکان → شوێنی جیهان (ڕووی لە باکوورە) */
const wx = x => CX - x, wz = z => Z0 - z, wall = (a, b, c, d) => box3.push([Math.min(wx(a), wx(b)), Math.max(wx(a), wx(b)), Math.min(wz(c), wz(d)), Math.max(wz(c), wz(d))]);
W2.push([RX[0], RX[1], Z0, Z0 + D]);
export const inRival = (x, z) => x > RX[0] + 0.1 && x < RX[1] - 0.1 && z > Z0 + 0.1 && z < Z0 + D;
export const rivalArea = (x, z) => z > 14.7 && x > RX[0] - 0.3 && x < RX[1] + 0.3 && z < Z0 + D;
export const rivalHit = (x, z, r) => z > 14 && z < 25 && box3.some(b => x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r);
/** نرخی ئەوان: نزیکی بازاڕ، ڕۆژانە کەمێک دەگۆڕێت؛ ئەگەر داشکاندنیان هەبێت، هەرزانترە */
export function rivalPrice(id) { const p = byId[id], s = Math.sin((S.day * 13.7 + PRODUCTS.indexOf(p) * 7.3) * 12.9) * 43758.5, k = s - Math.floor(s); return r250(p.market * (S.rival?.id === id ? 0.8 : 0.95 + k * 0.17)); }
const HOME = [['shelf', -HW + 0.36, -3.3, 1], ['shelf', -HW + 0.36, -5.75, 1], ['shelf', HW - 0.36, -5.9, 3], ['fridge', -1.35, -D + 0.36, 0], ['bakery', 1.3, -D + 0.36, 0], ['shelf', 0, -4.35, 0], ['shelf', 0, -4.97, 2]];
export function buildRival() {
  if (G) { W.scene.remove(G); for (const h of own) W.things.splice(W.things.indexOf(h), 1); for (const f of folk) W.scene.remove(f.o.g); } G = new THREE.Group(); G.position.set(CX, 0, Z0); G.rotation.y = PI; W.scene.add(G); inn = new THREE.Group(); G.add(inn); box3 = []; own = []; leaves = []; L = []; folk = [];
  const to = g => (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; }, add = to(G), ai = to(inn), LK = { stone: '#ffffff', frame: '#33567f' }, plain = new THREE.MeshStandardMaterial({ map: A.mat.map, vertexColors: true, roughness: 0.75 }), pl = new THREE.MeshStandardMaterial({ map: T.plaster.map, vertexColors: true, roughness: 0.95 }), wd = new THREE.MeshStandardMaterial({ map: T.wood.map, vertexColors: true, roughness: 0.62 }), fl = new THREE.MeshStandardMaterial({ map: T.tile.map, vertexColors: true, roughness: 0.4 });
  const K = kit(); lower({ add, mesh }, HW, LK, K, '#f4efe4', T.city, pl); upper({ add, mesh }, HW, D, LK, false, T.city); K.q(6.15, 1.12, 0.2, 0, 3.62, 0.44, '#33567f'); G.traverse(o => { if (o.isMesh && o.material === T.city) shadeLift(o.geometry, 1); });
  { const [c, g] = canvas(1536, 256); const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#2f5f9c'); q.addColorStop(1, '#1d3f6e'); g.fillStyle = q; g.fillRect(0, 0, 1536, 256); g.strokeStyle = '#f2c65a'; g.lineWidth = 9; g.strokeRect(16, 16, 1504, 224); g.fillStyle = '#fff6dc'; fitText(g, t(RIVAL), 768, 134, 1300, 170); const m = new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.35 }); m.emissiveMap = m.map; add(new THREE.Mesh(new THREE.PlaneGeometry(6, 1), m), 0, 3.62, 0.546); }
  K.into(G); const glass = new THREE.MeshStandardMaterial({ color: '#c4dde3', transparent: true, opacity: 0.17, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }); for (const [a, b] of [[-HW + 0.45, -3.04], [-0.96, -0.72], [0, HW - 0.45]]) add(new THREE.Mesh(new THREE.PlaneGeometry(b - a, 2.2), glass), (a + b) / 2, 1.6, 0); add(new THREE.Mesh(new THREE.PlaneGeometry(2.02, 0.58), glass), -2, 2.41, 0);
  for (const s of [1, -1]) { const g = new THREE.Group(), q = kit(), w = 0.99; for (const x of [0.03, w - 0.03]) q.q(0.06, 2.06, 0.045, s * x, 1.04, 0, LK.frame); for (const y of [0.05, 2.05]) q.q(w, 0.08, 0.045, s * w / 2, y, 0, LK.frame); q.q(0.03, 0.5, 0.08, s * (w - 0.12), 1.1, 0, '#d9dde0'); q.into(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 1.95), glass); m.position.set(s * w / 2, 1.05, 0); g.add(m); add(g, s > 0 ? -3 : -1, 0, -0.24); leaves.push([g, s]); }
  // ناوەوە
  ai(new THREE.Mesh(tint(new THREE.PlaneGeometry(HW * 2, D).rotateX(-PI / 2), '#eef0ee'), fl), 0, 0.004, -D / 2); ai(new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, D).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#f7f6f0', emissive: '#fff4dd', emissiveIntensity: 0.45 })), 0, 3.5, -D / 2);
  const N = [], I = kit(); for (const s of [-1, 1]) N.push(tint(at(box(0.16, 3.6, D), s * (HW + 0.06), 1.8, -D / 2), '#e9eef0')); N.push(tint(at(box(HW * 2, 3.6, 0.16), 0, 1.8, -D - 0.06), '#e9eef0')); ai(new THREE.Mesh(merge(N), pl)); for (const s of [-1, 1]) I.q(0.02, 0.16, D, s * (HW - 0.03), 2.75, -D / 2, '#33567f'); I.q(HW * 2, 0.16, 0.02, 0, 2.75, -D + 0.03, '#33567f'); const lit = []; for (const x of [-2.4, 0, 2.4]) for (const z of [-2, -4.7, -7.2]) { I.q(1.3, 0.05, 0.2, x, 3.47, z, '#dfe4e6'); lit.push(part(at(box(1.2, 0.02, 0.12), x, 3.44, z), '#fffdf2')); } ai(new THREE.Mesh(merge(lit), new THREE.MeshBasicMaterial({ vertexColors: true })));
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: kilimTexture(6, 4), roughness: 0.96 })); ai(m, -2, 0.012, -1.05); }
  const place = (fn, x, z, r) => { const q = kit(); fn(q); const g = new THREE.Group(); for (const [P, m] of [[q.plain, plain], [q.wood, wd]]) if (P.length) { const o = new THREE.Mesh(merge(P), m); o.receiveShadow = true; g.add(o); } g.rotation.y = r * PI / 2; ai(g, x, 0, z); return g; };
  place(FIT.checkout, 2.95, -1.85, 0); wall(2.4, 3.45, -3.1, -0.6); place(q => { FIT.climate(q, HW, 0); }, 0, 0, 0); { const q = I; ai(new THREE.Mesh(merge(q.plain), plain)); }
  const got = {}, by = k => PRODUCTS.filter(p => p.zones.includes(k)), n = {}, tags = [], v = new THREE.Vector3(), M = new THREE.Matrix4(), cells = [];
  for (const [k, x, z, r] of HOME) {
    const g = place(k === 'fridge' ? FIT.fridge : k === 'bakery' ? FIT.bakery : q => FIT.shelf(q, '#33567f'), x, z, r); g.updateMatrix(); const a = r % 2 ? 0.31 : 1.2, b = r % 2 ? 1.2 : 0.31; wall(x - a, x + a, z - b, z + b); const P = by(k);
    if (k !== 'shelf') { const [c, q] = canvas(1024, 104); q.fillStyle = '#33567f'; q.fillRect(0, 0, 1024, 104); q.fillStyle = '#fff6dc'; fitText(q, t(k === 'fridge' ? 'ساردەمەنی' : 'نانەواخانە'), 512, 54, 900, 70); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.213), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.7 })); m.position.set(0, k === 'fridge' ? 2.19 : 2.2, k === 'fridge' ? 0.324 : 0.228); g.add(m); }
    LAYOUT[k].forEach(s => { const p = P[(n[k] = (n[k] ?? -1) + 1) % P.length], f = { L: s, matrix: g.matrix, face: r * PI / 2 }, m = got[p.id] ??= [], c = p.grid[0] * p.grid[1], full = Math.min(c, 14); for (let i = 0; i < full; i++) { slotPos(f, p.id, i, v); m.push(M.clone().makeRotationY(r * PI / 2).setPosition(v)); } cells.push(p.id);
      const tg = new THREE.PlaneGeometry(0.36, 0.13); tags.push(part(tg, '#ffffff')); const uv = tags.at(-1).attributes.uv, i = cells.length - 1, cx = i % 4, cy = Math.floor(i / 4); const pos = tags.at(-1).attributes.position; for (let j = 0; j < pos.count; j++) uv.setXY(j, (cx + (pos.getX(j) > 0 ? 1 : 0)) / 4, 1 - (cy + (pos.getY(j) > 0 ? 0 : 1)) / 12); tags.at(-1).applyMatrix4(new THREE.Matrix4().makeTranslation(s.x, s.y - 0.07, 0.312).premultiply(g.matrix));
      const h = new THREE.Mesh(new THREE.BoxGeometry(s.sw, s.sh, s.sd + 0.06), new THREE.MeshBasicMaterial({ visible: false })); h.position.set(s.x, s.y + s.sh / 2 - 0.05, s.z - s.sd / 2 + 0.05); h.userData = { type: 'rslot', ref: p.id }; g.add(h); own.push(h); });
  }
  for (const id in got) { const m = new THREE.InstancedMesh(A.product[id].geo, plain, got[id].length); got[id].forEach((q, i) => m.setMatrixAt(i, q)); inn.add(m); } L = cells; [tagC] = canvas(1024, 1152); tagT = texture(tagC); tagKey = ''; ai(new THREE.Mesh(merge(tags), new THREE.MeshBasicMaterial({ map: tagT })));
  wall(-HW - 0.3, -3.02, -0.3, 0.2); wall(-0.98, HW + 0.3, -0.3, 0.2); wall(-HW - 0.3, -HW + 0.05, -D - 0.3, 0); wall(HW - 0.05, HW + 0.3, -D - 0.3, 0); wall(-HW - 0.3, HW + 0.3, -D - 0.4, -D + 0.05);
  const man = (k, x, z, r, tp) => { const o = person(k); if (o.basket) o.basket.visible = k !== 'keeper' && !tp; W.scene.add(o.g); o.indoor = 1; const f = { o, x: wx(x), z: wz(z), r: r + PI, tp }; folk.push(f); if (tp) { const h = new THREE.Mesh(box(1.0, 1.9, 0.9), new THREE.MeshBasicMaterial({ visible: false })); h.position.set(x, 0.95, z); h.userData = { type: tp }; inn.add(h); own.push(h); wall(x - 0.3, x + 0.3, z - 0.3, z + 0.3); } }; man('elders', 3.95, -1.9, -PI / 2, 'rkeeper'); man('men', -3.35, -4.6, -PI / 2); man('men', 1.5, -7.2, PI);
  for (const h of own) W.things.push(h);
}
function drawTags() { const k = [S.day, S.lang, S.rival?.id].join(); if (k === tagKey) return; tagKey = k; const g = tagC.getContext('2d'); L.forEach((id, i) => { const x = (i % 4) * 256, y = Math.floor(i / 4) * 96, off = S.rival?.id === id; g.fillStyle = '#fffdf4'; g.fillRect(x, y, 256, 96); g.fillStyle = off ? '#d8402f' : '#33567f'; g.fillRect(x, y + 42, 256, 54); g.fillStyle = '#1c2230'; fitText(g, t(byId[id].name), x + 128, y + 23, 236, 32); g.fillStyle = '#ffffff'; fitText(g, num(rivalPrice(id)), x + 128, y + 71, 220, 46); }); tagT.needsUpdate = true; }
export function tickRival(dt, me) {
  if (!G) return; const d = Math.hypot(me.x - CX, me.z - Z0 - 3), near = d < 17 && me.z > -2.5; inn.visible = near; for (const h of own) if (!W.things.includes(h)) W.things.push(h); for (const f of folk) f.o.g.visible = near && W.jum !== 2; if (!near) return; drawTags();
  const go = !W.jum && Math.abs(me.x - wx(-2)) < 1.8 && Math.abs(me.z - Z0) < 2.6 ? 1 : 0, o0 = open; open += (go - open) * Math.min(1, dt * 5); if (go && o0 < 0.05 && open >= 0.02) sfx.door(); for (const [g, s] of leaves) g.position.x = (s > 0 ? -3 : -1) - s * open * 0.93;
  for (const f of folk) { let r = f.r; if (f.tp && Math.hypot(me.x - f.x, me.z - f.z) < 4) r = Math.atan2(me.x - f.x, me.z - f.z); f.a = f.a ?? r; const q = r - f.a; f.a += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 5); animate(f.o, dt, f.x, f.z, f.a, false, 1, {}); }
}
export const rivalLabel = u => (u.type === 'rkeeper' ? t('قسەکردن لەگەڵ حاجی نەجم') : `${t(byId[u.ref].name)}: ${iqd(rivalPrice(u.ref))}`);
export function rivalUse(u) {
  if (u.type === 'rslot') { const a = rivalPrice(u.ref), b = S.prices[u.ref] ? priceNow(u.ref) : 0; sfx.tap(); return ui.toast(b ? `${t(byId[u.ref].name)} · ${t('لای ئەوان')}: ${num(a)} · ${t('لای تۆ')}: ${num(b)}` : `${t(byId[u.ref].name)} · ${t('لای ئەوان')}: ${num(a)}`, b && b > a * 1.1 ? 'bad' : 'good'); }
  const first = S.metR !== S.day; if (first) { S.metR = S.day; amana(1, 'سەردانی دراوسێیەکەت کرد'); } const T2 = ['بەخێر بێیت بۆ دووکانەکەم! دراوسێی باش نیعمەتە. بە ئارەزووی خۆت بگەڕێ.', 'ڕزق لای خوایە، برا. شوێنی هەردووکمان لەم شەقامەدا دەبێتەوە.', 'ئەگەر کڕیارێک شتێکی ویست و لای من نەبوو، دەینێرم بۆ لای تۆ.', 'نرخەکانم هەموو ڕۆژێک دەنووسمەوە. سەیریان بکە، هیچ نهێنییەک نییە.'];
  ui.modal(`<h2>${t('حاجی نەجم')}</h2><p class="ar" style="font-size:22px">وعليكم السلام ورحمة الله وبركاته</p><p>${t(T2[said++ % T2.length])}</p><p>${S.rival ? t('ئەمڕۆ {x} لای ئێمە داشکاندنی هەیە: {y}', { x: t(byId[S.rival.id].name), y: iqd(rivalPrice(S.rival.id)) }) : t('ئەمڕۆ داشکاندنمان نییە.')}</p><button class="go" data-resume>${t('خوا حافیز')}</button>`);
}
