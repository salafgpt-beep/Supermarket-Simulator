// ───────── باران و بەفر لە دەوروبەری یاریزان (تەنها لە دەرەوە) ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S } from './state.js';
import { W } from './world.js';
import { camera } from './player.js';
import { canvas, texture } from './assets.js';
import { tier, U } from './look.js';

const N = 1500, M = 90, BX = 15, BY = 9, Z0 = 1.35, Z1 = 15.5;      // Z0: لە ژێر گوێسەبانەکەدا نابارێت
let rain, snow, rings, pos, ring = [];
const wrap = (v, c, r) => { const d = (v - c) % (2 * r); return c + (d < -r ? d + 2 * r : d > r ? d - 2 * r : d); }, m4 = new THREE.Matrix4();
export function buildWeather() {
  pos = Float32Array.from({ length: N * 3 }, (_, i) => [Math.random() * 2 * BX - BX, Math.random() * BY, Z0 + Math.random() * (Z1 - Z0)][i % 3]);
  const g = new THREE.BufferGeometry(), a = new Float32Array(N * 8); for (let i = 0; i < N; i++) a.set([0.55, 0.62, 0.68, 0.0, 0.8, 0.86, 0.92, 0.55], i * 8);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(a, 4));
  rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false }));
  const [c, q] = canvas(64, 64), r = q.createRadialGradient(32, 32, 0, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64);
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const sm = new THREE.PointsMaterial({ color: '#ffffff', size: 0.085, map: texture(c), transparent: true, depthWrite: false, fog: false });
  sm.onBeforeCompile = v => { v.vertexShader = v.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize=min(gl_PointSize,scale*.028);\n#include <logdepthbuf_vertex>'); }; snow = new THREE.Points(s, sm);
  rings = new THREE.InstancedMesh(new THREE.RingGeometry(0.82, 1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#dfe9ee', transparent: true, opacity: 0.3, depthWrite: false, fog: false }), M); for (let i = 0; i < M; i++) ring.push({ x: 0, z: 9, t: Math.random() });
  for (const o of [rain, snow, rings]) { o.frustumCulled = false; o.visible = false; W.scene.add(o); }
}
export function updateWeather(dt, t) {
  rain.visible = rings.visible = S.weather === 'rain'; snow.visible = S.weather === 'snow'; if (!rain.visible && !snow.visible) return;
  const wet = rain.visible, a = (wet ? rain : snow).geometry.attributes.position, A = a.array, cx = camera.position.x, n = [420, 900, N][tier()], inn = camera.position.z < 0.4, W0 = wet ? 0.05 : 0;
  for (let i = 0; i < n; i++) {
    const v = 0.8 + (i % 7) * 0.06; let y = pos[i * 3 + 1] - (wet ? 11.5 : 1.05) * dt * v; if (y < -0.1) y += BY; pos[i * 3 + 1] = y; const z = pos[i * 3 + 2] + (wet ? 0 : Math.cos(t * 0.6 + i) * 0.22), near = i % 9 === 0;
    const x = wrap(pos[i * 3] + (wet ? y * -W0 : Math.sin(t * 0.7 + i * 1.7) * 0.4 + t * 0.12), cx, BX);
    if (wet) { const j = i * 6, l = near ? 0.55 : 0.36; A[j] = x; A[j + 1] = y + l; A[j + 2] = z; A[j + 3] = x + l * W0; A[j + 4] = y; A[j + 5] = z; } else { const j = i * 3; A[j] = x; A[j + 1] = y; A[j + 2] = z; }
  }
  a.needsUpdate = true; (wet ? rain : snow).geometry.setDrawRange(0, n * (wet ? 2 : 1)); const d = 0.35 + 0.65 * (1 - U.uNight.value); if (wet) rain.material.opacity = d; else snow.material.color.setScalar(0.45 + 0.55 * d);
  if (wet) { const k = [24, 55, M][tier()]; rings.count = k; rings.material.opacity = 0.32 * d; for (let i = 0; i < k; i++) { const r = ring[i]; if ((r.t += dt * 2.6) > 1) { r.t = 0; r.x = cx + (Math.random() - 0.5) * 16; r.z = Z0 + Math.random() * (inn ? 5 : Z1 - Z0 - 1.5); } const s = 0.015 + r.t * 0.13; m4.makeScale(s, 1, s); m4.setPosition(r.x, (r.z > 5.3 && r.z < 13.1 ? -0.105 : 0.012), r.z); rings.setMatrixAt(i, m4); } rings.instanceMatrix.needsUpdate = true; }
}
