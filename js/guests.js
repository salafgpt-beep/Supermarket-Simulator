// ───────── کڕیارە تایبەتەکان: خوێندکار، گەشتیار، دووکانداری کۆ و دراوسێ هەمیشەییەکان ─────────
import * as THREE from '../vendor/three.module.min.js';
import { S, level, isFriday, WEEK, WHITE } from './state.js';
import { byId, num, pick, clamp } from './data.js';
import { t } from './i18n.js';
import { A, part, merge, at, cyl, soft } from './assets.js';
import { sms } from './phone.js';
import { baraka } from './faith.js';

/** دراوسێکان: هەریەکەیان کاڵای دڵخوازی خۆی هەیە */
export const NEIGHBOURS = { 'مام حەسەن': ['elders', ['tea', 'sugar', 'dates']], 'کاک هێمن': ['men', ['bread', 'yogurt', 'milk']], 'مام قادر': ['elders', ['pomeg', 'grape', 'apple']], 'کاک شوان': ['men', ['chicken', 'rice', 'tomato']], 'حاجی مەحموود': ['elders', ['honey', 'siwak', 'musk']] };
const some = (L, ids, n) => { const ok = ids.filter(id => L.some(p => p.id === id)), out = []; while (out.length < n && L.length) out.push(ok.length && Math.random() < 0.85 ? pick(ok) : pick(L).id); return out; };
const TOUR = ['honey', 'baklava', 'sweets', 'walnut', 'fig', 'raisin', 'attar', 'oud', 'musk', 'jamana', 'klash', 'shal', 'kulicha', 'tahin', 'books', 'dushaw'], STUD = ['daftar', 'pen', 'colors', 'story', 'geo', 'chips', 'chipshot', 'puffs', 'biscuit', 'wafer', 'cake', 'juice', 'choco', 'candy', 'gum', 'ball', 'top'];
/** کڕیاری تایبەت، یان null بۆ کڕیاری ئاسایی */
export function guest() {
  if (WEEK || WHITE || S.step < 5) return null; const r = Math.random(), h = S.time / 60, l = level();
  if (!isFriday() && h > 12 && h < 14.8 && r < 0.36) return { k: 'student', g: 'one', kind: 'kids', cap: 5, line: pick(['قوتابخانە تەواو بوو! شتێکی خۆش هەیە؟', 'مامە، دەفتەری نوێت هەیە؟', 'سبەینێ تاقیکردنەوەمان هەیە، قەڵەمم دەوێت']), want: L => some(L, STUD, 2 + Math.floor(Math.random() * 2)) };
  const q = Math.random(); if (q < 0.14) { const n = pick(Object.keys(NEIGHBOURS)), [kind, fav] = NEIGHBOURS[n]; return { k: 'nb', g: kind === 'elders' ? 'elder' : 'one', kind, name: n, nb: n, want: L => some(L, fav, 2 + Math.floor(Math.random() * 2)) }; }
  if (l >= 3 && q < 0.2) return { k: 'tour', g: 'family', cap: 8, line: pick(['ئێمە میوانین لە شارێکی ترەوە. دیاریی کوردیمان دەوێت', 'لە هاوینەهەوارەوە هاتووین، شتێکی خۆماڵیت هەیە؟']), want: L => some(L, TOUR, 4 + Math.floor(Math.random() * 3)) };
  if (l >= 4 && q < 0.245) return { k: 'shop', g: 'one', kind: 'men', cap: 10, bulk: 1, line: pick(['دووکانێکی بچووکم لە لادێیە، بە زۆر دەیکڕم', 'بۆ دووکانەکەم دەیبەم، لە هەریەکەیان چەندێکم بدەرێ']), want: L => { const a = pick(L).id, b = pick(L).id; return [a, b, pick(L).id]; } }; return null;
}
/** دراوسێ: هەرچەندە زیاتر ڕازی بێت، هاوڕێیەتیەکەتان بەهێزتر دەبێت */
export function friend(n, items) {
  const f = (S.nb ??= {})[n] ??= { v: 0 }, fav = NEIGHBOURS[n]?.[1] || []; f.v += items.some(i => fav.includes(i.id)) ? 2 : 1; f.day = S.day; baraka(0.2); if (f.v >= 10 * ((f.g || 0) + 1)) { f.g = (f.g || 0) + 1; baraka(3); S.food = clamp(S.food + 30, 0, 100); S.home.fam = clamp((S.home.fam || 0) + 4, 0, 100); sms(t('{x}: خوا لێت ڕازی بێت دراوسێ گیان. سینییەک خواردنم بۆ ماڵەوەتان نارد', { x: t(n) })); }
}
export const neighboursCard = () => `<div class="nbs">${Object.entries(NEIGHBOURS).map(([n, [, fav]]) => { const f = S.nb?.[n], v = f?.v || 0, k = v % 10 / 10; return `<div><b>${t(n)}</b><i class="big"><u style="width:${k * 100}%"></u></i><small>${t('حەزی لێیە')}: ${fav.map(id => t(byId[id].name)).join('، ')}${f?.g ? ` · ${t('دیاری')} ${num(f.g)}` : ''}</small></div>`; }).join('')}</div>`;
const bags = [], COL = ['#c8402f', '#2f66a8', '#2f7d4f', '#7a4a9a'];
/** جانتای قوتابخانە */
export function bagOn(o) { const i = Math.floor(Math.random() * COL.length), g = bags[i] ??= merge([part(at(soft(0.27, 0.32, 0.14, 0.05), 0, 0.1, -0.2), COL[i]), part(at(soft(0.2, 0.14, 0.06, 0.025), 0, 0.03, -0.28), '#f2ecdc'), ...[-0.09, 0.09].map(x => part(at(new THREE.TorusGeometry(0.13, 0.016, 5, 14, Math.PI).rotateY(Math.PI / 2).rotateX(-Math.PI / 2).rotateX(Math.PI / 2), x, 0.12, -0.1), COL[i])), part(at(cyl(0.01, 0.01, 0.09, 5).rotateZ(Math.PI / 2), 0, 0.28, -0.2), '#33383d')]), m = new THREE.Mesh(g, A.mat); m.userData.keep = true; m.castShadow = true; o.bones.chest.add(m); }
