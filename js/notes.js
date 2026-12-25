// ───────── پارە و پسوولە: وێنەی دراوەکان لە img/notes ─────────
import { NOTES, NOTE_COLORS, byId, num, iqd, dec, clock } from './data.js';
import { S, dateText } from './state.js';
import { t } from './i18n.js';

/** وێنەی هەر دراوێک: canvas بۆ 3D و url بۆ شاشە (بچووککراوە و نووسینی «تەنها بۆ یاری»ی لەسەرە) */
export const note = {};
export async function buildNotes() {
  await Promise.all(NOTES.map(async v => {
    const url = `img/notes/${v}.jpg`, c = document.createElement('canvas'), g = c.getContext('2d'), i = new Image(); c.width = 340; c.height = 152; i.src = url;
    try { await i.decode(); g.drawImage(i, 0, 0, 340, 152); } catch { g.fillStyle = NOTE_COLORS[v]; g.fillRect(0, 0, 340, 152); g.fillStyle = '#fff'; g.font = "64px 'Rudaw'"; g.textAlign = 'center'; g.fillText(num(v), 170, 96); }
    note[v] = { c, url: c.toDataURL('image/jpeg', 0.9) };
  }));
  const st = document.createElement('style'); st.textContent = NOTES.map(v => `.n${v}{background-image:url(${note[v].url})!important}`).join(''); document.head.append(st);
}

// ───── پسوولەی چاپکراو ─────
let hideT = 0;
/** items: [{id,n,price,kg}] */
export function receipt(items, total, cut, paid, back, card) {
  const e = document.getElementById('slip'); if (!e) return; const g = {}; for (const i of items) { const k = i.kg ? i.id + Math.random() : i.id; const q = g[k] ??= { ...i, n: 0, sum: 0 }; q.n += i.kg ? 1 : i.n || 1; q.sum += i.price; } const rows = Object.values(g), no = num((S.rcpt = (S.rcpt || 0) + 1));
  e.innerHTML = `<div><b>${S.name.replace(/[<&]/g, '')}</b><small>${t('ڕۆژی')} ${num(S.day)} · ${t(dateText())} · ${clock(S.time)}<br>${t('پسوولەی ژمارە {x}', { x: no })}</small><ul>${rows.slice(0, 7).map(r => `<li><span>${t(byId[r.id].name)}${r.kg ? ` ${dec(r.kg)} ${t('کیلۆ')}` : r.n > 1 ? ` ×${num(r.n)}` : ''}</span><i>${num(r.sum)}</i></li>`).join('')}${rows.length > 7 ? '<li><span>…</span></li>' : ''}</ul>${cut ? `<p><span>${t('داشکاندن')}</span><i>${num(cut)}-</i></p>` : ''}<p class="t"><span>${t('کۆی گشتی')}</span><i>${iqd(Math.max(0, total - cut))}</i></p>${card ? `<p><span>${t('بە کارت')}</span></p>` : paid ? `<p><span>${t('کڕیار داویەتی')}</span><i>${num(paid)}</i></p><p><span>${t('باقی')}</span><i>${num(back)}</i></p>` : ''}<em></em></div>`;
  e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(hideT); hideT = setTimeout(() => { e.className = ''; }, 4200);
}
