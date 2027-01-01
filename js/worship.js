// ───────── نوێژ: کات، چوون بۆ مزگەوت و تێپەڕین. دەنگ و دیمەنی نوێژ و وتار نییە ─────────
import { PRAYERS, PRAYER_MINUTES } from './data.js';
import { S, isFriday, feast, save } from './state.js';
import { t } from './i18n.js';
import { baraka } from './faith.js';
import { W, congregation } from './world.js';
import { me } from './player.js';
import { ui } from './ui.js';

/** ناو، ژمارەی ڕکات، خوێندن بە دەنگ */
const KIND = { fajr: ['بەیانی', 2, true], dhuhr: ['نیوەڕۆ', 4, false], asr: ['عەسر', 4, false], maghrib: ['مەغریب', 3, true], isha: ['عیشا', 4, true], jumua: ['هەینی', 2, true], eid: ['جەژن', 2, true] };
export const pr = { on: null, phase: '', t: 0, i: 0, steps: [], pose: 'stand' };
let hooks = {}; export const setWorship = h => { hooks = h; };
const $ = id => document.getElementById(id);

/** کاتی نوێژ: چوون ئیجبارییە. کات دەوەستێت و جەماعەت چاوەڕێ دەکەن تا یاریزان دەگاتە سەف. نە بانگ لێ دەدرێت و نە دیمەن پیشان دەدرێت */
export function startPrayer(key) {
  Object.assign(pr, { on: key, phase: 'go', t: 0, i: 0, pose: 'stand', lift: 0 }); hooks.go(); hooks.pause(false); ui.hud(); bar();
}
function bar() {
  const el = $('prayer'); el.hidden = false; el.className = 'line wait';
  el.innerHTML = `<p>${t('کاتی نوێژ: {x}', { x: t(KIND[pr.on][0]) })}<small>${t('بڕۆ بۆ مزگەوت. جەماعەت چاوەڕێت دەکەن.')}</small></p>${pr.lift ? `<button class="flat" id="p-lift">${t('بمگەیەنە بەردەم مزگەوت')}</button>` : ''}`;
  if (pr.lift) $('p-lift').onclick = () => hooks.fade(() => hooks.lift());
}
function finish() { pr.on = null; pr.phase = ''; $('prayer').hidden = true; W.imamOnMinbar?.(false); congregation(false); }

/** یاریزان لە سەفدا وەستا: نوێژ و وتار و تەڕاویح تێدەپەڕن */
export function beginPrayer() { if (pr.phase !== 'go') return ui.toast(t('هێشتا کاتی نوێژ نەهاتووە')); skip(); }
function skip() { pr.phase = 'skip'; $('prayer').hidden = true; hooks.pause(true); hooks.fade(() => { hooks.pause(false); done(); }); }
/** شەوی ئیعتیکاف */
export function itikaf() { pr.on = 'itikaf'; skip(); }
const MSG = { fajr: 'نوێژی بەیانیت لە کاتی خۆیدا کرد', tarawih: 'تەڕاویحت کرد', itikaf: 'شەوێک لە ئیعتیکافدا بوویت', eid: 'نوێژی جەژنت کرد' };
function done() {
  const k = pr.on; if (!k) return; finish(); me.pose = null; if (!['fajr', 'eid', 'itikaf'].includes(k)) S.time += PRAYER_MINUTES; if (k === 'fajr') S.time += 45;
  const tara = k === 'isha' && feast() === 'ramadan'; baraka({ jumua: 7, eid: 7, itikaf: 9 }[k] || 4, MSG[k] || 'دووکانت بۆ نوێژ داخست'); if (tara) baraka(6, MSG.tarawih);
  hooks.after(k); ui.toast(t(tara ? 'نوێژی عیشا و تەڕاویح کرا. خوا قبووڵی بکات' : k === 'itikaf' ? 'خوا قبووڵی بکات' : 'نوێژی {x} کرا. خوا قبووڵی بکات', { x: KIND[k] ? t(KIND[k][0]) : '' }), 'good'); ui.hud(); save();
}
const LIFT = 60;      // چرکە: ئەگەر یاریزان ڕێگای نەدۆزییەوە
export function tickWorship(dt) { if (!pr.on || pr.phase !== 'go') return; pr.t += dt; congregation(true, 'sit', dt); if (!pr.lift && pr.t > LIFT) { pr.lift = 1; bar(); } }
/** ئایا کاتی نوێژێک هاتووە؟ */
export function checkPrayer() {
  const p = PRAYERS[S.prayed]; if (!p || S.time < p[0]) return; S.prayed++; if (!S.open || S.time > p[0] + 45) return; const k = ['dhuhr', 'asr', 'maghrib', 'isha'][S.prayed - 1]; startPrayer(k === 'dhuhr' && isFriday() ? 'jumua' : k);
}
