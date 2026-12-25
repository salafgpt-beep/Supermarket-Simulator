// ───────── بازاڕی ئۆنڵاینی ئاژەڵ: کڕین و فرۆشتنی مریشک، مەڕ و مانگا ─────────
import { S, save, addDayHook, cal } from './state.js';
import { t } from './i18n.js';
import { iqd, num, rand, r250 } from './data.js';
import { amana } from './faith.js';
import { shots } from './deco.js';
import { buildFarm, henModel, cowModel } from './farm.js';
import { sheep } from './drive.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

/** base نرخی بنەڕەت، cap جێگا، need ئەوەی دەبێت هەبێت، pack ژمارە لە هەر ڕیکلامێک، ship کرێی گەیاندن */
export const KINDS = {
  hen: { name: 'مریشک', base: 8000, cap: 12, need: 'coop', pack: 3, ship: 1000, no: 'پێشتر کولانەی مریشک بکڕە', text: ['سێ مریشکی گەنج، هەموو ڕۆژێک هێلکە دەکەن.', 'مریشکی ماڵی، بە گەنم پەروەردە کراون.'], bad: 'یەکێکیان کەم هێلکە دەکات، پێش کڕین دەیڵێم.' },
  sheep: { name: 'مەڕ', base: 60000, cap: 8, need: 'farm', pack: 1, ship: 3000, no: 'پێشتر گەوڕ بکڕە', text: ['مەڕێکی ساغ و قەڵەو، خورییەکەی پڕە.', 'لە شاخەوە هاتووە، تەندروستە و هێمنە.'], bad: 'لاقێکی کەمێک دەلەنگێت. بۆیە هەرزانترە.' },
  cow: { name: 'مانگا', base: 350000, cap: 3, need: 'farm', pack: 1, ship: 8000, no: 'پێشتر گەوڕ بکڕە', text: ['مانگایەکی گەنج، ڕۆژانە کارتۆنێک شیر دەدات.', 'هێمنە و بە دۆشین ڕاهاتووە.'], bad: 'پیرە و شیری کەمتر دەبێت. بۆیە هەرزانترە.' },
};
const SELLERS = ['مام حەسەن', 'کاک ڕێبوار', 'مام عەلی', 'کاک هێمن', 'مام قادر', 'کاک شوان', 'حاجی مەحموود', 'کاک دیار', 'مام ساڵح'], START = { hen: ['coop', 5], sheep: ['farm', 4], cow: ['cow', 1] };
const seed = (a, b2 = 0) => { const v = Math.sin(a * 127.1 + b2 * 311.7 + 9.2) * 43758.545; return v - Math.floor(v); }, now = () => S.day * 1440 + S.time;
/** ژمارەی ئاژەڵەکانت. ئەوانەی لەگەڵ کولانە و گەوڕ دێن، یەک جار زیاد دەکرێن */
export function herd() { const h = S.herd ??= { n: { hen: 0, sheep: 0, cow: 0 }, bad: {}, got: {}, way: [], ads: [] }; for (const k in START) { const [it, n] = START[k]; if (S.home.items[it] && !h.got[it]) { h.got[it] = 1; h.n[k] += n; } } return h; }
/** نزیکی جەژنی قوربان داواکاری لەسەر مەڕ زۆر دەبێت */
const adhaNear = () => { const c = cal(); return c.m === 10 || (c.m === 11 && c.i < 2); };
export const price = k => r250(KINDS[k].base * (0.9 + 0.2 * seed(S.day, k.length)) * (k === 'sheep' && adhaNear() ? 1.3 : 1));
function market() { const h = herd(); if (h.day !== S.day) { h.day = S.day; h.list = ['sheep', 'hen', 'cow', 'sheep', 'hen', 'cow'].map((k, i) => { const K = KINDS[k], bad = seed(S.day + 3, i) < 0.24, s = Math.floor(seed(S.day, i + 20) * SELLERS.length); return { k, s, bad, x: Math.floor(seed(S.day, i + 40) * 2), p: r250(price(k) * K.pack * (0.92 + 0.18 * seed(S.day, i + 60)) * (bad ? 0.78 : 1)) }; }); } return h.list; }
const room = k => { const h = herd(); return KINDS[k].cap - h.n[k] - h.way.filter(w => w.k === k).reduce((a, w) => a + w.n, 0); }, free = k => { const h = herd(); return h.n[k] - h.ads.filter(a => a.k === k).length; };
const left = at => { const m = Math.max(1, Math.round(at - now())); return m >= 60 ? t('{x} کاتژمێر', { x: num(Math.round(m / 60)) }) : t('{x} خولەک', { x: num(m) }); };

let view = 'buy', pics = null;
const pic = k => { pics ??= shots({ hen: () => henModel(1), sheep: () => sheep(1), cow: cowModel }); return `<img src="${pics[k]}" alt="">`; };
export function animalPage() {
  const h = herd(), tab = (k, n) => `<button data-ani="v:${k}" aria-pressed="${view === k}">${t(n)}</button>`; let out = `<div class="anitop"><div class="seg">${tab('buy', 'کڕین')}${tab('sell', 'فرۆشتن')}</div><span class="on">${t('ئۆنڵاین')}</span><p>${Object.entries(KINDS).map(([k, K]) => `<b>${t(K.name)}</b> ${iqd(price(k))}`).join(' · ')}</p></div>`;
  if (h.way.length) out += `<div class="aniway">${h.way.map(w => `<span>${t('{a} بەڕێوەیە، دوای {b} دەگات', { a: `${w.n > 1 ? num(w.n) + ' ' : ''}${t(KINDS[w.k].name)}`, b: left(w.at) })}</span>`).join('')}</div>`;
  if (view === 'buy') return out + `<div class="anis">${market().map((L, i) => { const K = KINDS[L.k], no = L.sold ? 'فرۆشرا' : !S.home.items[K.need] ? K.no : room(L.k) < K.pack ? 'جێگات نییە' : ''; return `<article class="${L.sold ? 'sold' : ''}">${pic(L.k)}<div><h3>${K.pack > 1 ? num(K.pack) + ' ' : ''}${t(K.name)}</h3><small>${t(SELLERS[L.s])}</small><p class="${L.bad ? 'bad' : ''}">${t(L.bad ? K.bad : K.text[L.x])}</p></div><footer><span><b>${iqd(L.p)}</b><small>${t('گەیاندن: {x}', { x: iqd(K.ship) })}</small></span><button class="go" data-ani="b:${i}" ${no || S.money < L.p + K.ship ? 'disabled' : ''}>${t(no || 'کڕین')}</button></footer></article>`; }).join('')}</div>`;
  out += `<div class="anis">${Object.entries(KINDS).map(([k, K]) => { const f = free(k), bad = Math.min(h.bad[k] || 0, f), p = price(k); return `<article>${pic(k)}<div><h3>${t(K.name)}</h3><small>${t('{a} لە {b}', { a: num(h.n[k]), b: num(K.cap) })}</small><p>${f ? t('نرخێک هەڵبژێرە بۆ یەک دانە') : t('هیچت نییە بۆ فرۆشتن')}</p></div><footer class="three">${[['l', 'خێرا', 0.88], ['m', 'نرخی بازاڕ', 1], ['h', 'گرانتر', 1.12]].map(([m, n, x]) => `<button class="${m === 'm' ? 'go' : 'pale'}" data-ani="s:${k}:${m}" ${f - bad > 0 ? '' : 'disabled'}>${t(n)}<small>${iqd(r250(p * x))}</small></button>`).join('')}</footer>${bad ? `<footer class="flaw"><p>${t('{x} دانەیان عەیبی هەیە', { x: num(bad) })}</p><button class="go" data-ani="s:${k}:t">${t('عەیبەکەی باس بکە')}<small>${iqd(r250(p * 0.78))}</small></button><button class="pale" data-ani="s:${k}:f">${t('باسی مەکە')}<small>${iqd(p)}</small></button></footer>` : ''}</article>`; }).join('')}</div>`;
  return out + (h.ads.length ? `<h3>${t('ڕیکلامەکانت')}</h3><div class="rows">${h.ads.map((a, i) => `<div class="row2 aniad"><h3>${t(KINDS[a.k].name)} · ${iqd(a.p)}</h3><p>${a.bid ? t('کڕیارێک {x} دەدات', { x: iqd(a.bid) }) : t('چاوەڕوانی کڕیارە')}</p><span>${a.bid ? `<button class="go" data-ani="y:${i}">${t('ڕازیم')}</button>` : ''}<button class="pale" data-ani="${a.bid ? 'n' : 'c'}:${i}">${t(a.bid ? 'نەخێر' : 'لابردن')}</button></span></div>`).join('')}</div>` : '');
}
function sold(a, p) {
  const h = herd(); h.ads.splice(h.ads.indexOf(a), 1); h.n[a.k] = Math.max(0, h.n[a.k] - 1); if (a.bad) h.bad[a.k] = Math.max(0, (h.bad[a.k] || 0) - 1); S.money += p; S.today.event = (S.today.event || 0) + p; if (a.hide) amana(-10, 'عەیبی ئاژەڵەکەت شاردەوە'); else if (a.told) amana(2, 'عەیبی ئاژەڵەکەت باس کرد'); sfx.note(); buildFarm(); ui.hud(); save(); ui.toast(t('{a} فرۆشرا: {b}', { a: t(KINDS[a.k].name), b: iqd(p) }), 'good');
}
export function animalAct(v) {
  const [c, a, m] = v.split(':'), h = herd(); if (c === 'v') { view = a; return ui.pc(); }
  if (c === 'b') { const L = market()[a], K = KINDS[L.k]; if (L.sold || room(L.k) < K.pack || !S.home.items[K.need] || S.money < L.p + K.ship) return; L.sold = 1; S.money -= L.p + K.ship; S.today.event = (S.today.event || 0) - L.p - K.ship; h.way.push({ k: L.k, n: K.pack, bad: L.bad ? 1 : 0, at: now() + rand(45, 90) }); sfx.note(); ui.toast(t('کڕدرا. بە بارهەڵگر دەگاتە کێڵگەکەت'), 'good'); }
  if (c === 's') { if (free(a) < 1) return; const x = { l: 0.88, m: 1, h: 1.12, t: 0.78, f: 1 }[m], w = { l: [30, 80], m: [80, 220], h: [200, 480], t: [50, 160], f: [50, 160] }[m]; h.ads.push({ k: a, p: r250(price(a) * x), at: now() + rand(...w), hi: m === 'h' && Math.random() < 0.55 ? 1 : 0, bad: 'tf'.includes(m) ? 1 : 0, hide: m === 'f' ? 1 : 0, told: m === 't' ? 1 : 0 }); ui.toast(t('ڕیکلامەکەت بڵاو کرایەوە')); }
  const d = h.ads[a]; if (c === 'y' && d?.bid) sold(d, d.bid); if (c === 'n' && d) { d.bid = 0; d.at = now() + rand(120, 300); } if (c === 'c' && d) h.ads.splice(a, 1); ui.hud(); save(); ui.pc();
}
export const animalBids = () => (S.herd ? S.herd.ads.filter(a => a.bid).length : 0);
let wait = 0;
/** گەیشتنی ئاژەڵە کڕدراوەکان و کڕیارەکانی ڕیکلام */
export function tickAnimals(dt) {
  if ((wait -= dt) > 0) return; wait = 1; const h = herd(), T = now();
  for (const w of [...h.way]) if (T >= w.at) { h.way.splice(h.way.indexOf(w), 1); h.n[w.k] += w.n; if (w.bad) h.bad[w.k] = (h.bad[w.k] || 0) + 1; buildFarm(); save(); sfx.truck(); ui.toast(t('{x} گەیشتە کێڵگەکەت', { x: t(KINDS[w.k].name) }), 'good'); }
  for (const a of [...h.ads]) if (T >= a.at && !a.bid) { if (a.hi) { a.hi = 0; a.bid = r250(a.p * rand(0.84, 0.92)); sfx.phone(); ui.toast(t('کڕیارێک {x} دەدات. لە بازاڕی ئاژەڵ وەڵامی بدەوە.', { x: iqd(a.bid) })); save(); } else sold(a, a.p); }
}
addDayHook(() => { const h = herd(); if (S.home.items.coop) S.home.eggs = Math.min(12, (S.home.eggs || 0) + Math.round(h.n.hen * rand(0.55, 0.85))); });
