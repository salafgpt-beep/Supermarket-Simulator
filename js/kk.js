// ───────── کەلوپەلی KayKit: شێوەکان لە kkdata.js دێن و وەک بەشەکانی تر ڕەنگ بە خاڵەکانەوەیە، بۆیە هیچ وێنەیەک بار ناکرێت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { part } from './assets.js';
import { KK } from './kkdata.js';

/** ڕەنگی قوماش: [سەرەکی, دووەم] */
export const CLOTH = [['#a8402f', '#e2b579'], ['#1f6f6b', '#e8d3a4'], ['#35608f', '#efe3c8'], ['#d9a23c', '#a8402f'], ['#6f7f45', '#efe3c8'], ['#8d7b68', '#a8402f']];
const raw = {}, H = {}, c0 = new THREE.Color(), lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const open = k => (raw[k] ??= (() => { const [n, m, s, b] = KK[k], u = Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer; return { n, m, s, p: new Int16Array(u, 0, n * 3), nr: new Int8Array(u, n * 6, n * 3), c: new Uint8Array(u, n * 9, n * 3), i: new Uint16Array(u.slice(n * 12)) }; })());
/** k: مۆدێل، s: [پانی, بەرزی, قووڵی] بە جارە، col: ژمارەی ڕەنگی قوماش */
export function kk(k, s = [0.7, 0.7, 0.7], col = 0) {
  const R = open(k), g = new THREE.BufferGeometry(), P = new Float32Array(R.m * 3), N = new Float32Array(R.m * 3), C = new Float32Array(R.m * 3), f = R.s / 32767, [A, B] = CLOTH[col % CLOTH.length].map(x => new THREE.Color(x)), yellow = k === 'couch' || k === 'arm';
  for (let j = 0; j < R.m; j++) {
    const v = R.i[j] * 3; let nx = R.nr[v] / s[0], ny = R.nr[v + 1] / s[1], nz = R.nr[v + 2] / s[2]; const l = Math.hypot(nx, ny, nz) || 1; for (let e = 0; e < 3; e++) P[j * 3 + e] = R.p[v + e] * f * s[e]; N[j * 3] = nx / l; N[j * 3 + 1] = ny / l; N[j * 3 + 2] = nz / l;
    const r = R.c[v] / 255, q = R.c[v + 1] / 255, b = R.c[v + 2] / 255; c0.setRGB(r, q, b).getHSL(H); const blue = H.h > 0.5 && H.h < 0.64 && H.s > 0.3, yel = yellow && H.h < 0.2 && H.s > 0.3, t = yel || (blue && !yellow) ? A : blue ? B : null;
    if (t) { const w = Math.min(1.35, 0.35 + H.l * (yel ? 1.05 : 1.0)); C[j * 3] = Math.min(1, t.r * w); C[j * 3 + 1] = Math.min(1, t.g * w); C[j * 3 + 2] = Math.min(1, t.b * w); }
    else { const w = H.h < 0.06 && H.s > 0.25 ? 0.8 : 1; C[j * 3] = lin(r) * w; C[j * 3 + 1] = lin(q) * w; C[j * 3 + 2] = lin(b) * w; }
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); part(g, '#ffffff'); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
