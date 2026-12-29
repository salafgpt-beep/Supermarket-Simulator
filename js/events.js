// ───────── ڕووداوەکان: تاقیکردنەوەی ئەمانەت، میوانە تایبەتەکان و ڕووداوە کتوپڕەکان ─────────
// هەر ڕووداوێک لە لیستی POOLدایە. بۆ زیادکردنی ڕووداوێکی نوێ تەنها دێڕێک لەوێ زیاد بکە.
import { gateOn, alarm, unlock, honest, halt, release } from './gate.js';
import * as THREE from '../vendor/three.module.min.js';
import { STAFF, PAY_RAISE, PAY_DAYS, byId, FIXTURES, GOUGE, iqd, num, pick, rand, r250 } from './data.js';
import { racks, S, seeded, crewOf, owed, present, unlocked, onShelf, inBoxes, consume, priceNow, avgCost, level, fasting, save } from './state.js';
import { t, origin } from './i18n.js';
import { amana, baraka, TEXTS } from './faith.js';
import { A, part, merge, at, box, ball, cyl, soft, canvas, texture } from './assets.js';
import { W, refreshGoods, refreshBoxes, refreshDirt } from './world.js';
import { findPath } from './nav.js';
import { customers, visitor, say, leave } from './customers.js';
import { forge } from './checkout.js';
import { NEIGHBOUR } from './neighbour.js';
import { me } from './player.js';
import { sfx, voice, hushVoice } from './audio.js';
import { voiceOf, partOf, SAID, VO } from './evoices.js';
import { ui } from './ui.js';
import { dueStory, playStory, STORIES } from './stories.js';
import { echoes, playEcho } from './memory.js';

const RIBA = { sum: 200000, back: 260000, days: 10 };
export const CAMERA_COST = 60000;
const E = () => S.ev;
let act = null, hooks = {}, choices = [], mini = null, power = null, cat = null, fire = null;
export const setEventHooks = h => { hooks = h; };
export const active = () => !!(act || mini);
/** بۆ تاقیکردنەوە: ڕووداوێک ڕاستەوخۆ دەست پێدەکات */
export const run = k => { act = null; k.startsWith('st:') ? playStory(k.slice(3)) : POOL[k].go(); };
export const running = () => act?.key;

// ───────── دیمەنی گفتوگۆ ─────────
/** پارە، ئەمانەت و بەرەکەت دەگۆڕێت و وەک «ئەنجام» دەیگەڕێنێتەوە */
export function fx(m = 0, a = 0, b = 0, why = '') {
  S.money += m; S.today.event = (S.today.event || 0) + m; const w = why || undefined; if (a) amana(a, w); if (b) baraka(b, a ? undefined : w); ui.hud(); save(); return [m, a, b];
}
const chips = d => { const c = [d[0] && [t('پارە'), `${d[0] > 0 ? '+' : '−'}${num(d[0])}`, d[0]], d[1] && [t('ئەمانەت'), (d[1] > 0 ? '+' : '−') + num(d[1]), d[1]], d[2] && [t('بەرەکەت'), (d[2] > 0 ? '+' : '−') + num(d[2]), d[2]], d[3] && [t('خێزان'), (d[3] > 0 ? '+' : '−') + num(d[3]), d[3]]].filter(Boolean); return c.length ? `<div class="fx">${c.map(([n, v, k]) => `<span class="${k > 0 ? 'up' : 'dn'}">${n} <b>${v}</b></span>`).join('')}</div>` : ''; };
/**
 * scene({ who, text, opts: [[نووسین, کردار, ناچالاک]] })
 * وەڵامەکان بە ڕیزی هەڕەمەکی دەردەکەون، تا یاریزان خۆی بیر بکاتەوە
 * کردارەکە دەتوانێت ئەنجامێک بگەڕێنێتەوە: { text, q: کلیلی دەق, d: fx(...) }، یان هیچ
 */
const $ = id => document.getElementById(id);
let chained = false, turn = 0;      // chained: دەنگی پێشوو هێشتا دەڕوات، بۆیە قسەی دواتر نۆرە دەگرێت
/** دەنگێک لێدەدات؛ end کە تەواو بوو. دەگەڕێنێتەوە: ئایا دەبیسترێت؟ */
const speak = (id, end) => !!id && voice({ id }, '', !chained, false, { wait: 9, end });
const once = f => { let k = 0; return (...a) => (k++ ? undefined : f(...a)); };
/** بەشی وتراو لەناو گێڕانەوەکەدا دیار دەکرێت، تا دەنگ و نووسین یەک بن */
const spokenIn = text => { const p = partOf(origin(text)); return p && t(text).includes(p) ? t(text).replace(p, `<mark>${p}</mark>`) : t(text); };
const auto = () => {};      // هیچ وەڵامێک خۆی دانەگیرێت: یاریزان خۆی دەیخوێنێتەوە و دەستی لێ دەدات
const reading = (...s) => Math.max(1100, Math.min(9000, 700 + s.filter(Boolean).join('').length * 42));
/** v: ژمارەی دەنگ، ئەگەر لە نووسینەکەوە نەدۆزرێتەوە. note: زانیاریی زیادە کە ناوترێت (ژمارە و ناو) */
export function scene({ who, text, opts, pic = '', then, v, tag, note = '', voice: by }) {
  if (act?.c) lookAt(act.c); const one = opts.length === 1; turn++;
  choices = opts.map(([l, f]) => once(() => {
    const id = voiceOf(origin(l), 's'), go = once(() => { const r = f?.(); if (r?.text || r?.say) result(who, r, r.then || then); else if (!r?.stay) finish(r?.then || then); });
    chained = false; if (speak(id, go)) saying(SAID[id] || t(l).replace(/\s*\([^)]*\)/g, '').replace(/:\s*[^:]*دینار.*$/, ''), go); else go();
  }));
  ui.modal(`${tag ? `<small class="tag">${tag}</small>` : ''}<h2>${t(who)}</h2><p class="say">${spokenIn(text)}</p>${note ? `<p class="note2">${note}</p>` : ''}${pic}<div class="opts">${opts.map(([l, , off], i) => `<button class="${one ? 'go' : 'pale'}" data-ev="${i}" ${off ? 'disabled' : ''}>${t(l)}</button>`).sort(() => Math.random() - 0.5).join('')}</div>`, 'ev');
  const mine = turn; speak(v ?? voiceOf(origin(text), by), () => { if (one && mine === turn) auto(reading(note)); });
}
/** قسەی خۆت دەردەکەوێت تا دەنگەکە تەواو دەبێت، ئینجا وەڵامەکەیان دێت */
function saying(text, go) { turn++; choices = [() => { hushVoice(); go(); }]; ui.modal(`<h2>${t('تۆ')}</h2><p class="say me">${t(text)}</p><button class="pale" data-ev="0">${t('دواتر')}</button>`, 'ev'); }
function result(who, r, then) {
  turn++; choices = [once(() => finish(then))]; const mine = turn, q = r.q ? TEXTS[r.q].ar : '';
  ui.modal(`<h2>${t(who)}</h2>${r.say ? `<p class="say">${t(r.say)}</p>` : ''}${r.text ? `<p class="${r.say ? 'tell nar' : 'say'}">${spokenIn(r.text)}</p>` : ''}${r.q ? ui.quote(r.q) : ''}${chips(r.d || [])}<button class="go" data-ev="0">${t('باشە')}</button>`, `ev ${r.d && (r.d[1] < 0 || r.d[2] < 0 || r.d[3] < 0) ? 'warn' : ''}`);
  const id = r.say ? voiceOf(origin(r.say), r.voice) : voiceOf(origin(r.text)), next = ms => { if (mine === turn && S.sound) auto(ms); };
  if (!speak(id, () => next(reading(r.say ? r.text : '', q, r.d ? '----------' : '')))) next(reading(r.say, r.text, q) + 900);
}
export function choose(i) { const f = choices[i]; choices = []; turn++; f?.(); }
/** ئەگەر هیچ وەڵامێکی باش نەبێت کە پارەکەت بەشی بکات، «ناتوانم» سزای نییە. حەرام و قسەی ناشیرین هەر سزایان هەیە */
export function excused(o, all, can) { const bad = x => (x.a || 0) < 0 || (x.b || 0) < 0; return bad(o) && !o.q && !((o.m || 0) > 0) && all.some(x => !bad(x) && !can(x)) && !all.some(x => !bad(x) && can(x)) ? { ...o, a: 0, b: 0 } : o; }
let kept = null;
/** قسەیەکی جیا لە کاتێکدا ڕووداوێکی تر چاوەڕێیە (بۆ نموونە میوانێک لە دووکان): دوای قسەکە ڕووداوەکە بەردەوام دەبێت */
export function aside(open) { if (!$('modal').hidden) return; if (act) { kept = act; act = null; } open(); if (kept && $('modal').hidden) { act = kept; kept = null; } }
function finish(then) { turn++; ui.closeModal(); const go = then?.(); if (kept && $('modal').hidden) { act = kept; kept = null; return; } if (then && !go) return; if (!then || act?.c) end(); }
export const refreshWorld = () => hooks.rebuild();
/** کۆتایی ڕووداوەکە؛ میوانەکە دەڕوات */
function end() { const c = act?.c; act = null; if (c && c.state === 'guest') leave(c, true); ui.hud(); save(); }
function lookAt(c) { if (hooks.mode() !== 'play') return; c.face = c.rot = c.o.g.rotation.y = Math.atan2(me.x - c.x, me.z - c.z); me.yaw = Math.atan2(me.x - c.x, me.z - c.z); me.pitch = -0.27; }

/** میوانێک دێتە ژوورەوە و کە گەیشتە لای مێزەکە، دیمەنەکە دەکرێتەوە */
export function visit(key, kind, open, o = {}) {
  const a = act = { key, wait: 40 }; a.c = visitor(kind, { ...o, arrive: c => { a.ready = () => open(c); } });
}

// ───────── پلانی ڕۆژ ─────────
const SLOTS = [[520, 560], [590, 640], [665, 705], [765, 805], [835, 890], [965, 1010], [1040, 1085], [1130, 1175], [1222, 1262]];
const plan = () => seeded(2, makePlan);
function makePlan() {
  const e = E(); e.planned = S.day; e.plan = []; const free = [...SLOTS], put = k => { if (!free.length) return; const [a, b] = free.splice(Math.floor(Math.random() * free.length), 1)[0]; e.plan.push([Math.round(rand(a, b)), k]); };
  for (const k in e.due) if (e.due[k] <= S.day) { delete e.due[k]; put(k); }
  for (const [x, k] of [['wallet', 'owner'], ['riba', 'repent'], ['fake', 'complaint']]) if (e[x] && !(k in e.due) && !e.plan.some(p => p[1] === k)) put(k);      // ئەگەر یارییەکە داخرابوو پێش ئەوەی کۆتایی بێت
  for (let i = echoes(); i > 0; i--) put('echo');
  const FIRST = { 1: ['cat'], 2: ['wallet', 'odd'], 3: ['forged', 'hajji'], 4: ['power', 'thief'], 5: ['trader', 'tourist'] }, want = FIRST[S.day] ? [...FIRST[S.day]] : [];
  const n = S.day === 1 ? 2 : S.day < 4 ? 4 : 6;
  while (want.length < n) {
    const c = Object.entries(POOL).filter(([k, p]) => p.w && !want.includes(k) && S.day - (e.last[k] ?? -99) >= Math.ceil(p.cool / 3) && (!p.ok || p.ok())); if (!c.length) break;
    let r = Math.random() * c.reduce((a, [q, p]) => a + weight(q, p.w), 0); want.push((c.find(([q, p]) => (r -= weight(q, p.w)) < 0) || c[0])[0]);
  }
  want.filter(k => !POOL[k].ok || POOL[k].ok()).forEach(put); e.plan.sort((a, b) => a[0] - b[0]);
}
export const later = (k, days) => { E().due[k] = S.day + days; };
export const addEvents = o => { Object.assign(POOL, o); };
/** کەسێک کە لەناو دووکانەکەدایە چاوەڕێت دەکات تا نزیک دەبیتەوە */
export const wait = (key, c, f) => { if (!c) return f(); act = { key, wait: 60, c, ready: f }; };
/** چیرۆکی هەر یاریزانێک جیاوازە: کارەکانی دیاری دەکەن کێ زیاتر دێت */
const BIAS = { honest: { trader: 2.4, wallet: 1.6, tourist: 1.5 }, mercy: { hajji: 2, repent: 1.6 }, cheat: { fake: 2, official: 2.2, lender: 1.8 }, greed: { lender: 2, thief: 1.8, official: 1.5 }, bribe: { official: 2.6 }, help: { wedding: 1.8 }, tourist: { tourist: 2 }, harsh: { thief: 0.5 }, stand: { trader: 1.6, wedding: 1.6 }, peace: { elder: 1.8 } };
const weight = (k, w) => (S.mem || []).filter(m => S.day - m.d < 12 && !(m.heal && m.w < 0)).reduce((a, m) => a * Math.min(1.5, BIAS[m.k]?.[k] || 1), w);

/** لە هەموو چرکەیەکدا بانگ دەکرێت. free: کات بۆ ڕووداو گونجاوە */
export function updateEvents(dt, free) {
  moveCat(free || !hooks.paused() ? dt : 0); burnFire(dt); if (mini) return tickMini(dt);
  if (W.friend) W.friend.o.g.visible = !customers.some(c => c.look === 'rahim') && !W.rahimOut;      // مام ڕەحیم خۆی هاتووەتە ژوورەوە
  const e = E(); if (S.open && e.planned !== S.day) plan();
  if (power) { W.dark = power.gen || me.z > 0 ? 0 : 1; if (S.time >= power.until || !S.open) endPower(); } else W.dark = 0;
  if (!free) return;
  if (act) {
    const near = hooks.mode() === 'cashier' || (me.z < 0.5 && me.z > -W.D - 0.2 && me.x > -W.hw && me.x < W.room.x1);
    if (act.ready) { if (near) { const f = act.ready; act.ready = null; f(); } else if ((act.wait -= dt) < 0) { ui.toast(t('میوانەکە زۆر چاوەڕێی کردیت و ڕۆیشت.'), 'bad'); end(); } }
    else if (act?.tick) act.tick(dt);
    return;
  }
  if (S.open && e.plan.length && S.time >= e.plan[0][0] && S.time < 21 * 60 + 30) { const k = e.plan.shift()[1]; e.last[k] = S.day; if (POOL[k]) POOL[k].go(); save(); }
}
/** ڕێنمایی لە سەرەوەی شاشە و تیرەکە */
export function eventHint() {
  if (act?.key === 'beep') return act.c ? { x: 'زەنگەکە لێیدا. بڕۆ لای کڕیارەکە و بە جوانی قسەی لەگەڵ بکە', at: { x: act.c.x, z: act.c.z, y: 2.15 } } : null;
  if (act?.key === 'thief' && act.trap) return { x: 'دزەکە لای دەروازەکە گیراوە. بڕۆ لای', at: { x: act.c.x, z: act.c.z, y: 2.15 } };
  if (act?.key === 'thief' && act.run) return { x: 'دزەکە ڕادەکات! پێی بگە!', at: { x: act.c.x, z: act.c.z, y: 2.15 } };
  if (act?.key === 'thief' && E().camera) return { x: 'کامێرا: ئەو پیاوە جێی گومانە. چاوت لێی بێت.', at: { x: act.c.x, z: act.c.z, y: 2.15 } };
  if (act?.key === 'wallet') return { x: 'شتێک لەسەر زەوی کەوتووە. سەیرێکی بکە.', at: { x: act.o.position.x, z: act.o.position.z, y: 0.7 } };
  if (act?.key === 'flood') return { x: 'ئاو دێتە ژوورەوە! زەوییەکە پاک بکەرەوە.', at: S.dirt[0] && { x: S.dirt[0].x, z: S.dirt[0].z, y: 0.7 } };
  if (act?.key === 'cat') return { x: 'پشیلەیەک هاتووەتە دووکانەکە!', at: { x: cat.x, z: cat.z, y: 0.8 } };
  if (act?.ready) return { x: 'کەسێک لە دووکانەکە چاوەڕێتە.', at: { x: act.c.x, z: act.c.z, y: 2.15 } };
  if (E().wedding && S.time < 1232) { const w = E().wedding.items.find(i => onShelf(i.id) + inBoxes(i.id) < i.n); if (w && S.open && S.time > 600) return { x: t('داواکاریی زەماوەند: هێشتا {a} {b} کەمە.', { a: num(w.n - onShelf(w.id) - inBoxes(w.id)), b: t(byId[w.id].name) }), low: 1 }; }
  return null;
}

// ───────── ١. ئەمانەت ─────────
const COLORS = [['ڕەش', '#26262c'], ['قاوەیی', '#7a4a26'], ['سەوز', '#2f6b45'], ['شین', '#2b4f86']];
function thing(geo, x, z, type, r = 0.45) {
  const o = new THREE.Group(), m = new THREE.Mesh(geo, A.mat), h = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); m.castShadow = true; o.add(m, h); h.position.y = 0.2; h.userData = { type }; o.position.set(x, 0, z); W.scene.add(o); W.things.push(h); o.userData.off = () => { W.scene.remove(o); W.things.splice(W.things.indexOf(h), 1); }; o.userData.m = m; return o;
}
function wallet() {
  const v = pick([35000, 45000, 60000, 85000]), c = Math.floor(Math.random() * COLORS.length); act = { key: 'wallet', v, col: c };
  act.o = thing(merge([part(at(soft(0.24, 0.05, 0.17, 0.02), 0, 0.03), COLORS[c][1]), part(at(box(0.2, 0.012, 0.12), 0.03, 0.062), '#5f8f5a'), part(at(box(0.03, 0.06, 0.05), 0.11, 0.032), '#d9ab4c')]), -1.7, -1.9, 'wallet');
}
function openWallet() {
  const { v, col: c, o } = act; o.userData.off();
  const keep = { v, c, day: S.day };
  scene({ who: 'جزدانێکی ونبوو', text: t('جزدانێکی {c} دۆزییەوە. {v}ی تێدایە، بەڵام ناوی خاوەنەکەی تێدا نییە. کەس نەیبینیوە.', { c: t(COLORS[c][0]), v: iqd(v) }), opts: [
    ['هەڵیدەگرم و بانگی بۆ دەدەم', () => { E().wallet = { ...keep, kept: 1 }; later('owner', 1); return { text: 'جزدانەکەت خستە چەکمەجەوە و لەبەر دەرگای مزگەوت بانگت بۆ دا. ڕەنگەکەیت بە کەس نەوت، تا خاوەنی ڕاستەقینە خۆی وەسفی بکات.', q: 'luqata', d: fx(0, 3, 4, 'جزدانێکی ونبووت هەڵگرت') }; }],
    ['پارەکە بۆ خۆم هەڵدەگرم', () => { E().wallet = { ...keep, kept: 0 }; later('owner', 1); return { text: 'کەس نەیبینی، بەڵام خوا بینی.', q: 'amanat', d: fx(v, 0, -14, 'پارەی جزدانێکی ونبووت هەڵگرت') }; }],
    ['لێی دەگەڕێم، کاری من نییە', () => ({ text: 'دوای چەند خولەکێک جزدانەکە لەوێ نەما. کەس نازانێت کێ بردی.', d: fx(0, 0, -2) })],
  ] });
}
function owner() {
  const w = E().wallet; if (!w) return; const liar = w.kept && !w.lied && Math.random() < 0.45, said = liar ? (w.c + 1 + Math.floor(Math.random() * 3)) % 4 : w.c;
  visit('owner', liar ? 'men' : pick(['men', 'elders']), () => {
    const text = t('السلام عليكم. دوێنێ جزدانێکم لێرەدا لێ کەوتووە. ڕەنگی {c} بوو و پارەی تێدا بوو. نەتدۆزیوەتەوە؟', { c: t(COLORS[said][0]) });
    const v = VO.wallet[said];
    if (w.lost) return scene({ who: 'خاوەنی جزدان', text: 'دەڵێن جزدانەکەی منت داوە بە کەسێکی تر!', note: t('جزدانەکە {c} بوو', { c: t(COLORS[w.c][0]) }), opts: [[t('لە پارەی خۆم بۆت دەبژێرم: {v}', { v: iqd(w.v) }), () => { E().wallet = null; return { text: 'خوا پاداشتت بداتەوە. هەموو کەس وەک تۆ نییە.', q: 'amanat', d: fx(-w.v, 8, 6, 'هەڵەی خۆتت ڕاست کردەوە') }; }, S.money < w.v], ['ببورە، ئیتر لەدەستم نایەت', () => { E().wallet = null; const poor = S.money < w.v; return { text: 'پیاوەکە بە دڵشکاوی ڕۆیشت.', d: poor ? fx() : fx(0, -8, -4, 'مافی خاوەن جزدانت نەدایەوە') }; }]] });
    if (!w.kept) return scene({ who: 'خاوەنی جزدان', text, v, opts: [
      [t('بەڵێ، لای منە: {v}. ببورە، هەڵەم کرد', { v: iqd(w.v) }), () => { E().wallet = null; return { text: 'پیاوەکە سەیری کردیت و زەردەخەنەیەکی کرد: هەموو کەس هەڵە دەکات، بەڵام کەم کەس دەیگەڕێنێتەوە.', q: 'amanat', d: fx(-Math.min(w.v, Math.max(0, S.money)), 5, 12, 'پارەکەت بۆ خاوەنەکەی گەڕاندەوە') }; }],
      ['نا، هیچم نەبینیوە', () => { E().wallet = null; return { text: 'مام ڕەحیم لە بەردەرگاکەوە گوێی لێ بوو. دوێنێ بینیبووی جزدانەکەت هەڵگرت. هیچی نەوت، بەڵام سەری دانەواند.', q: 'amanat', d: fx(0, -16, -10, 'درۆت لەگەڵ خاوەن جزدانەکە کرد') }; }],
    ] });
    scene({ who: 'خاوەنی جزدان؟', text, v, opts: [
      ['بەڵێ، وەسفەکەت ڕاستە. فەرموو', () => {
        if (liar) { E().wallet = { ...w, lost: 1 }; later('owner', 1); return { text: t('پیاوەکە بە پەلە ڕۆیشت. دواتر بیرت کەوتەوە: جزدانەکە {c} بوو!', { c: t(COLORS[w.c][0]) }), q: 'luqata', d: fx(0, -4, 0, 'جزدانەکەت دا بە کەسێکی هەڵە') }; }
        E().wallet = null; return { text: 'چاوی پڕ بوو لە فرمێسک: ئەمە پارەی دەرمانی دایکم بوو. خوا دووکانەکەت پڕ لە بەرەکەت بکات.', q: 'amanat', d: fx(0, 10, 9, 'جزدانەکەت بۆ خاوەنەکەی گەڕاندەوە') };
      }],
      ['ببورە، وەسفەکەت لەگەڵ ئەوەی لای من ناگونجێت', () => {
        if (liar) { E().wallet = { ...w, lied: 1 }; later('owner', 1); return { text: 'پیاوەکە شەرمەزار بوو و ڕۆیشت. باش بوو پرسیارت کرد.', d: fx(0, 5, 2, 'ئەمانەتەکەت پاراست') }; }
        E().wallet = { ...w, lied: 1 }; later('owner', 1); return { text: t('پیاوەکە بە خەمباری ڕۆیشت. جزدانەکە بەڕاستی {c} بوو. سبەینێ دێتەوە.', { c: t(COLORS[w.c][0]) }), d: fx(0, -3, 0) };
      }],
    ] });
  }, { who: '' });
}

function lender() {
  visit('lender', 'lender', () => scene({ who: 'پیاوێکی بە جل و بەرگی گران', text: 'دووکانەکەت بچووکە، من دەتوانم گەورەی بکەم. ئێستا دوو سەد هەزار دینار وەربگرە، لە دە ڕۆژدا دوو سەد و شەست هەزارم بدەرەوە. ئاسانە!', opts: [
    ['نەخێر. ئەمە ڕیبایە و خوا حەرامی کردووە', () => ({ text: 'پیاوەکە پێکەنی و ڕۆیشت. مام ڕەحیم کە گوێی لێ بوو وتی: ئەگەر تەنگت پێ هەڵچنرا، بە من بڵێ. قەرزی حەسەنمان هەیە.', q: 'riba', d: fx(0, 3, 9, 'ڕیبات ڕەت کردەوە') })],
    ['باشە، پارەکە بدە', () => { E().riba = { left: RIBA.days, paid: 0 }; later('repent', 2); S.money += RIBA.sum; const d = fx(0, -3, -25, 'پارەت بە ڕیبا وەرگرت'); d[0] = RIBA.sum; return { text: t('پارەکەت وەرگرت، بەڵام لە سبەینێوە هەموو ڕۆژێک {x} دەدەیت.', { x: iqd(RIBA.back / RIBA.days) }), q: 'riba', d }; }],
  ] }));
}
/** ڕێگای گەڕانەوە: تەنها سەرماڵەکە دەدرێتەوە */
function repent() {
  const r = E().riba; if (!r) return; const rest = Math.max(0, RIBA.sum - r.paid);
  visit('repent', 'imam', () => scene({ who: 'ئیمامی مزگەوت', text: 'بیستم پارەت بە ڕیبا وەرگرتووە. دەرگای تەوبە کراوەیە. تەنها سەرماڵەکە بدەرەوە، من قسەی لەگەڵ دەکەم.', note: t('ئەوەی ماوە: {x}', { x: iqd(rest) }), opts: [
    ['تەوبە دەکەم و سەرماڵەکە دەدەمەوە', () => { E().riba = null; S.money -= rest; const d = fx(0, 6, 22, 'لە ڕیبا تەوبەت کرد'); d[0] = -rest; return { text: 'ئیمام دەستی خستە سەر شانت: خوا تەوبەکەت قبووڵ بکات. ئیتر هیچ زیادەیەکت لەسەر نییە.', q: 'tawba', d }; }, S.money < rest],
    ['ئێستا ناتوانم', () => { later('repent', 2); return { text: 'ئیمام وتی: دوای مەخە. دوو ڕۆژی تر دێمەوە لات.', q: 'riba', d: S.money < rest ? fx() : fx(0, 0, -3) }; }],
  ] }));
}
function bribe() {
  const v = scaled(pick([15000, 20000, 30000]));
  visit('bribe', 'official', () => scene({ who: 'کارمەندێک', text: 'مۆڵەتی دووکانەکەت لە ڕیزدایە و دوا دەکەوێت. ئەگەر شتێک بخەیتە ناو ئەم زەرفەوە، هەر ئەمڕۆ تەواو دەبێت.', note: iqd(v), opts: [
    ['نا، من بەرتیل نادەم. با لە کاتی خۆیدا بێت', () => { E().slow = S.day + 1; return { text: 'کارمەندەکە ڕووی گرژ کرد. تا سبەینێ بارەکانت درەنگتر دەگەن، بەڵام سەرت بەرزە.', q: 'rashwa', d: fx(0, 7, 7, 'بەرتیلت ڕەت کردەوە') }; }],
    ['فەرموو، تەواوی بکە', () => ({ text: 'کارەکە خێرا تەواو بوو، بەڵام لە کوچەکەدا دەنگی دایەوە کە تۆ بەرتیل دەدەیت.', q: 'rashwa', d: fx(-v, -10, -16, 'بەرتیلت دا') }), S.money < v],
  ] }));
}
/** تێچووی ڕووداوەکان لەگەڵ ئاستی دووکاندا گەورە دەبێت */
const scaled = v => r250(v * Math.min(1, 0.25 + level() * 0.075));
const brands = () => { const z = new Set(racks().map(f => f.kind)); return unlocked().filter(p => p.dept === 'food' && p.brand && p.cost >= 1000 && p.cost <= 4500 && p.zones.some(k => z.has(k))); };
function trader() {
  if (Math.random() < 0.4 && level() >= 3) return meatTrader();
  const p = pick(brands()), cost = r250(p.cost * p.box); if (!p) return;
  visit('trader', 'trader', () => scene({ who: 'فرۆشیارێکی نەناسراو', text: 'دوو کارتۆنم پێیە، هەر هەمان مارکەیە، بە نیوەی نرخ! پرسیار مەکە لە کوێوە هاتووە.', note: `${t(p.name)} · ${iqd(cost)}`, pic: `<img class="evpic" src="${A.thumb[p.id]}" alt="">`, opts: [
    ['نایکڕم. نازانم ڕاستەقینەیە یان نا', () => ({ text: 'کارتۆنەکە نووسینەکەی بە هەڵە چاپ کرابوو. کاڵای ساختە بوو.', q: 'ghish', d: fx(0, 5, 4, 'کاڵای ساختەت ڕەت کردەوە') })],
    ['دەیکڕم، نرخەکەی زۆر باشە', () => { for (let i = 0; i < 2; i++) S.pending.push({ id: p.id, n: p.box, t: 5 + i, exp: S.day + p.life }); E().fake = p.id; later('complaint', 1); return { text: 'بارەکە دەچێتە کۆگا. تامەکەی کەمێک جیاوازە، بەڵام لەوانەیە کەس هەستی پێ نەکات.', d: fx(-cost, 0, -3) }; }, S.money < cost],
  ] }));
}
function meatTrader() {
  visit('trader', 'trader', () => scene({ who: 'فرۆشیارێکی نەناسراو', text: 'گۆشتم هەیە بە چارەکی نرخ. ئاژەڵەکان خۆیان مردوون، بەڵام کە هاڕدرا کەس نازانێت. چل هەزار دینار قازانجت بۆ دەمێنێتەوە.', opts: [
    ['لە دووکانەکەم بڕۆ دەرەوە. مردار نافرۆشم!', () => ({ text: 'پیاوەکە ڕایکرد. ئاگاداری دووکاندارەکانی ترت کردەوە.', q: 'mayta', d: fx(0, 7, 9, 'گۆشتی مردارت ڕەت کردەوە') })],
    ['باشە، بە نهێنی', () => { E().dirty = 1; later('inspector', 1); return { text: 'پارەکەت وەرگرت، بەڵام دڵت ئارام نییە.', q: 'mayta', d: fx(40000, -6, -28, 'گۆشتی مردارت فرۆشت') }; }],
  ] }));
}
function complaint() {
  const id = E().fake; if (!id) return; const p = byId[id], back = p.market * 2;
  visit('complaint', 'men', () => scene({ who: 'کڕیارێکی توڕە', text: 'ئەو کاڵایەی لە تۆم کڕی ساختە بوو! منداڵەکەم سکی ئێشا.', note: t(p.name), opts: [
    [t('پارەکەت دەدەمەوە ({x}) و هەمووی فڕێ دەدەم', { x: iqd(back) }), () => { E().fake = null; const n = onShelf(id) + inBoxes(id); S.today.event = (S.today.event || 0) - n * avgCost(id); consume(id, n); refreshGoods(); refreshBoxes(); return { text: t('{n} دانەی ساختەت فڕێ دا و داوای لێبوردنت لە خەڵک کرد. کڕیارەکە وتی: ڕاستگۆییت لە نرخەکە گەورەترە.', { n: num(n) }), q: 'bayan', d: fx(-back, 8, 8, 'کاڵای ساختەت فڕێ دا و پارەت گەڕاندەوە') }; }],
    ['من ئاگام لێ نییە، بڕۆ', () => { E().fake = null; return { text: 'کڕیارەکە لە کوچەکەدا بە هەمووانی وت. کەس باوەڕی بەو کاڵایە نەما.', q: 'ghish', d: fx(0, -18, -12, 'کاڵای ساختەت فرۆشت') }; }],
  ] }));
}

// ───────── ٢. دز و پارەی ساختە ─────────
function thief() {
  const good = W.slots.filter(s => s.slot.n > 1 && !s.fl); if (!good.length) return; const s = pick(good.filter(q => priceNow(q.slot.id) <= 6000).concat(good.slice(0, 1)));
  act = { key: 'thief', tick: chase }; const c = act.c = visitor('men', { quiet: 1, at: [s.front.x, s.front.z], face: s.face + Math.PI, arrive: () => {
    if (!s.slot.n) return end(); const id = s.slot.id, n = Math.min(3, s.slot.n); s.slot.n -= n; if (!s.slot.n) s.slot.id = null; refreshGoods(); act.loot = { id, n }; c.reach = 1; c.high = s.L.y + 0.1; c.wait = 1.2;
    c.then = () => {
      act.run = true; c.speed = 2.35; c.o.bag.visible = true; sfx.no(); speak(VO.thief); ui.toast(t('دزێک! بیگرن!'), 'bad'); say(c, '!', 6); if (hooks.mode() === 'cashier') hooks.stand();
      const p = findPath([c.x, c.z], [-2, -0.7]) || [[-2, -0.7]]; c.path = [...p, [-2, 1.6], [-2, 3.6], [-15, 3.8]]; c.then = () => { c.gone = true; escaped(); };
      if (gateOn()) { c.path = p; c.then = trap; return; }
      if (present('guard')) act.guard = crewOf('guard').trait === 'sharp' ? 0.35 : 1.1;
    };
  } });
}
/** دەروازەکە زەنگ لێدەدات و دەرگاکە دادەخرێت: دزەکە ناتوانێت بڕوات */
function trap() { const { c } = act; act.trap = 60; c.x = -2; c.z = -0.95; c.face = Math.PI; alarm(c); ui.toast(t(present('guard') ? 'زەنگی دەروازەکە لێیدا و دەرگاکە داخرا! پاسەوانەکە دەیگرێت.' : 'زەنگی دەروازەکە لێیدا و دەرگاکە داخرا! دزەکە گیراوە، بڕۆ لای.'), 'bad'); if (present('guard')) act.guard = 2.2; }
/** زەنگی هەڵە: کەسێکی بێتاوان. تاقیکردنەوەی ئەمانەت و زمان */
function falseAlarm() {
  act = { key: 'beep', T: 90, tick: dt => {
    if (!act.c) { if ((act.T -= dt) < 0) return end(); const c = honest(); if (!c) return; act.c = c; halt(c); c.face = Math.atan2(me.x - c.x, me.z - c.z); act.T = 28; alarm(c, 4); say(c, '!', 4); ui.toast(t('زەنگی دەروازەکە لێیدا! بڕۆ لای کڕیارەکە.'), 'bad'); return; }
    const c = act.c, over = () => { release(c); act = null; save(); }; if (!customers.includes(c)) { act = null; return; }
    if (Math.hypot(c.x - me.x, c.z - me.z) < 2.3 && hooks.mode() === 'play') { act.tick = null; scene({ who: 'کڕیارەکە', text: 'زەنگەکە لێیدا و خەڵکەکە سەیری دەکەن. ڕووی سوور بووەتەوە و دەڵێت: پارەم داوە، ئەمە پسوولەکەیە.', opts: [
      ['ببورە، هەڵەی ئامێرەکەیە نەک هی تۆ', () => ({ text: 'نیشانەکەت لە کاڵاکە کردەوە. بزەیەکی هاتێ و وتی: خوا ڕزقت زیاد بکات، ئابڕووت پاراستم.', d: fx(0, 4, 4, 'بەڕێزەوە داوای لێبوردنت لە کڕیارێک کرد') })],
      ['پسوولەکەت پیشان بدە، دڵنیا دەبمەوە', () => ({ text: 'پسوولەکە ڕاستە. نیشانەیەک لەسەر کاڵاکە مابووەوە. داوای لێبوردنت کرد.', d: fx(0, 1, 0) })],
      ['دزیت کردووە! جانتاکەت بکەرەوە!', () => ({ text: 'جانتاکەی کردەوە و هەموو شتێک پارەی درابوو. بە دڵشکاوی ڕۆیشت، و خەڵکەکە سەریان سوڕما.', d: fx(0, -8, -5, 'کەسێکی بێتاوانت بە دز ناوبرد') })],
    ], then: over }); return; }
    if ((act.T -= dt) < 0) { if (present('guard')) { ui.toast(t('پاسەوانەکە پسوولەکەی بینی و داوای لێبوردنی لێ کرد.'), 'good'); amana(1); } else { ui.toast(t('کڕیارەکە چاوەڕێی کرد و بە شەرمەوە ڕۆیشت. کەس داوای لێبوردنی لێ نەکرد.'), 'bad'); amana(-1); } over(); }
  } };
}
function chase(dt) {
  const { c } = act; if (!act.run) return;
  if (act.trap && (act.trap -= dt) < 0) { const L = act.loot; act.run = false; giveBack(L); unlock(); ui.toast(t('دزەکە کاڵاکانی دانا و دەرگاکەت بۆ کردەوە.'), 'good'); c.path = []; c.then = null; c.wait = 0; c.state = 'guest'; c.o.bag.visible = false; return end(); }
  if (act.guard && (act.guard -= dt) <= 0) { act.guard = 0; return caught(true); }
  if (Math.hypot(c.x - me.x, c.z - me.z) < 1.35 && hooks.mode() === 'play') caught(false); else if (c.x < -9) { c.gone = true; escaped(); }
}
function escaped() { if (!act?.loot) return; const { id, n } = act.loot; act = null; ui.toast(t('دزەکە {n} {x}ی برد. کامێرا یان پاسەوان یارمەتیت دەدات.', { n: num(n), x: t(byId[id].name) }), 'bad'); S.today.event = (S.today.event || 0) - avgCost(id) * n; amana(-1); save(); }
function giveBack({ id, n }) { S.boxes.push({ id, n, exp: S.day + 2, x: -0.6, z: -1.5, y: 0, r: 0.3 }); refreshBoxes(); }
function caught(guard) {
  const { c, loot } = act; unlock(); act.run = false; act.tick = null; c.path = []; c.then = null; c.wait = 0; c.state = 'guest'; c.o.bag.visible = false; c.face = Math.atan2(me.x - c.x, me.z - c.z); sfx.box();
  const done = () => end(), pay = priceNow(loot.id) * loot.n;
  scene({ who: guard ? 'پاسەوانەکە دزەکەی گرت' : 'دزەکەت گرت!', text: t('پیاوەکە دەلەرزێت. {n} {x}ی لەژێر کراسەکەیدا شاردبووەوە.', { n: num(loot.n), x: t(byId[loot.id].name) }), opts: [
    ['لێی دەپرسم: بۆچی؟', () => ({ stay: 1, ...ask() })],
    ['کاڵاکان وەردەگرمەوە و لێی خۆش دەبم', () => { giveBack(loot); if (Math.random() < 0.5) later('thanks', 2); return { text: 'سەری داخست و وتی: ئیتر دووبارەی ناکەمەوە.', q: 'afw', d: fx(0, 2, 7, 'لە دزێک خۆش بوویت') }; }],
    ['دەینێرم بۆ دادگا', () => { giveBack(loot); return { text: 'کاڵاکان گەڕانەوە و دادگا بڕیار لەسەر کارەکەی دەدات. خەڵکی کوچەکە دڵنیاتر بوون.', d: fx(0, 5, 0, 'دزێکت بۆ دادگا نارد') }; }],
  ], then: done });
  function ask() {
    scene({ who: 'دزەکە', text: 'سێ مانگە بێکارم. منداڵەکانم دوێنێ بە برسێتی خەوتن. شەرمم کرد داوا بکەم.', opts: [
      [t('خواردنەکە ببە بۆ منداڵەکانت، ئەمە خێرە ({x})', { x: iqd(pay) }), () => { S.given += pay; later('thanks', 2); return { text: 'گریا و وتی: من هاتم بدزم، تۆ منت تێر کرد. خوا بەرەکەت بخاتە ڕزقتەوە.', q: 'afw', d: fx(-avgCost(loot.id) * loot.n, 5, 12, 'یارمەتیی خێزانێکی برسیت دا') }; }],
      ['کاڵاکان دابنێ. جاری داهاتوو داوا بکە، مەدزە', () => { giveBack(loot); return { text: 'کاڵاکانی دانا و سوپاسی کردیت کە ئابڕووت نەبرد.', d: fx(0, 4, 4, 'ئامۆژگاریی دزێکت کرد') }; }],
    ], then: done });
  }
}
function thanks() {
  visit('thanks', 'men', () => scene({ who: 'پیاوەکەی ئەو ڕۆژە', text: 'منت بیرە؟ لەو ڕۆژەوە کارم دۆزیوەتەوە. ئەمە پارەی ئەو کاڵایانەیە کە لێم خۆش بوویت.', opts: [
    ['خوا قبووڵی بکات. پارەکە بۆ منداڵەکانت', () => ({ text: 'باوەشی پێدا کردیت. لەو ڕۆژەوە بە هەموو گەڕەک دەڵێت لە تۆ بکڕن.', q: 'afw', d: (E().hype = S.day + 1, fx(0, 6, 8, 'دزەکەی دوێنێ بوو بە هاوڕێت')) })],
    ['سوپاس، ماف بە خاوەنی گەیشتەوە', () => ({ text: 'بە سەربەرزییەوە ڕۆیشت. ئێستا قەرزاری کەس نییە.', d: fx(10000, 4, 3) })],
  ] }), { who: '' });
}
/** لە کاشێرەوە بانگ دەکرێت کاتێک یاریزان دەست لە پارە ساختەکە دەدات */
export function forgedFound(name, ok, who) {
  scene({ v: VO.forged[who], who: name || 'کڕیار', text: 'چۆن؟ ساختەیە؟ نەمزانیوە، لە بازاڕ وەرمگرتووە!', opts: [
    ['ئاساییە، ڕوو دەدات. تکایە یەکێکی تر بدە', () => { ok(); return { text: 'پارەیەکی ڕاستەقینەی دا و سوپاسی کردیت کە ئابڕووت نەبرد. پارە ساختەکەت دڕاند.', d: fx(0, 4, 3, 'پارەی ساختەت بە نەرمی چارەسەر کرد') }; }],
    ['تۆ ساختەچیت! با هەموو کەس گوێی لێ بێت!', () => { ok(); return { text: 'خەڵکەکە سەیریان کرد. پیاوەکە بەڕاستی نەیزانیبوو و بە شەرمەوە ڕۆیشت.', q: 'zann', d: fx(0, -7, -5, 'تۆمەتت لە بێتاوانێک دا') }; }],
  ], then: () => {} });
}

// ───────── ٣. ڕووداوە کتوپڕەکان ─────────
function powerCut() {
  power = { until: Math.min(S.time + 130, 1290), gen: false }; act = { key: 'power' }; sfx.no(); W.dark = 1;
  scene({ who: 'کارەبا بڕا!', text: 'دووکانەکە تاریک بوو و ساردکەرەوەکان وەستان. دەڵێن دوو کاتژمێر دەخایەنێت.', opts: [
    [t('مۆلیدە هەڵدەکەم ({x})', { x: iqd(8000) }), () => { power.gen = true; sfx.truck(); return { text: 'مۆلیدەکە کەوتە کار و ڕووناکی گەڕایەوە.', d: fx(-8000) }; }, S.money < 8000],
    ['چاوەڕێ دەکەم تا دێتەوە', () => ({ text: 'بە ڕووناکیی پەنجەرەکان کار دەکەیت. ئەوەی لە ساردکەرەوەدایە ڕۆژێک زووتر خراپ دەبێت.' })],
  ] });
}
function endPower() {
  if (!power.gen) for (const f of S.fixtures) if (FIXTURES[f.kind].power) for (const s of f.slots) if (s.n) s.exp -= 1;
  if (S.open) { ui.toast(t('کارەبا هاتەوە، الحمد لله'), 'good'); sfx.scale(); } power = null; W.dark = 0;
}
export const noPower = () => !!power && !power.gen;
function flood() {
  S.weather = 'rain'; sfx.thunder(); act = { key: 'flood' }; const puddle = n => { for (let i = 0; i < n; i++) S.dirt.push({ x: -2 + rand(-1.5, 2.6), z: rand(-2.6, -0.8), r: rand(0, 6) }); refreshDirt(); };
  scene({ who: 'لافاو!', text: 'بارانێکی بەخوڕ دەستی پێکرد و ئاو لەژێر دەرگاکەوە دێتە ژوورەوە.', opts: [
    [t('کیسەی خۆڵ دەکڕم و بەر دەرگاکە دەگرم ({x})', { x: iqd(6000) }), () => { puddle(3); return { text: 'ئاوەکە وەستا. تەنها کەمێک قوڕ ماوە.', d: fx(-6000) }; }, S.money < 6000],
    ['خۆم بە پەلە پاکی دەکەمەوە', () => ({ then: () => { puddle(9); act = { key: 'flood', time: 45, tick: dt => { if (!S.dirt.length) { act = null; ui.toast(t('ئافەرین! پێش ئەوەی کاڵاکان تەڕ بن پاکت کردەوە'), 'good'); amana(3, 'دووکانەکەت لە لافاو پاراست'); } else if ((act.time -= dt) < 0) { const v = Math.min(8, S.dirt.length) * 2500; act = null; fx(-v); ui.toast(t('هەندێک کاڵا تەڕ بوون: {x} زیان', { x: iqd(v) }), 'bad'); } } }; } })],
  ] });
}
function fireNext() {
  act = { key: 'fire' }; startFire(); sfx.crackle();
  scene({ who: NEIGHBOUR, text: 'بەهاوارەوە بن! ماڵی دراوسێکەی ئەوبەر ئاگری گرتووە!', opts: [
    ['دووکان بەجێ دەهێڵم و ڕادەکەم بۆ یارمەتی', () => ({ then: () => { hooks.fade(() => { hooks.stand(); act.from = { ...me }; Object.assign(me, { x: -5.6, z: 4.5, yaw: Math.PI, pitch: 0.06 }); }); setTimeout(() => startMini(), 700); } })],
    ['ناتوانم، کڕیارم هەیە', () => { fire.dying = 1; return { text: 'دراوسێکان بە زەحمەت ئاگرەکەیان کوژاندەوە. کەس بریندار نەبوو، بەڵام هەمووان زانییان تۆ نەهاتیت.', q: 'jar', d: fx(0, -8, -8, 'یارمەتیی دراوسێکەت نەدا') }; }],
  ] });
}
/** یاریی کورت: سەتڵە ئاو بە ئاگرەکەدا بکە */
function startMini() { mini = { hp: 100, t: 16 }; hooks.pause(true); const e = ui.mini(true, t('ئاو بەسەر ئاگرەکەدا بکە! خێرا دەستی لێ بدە!'), t('ئاو!')); e.onpointerdown = ev => { ev.preventDefault(); if (!mini) return; mini.hp -= 6.5; fire.splash = 0.35; sfx.splash(); }; }
function tickMini(dt) {
  if (!mini.over) { mini.hp = Math.min(100, mini.hp + dt * 10); mini.t -= dt; fire.size = 0.25 + Math.max(0, mini.hp) / 100; ui.miniBar(mini.hp); if (mini.hp > 0 && mini.t > 0) return; }
  const win = mini.hp <= 0; mini = null; ui.mini(false); fire.dying = 1; const from = act?.from, cost = scaled(25000);
  const back = () => { hooks.fade(() => { if (from) Object.assign(me, from); }); end(); };
  scene({ who: 'دراوسێکە', text: win ? 'خوا لێت ڕازی بێت! پێش ئەوەی بگاتە ژوورەکانی تر کوژاندتەوە.' : 'سوپاس کە هاتیت. زۆری سووتا، بەڵام کەس بریندار نەبوو.', opts: [
    [t('ئەمەش یارمەتییەک بۆ چاککردنەوەی ماڵەکەت ({x})', { x: iqd(cost) }), () => { S.given += cost; return { text: 'هەموو کوچەکە بینییان. مام ڕەحیم وتی: دراوسێی وا گەنجە.', q: 'jar', d: fx(-cost, 8, 16, 'یارمەتیی دراوسێیەکی ئاگرلێکەوتووت دا') }; }, S.money < cost],
    ['خوا بیپارێزێت، ئەرکی خۆم بوو', () => ({ text: 'دراوسێکە تا بەر دەرگا لەگەڵت هات.', q: 'jar', d: fx(0, win ? 7 : 5, win ? 9 : 6, 'لە کاتی ئاگردا فریای دراوسێکەت کەوتیت') })],
  ], then: back });
}
function wedding() {
  if (S.time > 1020) return odd(); const zones = new Set(racks().map(f => f.kind)), can = unlocked().filter(p => p.life >= 3 && !['sunnah'].includes(p.dept) && p.zones.some(k => zones.has(k))), pool = [...can].sort(() => Math.random() - 0.5).slice(0, 3); if (pool.length < 2) return;
  const items = pool.map(p => ({ id: p.id, n: p.market > 6000 ? 4 : 8 })), total = items.reduce((a, i) => a + r250(priceNow(i.id) * i.n * 1.1), 0);
  visit('wedding', 'elders', () => scene({ who: 'باوکی زاوا', text: 'سبەینێ کوڕەکەم ژن دەهێنێت! تا کاتژمێر هەشت و نیوی ئێوارە ئەم شتانەم دەوێت.', note: `${items.map(i => `${num(i.n)} ${t(byId[i.id].name)}`).join('، ')} · ${iqd(total)}`, pic: `<div class="evpics">${items.map(i => `<span><img src="${A.thumb[i.id]}" alt="">×${num(i.n)}</span>`).join('')}</div>`, opts: [
    ['پیرۆزە! بەڵێن بێت ئامادەی دەکەم', () => { E().wedding = { items, total }; E().plan.push([1232, 'weddingEnd']); return { text: 'خوا بەختەوەریان بکات! ئەگەر کاڵا کەمە، لە دەفتەرەکەوە داوای بکە.' }; }],
    ['پیرۆزە، بەڵام ناتوانم بەڵێن بدەم', () => ({ text: 'سوپاس بۆ ڕاستگۆییت. باشترە لە بەڵێنێک کە نەبرێتە سەر.', d: fx(0, 1, 0) })],
  ] }));
}
function weddingEnd() {
  const w = E().wedding; if (!w) return; E().wedding = null;
  visit('weddingEnd', 'elders', () => {
    if (w.items.every(i => onShelf(i.id) + inBoxes(i.id) >= i.n)) return scene({ who: 'باوکی زاوا', text: 'هاتم بۆ شتەکانی زەماوەند. ئامادەیە؟', opts: [['فەرموو، هەمووی ئامادەیە', () => { const cost = w.items.reduce((a, i) => a + avgCost(i.id) * i.n, 0), d = S.today; for (const i of w.items) consume(i.id, i.n); refreshGoods(); refreshBoxes(); S.money += w.total; S.total += w.total; d.revenue += w.total; d.cogs += cost; S.xp += 10; amana(8, 'بەڵێنی زەماوەندەکەت بردە سەر'); baraka(5); ui.hud(); return { text: 'دەستت خۆش! بەڵێنەکەت بردە سەر. میوانیت لەسەرە.', q: 'uqud', d: [w.total, 8, 5] }; }]] });
    scene({ who: 'باوکی زاوا', text: 'هاتم بۆ شتەکانی زەماوەند. ئامادەیە؟', opts: [['ببورە، نەمتوانی تەواوی بکەم', () => ({ text: 'ئێستا لەم کاتەدا لە کوێ بیدۆزمەوە؟ خۆزگە بەڵێنت نەدابوو.', q: 'uqud', d: fx(0, -10, -4, 'بەڵێنی زەماوەندەکەت نەبردە سەر') })]] });
  });
}

// ───────── کارمەندەکان ─────────
const STAFFERS = ['cashier', 'stocker', 'cleaner', 'guard', 'courier'];
export const STAFF_TALK = [
  { text: 'دایکم نەخۆشە. دەکرێت مووچەی سێ ڕۆژم پێشوەختە بدەیتێ؟', o: [{ l: 'بەڵێ، و خوا شیفای بدات. سبەینێش پشوو بدە', say: 'خوا پاداشتت بداتەوە. ئەمە هەرگیز لەبیر ناکەم.', w: -3, a: 4, b: 7, sp: 0.06, q: 'awn' }, { l: 'مووچە لە کاتی خۆیدا دەدرێت', say: 'باشە. تێدەگەم.', a: -3, b: -5, sp: -0.05 }] },
  { text: 'کارتۆنێکم لەدەست کەوت و شتەکانی ناوی شکان. وتم خۆم پێت بڵێم.', o: [{ l: 'سوپاس کە ڕاستت وت. ڕوو دەدات', say: 'لەمڕۆوە بە دوو دەست هەڵیدەگرم.', m: -6000, a: 3, b: 4, sp: 0.05, q: 'sidq' }, { l: 'لە مووچەکەت دەیبڕم', say: 'خۆزگە بێدەنگ بوومایە.', a: -4, b: -3, sp: -0.06 }] },
  { text: 'هەفتەی داهاتوو ژن دەهێنم! هاتم بانگهێشتت بکەم.', o: [{ l: 'پیرۆزە! ئەمەش دیارییەکە بۆ ماڵە نوێیەکەت', say: 'خوا ماڵت ئاوەدان بکات! دەبێت لە ڕیزی پێشەوە بیت.', m: -25000, a: 4, b: 9, sp: 0.08, q: 'hadiya' }, { l: 'پیرۆزە! بەڵێن بێت بێم', say: 'سوپاس، ئامادەبوونت بەسە.', a: 2, b: 3 }] },
  { text: 'دووکانەکەی ئەوبەر مووچەی زیاترم پێ دەدات. بەڵام حەزم لێرەیە.', o: [{ l: 'مووچەکەت زیاد دەکەم، شایستەیت', say: 'ئیتر کەس ناتوانێت لێرە بمبات!', raise: PAY_RAISE, a: 3, b: 3, sp: 0.07 }, { l: 'ناتوانم زیاد بکەم، بەڵام ڕێزت لێ دەگرم', say: 'ڕاستگۆییت بەسە. دەمێنمەوە.', a: 2, b: 1 }, { l: 'بڕۆ، کەس پێویستم نییە!', say: 'خوات لەگەڵ.', a: -8, b: -6, quit: 1 }] },
  { text: 'کڕیارێک دوو هەزاری زیادەی دا و ڕۆیشت. چی لێ بکەم؟', o: [{ l: 'بە دوایدا بڕۆ و بیدەرەوە', say: 'پێی گەیشتم! وتی: دووکانی وا کەمە.', a: 7, b: 6, q: 'amanat' }, { l: 'بیخەرە ناو چەکمەجەکە', say: 'باشە... تۆ دەیزانیت.', m: 2000, a: -7, b: -8, q: 'amanat' }] },
];
function staffer() {
  const k = pick(STAFFERS.filter(q => present(q))); if (!k) return; const m = crewOf(k); let i; do i = Math.floor(Math.random() * STAFF_TALK.length); while (i === E().stf || (!m.wage && [0, 1, 3].includes(i))); E().stf = i; const x = STAFF_TALK[i]; act = { key: 'staffer' };
  scene({ who: m.name, tag: t(STAFF[k].name), text: x.text, voice: 'n', opts: x.o.map(o0 => [o0.l, () => {
    const day = m.wage / PAY_DAYS, cost = q => (q.m || 0) + (q.w ? q.w * day : 0), o = excused(o0, x.o, q => S.money + cost(q) >= 0 || cost(q) >= 0); if (o.w) m.c.due = (m.c.due || 0) + o.w * day;
    m.c.sp = Math.max(0.6, Math.min(1.9, m.c.sp + (o.sp || 0))); m.c.raise = (m.c.raise || 0) + (o.raise || 0); if (o.quit) { S.money -= owed(k); m.c.due = 0; S.staff[k] = false; hooks.staff(); } return { say: o.say, voice: 'n', q: o.q, d: fx(r250(cost(o)), o.a || 0, o.b || 0) };
  }, (o0.m || 0) + (o0.w || 0) * m.wage / PAY_DAYS < 0 && S.money + (o0.m || 0) + (o0.w || 0) * m.wage / PAY_DAYS < 0]) });
}

// ───────── پشیلە ─────────
function catModel() {
  const o = new THREE.Group(), c = pick(['#e39a4a', '#b9b3a8', '#f3e6cf']), d = new THREE.Color(c).offsetHSL(0, 0, -0.16), P = [part(at(ball(0.13, 18, 12).scale(0.82, 0.86, 1.55), 0, 0.2), c), part(at(ball(0.1, 16, 12).scale(1, 0.92, 0.9), 0, 0.33, 0.21), c), part(at(ball(0.05, 10, 8).scale(1, 0.7, 0.8), 0, 0.3, 0.285), '#fff6e6'), part(at(ball(0.09, 12, 8).scale(0.8, 0.8, 0.7), 0, 0.16, 0.12), '#fff6e6')];
  for (const s of [-1, 1]) P.push(part(at(new THREE.ConeGeometry(0.036, 0.08, 4), s * 0.058, 0.43, 0.2), d), ...[-0.12, 0.12].map(z => part(at(cyl(0.024, 0.028, 0.17, 8), s * 0.06, 0.085, z), c)));
  for (let i = 0; i < 3; i++) P.push(part(at(new THREE.TorusGeometry(0.112, 0.013, 5, 16, Math.PI).scale(0.86, 0.92, 1), 0, 0.21, -0.11 + i * 0.075), d));
  const body = new THREE.Mesh(merge(P), A.folk), tail = new THREE.Mesh(merge([part(at(cyl(0.02, 0.028, 0.3, 8), 0, 0.15), d)]), A.folk), hit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); tail.position.set(0, 0.24, -0.19); tail.rotation.x = -0.5; hit.position.y = 0.25; hit.userData = { type: 'cat' }; body.castShadow = true; o.add(body, tail, hit); return { o, body, tail, hit };
}
const SPOT = [-3.45, -0.8];
function newCat(x, z) { const m = catModel(); cat = { ...m, x, z, rot: 0, path: [], walk: 0 }; W.scene.add(m.o); W.things.push(m.hit); m.o.position.set(x, 0, z); }
function catVisit() {
  if (E().pet) return; if (cat) dropCat(); newCat(-9, 3.6); act = { key: 'cat', time: 55, tick: dt => { if (cat && !cat.path.length && (act.time -= dt) < 0) catSteals(); } };
  const s = pick(W.slots.filter(q => !q.fl && ['fridge', 'meat'].includes(q.kind))) || pick(W.slots.filter(q => !q.fl)); cat.path = [[-2, 3.4], [-2, 0.6], ...(findPath([-2, -0.7], [s.front.x, s.front.z]) || [])]; cat.then = () => { cat.rot = s.face + Math.PI; sfx.meow(); }; sfx.meow();
}
function dropCat() { if (!cat) return; W.scene.remove(cat.o); W.things.splice(W.things.indexOf(cat.hit), 1); cat = null; }
function catLeaves() { cat.path = [...(findPath([cat.x, cat.z], [-2, -0.7]) || []), [-2, 0.8], [-2, 3.5], [-13, 3.8]]; cat.then = dropCat; }
function catSteals() { const id = ['cheese', 'chicken', 'milk', 'yogurt'].find(k => onShelf(k)); if (id) { consume(id, 1); refreshGoods(); S.today.event = (S.today.event || 0) - avgCost(id); ui.toast(t('پشیلەکە {x}ێکی برد و ڕایکرد!', { x: t(byId[id].name) }), 'bad'); } act = null; sfx.meow(); catLeaves(); }
/** یاریزان دەست لە پشیلەکە دەدات */
function touchCat() {
  if (E().pet && act?.key !== 'cat') { sfx.meow(); return ui.sub(t('میاو! پشیلەکە خۆی پێتدا دەخشێنێت.')); } if (act?.key !== 'cat') return;
  cat.path = []; const milk = onShelf('milk') || inBoxes('milk'), n = E().fed || 0;
  scene({ who: 'پشیلەیەکی برسی', text: 'پشیلەیەکی لاواز بە چاوی گەورەوە سەیرت دەکات. دیارە زۆر برسییە.', opts: [
    [milk ? 'کەمێک شیری بۆ دادەنێم' : 'ئاو و پارچە نانێکی بۆ دادەنێم', () => {
      if (milk) { consume('milk', 1); refreshGoods(); refreshBoxes(); } E().fed = n + 1; const stay = n >= 1;
      return { text: stay ? 'پشیلەکە تێر بوو و لەبەر دەرگاکە ڕاکشا. دیارە بڕیاری داوە لێرە بمێنێتەوە!' : 'پشیلەکە هەمووی خواردەوە و خۆی پێتدا خشاند، ئینجا بە ئارامی ڕۆیشت.', q: 'ratba', d: fx(0, 0, 5, 'پشیلەیەکی برسیت تێر کرد'), then: () => { act = null; if (stay) { E().pet = 1; walkHome(); } else catLeaves(); save(); } };
    }],
    ['بە نەرمی دەیبەمە دەرەوە', () => ({ text: 'پشیلەکەت بە نەرمی بردە دەرەوە.', then: () => { act = null; catLeaves(); } })],
  ] });
}
function walkHome() { cat.path = findPath([cat.x, cat.z], SPOT) || [SPOT]; cat.then = () => { cat.rot = 0.6; cat.home = 1; }; }
function moveCat(dt) {
  if (!cat) { if (E()?.pet && W.hw) { newCat(...SPOT); cat.home = 1; cat.rot = 0.6; } return; }
  let mv = false; if (cat.path.length) { const [x, z] = cat.path[0], dx = x - cat.x, dz = z - cat.z, d = Math.hypot(dx, dz), st = 1.25 * dt; if (d <= st) { cat.x = x; cat.z = z; cat.path.shift(); if (!cat.path.length) { const f = cat.then; cat.then = null; f?.(); if (!cat) return; } } else { cat.x += dx / d * st; cat.z += dz / d * st; cat.rot = Math.atan2(dx, dz); mv = true; } }
  cat.walk += dt * (mv ? 11 : 1.6); const lie = cat.home && !mv; cat.o.position.set(cat.x, mv ? Math.abs(Math.sin(cat.walk)) * 0.025 : 0, cat.z); let a = cat.rot - cat.o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); cat.o.rotation.y += a * Math.min(1, dt * 8);
  cat.body.scale.y += ((lie ? 0.72 + Math.sin(cat.walk) * 0.015 : 1) - cat.body.scale.y) * Math.min(1, dt * 4); cat.tail.rotation.z = Math.sin(cat.walk * 0.9) * 0.35;
}

// ───────── ئاگر ─────────
function startFire() {
  if (fire) W.scene.remove(fire.g); const [c, g] = canvas(64, 64), gr = g.createRadialGradient(32, 34, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.72, 'rgba(255,255,255,.92)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const map = texture(c);
  fire = { g: new THREE.Group(), p: [], size: 1, tm: 0, splash: 0 }; for (let i = 0; i < 46; i++) { const smoke = i > 27, s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false })); s.userData = { smoke, k: Math.random(), x: rand(-1.5, 1.5), v: rand(0.5, 1) }; fire.g.add(s); fire.p.push(s); }
  fire.water = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: '#9fdcff', transparent: true, depthWrite: false })); fire.g.add(fire.water); fire.g.position.set(-7.2, 2.7, 14.6); fire.g.scale.setScalar(1.45); W.scene.add(fire.g);
}
const HOT = [new THREE.Color('#ffd23f'), new THREE.Color('#ff7b12'), new THREE.Color('#d8280c')];
function burnFire(dt) {
  if (!fire) return; fire.tm += dt; if (fire.dying) { fire.size -= dt * 0.55; if (fire.size <= 0.02) { W.scene.remove(fire.g); fire = null; return; } } else if (Math.random() < dt * 3) sfx.crackle(0.5);
  for (const s of fire.p) { const u = s.userData; u.k += dt * u.v * (u.smoke ? 0.3 : 0.95); if (u.k > 1) { u.k -= 1; u.x = rand(-1.5, 1.5); } const k = u.k, z = fire.size; s.position.set(u.x * (1 - k * 0.55) * Math.sqrt(z) + (u.smoke ? k * 1.4 : 0) + Math.sin(fire.tm * 5 + u.x * 4) * 0.08, k * (u.smoke ? 6.5 : 2.9) * (0.45 + z * 0.55) + (u.smoke ? 1.2 : 0), 0); s.scale.setScalar((u.smoke ? 1 + k * 2.4 : 1.5 * (1 - k * 0.75)) * (0.4 + z * 0.6)); if (u.smoke) { s.material.color.setScalar(0.24 + k * 0.2); s.material.opacity = 0.5 * (1 - k) * Math.min(1, z * 1.4); } else { const q = k * 2, i = Math.min(1, Math.floor(q)); s.material.color.lerpColors(HOT[i], HOT[i + 1], q - i); s.material.opacity = 0.85 * (1 - k * k); } }
  fire.splash = Math.max(0, fire.splash - dt); const w = 1 - fire.splash / 0.35; fire.water.visible = fire.splash > 0; fire.water.position.set(0, 0.4 + Math.sin(w * Math.PI) * 1.4, -7 * (1 - w)); fire.water.scale.setScalar(0.8 + w * 2.2); fire.water.material.opacity = 0.85 * (1 - w * 0.6);
}

// ───────── ٤. میوانە تایبەتەکان ─────────
const SIGNS = { honey: 'دەستی وەک باڵ دەجووڵێنێت و دەڵێت: بززز! بززز!', chicken: 'دەستەکانی دەکاتە باڵ و دەڵێت: قوو قوو قووو!', milk: 'دەڵێت: موووو! و خۆی وەک کەسێک دەنوێنێت کە شت دەخواتەوە.', water: 'دەستی لە قوڕگی دەدات و زمانی دەردەهێنێت.', tea: 'فوو لە پەرداخێکی خەیاڵی دەکات و دەڵێت: ئۆف، گەرمە!', bread: 'دەستەکانی پێکدا دەدات وەک کەسێک هەویر پان بکاتەوە.', egg: 'دەڵێت: قیت قیت قیت! و شتێکی خڕ بە پەنجەی دەکێشێت.', apple: 'شتێکی خڕ و سوور پیشان دەدات و گازێکی خەیاڵی لێ دەگرێت.', dates: 'دەستی بەرز دەکاتەوە وەک دارێکی بەرز و شتێکی بچووکی شیرین لێ دەکاتەوە.', soap: 'دەستەکانی پێکدا دەخشێنێت وەک کەسێک خۆی بشوات.', rice: 'دەنکە دەنکە شتێکی زۆر بچووک دەژمێرێت و ئینجا قاپێکی گەورە پیشان دەدات.', grape: 'هێشوویەک بە دەستییەوە هەڵدەواسێت و دەنک دەنک دەیخوات.' };
const guessable = () => Object.keys(SIGNS).filter(k => byId[k] && onShelf(k) > 0);
function tourist() {
  visit('tourist', 'tourist', c => {
    const have = guessable(); if (!have.length) return end(); const id = pick(have), other = unlocked().filter(p => p.id !== id && A.thumb[p.id]).sort(() => Math.random() - 0.5).slice(0, 2).map(p => p.id), all = [id, ...other].sort(() => Math.random() - 0.5), pay = priceNow(id), note = pay < 5000 ? 25000 : 50000;
    scene({ who: 'گەشتیارێک کە کوردی نازانێت', text: t('Hello! پێناچێت زمانت بزانێت. {x} چی دەوێت؟', { x: t(SIGNS[id]) }), v: VO.signs[id] ?? 0, pic: `<div class="evpics">${all.map(k => `<span><img src="${A.thumb[k]}" alt=""></span>`).join('')}</div>`, opts: all.map(k => [byId[k].name, () => {
      if (k !== id) return { text: t('سەری لەقاند: No, no! ئەو {x}ی دەویست. هەردووکتان پێکەنین.', { x: t(byId[id].name) }), d: fx(0, 0, 1) };
      consume(id, 1); refreshGoods(); say(c, 'Yes! Yes!', 3);
      return { stay: 1, ...scene({ v: VO.yes, who: 'گەشتیارەکە', text: t('Yes! Yes! زۆر دڵخۆش بوو. نرخی کاڵاکان نازانێت و نۆتی {a}ت دەداتێ. نرخەکەی {b}ـە.', { a: iqd(note), b: iqd(pay) }), opts: [
        [t('باقییەکەی بە تەواوی دەدەمەوە: {x}', { x: iqd(note - pay) }), () => ({ text: 'بە تەلەفۆنەکەی وەریگێڕا: لە هیچ وڵاتێکدا دووکاندارێکی وا ڕاستگۆم نەبینیوە.', q: 'sadooq', d: fx(pay, 7, 6, 'فێڵت لە گەشتیارەکە نەکرد') })],
        ['خۆی نازانێت، هەمووی هەڵدەگرم', () => ({ text: 'دواتر لە ئوتێلەکە پێیان وت چی بووە. چیرۆکەکەی بڵاو بووەوە.', q: 'ghish', d: fx(note, -12, -13, 'فێڵت لە گەشتیارێک کرد') })],
      ] }) };
    }]) });
  }, { quiet: 1, hi: 'Hello!', bye: 'Bye bye!', hiV: VO.hello, byeV: VO.bye });
}
function hajji() {
  visit('hajji', 'hajji', () => {
    const f = fasting(); scene({ who: 'حاجییەک لە مەککە گەڕاوەتەوە', text: 'تازە لە مەککە گەڕامەوە، ناوی تۆم لەبیر نەکرد. ئەمە ئاوی زەمزەم و خورمای مەدینەیە بۆ تۆ.', opts: [
      ['خوا حەج و عومرەکەت قبووڵ بکات', () => { if (!f) { S.water = 100; S.food = Math.min(100, S.food + 20); } return { text: f ? 'چونکە بەڕۆژوویت، ئاو و خورماکەت بۆ بەربانگ هەڵگرت.' : 'بسم الله. ئاوەکەت خواردەوە و دوعات کرد.', d: fx(0, 1, 6, 'حاجییەک ئاوی زەمزەمی بۆ هێنایت') }; }],
      ['دەستت خۆش! تکایە تۆش ئەم شیرینییە ببە', () => { if (!f) { S.water = 100; S.food = Math.min(100, S.food + 20); } return { text: 'حاجی پێکەنی: من بۆ دیاری هاتم، بە دیارییەوە دەگەڕێمەوە!', q: 'hadiya', d: fx(-3000, 3, 9, 'دیاریت بە حاجییەک دا') }; }, S.money < 3000],
    ] });
  });
}
function tuber() {
  visit('tuber', 'tuber', () => scene({ who: 'یوتیوبەرێک', text: 'السلام عليكم ورحمة الله وبركاته. کەناڵێکم هەیە، ڤلۆگی دووکانەکانی کوردستان دەکەم. دەتوانم ڤیدیۆیەک لە دووکانەکەت بگرم؟', opts: [
    ['بەڵێ، بەڵام ئافرەتان و بێ مۆڵەت کەس مەگرە', () => { E().hype = S.day + 2; return { text: 'وتی: ئەمە بەڕێزترین مەرجە کە بیستوومە. ڤیدیۆکەی بڵاو کردەوە و دوو ڕۆژ خەڵکی زیاتر دێن!', d: fx(0, 7, 4, 'یوتیوبەرێک باسی دووکانەکەتی کرد') }; }],
    ['بەڵێ، چی دەگریت بیگرە', () => { E().hype = S.day + 2; return { text: 'ڤیدیۆکە بڵاو بووەوە، بەڵام هەندێک خێزان دڵگران بوون کە بێ پرسی خۆیان تێیدا بوون.', d: fx(0, -7, -4, 'ڕێگەت دا کڕیارەکانت بێ مۆڵەت بگیرێن') }; }],
    ['سوپاس، بەڵام حەز ناکەم', () => ({ text: 'ڕێزی لە بڕیارەکەت گرت و ئاوێکی کڕی و ڕۆیشت.', d: fx(500) })],
  ] }));
}
function inspector() {
  visit('inspector', 'official', () => {
    const bad = [], fine = [], add = (s, v) => { bad.push(t(s)); fine.push(v); }; if (S.dirt.length > 3) add('زەوییەکە پیسە', 5000); if (racks().some(f => f.slots.some(s => s.n && s.exp < S.day))) add('کاڵای بەسەرچوو لەسەر ڕەفەیە', 15000);
    const g = unlocked().find(p => onShelf(p.id) && S.prices[p.id] > p.market * GOUGE); if (g) add('گرانفرۆشی دەکرێت', 10000); if (E().fake && onShelf(E().fake)) add('کاڵای ساختە هەیە', 25000); if (E().dirty) add('گۆشتی مردار فرۆشراوە', 80000); E().dirty = 0;
    const sum = fine.reduce((a, b) => a + b, 0);
    if (!sum) return scene({ who: 'پشکنەری تەندروستی', text: 'هەموو شوێنێکم پشکنی: زەوی، ساردکەرەوە، نرخ و بەرواری کاڵاکان.', opts: [['ئەنجامەکەی چییە؟', () => { E().cert = (E().cert || 0) + 1; return { text: 'پاکترین دووکانی گەڕەکە! بڕوانامەی پلە یەکم بۆت نووسی.', d: fx(0, 9, 3, 'بڕوانامەی تەندروستیت وەرگرت') }; }]] });
    scene({ who: 'پشکنەری تەندروستی', text: 'هەندێک کەموکوڕیم تۆمار کرد. دەبێت غەرامە بدەیت.', note: `${bad.join('، ')} · ${iqd(sum)}`, opts: [['ڕاستە، هەڵەی خۆمە. غەرامەکە دەدەم', () => ({ text: 'پشکنەرەکە وتی: ئەوەی دان بە هەڵەکەیدا دەنێت، زوو چاک دەبێت.', d: fx(-sum, bad.length > 1 ? -8 : -3, 0, 'پشکنەرەکە کەموکوڕی دۆزییەوە') })]] });
  });
}
/** داواکاریی سەیر: [جۆری کەس، ناو، قسە، [وەڵام، ئەنجام، پارە، ئەمانەت، بەرەکەت]...] */
const ODD = [
  ['elders', 'پیرەمێردێکی قسەخۆش', 'کوڕم، نیو هێلکەم دەوێت.', ['نیوەکەی تری بۆ کێ هەڵبگرم؟', 'بۆ سبەینێی خۆم! هەردووکتان پێکەنین و سندووقێکی تەواوی کڕی.', 2000, 1, 2], ['فەرموو، تەواوەکەی ببە. نیوەکەی دیاریی منە', 'وتی: کەواتە نیوەکەی تری دوعایە بۆ تۆ.', -250, 1, 4]],
  ['men', 'کڕیارێکی سەرلێشێواو', 'خێزانم وتی شتێک بکڕە، بەڵام لەبیرم چوو چی بوو. تەنها دەزانم کە ئەگەر بیرم نەکەوێتەوە، شەو لە دەرەوە دەخەوم!', ['تەلەفۆنی بۆ بکە، من چاوەڕێت دەکەم', 'تەلەفۆنی کرد و پێکەنی: وتوویەتی تەنها خۆت بگەڕێوە!', 0, 2, 2], ['نان ببە. هەموو ماڵێک نانی دەوێت', 'دوای نیو کاتژمێر گەڕایەوە: نان بوو! ڕزگارت کردم!', 1000, 3, 2]],
  ['kids', 'منداڵێک بە یەک نۆتی ٢٥٠ـەوە', 'مامە، بەم پارەیە هەموو دووکانەکەم بدەرێ.', ['دووکانەکە نا، بەڵام ئەم شیرینییەت پێ دەدەم', 'بە هەردوو دەستی گرتی و بە غاردان ڕۆیشت بۆ لای هاوڕێکانی.', -750, 1, 5], ['پارەکەت کۆ بکەرەوە، کە گەورە بوویت دەیفرۆشم پێت', 'بە جددی سەری لەقاند: کەواتە تا ساڵی داهاتوو بۆم هەڵبگرە.', 0, 1, 1]],
  ['men', 'کڕیارێکی زۆر وریا', 'ئەم ئاوە ئاوی تێدایە؟', ['بەڵێ، لە سەدا سەد ئاوە', 'بە گومانەوە سەیری کرد: دڵنیایت؟ باشە، دووانم بدەرێ.', 500, 1, 0], ['بۆ دڵنیابوون بیخۆرەوە، لەسەر من', 'خواردییەوە و وتی: ڕاستت کرد، ئاوە!', -250, 1, 3]],
  ['elders', 'مامێکی بەرنامەدار', 'نرخەکەت گرانە! ساڵی هەزار و نۆسەد و حەفتا و پێنج ئەمە بە پێنج فلس بوو.', ['ڕاستە مامە، ئەو کاتە منیش هەرزانتر بووم!', 'لە پێکەنیندا فرمێسکی هات و دوو جار ئەوەندەی کڕی.', 3000, 2, 2], ['بۆ تۆ دەیکەم بە نرخی دۆستانە', 'پێکەنی و وتی: ئافەرین! دڵت خۆش کردم.', -500, 3, 3]],
  ['men', 'وەرزشوانێک', 'شتێکم دەوێت تامی کەباب بدات، بەڵام وەک خەیار لاواز بکات.', ['خەیار بخۆ و بیر لە کەباب بکەرەوە', 'بیری لێ کردەوە... ئینجا سێ کیلۆ خەیاری کڕی.', 2500, 1, 0], ['شتی وا نییە، درۆت لەگەڵ ناکەم', 'وتی: لە حەوت دووکان پرسیم، تەنها تۆ ڕاستت وت!', 0, 4, 2]],
];
function odd() {
  let i; do i = Math.floor(Math.random() * ODD.length); while (i === E().odd); E().odd = i; const [kind, who, text, ...o] = ODD[i];
  visit('odd', kind, () => scene({ who, text, opts: o.map(([l, r, m, a, b]) => [l, () => ({ text: r, d: fx(m, a, b) })]) }), i === 5 ? { who: 'y' } : {});
}

// ───────── لیستی ڕووداوەکان: w کێش، cool چەند ڕۆژ جارێک ─────────
const POOL = {
  echo: { go: () => playEcho() },
  staffer: { w: 3, cool: 3, ok: () => STAFFERS.some(k => S.staff[k]) && S.day > 3, go: staffer },
  cat: { w: 2, cool: 2, ok: () => !E().pet, go: catVisit }, wallet: { w: 3, cool: 5, ok: () => !E().wallet, go: wallet }, owner: { go: owner },
  lender: { w: 2, cool: 8, ok: () => !E().riba, go: lender }, repent: { go: repent }, bribe: { w: 2, cool: 7, go: bribe }, trader: { w: 3, cool: 5, ok: () => !E().fake && brands().length, go: trader }, complaint: { go: complaint },
  beep: { w: 2.2, cool: 4, ok: () => gateOn(), go: falseAlarm }, thief: { w: 3, cool: 3, go: thief }, thanks: { go: thanks }, forged: { w: 3, cool: 2, go: () => { forge.next = true; ui.toast(t('دەڵێن پارەی ساختە لە بازاڕدایە. پارەی کڕیار بپشکنە.'), 'bad'); } },
  power: { w: 2, cool: 5, ok: () => !power, go: powerCut }, flood: { w: 2, cool: 6, ok: () => !['hot', 'snow'].includes(S.weather), go: flood }, fire: { w: 1.5, cool: 12, go: fireNext },
  wedding: { w: 2, cool: 8, ok: () => !E().wedding && level() >= 3, go: wedding }, weddingEnd: { go: weddingEnd },
  tourist: { w: 3, cool: 4, ok: () => guessable().length > 0, go: tourist }, hajji: { w: 1.5, cool: 10, go: hajji }, tuber: { w: 1.5, cool: 9, ok: () => level() >= 2, go: tuber }, inspector: { w: 2, cool: 6, go: inspector }, odd: { w: 4, cool: 1, go: odd },
};
/** دەست لە شتێک دراوە: دەگەڕێنێتەوە ئایا هی ڕووداوێک بوو */
export function touch(type) { if (type === 'wallet' && act?.key === 'wallet') { openWallet(); return true; } if (type === 'cat') { touchCat(); return true; } return false; }
export const touchLabel = type => (type === 'wallet' ? 'سەیرکردنی جزدانەکە' : type === 'cat' ? 'دەستهێنان بە پشیلەکەدا' : '');

/** بەیانی: قیستی ڕیبا و پارەی ساختەی دوێنێ. دێڕەکانی ڕاپۆرتی بەیانی دەگەڕێنێتەوە */
export function eventMorning() {
  const e = E(), out = [], bad = s => out.push(`<span class="minus">${s}</span>`);
  if (e.riba) { const v = RIBA.back / RIBA.days; S.money -= RIBA.sum / RIBA.days; fx((RIBA.sum - RIBA.back) / RIBA.days, 0, -2); e.riba.paid += v; if (--e.riba.left <= 0) e.riba = null; bad(t('قیستی ڕیباکە: {x} درا.', { x: iqd(v) })); }
  if (e.forged) { bad(t('بانک {x}ی ساختەی وەرنەگرت. جاری داهاتوو پارەکە بپشکنە.', { x: iqd(e.forged) })); fx(-e.forged); e.forged = 0; }
  if (e.hype >= S.day) out.push(t('خەڵک باسی دووکانەکەت دەکەن، ئەمڕۆ کڕیار زیاترە.')); if (e.wedding) { e.wedding = null; amana(-10, 'بەڵێنی زەماوەندەکەت نەبردە سەر'); bad(t('داواکاریی زەماوەندەکەت لەبیر چوو. باوکی زاوا زۆر دڵگران بوو.')); }
  return out;
}
export function clearEvents() { unlock(); kept = null; if (act?.o) act.o.userData.off(); act = null; power = null; W.dark = 0; mini = null; ui.mini(false); if (cat && !E().pet) dropCat(); if (fire) { W.scene.remove(fire.g); fire = null; } }

// ───────── لەدەستدانی دووکان، و هاوکاریی دراوسێکان ─────────
export function helpOffer(next) {
  scene({ who: NEIGHBOUR, text: 'دوێنێ لە مزگەوت باسی تۆمان کرد. دراوسێکان ئەم پارەیەیان کۆ کردەوە. قەرزی حەسەنە، کەی توانیت بیدەرەوە، بێ یەک فلس زیادە.', note: iqd(120000), opts: [
    ['خوا پاداشتتان بداتەوە. وەریدەگرم', () => { E().help = 120000; S.money += 120000; ui.hud(); return { text: 'چاوت پڕ بوو لە فرمێسک. مام ڕەحیم وتی: ئەمە تەنها دووکانی تۆ نییە، هی هەموو گەڕەکەکەیە.', q: 'awn', d: [120000, 0, 4] }; }],
  ], then: next });
}
export function payHelp() { const v = E().help; if (!v || S.money < v) return false; S.money -= v; E().help = 0; amana(8, 'قەرزی دراوسێکانت دایەوە'); baraka(6); save(); return true; }
export function lostShop(restart, next) {
  scene({ who: 'دووکانەکە داخرا', text: 'پارە نەما و ناتوانیت کرێی دووکانەکە بدەیت. مام ڕەحیم هات و وتی: ئەمە کلیلی دووکانێکی بچووکە. دەست پێبکەرەوە. ئەوەی فێری بوویت لەدەست نەچووە.', opts: [['بسم الله، لە سەرەتاوە دەست پێدەکەمەوە', () => { restart(); return { text: 'ئاست و ئەمانەتەکەت ماون. دووکانەکە بچووکە، بەڵام هی خۆتە.', q: 'awn' }; }]], then: next });
}
