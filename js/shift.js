// ───────── کارکردن لە دووکانی دووەم: خۆت لەسەر کاشێر دەبیت ─────────
import { S, save, unlocked, priceNow } from './state.js';
import { iqd, num, pick } from './data.js';
import { person, animate } from './people.js';
import { openStage, closeStage, title, message, buttons, look, put, flat, A, T, THREE, part, merge, at, box, cyl, soft, tint, mesh, kit, t } from './stage.js';
import { canvas, texture, fitText } from './assets.js';
import { sfx } from './audio.js';
import { fx } from './events.js';
import { ui } from './ui.js';

export const ME = { name: 'خۆم کاری تێدا دەکەم', v: 's', wage: 0, skill: 1.05, issues: [], text: 'مووچە نادەیت و قازانجی زیاترە، بەڵام دەبێت هەموو ڕۆژێک خۆت بچیت.' };
let H = {}; export const setShift = o => { H = o; };
const N = 8;
export function startShift() {
  const b = S.shop2; if (!b) return; if (b.shift === S.day) return ui.toast(t('ئەمڕۆ لێرە کارت کرد. ئافەرین!'), 'good'); if (S.open && !S.staff.cashier) return ui.toast(t('سەرەتا دووکانەکە دابخە یان کاشێرێک دابمەزرێنە'), 'bad'); H.enter(scene);
}
function shop() {
  flat(14, 12, T.tile || T.wood, '#efe6d2', 0, 0, -3); const K = kit(), q = (w, h, d, x, y, z, c) => K.q(w, h, d, x, y, z, c), P = [];
  for (const s of [-1, 1]) { P.push(tint(at(box(0.1, 3.4, 12), s * 5, 1.7, -3), '#f7ecd2')); } P.push(tint(at(box(10, 0.06, 12), 0, 3.42, -3), '#fffaf0')); K.into(put(new THREE.Group())); put(mesh(merge(P), T.plaster, false)); const F = kit(), f = (...a) => F.q(...a);
  // پێشەوە: شووشە و دەرگا
  f(10, 0.5, 0.12, 0, 3.15, -8, '#1f6f6b'); for (const x of [-5, -2.6, -0.8, 0.8, 2.6, 5]) f(0.09, 3, 0.1, x, 1.5, -8, '#2b3238'); f(10, 0.12, 0.12, 0, 0.06, -8, '#2b3238'); { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.9), new THREE.MeshBasicMaterial({ color: '#bfe3f0' })); put(m, 0, 1.5, -8.08); }
  // ڕەفەکانی هەردوو لا
  for (const s of [-1, 1]) for (const z of [-2.6, -5.2]) { f(0.5, 2.1, 2.2, s * 4.65, 1.05, z, '#c98d55'); for (const y of [0.35, 0.95, 1.55]) f(0.56, 0.05, 2.2, s * 4.45, y, z, '#e2b579'); }
  // مێزی کاشێر
  F.w(3.2, 0.86, 0.75, 0, 0.43, 0, '#9a6234'); F.w(3.35, 0.07, 0.9, 0, 0.9, 0, '#e2b579'); f(0.5, 0.36, 0.05, 1.15, 1.2, 0.1, '#22242a'); f(0.44, 0.3, 0.01, 1.15, 1.2, 0.13, '#5bb7dc'); f(0.06, 0.12, 0.06, 1.15, 0.98, 0.1, '#22242a'); f(0.5, 0.1, 0.42, 1.15, 0.97, 0.2, '#33383d'); { const g = new THREE.Group(); F.into(g); put(g); }
  const L = unlocked().filter(p => A.product[p.id]); for (const s of [-1, 1]) for (const z of [-2.6, -5.2]) for (const y of [0.38, 0.98, 1.58]) { const p = pick(L); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(A.product[p.id].geo, A.mat); m.userData.keep = true; m.rotation.y = -s * Math.PI / 2; put(m, s * 4.35, y, z - 0.85 + i * 0.42); } }
  const [c, x] = canvas(1024, 128); x.fillStyle = '#1f6f6b'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#fff6dc'; fitText(x, `${S.name} ٢`, 512, 68, 900, 92); put(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.47), new THREE.MeshBasicMaterial({ map: texture(c) })), 0, 3.15, -7.92);
}
function scene() {
  const s = openStage({ hour: 11 * 60 }), kinds = ['men', 'elders', 'women', 'kids', 'men', 'elders', 'women', 'men']; shop(); let i = -1, ok = 0, ask = null, wait = 0, over = 0, goods = [];
  const line = kinds.map((k, n) => { const o = person(k); o.umbrella = false; if (o.basket) o.basket.visible = n < 3; put(o.g); return { o, x: 0, z: -1.15 - n * 1.15, tx: 0, tz: -1.15 - n * 1.15, r: 0, out: 0 }; });
  const next = () => {
    i++; for (const m of goods) s.g.remove(m); goods = []; if (i >= N) return end(); line.forEach((c, n) => { if (n >= i) c.tz = -1.15 - (n - i) * 1.15; }); const L = unlocked().filter(p => !p.kg && A.product[p.id] && priceNow(p.id) < 20000), n = 2 + Math.floor(Math.random() * 3); let sum = 0;
    for (let k = 0; k < n; k++) { const p = pick(L); sum += priceNow(p.id); const m = new THREE.Mesh(A.product[p.id].geo, A.mat); m.userData.keep = true; m.castShadow = true; put(m, -0.95 + k * 0.42, 0.94, 0.05); goods.push(m); }
    sum = Math.round(sum / 250) * 250; const paid = [5000, 10000, 25000, 50000, 100000].find(v => v > sum) || 250000, right = paid - sum, w = new Set([right]); while (w.size < 3) { const d = right + pick([-1000, -500, -250, 250, 500, 1000, 2000, -2000]); if (d >= 0 && d !== right) w.add(d); }
    ask = { right }; title(`${t('کڕیار')} ${num(i + 1)} / ${num(N)}`, t('کۆی گشتی {a} · پارەکەی {b}', { a: iqd(sum), b: iqd(paid) })); message(t('چەند دەگەڕێنیتەوە؟'), 0); buttons([...w].sort((a, b) => a - b).map(v => [iqd(v), () => give(v), null, 'go']));
  };
  const give = v => { if (!ask) return; const d = v - ask.right; ask = null; buttons([]); if (!d) { ok++; sfx.cash?.(); message(t(pick(['خوا بەرەکەت بخاتە ماڵت', 'سوپاس، ڕێک و ڕاستە', 'دەستت خۆش بێت'])), 1200); } else { sfx.no(); message(t(d < 0 ? 'کەمە! باقییەکەم تەواو بکە' : 'زیاتر لە مافی خۆمت داومێ، فەرموو وەریبگرەوە'), 1700); } const c = line[i]; c.out = 1; c.tx = i % 2 ? 2.6 : -2.6; c.tz = -3; wait = d ? 1.9 : 1.3; };
  const end = () => { over = 1; const b = S.shop2; b.shift = S.day; b.boost = 0.7 + ok * 0.1; const d = fx(0, ok >= 6 ? 2 : 0, ok >= 6 ? 1 : 0); void d; if (S.open) S.time = Math.min(S.time + 60, 21.8 * 60); save(); title(t('کارەکەت تەواو بوو'), t('{a} لە {b} ڕاست بوو', { a: num(ok), b: num(N) })); message(t(ok >= 6 ? 'ئەمڕۆ فرۆشی دووکانی دووەم زۆر باش دەبێت!' : 'فرۆشی دووکانی دووەم ئاسایی دەبێت. سبەینێ باشتر دەبیت.'), 0); buttons([[t('گەڕانەوە'), () => H.leave(closeStage), null, 'go']]); };
  look(0, 1.75, 2.1, 0, 1.12, -2.2); next();
  s.tick = dt => { if (!over && !ask && (wait -= dt) < 0) next(); for (const c of line) { const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz), v = Math.min(d, 1.5 * dt), mv = d > 0.04; if (mv) { c.x += dx / d * v; c.z += dz / d * v; } else if (c.out === 1) { c.out = 2; c.tx *= 0.4; c.tz = -9.5; } const f = mv ? Math.atan2(dx, dz) : 0; let a = f - c.r; a = Math.atan2(Math.sin(a), Math.cos(a)); c.r += a * Math.min(1, dt * 7); c.o.g.position.set(c.x, 0, c.z); c.o.g.rotation.y = c.r; c.o.g.visible = c.z > -8.3; animate(c.o, dt, c.x, c.z, c.r, mv, 1.4, {}); } };
}
