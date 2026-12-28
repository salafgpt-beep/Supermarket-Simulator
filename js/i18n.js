// ───────── نووسینەکان: یارییەکە تەنها بە کوردیی سۆرانییە ─────────
const from = new Map();
/** نووسینی بنەڕەت (بێ ژمارە) ی دەقێک کە t دروستی کردووە */
export const origin = s => from.get(s) ?? s;
export function t(s, v) {
  if (!v) return s; let x = s; for (const k in v) x = x.replaceAll(`{${k}}`, v[k]);
  if (from.size > 800) from.clear(); from.set(x, from.get(s) ?? s); return x;
}
