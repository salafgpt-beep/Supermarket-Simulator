// ───────── شانۆ: شوێنێکی جیا بۆ یارییە بچووکەکان ─────────
import * as THREE from '../vendor/three.module.min.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft } from './assets.js';
import { T, tint, kilimTexture } from './textures.js';
import { t } from './i18n.js';
import { W, mesh, kit } from './world.js';
import { camera } from './player.js';

export const $ = id => document.getElementById(id);
let on = null;
export const staging = () => on;
/** هەموو جیهانەکە دەشارێتەوە و تەنها ئاسمان و ڕووناکی دەهێڵێتەوە */
export function openStage(o) {
  const g = new THREE.Group(), hidden = W.scene.children.filter(q => q.visible && !q.isLight && q !== camera && q.renderOrder !== -1 && q.type !== 'Object3D'); hidden.forEach(q => { q.visible = false; });
  W.scene.add(g); on = { g, hidden, T: 0, hour: 11 * 60, ...o }; const e = $('stage'); e.hidden = false; e.innerHTML = `<div class="top"><b></b><span></span></div><em></em><div class="btns"></div>`; return on;
}
export function closeStage() { if (!on) return; const s = on; on = null; W.scene.remove(s.g); s.g.traverse(o => { if (o.isMesh && !o.userData.keep) o.geometry.dispose(); }); s.hidden.forEach(o => { o.visible = true; }); const e = $('stage'); e.hidden = true; e.innerHTML = ''; }
export function tickStage(dt) { if (!on) return; on.T += dt; on.tick?.(dt); }
export const title = (a, b = '') => { const e = $('stage'); e.querySelector('.top b').textContent = a; e.querySelector('.top span').textContent = b; };
let msgT = 0; export const message = (s, ms = 1500, ar) => { const e = $('stage').querySelector('em'); if (!e) return; e.className = ar ? 'ar' : ''; e.textContent = s; clearTimeout(msgT); if (ms) msgT = setTimeout(() => { e.textContent = ''; }, ms); };
/** دوگمەکان: [ناو، دەستپێکردن، بەردان] */
export function buttons(list) {
  const e = $('stage').querySelector('.btns'); e.innerHTML = list.map(([l, , , c], i) => `<button data-n="${i}" class="${c || ''}">${l}</button>`).join('');
  e.querySelectorAll('button').forEach((b, i) => { const [, dn, up] = list[i]; b.onpointerdown = ev => { ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch { /* */ } dn?.(); }; b.onpointerup = b.onpointercancel = () => up?.(); });
}
export const look = (px, py, pz, x, y, z) => { camera.position.set(px, py, pz); camera.up.set(0, 1, 0); camera.lookAt(x, y, z); };
export const put = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); on.g.add(o); return o; };
export const flat = (w, d, m, c, y = 0, x = 0, z = 0) => put(mesh(tint(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), c), m, false), x, y, z);
export { A, T, THREE, part, merge, at, box, cyl, ball, lathe, soft, tint, kilimTexture, mesh, kit, t };
