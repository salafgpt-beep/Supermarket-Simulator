// ───────── سێبەری نەرم لەژێر پێی خەڵک و ڕەفەکان، بۆ مۆبایل کە سێبەری ڕاستەقینەی نییە: دوو وێنەکێشان بۆ هەمووی ─────────
import * as THREE from '../vendor/three.module.min.js';
import { W } from './world.js';
import { tier, Q } from './look.js';
import { FIXTURES } from './data.js';
import { canvas } from './assets.js';
import { feet, eye } from './people.js';

const MP = 48, MF = 72, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), P = new THREE.Vector3(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0); let ppl = null, rack = null, wait = 0;
function make(n, draw, op) {
  const [c, g] = canvas(64, 64); draw(g); const t = new THREE.CanvasTexture(c), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1a1009', map: t, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), n);
  m.frustumCulled = false; m.renderOrder = 1; m.userData.keep = true; m.count = 0; m.castShadow = m.receiveShadow = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); W.scene.add(m); return m;
}
const put = (m, x, y, z, w, d, r) => { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count++, m4.compose(P.set(x, y, z), q4.setFromAxisAngle(UP, r), Z.set(w, 1, d))); };
export function tickShadows(dt, on = true) {
  const live = on && tier() === 0 && Q.eco < 2; if (!live) { if (ppl) ppl.count = rack.count = 0; feet.length = 0; return; }
  if (!ppl) {
    ppl = make(MP, g => { const r = g.createRadialGradient(32, 32, 3, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.62)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, 0.5);
    rack = make(MF, g => { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { g.globalAlpha = 0.13; g.beginPath(); g.roundRect(1 + i, 1 + i, 62 - i * 2, 62 - i * 2, 12 - i * 0.6); g.fill(); } }, 0.42);
  }
  ppl.count = 0; for (const o of feet) { const p = o.g.position; if (o.g.visible && o.g.parent) put(ppl, p.x, p.y + 0.02, p.z, o.kidS ? 0.62 : 0.98, o.kidS ? 0.62 : 0.98, 0); } feet.length = 0; ppl.instanceMatrix.needsUpdate = true;
  if ((wait -= dt) > 0) return; wait = 0.35; rack.count = 0;
  for (const r of W.fix) { const F = FIXTURES[r.f.kind]; if (!F || Math.hypot(r.f.x - eye.x, r.f.z - eye.z) > 18) continue; put(rack, r.f.x, (r.f.fl ? W.CEIL + 0 : 0) + 0.018, r.f.z, F.w + 0.62, F.d + 0.62, r.f.r * Math.PI / 2); }
  rack.instanceMatrix.needsUpdate = true;
}
