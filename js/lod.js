// ───────── شێوەی سووک: خاڵە نزیکەکان دەکرێنە یەک، بۆ شتی دوور لەسەر مۆبایل ─────────
import * as THREE from '../vendor/three.module.min.js';

/** cell: گەورەیی خانە بە مەتر. ڕەنگ و نیشانەکانی uv جیا دەمێننەوە */
export function thin(g, cell) {
  const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, U = g.attributes.uv, n = P.count, ix = g.index?.array, id = new Uint32Array(n), M = new Map(), keep = [];
  for (let i = 0; i < n; i++) {
    const a = Math.round(P.getX(i) / cell), b = Math.round(P.getY(i) / cell), c = Math.round(P.getZ(i) / cell), k = N ? (Math.round(N.getX(i)) + 1) * 9 + (Math.round(N.getY(i)) + 1) * 3 + Math.round(N.getZ(i)) + 1 : 0, col = C ? (C.getX(i) * 15 | 0) * 256 + (C.getY(i) * 15 | 0) * 16 + (C.getZ(i) * 15 | 0) : 0, key = a + ',' + b + ',' + c + ',' + k + ',' + col + ',' + (U ? Math.round(U.getX(i)) : 0);
    let j = M.get(key); if (j === undefined) { j = keep.length; M.set(key, j); keep.push(i); } id[i] = j;
  }
  const I = [], m = ix ? ix.length : n, at = new Map(), pos = q => { const i = keep[q]; return Math.round(P.getX(i) / cell) + ',' + Math.round(P.getY(i) / cell) + ',' + Math.round(P.getZ(i) / cell); }, cellOf = new Uint32Array(keep.length); keep.forEach((_, q) => { const k = pos(q); let v = at.get(k); if (v === undefined) at.set(k, v = at.size); cellOf[q] = v; });
  for (let i = 0; i < m; i += 3) { const a = id[ix ? ix[i] : i], b = id[ix ? ix[i + 1] : i + 1], c = id[ix ? ix[i + 2] : i + 2]; if (cellOf[a] !== cellOf[b] && cellOf[b] !== cellOf[c] && cellOf[a] !== cellOf[c]) I.push(a, b, c); }
  const o = new THREE.BufferGeometry(); for (const k in g.attributes) { const A = g.attributes[k], z = A.itemSize, src = A.array, out = new src.constructor(keep.length * z); if (A.isInterleavedBufferAttribute) return null; for (let q = 0; q < keep.length; q++) for (let e = 0; e < z; e++) out[q * z + e] = src[keep[q] * z + e]; o.setAttribute(k, new THREE.BufferAttribute(out, z, A.normalized)); }
  o.setIndex(I); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; return o;
}

/** چەند شێوەیەکی یەک ماددە دەکات بە یەک، بە شوێنی خۆیانەوە: بانگی کێشانی کەمتر */
export function join(ms, inv) {
  const G = ms.map(m => m.geometry), K = Object.keys(G[0].attributes); let n = 0, k = 0; for (const g of G) { n += g.attributes.position.count; k += g.index ? g.index.count : g.attributes.position.count; } const o = new THREE.BufferGeometry(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const a of K) { const A = G[0].attributes[a], z = A.itemSize, out = new A.array.constructor(n * z); let at = 0; ms.forEach((m, i) => { const B = G[i].attributes[a]; if (a === 'position' || a === 'normal') { M.multiplyMatrices(inv, m.matrixWorld); if (a === 'normal') N.getNormalMatrix(M); const t = new THREE.BufferAttribute(out, z, A.normalized); for (let q = 0; q < B.count; q++) { v.fromBufferAttribute(B, q); a === 'position' ? v.applyMatrix4(M) : v.applyMatrix3(N).normalize(); t.setXYZ(at + q, v.x, v.y, v.z); if (z > 3) t.setW(at + q, B.getW(q)); } } else out.set(B.array, at * z); at += B.count; }); o.setAttribute(a, new THREE.BufferAttribute(out, z, A.normalized)); }
  const I = n > 65535 ? new Uint32Array(k) : new Uint16Array(k); let at = 0, b = 0; for (const g of G) { const c = g.index ? g.index.count : g.attributes.position.count; for (let q = 0; q < c; q++) I[at + q] = (g.index ? g.index.array[q] : q) + b; at += c; b += g.attributes.position.count; } o.setIndex(new THREE.BufferAttribute(I, 1)); return o;
}
export const sig = g => Object.keys(g.attributes).map(k => k + g.attributes[k].itemSize + g.attributes[k].array.constructor.name + g.attributes[k].normalized).join();
