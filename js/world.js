// ───────── جیهانی 3D: دووکانی کوردی، کۆگا، شەقام و ڕەفەکان ─────────
import * as THREE from '../vendor/three.module.min.js';
import * as FIT from './shopfit.js';
import { cityWalls } from './street.js';
import { doorFace } from './villa.js';
import { spans, lower, upper, leaf, display } from './front.js';
import { buildGarage } from './garage.js';
import { buildGate } from './gate.js';
import { thin, join, sig } from './lod.js';
import { liftGoods, buildLot, buildLift, buildUp, tillBody, selfBody } from './upgrade.js';
import { buildBay } from './carts.js';
import { FEET } from './customers.js';
import { isTill, FRONT, STYLES, WALLS_C, FLOORS, DECOR, PRODUCTS, FIXTURES, LAYOUT, STAGES, byId, num } from './data.js';
import { upSlots, upKinds, racks, S, feast, cal } from './state.js';
import { t } from './i18n.js';
import { TX, pack, A, part, merge, at, box, cyl, ball, lathe, soft, canvas, texture, fitText } from './assets.js';
import { T, tint, kilimTexture, buildTextures } from './textures.js';
import { TEXTS, WALLS } from './faith.js';
import { buildNav, setStair } from './nav.js';
import { cityArea, cityCurb, warp } from './city.js';
import { mosqueShell, mosqueYard, YARD } from './mosque.js';
import { person, pray, barefoot } from './people.js';
import { home } from './home.js';
import { buildTown, streetLevel } from './town.js';
import { rahimShop, NB } from './rahim.js';
import { details, shelfTop, tickInterior } from './interior.js';
import { U, natural, tag, TAG, tier, lite, phone } from './look.js';
import { glassDoors } from './cooler.js';
import { villa, globe } from './villa.js';
import { tree, pot, house, car, lampPosts, streetBits, nightShine, LAMPS, BITS } from './street.js';
export { tree, pot, house };

export const W = {
  things: [], zones: [], doors: [], dark: 0,
  scene: new THREE.Scene(), colliders: [], slots: [], hits: [], boxes: [], fix: [], hw: 5, D: 9, CEIL: 3.6,
  door: { x: -2, open: 0 }, counter: { x: 2.9, z: -1.9 }, desk: { x: -4.4, z: -1.2 }, bike: { x: 3.5, z: 2.6 }, home: {}, mosque: {}, room: { x: 0, z: 0 },
};
let store, ceiling, leafL, leafR, goods, highlight, arrow, ghost, sky, sun, hemi, signCtx, signTex, screenCtx, screenTex, shahada, flag, lamps, dirtMeshes = [], cars = [];

/** پانیی کۆگا لە تەنیشتی ڕاستی دووکانەکە */
export const SIDE = 5.95;
const GATE = -3.3;      // شوێنی دەرگای نێوان دووکان و کۆگا
export const mesh = (g, m, cast = true) => { const L = pack(g), one = q => { const o = new THREE.Mesh(q, m); o.castShadow = cast; o.receiveShadow = true; return o; }; if (L.length === 1) return one(L[0]); const G = new THREE.Group(); for (const q of L) G.add(one(q)); return G; };
/** گواستنەوەی بینایەک بەرەو پشتەوە (ماڵەکە لە پشت حەوشەکەیەتی) */
let OZ = 0; export const shift = v => { OZ = v; };
export const wall = (x0, x1, z0, z1) => W.colliders.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1) + OZ, z1: Math.max(z0, z1) + OZ });
/** کۆکەرەوەی بەشەکان: q بۆ ماددەی سادە، w بۆ دار */
export function kit() {
  const plain = [], wood = [];
  return {
    plain, wood,
    q: (w, h, d, x, y, z, c) => plain.push(part(at(box(w, h, d), x, y, z), c)), p: (g, c) => plain.push(part(g, c)),
    w: (w, h, d, x, y, z, c = '#b5793f') => wood.push(tint(at(box(w, h, d), x, y, z), c, 'grain')), wg: (g, c = '#b5793f') => wood.push(tint(g, c, 'grain')),
    into(g, cast = true) { if (plain.length) g.add(mesh(merge(plain), A.mat, cast)); if (wood.length) g.add(mesh(merge(wood), T.wood, cast)); return g; },
  };
}

// ───────── دەرەوە: گەڕەکێکی شار ─────────
export async function buildOutside() {
  buildTextures(); natural(A.outMat, 'out'); natural(T.stoneOut, 'stoneOut'); natural(T.ashlar, 'stoneOut'); natural(T.plasterOut, 'stoneOut'); natural(T.city, 'stoneOut'); natural(T.tileOut, 'stoneOut'); natural(T.tile, 'room'); natural(T.road, 'ground'); natural(T.pave, 'ground'); natural(A.mat, 'lit'); natural(T.wood, 'wood'); for (const k of ['stone', 'plaster', 'floor']) natural(T[k], 'room'); natural(A.folk, 'cloth'); for (const m of new Set(Object.values(A.boxMat).flat())) natural(m, 'plainlit');
  const { scene } = W;
  sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: U.uTop, low: U.uLow, night: U.uNight, sunD: { value: new THREE.Vector3(0.4, 0.5, 0.7) }, moonD: { value: new THREE.Vector3(-0.42, 0.4, -0.82).normalize() }, phase: { value: 0.3 }, glow: { value: 1 }, warm: { value: 0 }, tm: { value: 0 }, cloud: { value: 0.5 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 top,low,sunD,moonD;uniform float glow,tm,cloud,night,phase,warm;varying vec3 d;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float star(vec3 v,float k,float th,float z){vec2 p=vec2(atan(v.x,v.z)*k,asin(v.y)*k*1.5708),i=floor(p),f=fract(p)-.5;float r=h(i);vec2 o=(vec2(h(i+7.),h(i+13.))-.5)*.6;float b=step(th,r)*smoothstep(z*(.35+pow(fract(r*91.),3.)),.0,length((f-o)*vec2(max(.2,cos(asin(v.y))),1.)));return b*(.55+.45*sin(tm*(1.5+3.*fract(r*37.))+r*90.))*(.5+fract(r*17.));}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,top,1.-exp(-y*4.2));c=mix(c,low*1.12,exp(-y*14.)*.6);
      float s=max(dot(v,normalize(sunD)),0.);c+=vec3(1.,.72,.4)*(pow(s,900.)*3.+pow(s,60.)*.28+pow(s,9.)*(.12+.3*warm)*exp(-y*2.))*glow;
      float nt=smoothstep(.25,.9,night);
      if(nt>.01&&v.y>.0){float m=smoothstep(.0,.25,v.y)*nt*smoothstep(.95,.45,cloud);c+=vec3(.85,.9,1.)*(star(v,20.,.84,.11)*1.7+star(v,46.,.84,.12)*.75)*m;float mw=n(v.xz*3.+v.y*2.)*n(v.zx*7.+3.);c+=vec3(.10,.12,.22)*smoothstep(.45,0.,abs(dot(v,normalize(vec3(.5,.35,.6)))))*mw*m;
       float md=dot(v,moonD);vec3 a=normalize(cross(moonD,vec3(0,1,0))),b=cross(a,moonD);vec2 q=vec2(dot(v,a),dot(v,b))/.058;float r=length(q);
       c+=vec3(.55,.62,.85)*(pow(max(md,0.),500.)*.3+pow(max(md,0.),40.)*.14)*nt*(.3+.7*phase)*smoothstep(1.4,.5,cloud);
       if(md>0.&&r<1.){vec3 q3=vec3(q,sqrt(1.-r*r));float pa=phase*3.1416;vec3 l=vec3(sin(pa),.12,-cos(pa));float lit=smoothstep(-.04,.12,dot(q3,normalize(l))),cr=.8+.2*n(q*3.+5.)-.16*smoothstep(.5,.7,n(q*2.2+1.));c=mix(c,vec3(1.,.96,.86)*cr*1.25*lit+vec3(.05,.06,.1)*(1.-lit),smoothstep(1.,.94,r)*nt*smoothstep(1.2,.5,cloud));}}
      vec2 p=v.xz/(max(v.y,.03)+.14)*1.35+tm*.01;float k=n(p)*.5+n(p*2.1+3.)*.26+n(p*4.3+1.)*.15+n(p*8.7)*.09,k2=n(p+normalize(sunD.xz+.001)*.12)*.5+n((p+normalize(sunD.xz+.001)*.12)*2.1+3.)*.26+.12;float e=smoothstep(.72-cloud*.42,.95-cloud*.2,k)*smoothstep(.02,.2,v.y);
      vec3 cl=mix(low*.72+vec3(.08),vec3(1.,.97,.93)*(.3+.75*glow)+vec3(.35,.14,.0)*warm,clamp(.5+(k-k2)*3.2,0.,1.));cl=mix(cl,(top+low)*.42+.02,night);c=mix(c,cl,e*(.9-.35*night));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
  }));
  sky.renderOrder = -1;
  scene.fog = new THREE.Fog('#cfe6f2', 55, 330);
  hemi = new THREE.HemisphereLight('#fff6e6', '#b99f80', 1.25);
  sun = new THREE.DirectionalLight('#fff0d2', 2.1); sun.position.set(4.5, 13, 6); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4;
  scene.add(sky, hemi, sun, sun.target);

  const ground = (w, d, x, z, m, c, y = -0.01) => { const o = new THREE.Mesh(tint(at(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), x, y, z), c), m); o.receiveShadow = true; scene.add(o); };
  ground(150, 5.2, 0, 2.6, T.pave, '#e8dfd0'); ground(150, 5, 0, 15.6, T.pave, '#e4dac8', -0.02); ground(150, 8, 0, 9.2, T.road, '#ffffff', -0.12); const P = []; P.push(part(at(new THREE.PlaneGeometry(81, 170).rotateX(-Math.PI / 2), -114.5, -0.07, 10), '#6d9d45'), part(at(new THREE.PlaneGeometry(12, 30).rotateX(-Math.PI / 2), 80, -0.07, 8), '#6d9d45'), part(at(new THREE.PlaneGeometry(170, 20).rotateX(-Math.PI / 2), 0, -0.06, 88), '#6d9d45'), part(at(new THREE.PlaneGeometry(420, 150).rotateX(-Math.PI / 2), 0, -0.09, 172), '#6d9d45')); for (const [d, z] of [[90, -44.7], [60, 48]]) P.push(part(at(new THREE.PlaneGeometry(170, d).rotateX(-Math.PI / 2), 0, -0.06, z), '#6d9d45'));
  const B = (w, h, d, x, y, z, c) => P.push(part(at(box(w, h, d), x, y, z), c)), Z = [];
  for (let i = 0; i < 100; i++) for (const z of [5.25, 13.15]) B(0.012, 0.165, 0.225, -75 + i * 1.5, -0.05, z, '#8f8068'); for (const z of [5.25, 13.15]) B(150, 0.16, 0.22, 0, -0.05, z, '#b7a78c');
  for (let x = -74; x < 74; x += 4) B(1.8, 0.012, 0.13, x, -0.112, 9.2, '#f1ecdf'); for (const z of [5.72, 12.68]) for (const [a, b] of z < 9 ? [[-75, 75]] : [[-75, -33.6], [-28.4, 34.4], [39.6, 75]]) B(b - a, 0.012, 0.09, (a + b) / 2, -0.112, z, '#e0b13c');
  const R2 = i => Math.abs(Math.sin(i * 12.9));
  // چیاکانی کوردستان: سێ چین لە دوور و نزیک
  for (const [r0, hh, col, n, tw] of [[96, 13, '#86b35c', 20, 0], [118, 25, '#6f9f86', 19, 0.2], [140, 40, '#8fb0d4', 17, 0.4]]) for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + tw, far2 = Math.hypot(Math.cos(a) * r0 + 98, Math.sin(a) * r0 - 45) < 66 ? 78 : Math.sin(a) * r0 > 34 ? (r0 < 100 ? 74 : r0 < 120 ? 58 : 44) : 0, h = hh * (0.7 + ((i * 7) % 5) * 0.13), g = new THREE.ConeGeometry(27, h, 11, 6), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const s = Math.sin(p.getX(k) * 1.7 + i * 3) * Math.cos(p.getZ(k) * 1.3 + i); p.setY(k, p.getY(k) + s * h * 0.07); const w = 1 + 0.16 * Math.sin(p.getY(k) * 0.9 + p.getX(k) * 0.6 + i * 2) * Math.cos(p.getZ(k) * 0.5 + i); if (Math.abs(p.getY(k)) < h * 0.49) { p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); } }
    let hx = Math.cos(a) * (r0 + far2), hz = Math.sin(a) * (r0 + far2); if (Math.abs(hx) > 45 && hz > -44 && hz < 122) hz = hz < 34 ? -46 - (r0 - 96) * 0.8 - R2(i) * 14 : 126 + (r0 - 96) * 0.8 + R2(i) * 14;      // ڕێگای شەقامەکان بەتاڵ دەمێنێتەوە
    let big = 1; if (hz < -28) { hz -= 238; hx *= 1.6; big = 1.6; g.scale(1.6, 1.6, 1.6); } else if (hz > 90) { hz += 270; hx *= 1.8; } else if (Math.abs(hx) > 60 && hz > -40) hx += Math.sign(hx) * 280;
    g.computeVertexNormals(); P.push(part(at(g, hx, h * big / 2 - 2, hz), col));
    if (hh > 30) P.push(part(at(new THREE.ConeGeometry(27 * 0.3 * big, h * 0.3 * big, 7), hx, h * 0.86 * big - 1.8, hz), '#f3f4f5'));
  }
  for (const [x, z] of [[-19.4, 4.4], [39.5, 4.4], [-28, 4.4], [28, 4.4], [-27.4, 13.8], [31, 13.8]]) tree(Z, x, z, Math.abs(x) > 24 || tier() === 0);
  // گوڵدان، و ئاڵای ڕەنگاوڕەنگ بەسەر شەقامەکەدا
  for (const x of [-25.4, -9.2, 8.6, 12.8, 15.2]) pot(Z, x, 4.75); for (const x of [-19.4, -11.7, -3.9, 7.9, 13.6, 22.8]) pot(Z, x, 13.7);
  const FLAG = ['#e5484d', '#f5b83d', '#2f9e8f', '#fff4dc', '#3f7fd0']; for (const x0 of [-8.4, 9]) for (let i = 0; i <= 26; i++) { const v = i / 26, z = 1.2 + v * 13.6, y = 5.05 - Math.sin(v * Math.PI) * 0.85; if (i < 26) B(0.015, 0.015, 0.56, x0, y - 0.01, z + 0.26, '#6b5038'); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.17, 0, 0, 0.17, 0, -0.4, 0, 0.012, 0, 0.17, 0.012, 0, -0.17, 0.012, -0.4, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([-1, 0.4, 0, -1, 0.4, 0, -1, 0.4, 0, 1, 0.4, 0, 1, 0.4, 0, 1, 0.4, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2)); P.push(part(at(g, x0, y, z), FLAG[i % 5])); }
  lampPosts(Z, scene); streetBits(Z, P);
  W.outside = mesh(merge(P), A.outMat, false); W.near = mesh(merge(Z), A.outMat); scene.add(W.outside, W.near);
  cars = ['sedan', 'taxi', 'old', 'sedan', 'suv', 'oldblue'].map((c, i) => { const g = car(c); g.position.set(-110 + i * 40, -0.1, i % 2 ? 7.4 : 11); g.userData.v = i % 2 ? -7.5 : 6.5 + i; g.rotation.y = i % 2 ? Math.PI : 0; scene.add(g); return g; }); W.cars = cars;
  const img = new Image(); img.src = 'img/shahada.png'; await img.decode().catch(() => {}); shahada = img;
}
/** جووڵەی ئۆتۆمبێل؛ نزیکترین دووری دەگەڕێنێتەوە بۆ دەنگەکە */
export function updateCars(dt, x, z) {
  let near = 99;
  for (const c of cars) { if (W.jum === 2 && Math.abs(c.position.x) > 74) continue; const v0 = c.userData.v, q = W.walker, gap = q && Math.abs(q.z - c.position.z) < 1.9 ? (q.x - c.position.x) * Math.sign(v0) : 99, ahead = Math.min(99, ...cars.filter(o => o !== c && o.userData.v * v0 > 0).map(o => (o.position.x - c.position.x) * Math.sign(v0)).filter(g => g > 0)), stop = ahead < 7.5 || (W.truckAt !== undefined && v0 < 0 && c.position.x - W.truckAt > 0 && c.position.x - W.truckAt < 13) || (gap > 0 && gap < 10) || (W.redX !== undefined && (W.redX - Math.sign(v0) * 3.6 - c.position.x) * Math.sign(v0) > 0 && (W.redX - Math.sign(v0) * 3.6 - c.position.x) * Math.sign(v0) < 7); if ((gap > 0 && gap < 3.6) || ahead < 5) c.userData.k = 0; c.userData.k = (c.userData.k ?? 1) + ((stop ? 0 : 1) - (c.userData.k ?? 1)) * Math.min(1, dt * 3); c.position.x += c.userData.v * c.userData.k * dt; if (Math.abs(c.position.x) > 124) c.position.x = -Math.sign(c.userData.v) * (118 + Math.random() * 6); if (Math.abs(c.position.x) > 90) { c.userData.z0 ??= c.position.z; c.position.z = warp(c.position.x, c.userData.z0)[1]; } c.visible = !W.cam || !W.walker || Math.hypot(c.position.x - W.cam.position.x, c.position.z - W.cam.position.z) > 3.6; near = Math.min(near, Math.hypot(c.position.x - x, c.position.z - z)); }
  return near;
}

// ───────── ڕووناکیی ڕۆژ ─────────
const C = (...s) => s.map(c => new THREE.Color(c));
const SKY = [[5, ...C('#2c3a6b', '#c98a6b'), 0.45], [7, ...C('#4d9fe0', '#ffd9a0'), 0.84], [10, ...C('#1f8fe6', '#c4ecfb'), 1], [16, ...C('#2b93e0', '#e2f0dc'), 1], [18, ...C('#5b6fc4', '#ffa55c'), 0.78], [19.3, ...C('#1e2550', '#8a4d63'), 0.38], [20.6, ...C('#0c1230', '#252b55'), 0.22], [24, ...C('#0c1230', '#252b55'), 0.22]];
export let night = 0;
const GREY = new THREE.Color('#98a3ad'), GOLD = new THREE.Color('#ffb066'), WHITE = new THREE.Color('#fff2dc'), COOL = new THREE.Color('#dfe6f2'), LAMP = new THREE.Color('#ffe2b4'), dir = new THREE.Vector3();
/** شوێنی سەرنجی سێبەرەکە: لەگەڵ یاریزان دەجووڵێت */
const aim = { x: 0, z: -3.5 };
export function aimShadow(x, z) { const X = Math.round(x / 3) * 3, Z0 = Math.round(z / 3) * 3; if (X === aim.x && Z0 === aim.z) return; aim.x = X; aim.z = Z0; placeSun(); }
function placeSun() { sky.position.set(aim.x, 0, aim.z); sun.target.position.set(aim.x, 0, aim.z); sun.position.copy(dir).multiplyScalar(20).add(sun.target.position); }
export function setDaylight(min, T0 = 0) {
  const h = min / 60; let i = 0; while (i < SKY.length - 2 && h > SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], k0 = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))), M0 = sky.material.uniforms, dull = { rain: 0.72, snow: 0.6, cloudy: 0.4 }[S.weather] || 0;
  const k = (a[3] + (b[3] - a[3]) * k0) * (1 - dull * 0.35), warm = Math.max(0, 1 - Math.abs(h - 17.9) / 2.1, 1 - Math.abs(h - 6.6) / 1.7) * (1 - dull); W.warm = warm;
  U.uTop.value.lerpColors(a[1], b[1], k0).lerp(GREY.clone().multiplyScalar(k * 0.85), dull); U.uLow.value.lerpColors(a[2], b[2], k0).lerp(GREY.clone().multiplyScalar(k * 1.1), dull);
  M0.glow.value = Math.max(0, k - 0.2) * (1 - dull); M0.cloud.value = 0.33 + dull * 0.95; M0.tm.value = U.uTm.value = T0; M0.warm.value = warm; { const q = cal(); M0.phase.value = 0.15 + 0.83 * Math.sin(Math.PI * q.i / q.len); }
  night = Math.max(0, Math.min(1, (0.62 - k / (1 - dull * 0.35)) / 0.34)); const wet = S.weather === 'rain' ? 1 : 0, sn = S.weather === 'snow' ? 1 : 0;
  // ڕۆژ: خۆر لە ڕۆژهەڵاتەوە بۆ ڕۆژئاوا دەڕوات؛ ئێواران زێڕینە
  const g0 = 0.3 + 0.78 * k, r = k * (1 + 0.1 * warm), g = k * (0.95 + 0.05 * k - 0.03 * warm), bl = Math.min(1.1, k * (1.16 - 0.16 * k)) * (1 - 0.1 * warm) + night * 0.02; U.uDay.value.setRGB(r, g, bl);
  for (const m of [A.outMat, T.stoneOut, T.ashlar, T.plasterOut, T.tileOut, T.road, T.pave]) m.color.setRGB(r, g, bl); T.city.color.set((STYLES[S.look.style] || STYLES.base).stone).multiply(A.outMat.color); T.pave.roughness = T.road.roughness = 0.95;
  U.uNight.value = night; U.uWet.value = wet; U.uRain.value = wet; U.uSnow.value = sn; U.uHW.value = W.hw; U.uD.value = W.D; U.uShop.value = W.dark ? 1 - W.dark : 1;
  const v = Math.max(-1, Math.min(1, (h - 12.2) / 6.4)), day = 1 - night; dir.set(-v * 0.62 * day + 0.12 * night, 1 - 0.3 * Math.abs(v) * day, 0.44 + 0.12 * day).normalize(); M0.sunD.value.set(-v * 1.1, Math.max(0.05, 0.85 * Math.cos(v * 1.5)), 0.9); placeSun();
  const dk = 1 - W.dark * 0.78; sun.color.copy(WHITE).lerp(GOLD, warm * 0.75).lerp(COOL, dull * 0.8).lerp(LAMP, night); sun.intensity = (0.55 + 1.95 * g0 * (1 - dull * 0.55) + night * 0.55) * dk; hemi.intensity = (hemi.userData.lite || 1) * ((0.98 + 0.12 * k + dull * 0.4 + night * 0.12) * dk); hemi.color.setRGB(0.96 - 0.1 * (1 - night) * (1 - warm), 0.95, 0.94 + 0.08 * (1 - night) * (1 - warm)).lerp(LAMP, night * 0.8); W.scene.environmentIntensity = (0.46 + night * 0.06) * dk;
  W.scene.fog.color.copy(U.uLow.value).multiplyScalar(0.96); { const F = W.haze ? [[22, 56], [40, 98], [55, 155]][tier()] : null; W.scene.fog.near = F ? F[0] : dull ? 26 : 60; W.scene.fog.far = F ? F[1] : dull ? 210 - wet * 40 : 340; } nightShine(W.dark ? night * 0.2 : night); sunPatch(dull, k);
  if (signMat) signMat.emissiveIntensity = 0.12 + night * 0.95 * (W.dark ? 0.1 : 1);
  if (lamps && W.dark) lamps.color.setRGB(0.12, 0.11, 0.1); else if (lamps) lamps.color.setRGB(1.1 + night * 2.4, 0.95 + night * 1.75, 0.6 + night * 0.9);
}
let signMat, patch;
/** تیشکی خۆر کە لە پەنجەرەکانەوە دەکەوێتە سەر زەوی */
function sunPatch(dull, k) { if (!patch) return; const a = Math.max(0, k - 0.45) / 0.55 * (1 - dull) * (1 - night) * (1 - W.dark); patch.visible = a > 0.02; if (!patch.visible) return; patch.material.color.copy(sun.color).multiplyScalar(0.25 * a); const y = Math.max(0.62, dir.y); patch.matrix.set(1, -dir.x / y, 0, 0, 0, 0, 0, 0.017, 0, -dir.z / y * 1.15, 1, 0, 0, 0, 0, 1); patch.matrixWorldNeedsUpdate = true; }

// ───────── دووکان ─────────
/** تابلۆی دیوار بە دەقی عەرەبی */
function frame(key, w = 2.5, h = 0.98) {
  const tx = TEXTS[key], [c, g] = canvas(1024, Math.round(1024 * h / w)), H = c.height;
  g.fillStyle = '#7a4c26'; g.fillRect(0, 0, 1024, H); g.fillStyle = '#d9ab4c'; g.fillRect(16, 16, 992, H - 32); g.fillStyle = '#f7eed9'; g.fillRect(26, 26, 972, H - 52);
  g.strokeStyle = '#1f6f6b'; g.lineWidth = 5; g.strokeRect(42, 42, 940, H - 84); g.fillStyle = '#1f6f6b';
  for (const [x, y] of [[42, 42], [982, 42], [42, H - 42], [982, H - 42]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore(); }
  const words = tx.ar.split(' '), n = tx.ar.length > 62 ? 2 : 1; let lines = [tx.ar];
  if (n === 2) { let best = 1e9, cut = 1; for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < best) { best = d; cut = i; } } lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')]; }
  g.fillStyle = '#1b2a33'; const size = n === 2 ? 92 : 112;
  lines.forEach((l, i) => { g.font = `${size}px Amiri`; const mw = g.measureText(l).width; if (mw > 880) g.font = `${size * 880 / mw}px Amiri`; g.fillText(l, 512, H * 0.45 + (i - (n - 1) / 2) * 112); });
  g.fillStyle = '#8c5a24'; g.font = '34px Amiri'; g.fillText(tx.src, 512, H - 74);
  const o = new THREE.Group(); o.add(mesh(tint(box(w, h, 0.05), '#8a5a30', 'grain'), T.wood)); const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.7 })); f.position.z = 0.027; o.add(f);
  return o;
}
/** پارچەی «لا إله إلا الله محمد رسول الله» */
function cloth(w, h) {
  const [c, g] = canvas(1024, Math.round(1024 * h / w)), H = c.height; g.fillStyle = '#123f3b'; g.fillRect(0, 0, 1024, H);
  g.strokeStyle = '#d9ab4c'; g.lineWidth = 8; g.strokeRect(24, 24, 976, H - 48);
  if (shahada?.width) { const iw = Math.min(860, (H - 130) * shahada.width / shahada.height), ih = iw * shahada.height / shahada.width; g.drawImage(shahada, 512 - iw / 2, H / 2 - ih / 2, iw, ih); }
  return texture(c);
}

/** شێوەی زۆر سووکی کاڵا بۆ دوورەوە */
const farGeo = q => { if (q.far) return q.far; const n = g => (g.index ? g.index.count : g.attributes.position.count) / 3, b = Math.cbrt(q.w * q.d * q.h); let g = q.geo; for (const k of [0.16, 0.24, 0.33, 0.42]) { if (n(g) <= 110) break; g = thin(q.geo, b * k) || g; } return q.far = g; };
/** مۆبایل: لەشی ڕەفەکان بەپێی ماددە و گۆشەی دووکان دەکرێنە چەند پارچەیەکی گەورە. لە کاتی ڕێکخستندا هەڵدەوەشێنرێتەوە */
let bats = []; export function unbatch() { for (const b of bats) { b.removeFromParent(); b.geometry.dispose(); } for (const r of W.fix) for (const m of r.g.children) if (m.userData.bt) { m.userData.bt = 0; m.visible = true; } bats = []; }
export function batchFix() {
  if (!phone) return; unbatch(); if (W.editing) return; const C = {}, cnt = {};
  for (const r of W.fix) for (const m of r.g.children) if (m.isMesh && !m.isInstancedMesh && m.visible && m.material.visible !== false && !m.userData.type && !m.children.length && !m.geometry.groups.length) { const u = m.material.uuid; cnt[u] = (cnt[u] || 0) + 1; const k = [u, r.f.fl ? 1 : 0, Math.floor((r.f.x + W.hw) / Math.max(6, W.hw * 2 / 3)), Math.floor(-r.f.z / 8), m.castShadow ? 1 : 0, sig(m.geometry)].join(); (C[k] ??= []).push(m); }
  const I = new THREE.Matrix4(); for (const k in C) { const L = C[k]; if (L.length < 2 || cnt[L[0].material.uuid] < 3) continue; const fl = k.split(',')[1] === '1', par = fl ? W.F2 : store; if (!par) continue; par.updateWorldMatrix(true, false); L.forEach(m => m.updateWorldMatrix(true, false)); I.copy(par.matrixWorld).invert(); const b = new THREE.Mesh(join(L, I), L[0].material); b.castShadow = L[0].castShadow; b.receiveShadow = L[0].receiveShadow; b.renderOrder = L[0].renderOrder; b.userData.down = !fl; b.visible = fl || !W.downOff; L.forEach(m => { m.userData.bt = 1; m.visible = false; }); par.add(b); bats.push(b); }
}
W.hideBats = off => { for (const b of bats) if (b.userData.down) b.visible = !off; };
export function buildStore() { for (const x of TX.old) x.dispose(); TX.list = []; bats = []; try { build0(); batchFix(); } finally { TX.old = TX.list; TX.list = null; } }
function build0() {
  upSlots.clear(); upKinds.clear();
  if (store) { W.scene.remove(store); store.traverse(o => { if (o.isMesh && !o.userData.keep && o.parent?.parent !== crowd) o.geometry.dispose(); }); }
  const st = STAGES[S.stage], hw = W.hw = st.w / 2, D = W.D = st.d, H = W.CEIL;
  store = new THREE.Group(); ceiling = new THREE.Group(); store.add(ceiling); W.scene.add(store);
  Object.assign(W, { downOff: 0, upArt: [], upWalls: [], upHits: [], F2: null, colliders: [], slots: [], hits: [], fix: [], doors: [], zones: [[-hw, hw + 0.6, -D, 0], [hw, hw + 6.3, -5.3, 0]] }); W.desk.x = -hw + 0.62; W.room = { x0: hw + 0.5, x1: hw + 6.1, z: -5.1, cx: hw + 3.3, door: { x: hw + 0.2, z: GATE } }; clearGate();
  const add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); store.add(o); return o; };

  { const [, kind, c] = FLOORS[S.look.floor] || FLOORS[0]; add(mesh(tint(new THREE.PlaneGeometry(hw * 2, D).rotateX(-Math.PI / 2), c, kind === 'wood' ? 'grain' : true), { tile: T.floor, wood: T.wood, pave: T.pave }[kind], false), 0, 0, -D / 2); } const paint = (WALLS_C[S.look.wall] || WALLS_C[0])[1];
  add(new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, D).rotateX(-Math.PI / 2), edgeShade(hw * 2, D)), 0, 0.006, -D / 2);
  // دیوارەکان: گەچ لە سەرەوە، بەرد لە خوارەوە
  const G = [], N = [], K = kit(), pl = (w, h, d, x, y, z, c = paint) => G.push(tint(at(box(w, h, d), x, y, z), c)), sn = (w, h, d, x, y, z, c = '#f0dfbd') => N.push(tint(at(box(w, h, d), x, y, z), c));
  pl(0.2, H, D + 0.4, -hw - 0.1, H / 2, -(D + 0.5) / 2); sn(0.05, 0.9, D, -hw + 0.02, 0.45, -D / 2); K.w(0.07, 0.07, D, -hw + 0.03, 0.93, -D / 2, '#8a5a30');
  // دیواری ڕاست: دەرگای کۆگای تێدایە
  for (const [a, b] of [[-D - 0.45, GATE - 0.65], [GATE + 0.65, -0.05]]) { pl(0.2, H, b - a, hw + 0.1, H / 2, (a + b) / 2); const z0 = Math.max(a, -D); sn(0.05, 0.9, b - z0, hw - 0.02, 0.45, (z0 + b) / 2); K.w(0.07, 0.07, b - z0, hw - 0.03, 0.93, (z0 + b) / 2, '#8a5a30'); wall(hw - 0.02, hw + 0.4, a, b); }
  pl(0.2, H - 2.15, 1.3, hw + 0.1, (H + 2.15) / 2, GATE);
  pl(hw * 2 + 0.4, H, 0.2, 0, H / 2, -D - 0.1); sn(hw * 2, 0.9, 0.05, 0, 0.45, -D + 0.02); K.w(hw * 2, 0.07, 0.07, 0, 0.93, -D + 0.03, '#8a5a30');
  wall(-hw - 0.4, -hw + 0.02, -D - 1, 0); wall(-hw - 0.4, hw + 0.4, -D - 1, -D + 0.02);
  add(mesh(merge(G), T.plaster, false));

  // بنمیچی داری کوردی: تیر و هەڵاش
  const SR = W.stair = stairPlan(), top = kit(), slabs = SR ? [[-hw - 0.05, SR.x0 - 0.04, -D - 0.05, 0.05], [SR.x0 - 0.04, hw + 0.05, SR.zh, 0.05], [SR.x0 - 0.04, hw + 0.05, -D - 0.05, SR.zt]] : [[-hw - 0.05, hw + 0.05, -D - 0.05, 0.05]]; setStair(SR); for (const [a, b, c, d] of slabs) top.wg(at(box(b - a, 0.06, d - c), (a + b) / 2, H + 0.02, (c + d) / 2), '#c08a4e');
  for (let z = -0.6; z > -D; z -= 1.05) { const b = SR && z < SR.zh && z > SR.zt ? SR.x0 - 0.06 : hw; top.wg(at(cyl(0.1, 0.11, b + hw, 9).rotateZ(Math.PI / 2), (b - hw) / 2, H, z), '#a06a38'); } top.w(0.2, 0.24, D, 0, H - 0.16, -D / 2, '#8a5a30'); if (hw > 6) for (const s of [-1, 1]) top.w(0.2, 0.24, D, s * hw / 2, H - 0.16, -D / 2, '#6b421f');
  top.into(ceiling, false);
  if (S.ev.camera) for (const s of [-1, 1]) { K.q(0.05, 0.2, 0.05, s * (hw - 0.3), H - 0.12, s < 0 ? -0.35 : -D + 0.35, '#3a3f45'); K.p(at(soft(0.13, 0.12, 0.26, 0.03).rotateX(s < 0 ? -0.35 : 0.35).rotateY(-s * 0.5), s * (hw - 0.36), H - 0.27, s < 0 ? -0.45 : -D + 0.45), '#f2f2ee'); K.p(at(ball(0.045, 10, 8), s * (hw - 0.42), H - 0.31, s < 0 ? -0.58 : -D + 0.58), '#15171b'); }
  lamps ??= new THREE.MeshBasicMaterial({ color: '#ffe9b0' }); const LP = [], LM = [];
  const lq = phone && tier() < 2, lamp = (x, y, z) => { if (lq) { LP.push(part(at(cyl(0.014, 0.014, 0.5, 3), x, y + 0.42, z), '#5b3f22'), part(at(lathe([[0.03, 0.2], [0.18, 0.01], [0.02, 0.18]], 10), x, y, z), '#b77c33')); LM.push(part(at(ball(0.085, 7, 5), x, y - 0.01, z), '#ffffff')); return; } LP.push(part(at(cyl(0.012, 0.012, 0.5, 5), x, y + 0.42, z), '#5b3f22'), part(at(lathe([[0.03, 0.2], [0.17, 0.02], [0.18, 0], [0.16, 0.01], [0.02, 0.18]], 16), x, y, z), '#b77c33'), part(at(ball(0.03, 8, 6), x, y + 0.2, z), '#d9a24a')); LM.push(part(at(ball(0.085, 12, 9), x, y - 0.01, z), '#ffffff')); };
  for (let z = -2; z > -D + 0.8; z -= lq && D > 14 ? 3.9 : 2.6) for (let x = -hw + 2.2; x < hw - 1; x += lq && hw > 8 ? 3.9 : 2.8) if (!(SR && x > SR.x0 - 0.3 && z < SR.zh + 0.4)) lamp(x, H - 0.75, z);
  ceiling.add(mesh(merge(LP), A.mat, false), new THREE.Mesh(merge(LM), lamps));

  facade(add, hw, K); FIT.climate(K, hw, D); counter(add); office(add); props(add, hw, K); rahimShop(add, W, { roomShell, lampAt, board, hit, wall, kit, mesh }); decor(add, hw, D); details(add, W, K, wall); buildBay(add, wall, FEET); plaque(add); storeroom(add, hw); buildLift(add); buildGate(add); buildUp(add); bins(add, hw); W.after?.(add);
  K.into(store); { const o = mesh(merge(N), T.stone, false); store.add(o); }

  // ڕەفەکان
  if (W.F2) W.upArt.forEach(f => W.F2.add(f)); S.fixtures.forEach(f => { if (!f.fl || W.F2) placeFixture(f); }); liftGoods();
  goods ??= {};
  for (const p of PRODUCTS) {
    const had = goods[p.id]; if (had) { store.add(had.items, had.tags); if (had.far) store.add(had.far); continue; }      // دووبارە بەکاردێنەوە: ئەگینا هەموو جارێک یادگەی کارتی گرافیک پڕ دەبێت
    const q = A.product[p.id], big = phone && tier() < 2 && (q.geo.index ? q.geo.index.count : q.geo.attributes.position.count) > 1300, items = new THREE.InstancedMesh(big ? (q.low ??= thin(q.geo, Math.max(0.011, Math.cbrt(q.w * q.d * q.h) * 0.085))) : q.geo, A.mat, 420), tags = new THREE.InstancedMesh(A.tagGeo[p.id], A.tagMat, 60);
    items.frustumCulled = tags.frustumCulled = false; items.userData.keep = tags.userData.keep = true; items.receiveShadow = items.castShadow = true; goods[p.id] = { items, tags }; store.add(items, tags); if (phone) { const f = goods[p.id].far = new THREE.InstancedMesh(farGeo(q), A.mat, 420); f.frustumCulled = false; f.userData.keep = true; f.visible = items.visible = tags.visible = false; f.receiveShadow = true; for (const m of [items, tags, f]) { m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); } store.add(f); }
  }
  highlight ??= new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.28, depthWrite: false })); highlight.userData.keep = true; highlight.visible = false; store.add(highlight);
  if (!arrow) { arrow = new THREE.Mesh(merge([part(new THREE.ConeGeometry(0.17, 0.3, 4).rotateX(Math.PI), '#f2b632'), part(at(new THREE.OctahedronGeometry(0.08), 0, 0.27), '#f2b632')]), new THREE.MeshBasicMaterial({ vertexColors: true })); W.scene.add(arrow); arrow.visible = false; }
  if (!ghost) { ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false })); W.scene.add(ghost); ghost.visible = false; }
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 44 }); sun.shadow.camera.updateProjectionMatrix();
  buildNav(-hw, hw + SIDE, D, SR ? [...W.colliders, { x0: SR.x0, x1: hw, z0: SR.zt, z1: SR.zf }] : W.colliders); if (SR) buildNav(-hw, hw, D, [...W.upWalls, ...(W.upNav || []), { x0: hw - 0.1, x1: hw + 1, z0: -D, z1: 0 }, { x0: -hw - 1, x1: -hw + 0.1, z0: -D, z1: 0 }, { x0: -hw, x1: hw, z0: -0.4, z1: 1 }], 1); buildTown(); refreshGoods(); refreshBoxes(); refreshDirt();
}
function edgeShade(w, d) {
  const [c, g] = canvas(256, 256); g.clearRect(0, 0, 256, 256); const e = 26;
  for (const [x0, y0, x1, y1] of [[0, 0, e * 10 / w, 0], [256, 0, 256 - e * 10 / w, 0], [0, 0, 0, e * 10 / d], [0, 256, 0, 256 - e * 10 / d]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(40,22,8,.5)'); q.addColorStop(1, 'rgba(40,22,8,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
  return new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false });
}

let dust = null;
function dustTex() { const [c, g] = canvas(256, 256); g.clearRect(0, 0, 256, 256); for (let i = 0; i < 520; i++) { const x = Math.random() * 256, y = Math.random() * 256, e = Math.max(Math.abs(x - 128), y > 128 ? (y - 128) * 1.15 : 40) / 128; g.fillStyle = `rgba(${150 + Math.random() * 30},${126 + Math.random() * 26},92,${0.12 + e * 0.2})`; g.beginPath(); g.ellipse(x, y, 4 + Math.random() * 22, 3 + Math.random() * 12, Math.random() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(120,96,64,.18)'; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + Math.random() * 3; g.beginPath(); const x = Math.random() * 256; g.moveTo(x, 0); g.lineTo(x + Math.random() * 8 - 4, 90 + Math.random() * 166); g.stroke(); } return texture(c); }
function facade(add, hw, K) {
  const LK = STYLES[S.look.style] || STYLES.base, SP = spans(hw), wins = SP.panes, h = SP.y1 - SP.y0, cy = (SP.y0 + SP.y1) / 2; lower({ add, mesh }, hw, LK, K, (WALLS_C[S.look.wall] || WALLS_C[0])[1]);
  const glass = new THREE.MeshStandardMaterial({ color: '#c4dde3', transparent: true, opacity: 0.17, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  W.panes = wins.length; dust ??= new THREE.MeshBasicMaterial({ map: dustTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide }); const veil = wins.map(([a, b], i) => { hit(box(b - a - 0.04, h, 0.34), (a + b) / 2, cy, 0, { type: 'window', ref: i }); return add(new THREE.Mesh(new THREE.PlaneGeometry(b - a, h), dust), (a + b) / 2, cy, 0.012); }); W.syncDust = () => { dust.opacity = Math.min(0.95, S.dust || 0); veil.forEach((m, i) => { m.visible = (S.dust || 0) > 0.08 && !S.wiped?.[i]; }); }; W.syncDust();
  for (const [a, b] of [...wins, [-0.96, -0.72]]) add(new THREE.Mesh(new THREE.PlaneGeometry(b - a, h), glass), (a + b) / 2, cy, 0); add(new THREE.Mesh(new THREE.PlaneGeometry(2.02, SP.y1 - SP.rail), glass), -2, (SP.y1 + SP.rail) / 2, 0); K.q(0.04, SP.y1 - SP.rail, 0.06, -2, (SP.y1 + SP.rail) / 2, 0, LK.frame);
  {                                                                      // تیشکی خۆر لەسەر زەوی: شێوەی خانەکانی پەنجەرە
    const L = [], pane = (l, r, y0, y1) => L.push(part(at(new THREE.PlaneGeometry(r - l, y1 - y0), (l + r) / 2, (y0 + y1) / 2, 0), '#ffffff')); for (const [a, b] of wins) for (const [l, r] of [[a + 0.05, (a + b) / 2 - 0.02], [(a + b) / 2 + 0.02, b - 0.05]]) { pane(l, r, SP.y0 + 0.06, SP.rail - 0.04); pane(l, r, SP.rail + 0.04, SP.y1); } for (const [l, r] of [[-2.86, -2.09], [-1.91, -1.14]]) { pane(l, r, 0.45, 2); pane(l, r, SP.rail + 0.04, SP.y1); }
    patch = new THREE.Mesh(merge(L), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); patch.matrixAutoUpdate = false; patch.frustumCulled = false; patch.renderOrder = 1; store.add(patch);
  }
  W.glass = !!S.up?.glass; const slide = s => { const g = new THREE.Group(), q = kit(), w = 0.99; q.q(0.06, 2.24, 0.045, s * 0.03, 1.13, 0, '#c9cdd0'); q.q(0.06, 2.24, 0.045, s * (w - 0.03), 1.13, 0, '#c9cdd0'); for (const y of [0.05, 2.23]) q.q(w, 0.08, 0.045, s * w / 2, y, 0, '#c9cdd0'); q.q(0.03, 0.62, 0.07, s * (w - 0.1), 1.1, 0, '#8d9296'); q.into(g); const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, 2.14), new THREE.MeshStandardMaterial({ color: '#bfe6ee', transparent: true, opacity: 0.24, roughness: 0.03, metalness: 0.15, depthWrite: false, side: THREE.DoubleSide })); p.position.set(s * w / 2, 1.14, 0); g.add(p); return g; }; if (W.glass) { const q = kit(), o = new THREE.Group(); q.q(4, 0.16, 0.16, -2, 2.36, 0.26, '#8d9296'); q.q(0.22, 0.08, 0.1, -2, 2.27, 0.32, '#22242a'); q.into(o); add(o); }
  leafL = add(W.glass ? slide(1) : leaf(1, LK, kit, glass), -3, 0, W.glass ? 0.25 : 0.02); leafR = add(W.glass ? slide(-1) : leaf(-1, LK, kit, glass), -1, 0, W.glass ? 0.25 : 0.02);
  // تابلۆی ناوی دووکان
  const sw = Math.min(8.6, hw * 0.75 + 2.6), sh = 1.0, bd = LK.board, [c, ctx] = canvas(2048, Math.round(2048 * sh / sw)); signCtx = ctx; signTex = texture(c);
  K.q(sw + 0.14, sh + 0.14, 0.2, 0, 3.62, 0.44, bd ? bd[2] : '#5b3a22'); signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6, emissive: '#ffffff', emissiveMap: signTex, emissiveIntensity: 0.25 }); add(new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), signMat), 0, 3.62, 0.546); drawSign();
  { const g = upper({ add, mesh }, hw, W.D, LK, !!S.up?.floor2); store.remove(g); ceiling.add(g); } display({ add, mesh, wall }); frontSlots();
  // ئاڵا
  K.wg(at(cyl(0.028, 0.034, 2.5, 8).rotateX(0.95), hw - 0.55, 4.9, 1.15), '#7a4c26');
  const fg = new THREE.PlaneGeometry(1.75, 1.08, 14, 8); fg.translate(0.875, -0.54, 0); fg.userData.base = fg.attributes.position.array.slice();
  flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: cloth(1.75, 1.08), side: THREE.FrontSide, roughness: 0.85 })); const bk = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: '#123f3b', side: THREE.BackSide, roughness: 0.85 })); flag.add(bk); add(flag, hw - 0.55, 5.6, 2.1); flag.position.x -= 1.75; flag.castShadow = true;
  dress(add, hw, K);
  // خانووی دراوسێکان
  const P = [], lot = buildLot(add); buildGarage(P, add); if (!lot) villa(P, { x: hw + 16.2 + SIDE, z: -0.2, w: 8, d: 6, i: 52 }); delete P.mode; delete P.plate; home(add, hw, P); mosque(add, hw, P); add(cityWalls(P)); add(mesh(merge(P), A.outMat, false));
  wall(-hw - 0.3, -3.02, -0.18, 0.18); wall(-0.98, hw + 0.3, -0.18, 0.18); for (const x of lot ? [] : [hw + 16.2 + SIDE]) wall(x - 4, x + 4, -6.2, -0.1);
}

/** ئایا ڕازاندنەوەیەک ئێستا دیارە؟ */
export const shown = k => !!S.look.own[k] && (!DECOR[k].feast || S.look.show === k || DECOR[k].feast.includes(feast()));
export const decorKey = () => Object.keys(DECOR).filter(shown).join();
/** گڵۆپ، فانۆس، ڕازاندنەوەی جەژن و گوڵدان */
function dress(add, hw, K) {
  const RGB = ['#ff4d4d', '#ffd23f', '#39c77f', '#3fa9ff', '#ff7ac8'];
  if (shown('lights')) {
    const P = [], n = Math.round(hw * 5); for (let i = 0; i <= n; i++) { const v = i / n, seg = (v * hw / 1.6) % 1, x = -hw + v * hw * 2, y = 4.55 - Math.sin(seg * Math.PI) * 0.34; P.push(part(at(ball(0.062, 9, 7).scale(1, 1.3, 1), x, y - 0.07, 0.98), RGB[i % 5])); if (i < n) K.q(hw * 2 / n + 0.02, 0.014, 0.014, x + hw / n, y, 0.98, '#26262b'); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) P.push(part(at(ball(0.055, 9, 7), s * (hw + 0.12), 0.5 + i * 0.45, 0.26), RGB[(i + 2) % 5])); add(new THREE.Mesh(merge(P), new THREE.MeshBasicMaterial({ vertexColors: true })));
  }
  if (shown('plants')) for (const x of [-3.75, -0.28]) { const G = []; G.push(part(at(lathe([[0, 0], [0.2, 0], [0.29, 0.38], [0.31, 0.4], [0.27, 0.42], [0, 0.4]], 18), x, 0, 1.2), '#c9683c'), part(at(cyl(0.035, 0.05, 0.8, 7), x, 0.75, 1.2), '#7d5636')); for (let i = 0; i < 3; i++) G.push(part(at(ball(0.36 - i * 0.07, 14, 10), x, 1.12 + i * 0.34, 1.2), ['#4f9a3a', '#5fae44', '#74c255'][i])); for (let i = 0; i < 10; i++) G.push(part(at(ball(0.045, 7, 5), x + Math.cos(i * 2.4) * (0.34 - (i % 3) * 0.06), 1.1 + (i % 3) * 0.33, 1.2 + Math.sin(i * 2.4) * (0.34 - (i % 3) * 0.06)), i % 2 ? '#fff4f0' : '#ff9a3c')); add(mesh(merge(G), A.outMat)); wall(x - 0.3, x + 0.3, 0.9, 1.5); }
  const fan = (x, y, z, k, c) => { const q = (g, col) => K.p(g.scale(k, k, k).translate(x, y, z), col); q(at(cyl(0.012, 0.012, 0.5, 5), 0, 0.56), '#8a6a24'); q(at(new THREE.ConeGeometry(0.17, 0.2, 6), 0, 0.24), '#d9a24a'); q(at(cyl(0.18, 0.18, 0.03, 6), 0, 0.14), '#d9a24a'); q(at(cyl(0.12, 0.16, 0.04, 6), 0, -0.2), '#d9a24a'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; q(at(box(0.018, 0.32, 0.018), Math.cos(a) * 0.15, -0.02, Math.sin(a) * 0.15), '#d9a24a'); } const m = new THREE.Mesh(cyl(0.135, 0.125, 0.29, 6).scale(k, k, k), new THREE.MeshBasicMaterial({ color: c })); add(m, x, y - 0.02 * k, z); };
  const banner = txt => { const [c, g] = canvas(1024, 150), st = STYLES[S.look.style] || STYLES.base; g.fillStyle = st.sign; g.fillRect(0, 0, 1024, 150); g.strokeStyle = '#e2b755'; g.lineWidth = 8; g.strokeRect(12, 12, 1000, 126); g.fillStyle = '#fff3d6'; fitText(g, t(txt), 512, 78, 900, 88); add(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.76), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.8, side: THREE.DoubleSide })), 0, 5.4, 0.72); for (const s of [-2.65, 2.65]) K.w(0.07, 1, 0.07, s, 5.3, 0.72, '#7a4c26'); };
  if (shown('fanus')) { const C1 = ['#ffb13d', '#e8483a', '#35b58a', '#4a9bea']; let i = 0; for (let x = -hw + 0.9; x < hw - 0.4; x += 1.55) fan(x, 2.82 - (i % 2) * 0.14, 0.62, 0.8, C1[i++ % 4]); for (let z = -2; z > -W.D + 1.5; z -= 2.6) { fan(-1.6, 2.65, z - 1.2, 1.35, C1[i++ % 4]); if (W.hw > 6) fan(2.6, 2.65, z - 1.2, 1.35, C1[i++ % 4]); } banner(DECOR.fanus.say); }
  if (shown('eid')) {
    const G = [], tri = (x, y, z, c, r = 0) => { const g = new THREE.CylinderGeometry(0.16, 0.16, 0.012, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, 1.25, 1).rotateY(r); G.push(part(at(g, x, y, z), c)); };
    for (let i = 0; i <= hw * 5; i++) tri(-hw + 0.1 + i * 0.4, 2.98 - Math.sin((i * 0.4 / 2.6 % 1) * Math.PI) * 0.22, 0.52, RGB[i % 5]); for (let z = -1.6; z > -W.D + 1; z -= 2.6) for (let i = 0; i <= hw * 4.6; i++) tri(-hw + 0.3 + i * 0.42, 3.12 - Math.sin((i / (hw * 4.6)) * Math.PI) * 0.45, z, RGB[(i + 1) % 5]);
    for (const x of [-3.9, -0.15]) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.2 + (i % 3) * 0.1, X = x + Math.cos(a) * r, Y = 2.1 + (i % 4) * 0.2, Z = 0.75 + Math.sin(a) * r * 0.6; G.push(part(at(ball(0.17, 14, 11).scale(1, 1.18, 1), X, Y, Z), RGB[i % 5]), part(at(cyl(0.004, 0.004, Y - 0.3, 4), (X + x) / 2, (Y + 0.1) / 2, 0.75), '#ffffff')); } add(mesh(merge(G), A.outMat)); banner(DECOR.eid.say);
  }
}

/** ژوورێکی ڕاستەقینە لەناو خانوویەکدا: دیوار، دەرگا و بنمیچ */
let ceil = null;
export function roomShell(add, { cx, w, d, h, door = 0.72, outer, inner, top, back, bare, gate, slot = 0, mat = T.stoneOut, plain, front, hole }) {
  /** بنمیچ بە کونی پلیکانەوە: hole [x0, x1, z0, z1] */
  const pierce = (a, b, c, e, f, o = [0, 0]) => { if (!hole) return f(a, b, c, e); const [p, q, r, s] = [hole[0] - o[0], hole[1] - o[0], hole[2] - o[1], hole[3] - o[1]]; for (const [u, v, m, n] of [[a, p, c, e], [q, b, c, e], [p, q, c, r], [p, q, s, e]]) if (v - u > 0.01 && n - m > 0.01) f(u, v, m, n); };
  U.uRooms.value[slot].set(cx - w / 2 + 0.1, cx + w / 2 - 0.1, -d - 0.25 + OZ, h);
  const GL = [], G = [], N = [], K = kit(), pl = (a, b, c, x, y, z) => G.push(tint(at(box(a, b, c), x, y, z), inner)), sn = (a, b, c, x, y, z) => N.push(tint(at(box(a, b, c), x, y, z), outer)), x0 = cx - w / 2, x1 = cx + w / 2;
  for (const s of [-1, 1]) { const pw = w / 2 - door; if (!front) sn(pw, h, 0.22, cx + s * (door + pw / 2), h / 2, -0.12); if (!front) pl(pw - 0.2, h, 0.06, cx + s * (door + pw / 2 - 0.1), h / 2, -0.26); if (gate && s < 0) { for (const [a, b] of [[-d - 0.25, gate - 0.65], [gate + 0.65, -0.25]]) pl(0.2, h, b - a, x0 + 0.1, h / 2, (a + b) / 2); pl(0.2, h - 2.15, 1.3, x0 + 0.1, (h + 2.15) / 2, gate); sn(0.06, top - h, d + 0.5, x0 - 0.01, (top + h) / 2, -d / 2 - 0.25); continue; }
    pl(0.2, h, d, cx + s * (w / 2 - 0.1), h / 2, -d / 2 - 0.25); sn(0.06, top, d + 0.5, cx + s * (w / 2 + 0.01), top / 2, -d / 2 - 0.25); }
  if (!front) sn(door * 2, h - 2.15, 0.22, cx, (h + 2.15) / 2, -0.12); if (!front) pl(door * 2, h - 2.15, 0.06, cx, (h + 2.15) / 2, -0.26); if (back) { for (const [a, b] of [[x0, back - 0.6], [back + 0.6, x1]]) { pl(b - a, h, 0.2, (a + b) / 2, h / 2, -d - 0.35); sn(b - a, h, 0.06, (a + b) / 2, h / 2, -d - 0.48); wall(a, b, -d - 0.52, -d - 0.24); } pl(1.2, h - 2.1, 0.2, back, (h + 2.1) / 2, -d - 0.35); sn(1.2, h - 2.1, 0.06, back, (h + 2.1) / 2, -d - 0.48); for (const s of [-1, 1]) K.w(0.1, 2.15, 0.36, back + s * 0.6, 1.07, -d - 0.37, '#7a4c26'); K.w(1.3, 0.12, 0.36, back, 2.12, -d - 0.37, '#7a4c26'); } else pl(w, h, 0.2, cx, h / 2, -d - 0.35); pierce(x0, x1, -d - 0.5, 0, (a, b, c, e) => sn(b - a, top - h, e - c, (a + b) / 2, (top + h) / 2 + 0.05, (c + e) / 2));
  if (!front) for (const s of [-1, 1]) K.w(0.1, 2.2, 0.34, cx + s * door, 1.1, -0.14, '#7a4c26'); if (!front) K.w(door * 2 + 0.2, 0.12, 0.34, cx, 2.16, -0.14, '#7a4c26');
  if (plain) add(new THREE.Mesh((() => { const L = []; pierce(-w / 2 + 0.05, w / 2 - 0.05, -d / 2 - 0.15, d / 2 + 0.15, (a, b, c, e) => L.push(part(new THREE.PlaneGeometry(b - a, e - c).rotateX(Math.PI / 2).translate((a + b) / 2, 0, (c + e) / 2), '#ffffff')), [cx, -d / 2 - 0.2]); return L.length > 1 ? merge(L) : L[0]; })(), ceil ??= new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 1, emissive: '#ffe9c8', emissiveIntensity: 0.42 })), cx, h, -d / 2 - 0.2); else for (let z = -0.8; z > -d; z -= 1) K.wg(at(cyl(0.08, 0.09, w - 0.3, 8).rotateZ(Math.PI / 2), cx, h - 0.04, z), '#a06a38'); if (!plain) K.w(w - 0.3, 0.05, d, cx, h + 0.03, -d / 2 - 0.25, '#c08a4e');
  if (!bare && !front) for (const s of [-1, 1]) for (const x of w > 10 ? [2.3, 4.4] : [2.6]) for (const y of top > 5.5 ? [1.35, 4.35] : [1.75]) {      // پەنجەرەکان
    const X = cx + s * x; if (w > 10 && s > 0 && x > 4) continue; { const sd = 0.45 + ((X * 7.3 + y) % 1 + 1) % 1 * 0.5; GL.push(tag(part(at(box(0.9, 1.1, 0.05), X, y, 0.005), '#7fb4cc'), TAG.win, sd), tag(part(at(cyl(0.45, 0.45, 0.05, 18).rotateX(Math.PI / 2), X, y + 0.55, 0.005), '#7fb4cc'), TAG.win, sd)); } for (const k of [-0.45, 0, 0.45]) K.w(0.05, k ? 1.1 : 1.55, 0.07, X + k, y + (k ? 0 : 0.22), 0.02, '#2f6f6b'); for (const k of [-0.55, 0, 0.55]) K.w(0.95, 0.05, 0.07, X, y + k, 0.02, '#2f6f6b');
    N.push(tint(at(box(1.15, 0.1, 0.3), X, y - 0.62, 0), '#fff0cf')); for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * Math.PI; N.push(tint(box(0.18, 0.18, 0.28).rotateZ(a).translate(X + Math.cos(a) * 0.56, y + 0.55 + Math.sin(a) * 0.56, -0.02), i === 4 ? '#c47a48' : '#fff0cf')); }
  }
  if (GL.length) add(mesh(merge(GL), A.outMat, false)); add(mesh(merge(N), mat, false)); add(mesh(merge(G), T.plaster, false)); { const g = new THREE.Group(); K.into(g); add(g); }
  if (!front) { wall(x0 - 0.1, cx - door, -0.32, 0); wall(cx + door, x1 + 0.1, -0.32, 0); } if (gate) { wall(x0 - 0.3, x0 + 0.2, -d - 0.5, gate - 0.65); wall(x0 - 0.3, x0 + 0.2, gate + 0.65, 0); } else wall(x0 - 0.3, x0 + 0.2, -d - 0.5, 0); wall(x1 - 0.2, x1 + 0.3, -d - 0.5, 0); if (!back) wall(x0, x1, -d - 1, -d - 0.24);
}
// ───────── دەرگاکان: یاریزان دەیانکاتەوە و دایاندەخات ─────────
const WANT = {}, OPEN = {};
/** along: 'x' دەرگای ڕووی شەقام، 'z' دەرگای نێوان دوو ژوور. دەرگاکە بەرەو ژوورەوە دەکرێتەوە */
export function doorAt(add, { key, x, z, w, h = 2.1, along = 'x', leaf: own, double = false, color = '#8a5a30', trim = '#d9ab4c', dir = 1, face }, to) {
  const g = new THREE.Group(), n = double ? 2 : 1, lw = w / n - 0.02, leaves = []; if (along === 'z') g.rotation.y = Math.PI / 2; add(g, x, 0, z);
  const d = { key, leaves, dir, open: OPEN[key] ?? 0, col: along === 'x' ? { x0: x - w / 2, x1: x + w / 2, z0: z - 0.07, z1: z + 0.07 } : { x0: x - 0.07, x1: x + 0.07, z0: z - w / 2, z1: z + w / 2 }, x, z: z + OZ }; d.col.z0 += OZ; d.col.z1 += OZ;
  for (let i = 0; i < n; i++) {
    const s = i ? -1 : 1, L = new THREE.Group(), K = kit(); L.position.x = -s * w / 2; if (own) { L.add(own(s)); g.add(L); hit(box(lw, h, 0.2), s * lw / 2, h / 2, 0, { type: 'door', ref: d }, L); leaves.push([L, s]); continue; } if (face) { K.w(lw, h - 0.03, 0.05, s * lw / 2, h / 2, 0, '#8a5238'); doorFace((a, b, c, X, Y, Z, col) => K.q(a, b, c, s * lw / 2 + X, Y, Z, col), lw, h); for (const zz of [-0.07, 0.07]) { K.q(0.14, 0.022, 0.03, s * (lw - 0.13), 1.02, zz, '#d2a347'); K.p(at(cyl(0.032, 0.032, 0.03, 12).rotateX(Math.PI / 2), s * (lw - 0.08), 1.02, zz * 0.7), '#d2a347'); } K.into(L); g.add(L); hit(box(lw, h, 0.2), s * lw / 2, h / 2, 0, { type: 'door', ref: d }, L); leaves.push([L, s]); continue; } K.w(lw, h - 0.03, 0.05, s * lw / 2, h / 2, 0, color); for (const q of [0.05, lw - 0.05]) K.w(0.1, h - 0.03, 0.075, s * q, h / 2, 0, '#6b421f'); for (const y of [0.08, h * 0.45, h - 0.09]) K.w(lw, 0.13, 0.075, s * lw / 2, y, 0, '#6b421f');
    for (const y of [h * 0.265, h * 0.72]) K.wg(at(box(0.24, 0.24, 0.085).rotateZ(Math.PI / 4), s * lw / 2, y), trim); for (const zz of [-0.07, 0.07]) K.p(at(ball(0.038, 9, 7), s * (lw - 0.1), 1.02, zz), '#d9a24a'); K.into(L); g.add(L); hit(box(lw, h, 0.2), s * lw / 2, h / 2, 0, { type: 'door', ref: d }, L); leaves.push([L, s]);
  }
  W.doors.push(d); swing(d); return d;
}
const swing = d => { const a = d.open * d.open * (3 - 2 * d.open) * 1.62 * d.dir; for (const [L, s] of d.leaves) L.rotation.y = s * a; };
export const setDoor = (key, on) => { WANT[key] = on; };
export const toggleDoor = d => { WANT[d.key] = d.open < 0.5; };
/** movers: کارمەند و کرێکارەکان، کە نزیک بوونەوە دەرگاکە خۆی دەکرێتەوە */
export function updateDoors(dt, movers, p) {
  for (const d of W.doors) {
    let on = WANT[d.key] || movers.some(m => m && Math.hypot(m.x - d.x, m.z - d.z) < 1.5); const c = d.col; if (!on && d.open > 0.05 && p.x > c.x0 - 0.5 && p.x < c.x1 + 0.5 && p.z > c.z0 - 0.55 && p.z < c.z1 + 0.55) on = true;      // یاریزان لەناو دەرگاکەدایە
    const v = d.open + Math.sign((on ? 1 : 0) - d.open) * Math.min(Math.abs((on ? 1 : 0) - d.open), dt * 2.4); if (v !== d.open) { d.open = OPEN[d.key] = v; swing(d); }
  }
}
// ───────── شەقام: یاریزان دەتوانێت بپەڕێتەوە بۆ ئەوبەر ─────────
export const STREET = [...[[-19.4, 4.4], [39.5, 4.4], [-28, 4.4], [28, 4.4], [-27.4, 13.8], [31, 13.8]].map(p => [...p, 0.2]), ...[-25.4, -9.2, 8.6, 12.8, 15.2].map(x => [x, 4.75, 0.2]), ...[-19.4, -11.7, -3.9, 7.9, 13.6, 22.8].map(x => [x, 13.7, 0.2]), ...LAMPS.map(([x, z]) => [x, z, 0.12]), ...BITS];
/** دار، گوڵدان، ستوونی گڵۆپ، ئۆتۆمبێل و بارهەڵگر */
export function streetHit(x, z, r) {
  if (z < 3.5) return false; if (STREET.some(([a, b, k]) => !(W.gone && b < 6 && a > W.gone[0] && a < W.gone[1]) && Math.hypot(x - a, z - b) < k + r)) return true; if (W.truckAt !== undefined && Math.abs(x - W.truckAt) < 3.1 + r && Math.abs(z - 6.95) < 1.1 + r) return true;
  return cars.some(c => Math.abs(x - c.position.x) < 2.05 + r && Math.abs(z - c.position.z) < 0.9 + r);
}
let curb2 = null; export const setCurb = f => { curb2 = f; };
export const curb = (z, x) => (!W.me?.fl && W.ramp?.(x, z) > 0 ? W.ramp(x, z) : W.stair && !W.me?.fl && stairK(x, z) >= 0 ? stairK(x, z) * W.stair.y : Math.abs(x) > 76 || z > 86 || z < -28 ? (x < -76 && z < 76 && !cityArea(x, z) ? curb2?.(z, x) || 0 : cityCurb(x, z)) : z > 5.3 && z < 13.1 ? (Math.abs(x) < 71 ? -0.12 : -0.12 + (Math.abs(x) - 71) * 0.018) : z > 13 && curb2 ? curb2(z, x) : 0);
export const doorShut = (x, z, r) => W.doors.some(d => d.open < 0.55 && x > d.col.x0 - r && x < d.col.x1 + r && z > d.col.z0 - r && z < d.col.z1 + r);
export const lampMat = () => lamps;
export function lampAt(add, x, y, z) { add(new THREE.Mesh(phone ? ball(0.09, 8, 6) : ball(0.09, 12, 9), lamps), x, y, z); add(mesh(merge([part(at(lathe([[0.03, 0.2], [0.17, 0.02], [0.02, 0.18]], 14), 0, 0), '#b77c33'), part(at(cyl(0.01, 0.01, 0.45, 5), 0, 0.4), '#5b3f22')]), A.mat, false), x, y, z); }
/** مزگەوتی گەڕەک: سادە و بێ ڕازاندنەوە */
const CROWD = []; let crowd, mine;
/** ren نوێکراوەتەوە (پڕۆژەی شار)، big گەورەکراوە (کارەکانم)، work کرێکار لەسەرییەتی */
export const mosqueState = () => { const L = S.emp?.mosque || [], p = (S.city?.mizgawt || 0) / 900000; return { ren: p >= 1, big: L.some(d => S.day >= d), work: (p > 0.02 && p < 1) || L.some(d => S.day < d) }; };
export const mosqueKey = () => Object.values(mosqueState()).join() + streetLevel();
function mosque(add0, hw, P) {
  const st = mosqueState(), { big } = st, zo = -YARD - 0.1, cx = hw + 6.2 + SIDE, w = big ? 19.1 : 11.6, d = big ? 13.4 : 9, add = (o, x = 0, y = 0, z = 0) => add0(o, x, y, z + zo); W.mosque = { x: cx, z: zo, door: { x: cx, z: zo + 0.7 }, gate: { x: cx, z: 1.2 }, spot: { x: cx, z: zo - d + 4.4 }, w, d, key: mosqueKey() }; W.zones.push([cx - 5.7, cx + 5.7, zo - 0.5, 0], [cx - w / 2, cx + w / 2, zo - d - 1, zo]);
  mosqueYard({ add: add0, mesh, wall, tree, globe, P }, cx, st); board(add0, 'مزگەوتی گەڕەک', cx, 3.42, -0.1, 1.9); shift(zo); mosqueShell({ add, mesh, kit, wall }, cx, w, d, { big, zo });
  doorAt(add, { key: 'mosque', x: cx, z: -0.14, w: 1.8, double: true, color: '#2c6b4a' });
  board(add, 'مزگەوت', cx, 3.27, 2.1, 1.25); hit(box(1.6, 1.2, 1.6), cx, 0.5, 4.4 - d, { type: 'mat' }); hit(box(0.5, 1.7, 2.4), cx + w / 2 - 0.4, 0.85, -4.7, { type: 'waqf' }); shift(0);
  // نوێژخوێنان
  crowd = new THREE.Group(); crowd.userData.keep = true; store.add(crowd); CROWD.length = 0; const bz = zo - d, half = big && tier() ? 5 : 3;
  const one = (kind, x, z) => { const o = barefoot(person(kind)); o.g.position.set(x, 0, z); o.g.rotation.y = Math.PI; crowd.add(o.g); CROWD.push(o); return o; }; one('imam', cx, bz + 1.5); for (let r2 = 0; r2 < 2; r2++) for (let i = -half; i <= half; i++) { if (r2 && !i) continue; one('men', cx + i * 0.72, bz + 3.2 + r2 * 1.2); } mine = one('me', cx, bz + 4.4); crowd.visible = false; const im = CROWD[0].g; W.imamOnMinbar = on => { if (on) { im.position.set(cx + 1.75, 0.72, bz + 0.45); im.rotation.y = 0; } else { im.position.set(cx, 0, bz + 1.5); im.rotation.y = Math.PI; } };
}
/** دەرخستنی نوێژخوێنان؛ لە کاتی وتاردا ئیمام بەپێوەیە */
export function congregation(show, pose, dt, self = false) { if (!crowd) return; crowd.visible = show; if (mine) mine.g.visible = self; if (show) CROWD.forEach((o, i) => pray(o, !i && o.g.position.y ? 'stand' : pose, dt)); W.jumCrowd?.(show, pose, dt); }
export function board(add, txt, x, y, z, w) { const [c, g] = canvas(512, 128); g.fillStyle = '#7a4c26'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#d9ab4c'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 108); g.fillStyle = '#fbf0d6'; fitText(g, t(txt), 256, 66, 420, 78); add(new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.7 })), x, y, z); }

function counter(add) {
  const K = kit(), { x, z } = W.counter, g = new THREE.Group();
  FIT.checkout(K);
  K.q(0.11, 0.045, 0.2, -0.3, 0.96, -0.86, '#26313a'); K.q(0.08, 0.004, 0.07, -0.3, 0.985, -0.9, '#8fd0b0');   // ئامێری کارت
  K.q(0.17, 0.1, 0.14, 0.2, 0.985, -0.56, '#e4e6e6'); K.q(0.1, 0.012, 0.03, 0.2, 1.038, -0.56, '#24262b'); K.q(0.04, 0.012, 0.012, 0.25, 1.0, -0.488, '#39b36a');   // چاپکەری پسوولە
  K.q(0.24, 0.03, 0.26, 0.12, 0.945, -0.36, '#2b2d33'); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1a2226', roughness: 0.08, metalness: 0.4 })); gl.position.set(0.12, 0.962, -0.36); g.add(gl); const bm = new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0.35 }); for (const r of [0, 1]) { const l = new THREE.Mesh(box(r ? 0.006 : 0.17, 0.002, r ? 0.17 : 0.006), bm); l.position.set(0.12, 0.965, -0.36); g.add(l); } let bT = 0; W.beam = () => { bm.opacity = 1; clearTimeout(bT); bT = setTimeout(() => { bm.opacity = 0.35; }, 160); };      // سکانەر
  K.into(g); add(g, x, 0, z); wall(x - 0.46, x + 0.46, z - 1.2, z + 1.2); hit(box(1, 1.5, 2.5), x, 0.8, z, { type: 'counter' });
}
function office(add) {
  const K = kit(), g = new THREE.Group(), { x, z } = W.desk;
  K.w(0.85, 0.06, 1.6, 0, 0.76, 0, '#b5793f'); for (const s of [-0.74, 0.74]) K.w(0.78, 0.74, 0.05, 0, 0.37, s, '#8a5a30'); K.w(0.04, 0.4, 1.45, -0.36, 0.55, 0, '#8a5a30');
  K.q(0.05, 0.5, 0.84, -0.17, 1.14, 0.1, '#22242a'); K.q(0.05, 0.12, 0.08, -0.19, 0.85, 0.1, '#22242a'); K.q(0.2, 0.02, 0.3, -0.17, 0.8, 0.1, '#22242a'); K.q(0.17, 0.02, 0.46, 0.17, 0.8, 0.1, '#3a3d44');
  // سەماوەر و پیاڵەی چای
  K.p(at(lathe([[0, 0], [0.07, 0], [0.05, 0.05], [0.09, 0.11], [0.1, 0.2], [0.07, 0.27], [0.05, 0.29], [0.06, 0.31], [0, 0.33]], 18), -0.12, 0.79, -0.58), '#c98a35'); K.p(at(cyl(0.012, 0.012, 0.08, 6).rotateZ(1.3), 0, 0.9, -0.58), '#a86f24');
  for (const [a, b] of [[0.18, -0.5], [0.24, -0.64]]) { K.p(at(cyl(0.05, 0.045, 0.01, 14), a, 0.796, b), '#f3ead2'); K.p(at(lathe([[0, 0], [0.024, 0], [0.018, 0.035], [0.03, 0.07], [0, 0.07]], 12), a, 0.8, b), '#9c3a14'); }
  K.into(g); add(g, x, 0, z);
  const [c, ctx] = canvas(512, 308); screenCtx = ctx; screenTex = texture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.44), new THREE.MeshBasicMaterial({ map: screenTex })); m.rotation.y = Math.PI / 2; add(m, x - 0.14, 1.14, z + 0.1); drawScreen();
  wall(-W.hw, x + 0.45, z - 0.85, z + 0.82); hit(box(1, 1.5, 1.7), x, 0.8, z, { type: 'computer' });
}
/** کەلوپەلی کوردی: گونیەی دانەوێڵە، کووپە، تەختەبەند و گوڵدان */
function props(add, hw, K) {
  const jar = (x, z, s, c) => K.p(at(lathe([[0, 0], [0.12, 0], [0.24, 0.22], [0.25, 0.42], [0.13, 0.66], [0.12, 0.72], [0.16, 0.76], [0.11, 0.76], [0, 0.6]], 18).scale(s, s, s), x, 0, z), c);
  jar(-3.55, 0.6, 1, '#b5683c'); jar(-4.1, 0.55, 0.72, '#a3582f'); wall(-4.35, -3.3, 0.2, 0.9);
  const pot = (x, z) => { K.p(at(lathe([[0, 0], [0.13, 0], [0.18, 0.26], [0.2, 0.27], [0.17, 0.25], [0, 0.23]], 14), x, 0, z), '#a8522f'); for (let i = 0; i < 9; i++) K.p(at(ball(0.07, 7, 5), x + Math.cos(i * 2.4) * 0.1, 0.33 + (i % 3) * 0.07, z + Math.sin(i * 2.4) * 0.1), i % 3 ? '#4d7033' : '#c2304a'); };
  for (const [a, b] of spans(hw).open) if (b < -5 || a > 4) { pot((a + b) / 2 - 0.5, 0.46); pot((a + b) / 2 + 0.5, 0.46); }
  if (hw > 4) { const w = hw < 6 ? 1.2 : 1.7, x = hw < 6 ? hw - 0.64 : hw - 1.05; K.w(w, 0.07, 0.55, x, 0.45, 0.62, '#b5793f'); for (const s of [0.1 - w / 2, w / 2 - 0.1]) K.w(0.07, 0.45, 0.5, x + s, 0.22, 0.62, '#8a5a30'); const m = mesh(at(box(w - 0.2, 0.05, 0.5), 0, 0), new THREE.MeshStandardMaterial({ map: kilimTexture(6, 2), roughness: 0.95 })); add(m, x, 0.51, 0.62); wall(x - w / 2 - 0.05, x + w / 2 + 0.05, 0.2, 0.95); }
  // ماتۆڕی گەیاندن
  { W.bike.x = hw - 1.5; const { x, z } = W.bike, q = kit(), g = new THREE.Group(); for (const s of [-0.55, 0.55]) { q.p(at(new THREE.TorusGeometry(0.25, 0.055, 8, 20), s, 0.3), '#1d1d20'); q.p(at(cyl(0.13, 0.13, 0.05, 12).rotateX(Math.PI / 2), s, 0.3), '#9aa0a4'); } q.p(at(soft(0.62, 0.22, 0.2, 0.08), 0.05, 0.56), '#a3242f'); q.p(at(soft(0.55, 0.1, 0.22, 0.045), -0.35, 0.72), '#26262b'); q.p(at(cyl(0.025, 0.025, 0.7, 8).rotateZ(0.35), 0.5, 0.62), '#7a7f84'); q.p(at(cyl(0.018, 0.018, 0.62, 8).rotateX(Math.PI / 2), 0.38, 0.97), '#26262b'); q.p(at(soft(0.42, 0.36, 0.42, 0.03), -0.62, 0.98), '#dd8a2c'); }
}
function childArt() {
  const [c, g] = canvas(420, 300); g.fillStyle = '#fffdf5'; g.fillRect(0, 0, 420, 300); g.lineCap = g.lineJoin = 'round'; const wob = (x, y) => [x + Math.random() * 5 - 2.5, y + Math.random() * 5 - 2.5], ln = (col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...wob(...q))); g.stroke(); }, fill = (col, x, y, w, h) => { for (let i = 0; i < h; i += 7) ln(col, 6, [x, y + i], [x + w, y + i + 4]); };
  fill('#7cc36a', 12, 252, 396, 34); fill('#e6b35a', 110, 130, 200, 118); fill('#c8352e', 96, 96, 228, 32); fill('#2f86d1', 130, 158, 50, 40); fill('#2f86d1', 242, 158, 50, 40); fill('#8a5a30', 190, 172, 40, 76); ln('#5a3520', 5, [110, 130], [110, 250], [310, 250], [310, 130]);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(60, 58, 27, 0, 7); g.fill(); for (let i = 0; i < 9; i++) { const a = i * 0.7; ln('#ffb02e', 5, [60 + Math.cos(a) * 34, 58 + Math.sin(a) * 34], [60 + Math.cos(a) * 50, 58 + Math.sin(a) * 50]); } for (const [x, col] of [[38, '#e0457b'], [70, '#8a4fd0'], [345, '#e0457b'], [380, '#ff8a2e']]) { ln('#3f8f3a', 5, [x, 256], [x, 214]); g.fillStyle = col; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.26) * 11, 206 + Math.sin(i * 1.26) * 11, 8, 0, 7); g.fill(); } }
  g.fillStyle = '#c0392b'; g.beginPath(); g.arc(362, 60, 13, Math.PI, 0); g.arc(388, 60, 13, Math.PI, 0); g.lineTo(375, 92); g.fill(); return texture(c);
}
function decor(add, hw, D) {
  if (S.ev.art) { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.64), new THREE.MeshStandardMaterial({ map: childArt(), roughness: 0.9 })); a.rotation.set(0, -Math.PI / 2, 0.05); add(a, hw - 0.03, 1.72, -1.1); }
  const rug = (w, d, c, r, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: kilimTexture(c, r), roughness: 0.96 })); m.receiveShadow = true; add(m, x, 0.012, z); }; rug(1.35, 2.7, 4, 8, -2, -1.75);
  const y = 2.78, side = (keys, s) => { const n = Math.min(keys.length, Math.floor((D - 1.2) / 2.9)); for (let i = 0; i < n; i++) { const f = frame(keys[i]); f.rotation.y = -s * Math.PI / 2; const z = -1.95 - i * 2.9; if (s > 0 && W.stair && z < W.stair.zf + 1 && z > W.stair.zt - 1) { f.position.set(hw - 0.05, 2.2, z); W.upArt.push(f); } else add(f, s * (hw - 0.04), y, z); } };
  side(WALLS.left, -1); side(WALLS.right, 1);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.12), new THREE.MeshStandardMaterial({ map: cloth(2.7, 1.12), roughness: 0.9 })); add(b, 0, 2.95, -D + 0.1); const K = kit(); K.wg(at(cyl(0.03, 0.03, 2.95, 8).rotateZ(Math.PI / 2), 0, 3.52, -D + 0.13), '#8a5a30'); for (const s of [-1.5, 1.5]) K.p(at(ball(0.05, 10, 8), s, 3.52, -D + 0.13), '#d9a24a'); K.into(store);
  for (const [txt, x, z, r] of [['کاشێر', 2.9, -1.9, -Math.PI / 2], ['کۆگا', hw - 0.58, GATE, 0]]) { const [c, g] = canvas(512, 128); g.fillStyle = '#7a4c26'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#d9ab4c'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 108); g.fillStyle = '#fbf0d6'; fitText(g, t(txt), 256, 66, 420, 74); const m = () => new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.275), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.7 })); const a = m(); a.rotation.y = r; add(a, x, r ? 2.5 : 2.42, z); const q = m(); q.rotation.y = r ? -r : Math.PI; r ? add(q, x + 0.012, 2.5, z) : add(q, x, 2.42, z - 0.012); }
}
/** کۆگا: لە تەنیشتی ڕاستی دووکانەکە، بە دەرگای گەورەی سەر شەقام (بۆ بار) و دەرگایەک بۆ ناو دووکان */
function storeroom(add, hw) {
  const { x0, x1, cx, z } = W.room, K = kit(), LK = STYLES[S.look.style] || STYLES.base;
  roomShell(add, { cx, w: 6, d: 4.9, h: 3.1, door: 1.1, outer: LK.stone, inner: '#e6dac4', top: 4.15, bare: true, gate: GATE, slot: 2, mat: T.ashlar });
  add(mesh(tint(new THREE.PlaneGeometry(6.4, 5.2).rotateX(-Math.PI / 2), '#b3a894'), T.pave, false), hw + 3.15, 0.003, -2.6); K.q(6.3, 0.16, 0.86, cx + 0.12, 4.2, 0, '#d6cfbf');
  for (const s of [-1, 1]) K.w(0.62, 2.2, 0.1, hw + 0.25, 1.1, GATE + s * 0.65, '#7a4c26'); K.w(0.62, 0.1, 1.4, hw + 0.25, 2.18, GATE, '#7a4c26');
  doorAt(add, { key: 'store', x: cx, z: -0.14, w: 2.12, double: true, color: '#7a5a34' }); doorAt(add, { key: 'gate', x: hw + 0.25, z: GATE, w: 1.2, along: 'z', dir: -1, color: '#a56a38' });
  board(add, 'کۆگا', cx, 2.62, 0.02, 1.9); for (const x of [-1.5, 1.5]) lampAt(add, cx + x, 2.35, -2.5);
  // ڕەفەکانی کۆگا
  const w = 5.4, a = x0 + 0.12, rz = z + 0.28; for (const y of [0.12, 0.72, 1.32, 1.92]) { K.w(w, 0.05, 0.66, a + w / 2, y - 0.025, rz, '#b98550'); K.q(w, 0.075, 0.03, a + w / 2, y - 0.035, rz + 0.33, '#d9772c'); } for (let i = 0; i <= 5; i++) { const X = a + 0.03 + i * (w - 0.06) / 5; for (const s of [-0.3, 0.3]) K.q(0.065, 2.45, 0.065, X, 1.225, rz + s, '#2d5f80'); for (const y of [0.42, 1.02, 1.62]) K.p(at(box(0.02, 0.03, 0.62).rotateX(0.62), X, y, rz), '#2d5f80'); }
  sideRack(add, K); stockBoard(add, x0 + 0.13, 1.9, -1.42); wall(a - 0.1, a + w, rz - 0.4, rz + 0.33);
  // گالیسکەی بار
  { const X = x0 + 1.15, Z = -0.95; K.q(0.06, 1.15, 0.05, X - 0.2, 0.68, Z, '#a3242f'); K.q(0.06, 1.15, 0.05, X + 0.2, 0.68, Z, '#a3242f'); for (const y of [0.4, 0.8, 1.2]) K.q(0.44, 0.05, 0.05, X, y, Z, '#a3242f'); K.q(0.46, 0.03, 0.3, X, 0.09, Z - 0.16, '#8d9296'); for (const s of [-0.27, 0.27]) K.p(at(cyl(0.13, 0.13, 0.06, 14).rotateZ(Math.PI / 2), X + s, 0.14, Z + 0.06), '#1d1d20'); wall(X - 0.32, X + 0.32, Z - 0.3, Z + 0.15); }
  // پاڵێتی کارتۆنە بەتاڵەکان: یاریی کەڵەکەکردن
  const lf = S.up?.floor2 || S.up?.depot, px = lf ? x0 + 0.62 : x1 - 0.55, pz = lf ? -2.1 : -1.7; K.w(0.86, 0.05, 0.76, px, 0.12, pz, '#c98d55'); for (const s of [-0.34, 0, 0.34]) K.w(0.08, 0.09, 0.76, px + s, 0.05, pz, '#8a5a30'); [[0, 0.33, 0, 0.62], [0.05, 0.7, 0.4, 0.56], [-0.04, 1.04, -0.3, 0.48]].forEach(([dx, y, r, w1], i) => { K.p(at(box(w1, 0.34, w1 * 0.8).rotateY(r), px + dx, y, pz), ['#c9a066', '#b98a52', '#d4ae78'][i]); K.p(at(box(w1 + 0.004, 0.07, 0.09).rotateY(r), px + dx, y + 0.06, pz), '#a3242f'); }); wall(px - 0.45, px + 0.45, pz - 0.4, pz + 0.4); hit(box(1, 1.5, 0.9), px, 0.75, pz, { type: 'stack' });
  const g = new THREE.Group(); K.into(g); add(g);
}
/** ڕەفەی تەنیشت، یان ساردخانە ئەگەر کڕدرابێت */
function sideRack(add, K) {
  const x = W.room.x1 - 0.36, z = -3.7, cold = S.tools?.cold; wall(x - 0.36, x + 0.4, z - 1.05, z + 1.05);
  if (!cold) { for (const y of [0.12, 0.72, 1.32, 1.92]) { K.w(0.66, 0.05, 2, x, y - 0.025, z, '#b98550'); K.q(0.03, 0.075, 2, x - 0.33, y - 0.035, z, '#d9772c'); } for (const s of [-0.98, 0, 0.98]) for (const q of [-0.3, 0.3]) K.q(0.065, 2.45, 0.065, x + q, 1.225, z + s, '#2d5f80'); return; }
  const g = new THREE.Group(), k = kit(); k.q(0.05, 2.6, 2.1, 0.36, 1.3, 0, '#e8eef0'); for (const s of [-1.05, 1.05]) k.q(0.78, 2.6, 0.07, 0, 1.3, s, '#dfe7ea'); k.q(0.78, 0.09, 2.16, 0, 2.62, 0, '#dfe7ea'); k.q(0.78, 0.07, 2.16, 0, 0.035, 0, '#2b3a40'); for (const y of [0.12, 0.72, 1.32, 1.92]) k.q(0.68, 0.03, 2.02, 0, y - 0.015, 0, '#f7fbfc'); for (const s of [-0.35, 0.35]) k.q(0.05, 2.5, 0.05, -0.38, 1.3, s, '#9aa7ad'); for (const s of [-1.02, 1.02]) k.q(0.05, 2.5, 0.06, -0.38, 1.3, s, '#9aa7ad'); k.q(0.05, 0.3, 2.1, -0.39, 2.44, 0, '#1f6f8f'); for (const s of [-0.7, 0, 0.7]) k.q(0.03, 0.7, 0.025, -0.42, 1.25, s + 0.27, '#c9cdd0'); k.into(g); const gm = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.25).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#cfeffa', transparent: true, opacity: 0.14, roughness: 0.05, depthWrite: false })); gm.position.set(-0.375, 1.2, 0); g.add(gm); const l = new THREE.Mesh(box(0.03, 0.03, 2), new THREE.MeshBasicMaterial({ color: '#e6fbff' })); l.position.set(-0.3, 2.26, 0); g.add(l);
  const [c, x2] = canvas(512, 72); x2.fillStyle = '#1f6f8f'; x2.fillRect(0, 0, 512, 72); x2.fillStyle = '#eafaff'; fitText(x2, `${t('ساردخانە')}  ٤°`, 256, 38, 440, 50); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.27), new THREE.MeshBasicMaterial({ map: texture(c) })); m.rotation.y = -Math.PI / 2; m.position.set(-0.418, 2.44, 0); g.add(m); add(g, x, 0, z);
}
// ───── تابلۆی ژمارەی کاڵاکان ─────
let bCtx = null, bTex = null, bKey = '';
function stockBoard(add, x, y, z) { const [c, g] = canvas(1024, 720); bCtx = g; bTex = texture(c); bKey = ''; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.14), new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.9 })); m.rotation.y = Math.PI / 2; add(m, x + 0.022, y, z); const K = kit(); K.w(0.03, 1.24, 1.72, x, y, z, '#7a4c26'); K.w(0.08, 0.04, 1.5, x + 0.04, y - 0.64, z, '#a8743f'); const o = new THREE.Group(); K.into(o); add(o); drawBoard([]); }
/** ids: کاڵا ناسراوەکان؛ کەمترینەکان لە سەرەوەن */
export function drawBoard(ids) {
  if (!bCtx) return; const R = ids.map(id => { let a = 0, b = 0; for (const f of racks()) for (const s of f.slots) if (s.id === id) a += s.n; for (const q of S.boxes) if (q.id === id) b += q.n; return [id, a, b]; }).sort((p, q) => p[1] + p[2] - q[1] - q[2]).slice(0, 20), key = R.join() + S.lang; if (key === bKey) return; bKey = key;
  const g = bCtx; g.fillStyle = '#20433c'; g.fillRect(0, 0, 1024, 720); g.fillStyle = '#ffffff08'; for (let i = 0; i < 40; i++) g.fillRect((i * 173) % 1024, (i * 97) % 720, 180, 3); g.fillStyle = '#fbeec2'; fitText(g, t('ژمارەی کاڵاکان'), 512, 46, 700, 54); g.fillRect(40, 82, 944, 3);
  if (!R.length) { fitText(g, t('هێشتا هیچ کاڵایەک نییە'), 512, 380, 700, 46); } R.forEach(([id, a, b], i) => { const c = i < 10 ? 0 : 1, X = 984 - c * 492, Y = 116 + (i % 10) * 60, low = a + b <= Math.max(2, byId[id].box * 0.3); g.fillStyle = low ? '#ff9d86' : '#f4f0e0'; g.textAlign = 'right'; g.font = "33px 'Rudaw'"; const n = t(byId[id].name), w = g.measureText(n).width; g.save(); g.translate(X, Y); g.scale(Math.min(1, 226 / w), 1); g.fillText(n, 0, 0); g.restore(); g.textAlign = 'center'; g.fillText(num(a), X - 290, Y); g.fillStyle = '#9fd6c4'; g.fillText(num(b), X - 385, Y); g.fillStyle = '#ffffff14'; g.fillRect(X - 440, Y + 27, 440, 2); }); g.textAlign = 'center'; g.fillStyle = '#fbeec2'; g.font = "24px 'Rudaw'"; g.fillText(t('ڕەفە'), 694, 100); g.fillText(t('کۆگا'), 599, 100); g.fillText(t('ڕەفە'), 202, 100); g.fillText(t('کۆگا'), 107, 100); bTex.needsUpdate = true;
}
/** سەبەتەی زبڵی ناو دووکان و کۆنتەینەری دەرەوە */
function bins(add, hw) {
  const x = hw - 1.12, z = -0.42, P = [], q = (g, c) => P.push(part(g, c)); q(at(lathe([[0.15, 0], [0.19, 0.5], [0.2, 0.52], [0.185, 0.52], [0.14, 0.03], [0, 0.03]], 20), x, 0, z), '#2d7a72'); q(at(new THREE.TorusGeometry(0.195, 0.014, 6, 24).rotateX(Math.PI / 2), x, 0.52, z), '#c49a4a'); const m = mesh(merge(P), A.mat); add(m); const f = new THREE.Mesh(merge([part(ball(0.16, 14, 9).scale(1, 0.55, 1), '#e8e2d2'), ...[0, 1, 2, 3, 4].map(i => part(at(soft(0.09, 0.05, 0.07, 0.015).rotateY(i).rotateZ(0.4), Math.cos(i * 1.3) * 0.08, 0.06, Math.sin(i * 1.3) * 0.08), ['#c9a066', '#a3242f', '#f4ecd8', '#5b9a3d', '#d9b45c'][i]))]), A.mat); add(f, x, 0.2, z); { const sack = (s, c) => [part(ball(0.2 * s, 14, 10).scale(1, 0.92, 0.95), c), part(at(new THREE.ConeGeometry(0.09 * s, 0.16 * s, 9), 0, 0.2 * s, 0), c), part(at(new THREE.TorusGeometry(0.045 * s, 0.014, 5, 12).rotateX(Math.PI / 2), 0, 0.17 * s, 0), '#e9c46a')], B = [[-0.44, 0.02, 1.15, '#26282c'], [-0.3, -0.42, 1, '#2f3a34'], [-0.72, -0.3, 1.1, '#26282c']].map(([a, b, s, c]) => { const m = mesh(merge(sack(s, c)), A.mat); m.userData.keep = true; add(m, x + a, 0.18 * s, z + b); m.visible = false; return m; }); W.binAt = { x: x - 0.25, z: z - 0.15 }; W.sacks = k => B.forEach((m, i) => { m.visible = k >= [0.5, 0.75, 0.98][i]; }); }
  W.syncTrash = k => { f.visible = k > 0.05; f.position.y = 0.1 + k * 0.42; W.sacks(k); }; W.syncTrash(Math.min(1, (S.trash || 0) / 10)); wall(x - 0.2, x + 0.2, z - 0.2, z + 0.25); hit(box(1.1, 0.8, 0.85), x - 0.3, 0.4, z - 0.12, { type: 'bin' });
  const X = W.room.cx + 2.1, Z = 0.62, D = []; const d = (g, c) => D.push(part(g, c)); d(at(soft(1.25, 0.78, 0.72, 0.05), X, 0.58, Z), '#3f7d5a'); for (let i = 0; i < 5; i++) d(at(box(0.05, 0.66, 0.02), X - 0.48 + i * 0.24, 0.58, Z + 0.365), '#356b4c'); d(at(soft(1.32, 0.07, 0.42, 0.02).rotateX(-0.2), X, 1.04, Z - 0.16), '#2f5f44'); d(at(soft(1.32, 0.07, 0.4, 0.02).rotateX(0.22), X, 1.0, Z + 0.2), '#356b4c'); for (const s of [-1, 1]) for (const e of [-0.24, 0.24]) d(at(cyl(0.08, 0.08, 0.05, 14).rotateZ(Math.PI / 2), X + s * 0.5, 0.09, Z + e), '#17181a'); for (const s of [-1, 1]) d(at(cyl(0.025, 0.025, 0.16, 8).rotateZ(Math.PI / 2), X + s * 0.68, 0.75, Z), '#c9cdd0'); add(mesh(merge(D), A.outMat)); wall(X - 0.68, X + 0.68, Z - 0.4, Z + 0.42); hit(box(1.4, 1.3, 1), X, 0.65, Z, { type: 'dump' });
}
export const inStore = (x, z) => x > W.room.x0 - 0.3 && x < W.room.x1 + 0.2 && z < 0 && z > W.room.z - 0.3;
/** شوێنە بەردەستەکانی کۆگا بۆ کارتۆن */
export function storeSpot(id) {
  const cold = id && S.tools?.cold && ['cold', 'meat', 'produce'].includes(byId[id].dept), side = () => { for (const y of [0.12, 0.72, 1.32, 1.92]) for (const zz of [-4.32, -3.7, -3.08]) if (!used(W.room.x1 - 0.36, y, zz)) return { x: W.room.x1 - 0.36, y, z: zz }; };
  const x0 = W.room.x0 + 0.45, z = W.room.z + 0.28, used = (x, y, zz) => S.boxes.some(b => !b.held && Math.hypot(b.x - x, b.z - zz) < 0.3 && Math.abs((b.y || 0) - y) < 0.2);
  if (cold) { const s = side(); if (s) return s; } for (const y of [0.12, 0.72, 1.32, 1.92]) for (let i = 0; i < 9; i++) if (!used(x0 + i * 0.58, y, z)) return { x: x0 + i * 0.58, y, z }; if (!S.tools?.cold) { const s = side(); if (s) return s; }
  for (let k = 0; k < 4; k++) for (let i = 0; i < 5; i++) if (!used(x0 + 1.5 + i * 0.6, k * 0.365, z + 1.35)) return { x: x0 + 1.5 + i * 0.6, y: k * 0.365, z: z + 1.35 };
  return { x: x0 + 1.5, y: 1.5, z: z + 1.35 };
}
/** ڕەفەیەک کە کەوتووەتە بەردەم دەرگای کۆگاکە، دەگوازرێتەوە */
/** پلیکانەکەی ناو دووکان: لە تەنیشت دیواری ڕاست، لە پشت دەرگای کۆگا */
const stairPlan = () => (S.up?.floor2 ? { x: W.hw - 0.72, x0: W.hw - 1.36, x1: W.hw - 0.08, zf: -4.55, zt: -10.95, zh: -4.55 - 6.4 * 0.31, y: 4.72 } : null);
/** چەند بەرز بوویتەوە لەسەر پلیکانەکە: ٠ تا ١، یان −١ ئەگەر لەسەری نیت */
export const stairK = (x, z) => { const p = W.stair; return p && x > p.x0 - 0.02 && x < p.x1 + 0.1 && z < p.zf && z > p.zt ? (p.zf - z) / (p.zf - p.zt) : -1; };
const stairKeep = () => { const p = stairPlan(); return p ? [{ x0: p.x0 - 0.12, x1: W.hw + 0.1, z0: p.zt - 0.15, z1: p.zf + 0.9 }] : []; };
function clearGate() { for (const f of S.fixtures) { if (f.fl) continue; const F = FIXTURES[f.kind], hx = (f.r % 2 ? F.d : F.w) / 2, hz = (f.r % 2 ? F.w : F.d) / 2, k = stairKeep()[0]; if ((f.x + hx > W.hw - 1.05 && f.z + hz > GATE - 0.7 && f.z - hz < GATE + 0.7) || (k && f.x + hx > k.x0 && f.z + hz > k.z0 && f.z - hz < k.z1)) { const s = autoSpot(f.kind), u = !s && k && !isTill(f.kind) && f.kind !== 'oven' && autoSpot(f.kind, 1); if (s) Object.assign(f, s); else if (u) Object.assign(f, u, { fl: 1 }); } } }
export function hit(geo, x, y, z, data, to = store) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, to === store ? z + OZ : z); m.userData = data; to.add(m); W.hits.push(m); return m; }

// ───────── ڕەفەکان ─────────
const BODY = {
  till: K => tillBody(K), self: K => selfBody(K),
  shelf: K => FIT.shelf(K), bakery: K => FIT.bakery(K), fridge: K => FIT.fridge(K, 1), produce: K => FIT.produce(K),
  oven(K) {                                                             // تەنووری گڵ و مێزی نان
    for (const [y, z, d] of [[0.62, 0.3, 0.44], [1.02, 0, 0.44]]) { K.w(1.16, 0.04, d, -0.6, y - 0.02, z, '#c98d55'); K.w(1.16, 0.1, 0.03, -0.6, y - 0.07, z + d / 2, '#8a5426'); } for (const s of [-1.17, -0.03]) { K.w(0.05, 1, 0.98, s, 0.5, 0.02, '#7a4c26'); } K.w(1.16, 0.1, 0.94, -0.6, 0.05, 0.02, '#6b421f'); K.w(1.14, 0.9, 0.04, -0.6, 0.5, -0.45, '#a87040');
    const x = 0.6; K.q(1.14, 0.62, 1.04, x, 0.31, 0, '#c9a877'); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) K.p(at(soft(0.27, 0.135, 0.03, 0.012), x - 0.43 + i * 0.285 + (r % 2) * 0.03 - 0.015, 0.085 + r * 0.15, 0.525), ['#b98a58', '#c79a66', '#ad7f50'][(r * 3 + i) % 3]); K.p(at(lathe([[0.46, 0], [0.5, 0.08], [0.47, 0.34], [0.36, 0.56], [0.25, 0.64], [0.23, 0.62], [0.33, 0.52], [0.42, 0.3], [0.42, 0]], 30), x, 0.62, -0.02), '#b5683c'); K.p(at(new THREE.TorusGeometry(0.245, 0.035, 8, 28).rotateX(Math.PI / 2), x, 1.26, -0.02), '#8a4a2a'); for (let i = 0; i < 12; i++) K.p(at(box(0.05, 0.05, 0.012).rotateZ(Math.PI / 4), 0, 0.86, 0.488).rotateY(i * 0.5236).translate(x, 0, -0.02), i % 2 ? '#f1e2c2' : '#2d7a72');
    K.p(at(cyl(0.13, 0.17, 1.2, 14), x, 2.55, -0.36), '#8d7a62'); K.w(2.3, 0.3, 0.05, 0, 1.72, -0.46, '#c98d55'); for (const s of [-1.1, 1.1]) K.w(0.07, 1.8, 0.07, s, 0.92, -0.46, '#6b421f'); K.wg(at(cyl(0.014, 0.014, 0.95, 7).rotateZ(0.12), 1.12, 0.95, 0.42), '#a8743f'); K.p(at(cyl(0.085, 0.085, 0.02, 18).rotateX(Math.PI / 2), 1.06, 1.44, 0.42), '#d9c4a0'); K.p(at(lathe([[0, 0], [0.13, 0], [0.16, 0.2], [0.13, 0.27], [0.15, 0.3], [0, 0.29]], 16), 0.13, 0.62, 0.34), '#e8dcc0');
  },
  wear(K) {                                                             // ڕەفەی خوارەوە و جلی هەڵواسراو لە سەرەوە
    K.w(2.4, 2.1, 0.04, 0, 1.05, -0.32, '#8f5f35'); for (const s of [-1.18, 1.18]) K.w(0.06, 2.1, 0.66, s, 1.05, 0, '#6b421f'); for (const s of [-0.39, 0.39]) K.w(0.035, 1, 0.6, s, 0.55, 0, '#9a6234'); for (const y of [0.2, 0.7]) { K.w(2.34, 0.04, 0.6, 0, y - 0.02, 0, '#cf9a64'); K.w(2.34, 0.12, 0.025, 0, y - 0.085, 0.31, '#8a5426'); } K.w(2.36, 0.05, 0.64, 0, 1.13, 0, '#b98550'); K.w(2.5, 0.08, 0.74, 0, 2.1, 0, '#6b421f'); K.p(at(cyl(0.014, 0.014, 2.3, 8).rotateZ(Math.PI / 2), 0, 1.95, 0.05), '#d2a347');
    const C = ['#6f7d45', '#3d4d68', '#b0925a', '#7a2433', '#2f6f78', '#5a4a3a', '#a8842f', '#4b5768']; for (let i = 0; i < 8; i++) { const x = -0.98 + i * 0.28, c = C[i], g = (e, col) => K.p(e.rotateY(0.55).translate(x, 0, 0.05), col); g(at(new THREE.TorusGeometry(0.03, 0.005, 5, 10, Math.PI * 1.3), 0, 1.945), '#8d9296'); g(at(soft(0.3, 0.075, 0.09, 0.035), 0, 1.83), c); g(at(soft(0.25, 0.5, 0.1, 0.045), 0, 1.6), c); for (const s of [-1, 1]) g(at(soft(0.07, 0.46, 0.075, 0.03).rotateZ(s * 0.1), s * 0.155, 1.61), new THREE.Color(c).offsetHSL(0, 0, -0.03)); g(at(soft(0.07, 0.3, 0.02, 0.008), 0, 1.7, 0.045), '#f7eed9'); g(at(soft(0.262, 0.075, 0.11, 0.025), 0, 1.4), ['#b3202e', '#e2a93b', '#1f8a80', '#f0c75e'][i % 4]); }
  },
  paper(K) { FIT.shelf(K, '#2d6f94'); K.w(2.2, 0.3, 0.05, 0, 2.2, 0.2, '#2d6f94'); },
  tech(K) { FIT.shelf(K, '#26323c'); K.w(2.3, 0.3, 0.06, 0, 2.2, 0.2, '#26323c'); K.q(2.2, 0.03, 0.04, 0, 2.03, 0.26, '#8fe0ff'); for (const y of [0.2, 0.82, 1.44]) K.q(2.2, 0.012, 0.02, 0, y + 0.55, 0.2, '#cfeeff'); },
  libr(K) { FIT.shelf(K, '#123f3b'); K.w(2.3, 0.3, 0.06, 0, 2.2, 0.2, '#123f3b'); K.q(2.3, 0.02, 0.065, 0, 2.06, 0.2, '#d9ab4c'); K.q(2.3, 0.02, 0.065, 0, 2.34, 0.2, '#d9ab4c'); },
  scent(K) { FIT.shelf(K, '#6b3d1c'); K.w(2.3, 0.3, 0.06, 0, 2.2, 0.2, '#6b3d1c'); for (const e of [-1.0, 0, 1.0]) K.p(at(lathe([[0, 0], [0.05, 0], [0.09, 0.08], [0.03, 0.14], [0.05, 0.2], [0, 0.22]], 12), e, 2.36, 0.2), '#d9ab4c'); },
  toys(K) { FIT.shelf(K, '#e8842c'); K.w(2.2, 0.3, 0.05, 0, 2.2, 0.2, '#c23a3a'); for (let i = 0; i < 5; i++) K.p(at(ball(0.05, 12, 9), -0.96 + i * 0.48, 2.4, 0.2), ['#f0c02e', '#2f86d1', '#4f9a3a', '#e8842c', '#d9342b'][i]); },
  meat(K) { K.q(2.4, 0.4, 0.86, 0, 0.2, 0, '#7d1f28'); K.q(2.4, 0.03, 0.8, 0, 0.405, 0, '#f7fbfc'); K.q(2.4, 1.2, 0.05, 0, 0.6, -0.42, '#e6ecee'); for (const s of [-1.18, 1.18]) K.q(0.04, 1.2, 0.86, s, 0.6, 0, '#dfe6e8'); K.q(2.34, 0.025, 0.56, 0, 0.828, 0, '#f3f8f9'); K.q(2.34, 0.1, 0.02, 0, 0.78, 0.3, '#3c5560'); K.q(2.34, 0.1, 0.02, 0, 0.35, 0.435, '#3c5560'); K.w(2.44, 0.05, 0.6, 0, 1.22, -0.13, '#c98d55'); },
};
/** خانەکانی ڕەفەکانی بەردەم دووکان */
function frontSlots() {
  FRONT.forEach(([kind, , list], fi) => list.forEach((q, i) => {
    const L = { x: 0, y: (q.y0 || 0) / q.k, z: (q.z0 || 0) / q.k, sw: q.sw, sd: q.sd, sh: q.sh }, g = new THREE.Group(); g.position.set(q.x, q.y, q.z); g.rotation.set(q.rx, q.ry || 0, 0); g.scale.setScalar(q.k); store.add(g); g.updateMatrixWorld();
    const h = new THREE.Mesh(new THREE.BoxGeometry(L.sw, L.sh, L.sd + 0.06), new THREE.MeshBasicMaterial({ visible: false })); h.position.set(0, L.y + L.sh / 2 - 0.05, L.z - L.sd / 2 + 0.05); g.add(h); h.updateMatrixWorld();
    const s = { slot: S.front[fi].slots[i], kind, L, k: q.k, out: 1, fl: 0, matrix: g.matrixWorld.clone(), hit: h, front: q.at ? new THREE.Vector3(q.at[0], 0, q.at[1]) : new THREE.Vector3(q.x, 0, kind === 'produce' ? 1.7 : 1.45), face: q.ry || 0 }; h.userData = { type: 'slot', ref: s }; W.hits.push(h); W.slots.push(s);
  }));
}
function placeFixture(f) {
  let lit = null; const F = FIXTURES[f.kind], g = new THREE.Group(), K = kit(); BODY[f.kind](K); K.into(g); if (f.kind === 'shelf') shelfTop(g, S.fixtures.indexOf(f)); if (f.kind === 'oven') { const fm = new THREE.Mesh(at(cyl(0.225, 0.19, 0.05, 22), 0.6, 1.12, -0.02), W.fire ??= new THREE.MeshBasicMaterial({ color: '#ff7a1c' })); g.add(fm); hit(box(1.1, 1.5, 1.1), 0.6, 0.75, 0, { type: 'oven', ref: f }, g); } if (f.kind === 'wear') { const b = new THREE.Mesh(box(2.2, 0.26, 0.04), A.mat); b.geometry = merge([part(box(2.2, 0.26, 0.04), '#6b421f')]); b.position.set(0, 2.31, 0.27); g.add(b); }
  if (f.kind === 'fridge' || f.kind === 'meat') {
    if (f.kind === 'meat') { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.32, f.kind === 'meat' ? 0.78 : 1.9), new THREE.MeshStandardMaterial({ color: '#d9f2f7', transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false })); m.position.set(0, f.kind === 'meat' ? 0.82 : 1.08, f.kind === 'meat' ? 0.44 : 0.315); g.add(m); }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.05), new THREE.MeshBasicMaterial({ color: '#f4fdff' })); gl.position.set(0, f.kind === 'meat' ? 1.18 : 2.02, 0.232); g.add(gl); const pd = new THREE.Mesh(new THREE.CircleGeometry(0.55, 26).rotateX(-Math.PI / 2).scale(1.5, 1, 0.75), new THREE.MeshStandardMaterial({ color: '#8fc3d6', transparent: true, opacity: 0.55, roughness: 0.04, metalness: 0.1, depthWrite: false })), wr = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), new THREE.MeshBasicMaterial({ color: '#ff5a3c' })); pd.position.set(-0.35, 0.02, F.d / 2 + 0.28); wr.position.set(0, F.h + 0.32, 0.1); g.add(pd, wr); lit = b => { gl.material.color.set(b ? '#3a4448' : '#f4fdff'); pd.visible = wr.visible = b; }; lit(!!f.broken);
  }
  if (f.kind !== 'shelf' && !isTill(f.kind)) { const dark = f.kind === 'produce'; const [c, x] = canvas(1024, 104); x.fillStyle = { bakery: '#7a4c26', meat: '#7d1f28', oven: '#8a4a2a', wear: '#6b421f', paper: '#2d6f94', toys: '#c23a3a', tech: '#26323c', libr: '#123f3b', scent: '#6b3d1c' }[f.kind] || '#2f6f6b'; x.fillRect(0, 0, 1024, 104); x.fillStyle = '#fbf0d6'; fitText(x, t({ fridge: 'ساردەمەنی', bakery: 'نانەواخانە', meat: 'گۆشتی حەڵاڵ', produce: 'میوە و سەوزە', oven: 'نانی گەرم', wear: 'جلی کوردی', paper: 'قورتاسییە', toys: 'یاریی منداڵان' , tech: 'مۆبایل و کارەبا', libr: 'کتێبخانەی ئیسلامی', scent: 'عەتر و بخوور' }[f.kind]), 512, 54, 900, 70); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.213), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.7 })); m.position.set(0, { fridge: 2.19, bakery: 2.2, meat: 0.19, produce: 0.3, oven: 1.72, wear: 2.31, paper: 2.2, toys: 2.2 }[f.kind], { fridge: 0.322, bakery: 0.228, meat: 0.432, produce: 0.428, oven: -0.43, wear: 0.3, paper: 0.228, toys: 0.228 }[f.kind]); g.add(m); }
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(F.w + 0.6, F.d + 0.6).rotateX(-Math.PI / 2), blobMat()); sh.position.y = 0.009; g.add(sh);
  g.position.set(f.x, 0, f.z); g.rotation.y = f.r * Math.PI / 2; (f.fl ? W.F2 : store).add(g); g.updateWorldMatrix(true, true);
  const [hx, hz] = f.r % 2 ? [F.d / 2, F.w / 2] : [F.w / 2, F.d / 2]; if (f.fl) W.upWalls.push({ x0: f.x - hx, x1: f.x + hx, z0: f.z - hz, z1: f.z + hz }); else wall(f.x - hx, f.x + hx, f.z - hz, f.z + hz);
  const rec = { f, g, hx, hz, slots: [], lit }; W.fix.push(rec); if (f.kind === 'fridge') glassDoors(g, rec);
  LAYOUT[f.kind].forEach((L, i) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(L.sw, L.sh, L.sd + 0.06), new THREE.MeshBasicMaterial({ visible: false })); h.position.set(L.x, L.y + L.sh / 2 - 0.05, L.z - L.sd / 2 + 0.05); g.add(h); h.updateMatrixWorld();
    const s = { slot: f.slots[i], kind: f.kind, L, matrix: g.matrixWorld.clone(), hit: h, front: g.localToWorld(new THREE.Vector3(L.x, 0, F.d / 2 + 0.6)), face: f.r * Math.PI / 2, rec, fl: f.fl ? 1 : 0 };
    h.userData = { type: 'slot', ref: s }; if (f.fl) { upSlots.add(s.slot); upKinds.add(f.kind); } (f.fl ? W.upHits : W.hits).push(h); W.slots.push(s); rec.slots.push(s);
  });
}
W.syncBroken = () => { for (const r of W.fix) r.lit?.(!!r.f.broken); };
let blob;
function blobMat() { if (blob) return blob; const [c, g] = canvas(128, 64); g.filter = 'blur(8px)'; g.fillStyle = '#000'; g.fillRect(18, 14, 92, 36); return blob = new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, opacity: 0.4, depthWrite: false }); }

/** ئایا دەکرێت ڕەفەیەک لێرە دابنرێت؟ */
export function fits(kind, x, z, r, ignore, fl = 0) {
  const F = FIXTURES[kind], rect = (F1, X, Z, R1, front = 0) => { const [hx, hz] = R1 % 2 ? [F1.d / 2, F1.w / 2] : [F1.w / 2, F1.d / 2], o = { x0: X - hx, x1: X + hx, z0: Z - hz, z1: Z + hz }; if (front) { if (R1 === 0) { o.z0 = o.z1; o.z1 += front; } if (R1 === 2) { o.z1 = o.z0; o.z0 -= front; } if (R1 === 1) { o.x0 = o.x1; o.x1 += front; } if (R1 === 3) { o.x1 = o.x0; o.x0 -= front; } } return o; };
  const cut = (a, b) => a.x0 < b.x1 - 0.01 && a.x1 > b.x0 + 0.01 && a.z0 < b.z1 - 0.01 && a.z1 > b.z0 + 0.01, { hw, D } = W, me = rect(F, x, z, r), fr = rect(F, x, z, r, 0.85), inn = (a, e = 0.02) => a.x0 >= -hw - e && a.x1 <= hw + e && a.z0 >= -D - e && a.z1 <= -0.2;
  if (!inn(me) || !inn(fr)) return false;
  const p = stairPlan(); if (fl && !p) return false; const keep = fl ? [{ x0: -hw, x1: -hw + 4.55, z0: -4.45, z1: 0 }, { x0: p.x0 - 0.95, x1: hw + 0.1, z0: p.zt - 1.3, z1: p.zh + 0.15 }, { x0: hw - 2.3, x1: hw + 0.1, z0: -4.6, z1: -2.8 }] : [{ x0: -4, x1: 4.98, z0: -3.95, z1: 0 }, { x0: -hw, x1: -hw + 1.9, z0: -2.3, z1: 0 }, { x0: hw - 1.1, x1: hw + 0.1, z0: GATE - 0.72, z1: GATE + 0.72 }, ...stairKeep()];
  if (keep.some(k => cut(me, k))) return false;
  return S.fixtures.every(o => o === ignore || !!o.fl !== !!fl || (!cut(me, rect(FIXTURES[o.kind], o.x, o.z, o.r)) && !cut(fr, rect(FIXTURES[o.kind], o.x, o.z, o.r)) && !cut(me, rect(FIXTURES[o.kind], o.x, o.z, o.r, 0.85))));
}
/** شوێنێکی گونجاو بۆ ڕەفەی نوێ دەدۆزێتەوە */
export function autoSpot(kind, fl = 0) {
  const F = FIXTURES[kind], { hw, D } = W, h = F.d / 2 + 0.03, list = [], cold = kind === 'fridge' || kind === 'meat';
  const back = []; for (let x = -hw + 1.25; x <= hw - 1.2; x += 0.25) back.push([x, -D + h, 0]);
  const left = [], right = []; for (let z = -4; z >= -D + 1.25; z -= 0.25) { left.push([-hw + h, z, 1]); right.push([hw - h, z, 3]); }
  if (cold) list.push(...back, ...right, ...left); else list.push(...left, ...right, ...back);
  for (let z = -5.2; z >= -D + 2; z -= 0.25) for (let x = -hw + 2.2; x <= hw - 2; x += 0.25) list.push([x, z, 1], [x, z, 3]);
  if (fl) for (let x = hw - 1.25; x > -hw + 5.8; x -= 0.25) list.push([x, -0.25 - F.d / 2, 2]); const s = list.find(([x, z, r]) => fits(kind, x, z, r, null, fl)); return s && { x: s[0], z: s[1], r: s[2] };
}
export const editView = on => { W.editing = on; if (phone) on ? unbatch() : bats.length || batchFix(); const e = on && W.ef; ceiling.visible = !on; if (W.F2) { W.F2.visible = on ? !!e : !!W.upOn; W.F2.userData.top.visible = !on; } const u = store?.children.find(o => o.userData.up2); if (u) u.visible = !on; };
export function showGhost(o) { ghost.visible = !!o; if (!o) return; const F = FIXTURES[o.kind], [w, d] = o.r % 2 ? [F.d, F.w] : [F.w, F.d]; ghost.scale.set(w + 0.06, F.h + 0.06, d + 0.06); ghost.position.set(o.x, F.h / 2 + (W.ef ? W.stair?.y || 0 : 0), o.z); ghost.material.color.set(o.ok ? '#3fbf7a' : '#e2483a'); }

// ───────── نوێکردنەوەی بینین ─────────
const M = new THREE.Matrix4();
/** شوێنی دانەی i لە خانەیەکدا؛ سووڕانەکەی دەگەڕێنێتەوە */
export function slotPos(s, id, i, out) {
  const p = byId[id], [cols, rows] = p.grid, a = A.product[id], L = s.L, sx = Math.min(L.sw * 0.93 / cols, a.w * 1.45), sz = Math.min(L.sd * 0.86 / rows, a.d * 1.25), per = cols * rows, l = Math.floor(i / per), j = i % per, c = j % cols, r = Math.floor(j / cols); out.set(L.x + (c - (cols - 1) / 2) * sx + (l % 2) * 0.012, L.y + l * a.layer, L.z - a.d / 2 - r * sz).applyMatrix4(s.matrix); return s.face;
}
/** مۆبایل: تەنها ئەو کاڵایانە دەکێشرێن کە لەبەر چاون؛ دوورەکان بە شێوەیەکی زۆر سووک. L: خانەکان، cache: شوێنی کاڵاکانی هەر خانەیەک */
let GL = [], gdirty = true, gv = [9, 9, 9, 9], gt = 0; const GC = new WeakMap(), GP = new THREE.Vector3();
function slotGoods(s) {
  const { id, n } = s.slot, key = id + '|' + n + '|' + (s.air || 0), o = GC.get(s); if (o && o.key === key) return o; const p = byId[id], [cols, rows] = p.grid, a = A.product[id], L = s.L, sx = Math.min(L.sw * 0.93 / cols, a.w * 1.45), sz = Math.min(L.sd * 0.86 / rows, a.d * 1.25), per = cols * rows, c = Math.max(0, n - (s.air || 0)), m = new Float32Array(c * 16);
  for (let i = 0; i < c; i++) { const l = Math.floor(i / per), j = i % per, q = j % cols, r = Math.floor(j / cols); M.makeTranslation(L.x + (q - (cols - 1) / 2) * sx + (l % 2) * 0.012, L.y + l * a.layer, L.z - a.d / 2 - r * sz).premultiply(s.matrix); M.toArray(m, i * 16); }
  M.makeTranslation(L.x, L.y - (s.kind === 'counter' ? 0.035 : 0.082), L.z + (s.kind === 'produce' ? 0.038 : 0.066) + (s.kind === 'meat' ? 0.03 : 0)).premultiply(s.matrix); if (s.kind === 'produce') M.multiply(new THREE.Matrix4().makeTranslation(0, 0.095, 0)); if (s.kind === 'counter') M.multiply(new THREE.Matrix4().makeScale(0.75, 0.6, 1)); const tg = M.toArray(new Float32Array(16)); M.makeTranslation(L.x - (cols - 1) / 2 * sx + a.w * 0.24, L.y + a.layer * 0.3, L.z + 0.012).premultiply(s.matrix); const sec = M.toArray(new Float32Array(16)), e = s.matrix.elements; GP.set(L.x, L.y + 0.15, L.z - L.sd / 2).applyMatrix4(s.matrix);
  const r = { key, m, c, tg, sec, id, x: GP.x, y: GP.y, z: GP.z, nx: e[8], nz: e[10], fl: s.fl, round: ['produce', 'counter', 'bakery', 'paper', 'libr'].includes(s.kind) || !!s.out, st: s.kind !== 'produce' && s.kind !== 'bakery' }; GC.set(s, r); return r;
}
const fill = (m, a, n) => { const k = Math.min(n, m.instanceMatrix.count - m.count); if (k <= 0) return; m.instanceMatrix.array.set(k < n ? a.subarray(0, k * 16) : a, m.count * 16); m.count += k; };
const flush = (m, on) => { m.visible = on && m.count > 0; if (!m.visible) return; const b = m.instanceMatrix; b.clearUpdateRanges(); b.addUpdateRange(0, m.count * 16); b.needsUpdate = true; };
/** free: کامێرا ئازادە (دیمەن، وێنە، ڕێکخستن): هەمووی دەردەکەوێت */
export function viewGoods(cam, free, dt) {
  if (!phone || !GL.length) return; const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, fx = -e[8] / l, fz = -e[10] / l, p = cam.position, steep = Math.abs(e[9]) > 0.6; gt -= dt; if (!gdirty && gt > 0 && fx * gv[0] + fz * gv[1] > 0.992 && Math.hypot(p.x - gv[2], p.z - gv[3]) < 0.4 && free === gv[4]) return; if (!gdirty && gt > 0.32 && free === gv[4]) return;
  gdirty = false; gt = 0.4; gv = [fx, fz, p.x, p.z, free]; for (const k in goods) { const G = goods[k]; G.items.count = G.far.count = G.tags.count = 0; } const ST = S.up?.gate && W.secTag; if (ST) ST.count = 0; const co = Math.cos(Math.min(1.5, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.3)), near = tier() ? 8 : 5, up = p.y > (W.CEIL || 3.6) ? 1 : 0;
  if (goodsOn) for (const o of GL) {
    const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz) || 0.01; if (!free) { if ((o.fl ? 1 : 0) !== up && Math.abs(p.y - (W.CEIL || 3.6)) > 1.5) continue; if (d > 1.6 && !steep && (dx * fx + dz * fz) / d < co) continue; if (!o.round && dx * o.nx + dz * o.nz > 0.35) continue; }
    const G = goods[o.id]; fill(d < near ? G.items : G.far, o.m, o.c); if (d < (tier() ? 12 : 7.5)) fill(G.tags, o.tg, 1); if (ST && o.st && d < 4.5 && o.c) fill(ST, o.sec, 1);
  }
  for (const k in goods) { const G = goods[k]; flush(G.items, true); flush(G.far, true); flush(G.tags, tagsOn); } if (W.secTag) flush(W.secTag, !!ST && tagsOn);
}
export function refreshGoods() {
  if (phone) { GL = []; for (const s of W.slots) if (s.slot.id && !(s.fl && !W.upOn) && !(!s.fl && W.downOff)) GL.push(slotGoods(s)); if (!GL.length) for (const k in goods) goods[k].items.visible = goods[k].far.visible = goods[k].tags.visible = false; gdirty = true; return; }
  const ST = S.up?.gate && W.secTag; if (ST) ST.count = 0;
  for (const k in goods) goods[k].items.count = goods[k].tags.count = 0;
  for (const s of W.upOn && W.me?.fl === 1 ? [...W.slots].sort((a, b) => b.fl - a.fl) : W.slots) {
    const { id, n } = s.slot; if (!id || (s.fl && !W.upOn) || (!s.fl && W.downOff)) continue; const p = byId[id], [cols, rows] = p.grid, G = goods[id], a = A.product[id], L = s.L, sx = Math.min(L.sw * 0.93 / cols, a.w * 1.45), sz = Math.min(L.sd * 0.86 / rows, a.d * 1.25), per = cols * rows;
    if (G.tags.count < 60) { M.makeTranslation(L.x, L.y - (s.kind === 'counter' ? 0.035 : 0.082), L.z + (s.kind === 'produce' ? 0.038 : 0.066) + (s.kind === 'meat' ? 0.03 : 0)).premultiply(s.matrix); if (s.kind === 'produce') M.multiply(new THREE.Matrix4().makeTranslation(0, 0.095, 0)); if (s.kind === 'counter') M.multiply(new THREE.Matrix4().makeScale(0.75, 0.6, 1)); G.tags.setMatrixAt(G.tags.count++, M); }
    if (ST && ST.count < 1200 && n && s.kind !== 'produce' && s.kind !== 'bakery') { M.makeTranslation(L.x - (cols - 1) / 2 * sx + a.w * 0.24, L.y + a.layer * 0.3, L.z + 0.012).premultiply(s.matrix); ST.setMatrixAt(ST.count++, M); }
    for (let i = 0; i < n - (s.air || 0) && G.items.count < 420; i++) { const l = Math.floor(i / per), j = i % per, c = j % cols, r = Math.floor(j / cols); M.makeTranslation(L.x + (c - (cols - 1) / 2) * sx + (l % 2) * 0.012, L.y + l * a.layer, L.z - a.d / 2 - r * sz).premultiply(s.matrix); G.items.setMatrixAt(G.items.count++, M); }
  }
  if (W.secTag) { W.secTag.visible = !!W.secTag.count && tagsOn; W.secTag.instanceMatrix.needsUpdate = true; }
  for (const k in goods) for (const m of [goods[k].items, goods[k].tags]) { m.visible = (m === goods[k].tags ? tagsOn : goodsOn) && m.count > 0; m.instanceMatrix.needsUpdate = true; }
}
export function refreshBoxes() {
  for (const m of W.boxes) W.scene.remove(m);
  W.boxes = S.boxes.filter(b => !b.held).map(b => { if (!(inStore(b.x, b.z) || (Math.abs(b.x) < W.hw && b.z < 0 && b.z > -W.D) || (b.z > 0 && b.z < 5))) Object.assign(b, storeSpot(), { r: 0 }); const m = mesh(A.boxGeo, b.parcel ? A.parcelMat : A.boxMat[b.id]); m.position.set(b.x, b.y || 0, b.z); m.rotation.y = b.r || 0; m.userData = { type: 'box', ref: b }; W.scene.add(m); return m; });
}
let dirtMat;
export function refreshDirt() {
  if (!dirtMat) { const [c, g] = canvas(128, 128); g.filter = 'blur(3px)'; for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(74,52,30,${0.1 + Math.random() * 0.35})`; g.beginPath(); g.ellipse(64 + (Math.random() - 0.5) * 66, 64 + (Math.random() - 0.5) * 66, 3 + Math.random() * 14, 2 + Math.random() * 9, Math.random() * 3, 0, 7); g.fill(); } dirtMat = new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false }); }
  for (const m of dirtMeshes) W.scene.remove(m);
  dirtMeshes = S.dirt.map(d => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75).rotateX(-Math.PI / 2), dirtMat); m.position.set(d.x, 0.016, d.z); m.rotation.y = d.r; m.userData = { type: 'dirt', ref: d }; W.scene.add(m); return m; });
  W.dirt = dirtMeshes;
}
export function showHighlight(s, ok) { highlight.visible = !!s; if (!s) return; s.hit.getWorldPosition(highlight.position); s.hit.getWorldQuaternion(highlight.quaternion); highlight.scale.set(s.L.sw - 0.04, s.L.sh - 0.08, s.L.sd).multiplyScalar(s.k || 1); highlight.material.color.set(ok ? '#4be08a' : '#ff5a4a'); }
export function showArrow(pos, tm) { arrow.visible = !!pos; if (!pos) return; arrow.position.set(pos.x, (pos.y ?? 1.9) + Math.sin(tm * 4) * 0.1, pos.z); arrow.rotation.y = tm * 1.6; }
export function drawSign() {
  const g = signCtx, w = g.canvas.width, h = g.canvas.height, bd = (STYLES[S.look.style] || STYLES.base).board; if (bd) { const q = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.56); q.addColorStop(0, '#fffbe9'); q.addColorStop(0.6, bd[0]); q.addColorStop(1, bd[0] === '#fdf0c8' ? '#f0d58f' : '#c9d9ec'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = bd[2]; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); } else { g.fillStyle = (STYLES[S.look.style] || STYLES.base).sign; g.fillRect(0, 0, w, h); const pat = A.kilim, ph = h * 0.15; for (let x = 0; x < w; x += ph * 6) { g.drawImage(pat, 0, 0, pat.width, pat.height / 2, x, 0, ph * 12, ph); g.drawImage(pat, 0, 0, pat.width, pat.height / 2, x, h - ph, ph * 12, ph); } g.strokeStyle = '#d9ab4c'; g.lineWidth = 6; g.strokeRect(3, ph + 6, w - 6, h - ph * 2 - 12); }
  const lg = logoImg(), r = h * 0.31, lw = lg ? r * 2.5 : 0; g.fillStyle = bd ? bd[1] : '#fbf0d6'; const ch = S.channel ? 1 : 0; fitText(g, S.name, w / 2 - lw / 2, h * (ch ? 0.4 : 0.51), w * 0.86 - lw, h * (ch ? 0.46 : bd ? 0.72 : 0.56)); if (ch) { g.fillStyle = bd ? '#a3242f' : '#f2c65a'; fitText(g, S.channel, w / 2 - lw / 2, h * 0.725, w * 0.7 - lw, h * 0.21); }
  if (lg) { const x = w - r - h * 0.15, y = h / 2, k = Math.max(r * 2 / lg.width, r * 2 / lg.height); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip(); g.drawImage(lg, x - lg.width * k / 2, y - lg.height * k / 2, lg.width * k, lg.height * k); g.restore(); g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = 6; g.strokeStyle = '#d9ab4c'; g.stroke(); }
  signTex.needsUpdate = true;
}
/** لۆگۆی یاریزان (یوتیوبەر) لەسەر تابلۆکە */
let logo = null, plq = null;
/** تابلۆی ئەستێرەکان لە تەنیشت دەرگا */
function plaque(add) { const [c, g] = canvas(512, 256); plq = { g, m: texture(c), n: -1 }; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshStandardMaterial({ map: plq.m, roughness: 0.5, metalness: 0.15 })); add(m, -0.35, 2.2, 0.245); const f = new THREE.Mesh(box(0.67, 0.36, 0.05), A.outMat2 ??= new THREE.MeshStandardMaterial({ color: '#7a4c26', roughness: 0.8 })); add(f, -0.35, 2.2, 0.215); drawStars(plq.last || W.stars || 3); }
export function drawStars(n) { W.stars = n; if (!plq || plq.n === n + S.lang) return; plq.n = n + S.lang; const g = plq.g; g.fillStyle = '#1f3f3b'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#d9ab4c'; g.lineWidth = 8; g.strokeRect(12, 12, 488, 232); g.fillStyle = '#fbf0d6'; fitText(g, t('ئەستێرەی دووکان'), 256, 74, 420, 62); for (let i = 0; i < 5; i++) { const x = 432 - i * 88, y = 166, st = () => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 17 : 40; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }; g.fillStyle = '#0f2422'; st(); g.fill(); if (n > i) { g.save(); if (n - i < 1) { g.beginPath(); g.rect(x, y - 44, 44, 88); g.clip(); } g.fillStyle = '#f2b93b'; st(); g.fill(); g.restore(); } } plq.m.needsUpdate = true; }
function logoImg() { if (!S.logo) return logo = null; if (logo?.src === S.logo) return logo.complete && logo.width ? logo : null; logo = new Image(); logo.onload = drawSign; logo.src = S.logo; return null; }
export function drawScreen() { const g = screenCtx; g.fillStyle = '#f7eed9'; g.fillRect(0, 0, 512, 308); g.fillStyle = '#1c2230'; g.fillRect(0, 0, 512, 60); g.fillStyle = '#e0a83a'; fitText(g, t('دەفتەری دووکان'), 256, 32, 460, 38); g.fillStyle = '#1c2230'; ['کڕین', 'نرخ', 'گەورەکردن', 'ڕاپۆرت'].forEach((s, i) => { const x = i % 2 ? 134 : 378, y = 124 + Math.floor(i / 2) * 104; g.fillStyle = ['#a3242f', '#1f6f6b', '#8a5a24', '#2f4a7a'][i]; g.fillRect(x - 112, y - 42, 224, 84); g.fillStyle = '#fff6e0'; fitText(g, t(s), x, y, 196, 42); }); screenTex.needsUpdate = true; }
export function animateStore(dt, near, tm) {
  tickInterior();
  W.door.open += ((near && !W.locked ? 1 : 0) - W.door.open) * Math.min(1, dt * 5); if (W.glass) { leafL.position.x = -3 - W.door.open * 0.93; leafR.position.x = -1 + W.door.open * 0.93; } else { leafL.rotation.y = W.door.open * 1.75; leafR.rotation.y = -W.door.open * 1.75; }
  const p = flag.geometry.attributes.position, b = flag.geometry.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3], u = (1.75 - x) / 1.75; p.setZ(i, Math.sin(x * 4.2 + tm * 3.6) * 0.09 * u + Math.sin(x * 2 + tm * 2.1) * 0.05 * u); p.setY(i, b[i * 3 + 1] - u * u * 0.08); } p.needsUpdate = true;
}
/** سێبەر: ٠ نییە، ١ ناوەند، ٢ ورد */
export function setShadows(q) { hemi.userData.lite = !lite() ? 1 : q ? 2.75 : 1.95; sun.castShadow = q > 0; const big = q > 1 && !phone, n = big ? 2048 : 1024; if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null; } W.near?.traverse(o => { if (o.isMesh) o.castShadow = big; }); W.scene.traverse(o => { if (o.material?.userData?.blob2) o.visible = !q; }); }

/** لە کێڵگە دوورەکەوە ناوەوەی دووکان و ماڵەکان نابینرێن، بۆیە ناکێشرێن */
/** کاڵای سەر ڕەفەکان لە دوورەوە نابینرێن، بۆیە ناکێشرێن */
let goodsOn = true, tagsOn = true; export const seeGoods = (on, tags = on) => { if (on === goodsOn && tags === tagsOn) return; goodsOn = on; tagsOn = tags; if (phone) { gdirty = true; return; } if (W.secTag) W.secTag.visible = tags && W.secTag.count > 0; for (const k in goods) { goods[k].items.visible = on && goods[k].items.count > 0; goods[k].tags.visible = tags && goods[k].tags.count > 0; } };
export const seeStore = on => { if (store && store.visible !== on) store.visible = on; };
