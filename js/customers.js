// ───────── کڕیارەکان: سڵاو، گەڕان، بڕیاری کڕین و سەرە ─────────
import { guest, friend, bagOn } from './guests.js';
import { gossip } from './memory.js';
import { openGlass } from './cooler.js';
import * as THREE from '../vendor/three.module.min.js';
import { STAGES, NAMES, byId, rand, pick } from './data.js';
import { racks, S, crewOf, unlocked, level, demand, priceNow, putBack, feast, isFriday, isWhite, WHITE } from './state.js';
import { t } from './i18n.js';
import { canvas, texture, fitText } from './assets.js';
import { W, refreshGoods, refreshBoxes, refreshDirt } from './world.js';
import { person, animate, lookAt, holdItem, greet, chatter } from './people.js';
import { findPath } from './nav.js';
import { amana, baraka, flow } from './faith.js';
import { sfx, voice, later, hears, talkingNow } from './audio.js';
import { line } from './lines.js';
import { TAKE, takeCart, giveCart, carry, unload, tickCart, clearCarts } from './carts.js';
import { pull } from './goals.js';
import { lanes, laneOn, openLanes, laneSpot, laneFace, tickTill, resetTill, driveIn, driveOut, exitTo, clearLot, tickLot, up } from './upgrade.js';
import { ui } from './ui.js';
import { whiteNews } from './plus.js';
import { tier } from './look.js';

/** کاشێری دڵخۆش: کڕیار درەنگتر بێزار دەبێت */
const calm = () => (isWhite() ? 0.55 : S.day === 1 && S.today.served < 12 ? 0.45 : 1) * (S.staff.cashier && crewOf('cashier').trait === 'charm' ? 0.55 : 1);
export const customers = [], queue = [];
const REACH = 1, smooth = v => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
const SALAM = 'السلام عليكم ورحمة الله وبركاته';

/** کڕیار بۆ قسەکردن دەوەستێت و ڕوو لە یاریزان دەکات؛ ئەگەر یاریزان لەوێ نەبێت، لەبەرخۆیەوە قسە ناکات */
export function faceMe(c, time, R = 8) { const m = W.me; if (!m || m.ride || m.up || (c.y || 0) > 2.3 !== (m.fl === 1) || Math.hypot(m.x - c.x, m.z - c.z) > R) return false; c.eye = Math.max(c.eye || 0, time); return true; }
const atTill = c => c.state === 'queue' && c.spot === 0;
export function say(c, text, time = 3.4) {
  chatter(c.o, Math.min(time, 2.6));
  if (c.bubble) hush(c);
  const [cv, g] = canvas(640, 136); g.fillStyle = '#fbf0d6'; g.strokeStyle = '#1c2230'; g.lineWidth = 5; g.beginPath(); g.roundRect(8, 8, 624, 92, 16); g.fill(); g.stroke(); g.beginPath(); g.moveTo(300, 98); g.lineTo(320, 130); g.lineTo(340, 98); g.fill();
  g.fillStyle = '#1c2230'; fitText(g, text, 320, 55, 580, 52);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture(cv), depthTest: false })); s.scale.set(1.75, 0.372, 1); s.position.y = 2.16; s.renderOrder = 5; c.o.g.add(s); c.bubble = s; c.bubbleT = time;
}
/** قسەیەکی هەڕەمەکی لەو بۆنەیەدا، بە نووسین و (ئەگەر تۆمار کرابێت) بە دەنگ */
/** دەنگی هەر کڕیارێک هی کارەکتەری خۆیەتی؛ ژنان تەنها نووسینیان هەیە */
export function talk(c, topic, time = 3.4, R = 8) { const till = atTill(c); if (!till && !faceMe(c, 1, R) && topic !== 'zakat' && topic !== 'waited') return; const l = line(topic, c.who), show = d => { if (c.gone) return; const T = till ? Math.max(time, d + 0.4) : Math.max(Math.min(time, 2.8), d + 0.4); say(c, t(l.text), T); if (!till) faceMe(c, T, R + 3); }; if (c.kind === 'women') show(0); else voice(l, '', false, false, { show }); }
/** قسەی دووکاندار */
export function reply(topic) { if (!hears()) return; const l = line(topic, 's'); voice(l, 's', false, true, { show: d => ui.sub(t(l.text), d) }); }
/** سڵاوی کڕیار؛ هەر کە تەواو بوو، دووکاندار خۆی وەڵامی دەداتەوە */
function salam(c, who = c.who, text = SALAM) {
  if (!faceMe(c, 1.3, 9)) return; greet(c.o);
  const show = d => { if (c.gone) return; const T = Math.max(2.4, d + 0.4); say(c, text, T); faceMe(c, T, 12); }, end = () => answerSalam(c); if (c.kind === 'women' || !who) { show(0); return later(end, 1100); }
  if (!voice('salam', who, false, false, { show, end })) later(end, 1100);
}
function hush(c) { c.o.g.remove(c.bubble); c.bubble.material.map.dispose(); c.bubble.material.dispose(); c.bubble = null; }

/** شوێنی وەستان لەبەردەم خانەیەک، لەگەڵ نهۆمەکەی */
const at = s => [s.front.x, s.front.z, s.fl ? 1 : 0];
function go(c, to, then, fail) {
  const p = findPath([c.x, c.z, c.fl], to); if (!p) return fail ? fail(c) : then(c);
  c.path = p; c.then = then;
}

// ───────── دروستبوون ─────────
/** تەنها، باوک و منداڵ، بەتەمەن (جار جار لەگەڵ نەوەکەی)، خێزان، دایک و منداڵ */
export function spawn(from) {
  const sp = from ? null : guest(), r = Math.random(), g = sp ? sp.g : r < 0.38 ? 'one' : r < 0.52 ? 'father' : r < 0.67 ? 'elder' : r < 0.85 ? 'family' : 'mother', kind = sp?.kind || (g === 'elder' ? 'elders' : g === 'mother' ? 'women' : 'men'), o = person(kind), side = Math.random() < 0.5 ? -1 : 1, z = rand(3.3, 4);
  const c = { o, kind, group: g, who: kind === 'elders' ? 'e' : kind === 'women' ? '' : Math.random() < 0.5 ? 'y' : 'm', x: side * rand(13, 15), z, rot: 0, items: [], want: [], speed: kind === 'elders' ? 0.95 : g === 'one' ? rand(1.25, 1.55) : rand(1.1, 1.25), state: 'coming', patience: 100, tail: [] };
  if (kind !== 'women' && Math.random() < 0.22) c.name = pick(NAMES);   // کڕیاری ناسراو
  if (!sp) c.line = gossip();
  if (sp) { c.name = sp.name; c.line = sp.line; c.cap = sp.cap; c.bulk = sp.bulk; c.nb = sp.nb; if (kind === 'kids') c.who = ''; if (sp.k === 'student') bagOn(o); }
  c.poor = !sp && !c.name && Math.random() < 0.07;
  if (from) { c.x = from.x; c.z = from.z; c.car = from.car; }
  // back: چەند هەنگاو لە دواوە، off: لاتەنیشت، grip: دەستی گرتووە
  const mate = (k, back, off, grip) => { const m = { o: person(k), kid: k === 'kids', x: c.x - side * back * 0.08, z: c.z + off, rot: 0, back, off, grip }; (c.mates ??= []).push(m); W.scene.add(m.o.g); };
  if (sp?.k === 'student') { for (let i = 0; i < 1 + Math.floor(Math.random() * 2); i++) { mate('kids', 7 + i * 7, i ? 0.35 : -0.35); bagOn(c.mates.at(-1).o); } } else if (g === 'father' || g === 'mother') { mate('kids', 0, -0.47, 1); if (Math.random() < 0.3) mate('kids', 9, 0.2); } else if (g === 'elder' && Math.random() < 0.18) mate('kids', 0, -0.47, 1); else if (g === 'family') { mate('women', 9, 0); if (Math.random() < 0.75) mate('kids', 10, -0.46); if (Math.random() < 0.4) mate('kids', 15, 0.3); }
  const zones = new Set(racks().map(f => f.kind)), all = unlocked().filter(p => p.zones.some(k => zones.has(k))), n = 1 + Math.floor(Math.random() * Math.min(5, 1.6 + level() * 0.55 + (g === 'family' ? 1.5 : c.mates ? 0.6 : 0)));
  const have = new Set(W.slots.filter(s => s.slot.n).map(s => s.slot.id)), choose = list => { let k = Math.random() * list.reduce((a, p) => a + demand(p), 0); return (list.find(p => (k -= demand(p)) < 0) || list[0]).id; };
  const stocked = all.filter(p => have.has(p.id));
  if (sp) c.want.push(...sp.want(stocked.length > 6 ? stocked : all)); else for (let i = 0; i < n; i++) c.want.push(choose(stocked.length && Math.random() < 0.85 ? stocked : all));
  o.g.position.set(c.x, 0, c.z); W.scene.add(o.g);
  if ((n >= 4 || (g === 'family' && n > 1)) && kind !== 'elders' && !c.want.some(id => { const L = W.slots.filter(s => s.slot.id === id && s.slot.n); return L.length && L.every(s => s.fl); })) c.cartGo = 1;      // زۆر دەکڕێت: عەرەبانەیەک دەبات
  const lead = from ? [[from.x, 3.1]] : [], into = [[-2, 1.4], [-2, 0.2], [-2, -0.9]]; customers.push(c); if (!c.cartGo) { c.path = [...lead, [-2 + rand(-0.4, 0.4), z], ...into]; c.then = enter; return; }
  c.path = [...lead, [TAKE[0] + (side > 0 ? 0.4 : -0.4), z], TAKE]; c.then = () => { c.face = Math.PI; c.reach = REACH; c.high = 0.98; c.wait = 0.5; c.then = () => { if (takeCart(c)) later(sfx.box, 60); c.path = into; c.then = enter; }; };
}
/** کۆکەرەوەی زەکات: ساڵی جارێک لە ڕەمەزاندا دێت */
export function spawnCollector(done) {
  const o = person('courier'), c = { o, kind: 'men', x: 14, z: 3.6, rot: 0, items: [], want: [], speed: 1.5, state: 'collector', patience: 1e9, tail: [] }; o.bag.visible = true; W.scene.add(o.g); customers.push(c);
  c.path = [[-2, 3.6], [-2, 1.4], [-2, 0.2], [-2, -0.9]]; c.then = () => { salam(c, 'z'); go(c, [1.1, -2.2], () => { c.face = Math.PI / 2; talk(c, 'zakat', 5); c.wait = 2.2; c.then = () => { done(); leave(c, true); }; }); };
}
/** میوانێک بۆ ڕووداوێک: دێت، لە شوێنی خۆی دەوەستێت و arrive بانگ دەکات */
export function visitor(kind, { arrive, at = [1.1, -2.2], face = Math.PI / 2, quiet, hi, bye, hiV, byeV, who = kind === 'elders' ? 'e' : kind === 'men' ? 'm' : '' }) {
  const o = person(kind), c = { o, kind: kind === 'elders' || kind === 'kids' ? kind : 'men', who, x: 13, z: 3.6, rot: 0, items: [], want: [], speed: 1.7, state: 'guest', patience: 1e9, tail: [], quiet, bye, byeV, look: kind }; W.scene.add(o.g); customers.push(c);
  c.path = [[-2, 3.6], [-2, 1.4], [-2, 0.2], [-2, -0.9]]; c.then = () => { if (hi) faceMe(c, 2.4, 9), voice({ id: hiV }, '', false, false, { show: d => say(c, hi, Math.max(2.6, d + 0.4)) }); else if (!quiet) salam(c, who); go(c, at, () => { c.face = face; c.wait = 0.4; c.then = () => arrive(c); }); }; return c;
}
function enter(c) {
  salam(c); if (c.line) later(() => { if (c.state !== 'leaving') say(c, t(c.line), 4); }, 2100); if (!c.cart && c.want.length > 1) c.o.basket.visible = true; c.wait = 0.9; c.face = Math.PI; c.then = nextWish;
}
/** وەڵامدانەوەی سڵاو: خۆکار، ئەگەر لە دووکان بیت */
const chatting = () => ['modal', 'talk', 'prayer'].some(k => !document.getElementById(k).hidden);
function answerSalam(c) { if (!hears() || chatting()) return; reply('wsalam'); c.hello = 1; baraka(0.08); amana(0.05); if (c.state !== 'leaving' && Math.random() < 0.3) later(() => talkingNow() || chatting() || reply('welcome'), 3400); }

function nextWish(c) {
  c.state = 'shopping'; const id = c.want.shift();
  if (!id) return c.items.length ? joinQueue(c) : leave(c, false);
  const p = byId[id], all = W.slots.filter(s => s.slot.id === id && s.slot.n > 0), spots = c.cart ? all.filter(s => !s.fl) : all; if (!spots.length && all.length) return nextWish(c);      // عەرەبانە بە پلیکانەدا سەرناکەوێت
  if (!spots.length) {
    const s = pick(W.slots.filter(q => !q.fl && p.zones.includes(q.kind))) || pick(W.slots.filter(q => !q.fl));
    return go(c, at(s), () => { c.face = s.face + Math.PI; Math.random() < 0.5 ? faceMe(c, 2.6, 9) && say(c, t('{x} نییە!', { x: t(p.name) }), 2.6) : talk(c, 'missing', 2.8, 9); amana(-0.4); c.wait = 1.6; c.then = nextWish; });
  }
  const s = pick(spots);
  go(c, at(s), () => {
    c.face = s.face + Math.PI; c.wait = 0.9; openGlass(s, 1.4);
    c.then = () => {
      const price = priceNow(id), ratio = price / (p.market * (S.rival?.id === id ? 0.85 : 1)), trust = (S.amana - 50) / 500, accept = ratio <= 1.06 + trust ? 1 : Math.max(0, 1 - (ratio - 1.06 - trust) / 0.45);
      if (s.slot.id !== id || !s.slot.n) { c.want.unshift(id); return nextWish(c); }
      if (Math.random() > accept) { Math.random() < 0.5 ? faceMe(c, 2.6, 9) && say(c, t('{x} گرانە!', { x: t(p.name) }), 2.6) : talk(c, 'pricey', 2.8, 9); amana(-0.8); c.wait = 1.4; c.then = nextWish; return; }
      const cap = c.cap || 8, q = Math.min(s.slot.n, p.kg ? 1 + Math.floor(Math.random() * 3) : Math.min(cap - c.items.length, c.bulk ? 4 : Math.random() < 0.28 ? 2 : 1)), kg = p.kg ? q - Math.floor(Math.random() * 3) * 0.25 : 0;
      if (p.kg) c.items.push({ id, n: q, kg, price: Math.max(250, Math.round(price * kg / 250) * 250) }); else for (let i = 0; i < q; i++) { c.items.push({ id, n: 1, price }); }
      s.slot.n -= q; if (!s.slot.n) s.slot.id = null; if (!c.cart) c.o.basket.visible = true; later(() => c.gone || c.state === 'leaving' || carry(c, id), 700); c.reach = REACH; openGlass(s, 1.3); c.high = s.L.y + 0.12; c.got = id; later(sfx.place, 420); setTimeout(refreshGoods, 430); c.wait = 1.05; wish(c, s); later(() => c.gone || c.state !== 'shopping' || chat(c, id), 1000); c.then = c.items.length < cap ? nextWish : joinQueue;
    };
  }, () => nextWish(c));
}

/** قسەی ڕۆژانە بەپێی کەشوهەوا، بۆنە و دۆخی دووکان */
function chat(c, id) {
  if (Math.random() > 0.42 || c.bubble || talkingNow() || !faceMe(c, 0.6, 5)) return; const f = feast(), o = ['hello'], add = (k, n = 1) => { while (n--) o.push(k); };
  if (c.kind === 'elders') add('elder', 3); if (S.weather !== 'clear' && S.weather !== 'cloudy') add(S.weather, 2); if (f) add(f, 3); if (isFriday() && S.time < 720) add('friday', 2); if (S.dirt.length > 5) add('dirty', 3); else if (!S.dirt.length) add('clean'); if (S.offers.includes(id)) add('offer', 3); if (byId[id].kg || byId[id].life < 6) add('fresh', 2); talk(c, pick(o), 3.4, 5);
}
/** منداڵ پەنجە بۆ شتێک درێژ دەکات و باوکی یان دایکی بۆی دەکڕێت */
function wish(c, s) {
  const m = c.mates?.find(q => q.kid); if (!m || c.asked || Math.random() > 0.3) return; const have = W.slots.filter(q => q.slot.n && !!q.fl === !!s.fl && (byId[q.slot.id].snack || ['sweets', 'toys', 'cold', 'bakery'].includes(byId[q.slot.id].dept))); if (!have.length) return; c.asked = 1; const near = have.sort((a, b) => Math.hypot(a.front.x - c.x, a.front.z - c.z) - Math.hypot(b.front.x - c.x, b.front.z - c.z))[0]; m.point = 1.6; m.at = near.front; if (c.items.length < 7) c.want.unshift(near.slot.id);
}
// ───────── سەرە ─────────
/** هێڵی سەرە: خێزان جێگەی زیاتری دەوێت، کەس بەسەر کەسدا ناکەوێت */
const LINE = [[1.85, -1.8], [1.85, -3.4], [-3.4, -3.4], [-3.4, -2]], room = c => 0.95 + (c.group === 'family' ? 0.8 : 0);
function onLine(d) { for (let i = 1; i < LINE.length; i++) { const [ax, az] = LINE[i - 1], [bx, bz] = LINE[i], l = Math.hypot(bx - ax, bz - az); if (d <= l || i === LINE.length - 1) { const k = Math.min(1, d / l); return [ax + (bx - ax) * k, az + (bz - az) * k, Math.atan2(ax - bx, az - bz)]; } d -= l; } }
/** نیشانەی پێ لەسەر زەوی */
export const FEET = [0, 1, 2, 3, 4].map(i => { const p = onLine(i * 0.95); if (!i) p[2] = Math.PI / 2; return p; });
/** هەر قاتێک پارەی خۆی: کڕیار لەو قاتە پارە دەدات کە دوا کاڵای لێ هەڵگرتووە؛ ئەگەر لەوێ کاشێر نەبوو، دادەبەزێت */
function joinQueue(c) {
  const best = L => L.sort((a, b) => lanes[a].line.length - lanes[b].line.length)[0], up = c.y > 2 ? best(openLanes(1)) : null, dn = best(openLanes(0)), k = up || (dn && lanes[dn].line.length < Math.min(4, queue.length + (S.staff.cashier ? 0 : 1)) ? dn : null);
  c.state = 'queue'; c.spot = -1; if (k) { c.lane = k; lanes[k].line.push(c); return alignLane(k); } c.lane = 0; queue.push(c); alignQueue();
}
function alignLane(k) { lanes[k].line.forEach((c, i) => { if (c.spot === i) return; c.spot = i; c.ready = false; go(c, laneSpot(i, k), () => { c.ready = true; c.face = laneFace(i, k); }); }); }
/** ئەگەر کاشێرێک ڕۆیشت، کڕیارەکانی دەچنە ڕیزێکی تر */
function freeLanes(all) { for (const k in lanes) if (lanes[k].line.length) { if (!laneOn(k)) lanes[k].line.splice(0).forEach(joinQueue); else if (all) alignLane(k); } }
function alignQueue() {
  let d = 0; queue.forEach((c, i) => { if (i && c.cart) d += 0.42; const p = onLine(d), at = Math.round(d * 100); d += room(c); if (c.spot === i && c.at === at) return; c.spot = i; c.at = at; c.ready = false; go(c, p, () => { c.ready = true; c.face = i ? p[2] : Math.PI / 2; }); });
}
export function leave(c, happy) {
  if (!happy) unload(c); for (const k in lanes) { const j = lanes[k].line.indexOf(c); if (j >= 0) { lanes[k].line.splice(j, 1); if (laneOn(k)) alignLane(k); } } const i = queue.indexOf(c); if (i >= 0) { queue.splice(i, 1); alignQueue(); }
  c.state = 'leaving'; if (happy && c.nb) friend(c.nb, c.items); if (!happy) S.today.left++; const out = pick([-15, 15]), z = rand(3.3, 4);
  go(c, [-2, -0.7], () => { if (c.quiet) { if (c.bye) voice({ id: c.byeV }, '', false, false, { show: d => say(c, c.bye, Math.max(2.6, d + 0.4)) }); } else c.kind === 'elders' && happy && Math.random() < 0.6 ? talk(c, 'elderbye', 2.6) : salam(c); const end = () => { c.gone = true; if (c.car !== undefined) driveOut(c.car); }, way = c.car !== undefined ? exitTo(c.car) : [[out, z]]; if (!c.cart) { c.path = [[-2, 0.4], [-2, 1.6], [-2 + rand(-0.4, 0.4), z], ...way]; c.then = end; return; } c.path = [[-2, 0.4], [-2, 1.7], TAKE]; c.then = () => { giveCart(c); sfx.box(); c.path = [[TAKE[0], z], ...way]; c.then = end; }; });
}
export function returnItems(c) { for (const it of c.items) putBack(it.id, it.n); c.items = []; unload(c); refreshGoods(); refreshBoxes(); }
function giveUp(c) { talk(c, 'waited'); amana(-3, 'کڕیارێک زۆر چاوەڕێی کرد و ڕۆیشت'); returnItems(c); leave(c, false); }

// ───────── جووڵە ─────────
let timer = 1.5;
export function updateCustomers(dt, serving, paused) {
  const st = STAGES[S.stage]; if (!paused) timer -= dt;
  if (S.open && !paused) whiteNews(); if (S.open && !paused && !W.jum && timer < 0) {
    if (customers.filter(c => c.state !== 'leaving').length < st.max + (openLanes(0).length + openLanes(1).length) * 2 + (isWhite() ? (tier() ? 9 : 5) : 0) && !(up('park') && Math.random() < 0.34 && driveIn(spawn))) spawn();
    const f = feast(), h = S.time / 60, rush = f === 'ramadan' ? (h > 15 && h < 18.3 ? 0.55 : 1.35) : f ? 0.6 : isFriday() && h > 12.4 && h < 14.2 ? 0.6 : 1, wx = { rain: 1.2, snow: 1.35 }[S.weather] || 1;
    timer = (isWhite() ? 0.28 : WHITE ? 0.7 : 1) * rand(0.7, 1.3) * 10.5 * rush * wx * (S.rival ? 1.1 : 1) / (flow() * pull() * (up('park') ? 1.1 : 1) * (1 + S.stage * 0.42 + level() * 0.04));
  }
  if (!paused) { freeLanes(); tickTill(dt, leave); } tickLot(dt); let near = false;
  for (let i = customers.length - 1; i >= 0; i--) {
    const c = customers[i], { o } = c;
    if (c.bubble && (c.bubbleT -= dt * (c.path?.length && !(c.eye > 0) ? 3 : 1)) <= 0) hush(c);
    let moving = false; const shut = W.locked && c !== W.locked && c.path?.length && Math.abs(c.x + 2) < 1.4 && Math.abs(c.z) < 2.2;      // دەرگاکە داخراوە: چاوەڕێ دەکات
    if (c.eye > 0) c.eye -= dt; else if (shut) { /* */ } else if (c.path?.length) {
      const [tx, tz] = c.path[0], dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz), step = c.speed * dt;
      const ty = c.path[0][2]; if (ty === undefined && c.y && !(W.stair && c.x > W.stair.x0 - 0.3 && c.z < W.stair.zf + 0.4 && c.z > W.stair.zt - 0.3)) { const H = W.stair?.y || 0, u = c.y > H / 2 ? H : 0; c.y = u; c.fl = u ? 1 : 0; }      // ناکەوێتە ناوەڕاستی هەوا
      if (d <= step) { c.x = tx; c.z = tz; if (ty !== undefined) { c.y = ty; c.fl = ty > 1 ? 1 : 0; } c.path.shift(); if (!c.path.length) { const f = c.then; c.then = null; f?.(c); } }
      else { if (ty !== undefined) c.y = (c.y || 0) + (ty - (c.y || 0)) * step / d; c.x += dx / d * step; c.z += dz / d * step; c.face = Math.atan2(dx, dz); moving = true; soil(c, step); }
    } else if (c.wait > 0 && (c.wait -= dt) <= 0) { const f = c.then; c.then = null; f?.(c); }
    if (c.state === 'queue' && !paused && c !== serving && !c.pay) { const b = c.patience; if ((c.patience -= dt * calm()) < 0) giveUp(c); else if (b >= 55 && c.patience < 55) talk(c, 'queue'); }
    if (c.gone) { giveCart(c); W.scene.remove(o.g); c.mates?.forEach(m => W.scene.remove(m.o.g)); customers.splice(i, 1); continue; }
    let da = (c.eye > 0 ? Math.atan2(W.me.x - c.x, W.me.z - c.z) : c.face ?? 0) - c.rot; da = Math.atan2(Math.sin(da), Math.cos(da)); c.rot += da * Math.min(1, dt * 9); c.reach = Math.max(0, (c.reach || 0) - dt); const q = 1 - c.reach / REACH, hand = c.reach > 0 ? smooth(q / 0.42) * (1 - smooth((q - 0.56) / 0.44)) : 0; if (c.got) { if (c.reach <= 0.02) { holdItem(o); c.got = null; } else if (q > 0.44 && !o.item?.visible) holdItem(o, c.got); } if (c.eye > 0) lookAt(o, 0, -0.03); else if (c.state === 'shopping') { const T = o.idle; moving ? lookAt(o, Math.sin(T * 0.9) * 0.5, 0.05) : c.reach > 0 ? lookAt(o, -0.12, 0.12 + (1.3 - (c.high || 1)) * 0.35) : lookAt(o, Math.sin(T * 1.7) * 0.42, 0.16 + Math.sin(T * 1.1) * 0.22); } else if (c.state === 'queue' && c.spot > 0 && !moving) lookAt(o, Math.sin(o.idle * 0.5) * 0.4, 0.03); else o.look.on = 0;
    const push = tickCart(c, dt, moving); o.grip = c.mates?.[0].held && !push && !(c.reach > 0) && !c.pay ? 'big' : '';
    animate(o, dt, c.x, c.z, c.rot, moving, c.speed, { push, reach: c.reach > 0 ? hand : c.pay ? 0.85 : 0, h: c.reach > 0 ? c.high ?? 1.2 : 1.15 }); if (c.y) o.g.position.y += c.y; const low = W.downOff && c.z < -0.6 && !(c.y > 2); if (c.y || c.was || low) { const see = c.y > 2 ? !!W.upOn : !low; o.g.visible = see; c.mates?.forEach(m => { m.o.g.visible = see; }); c.was = c.y || low ? 1 : 0; }
    if (c.mates) follow(c, dt);
    if (Math.abs(c.x + 2) < 1.5 && Math.abs(c.z) < 1.6) near = true;
  }
  return near;
}
/** ئەندامانی خێزان بەدوای یەکەمدا دەڕۆن */
function follow(c, dt) {
  const T = c.tail, l = T[T.length - 1]; if (!l || Math.hypot(l[0] - c.x, l[1] - c.z) > 0.08) T.push([c.x, c.z, c.y || 0]); if (T.length > 60) T.shift();
  c.mates.forEach(m => {
    let g = T[Math.max(0, T.length - 1 - m.back)] || [c.x, c.z]; const p = T[Math.max(0, T.length - 1 - m.back - 5)] || g, r = m.back ? (Math.hypot(g[0] - p[0], g[1] - p[1]) > 0.05 ? (m.dir = Math.atan2(g[0] - p[0], g[1] - p[1])) : m.dir ?? c.rot) : c.rot, sx = g[0] + Math.cos(r) * m.off, sz = g[1] - Math.sin(r) * m.off;
    const bad = m.off && W.colliders.some(q => sx > q.x0 - 0.12 && sx < q.x1 + 0.12 && sz > q.z0 - 0.12 && sz < q.z1 + 0.12), door = Math.abs(c.z) < 0.75; if (!bad && !door) g = [sx, sz, g[2]]; else if (!m.back) g = T[Math.max(0, T.length - 7)] || g;
    const dx = g[0] - m.x, dz = g[1] - m.z, d = Math.hypot(dx, dz), v = Math.min(d, (d > 0.6 ? 2.4 : 1.9) * dt), mv = d > 0.05; if (mv) { m.x += dx / d * v; m.z += dz / d * v; } m.held = m.grip && !bad && !door && d < 0.2 && !(m.point > 0);
    m.point = Math.max(0, (m.point || 0) - dt); m.face = m.point > 0 ? Math.atan2(m.at.x - m.x, m.at.z - m.z) : m.held ? c.rot : mv && v > 0.004 ? Math.atan2(dx, dz) : c.state === 'queue' || c.state === 'shopping' ? c.rot : m.face ?? 0;
    let a = m.face - m.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); m.rot += a * Math.min(1, dt * 8); if (m.kid && !mv && !(m.point > 0)) lookAt(m.o, Math.sin(m.o.idle * 0.9) * 0.6, Math.sin(m.o.idle * 0.7) * 0.15); else m.o.look.on = 0; m.o.grip = m.held && c.o.grip ? 'kid' : '';
    animate(m.o, dt, m.x, m.z, m.rot, mv && v > 0.004, 1.5, { reach: m.point > 0 ? smooth(Math.min(1, m.point * 3, (1.6 - m.point) * 3)) : 0, h: 0.95 }); m.y = (m.y || 0) + ((g[2] || 0) - (m.y || 0)) * Math.min(1, dt * 9); if (m.y > 0.01) m.o.g.position.y += m.y;
  });
}
/** پێڵاوی کڕیار زەوی پیس دەکات، لە باران و بەفردا زیاتر */
let mud = 0;
function soil(c, step) {
  if (c.z > -0.6 || c.z < -W.D || c.y) return; mud += step * ({ rain: 2.1, snow: 1.8 }[S.weather] || 1);
  if (S.weather === 'rain' && c.z > -3.4 && Math.abs(c.x + 2) < 1.6) mud += step * 3;
  if (mud > ((S.trash || 0) >= 10 ? 62 : 105) && S.dirt.length < 14) { mud = rand(0, 20); S.dirt.push({ x: c.x + rand(-0.2, 0.2), z: c.z + rand(-0.2, 0.2), r: rand(0, 6) }); refreshDirt(); }
}
export function clearCustomers() { resetTill(); clearLot(); clearCarts(customers); for (const c of customers) { W.scene.remove(c.o.g); c.mates?.forEach(m => W.scene.remove(m.o.g)); } customers.length = queue.length = 0; }
/** کاتێک ڕەفەکان دەجووڵێن، ڕێگاکان سەرلەنوێ دەدۆزرێنەوە */
export function reroute() { for (const c of customers) { const s = W.stair; if (c.y && (!s || (c.y > 0.05 && c.y < s.y - 0.05))) { c.fl = s && c.y > 2.3 ? 1 : 0; c.y = c.fl ? s.y : 0; if (s) { c.x = s.x; c.z = c.fl ? s.zt - 0.45 : s.zf + 0.35; } } }
  for (const c of customers) if (c.state === 'shopping') { c.path = []; c.wait = 0.2; c.then = nextWish; } else if (c.state === 'queue' && c.spot >= 0) { c.spot = -1; } alignQueue(); freeLanes(1); }
export const inHands = () => customers.flatMap(c => c.items.flatMap(i => Array(i.n).fill(i.id)));
