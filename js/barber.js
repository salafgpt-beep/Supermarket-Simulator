// ───────── سەرتاشخانە: لەسەر کورسییەکە دادەنیشیت و قژت چاک دەکرێت ─────────
import { S, save } from './state.js';
import { iqd, num } from './data.js';
import { person, animate, dressMe, applyCut, CUTS } from './people.js';
import { openStage, closeStage, title, message, buttons, look, put, flat, A, T, THREE, part, merge, at, box, cyl, ball, lathe, soft, tint, mesh, kit, t } from './stage.js';
import { canvas, texture, fitText } from './assets.js';
import { giveFamily } from './life.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

const PI = Math.PI, COST = 4000, N = 9; let hooks = {};
export const setBarberHooks = h => { hooks = h; };
const WILD = [1.1, 1.05, 0], hats = () => ({ [['red', 'kefi'].includes(S.cut?.hat) ? S.cut.hat : 'jamana']: 'جامانە', cap: 'کڵاو', none: 'سەری ڕووت' });
export function goBarber() {
  if (S.money < COST) return ui.toast(t('پارەت بەش ناکات'), 'bad');
  hooks.fade(() => { hooks.play(); hooks.mode('stage'); scene(); });
}
const leave = done => { hooks.fade(() => { closeStage(); applyCut(); hooks.play(); hooks.cut(); }); setTimeout(() => { save(); ui.hud(); if (done) ui.toast(t('نەعیمەن! قژت جوان و ڕێک کرا'), 'good'); }, 650); };

function room() {
  flat(7, 6, T.tileOut, '#f2ead8', 0, 0, 0); const Wl = [tint(at(box(7, 3.2, 0.1), 0, 1.6, -2.3), '#e6eff6'), tint(at(box(0.1, 3.2, 5), -3, 1.6, 0), '#dfe9f1'), tint(at(box(0.1, 3.2, 5), 3, 1.6, 0), '#dfe9f1')]; put(mesh(merge(Wl), T.plasterOut, false)); const K = kit(), q = (g, c) => K.p(g, c), b = (w, h, d, x, y, z, c) => K.q(w, h, d, x, y, z, c);
  b(7, 3.2, 0.1, 0, 1.6, 2.35, '#e6eff6'); b(1.5, 1.5, 0.06, 0, 1.75, 2.28, '#2f66a8'); b(1.36, 1.36, 0.07, 0, 1.75, 2.27, '#c3dbe6'); K.w(2.2, 0.06, 0.36, 0, 0.92, 2.12, '#c08a52'); for (let i = 0; i < 8; i++) q(at(cyl(0.04, 0.04, 0.16 + (i % 3) * 0.05, 9), -0.8 + i * 0.23, 1.04 + (i % 3) * 0.02, 2.14), ['#4a90a8', '#ffffff', '#c23a3a', '#7aa83e'][i % 4]);
  b(7, 0.06, 5, 0, 3.15, 0, '#f7f3e8'); b(6.9, 0.14, 0.04, 0, 0.07, -2.23, '#2f66a8'); b(6.9, 0.07, 0.04, 0, 1.0, -2.23, '#2f66a8'); for (const x of [-1.5, 1.5]) { b(1.3, 0.05, 0.2, x, 3.1, -0.4, '#fffdf2'); }
  // پەنجەرە بۆ شەقامەکە
  b(1.7, 0.86, 0.05, 1.75, 1.56, -2.24, '#9fd0ea'); b(1.7, 0.45, 0.06, 1.75, 1.36, -2.235, '#c9b68e'); for (const [x, w, h] of [[1.2, 0.4, 0.22], [1.75, 0.5, 0.36], [2.3, 0.36, 0.18]]) b(w, h, 0.065, x, 1.4 + h / 2, -2.234, '#e6d5ae'); for (const x of [0.88, 1.75, 2.62]) b(0.07, 0.9, 0.09, x, 1.56, -2.22, '#2f66a8'); for (const y of [1.13, 1.99]) b(1.8, 0.07, 0.09, 1.75, y, -2.22, '#2f66a8');
  // ڕەفەی خاولی و شووشە
  K.w(1.5, 0.05, 0.3, -1.9, 1.35, -2.1, '#b98550'); K.w(1.5, 0.05, 0.3, -1.9, 1.95, -2.1, '#b98550'); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) q(at(cyl(0.055, 0.055, 0.26, 10).rotateX(PI / 2), -2.45 + i * 0.27, 1.43 + k * 0.1, -2.1), ['#ffffff', '#cfe2f2', '#f2d9c4'][(i + k) % 3]); for (let i = 0; i < 9; i++) { const h = 0.14 + (i % 3) * 0.05; q(at(cyl(0.045, 0.045, h, 10), -2.5 + i * 0.15, 1.98 + h / 2, -2.1), ['#4a90a8', '#ffffff', '#c23a3a', '#7aa83e'][i % 4]); q(at(cyl(0.022, 0.03, 0.05, 8), -2.5 + i * 0.15, 2.0 + h, -2.1), '#22252a'); }
  // کورسیی چاوەڕوانی
  K.w(1.7, 0.08, 0.45, -1.9, 0.44, -1.9, '#a8743f'); for (const x of [-2.65, -1.15]) K.w(0.08, 0.42, 0.4, x, 0.21, -1.9, '#7a4c26'); q(at(soft(1.6, 0.08, 0.42, 0.03), -1.9, 0.51, -1.9), '#2f66a8');
  // کورسیی سەرتاشین
  q(at(cyl(0.36, 0.4, 0.06, 24), 0, 0.03, 0), '#c9cdd0'); q(at(cyl(0.07, 0.09, 0.5, 12), 0, 0.3, 0), '#9aa1a4'); q(at(soft(0.62, 0.14, 0.58, 0.05), 0, 0.6, 0.02), '#7a2430'); q(at(soft(0.58, 0.66, 0.13, 0.05), 0, 0.98, -0.3), '#7a2430'); for (const e of [-1, 1]) { q(at(soft(0.09, 0.06, 0.5, 0.02), e * 0.37, 0.86, 0.02), '#22252a'); b(0.05, 0.24, 0.06, e * 0.37, 0.72, 0.0, '#c9cdd0'); } b(0.4, 0.04, 0.2, 0, 0.16, 0.52, '#c9cdd0'); b(0.06, 0.05, 0.5, 0, 0.2, 0.28, '#9aa1a4');
  const g = new THREE.Group(); K.into(g); put(g); const [c, x] = canvas(768, 192); x.fillStyle = '#1f3f66'; x.fillRect(0, 0, 768, 192); x.strokeStyle = '#e9c46a'; x.lineWidth = 9; x.strokeRect(12, 12, 744, 168); x.fillStyle = '#fff6dc'; fitText(x, t('لێرە ڕیش ناتاشرێت'), 384, 100, 640, 92); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.425), new THREE.MeshBasicMaterial({ map: texture(c), color: '#d8d8d8' })); put(s, 1.75, 2.27, -2.22);
}
/** بەرگی سەرتاشین: لە ملەوە تا سەر ئەژنۆ */
const cape = () => { const g = lathe([[0.085, 0.62], [0.13, 0.6], [0.24, 0.52], [0.31, 0.38], [0.36, 0.18], [0.4, 0.0], [0.43, -0.12]], 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.max(0, 0.45 - y) / 0.57, z = p.getZ(i), w = Math.sin(Math.atan2(z, p.getX(i)) * 9) * 0.018 * k; p.setX(i, p.getX(i) * (1 + w)); p.setZ(i, z * (1 + w) + (z > 0 ? 0.2 * k * k : -0.02)); } g.computeVertexNormals(); const m = new THREE.Mesh(merge([part(g, '#dfeaf4'), part(at(new THREE.TorusGeometry(0.088, 0.02, 7, 22).rotateX(PI / 2), 0, 0.615), '#2f66a8')]), A.mat); m.material.side; m.castShadow = true; return m; };

function scene() {
  const s = openStage({ hour: 11 * 60 }); room(); const cust = person('me'), bar = person('barber'), wait = person('elders'); for (const o of [cust, bar, wait]) { if (o.basket) o.basket.visible = false; o.umbrella = false; s.g.add(o.g); }
  const GY = -0.075, cp = cape(); cp.material = new THREE.MeshStandardMaterial({ map: A.mat.map, vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }); put(cp, 0, 0.74, 0.0);
  // مەقەست و شانە لە دەستی سەرتاشەکە
  const sc = new THREE.Group(), bl = []; for (const e of [-1, 1]) { const m = new THREE.Mesh(merge([part(at(box(0.012, 0.17, 0.006), 0, 0.085), '#dfe4e6'), part(at(new THREE.TorusGeometry(0.022, 0.006, 5, 12), e * 0.012, -0.045), '#22252a'), part(at(box(0.008, 0.05, 0.006), 0, -0.01), '#c9cdd0')]), A.mat); sc.add(m); bl.push([m, e]); } bar.handR.add(sc); sc.position.set(0, -0.06, 0.03); sc.rotation.x = PI * 0.62;
  const tuftG = new THREE.CapsuleGeometry(0.012, 0.045, 2, 5), tuftM = new THREE.MeshStandardMaterial({ color: '#2b1c14', roughness: 0.9 }), tufts = []; let st = 'pick', style = null, n = 0, snip = 0, side = -1, bx = -0.52, a = 0, spin = 0, busy = 0, hat = null;
  dressMe({ hat: 'none', hair: WILD });
  const pick = () => { title(t('سەرتاشخانە'), iqd(COST)); message(t('کاک سەنگەر: چۆنت چاک بکەم؟'), 0); buttons([...Object.entries(CUTS).map(([k, q]) => [t(q[0]), () => begin(k), null, 'go']), [t('نامەوێت'), () => { if (!busy) { busy = 1; leave(0); } }, null, 'small']]); };
  const begin = k => { if (st !== 'pick') return; S.money -= COST; S.today.home += COST; ui.hud(); style = k; st = 'cut'; n = 0; sfx.note(); title(t(CUTS[k][0]), `${num(0)} / ${num(N)}`); message(t('هەموو سەرەکە وەک یەک چاک دەکرێت. دەست لە مەقەستەکە بدە!'), 2600); buttons([[t('مەقەست'), cutOne, null, 'big']]); };
  const cutOne = () => {
    if (st !== 'cut' || snip > 0.12) return; snip = 0.34; n++; sfx.snip(); side = n % 3 === 0 ? -side : side; const k = n / N, q = CUTS[style], h = [WILD[0] + (q[1] - WILD[0]) * k, WILD[1] + (q[2] - WILD[1]) * k, q[3] * k * k]; dressMe({ hat: 'none', hair: h });
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(tuftG, tuftM); m.userData.keep = true; const e = side * (0.1 + Math.random() * 0.08); put(m, e, 1.5 + Math.random() * 0.14, -0.08 + Math.random() * 0.16); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); tufts.push({ m, vx: side * (0.15 + Math.random() * 0.4), vy: 0.2, vz: (Math.random() - 0.3) * 0.5, r: Math.random() * 6 - 3, y: Math.random() < 0.5 ? 0.02 : -1 }); }
    title(t(CUTS[style][0]), `${num(n)} / ${num(N)}`); if (n >= N) { st = 'show'; spin = 0; buttons([]); setTimeout(() => { sfx.pour(); message(t('سەیرکە! لە هەموو لایەکەوە ڕێکە.'), 2600); }, 420); }
  };
  const wear = k => { if (busy) return; hat = k; sfx.place(); dressMe({ hat: k, hair: CUTS[style].slice(1) }); buttons([...Object.entries(hats()).map(([q, name]) => [t(name), () => wear(q), null, q === k ? 'go' : '']), [t('تەواو'), () => { if (busy) return; busy = 1; S.cut = { style, hat, day: S.day }; giveFamily(2); leave(1); }, null, 'big']]); };
  s.tap = () => { if (st === 'cut') cutOne(); }; pick();
  s.tick = dt => {
    snip = Math.max(0, snip - dt); const op = Math.abs(Math.sin(Math.min(1, snip / 0.34) * PI * 2)) * 0.32 + 0.05; for (const [m, e] of bl) m.rotation.z = e * op;
    animate(cust, dt, 0, 0, 0, false, 1, {}); cust.g.position.set(0, GY, -0.06); const C = cust.bones; for (const k of ['L', 'R']) { C['leg' + k].rotation.x = -1.42; C['shin' + k].rotation.x = 1.2; C['foot' + k].rotation.x = 0.15; const e = k === 'L' ? -1 : 1, on = st !== 'hat'; C['arm' + k].rotation.set(on ? 0.05 : -0.3, 0, e * (on ? 0.06 : 0.16)); C['fore' + k].rotation.set(on ? -0.35 : -0.95, 0, 0); } cp.visible = st !== 'hat';
    const to = st === 'cut' ? side * 0.5 : st === 'pick' ? -0.8 : -1.5; bx += (to - bx) * Math.min(1, dt * 4); const bz = st === 'cut' ? -0.3 : st === 'pick' ? -0.5 : -0.95; const r = Math.atan2(-bx, -bz); animate(bar, dt, bx, bz, r, Math.abs(to - bx) > 0.12, 0.6, {}); if (st === 'cut') { const B = bar.bones, w = Math.sin(snip * 18) * 0.06; B.armR.rotation.set(-1.62 + w, 0.1, 0.1); B.foreR.rotation.x = -0.55; B.armL.rotation.set(-1.45, 0, -0.05); B.foreL.rotation.x = -0.75; } sc.visible = st === 'cut';
    animate(wait, dt, -1.9, -1.72, 0, false, 1, {}); wait.g.position.y = -0.24; for (const k of ['L', 'R']) { wait.bones['leg' + k].rotation.x = -1.45; wait.bones['shin' + k].rotation.x = 1.35; }
    for (const f of tufts) { if (f.m.position.y <= f.y || f.m.position.y < 0.03) continue; f.vy -= dt * 5; const p = f.m.position; p.x += f.vx * dt; p.y += f.vy * dt; p.z += f.vz * dt; f.m.rotation.x += f.r * dt; if (f.y < 0 && p.y < 1.2 && Math.hypot(p.x, p.z) < 0.24) f.y = p.y; if (p.y < 0.03) p.y = 0.02; }
    if (st === 'show') { spin += dt / 3.4; if (spin >= 1) { st = 'hat'; spin = 0; message(t('سەرت بە چی دادەپۆشیت؟'), 2600); wear((S.cut || {}).hat || 'jamana'); } }
    a += dt; const sp = spin * spin * (3 - 2 * spin) * PI * 2, an = 0.32 + Math.sin(a * 0.35) * 0.16 + sp, d = st === 'show' || st === 'hat' ? 1.5 : 1.72; look(Math.sin(an) * d, 1.66, Math.cos(an) * d, 0, 1.36, 0);
  };
}
