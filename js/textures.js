// ───────── ڕووی بەرد، دار، گەچ، کاشی و بەڕەی کوردی (هەمووی بە کۆد دەکێشرێت) ─────────
import * as THREE from '../vendor/three.module.min.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const tex = (c, rep, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8;
  return t;
};
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
function speckle(g, w, h, n, a, r = 1.4) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; g.fillRect(rnd() * w, rnd() * h, rnd() * r + 0.5, rnd() * r + 0.5); } }
const std = (map, bump, k, rough, extra) => new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: k, roughness: rough, vertexColors: true, ...extra });

/** دیواری بەردی زەرد، وەک خانووە کۆنەکانی شارەکانی کوردستان */
function stone() {
  const [c, g] = cv(512, 512), [b, q] = cv(512, 512);
  g.fillStyle = '#8f7a58'; g.fillRect(0, 0, 512, 512); q.fillStyle = '#333'; q.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    const off = rnd() * 60; let x = -off; const first = x;
    while (x < 512 + first + off) {
      const w = Math.min(58 + rnd() * 74, 512 + first - x); if (w < 24) break;
      for (const o of [0, 512, -512]) {
        const X = x + o + 3, Y = r * 64 + 3, L = 66 + rnd() * 13;
        g.fillStyle = hsl(36 + rnd() * 9, 30 + rnd() * 16, L); g.beginPath(); g.roundRect(X, Y, w - 6, 58, 7); g.fill();
        g.fillStyle = 'rgba(255,245,215,.28)'; g.fillRect(X + 4, Y + 2, w - 14, 4); g.fillStyle = 'rgba(70,45,10,.2)'; g.fillRect(X + 4, Y + 51, w - 14, 5);
        q.fillStyle = hsl(0, 0, 66 + rnd() * 22); q.beginPath(); q.roundRect(X, Y, w - 6, 58, 9); q.fill();
      }
      x += w;
    }
  }
  speckle(g, 512, 512, 9000, 0.07, 2.6); speckle(q, 512, 512, 9000, 0.12, 2.6);
  return [c, b];
}
/** بەردی تاشراوی کاڵ: ڕیزی ڕێک بە درزی باریک */
function ashlar() {
  const [c, g] = cv(512, 512), [b, q] = cv(512, 512); g.fillStyle = '#b9a988'; g.fillRect(0, 0, 512, 512); q.fillStyle = '#444'; q.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    const off = (r % 2 ? 58 : 0) + rnd() * 26, ws = []; let sum = 0; while (sum < 512) { let w = 92 + rnd() * 62; if (512 - sum - w < 70) w = 512 - sum; ws.push(w); sum += w; }
    let x = off; for (const w of ws) { const L = 79 + rnd() * 9, H = 36 + rnd() * 8, S = 34 + rnd() * 16; for (const o of [0, -512]) { const X = x + o + 1.2, Y = r * 64 + 1.2; g.fillStyle = hsl(H, S, L); g.fillRect(X, Y, w - 2.4, 61.6); g.fillStyle = 'rgba(255,250,232,.35)'; g.fillRect(X, Y, w - 2.4, 2.2); g.fillStyle = 'rgba(96,72,34,.16)'; g.fillRect(X, Y + 58.6, w - 2.4, 3); q.fillStyle = hsl(0, 0, 70 + rnd() * 16); q.fillRect(X + 1, Y + 1, w - 4.4, 59.6); } x += w; }
  }
  for (let i = 0; i < 26; i++) { const x = rnd() * 512, y = rnd() * 512, r = 16 + rnd() * 46, m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, `rgba(150,112,58,${0.05 + rnd() * 0.07})`); m.addColorStop(1, 'rgba(150,112,58,0)'); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); }
  speckle(g, 512, 512, 7000, 0.045, 2); speckle(q, 512, 512, 7000, 0.09, 2); return [c, b];
}
/** کاشیی سادەی کاڵ بە خاڵی ورد (ماڵ و حەوشە) */
function ceramic() {
  const [c, g] = cv(512, 512), [b, q] = cv(512, 512); g.fillStyle = '#b8ad97'; g.fillRect(0, 0, 512, 512); q.fillStyle = '#555'; q.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = hsl(38 + rnd() * 6, 26 + rnd() * 8, 86 + rnd() * 4); g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 2); q.fillStyle = '#ddd'; q.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
  for (let i = 0; i < 900; i++) { g.fillStyle = ['rgba(150,110,80,.32)', 'rgba(110,100,90,.28)', 'rgba(190,150,110,.35)', 'rgba(255,255,255,.4)'][i % 4]; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 1 + rnd() * 3.4, 0.8 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); } return [c, b];
}
function wood() {
  const [c, g] = cv(512, 512), [b, q] = cv(512, 512);
  for (let p = 0; p < 4; p++) {
    const y0 = p * 128, l = 84 + rnd() * 8;
    g.fillStyle = hsl(30, 26, l); g.fillRect(0, y0, 512, 128); q.fillStyle = '#aaa'; q.fillRect(0, y0, 512, 128);
    for (let i = 0; i < 46; i++) {
      const y = y0 + rnd() * 128, a = 0.05 + rnd() * 0.16, k = Math.floor(rnd() * 3) + 1, m = rnd() * 5, ph = rnd() * 6;
      for (const [G, col] of [[g, `rgba(70,35,8,${a})`], [q, `rgba(0,0,0,${a * 1.7})`]]) { G.strokeStyle = col; G.lineWidth = 0.6 + a * 9; G.beginPath(); for (let x = 0; x <= 512; x += 16) G.lineTo(x, y + Math.sin(x / 512 * Math.PI * 2 * k + ph) * m); G.stroke(); }
    }
    g.fillStyle = 'rgba(40,18,2,.55)'; g.fillRect(0, y0, 512, 2.5); q.fillStyle = '#111'; q.fillRect(0, y0, 512, 4);
  }
  return [c, b];
}
function plaster() {
  const n = 512, [c, g] = cv(n, n), [b, q] = cv(n, n), I = g.createImageData(n, n), J = q.createImageData(n, n), L = [4, 9, 23, 64].map(f => Float32Array.from({ length: f * f }, rnd));
  const lat = (k, f, x, y) => { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const G = (a, d) => L[k][((a % f + f) % f) + ((d % f + f) % f) * f]; return (G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, a = lat(0, 4, u, v), d = lat(1, 9, u, v), e = lat(2, 23, u, v), h = lat(3, 64, u, v), t = 0.93 + (a * 0.45 + d * 0.35 + e * 0.2 - 0.5) * 0.12 + (h - 0.5) * 0.02, k = (y * n + x) * 4, m = 110 + d * 60 + e * 55 + h * 30; I.data[k] = 252 * t; I.data[k + 1] = 246 * t; I.data[k + 2] = 235 * t; J.data[k] = J.data[k + 1] = J.data[k + 2] = m; I.data[k + 3] = J.data[k + 3] = 255; }
  g.putImageData(I, 0, 0); q.putImageData(J, 0, 0); speckle(g, n, n, 2600, 0.03); return [c, b];
}
/** کاشیی زەوی بە نەخشی ئەستێرەی هەشت پەڕ */
function tiles() {
  const [c, g] = cv(512, 512), [b, q] = cv(512, 512);
  q.fillStyle = '#bbb'; q.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = i * 256, y = j * 256;
    g.fillStyle = (i + j) % 2 ? '#e7d6b6' : '#ecdfc4'; g.fillRect(x, y, 256, 256);
    g.save(); g.translate(x + 128, y + 128);
    const star = (r, col) => { g.fillStyle = col; for (const a of [0, Math.PI / 4]) { g.save(); g.rotate(a); g.fillRect(-r, -r, r * 2, r * 2); g.restore(); } };
    star(62, '#a5452f'); star(50, '#ecdfc4'); star(36, '#1f6f78'); star(17, '#e2b04a'); g.restore();
    g.fillStyle = '#1f6f78'; for (const [a, d] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { g.beginPath(); g.moveTo(x + a, y + d - 40); g.lineTo(x + a + 40, y + d); g.lineTo(x + a, y + d + 40); g.lineTo(x + a - 40, y + d); g.save(); g.clip(); g.fillRect(x, y, 256, 256); g.restore(); }
    g.strokeStyle = 'rgba(80,55,25,.55)'; g.lineWidth = 4; g.strokeRect(x, y, 256, 256); q.strokeStyle = '#333'; q.lineWidth = 6; q.strokeRect(x, y, 256, 256);
  }
  speckle(g, 512, 512, 7000, 0.05, 2.2);
  return [c, b];
}
function paving() {
  const [c, g] = cv(512, 512); g.fillStyle = '#8d8273'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 6; r++) for (let k = -1; k < 5; k++) { const w = 512 / 4, h = 512 / 6; for (const o of [0]) { const x = k * w + (r % 2) * w / 2 + o; const l = 65 + ((k * 7 + r * 13 + 70) % 11); g.fillStyle = hsl(34, 16, k === 4 || k === -1 ? 70 : l); g.beginPath(); g.roundRect(x + 2, r * h + 2, w - 4, h - 4, 5); g.fill(); } }
  speckle(g, 512, 512, 9000, 0.06, 2.4); return [c, c];
}
function asphalt() { const [c, g] = cv(256, 256); g.fillStyle = '#74757a'; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, 6500, 0.07, 2.2); return [c, c]; }

/** بەڕەی کوردی */
export function kilim(cols, rows, unit = 64, border = true) {
  const w = cols * unit, h = rows * unit, [c, g] = cv(w, h), R = '#a3202e', N = '#1d2b4f', C = '#f1e2c2', G = '#1f6b58', O = '#dd8a2c';
  g.fillStyle = R; g.fillRect(0, 0, w, h);
  const st = unit / 8, dia = (x, y, r, col) => { g.fillStyle = col; for (let k = -r; k <= r; k++) g.fillRect(x - (r - Math.abs(k) + 0.5) * st, y + (k - 0.5) * st, (2 * (r - Math.abs(k)) + 1) * st, st + 0.5); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = (i + 0.5) * unit, y = (j + 0.5) * unit, a = (i + j) % 2;
    dia(x, y, 4, a ? N : C); dia(x, y, 3, a ? O : G); dia(x, y, 2, a ? C : R); dia(x, y, 1, a ? G : O); dia(x, y, 0, C);
  }
  if (border) { const t = unit * 0.42; g.fillStyle = N; g.fillRect(0, 0, w, t); g.fillRect(0, h - t, w, t); g.fillRect(0, 0, t, h); g.fillRect(w - t, 0, t, h); g.fillStyle = C; for (let x = 0; x < w; x += t) { for (const y of [t * 0.3, h - t * 0.7]) g.fillRect(x + t * 0.3, y, t * 0.42, t * 0.42); } for (let y = 0; y < h; y += t) for (const x of [t * 0.3, w - t * 0.7]) g.fillRect(x, y + t * 0.3, t * 0.42, t * 0.42); }
  g.fillStyle = 'rgba(0,0,0,.09)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
  return c;
}
export const kilimTexture = (cols, rows, border) => { const t = tex(kilim(cols, rows, 64, border), [1, 1]); return t; };

export const T = {};
export function buildTextures() {
  const mk = (fn, rep, k, rough, extra) => { const [c, b] = fn(); return std(tex(c, rep), tex(b, rep, false), k, rough, extra); };
  T.stone = mk(stone, [0.42, 0.42], 2.2, 0.95);
  T.stoneOut = T.stone.clone();
  T.ashlar = mk(ashlar, [0.345, 0.345], 1.1, 0.92);
  T.wood = mk(wood, [0.8, 0.8], 0.9, 0.62);
  T.plaster = mk(plaster, [0.32, 0.32], 1.1, 0.95);
  T.plasterOut = T.plaster.clone(); T.city = T.ashlar.clone();
  T.tile = mk(ceramic, [0.5, 0.5], 0.4, 0.4); T.tileOut = T.tile.clone();
  T.floor = mk(tiles, [0.62, 0.62], 0.6, 0.42);
  T.pave = mk(paving, [0.4, 0.4], 1, 0.95);
  T.road = mk(asphalt, [0.5, 0.5], 0.6, 0.98);
}
/** ڕەنگ + UV بە مەتر بۆ ماددە نەخشدارەکان */
export function tint(geo, color, world = true) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, c = new THREE.Color(color), col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2);
  g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3());
  for (let i = 0; i < p.count; i++) {
    c.toArray(col, i * 3); if (!world) continue;
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let a, b, sa, sb;
    if (ax > ay && ax > az) { a = p.getZ(i); b = p.getY(i); sa = s.z; sb = s.y; } else if (ay > az) { a = p.getX(i); b = p.getZ(i); sa = s.x; sb = s.z; } else { a = p.getX(i); b = p.getY(i); sa = s.x; sb = s.y; }
    if (world === 'grain' && sb > sa) [a, b] = [b, a];                  // ڕیشاڵی دار بە درێژی
    uv[i * 2] = a; uv[i * 2 + 1] = b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (world) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
/** ڕووناکیی ژینگە بۆ درەوشانەوەی ڕاستەقینە */
export function environment(renderer) {
  const s = new THREE.Scene(), add = (g, c, x, y, z) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  add(new THREE.BoxGeometry(12, 7, 12), '#b9a88c', 0, 0, 0); add(new THREE.PlaneGeometry(12, 12).rotateX(Math.PI / 2), '#e9dcc4', 0, 3.4, 0); add(new THREE.PlaneGeometry(12, 12).rotateX(Math.PI / 2), '#7d6247', 0, -3.4, 0);
  for (const x of [-3, 0, 3]) add(new THREE.BoxGeometry(1.2, 0.1, 6), new THREE.Color(6, 5.4, 4.4), x, 3, 0);
  add(new THREE.PlaneGeometry(7, 4), new THREE.Color(2.6, 3, 3.6), 0, 0.4, 5.8);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.035).texture; pm.dispose(); return t;
}
