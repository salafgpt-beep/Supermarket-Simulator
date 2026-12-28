// ───────── ئۆتۆمبێلەکان: لە وێنە نموونەییەکانەوە بە 3D ─────────
import * as THREE from '../vendor/three.module.min.js';
import { box, at, canvas, texture } from './assets.js';
import { natural } from './look.js';
import { CAR } from './cardata.js';

const KEYS = ['pickup', 'taxi', 'sedan', 'suv', 'lorry', 'old', 'oldblue', 'oldwhite'], MAT = {}, GEO = {}, Z = 1024;
const SHAPE = { sedan: 'taxi', oldblue: 'old', oldwhite: 'old' };
const SW = { black: 0, dark: 1, white: 2, yellow: 3, chrome: 4, blue: 5, cream: 6, grey: 7 };
let ready; const load = () => ready ??= Promise.all(KEYS.map(k => new THREE.TextureLoader().loadAsync(`img/car-${k}.jpg`).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; return [k, t]; }).catch(() => [k, null])));
load();
export async function loadCars() { for (const [k, t] of await load()) { const m = MAT[k] ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.55 }); m.map = t; m.color.setScalar(1.14); natural(m, 'stoneOut'); } }

const lerpTab = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * (v - a) / (b - a || 1); } return T.at(-1)[1]; };

/** کۆکەرەوەی ڕووەکان؛ هەر ڕوویەک لە یەکێک لە دیمەنەکانی وێنەکەوە ڕەنگ وەردەگرێت */
function maker(c) {
  const P = [], N = [], U = [], K = []; let lit = 1; const uv = (v, px, py) => { const [x, y, ox, oy] = c.u[v]; return [((px - x) * c.s + ox) / Z, ((py - y) * c.s + oy) / Z]; };
  const map = {
    side: p => uv('side', c.x0 + (c.L / 2 - p[0]) / c.k, c.g - p[1] / c.k),
    top: p => uv('top', c.tx + (c.L / 2 - p[0]) / c.tk, c.tc - p[2] * c.tw / c.tk),
    front: p => uv('front', c.fc - p[2] / c.k, c.fg - p[1] / c.k),
    rear: p => uv('rear', c.rc + p[2] / c.k, c.fg - p[1] / c.k),
  };
  const push = (p, n, t) => { P.push(...p); N.push(...n); U.push(...t); K.push(lit, lit, lit); };
  return {
    map, push,
    /** a b c d بە پێچەوانەی میلی کاتژمێر لە دەرەوە */
    quad(a, b, d, e, n, v) { const f = typeof v === 'function' ? v : map[v]; for (const [p, m] of [[a, n[0]], [b, n[1]], [d, n[2]], [a, n[0]], [d, n[2]], [e, n[3]]]) push(p, m, f(p)); },
    solid(g, sw, br = 1) { lit = br; g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal, t = [900 / Z, (SW[sw] * 40 + 20) / Z]; for (let i = 0; i < p.count; i++) push([p.getX(i), p.getY(i), p.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], t); lit = 1; },
    /** سندوقێک کە هەر ڕوویەکی لە دیمەنی خۆیەوە ڕەنگ وەردەگرێت */
    skin(x0, x1, y0, y1, z, faces = 'side top front rear') { const F = (a, b, d, e, n, v) => faces.includes(v) && this.quad(a, b, d, e, [n, n, n, n], v); F([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], 'side'); F([x1, y0, -z], [x0, y0, -z], [x0, y1, -z], [x1, y1, -z], [0, 0, -1], 'side'); F([x0, y1, z], [x1, y1, z], [x1, y1, -z], [x0, y1, -z], [0, 1, 0], 'top'); F([x1, y0, z], [x1, y0, -z], [x1, y1, -z], [x1, y1, z], [1, 0, 0], 'front'); F([x0, y0, -z], [x0, y0, z], [x0, y1, z], [x0, y1, -z], [-1, 0, 0], 'rear'); },
    done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return g; },
  };
}
/** جەستە: بڕگە بە دوای بڕگە لە پێشەوە بۆ دواوە */
function hull(m, c, { from = 9, to = -9, open = false, r = 0.07, crown = 0.05, cut = 0 } = {}) {
  const M = Math.max(...c.f.map(a => a[1])), S = [], J = 8, T = 5;
  c.xs.forEach((x, i) => {
    if (x > from || x < to) return; const top = c.t[i], b = Math.min(lerpTab([...c.b].reverse(), x), top - 0.05), wx = c.w[i], H = y => lerpTab(c.f, y) * wx, cr = Math.min(crown, (top - b) * 0.2), R = Math.min(r, (top - b) * 0.25), e = top - cr, ring = [];
    ring.push([x, b, H(b) * 0.9]); for (let j = 0; j <= J; j++) { const y = b + 0.03 + (e - R - b - 0.03) * j / J; ring.push([x, y, H(y)]); } const hz = H(e - R);
    for (const a of [0.5, 1, 1.45]) ring.push([x, e - R + Math.sin(a) * R, hz - (1 - Math.cos(a)) * R]); const z1 = ring.at(-1)[2], y1 = ring.at(-1)[1]; if (!open) for (let j = 1; j <= T; j++) { const k = 1 - j / T; ring.push([x, y1 + (top - y1) * (1 - k * k), z1 * k]); } S.push(ring);
  });
  const n = S[0].length, NN = S.map(() => []); const V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], U1 = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  for (let i = 0; i < S.length; i++) for (let j = 0; j < n; j++) { const a = S[Math.max(0, i - 1)][j], b = S[Math.min(S.length - 1, i + 1)][j], d = S[i][Math.max(0, j - 1)], e = S[i][Math.min(n - 1, j + 1)]; let v = U1(X(V(a, b), V(e, d))); if (!open && j === n - 1) v = U1([v[0], v[1], 0]); NN[i][j] = v; }
  const mir = p => [p[0], p[1], -p[2]];
  for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j + 1 < n; j++) {
    const a = S[i + 1][j], b = S[i][j], d = S[i][j + 1], e = S[i + 1][j + 1], q = [NN[i + 1][j], NN[i][j], NN[i][j + 1], NN[i + 1][j + 1]], f = U1(X(V(b, e), V(d, a)));
    const v = Math.abs(f[0]) > 0.7 ? (f[0] > 0 ? 'front' : 'rear') : f[1] > 0.62 && Math.abs(f[2]) < 0.75 ? 'top' : Math.abs(f[2]) > 0.3 ? 'side' : 'top';
    m.quad(a, b, d, e, q, v); m.quad(mir(b), mir(a), mir(e), mir(d), [q[1], q[0], q[3], q[2]].map(mir), v);
  }
  { const a = Math.min(from, c.L / 2 - 0.35), b = Math.max(to, -c.L / 2 + 0.35), y = Math.min(...c.b.map(q => q[1])); m.solid(at(box(a - b, 0.08, M * 1.55), (a + b) / 2, y + 0.02, 0), 'black'); }
  // داخستنی هەردوو سەر
  for (const [R, s, v] of [[S[0], 1, 'front'], [S.at(-1), -1, 'rear']]) for (let j = 0; j + 1 < n; j++) { const a = R[j], b = R[j + 1], N = [s, 0, 0], q = [N, N, N, N]; if (s < 0 && b[1] < cut) { m.quad(mir(a), a, b, mir(b), q, () => [900 / Z, 260 / Z]); continue; } if (s > 0) m.quad(a, mir(a), mir(b), b, q, v); else m.quad(mir(a), a, b, mir(b), q, v); }
  return M;
}
/** تایە: ڕووەکەی لە وێنەکەوە، دەورەکەی ڕەش */
function wheel(m, c, [x, r, px, py, pr], z, wd = 0.2, out = 0.025) {
  const n = 18, uvS = (a, k) => { const X = px - Math.cos(a) * pr * k, Y = py - Math.sin(a) * pr * k, [u0, v0, ox, oy] = c.u.side; return [((X - u0) * c.s + ox) / Z, ((Y - v0) * c.s + oy) / Z]; }, blk = [900 / Z, 20 / Z];
  for (const s of [-1, 1]) { const o = s * (z + out), i0 = s * (z + out - wd), p = (a, k, q) => [x + Math.cos(a) * r * k, r + Math.sin(a) * r * k, q];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, A = s > 0 ? a : b, B = s > 0 ? b : a, N = [0, 0, s], dip = o - s * 0.035;
      // ناوەڕاستی قووڵ، ئاستی تایە، لێوار
      m.push([x, r, dip], N, uvS(0, 0)); m.push(p(A, 0.6, dip), N, uvS(A, 0.6)); m.push(p(B, 0.6, dip), N, uvS(B, 0.6));
      for (const [k0, q0, k1, q1, na] of [[0.6, dip, 0.66, o, 0.4], [0.66, o, 0.94, o, 0], [0.94, o, 1, o - s * 0.03, 0.7]]) { const nn = t => [Math.cos(t) * na, Math.sin(t) * na, s * Math.sqrt(1 - na * na)]; const V = [[p(A, k0, q0), nn(A), uvS(A, k0)], [p(A, k1, q1), nn(A), uvS(A, Math.min(k1, 0.95))], [p(B, k1, q1), nn(B), uvS(B, Math.min(k1, 0.95))], [p(B, k0, q0), nn(B), uvS(B, k0)]]; for (const t of [0, 1, 2, 0, 2, 3]) m.push(...V[t]); }
      for (const q of [[x, r, i0], p(B, 1, i0), p(A, 1, i0)]) m.push(q, [0, 0, -s], blk);
      const V = [[p(A, 1, o - s * 0.03), A], [p(A, 1, i0), A], [p(B, 1, i0), B], [p(B, 1, o - s * 0.03), B]]; for (const t of [0, 1, 2, 0, 2, 3]) m.push(V[t][0], [Math.cos(V[t][1]), Math.sin(V[t][1]), 0], blk); } }
}
const mirror = (m, x, y, z, sw, glass = 'grey') => { for (const s of [-1, 1]) { m.solid(at(box(0.1, 0.13, 0.2), x, y, s * (z + 0.1)), sw); m.solid(at(box(0.012, 0.1, 0.16), x - 0.056, y, s * (z + 0.1)), glass); m.solid(at(box(0.05, 0.05, 0.12), x + 0.01, y - 0.07, s * (z + 0.01)), 'dark'); } };
const X = (c, px) => c.L / 2 - (px - c.x0) * c.k, Y = (c, py) => (c.g - py) * c.k;

const BUILD = {
  taxi(m, c, k) { const M = hull(m, c); for (const w of c.wh) wheel(m, c, w, M - 0.02); mirror(m, X(c, 1105), Y(c, 328), M - 0.06, 'white'); if (k === 'taxi') { const x = X(c, 1338), y = Y(c, 209), g = box(0.17, 0.13, 0.4), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.6); p.setZ(i, p.getZ(i) * 0.86); } m.solid(at(g, x, y + 0.065, 0), 'yellow', 1.7); m.solid(at(box(0.19, 0.03, 0.43), x, y, 0), 'black'); } },
  suv(m, c) { const M = hull(m, c, { r: 0.08 }); for (const w of c.wh) wheel(m, c, w, M - 0.02); mirror(m, X(c, 1142), Y(c, 328), M - 0.06, 'dark'); const a = X(c, 1290), b = X(c, 1660), y = Y(c, 197); for (const s of [-1, 1]) { m.solid(at(box(a - b, 0.035, 0.04), (a + b) / 2, y, s * 0.58), 'black'); for (const q of [a - 0.03, (a + b) / 2 - 0.1, b + 0.03]) m.solid(at(box(0.09, 0.1, 0.04), q, y - 0.05, s * 0.58), 'black'); } for (const q of [X(c, 1372), X(c, 1568)]) m.solid(at(box(0.07, 0.03, 1.2), q, y + 0.02, 0), 'dark'); },
  old(m, c) { const M = hull(m, c, { r: 0.045, crown: 0.035 }); for (const w of c.wh) wheel(m, c, w, M - 0.02, 0.18); mirror(m, X(c, 1140), Y(c, 318), M - 0.09, 'chrome'); m.solid(at(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8).rotateZ(Math.PI / 2), -c.L / 2 + 0.12, Y(c, 497), 0.5), 'chrome'); },
  pickup(m, c) {
    const xb = X(c, 1337), rail = Y(c, 361), M = hull(m, c, { to: xb, cut: rail }), xe = X(c, 1850), z = M - 0.03, fl = 0.66, y0 = Y(c, 550), up = [0, 1, 0]; for (const w of c.wh) wheel(m, c, w, M - 0.02, 0.22);
    // قاڵبی بارەکە: دیوارەکان، لێوار، ناوەوە و بنەکە
    for (let i = 0; i < 6; i++) { const a = xb - 0.03 + (xe - xb + 0.03) * i / 6, b = xb - 0.03 + (xe - xb + 0.03) * (i + 1) / 6, bt = q => lerpTab([...c.b].reverse(), q); for (const s of [-1, 1]) for (const [p, q, zp, zq] of [[0, 0.45, z - 0.05, z], [0.45, 1, z, z - 0.015]]) { const Y0 = t => bt(t) + (rail - bt(t)) * p, Y1 = t => bt(t) + (rail - bt(t)) * q, n = [0, 0, s], L = [[b, Y0(b), s * zp], [a, Y0(a), s * zp], [a, Y1(a), s * zq], [b, Y1(b), s * zq]]; if (s > 0) m.quad(...L, [n, n, n, n], 'side'); else m.quad(L[1], L[0], L[3], L[2], [n, n, n, n], 'side'); } }
    const zi = z - 0.09, xi = xe + 0.07, xf = xb - 0.06, q4 = n => [n, n, n, n]; m.quad([xe, y0, -z + 0.03], [xe, y0, z - 0.03], [xe, rail, z - 0.015], [xe, rail, -z + 0.015], q4([-1, 0, 0]), 'rear');
    m.quad([xi, fl, zi], [xf, fl, zi], [xf, fl, -zi], [xi, fl, -zi], q4(up), 'top'); const cr = [900 / Z, 260 / Z], C = () => cr;
    for (const s of [-1, 1]) { const A = [xi, fl, s * zi], B = [xf, fl, s * zi], D = [xf, rail, s * zi], E = [xi, rail, s * zi], n = q4([0, 0, -s]); if (s < 0) m.quad(A, B, D, E, n, C); else m.quad(B, A, E, D, n, C); m.solid(at(box(xf - xe + 0.02, 0.035, 0.1), (xf + xe) / 2, rail + 0.01, s * (z - 0.045)), 'cream'); m.solid(at(box(0.62, 0.17, 0.17), X(c, 1576), fl + 0.085, s * (zi - 0.08)), 'cream'); }
    m.quad([xi, fl, zi], [xi, fl, -zi], [xi, rail, -zi], [xi, rail, zi], q4([1, 0, 0]), C); m.solid(at(box(0.08, 0.035, z * 2 - 0.03), xe + 0.04, rail + 0.01, 0), 'cream');
    for (let i = 0; i < 9; i++) m.solid(at(box(xf - xi, 0.012, 0.03), (xf + xi) / 2, fl + 0.006, -zi + 0.17 + i * (zi * 2 - 0.34) / 8), 'cream');
    // چوارچێوەی پشتی کابینە و تەپڵۆی دواوە
    const h = Y(c, 226), x = xb - 0.045; for (const w of [-0.6, -0.2, 0.2, 0.6]) m.solid(at(box(0.04, h - rail, 0.04), x, (h + rail) / 2, w), 'white'); m.solid(at(box(0.045, 0.045, 1.24), x, h, 0), 'white'); m.solid(at(box(0.05, rail - y0, z * 2 - 0.06), xb - 0.035, (rail + y0) / 2, 0), 'cream');
    m.skin(-c.L / 2, -c.L / 2 + 0.15, Y(c, 545), Y(c, 505), z - 0.02, 'side rear top'); m.solid(at(box(0.3, 0.09, 1.3), xe + 0.12, Y(c, 535), 0), 'black'); m.solid(at(box(2.4, 0.1, 1.1), -0.6, 0.42, 0), 'black'); mirror(m, X(c, 1118), Y(c, 346), M - 0.04, 'dark');
  },
  lorry(m, c) {
    const xe = X(c, 1097), M = hull(m, c, { to: xe - 0.01, r: 0.06 }), k = c.k, bx = X(c, 1121), bz = 203 * k, y0 = Y(c, 527), y1 = Y(c, 138), xb = X(c, 1820); wheel(m, c, c.wh[0], M - 0.03, 0.22); wheel(m, c, c.wh[1], M - 0.03, 0.42);
    m.skin(xb, bx, y0, y1, bz); m.solid(at(box(xe - xb + 0.3, 0.2, 0.8), (xe + xb) / 2 + 0.25, Y(c, 552), 0), 'black'); m.solid(at(box(0.8, 0.3, 0.4), X(c, 1310), Y(c, 583), 0.72), 'dark'); m.solid(at(box(0.45, 0.3, 0.36), X(c, 1187), Y(c, 583), -0.74), 'dark'); m.solid(at(box(0.06, 0.1, bz * 1.8), xb + 0.05, Y(c, 590), 0), 'dark'); for (const s of [-1, 1]) { m.solid(at(box(0.6, 0.04, 0.4), c.wh[1][0], c.wh[1][1] * 2 + 0.05, s * (M - 0.2)), 'black'); m.solid(at(box(0.03, 0.34, 0.4), c.wh[1][0] - 0.5, 0.42, s * (M - 0.2)), 'black'); }
    { const p = [xb + 0.02, Y(c, 566), Y(c, 530)], n = [-1, 0, 0]; m.quad([p[0], p[1], -bz], [p[0], p[1], bz], [p[0], p[2], bz], [p[0], p[2], -bz], [n, n, n, n], 'rear'); } mirror(m, X(c, 860), Y(c, 385), M - 0.03, 'dark');
  },
};
let shadeM; const shadeG = {};
/** سێبەری نەرمی ژێر ئۆتۆمبێل */
function shade(sh) { shadeM ??= (() => { const [cv, q] = canvas(128, 64); q.filter = 'blur(6px)'; q.fillStyle = '#000'; q.fillRect(14, 13, 100, 38); return new THREE.MeshBasicMaterial({ map: texture(cv), color: '#15131a', transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); })(); shadeG[sh] ??= new THREE.PlaneGeometry(CAR[sh].L * 1.2, 2.75).rotateX(-Math.PI / 2).translate(0, 0.02, 0); const o = new THREE.Mesh(shadeG[sh], shadeM); o.renderOrder = 1; return o; }
/** key: pickup taxi sedan suv lorry old oldblue oldwhite */
export function vehicle(key, tint, boost = 1) {
  const sh = SHAPE[key] || key, id = key + (tint || '') + boost; let g = GEO[id];
  if (!g) { const base = GEO['_' + (key === 'taxi' ? key : sh === 'taxi' ? 'sedan' : sh)] ??= (() => { const m = maker(CAR[sh]); BUILD[sh](m, CAR[sh], key); return m.done(); })(); g = GEO[id] = base; if (tint) { g = GEO[id] = base.clone(); const c = new THREE.Color(tint).multiplyScalar(boost), a = g.attributes.color; for (let i = 0; i < a.count; i++) { const l = a.getX(i); a.setXYZ(i, c.r * l, c.g * l, c.b * l); }; } }
  const o = new THREE.Mesh(g, MAT[key]); o.castShadow = o.receiveShadow = true; o.add(shade(sh)); return o;
}
/** شوێنی چراکان بۆ شەو: [x, y, z, سوور؟] */
export function lampsOf(key) { const c = CAR[SHAPE[key] || key], L = c.L / 2; const [f, r, zf, zr] = { pickup: [440, 440, 155, 217], taxi: [412, 375, 180, 185], suv: [398, 355, 180, 185], lorry: [490, 547, 162, 143], old: [398, 390, 158, 160] }[SHAPE[key] || key]; const k = c.k, d = key === 'lorry' ? 0.32 : 0.12; return [-1, 1].flatMap(s => [[L - d + 0.12, Y(c, f), s * zf * k, 0], [-L - 0.0, Y(c, r), s * zr * k, 1]]); }
