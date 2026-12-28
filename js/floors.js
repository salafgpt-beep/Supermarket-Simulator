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
export function climbTo(r, fade, cut, blocked) { const L = LINKS[r]; if (!L) return; const no = L.ok?.(); if (no) return blocked(no); fade(() => { setFloor(L.fl); Object.assign(me, L.to()); cut(); L.after?.(); }); }
