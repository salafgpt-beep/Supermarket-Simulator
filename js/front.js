// ───────── ڕووکاری دووکان، بەپێی وێنەی یاریسازەکە: پەنجەرەی گەورە، کەرکەرە، تابلۆی ڕووناک، نهۆمی سەرەوە و بەلکۆن ─────────
import * as THREE from '../vendor/three.module.min.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture, fitText } from './assets.js';
import { T, tint } from './textures.js';
import { tag, TAG } from './look.js';
import { t } from './i18n.js';

const PI = Math.PI, CON = '#d6cfbf', CON2 = '#c4bcab', TOP = 2.95, GL = 2.7, SILL = 0.5, RAIL = 2.12;
/** کراوەکانی دیوار و خانەکانی شووشە بەپێی پانیی دووکان */
export function spans(hw) {
  const open = [], panes = [], L = -hw + 0.45, a0 = Math.max(L, -4.6); if (hw > 5.6) { open.push([L, -5.2]); panes.push([L, -5.2]); } open.push([a0, -0.72, 1]); panes.push([a0, -3.04]);
  const R = hw - 0.45, n = Math.ceil(R / 4.8), w = (R - (n - 1) * 0.62) / n; for (let i = 0; i < n; i++) { const x = i * (w + 0.62); open.push([x, x + w]); panes.push([x, x + w / 2], [x + w / 2, x + w]); } return { open, panes, y0: SILL, y1: GL, rail: RAIL };
}
const wallShape = (x0, x1, y1, open, top) => { const s = new THREE.Shape(); s.moveTo(x0, 0); for (const [a, b] of open) { s.lineTo(a, 0); s.lineTo(a, top); s.lineTo(b, top); s.lineTo(b, 0); } s.lineTo(x1, 0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); return s; };
const hole = (x0, x1, y0, y1) => { const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.closePath(); return p; };
const slab = (x0, x1, y0, y1, holes, d) => { const s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); s.holes.push(...holes); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };

/** نهۆمی خوارەوە */
export function lower({ add, mesh }, hw, LK, K, paint, stone = T.ashlar, inner = T.plaster) {
  const { open } = spans(hw), F = LK.frame, S = [], O = [], o = (w, h, d, x, y, z, c = CON) => O.push(part(at(box(w, h, d), x, y, z), c)), xr = hw + 0.3;
  S.push(tint(new THREE.ExtrudeGeometry(wallShape(-xr, xr, 4.4, open, TOP), { depth: 0.36, bevelEnabled: false }).translate(0, 0, -0.18), LK.stone)); add(mesh(merge(S), stone, false));
  add(mesh(tint(new THREE.ExtrudeGeometry(wallShape(-hw, hw, 3.6, open, TOP), { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.21), paint), inner, false));
  const v = (x, y0, y1, w = 0.055, d = 0.09) => K.q(w, y1 - y0, d, x, (y0 + y1) / 2, 0, F), h = (x0, x1, y, t = 0.055, d = 0.09) => K.q(x1 - x0, t, d, (x0 + x1) / 2, y, 0, F);
  for (const [a, b, door] of open) {
    v(a + 0.03, 0, TOP); v(b - 0.03, 0, TOP); h(a, b, GL + 0.02); h(a, b, RAIL);
    // سندوق و پەردەی کەرکەرە
    K.p(at(soft(b - a + 0.2, 0.34, 0.44, 0.05), (a + b) / 2, 3.09, 0.2), '#9aa1a4'); for (const s of [a - 0.11, b + 0.11]) K.q(0.05, 0.38, 0.46, s, 3.09, 0.2, '#7d8589'); for (const y of [3.03, 3.15]) K.q(b - a + 0.18, 0.012, 0.01, (a + b) / 2, y, 0.425, '#7f878b');
    for (let i = 0; i < 4; i++) K.p(at(cyl(0.034, 0.034, b - a - 0.06, 8).rotateZ(PI / 2), (a + b) / 2, 2.9 - i * 0.06, 0.13), i % 2 ? '#b4babd' : '#a2a9ad'); K.q(b - a - 0.06, 0.06, 0.05, (a + b) / 2, 2.67, 0.13, '#7d8589'); K.q(0.2, 0.03, 0.03, (a + b) / 2, 2.67, 0.165, '#3a3f45'); for (const s of [a + 0.03, b - 0.03]) K.q(0.05, 2.9, 0.07, s, 1.47, 0.13, '#8d9599');
    const base = (x0, x1) => { const w = x1 - x0; if (w < 0.1) return; o(w, 0.12, 0.34, (x0 + x1) / 2, 0.06, 0, CON2); K.q(w - 0.04, SILL - 0.16, 0.05, (x0 + x1) / 2, 0.31, 0, '#dfe2e0'); for (let x = x0 + 0.12; x < x1 - 0.06; x += 0.14) K.q(0.012, SILL - 0.2, 0.06, x, 0.31, 0, '#c3c8c8'); h(x0, x1, SILL, 0.05, 0.12); };
    if (door) { base(a, -3.04); base(-0.96, b); v(-3.03, 0, GL, 0.06); v(-0.97, 0, GL, 0.06); o(2.0, 0.025, 0.5, -2, 0.0125, 0.02, '#8d9296'); } else { base(a, b); const n = Math.max(1, Math.round((b - a) / 1.45)); for (let i = 1; i < n; i++) v(a + (b - a) * i / n, SILL, GL); if (n % 2) v((a + b) / 2, SILL, GL, 0.03); }
  }
  // بەندی چیمەنتۆ، گڵۆپ و کێبڵ
  o(hw * 2 + 1.0, 0.3, 1.0, 0, 4.5, 0.12); o(hw * 2 + 0.94, 0.05, 0.94, 0, 4.33, 0.12, CON2); const G = []; for (const x of [-hw + 0.9, -hw / 2 - 0.9, hw / 2 + 0.9, hw - 0.9]) { o(0.34, 0.05, 0.16, x, 4.29, 0.42, '#eef0ee'); G.push(tag(part(at(box(0.28, 0.02, 0.11), x, 4.26, 0.42), '#ffeebc'), TAG.glow)); }
  { const p = new THREE.CatmullRomCurve3([[-xr, 4.05], [-hw + 0.2, 3.92], [-hw + 0.9, 3.96], [-hw + 1.5, 3.9]].map(([x, y]) => new THREE.Vector3(x, y, 0.2))); O.push(part(new THREE.TubeGeometry(p, 14, 0.014, 5), '#2b2d31')); for (const x of [-hw - 0.08]) { o(0.04, 1.1, 0.04, x, 3.5, 0.2, '#8d9296'); o(0.16, 0.22, 0.1, x, 2.9, 0.22, '#c9cdd0'); } }
  add(mesh(merge([...O, ...G]), A.outMat));
}
/** لنگەی دەرگا: ئەلەمنیۆم و شووشە */
export function leaf(s, LK, kit, glass) {
  const q = kit(), o = new THREE.Group(), F = LK.frame, w = 0.98; for (const [a, h, x, y] of [[0.075, 2.06, 0.045, 1.04], [0.075, 2.06, w - 0.02, 1.04], [w, 0.09, w / 2, 0.065], [w, 0.075, w / 2, 2.04], [w, 0.05, w / 2, 0.4]]) q.q(a, h, 0.055, s * x, y, 0, F); q.q(w - 0.14, 0.27, 0.03, s * w / 2, 0.24, 0, '#dfe2e0');
  for (const e of [-1, 1]) { q.q(0.03, 0.34, 0.03, s * (w - 0.1), 1.1, e * 0.075, '#d9dde0'); for (const y of [0.97, 1.23]) q.q(0.03, 0.03, 0.06, s * (w - 0.1), y, e * 0.045, '#8d9296'); } q.into(o); const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, 1.6), glass); m.position.set(s * w / 2, 1.22, 0); o.add(m); return o;
}
/** نهۆمی سەرەوە و سەربان. used: نهۆمەکە کڕدراوە و لەناویدا دەگەڕێیت */
export function upper({ add, mesh }, hw, D, LK, used, stone = T.ashlar) {
  const g = new THREE.Group(), S = [], O = [], G = [], N = [], xr = hw + 0.3, y0 = 4.62, y1 = 7.66, R = 7.95, zb = -D - 0.45, F = LK.frame === '#8b969b' ? '#e9ecec' : LK.frame, o = (w, h, d, x, y, z, c = CON) => O.push(part(at(box(w, h, d), x, y, z), c)), s = (q, c = LK.stone) => S.push(tint(q, c)), pl = (q, c = '#e6dcc6') => N.push(tint(q, c));
  /** پەنجەرەیەک: f شوێنی دەگۆڕێت */
  const win = (f, w, h, n, curt = 1, seed = 0.5, lip = 1) => { const a = (gw, gh, gd, x, y, z, c) => O.push(part(f(at(box(gw, gh, gd), x, y, z)), c)); G.push(tag(part(f(at(used ? new THREE.PlaneGeometry(w, h) : box(w, h, 0.02), 0, 0, -0.02)), '#4c5f68'), TAG.win, seed)); if (curt && !used) for (const e of [-1, 1]) for (let i = 0; i < 4; i++) a(0.055, h - 0.1, 0.012 + (i % 2) * 0.012, e * (w / 2 - 0.08 - i * 0.055), 0, 0.0, i % 2 ? '#e9dcc3' : '#d8c8a9'); for (const x of [-w / 2, w / 2]) a(0.07, h + 0.07, 0.08, x, 0, 0.02, F); for (let i = 1; i < n; i++) a(0.05, h, 0.07, -w / 2 + w * i / n, 0, 0.02, F); for (const y of [-h / 2, h / 2]) a(w + 0.07, 0.07, 0.08, 0, y, 0.02, F); if (n > 1) a(w / n, 0.045, 0.06, -w / 2 + w / n / 2, h * 0.24, 0.02, F), a(w / n, 0.045, 0.06, w / 2 - w / n / 2, h * 0.24, 0.02, F); if (lip) a(w + 0.24, 0.07, 0.2, 0, -h / 2 - 0.07, 0.07, CON); };
  const bx = used ? xr : hw * 0.06 + 0.2, wy = 6.3, wh = 1.45, holes = [], lw = bx + xr, n = used ? Math.max(2, Math.floor(hw / 2)) : hw > 6.5 ? 2 : 1, ww = used ? 1.9 : 2.05; const cs = [...Array(n).keys()].map(i => -xr + lw * (i + 0.5) / n);
  for (const c of cs) holes.push(hole(c - ww / 2, c + ww / 2, wy - wh / 2, wy + wh / 2)); s(at(slab(-xr, bx, y0, y1, holes, 0.36), 0, 0, -0.18)); cs.forEach((c, i) => win(q => q.translate(c, wy, 0.02), ww, wh, 3, 1, 0.3 + (i * 0.37) % 0.6));
  if (!used) {                                                          // بەلکۆنی ناوەوە
    const zb2 = -1.35, by = 5.22, w = xr - bx, dx = bx + w * 0.24, wx = bx + w * 0.68; s(at(slab(bx, xr, y0, by, [], 0.3), 0, 0, -0.12)); s(at(slab(bx, xr, by, y1, [hole(dx - 0.46, dx + 0.46, by, by + 2.05), hole(wx - 0.75, wx + 0.75, by + 0.75, by + 2.05)], 0.2), 0, 0, zb2 - 0.2), LK.stone); s(at(box(0.3, y1 - by, 1.4), bx - 0.15, (y1 + by) / 2, -0.68)); o(w + 0.16, 0.1, 1.72, bx + w / 2 + 0.06, by, -0.5); o(w, 0.05, 1.4, bx + w / 2, y1 - 0.02, -0.65, '#efe9da');
    win(q => q.translate(dx, by + 1.05, zb2 - 0.04), 0.86, 2.0, 1, 0, 0.2, 0); o(0.86, 0.5, 0.05, dx, by + 0.32, zb2 - 0.02, F); o(0.03, 0.2, 0.06, dx + 0.36, by + 1.05, zb2 + 0.02, '#8d9296'); win(q => q.translate(wx, by + 1.4, zb2 - 0.04), 1.44, 1.28, 2, 1, 0.75);
    const rl = '#b9bfc1', ry = by + 0.95; o(w - 0.05, 0.05, 0.05, bx + w / 2, ry, 0.14, rl); o(w - 0.05, 0.035, 0.035, bx + w / 2, by + 0.16, 0.14, rl); o(0.05, 0.05, 1.4, xr - 0.04, ry, -0.55, rl); for (let x = bx + 0.09; x < xr; x += 0.135) O.push(part(at(cyl(0.012, 0.012, 0.82, 5), x, by + 0.55, 0.14), rl)); for (let z = 0; z > -1.2; z -= 0.135) O.push(part(at(cyl(0.012, 0.012, 0.82, 5), xr - 0.04, by + 0.55, z), rl)); for (const x of [bx + 0.05, xr - 0.04]) o(0.06, 0.98, 0.06, x, by + 0.5, 0.14, rl);
    G.push(tag(part(at(box(0.36, 0.04, 0.16), bx + w / 2, y1 - 0.06, -0.5), '#ffeebc'), TAG.glow)); for (const [x, c] of [[xr - 0.5, '#c2304a'], [xr - 1.05, '#e08a2c'], [bx + 0.45, '#f4ead2']]) { O.push(part(at(lathe([[0, 0], [0.11, 0], [0.15, 0.22], [0.16, 0.24], [0, 0.21]], 12), x, by + 0.05, -0.12), '#b0593a')); for (let i = 0; i < 9; i++) O.push(part(at(ball(0.075, 6, 5), x + Math.cos(i * 2.4) * 0.11, by + 0.34 + (i % 3) * 0.07, -0.12 + Math.sin(i * 2.4) * 0.1), i % 3 ? '#4d7a38' : c)); }
  } else { const c = cs.at(-1), rl = '#b9bfc1'; o(2.5, 0.12, 0.95, c, 5.32, 0.6); for (let x = -1.2; x <= 1.21; x += 0.15) O.push(part(at(cyl(0.012, 0.012, 0.7, 5), c + x, 5.72, 1.03), rl)); o(2.46, 0.05, 0.05, c, 6.08, 1.03, rl); for (const e of [-1.21, 1.21]) { o(0.05, 0.05, 0.86, c + e, 6.08, 0.62, rl); for (const z of [0.3, 0.55, 0.8]) O.push(part(at(cyl(0.012, 0.012, 0.7, 5), c + e, 5.72, z), rl)); } }
  // لاکان و پشتەوە
  const zl = -0.18, zr = used ? -0.18 : -1.35; for (const [x, z, e] of [[-xr, zl, -1], [xr, zr, 1]]) { s(at(box(0.3, y1 - 4.1, z - zb), x - e * 0.15, (y1 + 4.1) / 2, (z + zb) / 2)); for (const k of [0.3, 0.7]) win(q => q.rotateY(e * PI / 2).translate(x + e * 0.015, wy, z + (zb - z) * k), 1.3, 1.4, 2, 1, 0.35 + k * 0.4 + e * 0.1, 1); }
  pl(at(box(xr * 2, y1 - 3.5, 0.2), 0, (y1 + 3.5) / 2, zb + 0.1)); for (const x of [-xr + 0.35, xr - 0.35]) { O.push(part(at(cyl(0.055, 0.055, 6.6, 8), x, 4.2, zb - 0.09), '#cfc9ba')); for (const y of [2, 4.4, 6.8]) o(0.16, 0.05, 0.14, x, y, zb - 0.06, '#a9a495'); } win(q => q.rotateY(PI).translate(0.8, 6.2, zb - 0.02), 0.7, 1, 1, 0, 0.6, 1);
  // سەربان
  o(xr * 2 + 0.5, 0.3, 0.86, 0, 7.8, 0); for (const e of [-1, 1]) o(0.42, 0.3, -zb + 0.4, e * (xr + 0.04), 7.8, zb / 2); o(xr * 2 + 0.5, 0.3, 0.42, 0, 7.8, zb); s(at(box(xr * 2, 0.62, 0.3), 0, R + 0.31, 0)); for (const e of [-1, 1]) s(at(box(0.26, 0.62, -zb), e * (xr - 0.13), R + 0.31, zb / 2)); pl(at(box(xr * 2, 0.62, 0.26), 0, R + 0.31, zb + 0.13)); pl(at(box(xr * 2 - 0.4, 0.06, -zb), 0, R - 0.05, zb / 2), '#d2c7ae');
  o(xr * 2 + 0.16, 0.1, 0.42, 0, R + 0.66, 0); for (const e of [-1, 1]) o(0.38, 0.1, -zb, e * (xr - 0.12), R + 0.66, zb / 2); o(xr * 2 + 0.16, 0.1, 0.38, 0, R + 0.66, zb + 0.12);
  { const w = hw * 0.82, x = hw - w / 2 - 0.1, z = -3.6, d = 2.9; pl(at(box(w, 1.95, d), x, R + 0.97, z)); o(w + 0.4, 0.2, d + 0.4, x, R + 2.02, z); const ax = x + w / 2 - 0.75, ay = R + 0.95, az = z + d / 2 + 0.24; o(1.0, 0.74, 0.36, ax, ay, az, '#eef0ee'); O.push(part(at(cyl(0.29, 0.29, 0.02, 20).rotateX(PI / 2), ax - 0.15, ay, az + 0.185), '#565d61')); for (let i = 0; i < 4; i++) O.push(part(at(new THREE.TorusGeometry(0.06 + i * 0.07, 0.008, 4, 18), ax - 0.15, ay, az + 0.2), '#d5d9da')); o(0.26, 0.6, 0.01, ax + 0.33, ay, az + 0.185, '#dfe3e3'); for (const e of [-0.36, 0.36]) o(0.05, 0.06, 0.4, ax + e, ay - 0.4, az, '#8d9296'); win(q => q.translate(x - w / 2 + 0.75, R + 1.0, z + d / 2 + 0.02), 0.8, 1.7, 1, 0, 0.1, 0); }
  { const x = -hw * 0.5, z = -3.4; for (const [a, b] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) o(0.07, 0.75, 0.07, x + a, R + 0.37, z + b, '#6f757a'); o(1.3, 0.07, 1.3, x, R + 0.76, z, '#8d9296'); O.push(part(at(lathe([[0, 0], [0.6, 0], [0.62, 0.05], [0.62, 0.35], [0.59, 0.4], [0.62, 0.45], [0.62, 0.85], [0.56, 1], [0.24, 1.14], [0.22, 1.22], [0, 1.22]], 20), x, R + 0.8, z), '#c9d3d6')); }
  g.add(mesh(merge(S), stone, false), mesh(merge(N), T.plasterOut, false), mesh(merge([...O, ...G]), A.outMat)); add(g); return g;
}
let labels = null;
/** ڕەفە، ساردکەرەوە، سندوقی میوە و ڕەفەی نانی بەردەم دووکان؛ کاڵاکانیان ڕاستەقینەن و یاریزان دایاندەنێت (FRONT) */
export function display({ add, mesh, wall }) {
  const P = [], q = (g, c) => P.push(part(g, c)), b = (w, h, d, x, y, z, c) => q(at(box(w, h, d), x, y, z), c);
  { // میوە و سەوزە: سێ نهۆمی لار، هەر یەکە و دوو سندوق
    const X = 1.86, w = 1.46, c = '#2f6b45'; for (const s of [-1, 1]) { b(0.05, 1.32, 0.05, X + s * w / 2, 0.66, 0.38, c); b(0.05, 0.5, 0.05, X + s * w / 2, 0.25, 1.02, c); q(at(box(0.045, 1.12, 0.045).rotateX(-0.62), X + s * w / 2, 0.86, 0.72), c); b(0.04, 0.04, 0.68, X + s * w / 2, 0.14, 0.7, c); }
    for (const [y, z] of [[1.12, 0.46], [0.76, 0.7], [0.38, 0.9]]) { b(w, 0.04, 0.04, X, y - 0.12, z + 0.17, c); for (const e of [-0.355, 0.355]) { const L = [], l = (g, col) => L.push(part(g, col)); l(at(box(0.69, 0.02, 0.34), 0, -0.07), '#8a6234'); for (const k of [-1, 1]) { l(at(box(0.69, 0.13, 0.018), 0, -0.01, k * 0.17), '#c2935a'); l(at(box(0.018, 0.13, 0.34), k * 0.336, -0.01), '#b18449'); } for (const g of L) P.push(g.rotateX(0.38).translate(X + e, y, z)); } } wall(X - w / 2 - 0.05, X + w / 2 + 0.05, 0.2, 1.1);
  }
  { // ڕەفەی خۆراک
    const X = -0.3, w = 0.8, c = '#b32a2a'; for (const s of [-1, 1]) for (const z of [0.27, 0.66]) b(0.035, z < 0.5 ? 1.72 : 1.5, 0.035, X + s * w / 2, z < 0.5 ? 0.86 : 0.75, z, c); b(w, 1.5, 0.015, X, 0.8, 0.26, '#e9dcc0'); b(w + 0.03, 0.26, 0.03, X, 1.6, 0.28, c); for (const y of [0.18, 0.62, 1.06]) { b(w, 0.025, 0.4, X, y - 0.013, 0.465, '#f3ead6'); b(w, 0.07, 0.015, X, y - 0.045, 0.668, c); } wall(X - w / 2 - 0.02, X + w / 2 + 0.02, 0.2, 0.72);
  }
  { // ساردکەرەوە
    const X = 0.6, Z = 0.5, w = 0.92, c = '#2a2e33'; b(w, 1.9, 0.05, X, 0.95, Z - 0.27, c); for (const s of [-1, 1]) b(0.04, 1.9, 0.56, X + s * (w / 2 - 0.02), 0.95, Z, c); b(w, 0.32, 0.58, X, 0.16, Z, c); b(w, 0.2, 0.6, X, 1.82, Z, '#1f63a8'); for (let i = 0; i < 4; i++) b(w - 0.16, 0.012, 0.01, X, 0.1 + i * 0.05, Z + 0.294, '#4b5157'); b(w - 0.08, 1.4, 0.02, X, 1.02, Z - 0.24, '#eaf6fa'); b(w - 0.08, 0.02, 0.46, X, 1.71, Z - 0.02, '#f4fdff'); for (const y of [0.36, 0.8, 1.24]) { b(w - 0.08, 0.018, 0.46, X, y - 0.009, Z - 0.02, '#cfd8dc'); b(w - 0.08, 0.05, 0.012, X, y - 0.035, Z + 0.215, '#3c5560'); } for (const s of [-1, 1]) b(0.04, 1.4, 0.035, X + s * (w / 2 - 0.025), 1.02, Z + 0.28, '#d5dadd'); for (const y of [0.33, 1.71]) b(w - 0.02, 0.035, 0.035, X, y, Z + 0.28, '#d5dadd'); b(0.03, 0.4, 0.04, X - w / 2 + 0.07, 1.05, Z + 0.32, '#8d9296'); wall(X - w / 2 - 0.02, X + w / 2 + 0.02, 0.2, 0.86);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 1.36), new THREE.MeshStandardMaterial({ color: '#cfeaf4', transparent: true, opacity: 0.12, roughness: 0.04, depthWrite: false })); add(g, X, 1.02, Z + 0.285);
  }
  { // نان و سەموون
    const X = 3.1, w = 0.9, c = '#a9afb1'; for (const s of [-1, 1]) for (const z of [0.4, 0.86]) b(0.035, 1.56, 0.035, X + s * w / 2, 0.78, z, c); for (const y of [0.3, 0.72, 1.14]) { b(w, 0.02, 0.48, X, y - 0.01, 0.63, '#c98d55'); b(w, 0.075, 0.018, X, y - 0.045, 0.868, '#b98550'); } b(w + 0.04, 0.03, 0.54, X, 1.57, 0.63, c); wall(X - w / 2 - 0.03, X + w / 2 + 0.03, 0.2, 0.95);
  }
  add(mesh(merge(P), A.outMat));
  const [cv, g] = canvas(512, 256); g.fillStyle = '#b32a2a'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff6dd'; fitText(g, t('خۆراک'), 256, 66, 420, 88); g.fillStyle = '#1f63a8'; g.fillRect(0, 128, 512, 128); g.fillStyle = '#eaf6fa'; fitText(g, t('ساردەمەنی'), 256, 194, 420, 84);
  labels ??= new THREE.MeshStandardMaterial({ roughness: 0.6 }); labels.map = texture(cv); const lb = (w, h, x, y, z, v0, v1) => { const m = new THREE.PlaneGeometry(w, h), u = m.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) ? v1 : v0); add(new THREE.Mesh(m, labels), x, y, z); }; lb(0.76, 0.22, -0.3, 1.6, 0.297, 0.5, 1); lb(0.8, 0.18, 0.6, 1.82, 0.803, 0, 0.5);
}
