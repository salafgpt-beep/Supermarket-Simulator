// ───────── نوێژ: بانگ، مزگەوت، هەینی، جەژن، تەڕاویح، وتار و ئیعتیکاف ─────────
// کاتژمێری یارییەکە لە ماوەی نوێژدا دەوەستێت، بۆیە درێژیی قورئان و وتار ئازادە.
import { PRAYERS, PRAYER_MINUTES, PRAYER_FINE, iqd, num, dig } from './data.js';
import { S, isFriday, feast, cal, yearOf, save } from './state.js';
import { t } from './i18n.js';
import { ADHAN, ADHAN_FAJR, IQAMA, TEXTS, baraka, amana } from './faith.js';
import { W, congregation } from './world.js';
import { me } from './player.js';
import { ui } from './ui.js';
import { voice, playTrack, stopTrack, hasTrack, trackDone, khutbas, trackInfo, seekTrack, holdTrack } from './audio.js';
import { line, KHUTBA_SERIES, EID_TALKS, ASR_TALKS, ADHAN_AT, ADHAN_LEN, FAJR_AT, FAJR_LEN, IQAMA_AT, IQAMA_LEN, EID_TAKBIRS } from './lines.js';

/** ناو، ژمارەی ڕکات، خوێندن بە دەنگ */
const KIND = { fajr: ['بەیانی', 2, true], dhuhr: ['نیوەڕۆ', 4, false], asr: ['عەسر', 4, false], maghrib: ['مەغریب', 3, true], isha: ['عیشا', 4, true], jumua: ['هەینی', 2, true], eid: ['جەژن', 2, true] };
const TAKBIRAT = 'الله أكبر الله أكبر، لا إله إلا الله، الله أكبر الله أكبر، ولله الحمد', AKBAR = 'الله أكبر';
export const pr = { on: null, phase: '', t: 0, i: 0, steps: [], pose: 'stand' };
let hooks = {}; export const setWorship = h => { hooks = h; };
const $ = id => document.getElementById(id);

export function startPrayer(key) {
  Object.assign(pr, { on: key, phase: 'call', t: 0, i: 0, pose: 'stand' }); hooks.pause(true); const eid = key === 'eid', shut = key === 'fajr' || eid, el = $('prayer'); playTrack(eid ? 'takbirat' : key === 'fajr' && hasTrack('adhanfajr') ? 'adhanfajr' : 'adhan', 0, eid); el.className = ''; el.hidden = false;
  el.innerHTML = `<p>${eid ? t('بەیانی جەژن: نوێژ و وتاری جەژن') : t('بانگی {x}', { x: t(KIND[key][0]) })}</p><p class="ar" id="adh" ${eid ? 'style="font-size:clamp(22px,7cqh,34px)"' : ''}>${eid ? TAKBIRAT : ADHAN[0]}</p><div class="btns"><button class="go" id="p-yes">${t(shut ? 'چوون بۆ مزگەوت' : 'داخستن و چوون بۆ مزگەوت')}</button><button class="go teal" id="p-quick">${t('نوێژ بکە و بیپەڕێنە')}</button><button class="flat" id="p-no">${t('ناچم')}</button></div>`;
  $('p-yes').onclick = accept; $('p-no').onclick = refuse; $('p-quick').onclick = quick;
}
const goPray = () => { if (!S.open) return; const l = line('pray', 's'); voice(l, 's', true, true, { show: d => ui.sub(t(l.text), d) }); };
function accept() { goPray(); pr.phase = 'go'; pr.t = 0; $('prayer').hidden = true; hooks.go(); hooks.pause(false); ui.hud(); goBar(); }
/** لە ڕێگای مزگەوتیشدا دەتوانرێت بپەڕێنرێت */
function goBar() { const el = $('prayer'); el.hidden = false; el.className = 'line'; el.innerHTML = `<button class="flat" id="p-quick">${t('نوێژ بکە و بیپەڕێنە')}</button>`; $('p-quick').onclick = quick; }
/** نوێژەکە دەکرێت، بەڵام دیمەنەکە دەپەڕێنرێت */
function quick() { const at = hooks.where(); goPray(); $('prayer').hidden = true; stopTrack(); hooks.go(); hooks.pause(true); pr.phase = 'skip'; hooks.fade(() => { hooks.pause(false); done(['fajr', 'eid'].includes(pr.on) ? null : at); }); }
/** نەچوون: بەرەکەت دادەبەزێت و موحتەسیب غەرامە دەسەنێت */
function refuse() {
  const k = pr.on; finish(); if (k === 'jumua') S.time += PRAYER_MINUTES; baraka(-7, 'نەچوویت بۆ نوێژ'); S.money -= PRAYER_FINE; S.today.fine += PRAYER_FINE; ui.hud(); if (S.open) amana(-2);
  ui.notice(k === 'jumua' ? 'jumua' : 'tijara', t(k === 'jumua' ? 'نەچوویت بۆ نوێژی هەینی. بازاڕ هەمووی داخرابوو و هیچ کارێک نەکرا، و موحتەسیب {x} غەرامەی لێ سەندیت.' : 'نەچوویت بۆ نوێژ. موحتەسیبی بازاڕ {x} غەرامەی لێ سەندیت.', { x: iqd(PRAYER_FINE) }));
}
function finish() { stopTrack(); pr.on = null; pr.phase = ''; $('prayer').hidden = true; W.imamOnMinbar?.(false); congregation(false); }

const put = (pose, sec, say, text, track, extra) => pr.steps.push({ pose, sec, say, text, track: track && hasTrack(track) ? track : null, ...extra });
/** یەک نوێژ دەخاتە ڕیزەوە. quran: ناوی دەنگی قورئان بەپێی ڕکات */
function rakats(n, { quran = () => null, quiet = 6, loud = 9, extra = [], fast = 1 } = {}) {
  for (let r = 1; r <= n; r++) {
    const q = quran(r), x = extra[r - 1] || 0, whole = x && hasTrack(q);        // لە جەژندا: تەکبیرەی دەستپێک یان هەستانەوە، ئینجا ٧ یان ٥ تەکبیرە
    if (x) put('stand', 2, 'takbir', AKBAR); if (!whole) for (let i = 0; i < x; i++) put('stand', 1.5, 'takbir', AKBAR);
    put('stand', (q ? loud : quiet) * fast, x ? '' : 'takbir', x && !whole ? '' : AKBAR, q, whole ? { clear: EID_TAKBIRS[r - 1] } : {});     // تۆماری جەژن خۆی تەکبیرەکانی تێدایە
    put('ruku', 3.6 * fast, 'takbir', AKBAR); put('stand', 2.6 * fast, 'tasmi', 'سمع الله لمن حمده'); put('sujud', 3.6 * fast, 'takbir', AKBAR); put('sit', 2.2 * fast, 'takbir', AKBAR); put('sujud', 3.6 * fast, 'takbir', AKBAR);
    if (r === n || (r === 2 && n > 2)) put('sit', (r === n ? 6 : 4) * fast, 'takbir', AKBAR);
  }
  put('sit', 2.3, 'taslim', 'السلام عليكم ورحمة الله'); put('sit', 2.3, 'taslim', 'السلام عليكم ورحمة الله');
}
/** وتار: ئەگەر دەنگی هەبێت بە درێژیی دەنگەکە، ئەگەر نا چەند چرکەیەک */
const talk = (tracks, text) => put('sit', 11, '', text, tracks.find(hasTrack), { khutba: true });
const rotate = (a, k) => a.map((_, i) => a[(k + i) % a.length]);

/** کاتێک یاریزان لە سەفدا دەوەستێت */
export function beginPrayer() {
  if (pr.phase !== 'go') return ui.toast(t('هێشتا کاتی نوێژ نەهاتووە')); const k = pr.on, [, n, loud] = KIND[k]; pr.steps = [];
  if (k === 'jumua') {                                                  // وتارەکان بە ڕیز، لەو شوێنەوەی لێی وەستاویت
    const all = khutbas(), n1 = all.find(q => q >= S.khutba.n) || all[0]; if (n1 && n1 !== S.khutba.n) S.khutba = { n: n1, at: 0 };
    talk(n1 ? ['khutba' + n1] : [], TEXTS.jumua.ar); Object.assign(pr.steps[0], n1 ? { friday: n1, from: S.khutba.at } : {});
  }
  if (k === 'eid') { rakats(n, { quran: r => 'eid' + r, extra: [7, 5] }); talk(rotate(EID_TALKS[feast()] || [], yearOf()), TAKBIRAT); }                         // وتاری جەژن دوای نوێژە
  else { if (hasTrack('iqama')) put('stand', 20, '', IQAMA[0], 'iqama', { iqama: true }); else put('stand', 2.4, 'iqama', 'قد قامت الصلاة');      // قامەتی تەواو، ئەگەر دەنگەکەی هەبێت
     rakats(n, { quran: r => (loud && r <= 2 ? k + r : null) }); }
  if (k === 'asr' && feast() === 'ramadan') talk(rotate(ASR_TALKS, cal().i).map(n => 'khutba' + n), TEXTS.qadr.ar);
  run();
}
function run() { stopTrack(); Object.assign(pr, { phase: 'pray', i: -1, t: 0 }); hooks.pause(false); hooks.pray(); step(); }
/** تەڕاویح: دوو دوو، ئینجا ویتر. ژمارەکە یاریزان هەڵیدەبژێرێت */
export function tarawih(n) { pr.on = 'tarawih'; pr.steps = []; for (let i = 0; i < n; i += 2) rakats(2, { quran: r => (r === 1 && i === 0 ? 'tarawih' + Math.min(6, cal().i + 1) : null), quiet: 4, loud: 6, fast: 0.72 }); rakats(3, { quiet: 4, fast: 0.72 }); run(); }
/** شەوی ئیعتیکاف */
export function itikaf() { pr.on = 'itikaf'; pr.steps = []; talk([], TEXTS.qadr.ar); rakats(2, { quran: r => (r === 1 ? 'qiyam' : null), loud: 10 }); run(); }
function step() {
  const old = pr.steps[pr.i]; if (old?.friday && old.track) { const f = trackInfo(), all = khutbas(), next = all.find(q => q > old.friday) || all[0]; S.khutba = f && !trackDone() && f.at > 20 && f.len - f.at > 20 ? { n: old.friday, at: Math.floor(f.at) } : { n: next, at: 0 }; save(); }
  const s = pr.steps[++pr.i], el = $('prayer'); if (!s) return done(); pr.t = 0; pr.pose = s.pose; if (s.say) voice(s.say, 'i', true); stopTrack(); s.wait = s.track && s.say && hasTrack('v601') ? 1.8 : 0; if (s.track && !s.wait) playTrack(s.track, s.from);      // تەکبیرەکە تەواو دەبێت، ئینجا خوێندن
  el.hidden = false; el.className = 'line'; const many = pr.on === 'tarawih';
  el.innerHTML = s.khutba && s.track ? player(s) : `<p class="ar">${s.text}</p><div class="skips">${s.khutba || many ? `<button class="flat" id="p-skip">${t(s.khutba ? 'کۆتایی وتار' : 'بەسە بۆ ئەمشەو')}</button>` : ''}${many ? '' : `<button class="flat" id="p-all">${t('پەڕاندن')}</button>`}</div>`; const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
  on('p-skip', s.khutba ? step : () => done()); on('p-all', () => { stopTrack(); hooks.fade(() => { if (pr.on) done(); }); }); on('p-back', () => seekTrack(-15)); on('p-fwd', () => seekTrack(15)); on('p-hold', () => { holdTrack(); $('p-hold').textContent = t(trackInfo().paused ? 'بەردەوامبوون' : 'وەستاندن'); });
}
const mmss = v => dig(`${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`);
const player = s => `<div class="sermon"><b>${s.friday ? `${t('وتاری هەینی')} ${num(s.friday)} · ${t(KHUTBA_SERIES)}` : t(pr.on === 'eid' ? 'وتاری جەژن' : 'وتاری دوای عەسر')}</b><i><i id="p-bar"></i></i><span id="p-time"></span><div><button class="flat" id="p-back">${num(15)} -</button><button class="flat" id="p-hold">${t('وەستاندن')}</button><button class="flat" id="p-fwd">${num(15)} +</button><button class="flat" id="p-skip">${t('کۆتایی وتار')}</button></div></div>`;
function showTime() { const f = trackInfo(), b = $('p-bar'); if (!f || !b) return; b.style.width = (f.len ? f.at / f.len * 100 : 0) + '%'; const x = `${mmss(f.at)} / ${f.len ? mmss(f.len) : '…'}`; if ($('p-time').textContent !== x) $('p-time').textContent = x; }
const MSG = { fajr: 'نوێژی بەیانیت لە کاتی خۆیدا کرد', tarawih: 'تەڕاویحت کرد', itikaf: 'شەوێک لە ئیعتیکافدا بوویت', eid: 'نوێژی جەژنت کرد' };
function done(back) {
  const k = pr.on; if (!k) return; finish(); me.pose = null; if (!['fajr', 'eid', 'itikaf'].includes(k)) S.time += PRAYER_MINUTES; if (k === 'fajr') S.time += 45; baraka({ jumua: 7, eid: 7, tarawih: 6, itikaf: 9 }[k] || 4, MSG[k] || 'دووکانت بۆ نوێژ داخست'); hooks.after(k, back); ui.toast(t('خوا قبووڵی بکات'), 'good'); ui.hud(); save();
  if (k === 'isha' && feast() === 'ramadan') ui.modal(`<h2>${t('نوێژی تەڕاویح')}</h2><p>${t('چەند ڕکات دەکەیت؟ دوای هەموویان ٣ ڕکات ویترە.')}</p><div class="btns"><button class="go" data-tarawih="8">${num(8)} ${t('ڕکات')}</button><button class="go" data-tarawih="20">${num(20)} ${t('ڕکات')}</button><button class="pale" data-resume>${t('ئەمشەو نا')}</button></div>`);
}
const POSE = { stand: [1.62, 0], ruku: [1.2, 0.85], sujud: [0.4, 0.95], sit: [0.95, 0.06] };
export function tickWorship(dt) {
  if (!pr.on) return; pr.t += dt;
  if (pr.phase === 'call' && pr.on !== 'eid') { const f = trackInfo(), dawn = pr.on === 'fajr' && (hasTrack('adhanfajr') || !hasTrack('adhan')), [text, when, len] = dawn ? [ADHAN_FAJR, FAJR_AT, FAJR_LEN] : [ADHAN, ADHAN_AT, ADHAN_LEN], at = f?.len ? f.at / f.len * len : 0, i = f && !trackDone() ? when.findLastIndex(x => at >= x) : Math.min(text.length - 1, Math.floor(pr.t / 2.8)); if (i !== pr.i) { pr.i = i; $('adh').textContent = text[i]; } }
  if (pr.phase === 'go') congregation(true, 'sit', dt);
  if (pr.phase === 'pray') { const s = pr.steps[pr.i]; congregation(pr.on !== 'itikaf', pr.pose, dt, !s.khutba); W.imamOnMinbar?.(!!s.khutba); me.pose = POSE[pr.pose]; me.cine = !s.khutba && pr.on !== 'itikaf'; if (s.khutba && s.track) showTime(); if (s.iqama) { const f = trackInfo(), x = IQAMA[Math.max(0, IQAMA_AT.findLastIndex(a => (f?.len ? f.at / f.len * IQAMA_LEN : 0) >= a))], e = $('prayer').firstElementChild; if (f && e && e.textContent !== x) e.textContent = x; } if (s.clear && pr.t > s.clear) { s.clear = 0; const e = $('prayer').querySelector('.ar'); if (e) e.textContent = ''; } if (s.wait) { if (pr.t > s.wait) { s.wait = 0; playTrack(s.track, s.from); } } else if (s.track ? trackDone() : pr.t > s.sec) step(); }
}
/** ئایا کاتی نوێژێک هاتووە؟ */
export function checkPrayer() {
  const p = PRAYERS[S.prayed]; if (!p || S.time < p[0]) return; S.prayed++; if (!S.open || S.time > p[0] + 45) return; const k = ['dhuhr', 'asr', 'maghrib', 'isha'][S.prayed - 1]; startPrayer(k === 'dhuhr' && isFriday() ? 'jumua' : k);
}
