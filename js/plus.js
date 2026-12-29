// ───────── هەینی سپی، یارمەتیدەرەکان و بازاڕی ئۆتۆمبێل ─────────
import { iqd, num, clamp, r250 } from './data.js';
import { WHITE, S, save, level, isWhite, whiteIn, whiteBuy, slotsNow, teamN, HELP, HELP_PAY, HELP_MAX, WHITE_BUY, WHITE_SELL } from './state.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';
import * as THREE from '../vendor/three.module.min.js';
import { canvas, texture, fitText } from './assets.js';
import { W } from './world.js';

const row = (h, p, b) => `<div class="row2${b ? '' : ' nb'}"><h3>${h}</h3><p>${p}</p>${b}</div>`;
// ───── یارمەتیدەر ─────
const TEXT = { stocker: 'ڕەفەکان پڕ دەکاتەوە.', cashier: 'یارمەتیی کاشێر دەدات، ڕیزەکە خێراتر دەڕوات.', cleaner: 'زەوی دووکانەکە پاک ڕادەگرێت.', courier: 'داواکارییەکان خێراتر دەگەیەنێت.' };
export function helpers(where) {
  const T = where === 'b' ? S.shop2?.team || {} : S.team || {}, n = teamN(T), max = slotsNow();
  return `<section class="helpers"><header><h3>${t('یارمەتیدەرەکان')} · ${num(n)} / ${num(HELP_MAX)}</h3><p>${t('بە دڵی خۆت دابەشیان بکە. هەر ئاستێک شوێنی یەک کەسی تر دەکاتەوە.')} ${t('مووچەی هەر یەکێک لە مانگێکدا')}: ${iqd(HELP_PAY)}</p>${max < HELP_MAX ? `<b>${t('لە ئاستی {x}', { x: num(max + 2) })}</b>` : ''}</header><div class="help4">${Object.entries(HELP).map(([k, name]) => { const need = k === 'cashier' && where !== 'b' && !S.staff.cashier; return `<article class="${T[k] ? 'on' : ''}"><h4>${t(name)}</h4><p>${t(need ? 'سەرەتا کاشێرێک دابمەزرێنە.' : TEXT[k])}</p><footer><button class="pale" data-plus="less" data-w="${where}" data-r="${k}" ${T[k] ? '' : 'disabled'} aria-label="${t('دەستلێکێشانەوە')}">−</button><b>${num(T[k] || 0)}</b><button class="go" data-plus="more" data-w="${where}" data-r="${k}" ${n >= max || need ? 'disabled' : ''} aria-label="${t('دامەزراندن')}">+</button></footer></article>`; }).join('')}</div></section>`;
}
// ───── هەینی سپی ─────
export const whiteLine = () => (isWhite() ? t('ئەمڕۆ هەینی سپییە! هەموو شتێک هەرزانە و خەڵک بەڕێوەن') : t('ڕۆژی {a} لە {b}', { a: num((S.day - 1) % 100 + 1), b: num(100) }));
/** ناساندنی بەشەکە و دوگمەی چوونە ناوەوە */
export function whiteCard() {
  const d = H.day?.() || 0;
  return `<h2>${t('هەینی سپی: ١٠٠ ڕۆژ')}</h2><p>${t('دووکانێکی نوێ بە ١٠٠ ڕۆژ. هەر ڕۆژێک ٤ خولەکە و تەنها کڕین و فرۆشتنی تێدایە. لە ڕۆژی ١٠٠دا هەموو شتێک هەرزان دەبێت و دووکان پڕ دەبێت. یارییە سەرەکییەکەت وەک خۆی دەمێنێتەوە.')}</p><div class="btns"><button class="go" data-plus="white">${d ? t('بەردەوامبوون لە ڕۆژی {x}', { x: num(d) }) : t('دەستپێکردن')}</button>${d > 1 ? `<button class="pale" data-plus="white2">${t('لە سەرەتاوە')}</button>` : ''}<button class="pale" data-resume>${t('داخستن')}</button></div>`;
}
export function whitePage() {
  if (!WHITE) return whiteCard().replace(/<button class="pale" data-resume>.*?<\/button>/, '');
  const d = whiteIn(), pc = Math.round((1 - WHITE_BUY) * 100), ps = Math.round((1 - WHITE_SELL) * 100), L = S.white;
  return `<div class="white"><div class="count"><small>${t(d ? 'ڕۆژ ماوە بۆ' : 'ئەمڕۆ')}</small>${d ? `<b>${num(d)}</b>` : ''}<h3>${t('هەینی سپی')}</h3><i><u style="width:${100 - d}%"></u></i></div><div class="rows">
    ${row(t('کڕین بە هەرزانی'), t('دوو ڕۆژ پێشتر و لە خودی ڕۆژەکەدا، عەلوە هەموو کاڵایەک ٪{x} هەرزانتر دەفرۆشێت.', { x: num(pc) }), whiteBuy() ? `<button class="go" data-tab="buy">${t('کڕین')}</button>` : '')}
    ${row(t('فرۆشتن بە هەرزانی'), t('لەو ڕۆژەدا هەموو نرخەکانت خۆیان ٪{x} دادەبەزن. داشکاندنەکە ڕاستەقینەیە: پێشتر نرخ بەرز مەکەرەوە.', { x: num(ps) }), '')}
    ${row(t('دووکان پڕ دەبێت'), t('کڕیاری زۆر دێت. ڕەفە و کۆگات پڕ بکە و یارمەتیدەر دابمەزرێنە.'), `<button class="pale" data-tab="staff">${t('کارمەند')}</button>`)}
    ${L ? row(t('هەینیی سپیی پێشوو'), `${t('فرۆشتن')}: ${iqd(L.rev)} · ${t('کڕیار: {a}', { a: num(L.n) })}`, '') : ''}<button class="pale" data-plus="leave">${t('گەڕانەوە بۆ یارییەکەم')}</button></div></div>`;
}
let seen = 0, flag = null;
/** پارچەی سپی بەسەر دەرگاکەوە، تەنها لەو ڕۆژەدا */
export function banner() {
  const on = isWhite(); if (flag && (!on || flag.parent !== W.scene)) { W.scene.remove(flag); flag = null; } if (!on || flag) return;
  const [c, g] = canvas(1024, 224); g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 1024, 224); g.strokeStyle = '#1f6f6b'; g.lineWidth = 10; g.strokeRect(12, 12, 1000, 200); g.fillStyle = '#26323c'; fitText(g, t('هەینی سپی'), 660, 118, 560, 118); g.fillStyle = '#a3242f'; g.beginPath(); g.roundRect(48, 44, 270, 136, 18); g.fill(); g.fillStyle = '#fff'; fitText(g, '٪' + num(Math.round((1 - WHITE_SELL) * 100)), 183, 116, 230, 100);
  flag = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.79), new THREE.MeshBasicMaterial({ map: texture(c), color: '#e9e9e4', side: THREE.DoubleSide })); flag.position.set(-2, 2.75, 0.62); W.scene.add(flag);
}
/** هەواڵی ڕۆژەکە، یەک جار لە ڕۆژێکدا */
export function whiteNews() { banner(); if (seen === S.day || !WHITE) return; seen = S.day; if (isWhite()) ui.toast(t('ئەمڕۆ هەینی سپییە! هەموو شتێک هەرزانە و خەڵک بەڕێوەن'), 'good'); else if (whiteBuy()) ui.toast(t('{x} ڕۆژ ماوە بۆ هەینی سپی. کاڵا هەرزانە، کۆگات پڕ بکە!', { x: num(whiteIn()) }), 'good'); }

// ───── ئۆتۆمبێل ─────
export const CARS = { oldwhite: ['کۆنی سپی', 900000, 11.5], oldblue: ['کۆنی شین', 1000000, 11.5], old: ['کۆنی ڕەسەن', 1200000, 12], taxi: ['تاکسی', 1900000, 13.5], sedan: ['سێدان', 2600000, 15.5], suv: ['جیپ', 4500000, 16.5], jeep: ['جێبی گەورە', 38000000, 18.5], lorry: ['لۆری', 9500000, 12], bus: ['پاسی خەڵک', 14000000, 11.5], tractor: ['تراکتۆر', 6500000, 8] };
const USES = { jeep: 'خێراترین و بەهێزترین. بۆ ڕێگای شاخ.', lorry: 'لە کارگەکانەوە ٣٠ کارتۆن دەهێنێت.', bus: 'خەڵک دەگوازێتەوە و کرێ وەردەگرێت.', tractor: 'بەرهەمی کێڵگەی گەورەت دوو ئەوەندە دەکات.' };
/** شێوەی ئۆتۆمبێلێک: جۆر، ڕەنگ، پیسی */
export const lookOf = c => [c.k, c.tint || '', Math.round((c.dirt || 0) * 3)];
const KEYS = Object.keys(CARS), FAULT = ['', 'دەرگایەکی بۆیاخ کراوەتەوە.', 'تایەکانی کۆنن.', '', 'ساردکەرەوەکەی لاوازە.', 'جامێکی درزی هەیە.'];
const h = (i, d) => { let a = Math.imul(i * 73 + d * 9176 + 5, 0x6d2b79f5); a ^= a >>> 15; a = Math.imul(a, 0x2c1b3c6d); return ((a ^ (a >>> 13)) >>> 0) / 4294967296; };
const rate = (i, d = S.day) => 0.92 + h(i, d) * 0.18, r5 = v => Math.round(v / 5000) * 5000;
export const offer = k => { const i = KEYS.indexOf(k), w = Math.floor(S.day / 3), f = Math.floor(h(i + 9, w) * FAULT.length), km = Math.round(20 + h(i + 20, w) * 160) * 1000; return { k, f, km, price: r5(CARS[k][1] * rate(i) * (FAULT[f] ? 0.9 : 1) * (1.04 - km / 2200000)) }; };
/** نرخی فرۆشتنەوە: بازاڕی ئەمڕۆ، عەیب و کیلۆمەتر */
export const worth = c => r5(CARS[c.k][1] * rate(KEYS.indexOf(c.k)) * (FAULT[c.f] ? 0.9 : 1) * (1.04 - Math.min(400000, c.km) / 2200000) * 0.95);
export const myCar = () => S.cars?.[S.car || 0];
const pic = k => `<img src="img/buy-${k}.webp" alt="" loading="lazy">`, kmT = c => `${num(Math.round(c.km))} ${t('کیلۆمەتر')}`;
export function carPage() {
  const mine = S.cars || [];
  return `${mine.length ? `<button class="go teal wide" data-road="back">${t('سەفەر بۆ دەرەوەی شار')}</button><h3>${t('ئۆتۆمبێلەکانی خۆت')}</h3><div class="cars">${mine.map((c, i) => `<article class="${i === (S.car || 0) ? 'on' : ''}">${pic(c.k)}<h4>${t(CARS[c.k][0])}</h4><p>${kmT(c)} · ${t(FAULT[c.f] || 'بێ عەیبە.')} ${USES[c.k] ? t(USES[c.k]) : ''}</p><footer><button class="go" data-plus="drive" data-i="${i}">${t('لێخوڕین')}</button><button class="pale" data-plus="sell" data-i="${i}">${t('فرۆشتن')} ${iqd(worth(c))}</button></footer></article>`).join('')}</div>` : ''}
    <h3>${t('بازاڕی ئۆتۆمبێل')}</h3><p>${t('نرخەکان هەموو ڕۆژێک دەگۆڕێن. عەیبی هەر ئۆتۆمبێلێک بە ئاشکرا نووسراوە، و کە دەیفرۆشیتەوە بە کڕیارەکە دەوترێت.')}</p><div class="cars">${KEYS.map(k => { const o = offer(k), has = mine.some(c => c.k === k); return `<article>${pic(k)}<h4>${t(CARS[k][0])}</h4><p>${kmT(o)} · ${t(FAULT[o.f] || 'بێ عەیبە.')} ${USES[k] ? t(USES[k]) : ''}</p><footer>${has ? `<b>${t('هەیە')}</b>` : `<button class="go" data-plus="buy" data-k="${k}" ${S.money < o.price ? 'disabled' : ''}>${t('کڕین')} ${iqd(o.price)}</button>`}</footer></article>`; }).join('')}</div>`;
}
let H = {}; export const setPlus = o => { H = o; };
export function act(v, d) {
  if (v === 'white' || v === 'white2') return H.enter(v === 'white2'); if (v === 'mission') { H.mission(d.k); return H.close(); } if (v === 'quit') { H.quit(); return H.close(); } if (v === 'leave') { save(); return H.leave(); }
  if (v === 'more' || v === 'less') {
    const T = d.w === 'b' ? (S.shop2.team ??= {}) : (S.team ??= {}); if (v === 'more' && teamN(T) >= slotsNow()) return; T[d.r] = Math.max(0, (T[d.r] || 0) + (v === 'more' ? 1 : -1));
    d.w === 'b' ? H.world?.() : H.staff?.(); if (v === 'less') ui.toast(t('مووچەی کۆبووەوەی لە ڕۆژی مووچەدا دەدرێت'));
  } else if (v === 'buy') { const o = offer(d.k); if (S.money < o.price) return; S.money -= o.price; (S.cars ??= []).push({ k: o.k, f: o.f, km: o.km }); S.car = S.cars.length - 1; (S.fuel ??= {}).car = 45; H.rides?.(); sfx.truck(); ui.toast(t(S.home.items.biggar ? 'پیرۆزە! ئۆتۆمبێلەکەت لە گەراجەکەتدایە' : 'پیرۆزە! ئۆتۆمبێلەکەت لەسەر شەقام ڕاوەستاوە'), 'good'); }
  else if (v === 'sell') { const c = S.cars[+d.i]; if (!c || H.riding?.()) return; const p = worth(c); S.cars.splice(+d.i, 1); S.car = 0; S.money += p; H.rides?.(); ui.toast(t('فرۆشرا بە {x}', { x: iqd(p) }), 'good'); }
  else if (v === 'drive') { S.car = +d.i; H.rides?.(); save(); return H.drive?.(); }
  save(); ui.hud(); ui.pc();
}

// ───── شوشتن، فیتەر، ڕەنگ و تایە ─────
const PAINT = [['سپی', '#f4f4f2'], ['ڕەش', '#26272b'], ['سوور', '#c8202c'], ['شین', '#2f66a8'], ['سەوز', '#3f7a43'], ['زیوی', '#aeb6ba']];
export function fixMenu(v, d) {
  const c = myCar(); if (!c) return; const P = { wash: 5000, fix: Math.max(10000, r5((c.wear || 0) * 300000)), tyre: 90000, paint: 120000 }, pay = m => { if (S.money < m) { ui.toast(t('پارەت بەش ناکات'), 'bad'); return false; } S.money -= m; S.today.event = (S.today.event || 0) - m; return true; };
  if (v === 'wash' && c.dirt && pay(P.wash)) { c.dirt = 0; sfx.pour?.(); } if (v === 'fix' && pay(P.fix)) { c.wear = 0; if (c.f !== 5) c.f = 0; sfx.box(); } if (v === 'tyre' && pay(P.tyre)) { if (c.f === 2) c.f = 0; c.wear = Math.max(0, (c.wear || 0) - 0.3); sfx.box(); } if (v === 'paint' && pay(P.paint)) { c.tint = PAINT[+d.i][1]; if (c.f === 1) c.f = 0; sfx.place(); }
  if (v) { H.rides?.(); save(); ui.hud(); } const pc = x => num(Math.round(x * 100));
  ui.modal(`<h2>${t('شوشتن و فیتەر')}</h2><p>${t(CARS[c.k][0])} · ${t('پیسی')} ٪${pc(c.dirt || 0)} · ${t('ماندوویی مەکینە')} ٪${pc(c.wear || 0)}</p><div class="btns"><button class="go" data-fix="wash" ${c.dirt > 0.02 ? '' : 'disabled'}>${t('شوشتن')} ${iqd(P.wash)}</button><button class="go" data-fix="fix" ${c.wear > 0.03 || c.f ? '' : 'disabled'}>${t('چاککردنەوە')} ${iqd(P.fix)}</button><button class="go teal" data-fix="tyre">${t('تایەی نوێ')} ${iqd(P.tyre)}</button></div><h3>${t('گۆڕینی ڕەنگ')}: ${iqd(P.paint)}</h3><div class="paints">${PAINT.map(([n, q], i) => `<button data-fix="paint" data-i="${i}" aria-pressed="${c.tint === q}" aria-label="${t(n)}"><i style="background:${q}"></i>${t(n)}</button>`).join('')}</div><button class="pale" data-resume>${t('داخستن')}</button>`, 'wide');
}
