// ───────── ڕۆیشتنی خۆکار: دەست لە زەوی بدە و یاریزان خۆی دەچێت ─────────
import * as THREE from '../vendor/three.module.min.js';
import { W, toggleDoor, curb } from './world.js';
import { me, can } from './player.js';

const C = 0.3; let ring = null, stuck = 0, lx = 0, lz = 0, T = 0;
const near = (ok, i, j) => { if (ok(i, j)) return [i, j]; for (let r = 1; r < 8; r++) { let b = null, bd = 1e9; for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) if (Math.max(Math.abs(a), Math.abs(c)) === r && ok(i + a, j + c) && a * a + c * c < bd) { bd = a * a + c * c; b = [i + a, j + c]; } if (b) return b; } return null; };
/** ڕێگا لە شوێنی یاریزانەوە بۆ (x,z) */
export function route(x, z) {
  const far = Math.hypot(x - me.x, z - me.z); if (far > 34) return null; const x0 = Math.min(me.x, x) - 7, z0 = Math.min(me.z, z) - 7, nx = Math.ceil((Math.abs(me.x - x) + 14) / C), nz = Math.ceil((Math.abs(me.z - z) + 14) / C), memo = new Int8Array(nx * nz).fill(-1);
  const ok = (i, j) => { if (i < 0 || j < 0 || i >= nx || j >= nz) return false; const k = j * nx + i; if (memo[k] < 0) memo[k] = can(x0 + i * C, z0 + j * C) ? 1 : 0; return memo[k] === 1; };
  const s = near(ok, Math.round((me.x - x0) / C), Math.round((me.z - z0) / C)), g = near(ok, Math.round((x - x0) / C), Math.round((z - z0) / C)); if (!s || !g) return null;
  const N = nx * nz, G = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), heap = [], h = (i, j) => Math.hypot(i - g[0], j - g[1]); const push = (f, k) => { let i = heap.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  const S0 = s[1] * nx + s[0], E = g[1] * nx + g[0], shut = new Uint8Array(N); G[S0] = 0; push(h(...s), S0); while (heap.length) { const [, k] = pop(); if (shut[k]) continue; shut[k] = 1; if (k === E) break; const i = k % nx, j = (k - i) / nx; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if ((!a && !b) || !ok(i + a, j + b) || (a && b && (!ok(i + a, j) || !ok(i, j + b)))) continue; const q = (j + b) * nx + i + a, c = G[k] + (a && b ? 1.414 : 1); if (c < G[q]) { G[q] = c; from[q] = k; push(c + h(i + a, j + b), q); } } }
  if (!shut[E]) return null; const P = []; for (let k = E; k >= 0; k = from[k]) P.push([x0 + (k % nx) * C, z0 + Math.floor(k / nx) * C]); P.reverse();
  const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.16); for (let i = 1; i < n; i++) if (!can(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }, out = []; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 40); while (j > i + 1 && !clear(P[i], P[j])) j--; out.push(P[j]); i = j; } return out;
}
export function walkTo(x, z) { const p = route(x, z); if (!p?.length) return false; me.path = p; stuck = 0; const e = p.at(-1); if (!ring) { ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.9, depthWrite: false })); W.scene.add(ring); } ring.position.set(e[0], 0.03 + curb(e[1], e[0]), e[1]); return true; }
export const stopWalk = () => { me.path = null; };
/** ئەگەر دەرگایەک لەسەر ڕێگا بوو، خۆی دەکرێتەوە */
export function tickWalk(dt) {
  T += dt; if (ring) { ring.visible = !!me.path; ring.scale.setScalar(1 + Math.sin(T * 6) * 0.13); } if (!me.path) return;
  for (const d of W.doors) if (d.open < 0.5 && Math.hypot(d.x - me.x, d.z - me.z) < 1.5) { const n = me.path[0]; if ((d.x - me.x) * (n[0] - me.x) + (d.z - me.z) * (n[1] - me.z) > 0 && !d.asked) { d.asked = 1; toggleDoor(d); setTimeout(() => { d.asked = 0; }, 2500); } }
  if (Math.hypot(me.x - lx, me.z - lz) < 0.012) { if ((stuck += dt) > 1.6) stopWalk(); } else stuck = 0; lx = me.x; lz = me.z;
}
