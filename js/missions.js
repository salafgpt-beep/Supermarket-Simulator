// ───────── ئەرکەکان: هەر کەسێک کات و شوێنی خۆی هەیە، ئەرکێکت پێدەدات و دەبێت بیکەیت ─────────
// S.job: ئەرکی ئێستا {src, who, look, steps, i, left}. S.jobs: ئەرکەکانی ئەمڕۆ {day, list}
import * as THREE from '../vendor/three.module.min.js';
import { WHITE, S, save, onShelf, consume } from './state.js';
import { byId, num, iqd } from './data.js';
import { t } from './i18n.js';
import { W, refreshGoods, refreshBoxes } from './world.js';
import { me, can } from './player.js';
import { person, animate } from './people.js';
import { sfx, voice } from './audio.js';
import { ui } from './ui.js';
import { STOP } from './town.js';
import { homeAt } from './district.js';
import { warp } from './city.js';
import { STORIES, storyState, dueStory, playStory } from './stories.js';
import { scene, fx, aside } from './events.js';
import { setJobs } from './bigmap.js';
import { setPins } from './hud.js';

const AT = {
  shop: () => [-2, -1.6], front: () => [-0.2, 2.6], mosque: () => [W.mosque.x, 1.9], rahim: () => [(W.friend?.in ?? 0) + 0.9, 1.9], bakery: () => [-7.5, 13.9], veg: () => [10.25, 13.9], repair: () => [17.7, 13.9], park: () => [-30, 51.7], school: () => [-3, 50.4], lib: () => [13, 50.4], stop: () => [STOP.x + 1.6, STOP.z - 0.4], fuel: () => [-62, 14.6], farm: () => [-81, 44], flats: () => warp(96, 125.9), wide: () => warp(158.2, 178), gard: () => warp(-30, 194.1), east: () => warp(223.8, 262),
};
/** شوێنێک بە ناوی؛ «@ناو» ماڵی ئەو کەسەیە */
function spot(k, off = 0) { let [x, z] = k[0] === '@' ? (h => [h.x, h.z])(homeAt(k.slice(1))) : AT[k](); x += off; if (k === 'shop' || can(x, z)) return { x, z }; for (let r = 0.5; r < 9; r += 0.5) for (let a = 0; a < 12; a++) { const p = x + Math.cos(a * 0.5236) * r, q = z + Math.sin(a * 0.5236) * r; if (can(p, q)) return { x: p, z: q }; } return { x, z }; }
const place = m => spot(m.at, m.id[1] === 'd' ? 2 + (m.n || 0) * 1.3 : 0);      // دوو کەس لە یەک شوێندا بەسەر یەکدا ناکەون
const H = (a, b) => [a * 60, b * 60], HEMIN = '@کاک هێمن', KHIDIR = '@مام قادر', ARAM = '@کاک شوان', KARIM = '@حاجی مەحموود';
/** کات، شوێن و کاری هەر بەشێکی چیرۆکەکان. do: هەنگاوەکان دوای ئەوەی وەڵامی باشت دایەوە */
const PLAN = {
  hemin: [
    { at: 'bakery', h: H(10, 13), do: [['take', [['bread', 4], ['yogurt', 2]]], ['go', HEMIN, 'نان و ماستەکە ببە بۆ ماڵی هێمن']] },
    { at: 'park', h: H(16, 18.2), do: [['lead', 'rahim', 'هێمن ببە بۆ لای مام ڕەحیم، بەڵکو کارێکی بۆ بدۆزێتەوە']] },
    { at: 'repair', h: H(9, 12), do: [['go', 'fuel', 'بڕۆ بۆ بەنزینخانە و کارتۆنەکەی هێمن هەڵبگرە'], ['go', 'shop', 'کارتۆنەکە بهێنەرەوە بۆ دووکانەکەت']] },
    { at: HEMIN, h: H(16, 19) }],
  aram: [
    { at: 'park', h: H(14, 17), do: [['go', '@مام قادر', 'لەگەڵ ئارام شتەکان بگەیەنە: ماڵی یەکەم', 'aram'], ['go', '@کاک هێمن', 'ماڵی دووەم', 'aram'], ['go', '@حاجی مەحموود', 'ماڵی سێیەم', 'aram']] },
    { at: 'mosque', h: H(16, 18.2), do: [['go', 'lib', 'لەلای کتێبخانە پاکەتەکە هەڵبگرە'], ['go', ARAM, 'پاکەتەکە بگەیەنە دەستی دایکی ئارام']] },
    { at: 'veg', h: H(9, 12), do: [['lead', 'park', 'ئارام و سندووقی میوەکە ببە بۆ پارکەکە، شوێنی عەرەبانەکەی']] },
    { at: 'park', h: H(15, 18) }],
  karim: [
    { at: 'mosque', h: H(13, 15.3), do: [['go', KARIM, 'بڕۆ بۆ ماڵی حاجی کەریم و سندووقەکە هەڵبگرە'], ['go', 'shop', 'سندووقەکە بە پارێزراوی بهێنە بۆ دووکانەکەت']] },
    { at: 'front', h: H(13, 16), do: s => (s.box ? null : [['lead', KARIM, 'هاوڕێیەتیی حاجی کەریم بکە تا ماڵەوە']]) },
    { at: 'mosque', h: H(9, 12), do: s => (s.box ? [['go', 'shop', 'سندووقەکە لە دووکانەکەت هەڵبگرە'], ['go', 'mosque', 'سندووقەکە بگەیەنە دەستی حاجی کەریم']] : [['lead', 'stop', 'حاجی کەریم ببە بۆ شوێنی گەشتەکە']]) },
    { at: KARIM, h: H(15, 18) }],
  rahim: [
    { at: 'rahim', h: H(8, 11), do: [['go', KHIDIR, 'بڕۆ بۆ ماڵی خدر و سڵاوی مام ڕەحیمی پێ بگەیەنە']] },
    { at: KHIDIR, h: H(14, 17), do: [['go', 'veg', 'لە میوەفرۆشەکە سندووقێک هەنار هەڵبگرە'], ['go', 'rahim', 'هەنارەکە ببە بۆ مام ڕەحیم، بڵێ لە خدرەوەیە']] },
    { at: 'rahim', h: H(15.6, 18.2), do: [['go', KHIDIR, 'بڕۆ بەدوای خدردا'], ['lead', 'rahim', 'خدر بهێنە بۆ لای براکەی', 'khidir']] },
    { at: 'rahim', h: H(9, 12) }],
};
/** ئەرکی ڕۆژانەی گەڕەک: هەر ڕۆژێک دوو دانە */
const SIDE = {
  baker: { who: 'نانەوا', look: 'stocker', at: 'bakery', h: H(8.2, 10.5), pay: 18000, a: 2, b: 1, x: 'سێ ماڵ چاوەڕێی نانی گەرمن و کوڕەکەم نەخۆشە. پێش ئەوەی سارد ببێتەوە دەیانگەیەنیت؟', do: [['go', '@مام حەسەن', 'نانی گەرم: ماڵی یەکەم'], ['go', '@کاک هێمن', 'نانی گەرم: ماڵی دووەم'], ['go', '@مام قادر', 'نانی گەرم: ماڵی سێیەم']] },
  veg: { who: 'میوەفرۆش', look: 'men', at: 'veg', h: H(9, 12), pay: 12000, a: 2, b: 1, x: 'قوتابخانە سندووقێک میوەی داوا کردووە و من ناتوانم دووکان بەجێ بهێڵم. دەیبەیت؟', do: [['go', 'school', 'سندووقی میوەکە ببە بۆ قوتابخانە']] },
  imam: { who: 'ئیمامی مزگەوت', look: 'imam', at: 'mosque', h: H(13, 15.3), pay: 0, a: 2, b: 8, x: 'ئاوی مزگەوت تەواو بووە. دەتوانیت شەش ئاو بهێنیت بۆ نوێژخوێنان؟', do: [['take', [['water', 6]]], ['go', 'mosque', 'ئاوەکە ببە بۆ مزگەوت']] },
  kid: { who: 'منداڵێک', look: 'kids', at: 'park', h: H(15.8, 18.1), pay: 0, a: 5, b: 5, x: 'مامە، ڕێگای ماڵەوەم لێ ون بووە. دەمبەیتەوە؟', do: [['lead', '@مام حەسەن', 'منداڵەکە ببەرەوە بۆ ماڵەوە']] },
  elder: { who: 'پیرەمێردێک', look: 'elders', at: '@مام حەسەن', h: H(10.5, 12), pay: 0, a: 3, b: 7, x: 'کوڕم، قاچم دێشێت و دەمەوێت بگەمە جەماعەت. لەگەڵم دێیت تا مزگەوت؟', do: [['lead', 'mosque', 'لەگەڵ پیرەمێردەکە بڕۆ بۆ مزگەوت']] },
  cargo: { who: 'شۆفێری بار', look: 'courier', at: 'stop', h: H(9, 13), pay: 35000, a: 2, b: 1, rush: 0.72, x: 'سێ کارتۆنی بەفراوم پێیە و خەریکە دەتوێنەوە! زوو بیگەیەنە، ئەگینا هەمووی خراپ دەبێت.', do: [['go', 'rahim', 'باری بەفراوی: دووکانی مام ڕەحیم'], ['go', 'school', 'باری بەفراوی: قوتابخانە'], ['go', 'bakery', 'باری بەفراوی: نانەواخانە']] },
  lost: { who: 'باوکێک', look: 'men', at: 'front', h: H(14, 17.5), pay: 5000, a: 5, b: 6, x: 'جزدانەکەم ون کردووە و هەموو مووچەکەمی تێدایە. ئەمڕۆ لە پارک و کتێبخانە و وێستگەی پاس بووم. یارمەتیم دەدەیت بیدۆزمەوە؟', do: [['go', 'park', 'لە پارکەکە بەدوای جزدانەکەدا بگەڕێ'], ['go', 'lib', 'لێرە نییە. لەلای کتێبخانە بگەڕێ'], ['go', 'stop', 'لێرەش نییە. لە وێستگەی پاس بگەڕێ'], ['go', 'front', 'دۆزیتەوە! بیگەڕێنەرەوە بۆ خاوەنەکەی']] },
  poor: { who: 'ئیمامی مزگەوت', look: 'imam', at: 'mosque', h: H(9, 12), pay: 0, a: 4, b: 12, x: 'خێزانێک ئەمشەو هیچیان نییە بیخۆن و شەرم دەکەن داوا بکەن. دەتوانیت بە نهێنی خواردنیان بۆ ببەیت؟', do: [['take', [['rice', 2], ['bread', 4], ['yogurt', 2]]], ['go', '@کاک شوان', 'خواردنەکە بەبێ دەنگ لەبەر دەرگاکە دابنێ']] },
  wedding: { who: 'خاوەن ئاهەنگ', look: 'elders', at: 'front', h: H(8.5, 12), pay: 90000, a: 3, b: 4, x: 'ئەمڕۆ زەماوەندی کوڕەکەمە و میوان زۆرن! شەربەت و برنج و ماستم زوو دەوێت. دەتوانیت بیگەیەنیتە ماڵەوە؟', do: [['take', [['sherbet', 10], ['rice', 5], ['yogurt', 8], ['bread', 10]]], ['go', '@حاجی مەحموود', 'داواکاریی زەماوەندەکە بگەیەنە ماڵەکەیان']] },
  repair: { who: 'چاکساز', look: 'courier', at: 'repair', h: H(10, 13), pay: 20000, a: 2, b: 1, x: 'ئۆتۆمبێلێک لە بەنزینخانە وەستاوە و ئەم پارچەیەی دەوێت. زوو دەیگەیەنیت؟', do: [['go', 'fuel', 'پارچەکە بگەیەنە بەنزینخانە']] },
  teacher: { who: 'مامۆستا', look: 'men', at: 'school', h: H(9, 12), pay: 8000, a: 2, b: 2, x: 'کتێبی قوتابییەکان لە کتێبخانەیە. دەتوانیت بۆم بهێنیت پێش وانەکە؟', do: [['go', 'lib', 'بڕۆ بۆ کتێبخانە و کتێبەکان هەڵبگرە'], ['go', 'school', 'کتێبەکان بهێنە بۆ مامۆستا']] },
  flats: { who: 'خاوەن شوقەیەک', look: 'men', at: 'front', h: H(9, 13), pay: 45000, a: 2, b: 1, x: 'لە شەقامی ئەبووبەکری سدیق دەژیم، دوورە و ئۆتۆمبێلم نییە. ئەم پێداویستییانە دەگەیەنیتە ماڵەوە؟', do: [['take', [['rice', 2], ['tea', 1], ['sugar', 1]]], ['go', 'flats', 'پێداویستییەکان ببە بۆ شەقامی ئەبووبەکری سدیق']] },
  tour: { who: 'شۆفێرێک', look: 'courier', at: 'repair', h: H(10, 15), pay: 60000, a: 2, b: 1, x: 'سێ پاکەتم هەیە بۆ سێ لای شارەکە و ئۆتۆمبێلەکەم وەستاوە. جادەکان درێژن، بەڵام کرێیەکەی باشە.', do: [['go', 'wide', 'پاکەتی یەکەم: جادەی شەست مەتری'], ['go', 'east', 'پاکەتی دووەم: جادەی باخەکان'], ['go', 'flats', 'پاکەتی سێیەم: شەقامی ئەبووبەکری سدیق']] },
  widow: { who: 'ئیمامی مزگەوت', look: 'imam', at: 'mosque', h: H(13, 15.3), pay: 0, a: 4, b: 11, x: 'دایکی هەتیوێک لەوسەری شار، لە شەقامی عوسمانی کوڕی عەففان، تەنهایە و کەس سەری لێ نادات. دەتوانیت شتێکی بۆ ببەیت؟', do: [['take', [['rice', 1], ['bread', 3], ['milk', 2]]], ['go', 'gard', 'خواردنەکە ببە بۆ شەقامی عوسمانی کوڕی عەففان']] },
  farmer: { who: 'جووتیار', look: 'elders', at: 'front', h: H(8.2, 11), pay: 22000, a: 2, b: 2, x: 'بەرهەمەکەم لە کێڵگەیە و پیکابەکەم خراپ بووە. دەچیت بۆم بیهێنیت بۆ مزگەوت؟ بەشی هەژارانە.', do: [['go', 'farm', 'بڕۆ بۆ کێڵگەکە و بەرهەمەکە هەڵبگرە'], ['go', 'mosque', 'بەرهەمەکە ببە بۆ مزگەوت']] },
};
const PLACE = { front: 'بەردەم دووکانەکەت', mosque: 'مزگەوت', rahim: 'بەردەم دووکانی مام ڕەحیم', bakery: 'نانەواخانە', veg: 'میوەفرۆش', repair: 'چاکسازی', park: 'پارکی گەڕەک', school: 'قوتابخانە', lib: 'کتێبخانە', stop: 'وێستگەی پاس', flats: 'شەقامی ئەبووبەکری سدیق', wide: 'جادەی شەست مەتری', gard: 'شەقامی عوسمانی کوڕی عەففان', east: 'جادەی باخەکان' }, placeName = k => t(k[0] === '@' ? 'گەڕەکی نوێ' : PLACE[k] || 'شار');
export const clock = m => `${num(Math.floor(m / 60))}:${m % 60 < 10 ? num(0) : ''}${num(Math.floor(m % 60))}`;
const on = () => !WHITE && !S.week && S.step >= 5;

/** ئەرکەکانی ئەمڕۆ: چیرۆکێک و دوو کاری گەڕەک */
function today() {
  if (S.jobs?.day === S.day) return S.jobs.list; const L = [], k = dueStory(), r = i => { const s = Math.sin(S.day * 91.7 + i * 47.3) * 43758.5; return s - Math.floor(s); };
  if (k) { const P = PLAN[k][storyState(k).n]; if (P) L.push({ id: 'st:' + k, at: P.at, from: P.h[0], to: P.h[1] }); }
  const pool = Object.keys(SIDE); for (let i = 0; i < 3; i++) { const id = pool.splice(Math.floor(r(i) * pool.length), 1)[0], q = SIDE[id]; L.push({ id: 'sd:' + id, n: L.filter(o => o.at === q.at && o.id[1] === 'd').length, at: q.at, from: q.h[0], to: q.h[1] }); }
  S.jobs = { day: S.day, list: L }; return L;
}
const info = m => { const k = m.id.slice(3); if (m.id[1] === 'd') return SIDE[k]; const st = STORIES[k], s = storyState(k), x = st.ch[s.n]?.find(c => !c.if || c.if(s)) || {}; return { who: x.who || st.name, look: x.look || st.look, title: st.title }; };
const open = m => !m.done && S.time >= m.from && S.time < m.to, live = () => (on() && !S.job ? today().filter(open) : []);

// ───── کەسەکە لە شار ─────
const cast = {}; let gem = null;
function stand(id, look, p) {
  let c = cast[id]; if (c && c.look !== look) { drop(id); c = null; } if (!c) { const o = person(look), h = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2, 1.1), new THREE.MeshBasicMaterial({ visible: false })); h.position.y = 1; h.userData = { type: 'giver', ref: id }; o.g.add(h); o.g.position.set(p.x, 0, p.z); o.g.updateMatrixWorld(true); W.scene.add(o.g); W.things.push(h); c = cast[id] = { look, o, h, x: p.x, z: p.z, rot: 0 }; }
  return c;
}
function drop(id) { const c = cast[id]; if (!c) return; W.scene.remove(c.o.g); W.things.splice(W.things.indexOf(c.h), 1); delete cast[id]; }
function mark3d(c, tm) { if (!gem) { gem = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#ffd24a' }); gem.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.16).scale(1, 1.5, 1), m), new THREE.Mesh(new THREE.RingGeometry(0.6, 0.75, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.8, depthWrite: false }))); } const g = (c.gem ??= gem.clone()); if (g.parent !== c.o.g) c.o.g.add(g); g.visible = true; g.children[0].position.y = 2.25 + Math.sin(tm * 3) * 0.07; g.children[0].rotation.y = tm * 2; g.children[1].position.y = 0.05; }

// ───── وەرگرتن ─────
/** کەسێکی ئەرک کە لەبەردەمتە: پێویست ناکات ڕێک نیشانەی لێ بگریت */
export function nearGiver() { if (S.job || me.fl || me.ride) return null; for (const k in cast) { if (k === 'with' || cast[k].bye !== undefined) continue; const c = cast[k], dx = c.x - me.x, dz = c.z - me.z, d = Math.hypot(dx, dz); if (d < 2.6 && (-Math.sin(me.yaw) * dx - Math.cos(me.yaw) * dz) / d > 0.72) return c.h.userData; } return null; }
export const giverLabel = id => { const m = today().find(q => q.id === id); return m && !S.job ? t('قسەکردن لەگەڵ {x}', { x: t(info(m).who) }) : ''; };
export function talkGiver(id) {
  const m = today().find(q => q.id === id), c = cast[id]; if (!m || !c || me.ride || m.done) return; if (S.job) return ui.toast(t('سەرەتا ئەرکەکەی ئێستات تەواو بکە')); aside(() => talk(id, m, c)); }
function talk(id, m, c) {
  const q = info(m), k = id.slice(3);
  me.yaw = Math.atan2(me.x - c.x, me.z - c.z); me.pitch = -0.2; m.met = 1;
  if (id[1] === 't') { const P = PLAN[k][storyState(k).n]; return playStory(k, o => { m.done = 1; const st = storyState(k), d = typeof P.do === 'function' ? P.do(st) : P.do; if (d && (o.p || 0) > 0) begin({ src: id, who: q.who, look: q.look, do: d }, c); else save(); }); }
  scene({ who: q.who, text: q.x, tag: t('ئەرک'), note: [q.pay ? `${t('کرێ')}: ${iqd(q.pay)}` : t('بۆ ڕەزامەندیی خوا'), S.open && !S.staff.cashier ? t('دووکانەکەت کراوەیە و کاشێرت نییە.') : ''].filter(Boolean).join(' · '), then: () => {}, opts: [[t('باشە، دەیکەم'), () => { m.done = 1; begin({ src: id, who: q.who, look: q.look, do: q.do, pay: q.pay, rush: q.rush, a: q.a, b: q.b }, c); }], [t('ئێستا ناتوانم'), () => {}]] });
}
function begin(q, c) {
  let x = me.x, z = me.z, T = 40; const steps = q.do.map(([a, p, txt, w]) => { if (a === 'take') { const s = spot('shop'); T += 100; x = s.x; z = s.z; return { a, items: p, ...s }; } const s = spot(p); T += (Math.abs(s.x - x) + Math.abs(s.z - z)) / (a === 'lead' ? 2.1 : 2.5) + 6; x = s.x; z = s.z; return { a, txt, ...s, with: a === 'lead' ? w || q.look : w }; });
  S.job = { src: q.src, who: q.who, look: q.look, steps, i: 0, left: Math.round(T * 1.2 * (q.rush || 1)), day: S.day, pay: q.pay || 0, a: q.a ?? 3, b: q.b ?? 4, x: c.x, z: c.z }; S.mark = null; sfx.place(); banner(t('ئەرکی نوێ'), text(), ''); save();
}
const step = () => S.job?.steps[S.job.i], lack = s => s.items.filter(([id, n]) => onShelf(id) + S.boxes.reduce((a, b) => a + (b.id === id ? b.n : 0), 0) < n);
const text = () => { const s = step(); if (!s) return ''; if (s.a !== 'take') return t(s.txt); const L = lack(s); return `${t(L.length ? 'کەمە، بیکڕە یان لە کۆگا بیهێنە' : 'لە دووکانەکەت هەڵیبگرە')}: ${s.items.map(([id, n]) => `${num(n)} ${t(byId[id].name)}`).join('، ')}`; };
const left = () => { const n = Math.max(0, Math.ceil(S.job.left)); return `${num(Math.floor(n / 60))}:${n % 60 < 10 ? num(0) : ''}${num(n % 60)}`; };
export const jobTarget = () => { const s = step(); return s ? { x: s.x, z: s.z, n: `${left()} · ${text()}`, c: S.job.left < 15 ? '#ff5a3c' : '#ffd24a', order: 1 } : null; };
export const jobHint = () => { const s = step(); return s ? { x: text(), at: { x: s.x, z: s.z, y: 2.2 } } : null; };
function finish(ok) {
  const j = S.job; S.job = null; drop('with'); if (j.src[1] === 't') storyState(j.src.slice(3)).p += ok ? 1 : -1;
  if (ok) { fx(j.pay, j.a, j.b, j.src[1] === 'd' ? 'ئەرکی گەڕەکت بەجێ هێنا' : ''); sfx.cash?.(); banner(t('ئەرکەکە تەواو بوو'), [t('سوپاس، خوا پاداشتت بداتەوە'), j.pay ? `+ ${iqd(j.pay)}` : ''].filter(Boolean).join(' · '), 'good'); } else { fx(0, -3, 0); sfx.no(); banner(t('ئەرکەکە سەرنەکەوت'), t('کاتەکە تەواو بوو و {x} دڵگران بوو', { x: t(j.who) }), 'bad'); }
  ui.hud(); save();
}
export function quitJob() { if (S.job) { S.job.left = 0; if (step().a === 'take') finish(false); } }
let el = null, hide = 0;
function banner(a, b, k) { if (!el) { el = document.createElement('div'); el.id = 'mission'; document.getElementById('guide').after(el); } el.className = `show ${k}`; el.innerHTML = `<b>${a}</b><span>${b}</span>`; clearTimeout(hide); hide = setTimeout(() => { el.className = ''; }, 3600); }

let tm = 0, told = '';
export function tickMissions(dt, active) {
  if (!on()) { for (const k in cast) drop(k); return; } tm += dt; const L = live(); for (const k in cast) if (k !== 'with' && !L.some(m => m.id === k)) { const m = today().find(q => q.id === k); if (cast[k].bye === undefined && m?.done && S.job?.src !== k) cast[k].bye = 5; if (!(cast[k].bye > 0) || S.job) drop(k); else cast[k].bye -= dt; }
  for (const m of L) {
    const q = info(m), c = cast[m.id] || stand(m.id, q.look, place(m)), near = Math.hypot(me.x - c.x, me.z - c.z); c.o.g.visible = near < 60; if (near < 60) { const f = near < 9 ? Math.atan2(me.x - c.x, me.z - c.z) : 0; let a = f - c.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); c.rot += a * Math.min(1, dt * 6); animate(c.o, dt, c.x, c.z, c.rot, false, 1); mark3d(c, tm); }
    if (near < 4 && !c.hi && active && q.look !== 'kids') { c.hi = 1; voice('salam', q.look === 'elders' || q.look === 'karim' ? 'e' : 'm'); }
    const key = S.day + m.id; if (!m.told && active && told !== key) { told = key; m.told = 1; sfx.tap(); ui.toast(t('{a} لە {b} چاوەڕێتە، تا کاتژمێر {c}', { a: t(q.who), b: placeName(m.at), c: clock(m.to) }), 'good'); }
  }
  W.rahimOut = !!Object.values(cast).find(c => c.look === 'rahim'); const j = S.job; if (!j) return; if (j.day !== S.day) return finish(false);
  const s = step(); if (s.with) {                                       // هاوڕێکە لە دوات دێت، یان لەگەڵت سواری ئۆتۆمبێلەکە دەبێت
    const c = stand('with', s.with, { x: me.x + 1, z: me.z + 1 }); c.h.userData = {}; if (c.gem) c.gem.visible = false; const d = Math.hypot(me.x - c.x, me.z - c.z); c.o.g.visible = !me.ride; if (me.ride || d > 16) { c.x = me.x + Math.sin(me.yaw) * 1.6; c.z = me.z + Math.cos(me.yaw) * 1.6; } else { const go = d > 1.7 && active, v = Math.min(6, d * 1.6) * dt, f = Math.atan2(me.x - c.x, me.z - c.z); if (go) { c.x += Math.sin(f) * v; c.z += Math.cos(f) * v; } let a = f - c.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); c.rot += a * Math.min(1, dt * 8); animate(c.o, dt, c.x, c.z, c.rot, go, Math.min(3.4, d)); }
  } else drop('with');
  if (!active) return; if (s.a !== 'take') j.left -= dt; if (j.left <= 0) return finish(false);
  const d = Math.hypot(me.x - s.x, me.z - s.z); if (s.a === 'take') { if (d > 7 || me.z > 0.2 || lack(s).length) return; for (const [id, n] of s.items) consume(id, n); refreshGoods(); refreshBoxes(); } else if (d > (me.ride ? 5 : 2.4)) return;
  j.i++; sfx.box(); if (!step()) return finish(true); banner(t('باشە! هەنگاوی دواتر'), text(), ''); save();
}
/** لاپەڕەی ئەرکەکان لە دەفتەرەکەدا */
export function jobPage() {
  if (!on()) return ''; const j = S.job, row = m => { const q = info(m), st = m.done ? t('تەواو') : S.time >= m.to ? t('کاتەکەی بەسەرچوو') : open(m) ? t('ئێستا') : ''; return `<article class="${open(m) ? 'on' : ''}"><div><h4>${t(q.who)}</h4><p>${placeName(m.at)}</p></div><b>${clock(m.from)} – ${clock(m.to)}</b>${st ? `<small>${st}</small>` : ''}${open(m) && !j ? `<button class="go" data-plus="mission" data-k="${m.id}">${t('نیشانەی بکە')}</button>` : ''}</article>`; };
  return `<section class="jobs"><h3>${t('ئەرکەکانی ئەمڕۆ')}</h3>${j ? `<div class="now"><p><b>${left()}</b> ${text()}</p><button class="pale" data-plus="quit">${t('وازهێنان')}</button></div>` : ''}${today().map(row).join('')}</section>`;
}
export function markJob(id) { const m = today().find(q => q.id === id); if (!m) return; const p = place(m); S.mark = { x: p.x, z: p.z, n: info(m).who }; save(); }
const pins = () => live().map(m => { const p = cast[m.id] || place(m); return { x: p.x, z: p.z, n: info(m).who }; });
setJobs({ target: jobTarget, pins }); setPins(() => pins().map(p => [p.x, p.z, '#e0a21c', 1]));
