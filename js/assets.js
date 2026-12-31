// ───────── شێوەی کاڵاکان، وێنەی لەیبڵ و ماددەکان ─────────
// هەموو کاڵاکان یەک وێنە (atlas) و یەک ماددە بەکاردەهێنن، بۆیە لەسەر مۆبایلیش سووکە.
import * as THREE from '../vendor/three.module.min.js';
import { PRODUCTS, num } from './data.js';
import { S, priceNow, isWhite } from './state.js';
import { t } from './i18n.js';
import { kilim } from './textures.js';
import { phone } from './look.js';

export const FONT = "'Rudaw','Vazirmatn',sans-serif";
const COLS = 8, ROWS = Math.ceil((PRODUCTS.length + 1) / 8), CW = 512, CH = 256, FINE = phone ? 0.68 : 1;
const WHITE = 0;                                   // خانەی سپی بۆ بەشە بێ لەیبڵەکان

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  return [c, g];
}
/** ئەو وێنانەی لە کاتی دروستکردنی دووکاندا دروست دەبن: لە دروستکردنی داهاتوودا یادگەکەیان ئازاد دەکرێت */
export const TX = { list: null, old: [] };
export function texture(c) {
  const t = new THREE.CanvasTexture(c); TX.list?.push(t);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function fitText(g, text, x, y, maxW, size) {
  g.font = `${size}px ${FONT}`;
  const w = g.measureText(text).width;
  if (w > maxW) g.font = `${size * maxW / w}px ${FONT}`;
  g.fillText(text, x, y);
}

// ───────── وێنەی بچووکی سەر لەیبڵ ─────────
const ell = (g, x, y, rx, ry, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
const MOTIF = {
  grain(g) { for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 5 + i * 2.6; ell(g, Math.cos(a) * r, Math.sin(a) * r * 0.7, 10, 4, a); } },
  leaf(g) { for (const a of [-0.9, 0, 0.9]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 26); g.quadraticCurveTo(20, -4, 0, -34); g.quadraticCurveTo(-20, -4, 0, 26); g.fill(); g.restore(); } },
  bread(g) { g.beginPath(); g.moveTo(-42, 0); g.quadraticCurveTo(0, -36, 42, 0); g.quadraticCurveTo(0, 36, -42, 0); g.fill(); },
  cube(g) { g.fillRect(-32, -4, 28, 28); g.fillRect(4, -4, 28, 28); g.fillRect(-14, -36, 28, 28); },
  bowl(g) { g.beginPath(); g.arc(0, -8, 34, 0, Math.PI); g.fill(); g.fillRect(-14, 24, 28, 6); ell(g, 0, -8, 34, 7); },
  drop(g) { g.beginPath(); g.moveTo(0, -36); g.bezierCurveTo(34, 6, 24, 32, 0, 32); g.bezierCurveTo(-24, 32, -34, 6, 0, -36); g.fill(); },
  pom(g) { g.beginPath(); g.arc(0, 6, 27, 0, 7); g.fill(); g.beginPath(); g.moveTo(-13, -18); g.lineTo(-15, -38); g.lineTo(-5, -28); g.lineTo(0, -40); g.lineTo(5, -28); g.lineTo(15, -38); g.lineTo(13, -18); g.fill(); },
  date(g) { ell(g, -18, 2, 13, 25, 0.35); ell(g, 18, 2, 13, 25, -0.35); ell(g, 0, 8, 13, 26); },
  baklava(g) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { g.save(); g.translate(i * 26 + j * 13, j * 20); g.beginPath(); g.moveTo(0, -9); g.lineTo(12, 0); g.lineTo(0, 9); g.lineTo(-12, 0); g.fill(); g.restore(); } },
  comb(g) { for (const [x, y] of [[0, 0], [28, 0], [-28, 0], [14, 24], [-14, 24], [14, -24], [-14, -24]]) { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + 14 * Math.sin(i * Math.PI / 3), y + 14 * Math.cos(i * Math.PI / 3)); g.fill(); } },
  chip(g) { for (const [x, y, r] of [[-20, -8, 0.4], [18, -14, -0.5], [0, 16, 0.1]]) { g.save(); g.translate(x, y); g.rotate(r); ell(g, 0, 0, 24, 15); g.globalAlpha = 0.35; g.fillStyle = '#7a3f10'; for (let i = -1; i < 2; i++) g.fillRect(i * 11 - 1.5, -11, 3, 22); g.restore(); } },
  waves(g) { g.lineWidth = 6; g.strokeStyle = g.fillStyle; for (let j = -2; j < 3; j++) { g.beginPath(); for (let x = -36; x <= 36; x += 4) g.lineTo(x, j * 13 + Math.sin(x * 0.26 + j) * 5); g.stroke(); } },
  tube(g) { for (const [x, y, r] of [[-16, -10, 0.7], [16, -8, -0.6], [0, 18, 0.1]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.roundRect(-24, -8, 48, 16, 7); g.fill(); g.restore(); } },
  round(g) { g.beginPath(); g.arc(0, 0, 33, 0, 7); g.fill(); g.globalAlpha = 0.45; g.fillStyle = '#5a2d10'; for (let i = 0; i < 8; i++) ell(g, Math.cos(i * 0.785) * 20, Math.sin(i * 0.785) * 20, 3.5, 3.5); ell(g, 0, 0, 4, 4); },
  heart(g) { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-52, -4, -28, -42, 0, -16); g.bezierCurveTo(28, -42, 52, -4, 0, 32); g.fill(); },
  fish(g) { ell(g, -6, 0, 30, 16); g.beginPath(); g.moveTo(18, 0); g.lineTo(42, -18); g.lineTo(42, 18); g.fill(); },
};
const isDark = hex => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 150; };

/** لەیبڵێک دەکێشێت؛ aspect ڕێژەی پانی/بەرزیی ڕووەکەیە تا نووسینەکە نەکشێت */
function drawLabel(g, x0, y0, p, aspect) {
  const H = CH, W = H * aspect, ink = isDark(p.label) ? '#fff8e6' : '#3a1d08';
  for (const half of [0, 1]) {
    g.save();
    g.beginPath(); g.rect(x0 + half * CW / 2, y0, CW / 2, CH); g.clip();
    g.translate(x0 + half * CW / 2 + CW / 4, y0 + CH / 2);
    g.scale((CW / 2) / W, 1);
    g.fillStyle = p.label; g.fillRect(-W / 2, -H / 2, W, H);
    g.fillStyle = ink; g.globalAlpha = 0.9;
    g.fillRect(-W / 2, -H / 2 + 12, W, 5); g.fillRect(-W / 2, H / 2 - 17, W, 5);
    g.globalAlpha = 1;
    const wide = aspect > 1.5, name = t(p.name), words = name.split(' ');
    g.save();
    g.translate(wide ? W * 0.3 : 0, wide ? 0 : -58);
    if (!wide) g.scale(0.95, 0.95);
    MOTIF[p.motif](g); g.restore();
    const lines = !wide && words.length > 1 ? words : [name];
    const tw = wide ? W * 0.55 : W * 0.74, tx = wide ? -W * 0.17 : 0;
    const size = lines.length > 1 ? 50 : 74, cy = wide ? (p.brand ? -14 : 0) : (p.brand ? 30 : 42);
    lines.forEach((t, i) => fitText(g, t, tx, cy + (i - (lines.length - 1) / 2) * 56, tw, size));
    if (p.brand) { g.globalAlpha = 0.82; fitText(g, t(p.brand), tx, wide ? 52 : 92, tw * 0.8, 30); g.globalAlpha = 1; }
    g.restore();
  }
}

// ───────── دروستکردنی شێوە ─────────
const cellUV = (cell, u, v) => {
  const c = cell % COLS, r = Math.floor(cell / COLS), e = 0.004;
  return [(c + e + u * (1 - 2 * e)) / COLS, 1 - (r + 1 - e - v * (1 - 2 * e)) / ROWS];
};
/** بەشێک: شێوە + ڕەنگ + لەیبڵ (ئەگەر هەبێت). uvs: 'keep' بۆ لوولەک */
export function part(geo, color, cell = WHITE, mapUV = null) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count;
  const col = new Float32Array(n * 3), uv = new Float32Array(n * 2), c = new THREE.Color(color), src = g.attributes.uv;
  for (let i = 0; i < n; i++) {
    c.toArray(col, i * 3);
    const [u, v] = mapUV ? mapUV(i, g, src) : [0.5, 0.5];
    const q = u < 0 ? cellUV(WHITE, 0.5, 0.5) : cellUV(cell, u, v);
    uv[i * 2] = q[0]; uv[i * 2 + 1] = q[1];
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
/** تۆڕی گەورە: خاڵە دووبارەکان یەک دەگیرێن، و ئەگەر زۆر پان بوو بە پارچەی ١٦ مەتری دەبڕدرێت، تا تەنها ئەوەی دەبینرێت بکێشرێت */
export function pack(g, cell = 16) {
  const p = g.attributes.position, c = g.attributes.color, u = g.attributes.uv, m = g.attributes.normal; if (g.index || !c || !u || !m || p.count < 900 || Object.keys(g.attributes).length !== 4) return [g]; g.boundingSphere || g.computeBoundingSphere();
  const P = p.array, C = c.array, T = u.array, N = m.array, tri = p.count / 3, split = g.boundingSphere.radius > 20, bins = new Map();
  for (let i = 0; i < tri; i++) { const a = i * 9, x = (P[a] + P[a + 3] + P[a + 6]) / 3, z = (P[a + 2] + P[a + 5] + P[a + 8]) / 3, big = split && (Math.max(P[a], P[a + 3], P[a + 6]) - Math.min(P[a], P[a + 3], P[a + 6]) > cell * 1.5 || Math.max(P[a + 2], P[a + 5], P[a + 8]) - Math.min(P[a + 2], P[a + 5], P[a + 8]) > cell * 1.5), f = Math.hypot(x, z) > 90 ? 3 : 1, k = !split ? 0 : big ? 'b' : f > 1 ? `f${Math.floor(x / 48)},${Math.floor(z / 64)}` : Math.floor(x / cell) * 512 + Math.floor(z / cell); let L = bins.get(k); if (!L) bins.set(k, L = []); L.push(i); }
  const F = new Float32Array(1), H = new Uint32Array(F.buffer), out = [];
  for (const L of bins.values()) {
    const n = L.length * 3; let sz = 1; while (sz < n * 1.6) sz *= 2; const tab = new Int32Array(sz).fill(-1), src = new Uint32Array(n), I = new Uint32Array(n); let q = 0;
    for (let j = 0; j < n; j++) {
      const v = L[(j / 3) | 0] * 3 + j % 3, a = v * 3, b = v * 2; let h = 2166136261; for (let e = 0; e < 3; e++) { F[0] = P[a + e]; h = Math.imul(h ^ H[0], 16777619); h ^= h >>> 13; F[0] = N[a + e]; h = Math.imul(h ^ H[0], 16777619); F[0] = C[a + e]; h = Math.imul(h ^ H[0], 16777619); h ^= h >>> 15; } F[0] = T[b]; h = Math.imul(h ^ H[0], 16777619); F[0] = T[b + 1]; h = Math.imul(h ^ H[0], 16777619); h ^= h >>> 14; h &= sz - 1;
      for (;;) { const w = tab[h]; if (w < 0) { tab[h] = q; src[q] = v; I[j] = q++; break; } const s = src[w] * 3, s2 = src[w] * 2; if (P[s] === P[a] && P[s + 1] === P[a + 1] && P[s + 2] === P[a + 2] && N[s] === N[a] && N[s + 1] === N[a + 1] && N[s + 2] === N[a + 2] && C[s] === C[a] && C[s + 1] === C[a + 1] && C[s + 2] === C[a + 2] && T[s2] === T[b] && T[s2 + 1] === T[b + 1]) { I[j] = w; break; } h = (h + 1) & (sz - 1); }
    }
    const NP = new Float32Array(q * 3), NC = new Float32Array(q * 3), NT = new Float32Array(q * 2), NN = new Int8Array(q * 4); for (let j = 0; j < q; j++) { const a = src[j] * 3, b = src[j] * 2; for (let e = 0; e < 3; e++) { NP[j * 3 + e] = P[a + e]; NC[j * 3 + e] = C[a + e]; NN[j * 4 + e] = Math.round(N[a + e] * 127); } NT[j * 2] = T[b]; NT[j * 2 + 1] = T[b + 1]; }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(NP, 3)); o.setAttribute('normal', new THREE.BufferAttribute(NN, 4, true)); o.setAttribute('color', new THREE.BufferAttribute(NC, 3)); o.setAttribute('uv', new THREE.BufferAttribute(NT, 2)); o.setIndex(new THREE.BufferAttribute(q > 65535 ? I : new Uint16Array(I), 1)); o.computeBoundingSphere(); o.computeBoundingBox(); out.push(o);
  }
  return out;
}
export function merge(parts) {
  const out = new THREE.BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) {
    const arr = new Float32Array(parts.reduce((a, g) => a + g.attributes[name].count * size, 0));
    let o = 0;
    for (const g of parts) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}
export const at = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt, rb, h, s = 14, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
export const ball = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
export const lathe = (pts, s = 14) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), s);

/** سندووقی لێوار نەرم */
export function soft(w, h, d, r) {
  const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, nrm = g.attributes.normal;
  const half = [w / 2, h / 2, d / 2], v = new THREE.Vector3(), inn = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const c = [p.getX(i), p.getY(i), p.getZ(i)].map((a, k) => {
      const t = a / half[k];
      return Math.abs(t) < 0.5 ? Math.sign(t) * (half[k] - r * 0.45) : a;
    });
    v.set(...c);
    inn.set(...c.map((a, k) => Math.max(-half[k] + r, Math.min(half[k] - r, a))));
    v.sub(inn).normalize();
    nrm.setXYZ(i, v.x, v.y, v.z);
    v.multiplyScalar(r).add(inn);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
/** لەیبڵ لە پێش و پشتی سندووقێک */
const faceUV = (w, h, y0 = 0) => (i, g) => {
  const n = g.attributes.normal, p = g.attributes.position;
  const nz = n.getZ(i);
  if (Math.abs(nz) < 0.35) return [-1, 0];
  const u = p.getX(i) / w * Math.sign(nz) + 0.5;
  return [Math.max(0, Math.min(1, u)) * 0.5, Math.max(0, Math.min(1, (p.getY(i) - y0) / h))];
};
const topUV = (w, d) => (i, g) => {
  const n = g.attributes.normal, p = g.attributes.position;
  if (n.getY(i) < 0.35) return [-1, 0];
  return [(p.getX(i) / w + 0.5) * 0.5, 0.5 - p.getZ(i) / d];
};
const wrapUV = (i, g, src) => [src.getX(i), src.getY(i)];
const band = (r, h, y, cell, s = 16, rb = r) => part(at(cyl(r, rb, h, s, true).rotateY(-Math.PI / 2), 0, y), '#ffffff', cell, wrapUV);

function shapeOf(p, cell) {
  const c = p.color;
  switch (p.shape) {
    case 'bag': {
      const [w, h, d] = p.id === 'rice' ? [0.24, 0.36, 0.13] : [0.17, 0.27, 0.11];
      return { aspect: w / h, h, w, d, parts: [
        part(at(soft(w, h, d, 0.045), 0, h / 2), '#ffffff', cell, faceUV(w, h)),
        part(at(box(w * 0.8, 0.03, 0.02), 0, h + 0.008), c) ] };
    }
    case 'box': {
      const [w, h, d] = [0.17, 0.25, 0.1];
      return { aspect: w / h, h, w, d, parts: [part(at(soft(w, h, d, 0.012), 0, h / 2), '#ffffff', cell, faceUV(w, h))] };
    }
    case 'carton': {
      const [w, h, d] = [0.13, 0.24, 0.12], roof = cyl(0.012, 0.09, 0.07, 4).rotateY(Math.PI / 4).scale(1, 1, 0.95);
      return { aspect: w / h, h: 0.32, w, d, parts: [
        part(at(soft(w, h, d, 0.01), 0, h / 2), '#ffffff', cell, faceUV(w, h)),
        part(at(roof, 0, h + 0.034), '#ffffff'), part(at(box(w, 0.035, 0.012), 0, h + 0.075), p.label) ] };
    }
    case 'flat': {
      const [w, h, d] = [0.3, 0.09, 0.2];                    // بە لاری دادەنرێت تا لەیبڵەکەی دیار بێت
      const g = part(soft(w, h, d, 0.015), '#ffffff', cell, topUV(w, d)), rim = part(at(box(w * 1.01, 0.02, d * 1.01), 0, -0.03), c);
      const parts = [g, rim].map(q => q.rotateX(1.05).translate(0, 0.135, 0));
      return { aspect: w / d, h: 0.25, w, d: 0.2, parts };
    }
    case 'tub':
      return { aspect: 2.2, h: 0.17, w: 0.18, d: 0.18, parts: [
        part(at(cyl(0.088, 0.07, 0.15, 18), 0, 0.075), c), band(0.0867, 0.09, 0.08, cell, 18, 0.0759),
        part(at(cyl(0.095, 0.095, 0.022, 18), 0, 0.158), p.label) ] };
    case 'jar':
      return { aspect: 1.9, h: 0.27, w: 0.17, d: 0.17, parts: [
        part(lathe([[0, 0], [0.078, 0], [0.085, 0.02], [0.085, 0.18], [0.06, 0.215], [0, 0.215]], 18), c),
        band(0.0865, 0.11, 0.1, cell, 18), part(at(cyl(0.068, 0.068, 0.045, 18), 0, 0.235), p.cap) ] };
    case 'bottle': {
      const s = p.id === 'water' ? 0.75 : 1;
      return { aspect: 1.7, h: 0.33 * s, w: 0.13 * s, d: 0.13 * s, scale: s, parts: [
        part(lathe([[0, 0], [0.055, 0], [0.062, 0.015], [0.062, 0.2], [0.05, 0.235], [0.024, 0.275], [0.024, 0.3], [0, 0.3]]), c),
        band(0.0632, 0.1, 0.12, cell), part(at(cyl(0.028, 0.028, 0.034, 12), 0, 0.306), p.cap) ] };
    }
    case 'puff': {                                             // کیسەی پڕ لە هەوا: چپس و پفەک
      const [w, h, d] = [0.19, 0.27, 0.1], side = s => { const e = new THREE.PlaneGeometry(w, h, 6, 8), q = e.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i) / w * 2, y = q.getY(i) / h * 2, k = Math.sqrt(Math.max(0, (1 - x * x) * (1 - y ** 4))); q.setZ(i, d / 2 * k + 0.002); q.setX(i, q.getX(i) * (1 - 0.07 * (1 - y * y))); } e.computeVertexNormals(); if (s < 0) e.rotateY(Math.PI); return e; };
      const face = (i, e, src) => [src.getX(i) * 0.5, src.getY(i)], seal = y => part(at(box(w, 0.018, 0.006), 0, y), c);
      return { aspect: w / h, h: h + 0.01, w, d: 0.085, parts: [part(at(side(1), 0, h / 2), '#ffffff', cell, face), part(at(side(-1), 0, h / 2), '#ffffff', cell, face), seal(0.008), seal(h - 0.006)] };
    }
    case 'noodle': { const [w, h, d] = [0.17, 0.045, 0.13]; const q = part(soft(w, h, d, 0.018), '#ffffff', cell, topUV(w, d)), f = part(soft(w * 1.002, h * 0.62, d * 1.004, 0.014), c); return { aspect: w / d, h: 0.06, w, d, layer: 0.05, parts: [q.rotateX(0.35).translate(0, 0.045, 0), f.rotateX(0.35).translate(0, 0.042, 0)] }; }
    case 'gum': { const [w, h, d] = [0.1, 0.1, 0.045]; return { aspect: w / h, h, w, d, layer: 0.1, parts: [part(at(soft(w, h, d, 0.008), 0, h / 2), '#ffffff', cell, faceUV(w, h))] }; }
    case 'can': return { aspect: 2.6, h: 0.075, w: 0.13, d: 0.13, layer: 0.076, parts: [part(at(cyl(0.062, 0.062, 0.07, 20), 0, 0.036), c), band(0.0626, 0.05, 0.036, cell, 20), part(at(cyl(0.052, 0.052, 0.004, 20), 0, 0.072), '#e6eaec')] };
    case 'eggs': { const parts = [part(at(soft(0.26, 0.045, 0.18, 0.012), 0, 0.022), '#9a8f80')]; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) parts.push(part(at(ball(1, 8, 6).scale(0.021, 0.028, 0.021), (i - 2) * 0.049, 0.058, (j - 1) * 0.053), new THREE.Color(c).offsetHSL(0, 0, ((i * 3 + j) % 4 - 1.5) * 0.025))); return { aspect: 1, h: 0.09, w: 0.26, d: 0.18, layer: 0.085, parts }; }
    case 'pack': {                                             // کیسەی دانەوێڵە: ناوەڕۆکەکەی دیارە
      const [w, h, d] = [0.17, 0.26, 0.1];
      return { aspect: 0.13 / 0.15, h, w, d, parts: [
        part(at(soft(w, h, d, 0.04), 0, h / 2), c), part(at(box(w * 0.86, 0.035, 0.03), 0, h + 0.006), p.label),
        part(at(box(0.13, 0.15, d + 0.006), 0, 0.12), '#ffffff', cell, faceUV(0.13, 0.15, 0.045)) ] };
    }
    case 'pile': {
      const [a, b, e] = p.ball, long = a > e * 1.8, spots = long ? [[0, 0, -0.055, 0.1], [0.01, 0, 0, -0.08], [-0.005, 0, 0.055, 0.05], [0, 0.045, -0.026, -0.1], [0, 0.045, 0.028, 0.12]] : [[-0.052, 0, -0.045, 0], [0.052, 0, -0.05, 2], [-0.045, 0, 0.05, 4], [0.054, 0, 0.045, 1], [0, 0.055, 0, 3]];
      const parts = spots.map(([x, y, z, r]) => part(at(ball(1, 10, 7).scale(a, b, e).rotateY(r), x, y + b, z), new THREE.Color(c).offsetHSL((r % 1 || 0) * 0.02, 0, (r % 3 - 1) * 0.02)));
      if (p.top) for (const [x, y, z] of spots) parts.push(part(at(new THREE.ConeGeometry(0.014, 0.014, 5), x, y + b * 2, z), p.top));
      return { aspect: 1, h: 0.13, w: 0.21, d: 0.19, layer: b * 2 + 0.03, parts };
    }
    case 'grape': {
      const parts = [part(at(cyl(0.004, 0.004, 0.05, 5), 0, 0.09, -0.07), '#6b7a3a')];
      for (let i = 0; i < 17; i++) { const u = i / 17, a = i * 2.4, r = 0.055 * (1 - u * 0.6); parts.push(part(at(ball(0.022, 6, 5), Math.cos(a) * r, 0.03 + (i % 3) * 0.022, -0.06 + u * 0.14 + Math.sin(a) * r * 0.4), new THREE.Color(c).offsetHSL(0, 0, (i % 3) * 0.02))); }
      return { aspect: 1, h: 0.12, w: 0.18, d: 0.2, layer: 0.07, parts };
    }
    case 'disc': {
      const parts = [0, 1, 2].map(i => part(at(lathe([[0, 0], [0.1, 0], [0.108, 0.006], [0.1, 0.013], [0.05, 0.01], [0, 0.011]], 18), (i - 1) * 0.006, i * 0.014, (i % 2) * 0.008), new THREE.Color(c).offsetHSL(0, 0, i * 0.02 - 0.02)));
      for (let i = 0; i < 7; i++) parts.push(part(at(cyl(0.008 + (i % 3) * 0.004, 0.01, 0.002, 7), Math.cos(i * 2.1) * (0.03 + i * 0.008), 0.0415, Math.sin(i * 2.1) * (0.03 + i * 0.008)), '#8a5524'));
      return { aspect: 1, h: 0.05, w: 0.22, d: 0.2, layer: 0.046, parts };
    }
    case 'bar': {
      const [w, h, d] = [0.15, 0.055, 0.1];
      return { aspect: w / h, h, w, d, layer: 0.058, parts: [part(at(soft(w, h, d, 0.014), 0, h / 2), c), part(at(box(w * 0.7, h * 1.02, d + 0.004), 0, h / 2), '#ffffff', cell, faceUV(w * 0.7, h))] };
    }
    case 'tissue': {
      const [w, h, d] = [0.21, 0.09, 0.12];
      return { aspect: w / h, h: 0.13, w, d, layer: 0.092, parts: [part(at(soft(w, h, d, 0.01), 0, h / 2), '#ffffff', cell, faceUV(w, h)), part(at(new THREE.ConeGeometry(0.03, 0.05, 5), 0, h + 0.02), '#ffffff')] };
    }
    case 'siwak': {
      const parts = [part(at(soft(0.1, 0.09, 0.012, 0.005), 0, 0.12, 0.022), '#ffffff', cell, faceUV(0.1, 0.09, 0.075))];
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.018, z = (i % 2) * 0.012; parts.push(part(at(cyl(0.0085, 0.0085, 0.21, 7), x, 0.105, z), new THREE.Color(c).offsetHSL(0, 0, (i % 3 - 1) * 0.03)), part(at(cyl(0.0095, 0.0085, 0.02, 7), x, 0.218, z), '#ead9b8')); }
      return { aspect: 0.1 / 0.09, h: 0.23, w: 0.11, d: 0.08, parts };
    }
    case 'book': {
      const parts = [part(at(box(0.15, 0.24, 0.05), 0, 0.12), c), part(at(box(0.142, 0.226, 0.052), 0.006, 0.12), '#f3ead2'), part(at(box(0.152, 0.24, 0.006), 0, 0.12, 0.026), '#ffffff', cell, faceUV(0.152, 0.24)), part(at(box(0.152, 0.24, 0.006), 0, 0.12, -0.026), c)];
      for (const y of [0.05, 0.19]) parts.push(part(at(box(0.004, 0.012, 0.058), -0.076, y), '#e0b04a'));
      return { aspect: 0.63, h: 0.24, w: 0.155, d: 0.07, parts };
    }
    case 'perfume': {
      return { aspect: 1.2, h: 0.15, w: 0.1, d: 0.06, parts: [part(at(soft(0.08, 0.1, 0.045, 0.012), 0, 0.05), c), part(at(box(0.064, 0.054, 0.05), 0, 0.045), '#ffffff', cell, faceUV(0.064, 0.054, 0.018)), part(at(cyl(0.014, 0.018, 0.014, 10), 0, 0.106), '#d9c9a0'), part(at(cyl(0.02, 0.02, 0.036, 12), 0, 0.13), p.cap)] };
    }
    case 'naan': {
      const parts = [part(at(ball(1, 16, 8).applyMatrix4(new THREE.Matrix4().makeScale(0.17, 0.02, 0.1)), 0, 0.02), c)]; for (let i = 0; i < 9; i++) parts.push(part(at(cyl(0.01 + (i % 3) * 0.006, 0.012, 0.003, 7).scale(1.4, 1, 1), -0.11 + (i % 5) * 0.055, 0.0385 - Math.abs((i % 5) - 2) * 0.0035, ((i * 7) % 5 - 2) * 0.026), i % 2 ? '#8a5524' : '#b57a38')); return { aspect: 1, h: 0.05, w: 0.33, d: 0.19, layer: 0.03, parts };
    }
    case 'fold': {
      const [w, h, d] = [0.3, 0.075, 0.24], parts = [part(at(soft(w, h, d, 0.03), 0, h / 2), c), part(at(soft(w * 0.98, h * 0.3, d * 1.01, 0.01), 0, h * 0.52), new THREE.Color(c).offsetHSL(0, 0, 0.05))]; const jm = p.id === 'jamana'; for (let i = 0; i < (jm ? 11 : 6); i++) for (let k = 0; k < (jm ? 8 : 1); k++) parts.push(part(at(box(jm ? 0.013 : 0.006, 0.002, jm ? 0.013 : d * 0.8), -0.128 + i * (jm ? 0.0255 : 0.05), h + 0.0005, jm ? -0.09 + k * 0.0255 + (i % 2) * 0.012 : 0), p.two)); parts.push(part(at(box(0.1, 0.04, 0.004), 0.07, h * 0.5, d / 2), '#ffffff', cell, faceUV(0.1, 0.04, h * 0.5 - 0.02))); return { aspect: 2.5, h, w, d, layer: h + 0.004, parts };
    }
    case 'cap': {
      const parts = [part(lathe([[0.1, 0], [0.105, 0.03], [0.098, 0.065], [0.07, 0.092], [0, 0.1]], 24), c), part(at(cyl(0.106, 0.104, 0.026, 24, true), 0, 0.018), '#e6cfa0')]; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; parts.push(part(box(0.013, 0.013, 0.004).rotateZ(0.785).translate(0, 0.018, 0.107).rotateY(a), p.label)); } return { aspect: 1, h: 0.1, w: 0.22, d: 0.22, layer: 0.045, parts };
    }
    case 'roll': {
      const parts = [part(at(cyl(0.05, 0.05, 0.22, 18).rotateX(Math.PI / 2), 0, 0.05), c)]; for (const z of [-0.07, -0.02, 0.03, 0.08]) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; parts.push(part(box(0.012, 0.012, 0.003).rotateZ(0.785).rotateX(-Math.PI / 2).translate(0, 0.051, 0).rotateZ(a).translate(0, 0.05, z), i % 2 ? p.two : '#1f6f6b')); } for (let i = 1; i < 4; i++) parts.push(part(at(new THREE.TorusGeometry(i * 0.013, 0.0025, 4, 16), 0, 0.05, 0.111), p.two)); return { aspect: 1, h: 0.1, w: 0.115, d: 0.23, layer: 0.09, parts };
    }
    case 'shoes': {
      const parts = []; for (const s of [-1, 1]) { parts.push(part(at(ball(1, 14, 9).scale(0.042, 0.035, 0.115), s * 0.055, 0.04), c), part(at(ball(1, 14, 7).scale(0.046, 0.012, 0.122), s * 0.055, 0.012), p.label), part(at(ball(1, 12, 7).scale(0.026, 0.02, 0.045), s * 0.055, 0.062, -0.045), '#c9b896')); for (let i = 0; i < 5; i++) parts.push(part(at(box(0.05, 0.003, 0.004), s * 0.055, 0.066 - i * 0.004, 0.012 + i * 0.017), '#d9cba8')); } parts.push(part(at(box(0.07, 0.045, 0.004), 0, 0.028, 0.12), '#ffffff', cell, faceUV(0.07, 0.045, 0.006))); return { aspect: 1.5, h: 0.09, w: 0.24, d: 0.26, parts };
    }
    case 'pens': {
      const parts = [part(at(cyl(0.05, 0.045, 0.1, 16), 0, 0.05), p.label), band(0.051, 0.07, 0.05, cell, 16)]; for (let i = 0; i < 8; i++) { const a = i * 0.785, r = i % 2 ? 0.032 : 0.02, k = ['#1f4f9c', '#b3202e', '#1c1c20', '#2f7d4f'][i % 4]; parts.push(part(at(cyl(0.0055, 0.0055, 0.15, 7).rotateX(Math.cos(a) * 0.12).rotateZ(-Math.sin(a) * 0.12), Math.sin(a) * r, 0.13, Math.cos(a) * r), k), part(at(cyl(0.007, 0.007, 0.03, 7), Math.sin(a) * r * 1.35, 0.205, Math.cos(a) * r * 1.35), '#f4f0e4')); } return { aspect: 2, h: 0.22, w: 0.11, d: 0.11, parts };
    }
    case 'colors': {
      const [w, h, d] = [0.16, 0.13, 0.035], parts = [part(at(soft(w, h, d, 0.006), 0, h / 2), '#ffffff', cell, faceUV(w, h))]; ['#d9342b', '#e8842c', '#f0c02e', '#4f9a3a', '#2f86d1', '#5a3fa0', '#8a5a30'].forEach((k, i) => parts.push(part(at(cyl(0.0085, 0.0085, 0.06, 6), -0.063 + i * 0.021, h + 0.02), k), part(at(new THREE.ConeGeometry(0.0085, 0.02, 6), -0.063 + i * 0.021, h + 0.06), '#f0dcb8'), part(at(new THREE.ConeGeometry(0.004, 0.009, 6), -0.063 + i * 0.021, h + 0.067), k))); return { aspect: w / h, h: 0.2, w, d: 0.06, parts };
    }
    case 'pack2': {
      const parts = [part(at(soft(0.24, 0.28, 0.12, 0.045), 0, 0.14), c), part(at(soft(0.19, 0.13, 0.05, 0.02), 0, 0.085, 0.07), new THREE.Color(c).offsetHSL(0, 0, 0.07)), part(at(box(0.19, 0.008, 0.008), 0, 0.15, 0.092), p.label), part(at(new THREE.TorusGeometry(0.035, 0.008, 6, 14, Math.PI), 0, 0.275), p.label), part(at(box(0.1, 0.06, 0.004), 0, 0.085, 0.097), '#ffffff', cell, faceUV(0.1, 0.06, 0.055))]; for (const s of [-1, 1]) parts.push(part(at(soft(0.03, 0.22, 0.02, 0.008), s * 0.06, 0.14, -0.07), p.label)); return { aspect: 1.6, h: 0.31, w: 0.25, d: 0.2, parts };
    }
    case 'flatbox': { const [w, h, d] = [0.2, 0.12, 0.025]; return { aspect: w / h, h, w, d: 0.05, parts: [part(at(soft(w, h, d, 0.008), 0, h / 2), '#ffffff', cell, faceUV(w, h)), part(at(box(w * 1.01, 0.012, d * 1.1), 0, h * 0.94), p.label)] }; }
    case 'ball': {
      const g = new THREE.SphereGeometry(0.11, 36, 20), q = part(g, c), a = q.attributes.color, b = q.attributes.position, k = new THREE.Color(p.two), k2 = new THREE.Color('#1f6f9c'); for (let i = 0; i < a.count; i += 3) { const x = (b.getX(i) + b.getX(i + 1) + b.getX(i + 2)) / 3, z = (b.getZ(i) + b.getZ(i + 1) + b.getZ(i + 2)) / 3, s = Math.floor((Math.atan2(x, z) / 6.2832 + 1) * 6 + 1e-4) % 6; if (s % 2) for (let j = 0; j < 3; j++) (s === 3 ? k2 : k).toArray(a.array, (i + j) * 3); } return { aspect: 1, h: 0.22, w: 0.225, d: 0.225, parts: [q.rotateZ(0.3).translate(0, 0.11, 0)] };
    }
    case 'blocks': {
      const K = ['#d9342b', '#f0c02e', '#2f86d1', '#4f9a3a'], parts = []; for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 0.062, y = i < 3 ? 0.03 : i < 5 ? 0.09 : 0.15, X = i < 3 ? x : i < 5 ? (i - 3.5) * 0.062 : 0; parts.push(part(at(soft(0.058, 0.058, 0.058, 0.007).rotateY((i % 3) * 0.12), X, y), K[i % 4])); } parts.push(part(at(new THREE.CylinderGeometry(0.036, 0.036, 0.055, 3).rotateX(Math.PI / 2).rotateZ(Math.PI), 0, 0.2), K[0])); return { aspect: 1, h: 0.24, w: 0.19, d: 0.09, parts };
    }
    case 'woodcar': {
      const parts = [part(at(soft(0.2, 0.05, 0.09, 0.018), 0, 0.055), c), part(at(soft(0.1, 0.055, 0.08, 0.02), -0.012, 0.1), p.label), part(at(box(0.075, 0.03, 0.084), -0.012, 0.103), '#f6e6c4')]; for (const x of [-0.062, 0.062]) for (const s of [-1, 1]) parts.push(part(at(cyl(0.028, 0.028, 0.016, 16).rotateX(Math.PI / 2), x, 0.028, s * 0.048), '#5b3a1f'), part(at(cyl(0.01, 0.01, 0.02, 10).rotateX(Math.PI / 2), x, 0.028, s * 0.048), '#e2b04a')); return { aspect: 1, h: 0.13, w: 0.21, d: 0.12, parts };
    }
    case 'kite': {
      const parts = []; [[-1, 1, c], [1, 1, p.two], [-1, -1, p.two], [1, -1, c]].forEach(([x, y, k]) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(x * 0.1, 0); s.lineTo(0, y > 0 ? 0.11 : -0.18); s.closePath(); parts.push(part(at(new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false }), 0, 0.24), k)); }); parts.push(part(at(box(0.2, 0.006, 0.01), 0, 0.24, 0.003), '#8a5a30'), part(at(box(0.006, 0.29, 0.01), 0, 0.205, 0.003), '#8a5a30')); for (let i = 0; i < 3; i++) parts.push(part(at(box(0.03, 0.012, 0.004).rotateZ(i % 2 ? 0.5 : -0.5), 0.012 * (i % 2 ? 1 : -1), 0.045 - i * 0.018, 0.006), i % 2 ? c : p.label)); return { aspect: 1, h: 0.36, w: 0.2, d: 0.05, parts: parts.map(q => q.rotateX(-0.12)) };
    }
    case 'top': { return { aspect: 1, h: 0.13, w: 0.11, d: 0.11, parts: [part(lathe([[0, 0], [0.006, 0.012], [0.028, 0.045], [0.05, 0.075], [0.042, 0.098], [0.012, 0.108], [0.01, 0.13], [0, 0.132]], 20), c), part(at(cyl(0.0515, 0.047, 0.01, 20), 0, 0.077), p.two), part(at(cyl(0.041, 0.037, 0.008, 20), 0, 0.058), p.label), part(at(new THREE.ConeGeometry(0.006, 0.016, 8).rotateX(Math.PI), 0, 0.006), '#8d9296')] }; }
    case 'rope': { const parts = []; for (let i = 0; i < 3; i++) parts.push(part(at(new THREE.TorusGeometry(0.055 - i * 0.004, 0.0075, 6, 24).rotateX(1.35), 0, 0.02 + i * 0.013, 0.01), i % 2 ? '#f4ecd8' : c)); for (const s of [-1, 1]) parts.push(part(at(cyl(0.011, 0.014, 0.1, 10).rotateZ(s * 0.35), s * 0.045, 0.075, 0.02), p.label), part(at(ball(0.014, 8, 6), s * 0.062, 0.122, 0.02), '#e2b04a')); return { aspect: 1, h: 0.14, w: 0.15, d: 0.13, parts }; }
    case 'meat': {
      const parts = [part(at(soft(0.31, 0.03, 0.22, 0.012), 0, 0.015), '#f6f4ef'), part(at(box(0.09, 0.004, 0.05), 0.09, 0.066, 0.075).rotateX(0.02), '#fff8e6')];
      if (p.id === 'chicken') parts.push(part(at(ball(1, 12, 8).scale(0.085, 0.05, 0.07), -0.02, 0.06), c), part(at(ball(1, 9, 6).scale(0.05, 0.026, 0.026).rotateY(0.6), 0.075, 0.05, -0.03), c), part(at(ball(1, 9, 6).scale(0.05, 0.026, 0.026).rotateY(-0.5), 0.07, 0.05, 0.035), c));
      else for (let i = 0; i < 3; i++) { parts.push(part(at(soft(0.085, 0.045, 0.16, 0.018), -0.09 + i * 0.088, 0.045), new THREE.Color(c).offsetHSL(0, 0, i * 0.015))); if (p.id === 'lamb') parts.push(part(at(box(0.016, 0.047, 0.15), -0.115 + i * 0.088, 0.046), '#f2dcd0')); }
      return { aspect: 1, h: 0.1, w: 0.31, d: 0.22, parts };
    }
    case 'bread': {
      const loaf = (x, y, z, r) => part(at(ball(1, 12, 8).applyMatrix4(new THREE.Matrix4().makeScale(0.125, 0.036, 0.058)).rotateY(r), x, y, z), '#d99a4e');
      return { aspect: 1.9, h: 0.17, w: 0.26, d: 0.2, parts: [
        part(at(soft(0.25, 0.07, 0.17, 0.02), 0, 0.035), '#ffffff', cell, faceUV(0.25, 0.07)),
        loaf(0, 0.085, -0.045, 0.1), loaf(0.01, 0.085, 0.045, -0.12), loaf(-0.01, 0.13, 0, 0.35) ], aspectFix: 3.5 };
    }
  }
}

// ───────── خەزنەی گشتی ─────────
export const A = { product: {}, thumb: {} };

export function buildAssets() {
  const [cv, g] = canvas(COLS * CW * FINE, ROWS * CH * FINE);
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.scale(FINE, FINE);
  PRODUCTS.forEach((p, i) => {
    const s = shapeOf(p, i + 1);
    drawLabel(g, ((i + 1) % COLS) * CW, Math.floor((i + 1) / COLS) * CH, p, s.aspectFix || s.aspect);
    const geo = merge(s.parts);
    if (s.scale) geo.scale(s.scale, s.scale, s.scale);
    A.product[p.id] = { geo, h: s.h, w: s.w, d: s.d, layer: s.layer || 0 };
  });
  A.atlas?.dispose(); A.atlas = texture(cv);
  A.mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }); A.mat.map = A.atlas;
  if (!A.folk) {                                                          // خەڵک: ڕووناکیی نەرم لە لێوارەکان، وەک فیلمکارتۆن
    A.folk = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
    A.folk.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6);\noutgoingLight += (diffuseColor.rgb * .55 + vec3(.16, .13, .1)) * rim * saturate(normal.y * .5 + .75) * .6;\n#include <opaque_fragment>'); };
  }
  A.outMat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });        // شتەکانی دەرەوە (بەپێی کات تاریک دەبن)
  A.boxGeo = new THREE.BoxGeometry(0.52, 0.36, 0.4).translate(0, 0.18, 0);
  A.boxMat = Object.fromEntries(PRODUCTS.map(p => [p.id, boxMaterials(p)]));
  buildTags(); buildSignMat();
}
function buildSignMat() { A.kilim ??= kilim(12, 2, 64, false); }

/** کارتۆنی بار */
let plain;
function boxMaterials(p) {
  const face = label => {
    const [c, g] = canvas(256, 178);
    g.fillStyle = '#c08a52'; g.fillRect(0, 0, 256, 178);
    g.fillStyle = 'rgba(90,50,15,.13)'; for (let i = 0; i < 178; i += 6) g.fillRect(0, i, 256, 2);
    g.fillStyle = '#e7d3a7'; g.fillRect(0, 0, 256, 18);
    if (label) {
      g.fillStyle = '#fffaf0'; g.fillRect(28, 42, 200, 112);
      g.fillStyle = p.label; g.fillRect(28, 42, 200, 12);
      g.fillStyle = '#3a1d08'; fitText(g, t(p.name), 128, 100, 180, 50);
    }
    return new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.9 });
  };
  plain ??= face(false);
  const f = face(true);
  return [plain, plain, plain, plain, f, f];
}

// ───────── نرخی سەر ڕەفە ─────────
let tagCtx, tagTex;
const TW = 256, TH = 80, TGH = Math.ceil(PRODUCTS.length / 4) * TH;
function buildTags() {
  const [c, g] = canvas(1024, TGH);
  tagCtx = g; tagTex = texture(c);
  A.tagMat ??= new THREE.MeshBasicMaterial(); A.tagMat.map = tagTex; A.tagMat.color.set('#e9e4da');
  A.tagGeo = Object.fromEntries(PRODUCTS.map((p, i) => {
    const geo = new THREE.PlaneGeometry(0.4, 0.125), uv = geo.attributes.uv, x = (i % 4) * TW, y = Math.floor(i / 4) * TH;
    for (let k = 0; k < 4; k++) uv.setXY(k, (x + uv.getX(k) * TW) / 1024, 1 - (y + (1 - uv.getY(k)) * TH) / TGH);
    return [p.id, geo];
  }));
  drawTags();
}
export function drawTags() {
  PRODUCTS.forEach((p, i) => {
    const g = tagCtx, x = (i % 4) * TW, y = Math.floor(i / 4) * TH;
    const off = S.offers.includes(p.id) || isWhite();
    g.fillStyle = off ? '#d8262f' : '#ffd23f'; g.fillRect(x, y, TW, TH);
    g.fillStyle = '#fffdf4'; g.fillRect(x + 4, y + 4, TW - 8, 30);
    g.fillStyle = '#33160c';
    fitText(g, t(p.name), x + TW / 2, y + 20, TW - 20, 25); if (off) g.fillStyle = '#ffffff';
    fitText(g, num(priceNow(p.id)), x + TW / 2, y + 58, TW - 20, 41);
  });
  tagTex.needsUpdate = true;
}

/** وێنەی بچووکی کاڵاکان بۆ مینیۆی کۆمپیوتەر */
export function renderThumbs() {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(128, 128, false);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 5);
  const m = new THREE.Mesh(undefined, A.mat);
  sc.add(m, new THREE.HemisphereLight('#ffffff', '#c9b8a8', 2.6));
  const sun = new THREE.DirectionalLight('#ffffff', 1.6); sun.position.set(1, 2, 3); sc.add(sun);
  for (const p of PRODUCTS) {
    const { geo } = A.product[p.id];
    m.geometry = geo; m.rotation.set(['pile', 'grape', 'disc', 'meat'].includes(p.shape) ? 0.3 : 0, -0.35, 0);
    const s = geo.boundingSphere, dist = s.radius / Math.sin(12 * Math.PI / 180) * 0.98;
    cam.position.set(0, s.center.y + dist * 0.28, dist * 0.96); cam.lookAt(0, s.center.y, 0);
    r.render(sc, cam);
    A.thumb[p.id] = r.domElement.toDataURL('image/png');
  }
  A.mat.needsUpdate = true; r.dispose(); r.forceContextLoss();
}
