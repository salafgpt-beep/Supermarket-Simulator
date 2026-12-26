// ───────── ستۆدیۆی ڤیدیۆ: کامێرای ئازاد، دیمەنی خۆکار، شاردنەوەی دوگمەکان و وێنە ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S } from './state.js';
import { t } from './i18n.js';
import { clock, clamp } from './data.js';
import { W } from './world.js';
import { camera, me, axes } from './player.js';
import { eye } from './people.js';
import { ui } from './ui.js';

const $ = id => document.getElementById(id);
export const cam = { on: false, x: 0, y: 2, z: 8, vx: 0, vy: 0, vz: 0, path: '', T: 0, hour: null, zoom: 1, slow: 0, up: 0 };
let hooks = {}, keep = null, hideT = 0;
export const setStudioHooks = h => { hooks = h; };
const PATHS = { '': 'ئازاد', intro: 'دیمەنی سەرەتا', front: 'دەوری دووکان', enter: 'چوونەژوورەوە', aisle: 'ناو دووکان', street: 'درێژایی شەقام', sky: 'لە ئاسمانەوە' };
const SKYS = { '': 'کەشی ئێستا', clear: 'سامال', rain: 'باران', snow: 'بەفر' };

export function openStudio() {
  keep = { yaw: me.yaw, pitch: me.pitch, weather: S.weather, fov: camera.fov }; Object.assign(cam, { on: true, x: me.x, y: 1.9, z: me.z, vx: 0, vy: 0, vz: 0, path: '', T: 0, hour: null, zoom: 1, up: 0, sky: '' }); if (Math.abs(me.x) < W.hw && me.z < 0.5) Object.assign(cam, { x: -2, y: 2.6, z: 8.5 }), me.yaw = 0, me.pitch = -0.02;
  hooks.enter(); bar(true);
}
export function closeStudio() { if (!cam.on) return; cam.on = false; S.weather = keep.weather; me.yaw = keep.yaw; me.pitch = keep.pitch; bar(false); hooks.leave(); }
/** دەست لە شاشە بدە: دوگمەکان دەردەکەون یان دەشاردرێنەوە */
export function toggleBar() { if (cam.intro) return endIntro(); const e = $('cam'); e.classList.toggle('gone'); }
function bar(on) {
  const e = $('cam'); e.hidden = !on; e.className = ''; if (!on) { e.innerHTML = ''; return; }
  e.innerHTML = `<div class="side"><button data-up="1" aria-label="${t('سەرەوە')}">▲</button><button data-up="-1" aria-label="${t('خوارەوە')}">▼</button></div>
  <div class="tray"><div class="paths">${Object.entries(PATHS).map(([k, v]) => `<button data-path="${k}" aria-pressed="${cam.path === k}">${t(v)}</button>`).join('')}</div>
  <div class="dials"><label><span>${t('کات')} <b id="cam-h"></b></span><input type="range" min="300" max="1380" step="10" data-dial="hour"></label><label><span>${t('نزیککردنەوە')}</span><input type="range" min="0.6" max="3" step="0.05" value="1" data-dial="zoom"></label><button data-sky>${t(SKYS[cam.sky || ''])}</button><button data-slow aria-pressed="${!!cam.slow}">${t('هێواش')}</button></div>
  <div class="last">${window === window.top ? `<button data-photo>${t('وێنە بگرە')}</button>` : ''}<button class="go" data-gone>${t('شاردنەوە')}</button><button data-out>${t('کۆتایی')}</button></div></div>`;
  const h = e.querySelector('[data-dial=hour]'); h.value = S.time; $('cam-h').textContent = clock(S.time);
  e.oninput = ev => { const k = ev.target.dataset.dial; cam[k] = +ev.target.value; if (k === 'hour') { $('cam-h').textContent = clock(cam.hour); } };
  e.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset; if ('path' in d) { cam.path = d.path; cam.T = 0; if (!d.path) free(); e.querySelectorAll('[data-path]').forEach(q => q.setAttribute('aria-pressed', q === b)); } else if ('sky' in d) { const k = Object.keys(SKYS); cam.sky = k[(k.indexOf(cam.sky || '') + 1) % k.length]; S.weather = cam.sky || keep.weather; b.textContent = t(SKYS[cam.sky]); } else if ('slow' in d) { cam.slow = cam.slow ? 0 : 1; b.setAttribute('aria-pressed', !!cam.slow); } else if ('photo' in d) hooks.photo(); else if ('gone' in d) { toggleBar(); } else if ('out' in d) closeStudio(); };
  e.querySelectorAll('[data-up]').forEach(b => { b.onpointerdown = ev => { ev.preventDefault(); cam.up = +b.dataset.up; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { cam.up = 0; }; });
}
/** کە لە دیمەنی خۆکارەوە دەگەڕێیتەوە بۆ ئازاد، لە هەمان شوێنەوە بەردەوام دەبیت */
function free() { cam.x = camera.position.x; cam.y = camera.position.y; cam.z = camera.position.z; const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); me.yaw = e.y; me.pitch = e.x; cam.vx = cam.vy = cam.vz = 0; }
// ───── دیمەنی سەرەتا: هێواش لە ئاسمانەوە تا بەردەم دەرگا ─────
const INTRO = 15.5;
export function openIntro(done) {
  keep = { yaw: me.yaw, pitch: me.pitch, weather: S.weather, fov: camera.fov }; Object.assign(cam, { on: true, path: 'intro', T: 0, hour: null, zoom: 1, slow: 0, up: 0, intro: 1, done }); hooks.enter(); const e = $('cine'); e.hidden = false; e.className = ''; e.innerHTML = `<i></i><div><b>${esc(S.name)}</b>${S.channel ? `<span>${esc(S.channel)}</span>` : ''}</div><i></i><button>${t('بچۆ ژوورەوە')}</button>`; void e.offsetWidth; e.className = 'on'; t0 = performance.now();
  // لە هەر شوێنێکەوە، بە لێدان یان ڕاگرتن، یەکسەر دەچێتە ژوورەوە
  for (const k of ['pointerdown', 'touchstart', 'click']) e.addEventListener(k, skip, { passive: false });
}
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let t0 = 0; const skip = ev => { ev.preventDefault?.(); ev.stopPropagation(); endIntro(); };
function endIntro() { if (!cam.intro) return; cam.intro = 0; const e = $('cine'); e.className = ''; for (const k of ['pointerdown', 'touchstart', 'click']) e.removeEventListener(k, skip); setTimeout(() => { e.hidden = true; }, 650); const f = cam.done; closeStudio(); f?.(); }
const ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, P = new THREE.Vector3(), L = new THREE.Vector3();
const MOVES = {
  intro: T => { const k = Math.min(1, T / INTRO), D = W.D; if (k < 0.42) { const q = ease(k / 0.42); P.set(mix(-26, -11, q), mix(15, 5.2, q), mix(27, 15, q)); L.set(mix(-2, -0.5, q), mix(1.5, 2.6, q), mix(-3, 0, q)); } else if (k < 0.76) { const q = ease((k - 0.42) / 0.34); P.set(mix(-11, 3.6, q), mix(5.2, 2.9, q), mix(15, 8.6, q)); L.set(mix(-0.5, 0, q), mix(2.6, 3.05, q), 0); } else { const q = ease((k - 0.76) / 0.24); P.set(mix(3.6, -2, q), mix(2.9, 1.72, q), mix(8.6, 2.6, q)); L.set(mix(0, -2, q), mix(3.05, 1.6, q), mix(0, -D * 0.6, q)); } },
  front: T => { const a = Math.sin(T * 0.13) * 0.53; P.set(Math.sin(a) * 15, 3.3 + Math.sin(T * 0.21) * 1.1, 1.5 + Math.cos(a) * 11.5); L.set(Math.sin(a) * 1.5, 2.3, -0.5); },
  enter: T => { const k = (T % 17) / 17, D = W.D; if (k < 0.45) { const q = ease(k / 0.45); P.set(mix(5.5, -2, q), mix(3.6, 1.75, q), mix(12.5, 1.9, q)); L.set(mix(0.5, -2, q), mix(2.6, 1.6, q), -2); } else { const q = ease((k - 0.45) / 0.55); P.set(mix(-2, W.hw > 6 ? 0 : -0.7, q), mix(1.75, 2.15, q), mix(1.9, -D * 0.62, q)); L.set(mix(-2, -0.4, q), mix(1.6, 1.1, q), mix(-2, -D - 1, q)); } },
  aisle: T => { const D = W.D, a = T * 0.11; P.set(Math.sin(a) * (W.hw - 2.7), 2.35 + Math.sin(T * 0.17) * 0.25, -D / 2 + Math.cos(a * 0.8) * (D / 2 - 2.4)); L.set(-Math.sin(a + 0.5) * W.hw * 0.7, 1.05, -D / 2 - Math.cos(a * 0.8 + 0.3) * D * 0.42); },
  street: T => { const x = Math.sin(T * 0.045 - 1.5) * (W.hw + 45); P.set(x, 3 + Math.sin(T * 0.1) * 0.6, 12.4); L.set(x + Math.cos(T * 0.045 - 1.5) * 7, 2.4, -1); },
  sky: T => { const k = ease((1 - Math.cos(T * 0.16)) / 2), a = T * 0.05; P.set(Math.sin(a) * mix(8, 34, k), mix(5, 25, k), mix(13, 34, k)); L.set(0, mix(2, 0, k), mix(-1, -3, k)); },
};
export function tickStudio(dt) { eye.x = camera.position.x; eye.z = camera.position.z;
  const sp = cam.slow ? 0.45 : 1; cam.T += dt * sp; if (cam.intro) cam.T = (performance.now() - t0) / 1000;
  if (cam.intro && cam.T > INTRO) return endIntro();
  if (cam.path) { MOVES[cam.path](cam.T); camera.position.copy(P); camera.up.set(0, 1, 0); camera.lookAt(L); }
  else {
    const [fx, fz] = axes(), s = Math.sin(me.yaw), c = Math.cos(me.yaw), cp = Math.cos(me.pitch), v = 5.5 * sp, k = Math.min(1, dt * 3.2); cam.vx += ((fx * c + fz * s * cp) * v - cam.vx) * k; cam.vz += ((fz * c * cp - fx * s) * v - cam.vz) * k; cam.vy += (((-fz) * Math.sin(me.pitch) + cam.up * 0.8) * v - cam.vy) * k;
    cam.x = clamp(cam.x + cam.vx * dt, -68, 68); cam.z = clamp(cam.z + cam.vz * dt, -30, 32); cam.y = clamp(cam.y + cam.vy * dt, 0.35, 30); camera.position.set(cam.x, cam.y, cam.z); camera.rotation.set(me.pitch, me.yaw, 0, 'YXZ');
  }
  const f = keep.fov / cam.zoom; if (Math.abs(camera.fov - f) > 0.05) { camera.fov += (f - camera.fov) * Math.min(1, dt * 5); camera.updateProjectionMatrix(); }
}
export const studioTime = () => cam.hour ?? S.time;

// ───── شاردنەوەی دوگمەکان لە کاتی یاریدا ─────
export const clean = () => $('game').classList.contains('clean');
export function setClean(on) { $('game').classList.toggle('clean', on); $('unhide').hidden = !on; if (on) { const e = $('unhide'); e.firstElementChild.textContent = t('بۆ گەڕانەوەی دوگمەکان، دوو جار لێرە بدە'); e.classList.add('tip'); setTimeout(() => e.classList.remove('tip'), 3200); } else ui.hud(); }
let tapT = 0;
export function bindStudio() { $('unhide').addEventListener('pointerdown', () => { const n = performance.now(); if (n - tapT < 450) setClean(false); tapT = n; }); }
