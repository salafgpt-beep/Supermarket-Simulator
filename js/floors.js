// ───────── نهۆمەکان: هەر نهۆمێک بەرزی، سنووری ڕۆیشتن و شتە دەستلێدراوەکانی خۆی هەیە ─────────
import { me, ext } from './player.js';
/** ١: سەرەوەی دووکان، ٢: سەرەوەی ماڵ، ٣: سەربانی ماڵ. {y, can, hits, show} */
export const LV = {};
ext.up = (x, z) => !!LV[me.fl]?.can(x, z);
export const floorHits = () => LV[me.fl]?.hits() || [];
/** چوون بۆ نهۆمێک؛ ٠ واتە زەوی */
export function setFloor(k) { const old = LV[me.fl]; me.fl = k; if (LV[k]) me.fy = LV[k].y; me.path = null; if (old !== LV[k]) old?.show?.(false); LV[k]?.show?.(true); }
export const leaveUp = () => { if (me.fl) setFloor(0); };
