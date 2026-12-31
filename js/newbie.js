// ───────── یاریزانی نوێ: هەنگاوەکان، بارەی یەکەم و کرانەوەی بەش بە بەش ─────────
import { S, save, level, addDayHook, WEEK, WHITE, costNow } from './state.js';
import { byId, iqd, num } from './data.js';
import { t } from './i18n.js';
import { ui } from './ui.js';
import { A } from './assets.js';
import { me } from './player.js';

const live = () => !!(WEEK || WHITE || S.week);
/** هێشتا فێر دەبێت */
export const learning = () => !live() && S.step < 5;
/** ڕۆژی کرانەوەی هەر بەشێکی دەفتەر */
const OPENS = { buy: 1, price: 1, goal: 1, report: 2, staff: 2, grow: 2, home: 2, look: 3, debt: 3, story: 3, car: 4, animal: 4, city: 4, send: 5, white: 5, memo: 6, bank: 6, empire: 7 };
export const tabOpen = k => live() || S.allTabs || S.tester || !OPENS[k] || S.day >= OPENS[k] || (S.step >= 5 && level() >= 4) || (k === 'grow' && S.step >= 5 && S.money >= 160000);
export const moreTabs = () => Object.keys(OPENS).filter(k => !tabOpen(k)).length;
export const showAll = () => { S.allTabs = 1; save(); };
/** کاڵاکانی بارەی یەکەم: شەش کارتۆنی هەرزان کە لەسەر ڕەفە و لە ساردکەرەوە جێیان دەبێتەوە */
const FIRST = ['water', 'yogurt', 'chips', 'sugar', 'biscuit', 'indomie'];
const firstList = () => FIRST.filter(id => byId[id] && byId[id].level <= 1);
export const canStart = () => !live() && S.day === 1 && !S.history.length && !S.pending.length && !S.boxes.length && S.step === 0;
export function starter() {
  if (!canStart()) return ''; const L = firstList(), v = L.reduce((a, id) => a + costNow(byId[id]) * byId[id].box, 0);
  return `<div class="first"><div><h3>${t('بارەی یەکەمت ئامادەیە')}</h3><p>${t('{x} کارتۆن کە بۆ دەستپێکردن بەسن. دوایی خۆت هەرچیت ویست هەڵیدەبژێریت.', { x: num(L.length) })}</p><button class="go" data-first>${t('بیکڕە')} · ${iqd(Math.round(v))}</button></div><span>${L.map(id => `<img src="${A.thumb[id]}" alt="${t(byId[id].name)}">`).join('')}</span></div>`;
}
export const starterCart = () => Object.fromEntries(firstList().map(id => [id, 1]));
/** تیری لای شاشە: کاتێک شوێنی هەنگاوەکە لە پشتەوە یان لاتەنیشتە */
let el = null, was = '';
export function tickLead(at, on) {
  let k = ''; if (on && at) { const d = Math.atan2(-(at.x - me.x), -(at.z - me.z)) - me.yaw, a = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(a) > 0.62 && Math.hypot(at.x - me.x, at.z - me.z) > 0.8) k = a > 0 ? 'l' : 'r'; }
  if (k === was) return; was = k; if (!el) { el = document.createElement('div'); el.id = 'lead'; el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 3l9 9-9 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></svg>'; document.getElementById('goal').after(el); } el.className = k;
}
/** بەیانی: چی نوێ کراوەتەوە */
export function openedToday() { if (live() || S.allTabs || S.tester || S.step < 5 || level() >= 4) return []; return Object.keys(OPENS).filter(k => OPENS[k] === S.day && S.day > 1); }
