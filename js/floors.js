// ───────── نهۆمەکان: هەر نهۆمێک بەرزی، سنووری ڕۆیشتن و شتە دەستلێدراوەکانی خۆی هەیە ─────────
import { me, ext } from './player.js';
/** ١: سەرەوەی دووکان، ٢: سەرەوەی ماڵ، ٣: سەربانی ماڵ. {y, can, hits, show} */
export const LV = {};
ext.up = (x, z) => !!LV[me.fl]?.can(x, z);
export const floorHits = () => LV[me.fl]?.hits() || [];
/** چوون بۆ نهۆمێک؛ ٠ واتە زەوی */
export function setFloor(k) { const old = LV[me.fl]; me.fl = k; if (LV[k]) me.fy = LV[k].y; me.path = null; if (old !== LV[k]) old?.show?.(false); LV[k]?.show?.(true); }
export const leaveUp = () => { if (me.fl) setFloor(0); };

/** پەیوەندیی نێوان نهۆمەکان: ناو ← {fl, to: () => شوێن, label, ok: () => ڕیگر} */
export const LINKS = {};
export const linkLabel = r => LINKS[r]?.label || '';
/** شوێنێکی داخراو: تەنها هۆکارەکە دەڵێت. سەرکەوتن خۆی بە پێیە */
export function climbTo(r, blocked) { const no = LINKS[r]?.ok?.(); if (no) blocked(no); }

// ───── پلیکانەکان: یاریزان خۆی بە پێ سەردەکەوێت و دادەبەزێت ─────
/** ناو ← {a خوارەوە, b سەرەوە, y0, y1, k: (x, z) → ٠..١ یان −١} */
export const RAMPS = {};
export const rampY = (x, z) => { for (const n in RAMPS) { const r = RAMPS[n]; if (r && !r.a) { const k = r.k(x, z); if (k > 0) return k * (r.y1 - r.y0); } } return 0; };
/** لە نیوەی پلیکانەکەدا نهۆمەکە دەگۆڕێت، بێ ئەوەی هیچ شتێک بپچڕێت */
export function tickRamps() {
  let on = 0; for (const n in RAMPS) {
    const r = RAMPS[n]; if (!r || (me.fl || 0) !== r.a && me.fl !== r.b) continue; const k = r.k(me.x, me.z); if (k < 0) continue; const H = r.y1 - r.y0, P = me.path;
    if ((me.fl || 0) === r.a && k > 0.5) { setFloor(r.b); if (!r.a) me.dip = (me.dip || 0) - k * H; me.path = P; } else if (me.fl === r.b && k < 0.46) { setFloor(r.a); if (!r.a) me.dip = (me.dip || 0) + k * H; me.path = P; }
    if (me.fl) { me.fy = r.y0 + k * H; on = 1; }
  }
  if (!on && me.fl && LV[me.fl]?.ramp) me.fy = LV[me.fl].y;
}
