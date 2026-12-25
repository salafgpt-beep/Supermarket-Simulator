// ───────── نەخشەی بچووک و ئاگادارییەکانی سەر شاشە ─────────
import { PRAYERS, num } from './data.js';
import { S } from './state.js';
import { t } from './i18n.js';
import { W } from './world.js';
import { me } from './player.js';
import { site } from './town.js';
import { STOP } from './town.js';
import { customers } from './customers.js';
import { lows } from './tools.js';

const $ = id => document.getElementById(id); let T = 0, g = null, base = null, key = '', D = null;
/** district: زەوی و بیناکانی گەڕەکی نوێ */
export const setMapExtra = f => { D = f; };
const K = 5, X0 = -116, Z0 = -26, WW = 192, HH = 96;      // پیکسڵ بۆ هەر مەترێک
/** زەمینەی نەخشەکە جارێک دەکێشرێت */
function paint() {
  const c = document.createElement('canvas'); c.width = WW * K; c.height = HH * K; const x = c.getContext('2d'), r = (a, b, e, f, col) => { x.fillStyle = col; x.fillRect((a - X0) * K, (e - Z0) * K, (b - a) * K, (f - e) * K); };
  r(X0, X0 + WW, Z0, Z0 + HH, '#7f9f5a'); r(-75, 75, 0, 5.2, '#e8dabd'); r(-75, 75, 13.1, 18, '#ded0b2'); r(-75, 75, 5.2, 13.1, '#6d7076'); for (let i = -74; i < 74; i += 5) r(i, i + 2.4, 9, 9.4, '#efe6d0'); for (const [a, w, h] of [[-24, 9], [-15.5, 7.4], [-7.2, 8], [2, 7], [10.6, 7], [18.4, 8], [27, 8], [-43, 19], [46, 11], [61, 17]]) r(a - w / 2, a + w / 2, 15.6, 22, '#b89a6b'); D?.paint(r);
  for (const z of W.zones) r(z[0], z[1], Math.max(z[2], -25), z[3], '#f2e3c0'); for (const q of W.colliders) if (q.z0 > -26) r(q.x0, q.x1, q.z0, Math.max(q.z1, q.z0 + 0.25), '#7d5a38'); return c;
}
const PIN = () => [[0, -W.D / 2, '#a3242f'], [W.home.x, -2.5, '#dd8a2c'], [W.mosque.x, -4, '#1f7a72'], [W.friend?.in ?? 0, -2, '#7a5aa0'], [STOP.x, STOP.z, '#2f66a8'], ...(S.shop2 ? [[site('shop2').x, -3, '#a3242f']] : []), ...(D?.pins() || [])];
export function tickHud(dt, on, playing) {
  if ((T -= dt) > 0) return; T = 0.12; const e = $('map'); e.hidden = !on || S.map === 0; if (!e.hidden) map(e); if (on) facts();
}
function map(e) {
  if (!g) { g = e.getContext('2d'); } const k = [W.hw, W.colliders.length, W.zones.length, D?.key?.()].join(); if (k !== key) { key = k; base = paint(); } const w = e.width, h = e.height, z = 1.25; g.fillStyle = '#7f9f5a'; g.fillRect(0, 0, w, h); g.drawImage(base, (me.x - X0) * K - w / 2 / z, (me.z - Z0) * K - h / 2 / z, w / z, h / z, 0, 0, w, h);
  const P = (x, y) => [w / 2 + (x - me.x) * K * z, h / 2 + (y - me.z) * K * z], dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); }; for (const c of customers) if (Math.abs(c.x - me.x) < 20) dot(...P(c.x, c.z), 4, '#ffffff');
  for (const [x, y, c, big] of PIN()) { let [a, b] = P(x, y); const o = a < 9 || a > w - 9 || b < 9 || b > h - 9; a = Math.max(9, Math.min(w - 9, a)); b = Math.max(9, Math.min(h - 9, b)); dot(a, b, (big ? 10 : o ? 6 : 8) + 2, '#fff8e4'); dot(a, b, big ? 10 : o ? 6 : 8, c); }
  g.save(); g.translate(w / 2, h / 2); g.rotate(-(me.ride ? me.ride.r - Math.PI : me.yaw)); g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fillStyle = '#ffd24a'; g.strokeStyle = '#1c2230'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore();
}
const icon = n => `<svg viewBox="0 0 24 24"><use href="#i-${n}"/></svg>`; let fk = '';
/** کڕیارەکانی ناو دووکان، کاڵای کەمبوو، ماوەی بانگ */
function facts() {
  const inn = customers.filter(c => c.z < -0.3 && !['guest', 'collector'].includes(c.state)).length, lw = lows().length, p = PRAYERS.find(q => q[0] > S.time), m = p ? Math.round(p[0] - S.time) : 0, tx = !p ? '' : m >= 60 ? t('{x} کاتژمێر', { x: num(Math.round(m / 30) / 2) }) : t('{x} خولەک', { x: num(Math.max(1, Math.round(m / 5) * 5)) }), k = [inn, lw, tx, p?.[1], S.lang].join(); if (k === fk) return; fk = k;
  $('facts').innerHTML = `<span title="${t('کڕیار لە دووکان')}">${icon('staff')}${num(inn)}</span>${lw ? `<span class="low">${icon('buy')}${num(lw)}</span>` : ''}${p ? `<span>${icon('minaret')}${t(p[1])} ${tx}</span>` : ''}`;
}
