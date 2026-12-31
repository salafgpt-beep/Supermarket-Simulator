// ───────── سووککردن بۆ مۆبایل: ئەوەی زۆر بچووک یان زۆر دوورە نایکێشێت ─────────
// لە layers بەکاردێت نەک visible، چونکە بەشەکانی تر خۆیان visible دەگۆڕن.
import * as THREE from '../vendor/three.module.min.js';
import { tier, phone, Q } from './look.js';
import { W } from './world.js';
import { thin } from './lod.js';

const c = new THREE.Vector3(), SET = [[0.032, 53], [0.021, 95], [0.013, 150]];      // [بچووکترین گۆشە، دوورترین مەودا]
let list = [], at = 0, age = 9, on = false, last = -1;
const sphere = o => { if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); return o.boundingSphere; } if (o.isSkinnedMesh) return o.boundingSphere || (o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)); const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere; };
const skip = o => !o.isMesh || o.renderOrder === -1 || o.material?.isShaderMaterial || o.material?.visible === false || (o.isInstancedMesh && !o.userData.still);
function collect(scene) { list = []; scene.traverseVisible(o => { if (!skip(o)) list.push(o); }); }
/** کەلوپەلی ناو ژوورەکان: قورسن و لە دوورەوە نابینرێن */
const BX = new THREE.Box3(), indoor = o => { const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position?.count || 0) / 3; if (n < 4000 || o.isSkinnedMesh || o.isInstancedMesh) return 0; if (!g.boundingBox) g.computeBoundingBox(); BX.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const h = BX.max.y - BX.min.y, z = (BX.min.z + BX.max.z) / 2; return BX.max.y < 4.3 && (z < -1.5 || (h > 2.6 && z > 12)) ? 1 : 0; };
/** ژوورەکان: ١ ناو دووکان (نهۆمی خوارەوە)، ٢ دەرەوە و پشت دیوارەکان، ٠ هیچیان. شێوەی جێگیر تەنها جارێک دەپێورێت */
const room = o => {
  const k = W.hw + W.D * 100; if (o.userData.rk === k) return o.userData.rm; o.userData.rk = k; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); BX.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const H = W.CEIL || 4.3;
  return o.userData.rm = BX.min.x > -W.hw - 0.35 && BX.max.x < W.hw + 0.35 && BX.min.z > -W.D - 0.4 && BX.max.z < 0.2 && BX.max.y < H + 0.4 && BX.min.y > -0.6 ? 1 : BX.min.x > W.hw + 0.2 && BX.max.x < W.hw + 6.5 && BX.max.z < -0.3 && BX.min.z > -5.6 && BX.max.y < 3.2 ? 3 : BX.max.z < -0.4 && (BX.max.x < -W.hw + 0.1 || BX.min.x > W.hw + 8 || BX.max.z < -W.D - 0.1) ? 2 : 0;
};
/** دوورییەکی ڕاست تا قوتووی شتەکە، و شێوەی سووک بۆی ئەگەر دوور بوو */
let made = 0; const dead = (a, b) => { const f = () => { a.removeEventListener('dispose', f); b.removeEventListener('dispose', f); a.dispose(); b.dispose(); }; a.addEventListener('dispose', f); b.addEventListener('dispose', f); };
function detail(o, p, t) {
  const u = o.userData; if (u.lo === 0) return; const hi = u.hi || o.geometry, m = o.material;
  if (u.lo === undefined || (o.geometry !== u.hi && o.geometry !== u.lo && u.lo)) { u.lo = null; u.hi = o.geometry; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; if (n < 1500 || !m.vertexColors || m.map || m.transparent || o.parent === W.near || o === W.near || o.geometry.groups.length || o.geometry.userData.o) { u.lo = 0; return; } }
  if (!hi.boundingBox) hi.computeBoundingBox(); BX.copy(hi.boundingBox).applyMatrix4(o.matrixWorld); const d = BX.distanceToPoint(p), on2 = o.geometry === u.lo, want = d > (t ? 14 : 7.5) * (on2 ? 0.9 : 1);
  if (want && !u.lo) { if (made) return; made = 1; u.lo = thin(hi, 0.04) || 0; if (u.lo && u.lo.index.count > (hi.index ? hi.index.count : hi.attributes.position.count) * 0.8) { u.lo.dispose(); u.lo = 0; } if (!u.lo) return; dead(hi, u.lo); } if (want !== on2) o.geometry = want ? u.lo : hi;
}
const show = o => { if (!o.layers.mask) o.layers.mask = 1; };
/** دوای گۆڕینی شوێن یان دیمەن: یەکسەر هەمووی سەرلەنوێ دەپێورێت */
export const recull = () => { age = 9; last = -1; };
/** پێش گرتنی وێنە: هەموو شتێک دەردەکەوێتەوە */
export const uncull = scene => { if (on) scene.traverse(o => { if (o.isMesh) show(o); }); recull(); };
export function cull(dt, scene, camera, stage) {
  const need = phone, eco = Q.eco; if (!need) { if (on) { scene.traverse(o => { if (o.isMesh) show(o); }); on = false; } return; } on = true; const t = tier(), [k0, far0] = SET[t], k = k0 * (t || stage ? 1 : [1.15, 1.5, 1.9][eco]), far = stage ? 220 : t ? far0 : far0 * [1, 0.84, 0.68][eco], all = last !== t || age >= 9; last = t; if ((age += dt) > 1.6) { age = 0; collect(scene); at = 0; }
  const pp = camera.position, HW = W.hw, H = W.CEIL || 4.3, inX = Math.abs(pp.x) < HW, inZ = pp.z < -0.2 && pp.z > -W.D, A = inX && inZ && pp.y < H + 0.2 && pp.y > -0.5, B = inX && inZ && pp.y >= H + 0.2, st = W.stair, hole = B && st && Math.hypot(pp.x - st.x, pp.z - (st.zt + 1)) < 4.2;
  const front = !A && !B && pp.y > -1 && pp.z > -1 && Math.abs(pp.x) < HW + 3 + Math.max(0, pp.z) * 1.5 && pp.z < [17, 22, 32][t] - eco * 2, seeShop = stage || A || hole || front, back = !stage && (A || B) && pp.z < -0.6;
  made = age === 0 ? 1 : 0; const p = camera.position, n = all ? list.length : Math.min(list.length, Math.ceil(list.length / 9)); for (let i = 0; i < n; i++) {
    const o = list[at = (at + 1) % (list.length || 1)]; if (!o) break; const s = sphere(o), e = o.matrixWorld.elements; if (!s || !(s.radius > 0)) continue; const r = s.radius * Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10])); if (r > 45) { show(o); continue; }
    c.copy(s.center).applyMatrix4(o.matrixWorld); const d = c.distanceTo(p), off = o.layers.mask === 0, m = off ? 0.9 : 1.05;      // کەمێک جیاواز بۆ دەرکەوتن و ونبوون، تا نەچرپێت
    if (!stage && W.hw) {
      if (o.isSkinnedMesh) { const x = e[12], z = e[14], y = e[13], In = Math.abs(x) < HW && z < -0.3 && z > -W.D && y > -1; if ((In && y < 3 && !seeShop) || (In && front && z < -5 && d > 11) || (back && !In && (z < -0.3 || d > 15)) || (tier() === 0 && d > [27, 22, 18][eco])) { o.layers.mask = 0; continue; } }
      else if (!o.isInstancedMesh) { const q = room(o); if (q === 3 && Math.hypot(pp.x - W.room.cx, pp.z + 2.5) > 8.5) { o.layers.mask = 0; continue; } if ((q === 1 && !seeShop) || (q === 2 && back)) { o.layers.mask = 0; continue; } }
    }
    if (!stage && (o.userData.inn ??= indoor(o)) && d - r > [14, 22, 34][t]) { o.layers.mask = 0; continue; } if (d - r < far * m) detail(o, p, t); o.layers.mask = d - r < 4 || (r / d > k / m && d - r < far * m) ? 1 : 0;
  }
}
