// ───────── ڕێگادۆزینەوە (A*) بەناو دووکاندا، بۆیە ڕەفەکان لە هەر شوێنێک دابنرێن کڕیار ڕێگای خۆی دەدۆزێتەوە ─────────
const C = 0.25, PAD = 0.23;
let x0, z0, nx, nz, blocked; const GR = []; const use = k => { const g = GR[k]; if (!g) return false; ({ x0, z0, nx, nz, blocked } = g); return true; };
/** پلیکانەکە: {x, zf خوارەوە، zt سەرەوە، y} یان null */
let stair = null; export const setStair = s => { stair = s; };

export function buildNav(left, right, depth, colliders, fl = 0) {
  x0 = left; z0 = -depth; nx = Math.ceil((right - left) / C); nz = Math.ceil(depth / C);
  blocked = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + 0.5) * C, z = z0 + (j + 0.5) * C;
    if (colliders.some(c => x > c.x0 - PAD && x < c.x1 + PAD && z > c.z0 - PAD && z < c.z1 + PAD)) blocked[j * nx + i] = 1;
  }
  GR[fl] = { x0, z0, nx, nz, blocked };
}
const cell = (x, z) => [Math.max(0, Math.min(nx - 1, Math.floor((x - x0) / C))), Math.max(0, Math.min(nz - 1, Math.floor((z - z0) / C)))];
function nearest([i, j]) {
  if (!blocked[j * nx + i]) return j * nx + i;
  for (let r = 1; r < 9; r++) { let best = -1, bd = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= nx || q >= nz || blocked[q * nx + p]) continue; const d = a * a + b * b; if (d < bd) { bd = d; best = q * nx + p; } } if (best >= 0) return best; }
  return -1;
}
const px = k => [x0 + (k % nx + 0.5) * C, z0 + (Math.floor(k / nx) + 0.5) * C];

/** ڕێگا لە a بۆ b؛ ئەگەر ڕێگا نەبوو null. خانەی سێیەم نهۆمە: ٠ خوارەوە، ١ سەرەوە */
export function findPath(a, b) {
  const fa = a[2] ? 1 : 0, fb = b[2] ? 1 : 0; a = [a[0], a[1]]; b = [b[0], b[1]];      // خانەی سێیەم لە ڕێگاکەدا بەرزییە، نەک ژمارەی نهۆم
  if (!fa && !fb) return ground(a, b); if (!stair || !GR[1]) return null; const { x, zf, zt, y } = stair, foot = [x, zf + 0.35], top = [x, zt - 0.45];
  if (fa && fb) { use(1); return inside(a, b); } if (fb) { const p = ground(a, foot); if (!p) return null; use(1); const q = inside(top, b); return q && [...p, [x, zf, 0], [x, zt, y], top, ...q]; }
  use(1); const p = inside(a, top); if (!p) return null; const q = ground(foot, b); return q && [...p, [x, zt, y], [x, zf, 0], foot, ...q];
}
function ground(a, b) {
  use(0);
  const oa = a[1] > 0.3, ob = b[1] > 0.3, IN = [-2, -0.7]; if (!oa && !ob) return inside(a, b);      // ڕەفەکانی بەردەم دووکان لە دەرگاکەوە
  if (oa && ob) return [[a[0], 1.75], [b[0], 1.75], b]; if (ob) { const p = inside(a, IN); return p && [...p, [-2, 1.75], [b[0], 1.75], b]; }
  const p = inside(IN, b); return p && [[a[0], 1.75], [-2, 1.75], IN, ...p];
}
function inside(a, b) {
  const s = nearest(cell(...a)), t = nearest(cell(...b));
  if (s < 0 || t < 0) return null;
  const N = nx * nz, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), heap = [], ti = t % nx, tj = Math.floor(t / nx);
  const h = k => { const dx = Math.abs(k % nx - ti), dy = Math.abs(Math.floor(k / nx) - tj); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  const push = (k, f) => { let i = heap.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i, a1 = 2 * i + 1, b1 = a1 + 1; if (a1 < heap.length && heap[a1][0] < heap[m][0]) m = a1; if (b1 < heap.length && heap[b1][0] < heap[m][0]) m = b1; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
  g[s] = 0; push(s, h(s));
  while (heap.length) {
    const k = pop(); if (done[k]) continue; done[k] = 1; if (k === t) break;
    const i = k % nx, j = Math.floor(k / nx);
    for (let b1 = -1; b1 < 2; b1++) for (let a1 = -1; a1 < 2; a1++) {
      if (!a1 && !b1) continue; const p = i + a1, q = j + b1; if (p < 0 || q < 0 || p >= nx || q >= nz) continue;
      const n = q * nx + p; if (blocked[n] || done[n] || (a1 && b1 && (blocked[j * nx + p] || blocked[q * nx + i]))) continue;
      const c = g[k] + (a1 && b1 ? 1.414 : 1); if (c < g[n]) { g[n] = c; from[n] = k; push(n, c + h(n)); }
    }
  }
  if (!done[t]) return null;
  const pts = []; for (let k = t; k >= 0; k = from[k]) pts.push(px(k)); pts.reverse();
  const out = []; let i = 0;                                            // ڕاستکردنەوەی ڕێگاکە
  while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 40); while (j > i + 1 && !clear(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
  if (!out.length) out.push(pts[0]);
  if (!blocked[cell(...b)[1] * nx + cell(...b)[0]]) out[out.length - 1] = b;
  return out;
}
function clear(a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.1);
  for (let i = 1; i < n; i++) { const [x, y] = cell(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if (blocked[y * nx + x]) return false; }
  return true;
}
