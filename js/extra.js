// ───────── یارییە بچووکەکان و ڕاوەماسی لەناو چیرۆکی یارییەکەدا ─────────
import { tier } from './look.js';
import { managerDay } from './manager.js';
import { S, save, addDayHook, crewOf } from './state.js';
import { num, dec, iqd, STAFF } from './data.js';
import { t } from './i18n.js';
import { baraka } from './faith.js';
import { scene, fx, STAFF_TALK } from './events.js';
import { speakLine } from './stories.js';
import { fasting } from './state.js';
import { SONS } from './home.js';
import { MORE, giveFamily } from './life.js';
import { playStack, playFish } from './games.js';
import { WEEK } from './state.js';
import { ui } from './ui.js';
import { PLACES, visit } from './places.js';
import './places2.js';

let hooks = {}; export const setExtraHooks = h => { hooks = h; };
const free = () => {}, X = () => (S.ev.x ??= {}), best = (k, v) => { const b = S.ev.best ??= {}; if (v > (b[k] || 0)) { b[k] = v; return true; } return false; };
const enter = f => hooks.fade(() => { hooks.play(); hooks.mode('stage'); f(); }), leave = f => { hooks.fade(() => { hooks.play(); hooks.cut(); }); setTimeout(f, 620); };

// ───────── کارتۆن ─────────
function stack() {
  enter(() => playStack(h => leave(() => {
    const first = X().box !== S.day, rec = best('stack', h), v = first ? Math.min(20000, h * 500) : 0; X().box = S.day;
    scene({ who: 'کۆگا', text: [t('{x} کارتۆنت لەسەر یەک دانا.', { x: num(h) }), rec ? t('ئەمە باشترین ژمارەتە!') : t('باشترینت: {x}', { x: num(S.ev.best?.stack || 0) }), v ? t('کارتۆنە بەتاڵەکان فرۆشران بە کارگەی کاغەز.') : ''].filter(Boolean).join(' '), then: free, opts: [['باشە', () => { if (v) fx(v); save(); }], ['جارێکی تر!', () => { if (v) fx(v); setTimeout(stack, 60); }]] });
  })));
}
// ───────── ڕاوەماسی ─────────
const canGo = () => !(S.open && !S.staff.cashier) && S.time < 19 * 60 && (X().fish === undefined || S.day - X().fish >= 2);
const FISH_SAY = [['l', 'بابە! ماسییەکە لە من گەورەترە!'], ['k', 'سوپاس بابە. خۆشترین ڕۆژی ئەم مانگە بوو.'], ['l', 'هیچمان نەگرت، بەڵام من بەردێکی جوانم دۆزییەوە!']]; FISH_SAY.forEach(([v, s]) => speakLine(v, s));
export function goFish() {
  if (!canGo()) return; hooks.closePC();
  enter(() => playFish(list => leave(() => {
    const fish = list.filter(f => f.kg), v = fish.reduce((a, f) => a + f.v, 0), big = fish.reduce((a, f) => Math.max(a, f.kg), 0), rec = best('fish', big); X().fish = S.day; if (S.open) S.time = Math.min(S.time + 60, 21.9 * 60); giveFamily(10); const [by, say] = FISH_SAY[!fish.length ? 2 : big > 3 ? 0 : 1];
    const pic = `<ul class="catch">${list.map(f => `<li><b>${t(f.n)}</b>${f.kg ? `<span>${dec(f.kg)} ${t('کیلۆ')}</span><span>${iqd(f.v)}</span>` : ''}</li>`).join('') || `<li>${t('هیچ')}</li>`}</ul>${rec && big ? `<p class="tell">${t('گەورەترین ماسیت تا ئێستا: {x} کیلۆ', { x: dec(big) })}</p>` : ''}`;
    scene({ who: SONS[by === 'l' ? 1 : 0], text: say, voice: by, tag: t('ڕاوەماسی'), pic, then: free, opts: fish.length ? [
      ['لە بازاڕی ماسی دەیانفرۆشم', () => ({ text: 'ماسیی تازە زوو فرۆشرا.', d: fx(v, 0, 1) })],
      ['بۆ نانی ئێوارەی خێزانەکەم', () => { S.food = fasting() ? S.food : 100; giveFamily(8); return { text: 'ماڵەکە پڕ بوو لە بۆنی ماسیی سوورەوەکراو.', d: [...fx(0, 0, 3), 18] }; }],
      ['بەسەر دراوسێکاندا دابەشی دەکەم', () => { S.given += v; return { text: 'مام ڕەحیم وتی: ماسی بە دەستی خۆت بگریت و یەکەم کەس بیری دراوسێ بکەیتەوە، ئەمە پیاوەتییە.', q: 'miskin', d: [...fx(0, 3, 9), 10] }; }],
    ] : [['الحمد لله لەسەر هەموو شتێک', () => ({ text: 'هیچ ماسییەک نا، بەڵام ڕۆژێکی خۆش لەگەڵ منداڵەکانت.', d: [...fx(0, 0, 2), 10] })]] });
  })));
}

// ───────── گەڕان: شوێنەکانی کوردستان (بێ قسە، بێ کارەکتەر) ─────────
const busy = () => S.open && !S.staff.cashier, late = () => S.time >= 19 * 60, seen = k => ((X().pl ??= {})[k] ??= {});
const placeCards = () => `<div class="places">${Object.entries(PLACES).map(([k, p]) => `<button data-trip="${k}" style="background-image:url(img/place-${k}.jpg)" ${busy() || late() ? 'disabled' : ''}><b>${t(p.name)}</b><span>${seen(k).n ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3"/></svg>' : ''}${t(p.job)}</span></button>`).join('')}</div>${busy() || late() ? `<p class="tell">${t(busy() ? 'سەرەتا دووکانەکە دابخە' : 'بۆ گەڕان درەنگە. سبەینێ')}</p>` : ''}`;
function list() { if (!WEEK) ui.modal(`<h2>${t('گەڕان')}</h2>${placeCards()}<button class="pale" data-resume>${t('داخستن')}</button>`, 'tour'); }
/** پێش چوون: وێنە، ئەرک، کات و پاداشت دەخوێنرێتەوە، ئینجا یاریزان خۆی دەچێت */
const ABOUT = {
  fall: 'تاڤگەیەکی بەرز لەناو دۆڵێکی سەوزدا. سەردانکەران زبڵیان بەجێهێشتووە، کۆی بکەرەوە.', hill: 'لوتکەیەک کە هەموو شارەکەی لێوە دیارە. نەمامەکان لە شوێنی دیاریکراو بچێنە.', orch: 'باخێکی هەناری کۆن. دارەکان تینوون، یەک بە یەک ئاویان بدە.',
  bazar: 'قەیسەرییەکی کۆن بە دووکانە بچووکەکانییەوە. چراکان داگیرسێنە تا ڕێگاکە ڕووناک بێتەوە.', cita: 'قەڵایەکی کۆن بەسەر گردێکەوە. دانەوێڵە بۆ کۆترەکان دابنێ.', cave: 'ئەشکەوتێکی تاریک و سارد. مەشخەڵەکان داگیرسێنە و ڕێگاکەت بدۆزەرەوە.',
  vill: 'گوندێکی بچووک لە داوێنی شاخ. بەیانی زوو نانی گەرم لەبەردەم ماڵەکان دابنێ.', wheat: 'کێڵگەیەکی گەنمی زەرد لە کاتی دروێنەدا. یارمەتیی جووتیارەکان بدە.', lake: 'دەریاچەیەکی ئارام لەنێوان چیاکاندا. بە بەلەم بڕۆ و ئاوەکە پاک بکەرەوە.',
};
function preview({ name, job, text, img, facts, go, back }) {
  hooks.closePC(); ui.modal(`${img ? `<div class="hero" style="background-image:url(img/${img}.jpg)"></div>` : ''}<h2>${t(name)}</h2>${job ? `<p class="job">${t('ئەرک')}: ${t(job)}</p>` : ''}<p class="say">${t(text)}</p><ul class="facts">${facts.map(f => `<li>${f}</li>`).join('')}</ul><div class="btns"><button class="go" data-trip="!${go}">${t('بڕۆین')}</button><button class="pale" ${back ? 'data-trip="list"' : 'data-resume'}>${t('گەڕانەوە')}</button></div>`, 'visit');
}
function aboutPlace(k) {
  const p = PLACES[k]; if (WEEK || !p) return; const s = seen(k), today = s.r === S.day; preview({ name: p.name, job: p.job, text: ABOUT[k] || p.job, img: 'place-' + k, go: k, back: 1, facts: [t('گەشتەکە ٣٠ خولەک لە ڕۆژەکەت دەبات'), t(today ? 'ئەمڕۆ پاداشتەکەیت وەرگرتووە، بەڵام دەتوانیت دیسان بڕۆیت' : 'ئەگەر هەمووی تەواو بکەیت: بەرەکەت +٤'), t('هەر کاتێک ویستت، دەتوانیت بگەڕێیتەوە'), ...(s.n ? [t('پێشتر {x} جار تەواوت کردووە', { x: num(s.n) })] : [])] });
}
const aboutFish = () => canGo() && preview({ name: 'ڕاوەماسی لەگەڵ منداڵەکان', text: 'ڕۆژێک لە دەریاچە لەگەڵ ئەحمەد و یوسف.', img: 'place-lake', go: 'fish', back: 0, facts: [t('دوگمەی قولاپ دابگرە و بەری بدە بۆ فڕێدان'), t('کە ماسییەکە گرتی، زوو دایبگرە و بە ئارامی ڕایبکێشە'), t('گەشتەکە یەک کاتژمێر لە ڕۆژەکەت دەبات')] });
const aboutStack = () => preview({ name: 'کەڵەکەکردنی کارتۆن', text: 'کارتۆنەکان یەک لەسەر یەک دابنێ تا بەرزترین کەڵەکە دروست بکەیت.', go: 'stack', back: 0, facts: [t('کە کارتۆنەکە ڕاست بوو لەسەر ئەوەی خوارەوە، دایبنێ!'), t('باشترینت: {x}', { x: num(S.ev.best?.stack || 0) }), t('یەکەم جاری هەر ڕۆژێک: ٥٠٠ دینار بۆ هەر کارتۆنێک')] });
function goPlace(k) {
  if (WEEK || busy() || late() || !PLACES[k]) return; hooks.closePC(); ui.closeModal(); const sv = seen(k);
  enter(() => visit(k, { save: sv, day: S.day, low: tier() === 0, truck: !!S.truck, done: (n, all, close) => { hooks.fade(() => { close(); hooks.play(); hooks.cut(); if (S.open) S.time = Math.min(S.time + 30, 21.9 * 60); if (n && all && sv.r !== S.day) { sv.r = S.day; sv.n = (sv.n || 0) + 1; fx(0, 0, 4); } save(); }); } }));
}
// ───────── لاپەڕەی ماڵ ─────────
function card() {
  if (WEEK) return ''; const f = S.ev.best || {}, wait = X().fish !== undefined ? Math.max(0, 2 - (S.day - X().fish)) : 0;
  const fish = `<div class="row2"><h3>${t('ڕاوەماسی لەگەڵ منداڵەکان')}</h3><p>${t('ڕۆژێک لە دەریاچە لەگەڵ ئەحمەد و یوسف.')} ${f.fish ? t('گەورەترین ماسیت تا ئێستا: {x} کیلۆ', { x: dec(f.fish) }) : ''}</p><button class="go" data-trip="fish" ${canGo() ? '' : 'disabled'}>${wait ? t('دوای {x} ڕۆژ', { x: num(wait) }) : t('بڕۆین')}</button></div>`;
  return `<div class="rows trips"><h3>${t('گەڕان')}</h3>${placeCards()}${fish}</div>`;
}
MORE.push(card);
// ───────── کارمەندەکان هەموو ڕۆژێک ─────────
addDayHook(managerDay);
addDayHook(() => { for (const k in STAFF) if (S.staff[k]) { const m = crewOf(k); if (m.trait === 'learn') m.c.sp = Math.min(1.45, m.c.sp + 0.04); if (m.trait === 'charm') baraka(0.6); } });

export function extraUse(u) { const f = { stack: aboutStack, tour: list }[u.type]; if (!f) return false; f(); return true; }
export const extraLabel = u => ({ stack: 'کەڵەکەکردنی کارتۆن', tour: WEEK ? '' : 'گەڕان' })[u.type];
export const tripTo = k => { if (k === 'list') return list(); if (k[0] !== '!') return k === 'fish' ? aboutFish() : aboutPlace(k); const q = k.slice(1); if (q !== 'fish' && q !== 'stack') return goPlace(q); ui.closeModal(); q === 'fish' ? goFish() : stack(); };
for (const x of STAFF_TALK) { speakLine('n', x.text); for (const o of x.o) { speakLine('s', o.l); speakLine('n', o.say); } }
