// ───────── نهێنییەکانی شەو: سەبەتە لەبەر دەرگای هەژاران دادەنێیت، بەبێ ئەوەی کەس بتبینێت ─────────
import { S, save, WEEK, WHITE } from './state.js';
import { iqd, num, rand, clamp } from './data.js';
import { person, animate } from './people.js';
import { openStage, closeStage, title, message, buttons, look, put, A, T, THREE, part, merge, at, box, cyl, ball, lathe, tint, mesh, t, $ } from './stage.js';
import { natural, tag, TAG } from './look.js';
import { tree } from './world.js';
import { cityWalls } from './street.js';
import { sfx } from './audio.js';
import { scene, fx, visit, addEvents, later, running } from './events.js';
import { queue } from './customers.js';
import { ui } from './ui.js';

const PI = Math.PI, PRICE = 7500, DOOR = [-5.5, 1.6, 8.7], COVER = [-9.2, -2, 5.2, 12.2], PZ = -1.35, WZ = 1.7; let H = {}, T0 = 0; export const setNight = o => { H = o; };
const live = () => !WEEK && !WHITE && !S.week, N = () => (S.night ??= { n: 0, k: 0 });
export const nightOpen = () => live() && S.step >= 5 && S.time >= 19.5 * 60 && N().d !== S.day && S.money >= PRICE;
/** بانگهێشتێکی بێدەنگ: هەر چەند شەوێک جارێک */
export function tickNight(dt, active) { if ((T0 += dt) < 1) return; T0 = 0; if (!active || !live() || S.step < 5 || S.day < 4 || running() || S.job || queue.length || S.time < 20.4 * 60 || S.time > 22 * 60 || !nightOpen() || S.day - (N().ask ?? -9) < 4) return; N().ask = S.day; ask(); }
function ask() { scene({ who: 'شەوێکی بێدەنگ', tag: t('نهێنییەکانی شەو'), text: 'لە کۆڵانی پشتەوە سێ ماڵ ئەمشەو هیچیان نییە، و شەرم دەکەن بە کەس بڵێن. ئەگەر سەبەتەیەک لەبەر دەرگاکەیان بێت و کەس نەزانێت لە کێوەیە...', opts: [[t('سەبەتەکان ئامادە دەکەم و بە بێدەنگی دەڕۆم'), () => { setTimeout(startNight, 250); }], ['ئەمشەو نا', () => {}]] }); }
export function startNight() {
  if (!nightOpen()) return ui.toast(t(S.time < 19.5 * 60 ? 'ئەم کارە بۆ دوای عیشایە' : N().d === S.day ? 'ئەمشەو تەواو بوو، شەوێکی تر' : 'پارەت بەش ناکات')); N().d = S.day; H.enter(play);
}
function play() {
  const s = openStage({ hour: 22.6 * 60 }), P = [], q = (g, c) => P.push(part(g, c)), b = (w, h, d, x, y, z, c) => q(at(box(w, h, d), x, y, z), c), K = N().k++, max = Math.min(3, Math.floor(S.money / PRICE)); P.walls = [];
  const g0 = mesh(tint(new THREE.PlaneGeometry(90, 60).rotateX(-PI / 2), '#7d8a78'), natural(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 'stoneOut')); g0.receiveShadow = true; put(g0); b(60, 0.02, 3.4, 0, 0.01, 1.7, '#8f8a80');
  // ڕیزی خانووەکان: سێیان هەژارن
  const W1 = (w, h, x, c) => P.walls.push(tint(at(box(w, h, 5), x, h / 2, -5), c)); [[-13.6, 5.6, 3.4], [-5.6, 7, 3.1], [1.6, 7, 3.3], [8.7, 7, 3], [15.6, 6.4, 3.6], [-20.6, 8, 6], [23, 8, 6]].forEach(([x, w, h], i) => { W1(w, h, x, ['#e6d6b8', '#dcc8a2', '#e9dcc4'][i % 3]); b(w + 0.3, 0.16, 5.3, x, h, -5, '#8a7450'); });
  const doors = DOOR.map((x, i) => { b(1.5, 2.35, 0.14, x, 1.17, -2.48, '#6b4a2a'); const m = put(mesh(at(box(1.16, 2.05, 0.08), 0.58, 1.02, 0), new THREE.MeshStandardMaterial({ color: ['#7a4c26', '#4f6b5a', '#5b5f74'][i], roughness: 0.8 })), x - 0.58, 0, -2.38), lit = put(new THREE.Mesh(new THREE.PlaneGeometry(1.16, 2.05), new THREE.MeshBasicMaterial({ color: '#ffd48a' })), x, 1.03, -2.4); lit.visible = false; b(0.9, 0.8, 0.08, x + 1.9, 1.6, -2.48, '#3b352c'); return { x, m, lit, put: 0, t: 0 }; });
  for (const c of COVER) { tree(P, c, -0.55); q(at(cyl(0.55, 0.62, 0.95, 12), c + 0.95, 0.47, -0.6), '#6d5134'); q(at(cyl(0.58, 0.58, 0.06, 12), c + 0.95, 0.93, -0.6), '#8a6a44'); }
  for (const x of [-11, 4, 15]) { b(0.1, 3.4, 0.1, x, 1.7, 3.9, '#3b3f44'); P.push(tag(part(at(ball(0.16, 10, 8), x, 3.5, 3.9), '#ffe2a8'), TAG.glow)); } put(cityWalls(P)); put(mesh(merge([...P]), A.outMat));
  const shade = COVER.map(x => { const m = put(new THREE.Mesh(new THREE.CircleGeometry(1.15, 24).rotateX(-PI / 2).scale(1, 1, 0.62), new THREE.MeshBasicMaterial({ color: '#0c1626', transparent: true, opacity: 0.42, depthWrite: false })), x, 0.03, PZ); return m; });
  const me = person('me'), guard = person('elders'), kid = person('kids'); for (const o of [me, guard, kid]) { o.umbrella = false; put(o.g); } if (guard.caneM) guard.caneM.visible = false; kid.g.visible = false; const lamp = put(new THREE.Group()); lamp.add(new THREE.Mesh(cyl(0.09, 0.11, 0.2, 8), new THREE.MeshBasicMaterial({ color: '#ffdf9a' })), Object.assign(new THREE.Mesh(cyl(0.015, 0.015, 0.4, 4), new THREE.MeshBasicMaterial({ color: '#4a3a22' })), {})); lamp.children[1].position.y = 0.28;
  const fan = new THREE.CircleGeometry(6.4, 20, -0.56, 1.12).rotateX(-PI / 2), cone = put(new THREE.Mesh(fan, new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })), 0, 0.04, WZ);
  const baskets = DOOR.slice(0, max).map(x => { const G = new THREE.Group(), O = [part(at(lathe([[0, 0], [0.24, 0], [0.33, 0.26], [0.3, 0.26], [0.22, 0.04], [0, 0.04]], 16), 0, 0), '#c98d55')]; for (const [a, c, z, y] of [['#e9c98a', -0.1, 0.05, 0.28], ['#d9402f', 0.12, 0.08, 0.27], ['#5f9438', 0, -0.12, 0.28], ['#f0b43c', 0.05, 0.0, 0.33]]) O.push(part(at(ball(0.11, 9, 7), c, y, z), a)); G.add(mesh(merge(O), A.mat)); G.visible = false; put(G, x + 0.05, 0.02, -2.0); return G; });
  let x = -13, dir = 0, pose = 0, sus = 0, over = 0, n = 0, gx = 6, gd = -1, ga = -PI / 2, gt = 3, mode = 'walk', last = '', hint = 0, T1 = 0;
  const e = document.createElement('div'); e.className = 'sus'; e.innerHTML = `<small>${t('گومان')}</small><i><u></u></i>`; $('stage').append(e); const bar = e.querySelector('u');
  const near = () => doors.findIndex((d, i) => i < max && !d.put && Math.abs(d.x - x) < 0.85), hid = () => COVER.some(c => Math.abs(c - x) < 1.05);
  const drop = () => { const i = near(); if (i < 0 || over) return; doors[i].put = 1; doors[i].t = 0; S.money -= PRICE; S.today.event = (S.today.event || 0) - PRICE; baskets[i].visible = true; n++; sfx.place(); dir = 0; setTimeout(() => sfx.knock?.() ?? sfx.box(), 500); message(t('لە دەرگات دا. خێرا خۆت بشارەوە!'), 2200); panel(1); };
  const panel = f => { const i = near(), k = `${i >= 0}${n >= max}`; if (!f && k === last) return; last = k; title(t('نهێنییەکانی شەو'), t('سەبەتە: {a} لە {b}', { a: num(n), b: num(max) })); buttons([[t('بڕۆ'), () => { dir = 1; }, () => { dir = 0; }, 'go'], ...(i >= 0 ? [[t('سەبەتەکە دابنێ'), drop, null, 'big']] : []), [t('بگەڕێوە'), () => { dir = -1; }, () => { dir = 0; }], [t('وازهێنان'), () => finish('quit'), null, 'small']]); };
  function finish(k) { if (over) return; over = 1; dir = 0; setTimeout(() => { H.leave(closeStage); setTimeout(() => end(k, n), 750); }, k === 'win' ? 500 : 1300); }
  panel(1); message(t('دوگمەی «بڕۆ» بگرە تا بڕۆیت. کە ڕووناکیی پاسەوانەکە نزیک دەبێتەوە، لە سێبەری دارەکاندا بوەستە'), 5600);
  s.tick = dt => {
    dt = Math.min(dt, 0.05); T1 += dt; const mv = dir && !over; if (mv) x = clamp(x + dir * 1.75 * dt, -13.4, 14.6); if (T1 > 0.1) { T1 = 0; panel(); } pose += dt;
    animate(me, dt, x, PZ, dir ? dir * PI / 2 : 0, !!mv, 1.1); me.g.position.y = mv ? 0 : hid() ? -0.3 : 0; if (me.basket) me.basket.visible = n < max;
    // پاسەوانەکە: دەڕوات، دەوەستێت و سەیری لای ماڵەکان دەکات
    if ((gt -= dt) < 0) { if (mode === 'walk' && Math.random() < 0.55) { mode = 'look'; gt = rand(1.3, 2.1); } else { mode = 'walk'; gt = rand(2.6, 5.2) - Math.min(1.2, K * 0.1); if (Math.random() < 0.38) gd *= -1; } } if (gx > 13) gd = -1; if (gx < -11) gd = 1; if (mode === 'walk') gx += gd * (1.15 + Math.min(0.7, K * 0.07)) * dt;
    const want = mode === 'look' ? (gx > x ? PI + 0.35 : PI - 0.35) : gd * PI / 2; let da = want - ga; da = Math.atan2(Math.sin(da), Math.cos(da)); ga += da * Math.min(1, dt * 2.6); animate(guard, dt, gx, WZ, ga, mode === 'walk', 1); lamp.position.set(gx + Math.sin(ga) * 0.42 + Math.cos(ga) * 0.2, 0.92, WZ + Math.cos(ga) * 0.42 - Math.sin(ga) * 0.2); cone.position.x = gx; cone.rotation.y = ga - PI / 2;
    const dx = x - gx, dz = PZ - WZ, dist = Math.hypot(dx, dz), off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - ga), Math.cos(Math.atan2(dx, dz) - ga))), lit = dist < 6.3 && off < 0.56; if (!over) sus = clamp(sus + dt * (lit ? (mv ? 1.5 : hid() ? -0.5 : 0.75) : -0.4), 0, 1); bar.style.width = sus * 100 + '%'; e.classList.toggle('hot', sus > 0.45); cone.material.opacity = 0.26 + sus * 0.25; cone.material.color.set(sus > 0.45 ? '#ff9a5a' : '#ffd27a');
    shade.forEach((m, i) => { m.material.opacity = Math.abs(COVER[i] - x) < 1.05 ? 0.62 : 0.4; });
    // دەرگاکان: دوای لێدان دەکرێنەوە
    let out = 0; for (const [i, d] of doors.entries()) { if (!d.put) continue; d.t += dt; const o = clamp((d.t - 2.9) * 1.7, 0, 1) * (1 - clamp((d.t - 7.2) * 1.7, 0, 1)); d.m.rotation.y = o * 1.75; d.lit.visible = o > 0.05; if (d.t > 3.2 && d.t < 7.4) { out = 1; kid.g.visible = true; animate(kid, dt, d.x, -1.95, clamp((x - d.x) * 0.5, -1.2, 1.2) * (d.t < 5 ? 1 : 0), false, 1, { reach: d.t > 5.2 ? 0.8 : 0 }); if (d.t > 6) baskets[i].visible = false; if (!over && Math.abs(x - d.x) < 2.3 && !hid()) { sfx.no(); message(t('منداڵەکە بینیتی!'), 1500); finish('kid'); } } } if (!out) kid.g.visible = false;
    if (sus >= 1 && !over) { sfx.no(); message(t('کێیە لەوێ؟'), 1500); finish('guard'); } if (n >= max && x > 13.6) finish('win'); else if (n >= max && !hint) { hint = 1; message(t('هەموویان گەیشتن! بە بێدەنگی بڕۆ بۆ کۆتایی کۆڵانەکە'), 3200); }
    look(clamp(x, -9, 10) * 0.86, 3.5, 8.8, x * 0.92 + 0.5, 0.95, -1);
  }; s.tick(0.01);
}
function end(k, n) {
  save(); if (!n) return ui.toast(t(k === 'quit' ? 'گەڕایتەوە ماڵەوە. شەوێکی تر.' : 'هیچ سەبەتەیەک نەگەیشت. شەوێکی تر هەوڵ بدەرەوە.'));
  if (k === 'win' || k === 'quit') { N().n += n; later('secret', 2 + Math.floor(Math.random() * 3)); return scene({ who: 'بەرەبەیان', tag: t('نهێنییەکانی شەو'), text: 'لە پەنجەرەیەکەوە ڕووناکییەک داگیرسا و دەنگی پێکەنینی منداڵێک هات. کەس نازانێت کێ بوو. ئەمە لە دەفتەرەکەشدا نانووسرێت.', opts: [['خوا دەیزانێت، ئەوە بەسە', () => ({ text: t('{x} ماڵ بەیانییەکی جیاوازیان بینی.', { x: num(n) }), q: 'sirr', d: fx(0, 0, 3 + n * 3) })]] }); }
  scene({ who: k === 'kid' ? 'باوکی منداڵەکە' : 'پاسەوانی شەو', tag: t('نهێنییەکانی شەو'), text: k === 'kid' ? 'باوکەکە بە چاوی پڕ لە فرمێسکەوە هاتە دەرەوە: ئەوە تۆ بوویت؟ نازانم چی بڵێم. تەنها داوا دەکەم کەس نەزانێت.' : 'ئەوە تۆیت؟ وتم دزە! ئەو هەموو سەبەتەیە... کەواتە ئەوە تۆ بوویت. بە خەڵک بڵێم؟', opts: [
    ['تکایە با لە نێوانماندا بمێنێت', () => { N().n += n; return { text: 'سەری لەقاند و چراکەی کوژاندەوە: من هیچم نەبینی. شەوێکی خۆش.', q: 'sirr', d: fx(0, 1, 2 + n) }; }], ['بەڵێ، با هەموو کەس بزانێت', () => ({ text: 'سبەینێ هەموو کەس زانی. منداڵەکە ئیتر بە شەرمەوە بەلای دووکانەکەتدا تێدەپەڕێت.', q: 'sirr', d: fx(0, -2, -7) })]] });
}
addEvents({ secret: { go: () => visit('secret', 'men', () => scene({ who: 'کڕیارێک بە چرپە', text: 'بیستووتە؟ کەسێک شەوانە خواردن لەبەر دەرگای هەژاران دادەنێت و کەس نازانێت کێیە. تۆ هیچ نازانیت؟', opts: [
  ['ئەوەی دەبێت بیناسێت، دەیناسێت', () => ({ text: 'کەمێک سەیری کردیت، ئینجا زەردەخەنەیەکی کرد و هیچی تری نەپرسی.', q: 'sirr', d: fx(0, 1, 6) })], ['با لە نێوانماندا بێت... من بووم', () => ({ text: 'پێش ئێوارە هەموو گەڕەک زانی. ئافەرینیان لێ کردیت، بەڵام شتێکی گرانبەها لە دەستت چوو.', d: fx(0, 0, -6) })]] })) } });
export const nightCard = () => `<section class="night"><h4>${t('نهێنییەکانی شەو')}</h4><p>${t('دوای عیشا، سەبەتە لەبەر دەرگای هەژاران دابنێ بەبێ ئەوەی کەس بتبینێت. هەر سەبەتەیەک: {x}', { x: iqd(PRICE) })}</p><button class="go" data-night="go" ${nightOpen() ? '' : 'disabled'}>${t(N().d === S.day ? 'ئەمشەو تەواو بوو' : S.time < 19.5 * 60 ? 'دوای عیشا دەکرێتەوە' : 'بڕۆ')}</button></section>`;
