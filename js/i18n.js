// ───────── زمان: سۆرانی (بنەڕەت) و بادینی ─────────
// دەقی سۆرانی خۆی کلیلە. بۆ ڕاستکردنەوەی بادینی تەنها kmr.js بگۆڕە.
import { S } from './state.js';
import { KMR } from './kmr.js';

const from = new Map();
/** نووسینی بنەڕەت (سۆرانی، بێ ژمارە) ی دەقێک کە t دروستی کردووە */
export const origin = s => from.get(s) ?? s;
export function t(s, v) {
  let x = S.lang === 'kmr' ? KMR[s] ?? s : s;
  if (v) for (const k in v) x = x.replaceAll(`{${k}}`, v[k]);
  if (v || x !== s) { if (from.size > 800) from.clear(); from.set(x, from.get(s) ?? s); } return x;
}
