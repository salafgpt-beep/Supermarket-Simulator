// ───────── کاشێر: سکانی خۆکار، تەرازوو، کاش و کارت، مامەڵە و قەرزی حەسەن ─────────
import { deedBy } from './memory.js';
import * as THREE from '../vendor/three.module.min.js';
import { NOTES, NAMES, byId, iqd, pick, rand, clamp, r250 } from './data.js';
import { S, crewOf, level, avgCost, save } from './state.js';
import { t } from './i18n.js';
import { A } from './assets.js';
import { W } from './world.js';
import { twoBags } from './people.js';
import { queue, leave, say, talk, reply, returnItems } from './customers.js';
import { amana, baraka } from './faith.js';
import { sfx, later, talkingNow } from './audio.js';
import { ui } from './ui.js';
import { noPower, forgedFound } from './events.js';
import { note, receipt } from './notes.js';
import { trash } from './tools.js';
import { unload, bagIn } from './carts.js';
import { bump, soldNow } from './goals.js';

const EMPTY = () => ({ customer: null, items: [], scanned: [], stage: 'idle', total: 0, cut: 0, tender: [], paid: 0, given: [], ask: null, t: 0, weigh: null, fake: -1, short: 0, hand: false });
export const pos = EMPTY();
/** next: کڕیاری داهاتوو پارەی ساختەی پێیە */
export const forge = { next: false };
const sum = a => a.reduce((x, y) => x + y, 0);
export const bill = () => Math.max(0, pos.total - pos.cut);
export const change = () => pos.paid - bill();
export const givenSum = () => sum(pos.given);
export function split(v) { const out = []; for (const n of NOTES) while (v >= n) { out.push(n); v -= n; } return out; }
function makeTender(total) {
  if (Math.random() < 0.18) return split(total);
  const o = [1000, 5000, 10000, 25000, 50000].map(n => Math.ceil(total / n) * n).filter(v => v > total && v <= total + 25000); return split(o.length ? pick(o) : total);
}

// ───── کیسە، پارەی سەر مێز، پسوولە و چەکمەجە ─────
const tex = {}; let cash = null, bag = null, drawer = null, slip = null, off = null, openT = 0, slipT = 0, laid = '';
function table() {
  if (cash) return; cash = new THREE.Group(); W.scene.add(cash); const bg = new THREE.Group(), side = new THREE.MeshStandardMaterial({ color: '#c79a63', roughness: 0.95, side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: '#8f6a3e', roughness: 1, side: THREE.DoubleSide }); const w = 0.27, d = 0.2, h = 0.3;
  for (const [x, z, r, l] of [[0, d / 2, 0, w], [0, -d / 2, Math.PI, w], [w / 2, 0, Math.PI / 2, d], [-w / 2, 0, -Math.PI / 2, d]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), side); m.position.set(x, h / 2, z); m.rotation.y = r; m.castShadow = true; bg.add(m); } const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), dark); f.position.y = 0.01; bg.add(f); for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 16, Math.PI), dark); k.position.set(0, h, s * d / 2); bg.add(k); } bg.rotation.y = Math.PI / 2; bag = bg; bag.visible = false; W.scene.add(bag);
  drawer = new THREE.Group(); const T = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.37), new THREE.MeshStandardMaterial({ color: '#3a3d44', roughness: 0.5, metalness: 0.3 })); drawer.add(T); [25000, 10000, 5000, 1000].forEach((n, i) => drawer.add(paper(n, 0.05, 0.028, -0.132 + i * 0.088, Math.PI / 2, 0.8))); drawer.visible = false; W.scene.add(drawer);
  slip = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.2).translate(0, 0.1, 0), new THREE.MeshStandardMaterial({ map: roll(), roughness: 0.9, side: THREE.DoubleSide })); slip.rotation.set(0, Math.PI / 2, 0); slip.position.set(W.counter.x + 0.2, 1.045, W.counter.z - 0.56); slip.visible = false; W.scene.add(slip);
}
function roll() { const c = document.createElement('canvas'); c.width = 96; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, 96, 256); g.fillStyle = '#444'; g.fillRect(22, 14, 52, 9); for (let i = 0; i < 12; i++) { g.fillStyle = '#8a8a86'; g.fillRect(10, 38 + i * 16, 14 + (i * 7) % 12, 4); g.fillRect(46, 38 + i * 16, 40 - (i * 11) % 18, 4); } g.fillStyle = '#333'; g.fillRect(10, 236, 76, 8); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }
function paper(n, x, y, z, r, k = 1.4) { if (!tex[n]) { const q = new THREE.CanvasTexture(note[n].c); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 4; tex[n] = new THREE.MeshStandardMaterial({ map: q, roughness: 0.85 }); } const m = new THREE.Mesh(new THREE.PlaneGeometry(0.165 * k, 0.074 * k).rotateX(-Math.PI / 2), tex[n]); m.position.set(x, y, z); m.rotation.y = r; m.receiveShadow = true; return m; }
/** پارەی کڕیار و باقییەکەی دەستت لەسەر مێزەکە */
function lay() {
  const on = pos.stage === 'pay', key = on ? pos.tender + '|' + pos.given : ''; if (key === laid) return; laid = key; for (const m of [...cash.children]) { cash.remove(m); m.geometry.dispose(); } if (!on) return; const { x, z } = W.counter;
  pos.tender.forEach((n, i) => cash.add(paper(n, x - 0.17 + (i % 2) * 0.03, 0.948 + i * 0.0016, z - 0.42 + Math.min(i, 6) * 0.062, Math.PI / 2 + ((i * 37) % 7 - 3) * 0.045))); pos.given.forEach((n, i) => cash.add(paper(n, x + 0.11 + (i % 2) * 0.03, 0.948 + i * 0.0016, z - 0.4 + Math.min(i, 9) * 0.05, Math.PI / 2 + ((i * 53) % 7 - 3) * 0.04)));
}
function tickTable(dt) {
  table(); lay(); const { x, z } = W.counter; if (openT > 0) { openT -= dt; const k = Math.min(1, openT * 3, (1.7 - openT) * 5); drawer.visible = true; drawer.position.set(x + 0.19 + 0.27 * k, 0.975, z - 0.9); } else drawer.visible = false;
  if (slipT > 0) { slipT -= dt; slip.visible = true; slip.scale.y = Math.min(1, (2.6 - slipT) * 1.5); } else slip.visible = false;
  if (off) { off.t += dt * 1.9; const k = Math.min(1, off.t), c = off.c; bag.position.set(x - 0.12 + (c.x - 0.1 - x + 0.12) * k, 0.935 + Math.sin(k * Math.PI) * 0.18 - k * 0.12, z + 0.98 + (c.z - z - 0.98) * k); if (k >= 1) { off = null; bag.visible = false; if (!bagIn(c)) { c.o.bag.visible = true; if (c.bags) twoBags(c.o); } } } else { bag.visible = !!pos.customer; bag.position.set(x - 0.12, 0.935, z + 0.98); }
}

/** mode: 'player' یاریزان لە کاشێرە | 'staff' کرێکارەکە | '' کەس */
export function updateCheckout(real, mode) {
  const dt = mode === 'staff' ? real * crewOf('cashier').sp * (1 + 0.3 * (S.team?.cashier || 0)) : real; tickTable(real); if (pos.hand !== (mode === 'player')) { pos.hand = !pos.hand; ui.checkout(); }
  if (!pos.customer && queue[0]?.ready) begin(queue[0]);
  for (let i = pos.items.length - 1; i >= 0; i--) {
    const m = pos.items[i], u = m.userData; if (!u.t) { if (pos.hand && u.next) m.position.y = u.y0 + Math.abs(Math.sin((u.w = (u.w || 0) + real * 3))) * 0.022; continue; } u.t += dt * 2.3;       // یەکەم بۆ سەر سکانەر، ئینجا بۆ ناو کیسەکە
    const k = Math.min(1, u.t - 1), a = Math.min(1, k / 0.42), b = Math.max(0, (k - 0.42) / 0.58), s = q => q * q * (3 - 2 * q); if (b <= 0) { m.position.lerpVectors(u.from, u.scan, s(a)); m.position.y += Math.sin(a * Math.PI) * 0.05; } else { if (!u.beep) { u.beep = 1; sfx.scan(); W.beam?.(); } m.position.lerpVectors(u.scan, u.to, s(b)); m.position.y += Math.sin(b * Math.PI) * 0.26; m.scale.setScalar(1 - b * 0.3); }
    m.rotation.y = u.r0 + s(k) * 2.2; if (k >= 1) { W.scene.remove(m); pos.items.splice(i, 1); sfx.place(); }
  }
  if (!pos.customer || !mode) return;
  pos.t -= dt; if (pos.t > 0) return;
  if (pos.stage === 'scan' && mode === 'player') return;                 // یاریزان خۆی سکانیان دەکات
  if (pos.stage === 'scan' && !pos.weigh) { pos.t = mode === 'staff' ? 0.75 : 0.42; scanNext(); }
  else if (pos.weigh && mode === 'staff') { pos.t = 0.9; weigh(); }
  else if (mode === 'staff') {                                          // بڕیارەکانی کاشێری کرێکار
    pos.t = 1.4;
    if (pos.stage === 'ask') answer(pos.ask.kind === 'haggle' ? (pos.ask.cut <= pos.total * 0.06 ? 'yes' : 'no') : pos.ask.kind === 'debt' ? 'yes' : 'qard');
    else if (pos.stage === 'card') cardPay(); else if (pos.stage === 'pay') { if (Math.random() < 0.5) pos.fake = -1; pos.given = split(change()); confirm(); }
  }
}
function begin(c) {
  Object.assign(pos, EMPTY(), { hand: pos.hand, customer: c, stage: 'scan', t: 0.6 }); unload(c);
  pos.items = c.items.map((it, i) => {
    const m = new THREE.Mesh(A.product[it.id].geo, A.mat); m.position.set(W.counter.x - 0.2 + (i % 2) * 0.25, 0.945, W.counter.z + 0.6 - Math.floor(i / 2) * 0.33); m.rotation.y = Math.PI / 2 + rand(-0.15, 0.15); m.castShadow = true; m.userData = { type: 'item', it, t: 0, y0: 0.945, r0: m.rotation.y }; W.scene.add(m); return m;
  });
  aimNext(); sfx.place(); ui.checkout();
}
export const nextItem = () => pos.items.find(x => !x.userData.t);
function aimNext() { const n = nextItem(); for (const m of pos.items) { m.userData.next = m === n; if (!m.userData.t && m !== pos.weigh) m.position.y = m.userData.y0; } }
/** سکانکردن بە دەست: دەست لە کاڵایەک بدە */
export function scan(m) { if (pos.stage !== 'scan' || !pos.hand) return; if (pos.weigh) return weigh(); scanNext(m && !m.userData.t ? m : null); }
function scanNext(one) {
  const m = one || nextItem(); if (!m) return;
  if (m.userData.it.kg) { pos.weigh = m; m.position.set(W.counter.x + 0.2, 1.03, W.counter.z + 1); sfx.scale(); return ui.checkout(); }
  ring(m);
}
/** کێشانی میوە، سەوزە و گۆشت */
export function weigh() { const m = pos.weigh; if (!m) return; pos.weigh = null; pos.t = 0.4; sfx.scale(); ring(m); }
function ring(m) {
  const { it } = m.userData; Object.assign(m.userData, { t: 1, next: false, from: m.position.clone(), scan: new THREE.Vector3(W.counter.x + 0.12, 1.02, W.counter.z - 0.38), to: new THREE.Vector3(W.counter.x - 0.12, 0.98, W.counter.z + 0.98) }); aimNext();
  pos.total += it.price; pos.scanned.push(it); if (pos.scanned.length === pos.customer.items.length) afterScan(); ui.checkout();
}
function afterScan() {
  const c = pos.customer, r = Math.random(); pos.t = 0.8;
  if (c.poor) { ask('poor'); }
  else if (c.name && r < 0.3 && !S.debts.some(d => d.name === c.name) && pos.total >= 2000) { ask('debt'); }
  else if (pos.total >= 5000 && r > 0.8) { pos.stage = 'ask'; pos.ask = { kind: 'haggle', cut: Math.max(250, r250(pos.total * rand(0.03, 0.11))) }; talk(c, 'haggle', 5); }
  else payment();
}
function ask(kind) { pos.stage = 'ask'; pos.ask = { kind }; talk(pos.customer, kind, 5); }
function payment() {
  const c = pos.customer; c.pay = true; pos.ask = null;
  if (level() >= 2 && Math.random() < 0.28 && !noPower() && !forge.next) { pos.stage = 'card'; talk(c, 'card'); }
  else { pos.stage = 'pay'; pos.tender = makeTender(bill()); pos.paid = sum(pos.tender); if (forge.next && c.kind !== 'women' && pos.tender[0] >= 5000) { forge.next = false; pos.fake = Math.floor(Math.random() * pos.tender.filter(n => n >= 5000).length); } talk(c, 'pay'); later(sfx.note, 350); }
  pos.t = 1.2; ui.checkout();
}
export function answer(a) {
  if (pos.stage !== 'ask') return; const { kind, cut } = pos.ask, c = pos.customer, name = c.name || t('کڕیارێکی کەمدەرامەت'); deedBy(c.name || '');
  reply({ haggle: a === 'yes' ? 'haggle_yes' : 'haggle_no', debt: a === 'yes' ? 'debt_yes' : 'debt_no', poor: a === 'no' ? 'debt_no' : 'poor_yes' }[kind]);
  if (kind === 'haggle') { if (a === 'yes') { pos.cut = cut; amana(1, 'لە مامەڵەدا ئاسانکاریت کرد'); } else if (Math.random() < 0.18) { say(c, t('باشە، سوپاس')); returnItems(c); return done(false); } return payment(); }
  if (a === 'yes' || a === 'qard') { owe(name, bill()); amana(1.5, 'قەرزی حەسەنت دا'); baraka(2); return finish(0, true); }
  if (kind === 'debt') return payment();
  if (a === 'half') { pos.cut = r250(pos.total / 2); S.given += pos.cut; baraka(3, 'لە نیوەی پارەی کڕیارێکی کەمدەرامەت خۆش بوویت'); return payment(); }
  if (a === 'all') { pos.cut = pos.total; S.given += pos.total; baraka(5, 'لە هەموو پارەی کڕیارێکی کەمدەرامەت خۆش بوویت'); return finish(0); }
  returnItems(c); done(false);
}
function owe(name, v) { S.debts.push({ name, sum: v, due: S.day + 2 + Math.floor(Math.random() * 3) }); }
/** گەڕاندنەوەی قەرزەکان لە سەرەتای ڕۆژدا (بێ هیچ زیادەیەک) */
export function collectDebts() {
  const paid = []; S.debts = S.debts.filter(d => { if (d.due > S.day) return true; if (Math.random() < 0.8) { S.money += d.sum; paid.push(d); return false; } d.due = S.day + 1 + Math.floor(Math.random() * 2); return true; }); return paid;
}
export function forgive(i) { const [d] = S.debts.splice(i, 1); if (!d) return; S.given += d.sum; S.today.charity += d.sum; baraka(clamp(d.sum / 2000, 2, 8), 'لە قەرزێک خۆش بوویت'); save(); }

export function give(n) { if (pos.stage === 'pay' && pos.given.length < 24) { pos.given.push(n); pos.given.sort((a, b) => b - a); sfx.note(); ui.checkout(); } }
/** ئامێری باقی: بە ڕێکی باقییەکە دادەنێت */
export function autoChange() { if (pos.stage !== 'pay' || !S.tools?.change) return; pos.given = split(change()); sfx.drawer(); ui.checkout(); }
export function takeBack(i) { pos.given.splice(i, 1); sfx.note(); ui.checkout(); }
export function clearGiven() { pos.given = []; sfx.note(); ui.checkout(); }
export function cardPay() { if (pos.stage !== 'card') return; sfx.scan(); S.money += bill(); finish(0, false, true); }
/** دەست لە پارەیەک دەدرێت بۆ پشکنین */
export function checkNote(i) { if (pos.stage !== 'pay') return; sfx.note(); if (i !== pos.fake) return ui.sub(t('ئەم پارەیە ڕاستەقینەیە')); forgedFound(pos.customer.name && t(pos.customer.name), () => { pos.fake = -1; ui.checkout(); }, pos.customer.who); }
export function confirm() {
  if (pos.stage !== 'pay') return; const extra = givenSum() - change();
  if (extra < 0) {      // باقییەکە کەمە: کڕیارەکە ناڕوات تا مافی خۆی وەردەگرێت
    pos.short++; sfx.no(); talk(pos.customer, 'short', 4); if (pos.short > 2) amana(-1, 'باقیی کەمت دایە کڕیارێک'); return ui.checkout();
  }
  if (pos.fake >= 0) S.ev.forged = (S.ev.forged || 0) + pos.tender[pos.fake]; S.money += pos.paid - givenSum(); if (change()) reply('change');
  if (pos.hand && !extra && change() > 0) bump('exact'); finish(extra);
}
function finish(extra, debt, card) {
  if (pos.hand) { receipt(pos.scanned, pos.total, pos.cut, card || debt ? 0 : pos.paid, givenSum(), card); later(sfx.tear, 700); } slipT = 2.6; if (!card && !debt) openT = 1.7; trash(0.25);
  const c = pos.customer, before = level(), d = S.today, v = bill();
  d.revenue += v; S.total += v; d.cogs += sum(c.items.map(i => avgCost(i.id) * i.n)); d.lost += extra; d.served++; bump('served'); soldNow(c.items); d.sold += c.items.length; S.xp += c.items.length;
  { amana(c.patience > 55 ? 0.4 : 0.2); sfx.drawer(); ui.toast(debt ? t('نووسرا لە دەفتەری قەرز: {x}', { x: iqd(v) }) : extra ? t('{x} زیاترت گەڕاندەوە', { x: iqd(extra) }) : `${iqd(v)} +`, extra ? 'bad' : 'good'); if (extra > 0) talk(c, 'over'); else if (Math.random() < 0.45) talk(c, 'thanks'); if (Math.random() < 0.4) later(() => talkingNow() || !document.getElementById('modal').hidden || reply('bye'), 1500); }
  done(true); if (level() > before) ui.levelUp(level()); save();
}
function done(happy) {
  const c = pos.customer; c.pay = false; if (happy) { if (off && !bagIn(off.c)) off.c.o.bag.visible = true; c.bags = c.items.length > 4 && !c.o.cane; off = { c, t: 0 }; } pos.items.forEach(m => W.scene.remove(m)); Object.assign(pos, EMPTY()); if (happy) c.items = []; leave(c, happy); ui.checkout(); ui.hud();
}
export function resetCheckout() { off = null; if (bag) bag.visible = false;  pos.items.forEach(m => W.scene.remove(m)); Object.assign(pos, EMPTY()); }
export const randomName = () => pick(NAMES);
