// ───────── بانکی ئیسلامی: قەرزی حەسەن بێ هیچ زیادەیەک، بێ کرێ و بێ سزای دواکەوتن ─────────
// S.loan: {sum, left, inst, due, n, from}
import { WEEK, S, save, level, addDayHook } from './state.js';
import { num, iqd } from './data.js';
import { t } from './i18n.js';
import { amana, baraka } from './faith.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';
import { sms } from './phone.js';

const EVERY = 5, SUMS = [100000, 250000, 500000, 1000000, 2000000, 5000000], TERMS = [4, 8, 12]; let sum = 0, term = 8;
/** سنووری قەرز بەپێی ئاست و ئەمانەت */
export const limit = () => Math.min(5000000, 250000 + (level() - 1) * 500000) * (S.amana < 40 ? 0.5 : 1);
const part = (s, n) => Math.ceil(s / n / 250) * 250;
export function bankPage() {
  if (WEEK) return `<p>${t('لە تەحەدای هەفتانەدا کار ناکات.')}</p>`; const L = S.loan, top = limit(), free = t('بێ زیادە');
  if (L) { const paid = L.sum - L.left, now = Math.min(L.left, L.inst);
    return `<div class="bank"><div class="card"><small>${t('ماوەی قەرزەکەت')}</small><b>${iqd(L.left)}</b><i><u style="width:${paid / L.sum * 100}%"></u></i><p>${t('وەرتگرت')}: ${iqd(L.sum)} · ${t('داوتەتەوە')}: ${iqd(paid)}</p><em>${free}</em></div>
      <div><h3>${t('قیستی داهاتوو')}</h3><p>${iqd(now)} · ${L.due <= S.day ? t('ئەمڕۆ، لە کۆتایی ڕۆژدا') : t('دوای {x} ڕۆژ', { x: num(L.due - S.day) })}</p><p>${t('قیستەکە خۆی دەدرێت. ئەگەر پارەت پێ نەبوو، دوادەخرێت و هیچی لەسەر زیاد نابێت.')}</p><div class="btns"><button class="go" data-bank="pay" data-n="${now}" ${S.money < now ? 'disabled' : ''}>${t('دانی قیستێک')}</button><button class="pale" data-bank="pay" data-n="${L.left}" ${S.money < L.left ? 'disabled' : ''}>${t('دانەوەی هەمووی')}</button></div>${ui.quote('riba')}</div></div>`; }
  const ok = SUMS.filter(v => v <= top); if (!ok.includes(sum)) sum = ok.at(-1) || 0; const inst = part(sum, term);
  return `<div class="bank"><div><h3>${t('چەندت پێویستە؟')}</h3><div class="pick">${SUMS.map(v => `<button data-bank="sum" data-n="${v}" aria-pressed="${v === sum}" ${v > top ? 'disabled' : ''}>${num(v)}</button>`).join('')}</div><p>${t('سنوورت ئێستا: {x}. لەگەڵ ئاست و ئەمانەتت زیاد دەبێت.', { x: iqd(top) })}</p><h3>${t('بە چەند قیست دەیدەیتەوە؟')}</h3><div class="pick">${TERMS.map(n => `<button data-bank="term" data-n="${n}" aria-pressed="${n === term}">${t('{x} قیست', { x: num(n) })}</button>`).join('')}</div></div>
    <div class="deal"><h3>${t('گرێبەستی قەرزی حەسەن')}</h3><table><tr><td>${t('وەردەگریت')}</td><td>${iqd(sum)}</td></tr><tr><td>${t('هەر {x} ڕۆژ جارێک', { x: num(EVERY) })}</td><td>${iqd(inst)}</td></tr><tr><td>${t('زیادە')}</td><td>${num(0)}</td></tr><tr class="all"><td>${t('کۆی دانەوە')}</td><td>${iqd(sum)}</td></tr></table><button class="go" data-bank="take" ${sum ? '' : 'disabled'}>${t('گرێبەستەکە واژۆ بکە')}</button>${ui.quote('riba')}</div></div>`;
}
function settle(v) {
  const L = S.loan; v = Math.min(v, L.left); S.money -= v; L.left -= v; if (L.left > 0) { L.due = Math.max(S.day, L.due) + EVERY; return false; }
  S.loan = null; S.loans = (S.loans || 0) + 1; amana(4, 'قەرزەکەت بە تەواوی دایەوە'); baraka(3); return true;
}
export function bankAct(v, d) {
  const n = +d.n; if (WEEK) return; if (v === 'sum') sum = n; else if (v === 'term') term = n;
  else if (v === 'take') { if (S.loan || !sum || sum > limit()) return; S.loan = { sum, left: sum, inst: part(sum, term), due: S.day + EVERY, n: term, from: S.day }; S.money += sum; sfx.drawer(); sms(t('بانکی ئیسلامی: {x} خرایە سەر باڵانسەکەت، بەبێ هیچ زیادەیەک', { x: iqd(sum) })); }
  else if (v === 'pay') { if (!S.loan || S.money < Math.min(n, S.loan.left)) return; sfx.drawer(); const all = settle(n); ui.toast(t(all ? 'قەرزەکەت بە تەواوی دایەوە. خوا بەرەکەت بکات' : 'قیستەکە درا'), 'good'); }
  save(); ui.hud(); ui.pc();
}
addDayHook(() => {
  const L = S.loan; if (WEEK || !L || S.day < L.due) return; const v = Math.min(L.left, L.inst);
  if (S.money >= v) { const all = settle(v); sms(t(all ? 'بانکی ئیسلامی: قەرزەکەت تەواو بوو. سوپاس بۆ ئەمانەتداریت' : 'بانکی ئیسلامی: قیستی {x} درا. ماوە: {y}', { x: iqd(v), y: iqd(S.loan?.left || 0) })); }
  else { L.due = S.day + EVERY; sms(t('بانکی ئیسلامی: قیستەکەت {x} ڕۆژ دواخرا، بەبێ هیچ زیادەیەک', { x: num(EVERY) })); }
});
