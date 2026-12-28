// ───────── مۆبایلەکەی خاوەن دووکان: ژمارە لێدان، کڕینی کاڵا و داواکارییەکان ─────────
import { WEEK, S, save, unlocked, costNow, onShelf, inBoxes, order, racks } from './state.js';
import { SUPPLIERS, DEPTS, PRODUCTS, byId, num, iqd } from './data.js';
import { t } from './i18n.js';
import { A } from './assets.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

const $ = id => document.getElementById(id), bag = {}; let H = {}, view = 'home', dial = '', msg = '', busy = false, dept = '', mood = '';
export const setPhone = o => { H = o; };
export const phoneOpen = () => !$('phone').hidden;
export function openPhone(v = 'home') { view = v; dial = ''; msg = ''; mood = ''; $('sms').className = ''; $('sms').hidden = true; $('phone').hidden = false; draw(' in'); }
export function closePhone() { $('phone').hidden = true; H.closed?.(); }

const clock = () => `${num(Math.floor(S.time / 60))}:${S.time % 60 < 10 ? num(0) : ''}${num(Math.floor(S.time % 60))}`;
const icon = n => `<svg><use href="#i-${n}"/></svg>`;
const goods = () => { const kinds = new Set(racks().map(f => f.kind)); return unlocked().filter(p => p.zones.some(z => kinds.has(z))); };
const sup = () => SUPPLIERS[S.sup || 'alwa'], count = () => Object.values(bag).reduce((a, b) => a + b, 0), total = () => Math.round(Object.entries(bag).reduce((a, [id, n]) => a + n * costNow(byId[id]) * byId[id].box, 0) * sup().k);
const PAGES = {
  home: () => `<div class="apps">${[['dial', 'dial', 'ژمارە'], ['shop', 'buy', 'کڕین'], ['orders', 'car', 'داواکارییەکان'], ['sms', 'sms', 'نامەکان'], ['jobs', 'book', 'ئەرکەکان'], ['bank', 'bank', 'بانک'], ['ride', 'car', 'سەیارەکەم'], ['empire', 'empire', 'بازرگانی'], ['tube', 'tube', 'یوتیوب']].filter(q => !WEEK || !['bank', 'ride', 'empire', 'tube'].includes(q[0])).map(([k, i, n]) => `<button data-ph="${k}" class="ap-${k}"><i>${icon(i)}${k === 'sms' && S.smsNew ? `<u>${num(S.smsNew)}</u>` : ''}</i><span>${t(n)}</span></button>`).join('')}</div>`,
  dial: () => `<output class="num ${mood}" dir="ltr">${dial ? num0(dial) : `<small>${t('ژمارەیەک بنووسە')}</small>`}</output><p class="msg ${mood}">${msg}</p><div class="keys" dir="ltr">${'123456789*0#'.split('').map(k => `<button data-ph="key" data-k="${k}">${num0(k)}</button>`).join('')}</div><div class="callrow" dir="ltr"><span></span><button class="call" data-ph="call" ${dial && !busy ? '' : 'disabled'} aria-label="${t('پەیوەندی بکە')}">${icon('dial')}</button><button class="del" data-ph="del" ${dial ? '' : 'disabled'} aria-label="${t('سڕینەوە')}">⌫</button></div>`,
  shop() {
    const all = goods(), ds = [...new Set(all.map(p => p.dept))], few = p => onShelf(p.id) + inBoxes(p.id), list = (dept ? all.filter(p => p.dept === dept) : [...all].sort((a, b) => few(a) / a.box - few(b) / b.box)), v = total(), n = count(), q = sup();
    return `<div class="chips">${Object.entries(SUPPLIERS).map(([k, s]) => `<button data-ph="sup" data-k="${k}" aria-pressed="${k === (S.sup || 'alwa')}">${t(s.name)}</button>`).join('')}</div><div class="chips"><button data-ph="dept" data-k="" aria-pressed="${!dept}">${t('هەموو')}</button>${ds.map(d => `<button data-ph="dept" data-k="${d}" aria-pressed="${d === dept}">${t(DEPTS[d]?.name || DEPTS[d] || d)}</button>`).join('')}</div>
      <div class="list">${list.map(p => `<article><img src="${A.thumb[p.id]}" alt=""><div><b>${t(p.name)}</b><small>${iqd(Math.round(costNow(p) * q.k) * p.box)} · ${t('هەتە {b}', { b: num(few(p)) })}</small></div><span class="q"><button data-ph="add" data-k="${p.id}" data-d="-1" ${bag[p.id] ? '' : 'disabled'} aria-label="- ${t(p.name)}">−</button><b>${num(bag[p.id] || 0)}</b><button data-ph="add" data-k="${p.id}" data-d="1" aria-label="+ ${t(p.name)}">+</button></span></article>`).join('')}</div>
      <div class="sum"><span>${n ? `${t('{x} کارتۆن', { x: num(n) })}<br><b>${iqd(v)}</b>` : t(q.text)}${n && v > S.money ? `<em>${t('پارەت بەش ناکات')}</em>` : n && n < q.min ? `<em>${t('لانیکەم {x} کارتۆن', { x: num(q.min) })}</em>` : ''}</span><button data-ph="send" ${!n || n < q.min || v > S.money ? 'disabled' : ''}>${t('داواکردن')}</button></div>`;
  },
  sms: () => `<div class="list">${S.sms?.length ? S.sms.map(q => `<article class="sms"><div><b>${q.x}</b><small>${t('ڕۆژی {x}', { x: num(q.d) })} · ${num(Math.floor(q.m / 60))}:${q.m % 60 < 10 ? num(0) : ''}${num(q.m % 60)}</small></div></article>`).join('') : `<p class="msg">${t('هیچ نامەیەک نییە.')}</p>`}</div>`,
  orders: () => { const m = {}; for (const b of S.pending) { const q = (m[b.id] ??= { n: 0, c: 0 }); q.n += b.n; q.c++; } const e = Object.entries(m); return `<div class="list">${e.length ? e.map(([id, q]) => `<article><img src="${A.thumb[id]}" alt=""><div><b>${t(byId[id].name)}</b><small>${t('{x} کارتۆن', { x: num(q.c) })} · ${t('لە ڕێگایە')}</small></div></article>`).join('') : `<p class="msg">${t('هیچ داواکارییەک لە ڕێگادا نییە.')}</p>`}</div>`; },
};
const num0 = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const TITLE = { home: '', dial: 'ژمارە', shop: 'کڕین', orders: 'داواکارییەکان', sms: 'نامەکان' };
function draw(cls = '') {
  const el = $('phone'), old = el.querySelector('.list')?.scrollTop || 0, chips = [...el.querySelectorAll('.chips')].map(c => c.scrollLeft);
  el.innerHTML = `<div class="shade" data-ph-close></div><div class="mob${cls}"><header><b>${clock()}</b><span>${iqd(S.money)}</span></header><div class="page p-${view}">${view === 'home' ? '' : `<h2>${t(TITLE[view])}</h2>`}${PAGES[view]()}</div><footer>${view === 'home' ? '' : `<button data-ph="home">${t('گەڕانەوە')}</button>`}<button data-ph="close">${t('داخستن')}</button></footer></div>`;
  const l = el.querySelector('.list'); if (l) l.scrollTop = old; el.querySelectorAll('.chips').forEach((c, i) => { c.scrollLeft = chips[i] || 0; });
}
/** کۆدەکە خۆی لێرەدا نانووسرێت، تەنها پەنجەمۆرەکەی */
const TEST = 1e10, GIFTS = { '564617a977d8f7b631de0425a380a091f7fae866a06c67c5e8b10b8a3733ec30': [1e6, '١ ملیۆن دینارت وەکو خەڵات بۆ زیادکرا'], 'd97e82488e22b350907053b555bccad8e752a52435f71819d9afb5310b7440a6': [1e10, '١٠ ملیار دینارت وەکو خەڵات بۆ زیادکرا'] };
async function print(s) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(s), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('market-kurd-7'), iterations: 150000 }, k, 256); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const nap = ms => new Promise(f => setTimeout(f, ms));
async function call() {
  if (!dial || busy) return; busy = true; mood = ''; msg = t('پەیوەندی دەکرێت…'); draw(); let ok = null; try { ok = GIFTS[await print(dial)]; } catch { ok = null; }
  if (!ok || WEEK) { busy = false; sfx.no(); mood = 'bad'; msg = t(ok ? 'لە تەحەدای هەفتانەدا کار ناکات.' : 'ئەم ژمارەیە وەڵام نادات.'); if (phoneOpen()) draw(); return; }
  // دوو جار دەنگی تووت (تەنها دەنگ)، پەیوەندییەکە دادەخرێت، ئینجا نامەکە دێت
  for (let i = 1; i <= 2; i++) { sfx.toot(); mood = 'ringing'; if (phoneOpen()) draw(); await nap(1250); }
  sfx.hang(); busy = false; mood = ''; msg = ''; S.money += ok[0]; if (ok[0] === TEST) S.tester = 1; if (phoneOpen()) closePhone(); await nap(450); text(t(ok[1])); ui.hud(); save();
}
/** نامەیەک: لە سەرەوەی شاشە دێت و لە «نامەکان»دا دەمێنێتەوە */
let gone = 0;
export const sms = x => text(x);
function text(x) {
  (S.sms ??= []).unshift({ x, d: S.day, m: Math.floor(S.time) }); S.sms.length = Math.min(12, S.sms.length); S.smsNew = (S.smsNew || 0) + 1; badge(); sfx.sms();
  const e = $('sms'); e.innerHTML = `<i>${icon('sms')}</i><div><b>${t('نامەیەکی نوێ')}</b><p>${x}</p><small>${t('باڵانسی ئێستات')}: ${iqd(S.money)}</small></div>`; e.hidden = false; void e.offsetWidth; e.className = 'on'; clearTimeout(gone); const off = () => { e.className = ''; setTimeout(() => { if (!e.className) e.hidden = true; }, 350); }; gone = setTimeout(off, 6500); e.onclick = off;
}
export const badge = () => { $('b-phone').classList.toggle('new', !!S.smsNew); };
export function phoneKey(k) { if (view !== 'dial') return; if (/^[0-9*#]$/.test(k)) act('key', { k }); else if (k === 'Backspace') act('del'); else if (k === 'Enter') act('call'); }
export function act(v, d = {}) {
  if (v === 'close') return closePhone(); if (v === 'ride') { closePhone(); return H.car(); } if (v === 'jobs' || v === 'bank' || v === 'empire' || v === 'tube') { closePhone(); return H.jobs(v === 'jobs' ? 'story' : v); } if (v === 'call') return call();
  if (PAGES[v]) { view = v; msg = ''; mood = ''; if (v === 'dial' && !busy) dial = ''; if (v === 'sms') { S.smsNew = 0; badge(); } }
  else if (v === 'key') { if (dial.length < 15 && !busy) dial += d.k; msg = ''; mood = ''; } else if (v === 'del') { if (!busy) dial = dial.slice(0, -1); msg = ''; mood = ''; }
  else if (v === 'dept') dept = d.k; else if (v === 'sup') { S.sup = d.k; save(); } else if (v === 'add') bag[d.k] = Math.max(0, (bag[d.k] || 0) + +d.d);
  else if (v === 'send') { const q = sup(), n = count(); if (!n || n < q.min || total() > S.money) return; S.last = {}; for (const id in bag) { if (bag[id]) { order(id, bag[id], 1 - q.k, q.k === 1 ? undefined : q.sec); S.last[id] = bag[id]; } delete bag[id]; } sfx.drawer(); save(); ui.hud(); ui.toast(t('داواکارییەکە لە ڕێگایە'), 'good'); view = 'orders'; }
  draw();
}
