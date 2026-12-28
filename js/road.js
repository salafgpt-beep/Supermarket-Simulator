// ───────── ڕێگاکانی دەرەوەی شار: هاوینەهەوار، شارەکان، کارگە و عەلوە، لادێ ─────────
import { S, save, order, unlocked, onShelf, inBoxes, costNow, fasting } from './state.js';
import { byId, iqd, num, clamp, pick } from './data.js';
import { t } from './i18n.js';
import { startDrive } from './drive.js';
import { fleetModel } from './fleet.js';
import { STOP } from './town.js';
import { me } from './player.js';
import { myCar, lookOf, CARS } from './plus.js';
import { fuelOf, burn } from './ride.js';
import { scene, fx } from './events.js';
import { WORKS, built } from './empire.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

let H = {}; export const setRoad = o => { H = o; };
const late = () => S.time > 20 * 60, busy = () => S.open && !S.staff.cashier, kind = () => myCar()?.k, big = () => ['lorry', 'bus'].includes(kind());
/** km: درێژیی ڕێگا، fuel: لیتر، min: خولەک لە ڕۆژەکەت */
const WAY = {
  hill: { name: 'هاوینەهەوار و شاخ', gate: 'هاوینەهەوار', km: 620, fuel: 9, min: 60, hilly: 2.1, text: 'لەگەڵ خێزانەکەت بڕۆ بۆ شاخ، تاڤگە و دەریاچە.', no: () => ['lorry', 'tractor'].includes(kind()) && 'بۆ گەشتی خێزان ئۆتۆمبێلێکی تر هەڵبژێرە.' },
  city: { name: 'شارێکی تر', gate: '', km: 760, fuel: 11, min: 70, hilly: 1, text: 'سەردانی دووکانەکانت بکە لە شارەکان و قازانجیان زیاد بکە.', no: () => kind() === 'tractor' && 'تراکتۆر بۆ ڕێگای دوور نییە.' },
  works: { name: 'عەلوە و کارگەکان', gate: 'ناوچەی پیشەسازی', km: 480, fuel: 6, min: 45, hilly: 0.8, text: 'کاڵا ڕاستەوخۆ لە کارگە: ٪٢٠ هەرزانتر. بە لۆری ٣٠ کارتۆن، بە ئۆتۆمبێل ٨.' },
  vill: { name: 'لادێ و کێڵگەکان', gate: 'لادێکان', km: 520, fuel: 7, min: 45, hilly: 1.5, text: 'یارمەتی ببە بۆ خێزانە هەژارەکان، یان بەرهەمی تازەی لادێ بکڕە.' },
};
const CITY = { hawler: 'هەولێر', slemani: 'سلێمانی', duhok: 'دهۆک', kirkuk: 'کەرکووک', halabja: 'هەڵەبجە' };
/** لیستی ڕێگاکان: پێش چوون هەموو شتێک دەخوێنرێتەوە */
export function roads() {
  if (!myCar()) return ui.toast(t('سەرەتا ئۆتۆمبێلێک بکڕە')); const why = late() ? 'بۆ ڕێگای دوور درەنگە. سبەینێ' : busy() ? 'سەرەتا دووکانەکە دابخە یان کاشێرێک دابمەزرێنە' : '';
  ui.modal(`<h2>${t('بۆ کوێ؟')}</h2><p>${t(CARS[kind()][0])} · ${t('بەنزین')}: ${num(Math.round(fuelOf('car')))} ${t('لیتر')}</p><div class="ways">${Object.entries(WAY).map(([k, w]) => { const no = why || w.no?.() || (fuelOf('car') < w.fuel ? 'بەنزینت بەش ناکات' : ''); return `<button data-road="${k}" ${no ? 'disabled' : ''} class="w-${k}"><b>${t(w.name)}</b><span>${t(w.text)}</span><small>${no ? t(no) : `${num(w.fuel)} ${t('لیتر')} · ${num(w.min)} ${t('خولەک')}`}</small></button>`; }).join('')}<button data-road="town" class="w-town"><b>${t('لێخوڕین لەناو شار')}</b><span>${t('ئازاد بگەڕێ، بگەیەنە و کار بکە.')}</span></button></div><button class="pale" data-resume>${t('داخستن')}</button>`, 'wide');
}
export function go(k) {
  if (k === 'town') { ui.closeModal(); return H.drive(); } if (k === 'city') { const L = Object.keys(CITY); return ui.modal(`<h2>${t('کام شار؟')}</h2><div class="ways">${L.map(c => `<button data-road="c:${c}"><b>${t(CITY[c])}</b><span>${t(built(c) ? 'دووکانەکەت چاوەڕێتە' : 'هێشتا دووکانت لێ نییە')}</span></button>`).join('')}</div><button class="pale" data-road="back">${t('گەڕانەوە')}</button>`, 'wide'); } if (k === 'back') return roads();
  const city = k[0] === 'c' && k[1] === ':' ? k.slice(2) : '', w = WAY[city ? 'city' : k]; if (!w || late() || busy() || w.no?.() || fuelOf('car') < w.fuel) return; ui.closeModal(); H.close();
  burn('car', w.fuel); const c = myCar(); c.km += w.km / 8; c.dirt = clamp((c.dirt || 0) + 0.3, 0, 1); c.wear = clamp((c.wear || 0) + 0.07, 0, 1); const m = fleetModel(...lookOf(c)); const g = m;
  H.fade(() => { H.mode('drive'); startDrive({ el: document.getElementById('drive'), model: g, len: w.km, hilly: w.hilly, top: CARS[c.k][2] * 1.65, from: 'شاری خۆمان', to: city ? CITY[city] : w.gate, name: city ? CITY[city] : w.name, hpT: 'ئۆتۆمبێل: ٪{x}', done: dm => { if (dm > 0.02) c.wear = clamp(c.wear + dm * 0.8, 0, 1); if (S.open) S.time = Math.min(S.time + w.min, 21.9 * 60); save(); H.fade(() => { H.play(); H.home(); H.cut(); }); setTimeout(() => H.visit(city || (k === 'works' ? 'bread' : k === 'hill' && built('villa') ? 'villa' : k), leave => { out = leave; setTimeout(() => arrive(city ? 'city' : k, city), 900); }), 700); } }); });
}
let out = null, next = null;
/** کۆتایی وتووێژ: لە شوێنەکە دەگەڕێیتەوە، و ئەگەر شتێکی تر هەڵبژێردرابێت دەکرێتەوە */
const free = () => { H.free(); const f = next; next = null; out?.(); out = null; if (f) setTimeout(f, 900); };
const few = n => unlocked().filter(p => !p.made && p.dept !== 'dress' && !['mushaf'].includes(p.id) && p.zones.some(z => S.fixtures.some(f => f.kind === z))).sort((a, b) => (onShelf(a.id) + inBoxes(a.id)) / a.box - (onShelf(b.id) + inBoxes(b.id)) / b.box).slice(0, n);
function arrive(k, city) {
  if (k === 'hill') { const V = built('villa'); if (V) { if (!fasting()) S.food = S.water = 100; S.home.fam = clamp(S.home.fam + 10, 0, 100); save(); ui.hud(); } return scene({ who: 'هاوینەهەوار', text: V ? 'گەیشتنە ڤێلاکەت لەسەر شاخ. منداڵەکان یەکسەر ڕایانکرد بۆ باخەکە.' : 'هەوای شاخ فێنکە و دیمەنەکە جوانە. لەگەڵ خێزانەکەت چی دەکەن؟', then: free, opts: [['سەیرانێکی خێزانی', () => { S.home.fam = clamp(S.home.fam + 8, 0, 100); if (!fasting()) S.food = Math.min(100, S.food + 30); return { text: fasting() ? 'لەژێر دارێکدا دانیشتن و پشووتان دا. ڕۆژێکی خۆش بوو.' : 'نانتان لەژێر دارێکدا خوارد و پێکەنین. ڕۆژێکی خۆش بوو.', d: fx(-12000, 0, 2) }; }, S.money < 12000], ['سەردانی تاڤگەکە', () => { next = () => H.trip(pick(['fall', 'hill', 'lake', 'cave'])); }], ...(V ? [['سەیرکردنی ڤێلاکە', () => { next = () => H.visit('villa'); }]] : [])] }); }
  if (k === 'city') { const n = WORKS[city], own = built(city), seen = (S.cityT ??= {})[city] === S.day; if (!own) return scene({ who: CITY[city], text: t('بازاڕی {x} قەرەباڵغە. شوێنی دووکانێکی نوێ بە {y} دەفرۆشرێت.', { x: t(CITY[city]), y: iqd(n.cost) }), then: free, opts: [['لە بەشی «بازرگانی» سەیری دەکەم', () => { next = () => H.openPC('empire'); }], ['دەگەڕێمەوە', () => {}]] });
    return scene({ who: n.name, text: seen ? 'ئەمڕۆ سەردانت کردووین گەورەم. هەموو شتێک باشە.' : 'بەخێر بێیت گەورەم! دووکانەکە باشە. چیمان پێ دەڵێیت؟', then: free, opts: seen ? [['سوپاس، بەردەوام بن', () => {}]] : [['ڕەفە و نرخەکان بپشکنە', () => { S.cityT[city] = S.day; const v = Math.round(n.inc * 0.6 / 250) * 250; return { text: 'هەندێک هەڵەت دۆزییەوە و چاکت کردن. فرۆش باشتر بوو.', d: fx(v, 2, 0) }; }], ['خەڵاتێک بدە بە کارمەندەکان', () => { S.cityT[city] = S.day; return { text: 'کارمەندەکان دڵخۆش بوون و دوعایان بۆ کردیت.', d: fx(-60000, 2, 6) }; }, S.money < 60000], ['سەیرکردنی دووکانەکە', () => { next = () => H.visit(city); }]] }); }
  if (k === 'works') { const n = kind() === 'lorry' ? 30 : kind() === 'bus' ? 14 : 8, L = few(Math.min(10, n)), each = Math.max(1, Math.floor(n / Math.max(1, L.length))), cost = Math.round(L.reduce((a, p) => a + costNow(p) * p.box * each * 0.8, 0)), own = Object.keys(WORKS).filter(q => WORKS[q].g === 'f' && built(q)); return scene({ who: 'ناوچەی پیشەسازی', text: L.length ? t('ئەم کاڵایانەت کەمە: {x}. {n} کارتۆن بە {y}، ٪٢٠ هەرزانتر.', { x: L.slice(0, 5).map(p => t(byId[p.id].name)).join('، '), n: num(each * L.length), y: iqd(cost) }) : 'هیچ کاڵایەکت کەم نییە.', then: free, opts: [...(L.length ? [['باریان بکە', () => { for (const p of L) order(p.id, each, 0.2, 1.5); sfx.truck(); save(); ui.hud(); return { text: 'بارەکە لەگەڵ خۆت گەیشتەوە کۆگاکەت.' }; }, S.money < cost]] : []), ...(own.length ? [['سەردانی کارگەکەم', () => { next = () => H.visit(pick(own)); }]] : []), ['هیچ، دەگەڕێمەوە', () => {}]] }); }
  const day = (S.vill ??= 0) === S.day, F = ['honey', 'egg', 'cheese', 'walnut', 'yogurt', 'tomato'].map(id => byId[id]).filter(p => unlocked().includes(p) && p.zones.some(z => S.fixtures.some(f => f.kind === z))), fc = Math.round(F.reduce((a, p) => a + costNow(p) * p.box * 0.7, 0)); return scene({ who: 'لادێ', text: 'منداڵەکان بەرەو ئۆتۆمبێلەکەت ڕادەکەن. هەندێک خێزان لێرە پێویستیان بە یارمەتییە.', then: free, opts: [['بیست سەبەتەی خێر دابەش بکە', () => { S.vill = S.day; return { text: 'سەبەتەکانت لەبەردەم ماڵەکان دانا، بێ ئەوەی کەس بزانێت لە کێوەیە.', d: fx(-150000, 4, 12) }; }, day || S.money < 150000], ...(F.length ? [[t('بەرهەمی تازەی لادێ بکڕە: {x}', { x: iqd(fc) }), () => { for (const p of F) order(p.id, 1, 0.3, 1.5); save(); ui.hud(); return { text: 'هەنگوین و پەنیری تازە لەگەڵ خۆت دەبەیتەوە.' }; }, S.money < fc]] : []), ['بیری ئاو بۆ لادێکە', () => { next = () => H.openPC('empire'); }], ['دەگەڕێمەوە', () => {}]] });
}
/** پاسی خەڵک: لە وێستگەوە ڕێبواران هەڵدەگرێت و دەیانگەیەنێتە شوێنی خۆیان */
const TO = [[-3, 47, 'قوتابخانە'], [13, 47, 'کتێبخانە'], [-30, 47, 'پارکی گەڕەک'], [17.7, 9.5, 'چاکسازی']]; let bus = null, bt = 0;
export function tickBus(dt) {
  if ((bt += dt) < 0.4) return; bt = 0; if (kind() !== 'bus' || me.ride?.kind !== 'car') { if (bus && S.mark?.bus) S.mark = null; bus = null; return; } if (Math.abs(me.ride.v || 0) > 0.7) return; const near = (x, z, d) => Math.hypot(me.x - x, me.z - z) < d;
  if (!bus) { if (S.time > 1260 || !near(STOP.x, STOP.z, 7.5)) return; const [x, z, n] = pick(TO), k = 8 + Math.floor(Math.random() * 14); bus = { x, z, k, day: S.day }; S.mark = { x, z, n: t('ڕێبوارەکان'), bus: 1 }; sfx.door?.(); return ui.toast(t('{n} ڕێبوار سوار بوون. بیانگەیەنە بۆ {x}', { n: num(k), x: t(n) }), 'good'); }
  if (!near(bus.x, bus.z, 8)) return; const v = bus.k * 1000; S.money += v; S.today.event = (S.today.event || 0) + v; sfx.cash?.(); ui.toast(t('{n} ڕێبوار گەیاندت: {x}', { n: num(bus.k), x: iqd(v) }), 'good'); bus = null; if (S.mark?.bus) S.mark = null; ui.hud(); save();
}
