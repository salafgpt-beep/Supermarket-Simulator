// ───────── خەیاتیی جلی کوردی: جل، پشتێن، سەرپۆش و پێڵاو بۆ یاریزان ─────────
import { S, save } from './state.js';
import { iqd } from './data.js';
import { person, animate, dressMe, applyCut, myLook, WEAR, DFN, wearing } from './people.js';
import { openStage, closeStage, title, look, put, flat, $, A, T, THREE, part, merge, at, box, cyl, ball, soft, tint, kilimTexture, mesh, kit, t } from './stage.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';

const PI = Math.PI; let hooks = {}; export const setTailorHooks = h => { hooks = h; };
const TABS = { suit: 'جل', sash: 'پشتێن', hat: 'سەرپۆش', shoe: 'پێڵاو' };
const ORDER = 10000, dyed = i => WEAR.suit[i][3].cut === 'dfn', key = (k, i, sel) => k + i + (k === 'suit' && dyed(i) ? sel.col : '');
const own = (k, i, sel) => !WEAR[k][i][1] || !!S.wear?.own?.[key(k, i, sel)];
const made = col => !DFN.some(c => c[1] === col);                         // ڕەنگی داواکاری
const price = (k, i, sel) => WEAR[k][i][1] + (k === 'suit' && dyed(i) && made(sel.col) ? ORDER : 0);
/** هەندێک جل پشتێن و سەرپۆشی خۆی لەگەڵدایە */
const inSet = (sel, k, i) => WEAR.suit[sel.suit][4]?.[k] === i;
export function goTailor() { hooks.fade(() => { hooks.play(); hooks.mode('stage'); scene(); }); }

function room() {
  flat(8, 7, T.tileOut, '#efe4cf', 0, 0, 0); put(mesh(merge([tint(at(box(8, 3.4, 0.1), 0, 1.7, -2.2), '#f1e7d4'), tint(at(box(0.1, 3.4, 6), -3.6, 1.7, 0), '#e9ddc6'), tint(at(box(0.1, 3.4, 6), 3.6, 1.7, 0), '#e9ddc6')]), T.plasterOut, false)); const K = kit(), q = (g, c) => K.p(g, c), b = (w, h, d, x, y, z, c) => K.q(w, h, d, x, y, z, c);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.9).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: kilimTexture(6, 4), roughness: 0.96 })); m.receiveShadow = true; put(m, 0, 0.012, 0.1); } q(at(cyl(0.62, 0.68, 0.1, 30), 0, 0.05, 0), '#a8743f'); q(at(cyl(0.56, 0.56, 0.012, 30), 0, 0.104, 0), '#c99a5e');
  // ڕەفەی قوماش
  const C = ['#5a6b4a', '#7a6a52', '#3f4f6b', '#8a7a5a', '#4a4a52', '#6b3f3a', '#a88f5c', '#2d7a72']; for (const x of [-3.3, -1.25, 0.8]) K.w(0.08, 2.5, 0.42, x, 1.25, -1.93); K.w(4.2, 0.09, 0.5, -1.25, 2.52, -1.93); for (let r = 0; r < 4; r++) { K.w(4.1, 0.05, 0.42, -1.25, 0.3 + r * 0.56, -1.93, '#b98550'); for (let i = 0; i < 10; i++) { const x = -3.05 + i * 0.4; if (r === 3) { q(at(cyl(0.075, 0.075, 0.34, 12).rotateX(PI / 2), x, 0.42 + r * 0.56, -1.9), C[(i * 3) % 8]); continue; } for (let k = 0; k < 3; k++) q(at(soft(0.33, 0.1, 0.34, 0.035), x, 0.385 + r * 0.56 + k * 0.105, -1.9), C[(i + k * 3 + r * 2) % 8]); } }
  // جلی هەڵواسراو
  b(1.9, 0.035, 0.035, 2.3, 2.15, -1.85, '#8d9296'); for (const e of [1.36, 3.24]) b(0.04, 2.15, 0.04, e, 1.07, -1.85, '#8d9296'); for (let i = 0; i < 8; i++) { const x = 1.52 + i * 0.22; q(at(soft(0.1, 0.78, 0.46, 0.04), x, 1.68, -1.85), C[(i * 3 + 1) % 8]); q(at(soft(0.09, 0.72, 0.36, 0.03), x, 0.95, -1.85), C[(i * 3 + 1) % 8]); b(0.11, 0.1, 0.42, x, 1.33, -1.85, ['#b5472c', '#2d7a72', '#d9a441'][i % 3]); }
  // مەکینەی دروومان
  K.w(1.3, 0.07, 0.6, -2.7, 0.8, -0.5, '#c08a52'); for (const x of [-3.25, -2.15]) K.w(0.07, 0.78, 0.5, x, 0.39, -0.5, '#7a4c26'); q(at(soft(0.52, 0.09, 0.2, 0.03), -2.7, 0.88, -0.5), '#23262b'); q(at(soft(0.13, 0.34, 0.16, 0.03), -2.5, 1.06, -0.5), '#23262b'); q(at(soft(0.46, 0.12, 0.14, 0.03), -2.7, 1.2, -0.5), '#23262b'); q(at(cyl(0.015, 0.015, 0.22, 6), -2.89, 1.05, -0.5), '#c9cdd0'); q(at(cyl(0.1, 0.1, 0.03, 18).rotateZ(PI / 2), -2.41, 1.12, -0.5), '#d2a347'); q(at(cyl(0.03, 0.04, 0.1, 10), -2.66, 1.31, -0.5), '#b3202e'); b(0.4, 0.02, 0.4, -2.95, 0.85, -0.42, '#5a6b4a');
  // ئاوێنەی باڵا
  { const X = 1.02, Z = -1.72; K.w(0.86, 2.2, 0.07, X, 1.12, Z, '#6b421f'); b(0.7, 2.02, 0.08, X, 1.12, Z + 0.005, '#c3dbe6'); b(0.16, 1.7, 0.082, X - 0.16, 1.15, Z + 0.006, '#d5e7ee'); } b(8, 0.06, 6, 0, 3.35, 0, '#f7f0e2'); for (const x of [-1.6, 1.6]) b(1.3, 0.05, 0.2, x, 3.3, 0, '#fffdf2');
  const g = new THREE.Group(); K.into(g); put(g);
}
function scene() {
  const s = openStage({ hour: 11 * 60 }); room(); const me = person('me'), man = person('elders'); for (const o of [me, man]) { if (o.basket) o.basket.visible = false; o.umbrella = false; s.g.add(o.g); }
  const tape = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 5, 22, 4.4).rotateX(PI / 2 - 0.35).rotateY(2.5), new THREE.MeshStandardMaterial({ color: '#f0c93e', roughness: 0.7 })); man.bones.chest.add(tape); tape.position.set(0, 0.24, 0.02);
  const sel = { ...wearing() }; let tab = 'suit', a = 0, turn = 0, busy = 0, drag = null; const e = $('stage'); e.classList.add('fit'); title(t('خەیاتیی جلی کوردی')); const p = document.createElement('div'); p.className = 'wear'; e.append(p);
  const cost = () => Object.keys(TABS).reduce((n, k) => n + (own(k, sel[k], sel) || inSet(sel, k, sel[k]) ? 0 : price(k, sel[k], sel)), 0), show = () => { const l = myLook(); dressMe({ ...l, hat: WEAR.hat[sel.hat][2], wear: sel }); };
  const draw = () => { const c = cost(), y = p.querySelector('.ls')?.scrollTop || 0; p.innerHTML = `<nav>${Object.entries(TABS).map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === tab}">${t(n)}</button>`).join('')}</nav><div class="ls">${WEAR[tab].map(([n, v, col], i) => `<button data-i="${i}" aria-pressed="${sel[tab] === i}"><i style="background:${tab === 'suit' && dyed(i) ? sel.col : tab === 'hat' ? { jamana: 'repeating-conic-gradient(#26262d 0 25%,#f4ecd8 0 50%) 50%/9px 9px', red: 'repeating-conic-gradient(#b3202e 0 25%,#fff4ea 0 50%) 50%/9px 9px', cap: '#fffaf0', none: '#d8a07a', kefi: 'linear-gradient(125deg,#0000 38%,#fff 38% 44%,#77777d 44% 58%,#fff 58% 64%,#0000 64%),repeating-conic-gradient(#1b1b20 0 25%,#fff 0 50%) 50%/8px 8px' }[col] : col}"></i><b>${t(n)}</b><small>${own(tab, i, sel) ? t('هی خۆتە') : inSet(sel, tab, i) ? t('لەگەڵ جلەکە') : iqd(price(tab, i, sel))}</small></button>${tab === 'suit' && dyed(i) && sel.suit === i ? `<div class="dye"><span>${t('ڕەنگ')}: <b>${t(DFN.find(c => c[1] === sel.col)?.[0] || 'ڕەنگی داواکاری')}</b></span>${DFN.map(([n2, c]) => `<button data-c="${c}" aria-label="${t(n2)}" aria-pressed="${c === sel.col}" style="background:${c}"></button>`).join('')}<label class="${made(sel.col) ? 'on' : ''}" style="${made(sel.col) ? `background:${sel.col}` : ''}"><input type="color" value="${sel.col}"><b>${t('ڕەنگی داواکاری')}</b></label></div>` : ''}`).join('')}</div><footer><button data-x class="no">${t('نامەوێت')}</button><button data-ok class="ok" ${c > S.money ? 'disabled' : ''}>${c > S.money ? t('پارەت بەش ناکات') : c ? `${t('بیکڕە')} · ${iqd(c)}` : t('لەبەری بکە')}</button></footer>`; p.querySelector('.ls').scrollTop = y; };
  const leave = done => { if (busy) return; busy = 1; hooks.fade(() => { e.classList.remove('fit'); closeStage(); applyCut(); hooks.play(); hooks.cut(); }); setTimeout(() => { save(); ui.hud(); if (done) ui.toast(t('مبارەک بێت! جلەکەت زۆر لێت دێت'), 'good'); }, 650); };
  p.onclick = ev => {
    const b = ev.target.closest('button'); if (!b || busy) return; const d = b.dataset;
    if (d.t) { tab = d.t; sfx.tap(); draw(); p.querySelector('.ls').scrollTop = 0; } else if (d.i) { sel[tab] = +d.i; if (tab === 'suit') Object.assign(sel, WEAR.suit[+d.i][4]); sfx.place(); show(); turn = 0; draw(); p.querySelector('.dye')?.scrollIntoView({ block: 'nearest' }); } else if (d.c) { sel.col = d.c; sfx.place(); show(); draw(); } else if ('x' in d) leave(0);
    else if ('ok' in d) { const c = cost(); if (c > S.money) return; const o = { ...(S.wear?.own || {}) }; for (const k in TABS) o[key(k, sel[k], sel)] = 1; if (c) { S.money -= c; S.today.home += c; sfx.note(); } S.wear = { ...sel, own: o }; S.cut = { ...(S.cut || {}), hat: WEAR.hat[sel.hat][2] }; ui.hud(); leave(1); }
  };
  p.onchange = ev => { if (ev.target.type === 'color') { sel.col = ev.target.value.toLowerCase(); sfx.place(); show(); draw(); } };
  // بە پەنجە ڕاکێشان دەسووڕێتەوە
  const pos = ev => (innerWidth > innerHeight ? ev.clientX : ev.clientY); e.onpointerdown = ev => { if (!ev.target.closest('.wear')) drag = pos(ev); }; e.onpointermove = ev => { if (drag !== null) { a += (pos(ev) - drag) * 0.012; drag = pos(ev); turn = -3; } }; e.onpointerup = e.onpointercancel = () => { drag = null; };
  draw(); show(); (p.querySelector('.dye') || p.querySelector('.ls [aria-pressed=true]'))?.scrollIntoView({ block: 'nearest' });
  s.tick = dt => { turn += dt; if (drag === null && turn > 0) { const g = 0.28 + Math.sin(turn * 0.55) * 0.75; a += Math.atan2(Math.sin(g - a), Math.cos(g - a)) * Math.min(1, dt * 1.6); } animate(me, dt, 0, 0, a, false, 1, {}); me.g.position.y = 0.105; animate(man, dt, -1.25, -0.75, 0.75, false, 1, {}); const w = innerWidth > innerHeight ? innerWidth / innerHeight : innerHeight / innerWidth; look(0.62, 1.42, 3.05 + Math.max(0, 1.9 - w) * 0.8, 0.62, 1.0, 0); };
}
