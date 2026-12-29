// ───────── سەرپەرشتیاری جوملە: پڕکردنەوەی پالێت، دووکانداران، بارهەڵگری گەورە و ڕاپۆرتی ڕۆژانە ─────────
import { S, save, crewOf, present, costNow, avgCost, unlocked, addDayHook } from './state.js';
import { t } from './i18n.js';
import { byId, num, iqd, r250, rand, pick } from './data.js';
import { A } from './assets.js';
import { W, mesh } from './world.js';
import { person, animate } from './people.js';
import { lorry } from './drive.js';
import { deliveryAt } from './delivery.js';
import { soldNow } from './goals.js';
import { me } from './player.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

/** H: ئەوەی upgrade.js دەیدات: f2، stack، palAt، MAXC */
let H = null; export const setWhole = h => { H = h; };
export const boss = () => !!S.up?.depot && present('whole') && W.jum !== 2;
const F2 = () => H.f2(), box1 = id => byId[id].box, sp = () => (boss() ? crewOf('whole').sp : 0);
export const today = () => { const f = F2(); if (f.day?.day !== S.day) f.day = { day: S.day, buy: 0, spent: 0, out: 0, rev: 0, cost: 0, big: 0 }; return f.day; };
export const BUDGETS = [0, 250000, 500000, 1000000, 2500000];
export const budget = () => F2().bud ?? 500000;
/** نرخی ڕەوا: بێ سەرپەرشتیار نرخی جێگیر؛ بەو، لەنێوان تێچوو و نرخی بازاڕدا، هەرگیز لە بازاڕ گرانتر نییە */
export function price(id) { const p = byId[id], mk = p.market * p.box, base = mk * 0.92; if (!boss()) return r250(base); const q = F2().pal.find(k => k.n && k.id === id), c = q?.cost || costNow(p) * p.box; return r250(Math.min(mk * 0.98, Math.max(base, c * 1.08))); }
/** یەک کارتۆن دەفرۆشێت؛ بڕی پارەکە دەگەڕێنێتەوە */
export function sell(i, k = 1) {
  const p = F2().pal[i], id = p.id, v = r250(price(id) * k), c = p.cost || avgCost(id) * box1(id), d = S.today, w = today(); p.n--; F2().sold++; if (!p.n) p.cost = 0;
  S.money += v; S.total += v; d.revenue += v; d.cogs += c; d.sold += box1(id); soldNow([{ id, n: box1(id) }]); S.xp += 3; w.out++; w.rev += v; w.cost += c; H.stack(); return { id, v };
}
const full = () => F2().pal.map((p, i) => i).filter(i => F2().pal[i].n);
/** کڕینی کارتۆن: سەرەتا ئەوانەی کەمن، ئینجا پالێتی بەتاڵ بە کاڵایەکی قازانجدار */
function restock() {
  const w = today(), left = budget() - w.spent, ok = c => c <= left && S.money - c > 100000, buy = (p, id) => { const c = costNow(byId[id]) * box1(id); if (!ok(c)) return false; S.money -= c; p.cost = Math.round(((p.cost || c) * p.n + c) / (p.n + 1)); p.id = id; p.n++; w.buy++; w.spent += c; H.stack(); ui.hud(); save(); return true; };
  const low = F2().pal.filter(p => p.n && p.n < H.MAXC).sort((a, b) => a.n - b.n); for (const p of low) if (buy(p, p.id)) return true;
  const e = F2().pal.find(p => !p.n); if (!e) return false; const have = new Set(F2().pal.filter(p => p.n).map(p => p.id)), L = unlocked().filter(q => !q.made && !have.has(q.id)).map(q => [q, q.market * 0.95 / costNow(q)]).filter(q => q[1] > 1.05).sort((a, b) => b[1] - a[1]).slice(0, 8); return !!L.length && buy(e, pick(L)[0].id);
}

// ───── دووکانداران: دێنە ژێرزەمین، کارتۆنێک هەڵدەگرن و بە ئاسانسۆر دەڕۆن ─────
let work = 6, shop = 15, man = null; const buyers = [];
const door = () => [W.hw - 1.7, -1.6], isle = (c, x, z) => { const s = x > 0 ? W.hw - 0.75 : -W.hw + 0.75; return [[c.x, -2.9], [s, -2.9], [s, z], [x, z]]; };
function newBuyer(g) { const o = person(pick(['men', 'men', 'elders'])); o.indoor = 1; o.g.traverse(q => { q.userData.keep = true; }); if (o.basket) o.basket.visible = false; const b = mesh(A.boxGeo, A.boxMat.rice); b.userData.keep = true; b.position.set(0, 0.92, 0.36); b.scale.setScalar(0.85); b.visible = false; o.g.add(b); g.add(o.g); const [x, z] = door(); return { o, b, x, z, r: -Math.PI / 2, path: [], wait: 0 }; }
function step(c, dt, v = 1.3) {
  let mv = false; const p = c.path[0]; if (p) { const dx = p[0] - c.x, dz = p[1] - c.z, d = Math.hypot(dx, dz), s = v * dt; if (d <= s) { [c.x, c.z] = p; c.path.shift(); if (!c.path.length) { const f = c.then; c.then = null; f?.(); } } else if (Math.hypot(me.x - c.x - dx / d * 0.7, me.z - c.z - dz / d * 0.7) > 0.5 || me.fl !== 4) { c.x += dx / d * s; c.z += dz / d * s; c.r = Math.atan2(dx, dz); mv = true; } } else if (c.wait > 0 && (c.wait -= dt) <= 0) { const f = c.then; c.then = null; f?.(); }
  let a = c.r - (c.rot ??= c.r); a = Math.atan2(Math.sin(a), Math.cos(a)); c.rot += a * Math.min(1, dt * 9); animate(c.o, dt, c.x, c.z, c.rot, mv, v, { hold: !!c.b?.visible, write: !mv && c.write, reach: c.touch && !mv ? 0.6 : 0 });
}
function serve(g) {
  const c = newBuyer(g), L = full(); buyers.push(c); if (!L.length) { c.gone = 1; return; } const i = pick(L), [x, z] = H.palAt(i); c.path = isle(c, x, z + 1.05);
  c.then = () => { c.r = Math.PI; c.wait = 1.4; c.touch = 1; c.then = () => { c.touch = 0; if (F2().pal[i].n) { c.b.material = A.boxMat[F2().pal[i].id] || A.boxMat.rice; c.b.visible = true; done(sell(i)); sfx.box(); } const s = x > 0 ? W.hw - 0.75 : -W.hw + 0.75; c.path = [[s, z + 1.05], [s, -2.9], [-W.hw + 1.9, -2.9]]; c.then = () => { c.r = 0; c.wait = 1.6; c.then = () => { sfx.drawer(); c.path = [[W.hw - 1.7, -2.9], door()]; c.then = () => { c.gone = 1; }; }; }; }; };
}
const done = r => { ui.hud(); ui.toast(`${t('بە کۆ')}: ${t(byId[r.id].name)} · ${iqd(r.v)} +`, 'good'); };
export function tickWhole(dt, g) {
  tickBig(dt); if (!S.up?.depot) return; const on = boss();
  if (on && (work -= dt) < 0) { work = rand(3, 5.5) / sp(); restock(); }
  if (S.open && !W.jum && (shop -= dt) < 0) { shop = on ? rand(13, 24) / Math.max(0.8, sp()) : rand(24, 40); if (me.fl === 4 && g) { if (buyers.length < 4) serve(g); } else { const L = full(); if (L.length) done(sell(pick(L))); } }
  if (S.open && on && !W.jum && !big && !deliveryAt()) { const w = today(), n = F2().pal.reduce((a, p) => a + p.n, 0); if (n >= 6 && ((w.big < 1 && S.time > 660) || (w.big < 2 && S.time > 1000)) && S.time < 1260) { w.big++; load(Math.min(8, Math.ceil(n * 0.4))); } }
  if (!g || me.fl !== 4) { if (buyers.length) for (const c of buyers.splice(0)) c.o.g.removeFromParent(); return; }
  for (let i = buyers.length - 1; i >= 0; i--) { const c = buyers[i]; if (c.o.g.parent !== g) g.add(c.o.g); step(c, dt); if (c.gone) { c.o.g.removeFromParent(); buyers.splice(i, 1); } }
  if (!on) { if (man) man.o.g.visible = false; return; }
  const H0 = [-W.hw + 1.9, -0.78]; if (!man) { const o = person('whole'); o.indoor = 1; o.g.traverse(q => { q.userData.keep = true; }); man = { o, x: H0[0], z: H0[1], r: Math.PI, path: [], wait: 6 }; } if (man.o.g.parent !== g) { g.add(man.o.g); [man.x, man.z] = H0; man.path = []; man.wait = 5; man.then = null; man.write = 1; man.r = Math.PI; } man.o.g.visible = true;
  if (!man.path.length && !(man.wait > 0) && !man.then) { const L = full(); if (man.write && L.length) { const [x, z] = H.palAt(pick(L)), s = x > 0 ? W.hw - 0.75 : -W.hw + 0.75; man.write = 0; man.path = [[H0[0] + 1.6, H0[1]], [H0[0] + 1.6, -2.9], [s, -2.9], [s, z + 1.05], [x, z + 1.05]]; man.then = () => { man.r = Math.PI; man.touch = 1; man.wait = rand(4, 7); man.then = () => { man.touch = 0; man.path = [[s, z + 1.05], [s, -2.9], [H0[0] + 1.6, -2.9], [H0[0] + 1.6, H0[1]], H0]; man.then = () => { man.r = Math.PI; man.write = 1; man.wait = rand(8, 14); }; }; }; } else man.wait = 5; }
  step(man, dt, 1.2);
}

// ───── داواکاریی گەورە: بارهەڵگرێک لەبەردەم کۆگا بار دەکرێت و کاڵاکان بۆ دووکاندارەکان دەبات ─────
const ROAD = 6.95; let big = null, tk = null, hand = null, bx = null;
export const bulkAt = () => (big ? { x: W.room.cx, z: 1, y: 2.9 } : null);
function load(n) {
  const L = []; let sum = 0; for (let k = 0; k < n; k++) { const q = full().sort((a, b) => F2().pal[b].n - F2().pal[a].n)[0]; if (q === undefined) break; const r = sell(q, 0.97); L.push(r.id); sum += r.v; } if (!L.length) return; ui.hud(); save(); W.bulk = 1;
  if (!tk) { tk = lorry(); hand = person('loader'); bx = mesh(A.boxGeo, A.boxMat.rice); bx.userData.keep = true; bx.position.set(0, 0.92, 0.36); bx.scale.setScalar(0.85); hand.g.add(bx); W.scene.add(tk, hand.g); } tk.visible = true; hand.g.visible = false;
  big = { L, sum, n: L.length, phase: 'in', x: W.room.cx + 38, v: 14, h: null }; ui.toast(t('داواکاریی گەورە: {n} کارتۆن بۆ دووکاندارەکانی شار، {x}', { n: num(L.length), x: iqd(sum) }), 'good'); sfx.truck();
}
function tickBig(dt) {
  const d = big; if (!d) return; const stop = W.room.cx - 1.6;
  if (d.phase === 'in') { const q = W.walker, gap = q && Math.abs(q.z - ROAD) < 1.9 ? d.x - q.x - 3 : 99, ah = Math.min(99, ...(W.cars || []).filter(c => c.userData.v < 0 && c.position.x < d.x).map(c => d.x - c.position.x)); d.v = gap > -1 && gap < 6 ? 0 : Math.max(1.2, Math.min(14, (d.x - stop) * 1.25)); if (ah < 14) d.v = ah < 7 ? 0 : Math.min(d.v, 5); d.x -= d.v * dt; if (d.x <= stop + 0.04) { d.x = stop; W.truckAt = stop; d.phase = 'work'; d.h = { x: W.room.cx, z: -0.6, r: 0, path: [], go: 0 }; hand.g.visible = true; } }
  else if (d.phase === 'work') {
    const h = d.h; if (!h.path.length) { if (h.go) { h.go = 0; bx.visible = false; sfx.box(); h.path = [[W.room.cx, 4.4], [W.room.cx, -0.5], [W.room.cx + 0.4, -2.2]]; } else if (d.L.length) { bx.material = A.boxMat[d.L.pop()] || A.boxMat.rice; if (d.L.length) d.L.pop(); bx.visible = true; h.go = 1; h.path = [[W.room.cx, -0.5], [W.room.cx, 4.4], [stop + 3.2, 6.1]]; } else { d.phase = 'out'; d.v = 0; W.truckAt = undefined; W.bulk = 0; hand.g.visible = false; sfx.truck(); ui.toast(t('بارهەڵگرەکە بە {n} کارتۆنەوە بەڕێکەوت', { n: num(d.n) }), 'good'); return; } }
    const p = h.path[0], dx = p[0] - h.x, dz = p[1] - h.z, l = Math.hypot(dx, dz), st = 2.9 * dt; if (l <= st) { [h.x, h.z] = p; h.path.shift(); } else { h.x += dx / l * st; h.z += dz / l * st; } const f = Math.atan2(dx, dz); let a = f - h.r; a = Math.atan2(Math.sin(a), Math.cos(a)); h.r += a * Math.min(1, dt * 10); animate(hand, dt, h.x, h.z, h.r, true, 2, { hold: bx.visible });
  } else { d.v = Math.min(14, d.v + dt * 5); d.x -= d.v * dt; if (d.x < stop - 60) { tk.visible = false; big = null; return; } }
  tk.position.set(d.x, -0.12, ROAD); tk.rotation.y = Math.PI;
}
/** بۆ سڤرکردنەوە لە کاتی بارکردنی یارییەکی تر */
export function stopWhole() { if (big) { big = null; W.bulk = 0; W.truckAt = undefined; if (tk) tk.visible = hand.g.visible = false; } }

// ───── ڕاپۆرت ─────
const rows = w => `<table class="sum"><tr><td>${t('کارتۆنی کڕدراو')}</td><td>${num(w.buy)} · ${iqd(w.spent)}</td></tr><tr><td>${t('کارتۆنی فرۆشراو')}</td><td>${num(w.out)} · ${iqd(w.rev)}</td></tr><tr><td>${t('بارهەڵگری گەورە')}</td><td>${num(w.big)}</td></tr><tr><td>${t('قازانج')}</td><td>${iqd(Math.round(w.rev - w.cost))}</td></tr></table>`;
export function report() {
  if (!boss()) return `<p class="payday">${t('بۆ ئەوەی کارتۆنەکان خۆیان پڕ ببنەوە، «سەرپەرشتیاری جوملە» لە بەشی کارمەند دابمەزرێنە.')}</p>`;
  return `<h3>${t('ڕاپۆرتی {x}', { x: t(crewOf('whole').name) })}</h3>${rows(today())}<h3>${t('بودجەی کڕینی ڕۆژانە')}</h3><div class="box-btns bud">${BUDGETS.map(v => `<button class="${v === budget() ? 'go' : 'pale'}" data-bud="${v}">${v ? num(v / 1000) + ' ' + t('هەزار') : t('مەکڕە')}</button>`).join('')}</div>`;
}
export function setBudget(v) { F2().bud = v; save(); }
addDayHook(d => { if (H && boss()) d.whole = { ...today() }; });
export const dayWhole = w => (w ? `<h3>${t('ڕاپۆرتی بەشی جوملە')}</h3>${rows(w)}` : '');
