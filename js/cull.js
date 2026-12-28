// ───────── سووککردن بۆ مۆبایل: ئەوەی زۆر بچووک یان زۆر دوورە نایکێشێت ─────────
// لە layers بەکاردێت نەک visible، چونکە بەشەکانی تر خۆیان visible دەگۆڕن.
import * as THREE from '../vendor/three.module.min.js';
import { tier, phone } from './look.js';

const c = new THREE.Vector3(), SET = [[0.032, 53], [0.021, 95], [0.013, 150]];      // [بچووکترین گۆشە، دوورترین مەودا]
let list = [], at = 0, age = 9, on = false, last = -1;
const sphere = o => { if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); return o.boundingSphere; } if (o.isSkinnedMesh) return o.boundingSphere || (o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)); const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere; };
const skip = o => !o.isMesh || o.renderOrder === -1 || o.material?.isShaderMaterial || o.material?.visible === false || (o.isInstancedMesh && !o.userData.still);
function collect(scene) { list = []; scene.traverseVisible(o => { if (!skip(o)) list.push(o); }); }
/** کەلوپەلی ناو ژوورەکان: قورسن و لە دوورەوە نابینرێن */
const BX = new THREE.Box3(), indoor = o => { const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position?.count || 0) / 3; if (n < 4000 || o.isSkinnedMesh || o.isInstancedMesh) return 0; if (!g.boundingBox) g.computeBoundingBox(); BX.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const h = BX.max.y - BX.min.y, z = (BX.min.z + BX.max.z) / 2; return BX.max.y < 4.3 && (z < -1.5 || (h > 2.6 && z > 12)) ? 1 : 0; };
const show = o => { if (!o.layers.mask) o.layers.mask = 1; };
/** دوای گۆڕینی شوێن یان دیمەن: یەکسەر هەمووی سەرلەنوێ دەپێورێت */
export const recull = () => { age = 9; last = -1; };
/** پێش گرتنی وێنە: هەموو شتێک دەردەکەوێتەوە */
export const uncull = scene => { if (on) scene.traverse(o => { if (o.isMesh) show(o); }); recull(); };
export function cull(dt, scene, camera, stage) {
  const need = phone; if (!need) { if (on) { scene.traverse(o => { if (o.isMesh) show(o); }); on = false; } return; } on = true; const t = tier(), [k, far0] = SET[t], far = stage ? 220 : far0, all = last !== t || age >= 9; last = t; if ((age += dt) > 1.6) { age = 0; collect(scene); at = 0; }
  const p = camera.position, n = all ? list.length : Math.min(list.length, Math.ceil(list.length / 9)); for (let i = 0; i < n; i++) {
    const o = list[at = (at + 1) % (list.length || 1)]; if (!o) break; const s = sphere(o), e = o.matrixWorld.elements; if (!s || !(s.radius > 0)) continue; const r = s.radius * Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10])); if (r > 45) { show(o); continue; }
    c.copy(s.center).applyMatrix4(o.matrixWorld); const d = c.distanceTo(p), off = o.layers.mask === 0, m = off ? 0.9 : 1.05;      // کەمێک جیاواز بۆ دەرکەوتن و ونبوون، تا نەچرپێت
    if (!stage && (o.userData.inn ??= indoor(o)) && d - r > [14, 22, 34][t]) { o.layers.mask = 0; continue; } o.layers.mask = d - r < 4 || (r / d > k / m && d - r < far * m) ? 1 : 0;
  }
}
