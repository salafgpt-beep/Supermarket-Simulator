// ───────── دابەزاندن بۆ سەر شاشەی مۆبایل ─────────
import { t } from './i18n.js';
import { num } from './data.js';
import { soundFiles, savedSounds, fetchSounds } from './audio.js';

const ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
/** وێبگەڕی ناو ئەپەکانی تر (تێلیگرام، فەیسبووک، تیکتۆک…): لەوێوە ناتوانرێت دابەزێنرێت */
const inApp = /FBAN|FBAV|FB_IAB|Instagram|musical_ly|Bytedance|TikTok|Snapchat|Telegram|Viber|Line\/|; wv\)/i.test(ua) || !!window.TelegramWebviewProxy || (ios && !/Safari\//.test(ua) && !navigator.standalone);
export const installed = () => navigator.standalone === true || ['fullscreen', 'standalone', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches && !(m === 'fullscreen' && document.fullscreenElement));
const site = () => window === window.top && location.protocol.startsWith('http');
let offer = null, btn = null, busy = false, have = 0;
const total = () => soundFiles().length, label = () => { if (!btn) return; const done = installed(); btn.hidden = !site() || (done && (!total() || have >= total())); btn.textContent = t(done ? 'دابەزاندنی دەنگەکان' : 'دابەزاندن بۆ شاشە'); };
export function setupInstall(b) {
  btn = b; label(); setTimeout(() => savedSounds().then(n => { have = n; label(); }), 1500);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; label(); }); addEventListener('appinstalled', () => { offer = null; navigator.storage?.persist?.(); const m = document.querySelector('#modal .inst-ok'); if (m) m.textContent = t('دابەزی! ئێستا لە شاشەی مۆبایلەکەتەوە بیکەرەوە.'); });
}
export const relabel = label;
const SHARE = '<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>', PLUS = '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4zM12 8v8M8 12h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>', DOTS = '<svg viewBox="0 0 24 24"><path d="M12 5v.01M12 12v.01M12 19v.01" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>', APP = '<img src="icons/icon-192.png" alt="">';
const step = (n, ic, x) => `<li><i>${ic}</i><span>${x}</span></li>`, en = x => `<bdi dir="ltr">${x}</bdi>`;
/** ناوەڕۆکی پەنجەرەی دابەزاندن بەپێی مۆبایلەکە */
export function install() {
  const done = installed(), list = (...a) => `<ol class="steps">${a.map((q, i) => step(i + 1, ...q)).join('')}</ol>`; let h = '';
  if (done) h = `<p class="inst-ok">${t('یارییەکە لەسەر مۆبایلەکەت دابەزێنراوە.')}</p>`;
  else if (inApp) h = `<p>${t('لەناو ئەم ئەپەدا دابەزاندن ناکرێت. بەستەرەکە لە {x} بکەرەوە، ئینجا دایبەزێنە.', { x: en(ios ? 'Safari' : 'Chrome') })}</p>${android ? `<button class="go wide" data-inst="chrome">${t('کردنەوە لە {x}', { x: en('Chrome') })}</button>` : ''}<button class="${android ? 'pale' : 'go'} wide" data-inst="copy">${t('کۆپیکردنی بەستەر')}</button>`;
  else if (offer) h = `<p class="inst-ok">${t('یارییەکە وەک ئەپێک دەچێتە سەر شاشەی مۆبایلەکەت، و بەبێ ئینتەرنێتیش کاردەکات.')}</p><button class="go wide" data-inst="go">${t('دابەزاندن')}</button>`;
  else if (ios) h = `${list([SHARE, t('لە {a} دەست لە {b} بدە. ئەگەر نەتبینی، سەرەتا سێ خاڵەکە دابگرە.', { a: en('Safari'), b: en('Share') })], [PLUS, t('بەرەو خوارەوە بڕۆ و {x} هەڵبژێرە.', { x: en('Add to Home Screen') })], [APP, t('دەست لە {x} بدە، ئینجا لە شاشەکەتەوە یارییەکە بکەرەوە.', { x: en('Add') })])}<p class="soft">${t('پێش دەستپێکردنی یاری دایبەزێنە، چونکە لە ئایفۆن یارییە پاشەکەوتکراوەکەی ناو وێبگەڕ ناچێتە ناو ئەپەکە.')}</p>`;
  else h = list([DOTS, t('لە {a} دەست لە سێ خاڵەکە بدە.', { a: en('Chrome') })], [PLUS, t('{x} هەڵبژێرە.', { x: `${en('Install app')} / ${en('Add to Home screen')}` })], [APP, t('لە شاشەکەتەوە یارییەکە بکەرەوە.')]);
  const n = total(), snd = n && !inApp && (done || !ios) ? `<div class="snd"><p>${t('دەنگەکان خۆیان لە کاتی یاریدا دادەبەزن. ئەگەر دەتەوێت بەبێ ئینتەرنێت هەموویان ببیستیت، ئێستا دایانبەزێنە.')} (${num(88)} MB)</p><button class="pale wide" data-inst="sound" ${busy || have >= n ? 'disabled' : ''}>${have >= n ? t('هەموو دەنگەکان دابەزێنراون') : t('دابەزاندنی دەنگەکان')}</button></div>` : '';
  return `<h2>${t('دابەزاندن بۆ سەر شاشە')}</h2>${h}${snd}<button class="${(offer || inApp) && !done ? 'pale' : 'go'} wide" data-inst="close">${t('باشە')}</button>`;
}
export async function instClick(k, el, close) {
  if (k === 'close') return close();
  if (k === 'go' && offer) { const o = offer; offer = null; o.prompt(); const r = await o.userChoice; if (r.outcome !== 'accepted') { offer = null; } return close(); }
  if (k === 'chrome') { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`; return; }
  if (k === 'copy') { const u = location.origin + location.pathname; try { await navigator.clipboard.writeText(u); } catch { const i = document.createElement('input'); i.value = u; document.body.append(i); i.select(); document.execCommand('copy'); i.remove(); } el.textContent = t('کۆپی کرا'); return; }
  if (k === 'sound' && !busy) { busy = true; el.disabled = true; navigator.storage?.persist?.(); const r = await fetchSounds((a, n) => { el.textContent = `${num(a)} / ${num(n)}`; }).catch(() => ({ bad: 1 })); busy = false; have = await savedSounds(); el.disabled = have >= total(); el.textContent = t(r.bad ? 'هەندێکیان دانەبەزین. دووبارە هەوڵ بدەرەوە.' : 'هەموو دەنگەکان دابەزێنراون'); label(); }
}
