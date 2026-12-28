// ───────── ژیان لە دەرەوەی دووکان: خێزان، ماڵ، ئاوەدانیی شار، دووکانی دووەم و پیکاب ─────────
import { ME, startShift } from './shift.js';
import { isWhite, whiteBuy, teamDay, WHITE_BUY, S, save, consume, addDayHook, priceNow, toPayday } from './state.js';
import { PROJECTS, HOME_ITEMS, MANAGERS, PAY_DAYS, PAY_MAX, PAY_RAISE, SHOP2, TRUCK_COST, TRUCK_OFF, byId, OPEN_MIN, iqd, num, pick, rand, clamp, r250 } from './data.js';
import { t } from './i18n.js';
import { amana, baraka, sendMoney, giveCharity } from './faith.js';
import { scene, fx, refreshWorld, excused } from './events.js';
import { STORIES, FACES, storyState, speakLine } from './stories.js';
import { onShelf, inBoxes, level, feast, fasting } from './state.js';
import { W } from './world.js';
import { site, share, phase, built, doneCount, cityPics, stockShelves, parking } from './town.js';
import { decoCards } from './deco.js';
import { mgrAt } from './branch.js';
import { farmUse, farmLabel, handTalk, setGarden } from './farm.js';
import { faceKid, kids, SONS, greetHome, setGuest, guestSpot, kidSpot } from './home.js';
import { startDrive } from './drive.js';
import { burn } from './ride.js';
import { say } from './customers.js';
import { sfx, voice } from './audio.js';
import { voiceOf } from './evoices.js';
import { me } from './player.js';
import { ui } from './ui.js';

const H = () => S.home;
/** کامێرا ڕوو لە قسەکەرەکە دەکات، بە شێوەیەک کە لە سەرەوەی پەنجەرەکە دیار بێت */
function look(x, z, h) { const d = Math.max(0.5, Math.hypot(me.x - x, me.z - z)); me.yaw = Math.atan2(me.x - x, me.z - z); me.pitch = Math.max(-1, Math.atan2(h - 1.62, d) - 0.24); hooks.cut(); }
let hooks = {};
export const setLifeHooks = h => { hooks = h; };
/** بەشی زیادە بۆ لاپەڕەی ماڵ (ڕاوەماسی لە extra.js) */
export const MORE = [], giveFamily = d => fam(d);
const fam = d => { H().fam = clamp(H().fam + d, 0, 100); };
const free = () => {};            // کۆتایی دیمەنێک کە بەشێک نییە لە ڕووداوەکانی دووکان

// ───────── خێزان: گفتوگۆی ڕۆژانە لەگەڵ منداڵەکان ─────────
// w: 0 ئەحمەد، 1 یوسف | وەڵام: l قسەی تۆ، say قسەی منداڵەکە، text گێڕانەوە، f خێزان، a ئەمانەت، b بەرەکەت، m پارە
export const TALKS = [
  { w: 0, text: 'بابە، مامۆستاکەم دەڵێت باوکت ڕاستگۆترین دووکاندارە. ڕاستە؟', o: [{ l: 'هەوڵ دەدەم وا بم. تۆش هەمیشە ڕاست بڵێ', say: 'بەڵێن بێت بابە.', f: 8, b: 3, q: 'sidq' }, { l: 'بەڵێ، من باشترینم!', say: 'منیش بە هەموو قوتابییەکان دەڵێم!', f: 3, b: -2 }] },
  { w: 1, text: 'بابە... بە تۆپەکەم شووشەی پەنجەرەکەم شکاند.', o: [{ l: 'سوپاس کە ڕاستت وت. با پێکەوە چاکی بکەینەوە', say: 'بەڕاستی توڕە نیت؟ ئیتر لە حەوشە یاری دەکەم.', f: 11, b: 4, m: -4000, q: 'sidq' }, { l: 'ئیتر تۆپ نییە! بڕۆ ژوورەوە!', say: 'خۆزگە نەموتبا.', f: -10, b: -3 }] },
  { w: 0, text: 'سوورەتی الملکم لەبەر کرد! گوێم لێ دەگریت؟', o: [{ l: 'بێگومان. دانیشە، گوێم لێتە', say: 'ئامادەیت؟ بسم الله...', text: 'بە دەنگێکی خۆش خوێندی و تەنها یەک هەڵەی هەبوو.', f: 13, b: 6 }, { l: 'ئێستا ماندووم، سبەینێ', say: 'باشە... سبەینێ.', f: -8, b: -3 }] },
  { w: 1, text: 'بابە، ئەو ماشینە یارییەم بۆ بکڕە! بۆ ئەحمەد مەیکڕە، ئەو گەورەیە.', o: [{ l: 'بۆ هەردووکتان دەکڕم، وەک یەک', say: 'باشە... کەواتە پێکەوە پێشبڕکێ دەکەین!', f: 9, a: 2, b: 6, m: -10000, q: 'adl' }, { l: 'باشە، تەنها بۆ تۆ', say: 'سوپاس بابە!', text: 'ئەحمەد هیچی نەوت، بەڵام ئەو شەوە زوو چوو نوست.', f: -5, b: -5, m: -5000, q: 'adl' }, { l: 'ئەمڕۆ نا. با سەرەتا یارییەکانت کۆ بکەینەوە', say: 'باشە بابە.', f: 2 }] },
  { w: 0, text: 'بابە، دەتوانم سبەینێ لە دووکان یارمەتیت بدەم؟', o: [{ l: 'بەڵێ! یەکەم وانە: کێشانە بە تەواوی', say: 'هەموو کارتۆنەکان خۆم هەڵدەگرم!', text: 'سبەینێ بارەکان بە یارمەتیی ئەحمەد زووتر دەگەنە کۆگا.', f: 11, b: 3, q: 'kayl', fast: 1 }, { l: 'تۆ هێشتا بچووکیت', say: 'هەموو جارێک وا دەڵێیت.', f: -5 }] },
  { w: 1, text: 'بابە، بۆچی هەموو ڕۆژێک دووکانەکە دادەخەیت و دەچیت بۆ مزگەوت؟', o: [{ l: 'چونکە ڕزق لای خوایە. لەگەڵم وەرە بۆ مزگەوت', say: 'با پێڵاوەکانم لەپێ بکەم!', f: 11, b: 8, q: 'ahl' }, { l: 'کە گەورە بوویت تێدەگەیت', say: 'من گەورەم! شەش ساڵم!', f: -2 }] },
  { w: 0, text: 'بابە، یوسف کتێبەکەمی دڕاند!', o: [{ l: 'هەردووکتان دانیشن. با گوێ لە یوسفیش بگرین', say: 'وتی بە ئەنقەست نەبوو... باشە، لێی خۆش دەبم.', f: 9, a: 1, b: 4, q: 'afw' }, { l: 'یوسف هەمیشە کێشە دروست دەکات!', say: 'بابە، ئەو تەنها شەش ساڵە.', text: 'یوسف گوێی لێ بوو. بە بێدەنگی چووە ژوورەکەی.', f: -9, b: -3, q: 'zann' }] },
  { w: 1, text: 'ئەو کوڕەی سەر کوچەکە پێڵاوی نییە. دەتوانم پێڵاوەکانی خۆمی پێ بدەم؟', o: [{ l: 'بەڵێ کوڕم. جلێکیشی بۆ دەهێنم و پێکەوە دەیبەین', say: 'پێڵاوە سوورەکانم بۆ ئەو. ئەو خێراترە!', f: 12, a: 2, b: 11, m: -8000, q: 'rahma' }, { l: 'نا، پێڵاوەکانت گران بوون', say: 'بەڵام پێی ساردە بابە.', f: -5, b: -6, q: 'rahma' }] },
  { w: 0, text: 'هەموو هاوڕێکانم مۆبایلیان هەیە. بۆ منیش یەکێک دەکڕیت؟', o: [{ l: 'سەرەتا کتێبێک تەواو بکە، ئینجا قسە دەکەین', say: 'ئەی ئەگەر دوو کتێبم تەواو کرد؟', f: 6, b: 2 }, { l: 'باشە، ئێستا بۆت دەکڕم', say: 'تۆ باشترین باوکیت!', text: 'لەو ڕۆژەوە کەمتر دێتە لات و کەمتر لە حەوشە یاری دەکات.', f: -7, b: -2, m: -60000 }] },
  { w: 1, text: 'بابە، خەوم لێ ناکەوێت. چیرۆکێکم بۆ بگێڕەوە.', o: [{ l: 'چیرۆکی پێغەمبەر یوسف عليه السلام، وەک ناوی خۆت', say: 'ئەی دوای ئەوەی خستیانە بیرەکەوە... چی...', text: 'پێش ئەوەی چیرۆکەکە تەواو ببێت، خەوی لێ کەوت.', f: 13, b: 5 }, { l: 'زۆر ماندووم، خۆت بنوو', say: 'شەو باش بابە.', f: -7 }] },
  { w: 0, text: 'لە ڕێگا پێنج هەزارم دۆزییەوە! شیرینی پێ بکڕین؟', o: [{ l: 'هی خۆمان نییە. با بەدوای خاوەنەکەیدا بگەڕێین', say: 'لەوانەیە هی ئەو پیرەمێردەی بەردەم مزگەوت بێت.', text: 'خاوەنەکەیتان دۆزییەوە. ئەحمەد هەموو ڕێگاکە سەری بەرز بوو.', f: 9, a: 4, b: 5, q: 'luqata' }, { l: 'بەختت هەیە! بیخەرە گیرفانت', say: 'بەڵام بابە، تۆ وتت...', f: -4, a: -5, b: -8, q: 'amanat' }] },
  { w: 1, text: 'بابە، ئەمە بۆ تۆیە! لە خەرجییەکەی خۆم بۆم کڕیت.', o: [{ l: 'خۆشترین دیارییە لە ژیانمدا', say: 'دوو خورمایە! یەکێکیانم خوارد.', f: 14, b: 4, q: 'hadiya' }, { l: 'پارەکەت بە فیڕۆ دا', say: 'ببورە بابە.', f: -13, b: -3 }] },
];
const EIDI = { w: 1, text: 'جەژنت پیرۆز بابە! جەژنانەکەمان کوا؟', o: [{ l: 'فەرموون، بۆ هەریەکەتان پێنج هەزار', say: 'پێنج هەزار! ئەحمەد، سەیرکە!', f: 14, b: 4, m: -10000, q: 'adl' }, { l: 'دواتر، ئێستا کارم هەیە', say: 'بابە، ئەمڕۆ جەژنە.', f: -9 }] };
const LONELY = { w: 2, text: 'منداڵەکان هەموو شەوێک دەپرسن بابە کەی دێتەوە. دوێنێ یوسف لەبەر دەرگاکە خەوی لێ کەوت.', o: [{ l: 'ڕاست دەکەیت. ئەمشەو هی ئێوەیە', text: 'مۆبایلەکەت دانا و تا درەنگانێک پێکەوە یاریتان کرد.', f: 24, b: 6, q: 'rahma' }, { l: 'دووکانەکە بێ من ناڕوات', text: 'کەس وەڵامی نەدایەوە. لە ژوورەکەوە گوێت لێ بوو یوسف پرسی: بابە لێمان توڕەیە؟', f: -8, b: -5 }] };
const LINES = [['بابە، سەیری ئەم بەردە جوانە بکە!', 'ئەمڕۆ چەند کڕیارت هەبوو؟', 'وانەکانم تەواو کرد!', 'بابە، وەرە یاری بکەین!'], ['بابە هاتەوە! بابە هاتەوە!', 'من ئەسپم! ڕێگام بدە!', 'مریشکە سپییەکە هی منە!', 'بابە، بەرزم بکەرەوە!']];
for (const x of [...TALKS, EIDI]) { speakLine('kl'[x.w], x.text); for (const o of x.o) { speakLine('s', o.l); speakLine('kl'[x.w], o.say); } }
for (const o of LONELY.o) speakLine('s', o.l); LINES.forEach((a, i) => a.forEach(s => speakLine('kl'[i], s)));

const evening = () => !S.open && S.time > OPEN_MIN + 5;
const todayTalk = () => { const f = feast(); if (H().talk === S.day) return null; if ((f === 'fitr' || f === 'adha') && H().eid !== S.day) return EIDI; if (H().fam < 28 && S.day - (H().lonely || -9) > 3) return LONELY; return TALKS[H().n % TALKS.length]; };
function play(x) {
  const w = x.w === 2 ? 0 : x.w, v = x.w === 2 ? '' : 'kl'[w]; H().talk = S.day; if (x.w !== 2) { const c = faceKid(w, me); look(c.x, c.z, w ? 0.85 : 1.0); } if (x === EIDI) H().eid = S.day; else if (x === LONELY) H().lonely = S.day; else H().n++;
  scene({ who: x.w === 2 ? 'دایکی منداڵەکان' : SONS[w], text: x.text, voice: v, tag: t('ماڵەوە'), then: free, opts: x.o.map(o0 => [o0.l, () => {
    const o = excused(o0, x.o, q => (q.m || 0) >= 0 || S.money + q.m >= 0); fam(o.f || 0); if (o.fast) S.ev.fast = Math.max(S.ev.fast || 0, S.day + 1); const d = fx(o.m || 0, o.a || 0, o.b || 0); d[3] = o.f; return { say: o.say, text: o.text, q: o.q, voice: v, d };
  }, (o0.m || 0) < 0 && S.money + o0.m < 0]) });
}
function touchSon(i) {
  const x = todayTalk(); if (x && (evening() || x === EIDI || S.time <= OPEN_MIN)) return play(x);
  const c = kids[i], s = pick(LINES[i]); if (c.bubble) return; const show = d => { say(c, t(s), Math.max(3, d + 0.4)); c.o.g.children.at(-1).position.y = 2.1; }, id = voiceOf(s, 'kl'[i]); if (id) voice({ id }, '', true, false, { show }); else show(0); if (H().pat !== S.day) { H().pat = S.day; fam(3); }
}

// ───────── میوان ─────────
const GUESTS = {
  rahim: { name: 'مام ڕەحیم', v: 'd', text: 'وتم با سەرێک لە دراوسێکەم بدەم. چۆنن منداڵەکان؟', bye: 'ماڵت ئاوەدان بێت. دراوسێی وا هەر یەکێکی هەبێت بەسە.' },
  karim: { name: 'حاجی کەریم', v: 'e', text: 'بەم گۆچانەوە تا ئێرە هاتم، تەنها بۆ ئەوەی پێکەوە دانیشین.', bye: 'خوا منداڵەکانت بپارێزێت. ئەمشەو تەنیا نەبووم.' },
  hemin: { name: 'هێمن', v: 'm', text: 'لە کار گەڕامەوە و وتم بێمە لات. ئەم ماڵە هەمیشە ڕووناکە.', bye: 'سوپاس کاکە. جاری داهاتوو میوانی منن.' },
  imam: { name: 'ئیمامی مزگەوت', v: 'i', text: 'ئەحمەد لە فێرگەی قورئان زۆر پێشکەوتووە. هاتم خۆم پێت بڵێم.', bye: 'خوا بەرەکەت بخاتە ماڵتان و خواردنتان.' },
};
for (const g of Object.values(GUESTS)) { speakLine(g.v, g.text); speakLine(g.v, g.bye); }
const SWEET = ['baklava', 'kulicha', 'sweets', 'dates', 'honey', 'walnut'];
['فەرموو، چا و ئەوەی لە ماڵەوە هەیە', 'زۆر ماندووم، با بۆ ڕۆژێکی تر بێت'].forEach(s => speakLine('s', s));
function maybeGuest() {
  const h = H(); if (h.guest?.day === S.day || !h.items.diwan || S.day - (h.guest?.day ?? -9) < 3 || Math.random() > 0.5) return;
  const list = ['rahim', 'imam', ...(storyState('karim').n ? ['karim'] : []), ...(storyState('hemin').n > 1 ? ['hemin'] : [])].filter(k => k !== h.guest?.who); h.guest = { day: S.day, who: pick(list), on: 1 }; setGuest(h.guest.who);
}
function hostGuest() {
  const g = H().guest; if (!g?.on) return; { const p = guestSpot(); if (p) look(p.x, p.z, 0.75); } const x = GUESTS[g.who], sw = SWEET.find(k => onShelf(k) + inBoxes(k)); const end = () => { g.on = 0; hooks.fade(() => setGuest(null)); };
  scene({ who: x.name, text: x.text, voice: x.v, tag: t('میوان'), then: end, opts: [
    [sw ? t('چا و {x} لە دووکانەکەوە دەهێنم', { x: t(byId[sw].name) }) : t('شیرینی بۆ دەکڕم و چا دەم دەکەم ({x})', { x: iqd(5000) }), () => { if (sw) { consume(sw, 1); hooks.goods(); } fam(7); return { say: x.bye, voice: x.v, text: 'منداڵەکان لەگەڵ میوانەکە دانیشتن و گوێیان لە چیرۆکەکانی گرت.', q: 'dayf', d: [...fx(sw ? 0 : -5000, 2, 9, 'ڕێزت لە میوانەکەت گرت'), 7] }; }, !sw && S.money < 5000],
    ['فەرموو، چا و ئەوەی لە ماڵەوە هەیە', () => { fam(4); return { say: x.bye, voice: x.v, q: 'dayf', d: [...fx(0, 1, 5, 'ڕێزت لە میوانەکەت گرت'), 4] }; }],
    ['زۆر ماندووم، با بۆ ڕۆژێکی تر بێت', () => { fam(-4); return { text: 'میوانەکە بە زەردەخەنەوە هەستا، بەڵام چاکەکەی لەسەر دەستی مایەوە.', d: [...fx(0, -2, -5), -4] }; }],
  ] });
}

// ───────── باخچە، مریشک و تەنوور ─────────
const SAY_BEDS = ['سەوزەی باخچەکە پێگەیشت', 'باخچەی حەوشە'];
function tendBeds() {
  const h = H(); if (h.grow >= 3) return scene({ who: SAY_BEDS[0], text: 'تەماتە و خەیارەکان سوور و سەوزن. ئەمانە بە دەستی خۆت ڕواون.', tag: t('ماڵەوە'), then: free, opts: [
    ['بۆ دووکانەکە: دوو کارتۆنی تازە', () => { for (const id of ['tomato', 'cucumber']) { const n = byId[id].box, have = onShelf(id) + inBoxes(id); S.avg[id] = Math.round((S.avg[id] || byId[id].cost) * have / (have + n)); S.boxes.push({ id, n, exp: S.day + 5, x: 0, z: -99 }); } reset(); return { text: 'دوو کارتۆن چوونە کۆگا. هیچ تێچوویان نییە، تەنها ڕەنجی خۆتن.', q: 'ghars', d: fx(0, 0, 2) }; }],
    ['بۆ خێزانەکەم', () => { fam(8); S.food = Math.min(100, S.food + 30); reset(); return { text: 'یوسف یەکەم تەماتەی هەر لەوێدا خوارد.', d: [...fx(0, 0, 3), 8] }; }],
    ['بۆ دراوسێکان و هەژاران', () => { reset(); S.given += 15000; return { text: 'ئەحمەد و یوسف سەبەتە بە سەبەتە لە دەرگاکانیان دا.', q: 'ghars', d: fx(0, 4, 11, 'بەروبوومی باخچەکەت بەش کرد') }; }],
  ] });
  if (h.wet === S.day) return ui.toast(t('ئەمڕۆ ئاودراون. سبەینێ دیسان ئاویان بدە.')); h.wet = S.day; h.grow++; sfx.splash(); fam(1); refreshWorld(); ui.toast(t(h.grow >= 3 ? 'باخچەکە پێگەیشت! دەتوانیت لێی بکەیتەوە.' : 'باخچەکەت ئاو دا'), 'good'); save();
  function reset() { h.grow = 0; h.wet = S.day; hooks.goods(); refreshWorld(); }
}
/** کرێکارەکە: ئاودان، یان لێکردنەوەی سەوزەی پێگەیشتوو بۆ کۆگا */
setGarden(give => { const h = H(); if (h.wet === S.day) return 0; h.wet = S.day; if (h.grow >= 3) { h.grow = 0; for (const id of ['tomato', 'cucumber']) give(id, byId[id].box); } else h.grow++; setTimeout(refreshWorld); return 1; });
function eggs() {
  const h = H(), n = h.eggs; if (!n) return ui.toast(t('هێشتا هێلکە نییە. بەیانی سەیری بکەرەوە.')); h.eggs = 0; h.eggN = (h.eggN || 0) + n; sfx.place(); refreshWorld();
  if (fasting()) S.food = Math.min(100, S.food); else S.food = Math.min(100, S.food + n * 5); fam(2); const gift = h.eggN >= 12; if (gift) { h.eggN = 0; baraka(3, 'هێلکەت بۆ دراوسێکەت نارد'); } ui.hud(); save(); ui.toast(t(gift ? '{x} هێلکە! بەشێکیت بۆ مام ڕەحیم نارد' : '{x} هێلکەی تازە بۆ خێزانەکەت', { x: num(n) }), 'good');
}
/** یاریی کورتی تەنوور: کە دەرزییەکە گەیشتە بەشە سەوزەکە، نانەکە دەربهێنە */
let bake = null;
function startBake() {
  if (H().bread === S.day) return ui.toast(t('ئەمڕۆ نانت کردووە. سبەینێ هەویری تازە.')); bake = { n: 0, ok: 0, k: 0, dir: 1, spot: rand(0.3, 0.75), v: 0.62 }; hooks.pause(true); const e = document.getElementById('mini');
  e.hidden = false; e.className = 'aim'; e.innerHTML = `<p></p><div><b></b><u></u></div><button>${t('دەربهێنە!')}</button>`; e.querySelector('button').onpointerdown = ev => { ev.preventDefault(); pull(); }; aimText();
}
const aimText = () => { const e = document.getElementById('mini'), w = 0.17 - bake.n * 0.02; e.querySelector('p').textContent = t('نانی {a} لە {b}: کە سوور بووەوە، دەریبهێنە!', { a: num(bake.n + 1), b: num(4) }); e.querySelector('b').style.cssText = `left:${(bake.spot - w / 2) * 100}%;width:${w * 100}%`; };
function pull() {
  if (!bake || bake.off > 0) return; const w = 0.17 - bake.n * 0.02, ok = Math.abs(bake.k - bake.spot) < w / 2 + 0.012; ok ? (bake.ok++, sfx.place()) : sfx.no(); document.querySelector('#mini p').textContent = t(ok ? 'سوور و گەرم! نانێکی تەواو' : bake.k < bake.spot ? 'هێشتا هەویرە!' : 'سووتا!'); bake.off = 0.8; bake.n++;
}
function tickBake(dt) {
  if (!bake) return; if (bake.off > 0) { if ((bake.off -= dt) > 0) return; if (bake.n >= 4) return doneBake(); bake.spot = rand(0.25, 0.8); bake.k = 0; bake.dir = 1; bake.v += 0.13; aimText(); }
  bake.k += dt * bake.v * bake.dir; if (bake.k > 1) { bake.k = 1; bake.dir = -1; } if (bake.k < 0) { bake.k = 0; bake.dir = 1; } document.querySelector('#mini u').style.left = bake.k * 100 + '%';
}
function doneBake() {
  const n = bake.ok; bake = null; const e = document.getElementById('mini'); e.hidden = true; e.className = ''; e.innerHTML = ''; H().bread = S.day; refreshWorld(); fam(2 + n); const shop = n >= 3 && level() >= 3;
  if (shop) S.boxes.push({ id: 'tiri', n: n * 3, exp: S.day + 3, x: 0, z: -99 }); if (!fasting()) S.food = Math.min(100, S.food + n * 8); if (shop) hooks.goods();
  scene({ who: 'تەنووری ماڵەوە', text: [t('{a} نان لە {b} دانە باش دەرچوون.', { a: num(n), b: num(4) }), t(n === 4 ? 'بۆنەکەی هەموو کوچەکەی گرتەوە!' : n >= 2 ? 'منداڵەکان بە گەرمی خواردیان.' : 'یوسف وتی: بابە، ئەمە نانە یان خەڵووز؟'), shop ? t('ئەوەی زیادە چوو بۆ دووکانەکە.') : ''].filter(Boolean).join(' '), then: free, opts: [['الحمد لله', () => { save(); }]] });
}

// ───────── ئاوەدانیی شار ─────────
/** پڕۆژەی تەواوبووی نوێ (بۆ ئاهەنگی کردنەوە لە بەیانیدا) */
export const fresh = () => PROJECTS.filter(p => built(p.id) && !S.opened.includes(p.id)).map(p => p.id);
export function openProject(k, next) {
  const p = PROJECTS.find(q => q.id === k), s = site(k); S.opened.push(k); baraka(12, 'پڕۆژەیەکی خێرت تەواو کرد'); S.ev.hype = Math.max(S.ev.hype || 0, S.day + 1);
  hooks.fade(() => { hooks.play(); S.time = Math.max(S.time, 7 * 60 + 30); refreshWorld(); Object.assign(me, s.near ? { x: s.x + 1.2, z: 4.8, yaw: 0.1, pitch: 0.14 } : { x: s.x - 3, z: 4.7, yaw: Math.PI - 0.2, pitch: 0.16 }); hooks.cut(); });
  setTimeout(() => scene({ who: p.name, tag: t('تەواو بوو، الحمد لله'), text: p.done, opts: [['خوا لە هەمووان قبووڵی بکات', () => ({ text: t('ئەم پڕۆژەیە بە خێری تۆ دروست بوو. ئیتر کڕیاری زیاتر ڕوو لە گەڕەکەکە دەکەن.'), q: p.q, d: [0, 0, 12] })]], then: () => { hooks.home(next); } }), 900);
}
function spring() { if (fasting()) return ui.toast(t('بەڕۆژوویت')); S.water = 100; sfx.splash(); ui.sub('الحمد لله'); ui.hud(); }

// ───────── دووکانی دووەم ─────────
const B = () => S.shop2, mgr = b => (b.mgr === 'me' ? ME : MANAGERS[b.mgr]);
const FACE = k => `<img src="${FACES[k] || ''}" alt="">`;
export function buyBranch() {
  if (S.money < SHOP2.cost || level() < SHOP2.level || B()) return; hooks.closePC();
  scene({ who: 'کێ بەڕێوەی ببات؟', text: 'سێ کەس داوای کارەکەیان کردووە. هەریەکەیان ڕەوشتێکی هەیە، و تۆ بەرپرسیاری کارەکانیانیت.', then: free, pic: `<div class="cast three">${Object.entries(MANAGERS).map(([k, m]) => `<figure>${FACE(k)}<figcaption>${t(m.name)}</figcaption><p>${t(m.text)} ${t('مووچەی مانگانە')} ${iqd(m.wage)}.</p></figure>`).join('')}</div>`, opts: [...Object.entries(MANAGERS), ['me', ME]].map(([k, m]) => [m.name, () => {
    S.money -= SHOP2.cost; S.shop2 = { mgr: k, skill: m.skill, stock: 500000, issue: '', wait: 0, auto: 0, last: null, seen: S.day, wage: m.wage }; save(); ui.hud();
    return { text: 'مۆر لە گرێبەستەکە درا. با بچین و دەرگاکەی بکەینەوە!', then: () => { grand(); } };
  }]) });
}
function grand() {
  const s = site('shop2'); hooks.fade(() => { hooks.play(); refreshWorld(); Object.assign(me, { x: s.x + 0.6, z: 4.8, yaw: 0.05, pitch: 0.1 }); hooks.cut(); });
  setTimeout(() => scene({ who: `${S.name} ٢`, tag: t('ڕۆژێکی گەورە'), text: 'لە دووکانێکی بچووکەوە بۆ دوو دووکان. مام ڕەحیم لە دوورەوە هات تا یەکەم کڕیار بێت.', then: free, opts: [['بسم الله، دەرگاکە بکەرەوە', () => ({ text: 'بەیانییان قازانجەکەی لە ڕاپۆرتەکەتدا دەبینیت. جار جار سەردانی بکە، چونکە هەموو شتێک لە ڕاپۆرتدا نانووسرێت.', q: 'tijara', d: fx(0, 2, 5) })]] }), 900);
}
/** کۆتایی ڕۆژ: فرۆشتنی دووکانی دووەم */
export const branchBase = () => 900000 * B().skill * (0.7 + S.amana / 250 + S.baraka / 400) * (1 + doneCount() * 0.05);
addDayHook(d => {
  const h = H(); h.fam = Math.max(0, h.fam - (h.talk === S.day || h.pat === S.day ? 1 : 6)); if (h.guest) h.guest.on = 0; setGuest(null);
  if (h.fam >= 70) baraka(1.5); const b = B(); if (!b) return; const T = b.team || {}, mg = SHOP2.margin * (isWhite() ? 0.85 : 1), m = mgr(b), sales = r250(Math.min(branchBase() * (b.mgr === 'me' ? (b.shift === S.day ? b.boost : 0) : 1) * rand(0.85, 1.15) * (b.issue ? 0.8 : 1) * (1 + (T.stocker || 0) * 0.07 + (T.cashier || 0) * 0.08 + (T.cleaner || 0) * 0.04 + (T.courier || 0) * 0.1) * (isWhite() ? 2.4 : 1), b.stock * mg)), cogs = Math.round(sales / mg); b.stock = Math.max(0, b.stock - cogs); b.due = (b.due || 0) + b.wage / PAY_DAYS + teamDay(b.team); const pay = toPayday() ? 0 : r250(b.due), cost = SHOP2.rent + pay; if (pay) b.due = 0;
  S.money += sales - cost; S.total += sales; d.branch = sales - cogs - cost; b.last = { sales, profit: d.branch, day: S.day }; if (b.mgr === 'dana') b.skill = Math.min(1.3, b.skill + 0.03);
  if (b.issue) { if (++b.wait > 3 && ['gouge', 'scale'].includes(b.issue)) amana(-4, 'لە دووکانی دووەم سکاڵا هەیە'); } else if (b.mgr !== 'me' && Math.random() < 0.34 - (T.cleaner || 0) * 0.04) { b.issue = pick(m.issues); b.wait = 0; }
  if (b.auto) { const v = Math.max(0, Math.min(SHOP2.max - b.stock, (S.money - 60000) / 1.08)); if (v > 20000) { b.stock += v; S.money -= Math.round(v * 1.08); } }
});
const ISSUE = {
  gouge: ['نرخەکانم کەمێک بەرز کردەوە. خەڵک هەر دەکڕن! سەیرکە چەند قازانجە.', [{ l: 'بیانگەڕێنەرەوە بۆ نرخی ڕەوا. ناوی دووکانەکەم لە قازانج گرنگترە', say: 'باشە گەورەم. تێگەیشتم.', a: 6, b: 5, sk: -0.03, q: 'ihtikar' }, { l: 'باشە، با وا بێت', say: 'دەمزانی تێدەگەیت!', m: 40000, a: -13, b: -9, q: 'ihtikar' }]],
  scale: ['تەرازووەکە پەنجا گرام زیاتر نیشان دەدات. کەس هەستی پێ نەکردووە...', [{ l: 'ئێستا چاکی بکەرەوە، و مافی کڕیارەکان بگەڕێنەرەوە', say: 'ناوەکانیانم هەیە. هەر ئەمڕۆ دەستیان پێ دەکەم.', m: -15000, a: 9, b: 7, q: 'tatfif' }, { l: 'دواتر چاکی دەکەین', say: 'منیش وام دەوت.', a: -14, b: -13, q: 'tatfif' }]],
  slow: ['کڕیارەکان دەڵێن درەنگم. بەڵام کێشانەکەم هەرگیز هەڵە نەبووە.', [{ l: 'یارمەتیدەرێکت بۆ دەگرم', say: 'خوا پاداشتت بداتەوە. چۆکەکانم سوپاست دەکەن.', m: -15000, a: 2, b: 3, sk: 0.12 }, { l: 'کێشانە گرنگ نییە، تەنها خێرا بە', say: 'ئەمەم پێ ناکرێت. سی ساڵە وام.', a: -6, b: -4, q: 'tatfif' }]],
  debt: ['قەرزم دا بە سێ خێزان. ناوەکانیانم نووسی، بەڵام پرسم بە تۆ نەکرد.', [{ l: 'کارێکی باشت کرد. جاری داهاتوو پێشتر پێم بڵێ', say: 'بەسەرچاو. یەکێکیان هەر دوێنێ دایەوە.', m: -12000, a: 3, b: 9, q: 'dayn' }, { l: 'لە مووچەکەت دەیبڕم', say: 'ببڕە. من پەشیمان نیم.', a: -6, b: -7 }]],
  broke: ['سندووقێک زەیتی زەیتونم شکاند. دەمویست بیشارمەوە، بەڵام نەمتوانی.', [{ l: 'ڕاستگۆییت لە زەیتەکە گرانترە', say: 'ئیتر بە دوو دەست هەڵیدەگرم!', m: -12000, a: 3, b: 6, sk: 0.08, q: 'sidq' }, { l: 'لە مووچەکەت دەیبڕم', say: 'ڕاستە. هەڵەی خۆمە.', a: -2, sk: 0.02 }]],
  note: ['پارەیەکی ساختەیان پێ دام. نازانم چۆن بیناسمەوە.', [{ l: 'وەرە، فێرت دەکەم چۆن پارە دەپشکنیت', say: 'ئا! هێڵە زێڕینەکە! ئێستا زانیم.', m: -10000, a: 2, b: 3, sk: 0.13 }, { l: 'ئیتر هەڵەی وا قبووڵ ناکەم!', say: 'باشە... ببورە.', a: -2, sk: -0.07 }]],
};
const FINE = { sarkawt: 'بەخێر بێیت گەورەم! دوێنێ خەڵک ڕیزیان بەستبوو.', sherko: 'هەموو شتێک لە جێی خۆیەتی. فەرموو، تەرازووەکە خۆت بپشکنە.', dana: 'کاکە! ئەمڕۆ بە تەنیا هەموو ڕەفەکانم پڕ کردەوە!' }, OKS = ['ئافەرین، بەردەوام بە', 'مووچەکەت زیاد دەکەم، شایستەیت'];
for (const [k, m] of Object.entries(MANAGERS)) { speakLine(m.v, FINE[k]); for (const i of m.issues) { speakLine(m.v, ISSUE[i][0]); for (const o of ISSUE[i][1]) { speakLine('s', o.l); speakLine(m.v, o.say); } } } OKS.forEach(s => speakLine('s', s));
function visitManager() {
  if (B().mgr === 'me') { B().seen = S.day; return startShift(hooks); }
  const b = B(), m = mgr(b), info = b.last ? t('دوێنێ: فرۆشتن {a}، قازانج {b}. کاڵای ماوە {c}.', { a: iqd(b.last.sales), b: (b.last.profit < 0 ? '-' : '') + iqd(b.last.profit), c: iqd(b.stock) }) : t('کاڵای ماوە {c}.', { c: iqd(b.stock) }), pic = `<p class="tell">${info}</p>`; b.seen = S.day; { const p = mgrAt(); look(p.x, p.z, 1.3); }
  if (b.issue) { const [text, o] = ISSUE[b.issue]; return scene({ who: m.name, text, voice: m.v, pic, tag: t('دووکانی دووەم'), then: free, opts: o.map(q0 => [q0.l, () => { const q = excused(q0, o, y => (y.m || 0) >= 0 || S.money + y.m >= 0); b.issue = ''; b.wait = 0; b.skill = clamp(b.skill + (q.sk || 0), 0.6, 1.5); return { say: q.say, voice: m.v, q: q.q, d: fx(q.m || 0, q.a || 0, q.b || 0) }; }, (q0.m || 0) < 0 && S.money + q0.m < 0]) }); }
  scene({ who: m.name, text: FINE[b.mgr], voice: m.v, pic, tag: t('دووکانی دووەم'), then: free, opts: [[OKS[0], () => { const n = b.praise !== S.day; b.praise = S.day; if (n) b.skill = Math.min(1.5, b.skill + 0.01); }], ...(b.raise === S.day || b.wage >= PAY_MAX ? [] : [[OKS[1], () => { b.raise = S.day; b.wage = Math.min(PAY_MAX, b.wage + PAY_RAISE); b.skill = Math.min(1.5, b.skill + 0.05); return { text: t('لە سبەینێوە مووچەی مانگانەی {x} دەبێت، و بە دڵخۆشییەوە کار دەکات.', { x: iqd(b.wage) }), d: fx(0, 2, 3) }; }]])] });
}
/** بار بۆ دووکانی دووەم: way = 'by' دابینکەر، 'truck' پیکاب */
export function sendStock(v, way) {
  const b = B(); v = Math.min(v, SHOP2.max - b.stock); const cost = Math.round(v * (whiteBuy() ? WHITE_BUY : 1) * (way === 'truck' ? 1 - TRUCK_OFF : 1.08)); if (v < 1000 || cost > S.money || (way === 'truck' && !canDrive())) return; S.money -= cost;
  if (way !== 'truck') { b.stock += v; arrive(); return ui.toast(t('بارەکە گەیشتە دووکانی دووەم'), 'good'); } hooks.closePC(); trip(10, dm => { b.stock += Math.round(v * (1 - dm)); arrive(); report(dm, 'بارەکە گەیشتە دووکانی دووەم'); });
  function arrive() { stockShelves(); save(); ui.hud(); }
}

// ───────── پیکاب ─────────
export const canDrive = () => !!S.truck && !(S.open && !S.staff.cashier);
export function buyTruck() { if (S.truck || S.money < TRUCK_COST) return; S.money -= TRUCK_COST; S.truck = 1; hooks.rides?.(); refreshWorld(); sfx.truck(); save(); ui.hud(); ui.pc(); ui.toast(t('پیکابەکەت لە لای ماڵەکەت ڕاوەستاوە'), 'good'); }
function trip(load, done) {
  hooks.fade(() => { hooks.mode('drive'); startDrive({ load, el: document.getElementById('drive'), done: (dm, n) => { if (S.open) S.time = Math.min(S.time + 30, 21.9 * 60); hooks.fade(() => { hooks.play(); const p = parking(); Object.assign(me, { x: p.x + 3.4, z: 3, yaw: -1.2, pitch: -0.05 }); hooks.cut(); }); setTimeout(() => done(dm, n), 700); } }); });
}
function report(dm, title) { const clean = dm < 0.01; scene({ who: title, tag: t('پیکاب'), then: free, text: clean ? 'هیچ کاڵایەک نەشکا. لێخوڕینێکی زۆر باش!' : t('لە ڕێگا ٪{x}ی بارەکە زیانی پێ گەیشت. جاری داهاتوو هێواشتر.', { x: num(dm * 100) }), opts: [['الحمد لله، گەیشتینەوە', () => { if (clean) fx(0, 1, 1); }]] }); }
/** کڕینی کاڵا بە پیکاب: بارەکە لەگەڵ خۆت دەگەڕێتەوە */
export function fetchGoods(list) { burn('truck', 6);
  const from = S.pending.length; list(); const mine = S.pending.slice(from); mine.forEach(b => { b.t = 9999; b.own = 1; }); save();
  trip(mine.length, dm => { const all = mine.reduce((a, b) => a + b.n, 0); let lose = Math.round(all * dm); while (lose > 0) { const b = pick(mine); if (b.n > 1) b.n--; lose--; } mine.forEach((b, i) => { b.t = 0.6 + i * 0.15; }); save(); ui.hud(); report(dm, 'بارەکە گەیشتەوە'); });
}
function truckMenu() {
  scene({ who: 'پیکابەکەت', text: 'بۆ کوێ؟', then: free, opts: [
    ...(B() ? [['دووکانی دووەم', () => { travel('shop2'); }]] : []), ['لێخوڕین لە شار', () => { setTimeout(() => hooks.ride('truck'), 60); }], ['بەردەرگای دووکانەکەم', () => { travel('shop'); }], ['عەلوەی شار، بۆ کڕینی کاڵا', () => { setTimeout(() => hooks.openPC('buy'), 60); }], ['ڕاوەماسی لەگەڵ منداڵەکان', () => { setTimeout(() => hooks.openPC('home'), 60); }], ['هیچ کوێ', () => {}],
  ] });
}
export function travel(to) { hooks.fade(() => { hooks.play(); const s = site('shop2'); Object.assign(me, to === 'shop2' ? { x: s.x - 0.4, z: -0.8, yaw: -0.35, pitch: -0.08 } : { x: -2, z: 2.4, yaw: 0, pitch: 0 }); hooks.cut(); sfx.truck(); }); }

// ───────── دەستلێدان ─────────
export function lifeUse(u) {
  const f = { son0: () => touchSon(0), son1: () => touchSon(1), guest: hostGuest, beds: tendBeds, coop: eggs, tannur: startBake, trough: () => farmUse('trough'), cow: () => farmUse('cow'), flock: () => farmUse('flock'), hand: handTalk, spring, truck: truckMenu, manager: visitManager, plot: () => hooks.openPC(u.ref === 'shop2' ? 'grow' : 'city') }[u.type]; if (!f) return false; f(); return true;
}
export function lifeLabel(u) {
  if (['trough', 'cow', 'flock'].includes(u.type)) return farmLabel(u.type); const h = H(); return { son0: SONS[0], son1: SONS[1], guest: 'دانیشتن لەگەڵ میوان', beds: h.grow >= 3 ? 'لێکردنەوەی سەوزە' : h.wet === S.day ? '' : 'ئاودانی باخچە', coop: h.eggs ? 'کۆکردنەوەی هێلکە' : 'سەیرکردنی مریشکەکان', tannur: h.bread === S.day ? '' : 'نانکردن', hand: 'سڵاو لە کرێکارەکەت بکە', spring: 'ئاو خواردنەوە', truck: 'سواربوون', manager: 'قسەکردن لەگەڵ بەڕێوەبەر', plot: u.ref === 'shop2' ? 'کڕینی دووکانەکە' : 'یارمەتیدانی پڕۆژەکە' }[u.type];
}
/** ڕێنمایی کاتێک یاریزان لە ماڵەوەیە */
export function lifeHint(atHome) {
  if (!atHome || !kids.length) return null; if (H().guest?.on && guestSpot()) return { x: 'میوانت هاتووە. لەگەڵی دانیشە.', at: near(guestSpot()) }; const q = todayTalk(); if (q && evening()) return { x: 'منداڵەکانت دەیانەوێت قسەت لەگەڵ بکەن.', at: near(kidSpot(q.w === 2 ? 0 : q.w)) }; return null;
}
const near = p => (Math.hypot(p.x - me.x, p.z - me.z) < 1.7 ? null : p);
export function cameHome() { greetHome(); if (evening()) maybeGuest(); }
export function ateHome() { if (H().ate !== S.day) { H().ate = S.day; fam(3); } if (H().items.kitchen) S.food = 100; }
export const rides = () => hooks.rides();
export const tickLife = dt => tickBake(dt);
export function lifeMorning() {
  const out = [], h = H(), b = B(); if (h.items.coop && h.eggs) out.push(t('مریشکەکانت {x} هێلکەیان کردووە.', { x: num(h.eggs) })); if (h.items.garden && h.grow < 3) out.push(t('باخچەکەت ئاوی دەوێت.')); if (h.fam < 28) out.push(`<span class="minus">${t('منداڵەکان بیریان کردوویت. ئەمشەو کاتیان بۆ دابنێ.')}</span>`);
  if (b?.last) { out.push(t('دووکانی دووەم: قازانجی دوێنێ {x}.', { x: (b.last.profit < 0 ? '-' : '') + iqd(b.last.profit) })); if (b.issue) out.push(`<span class="minus">${t('{x} دەیەوێت لە دووکانی دووەم بتبینێت.', { x: t(mgr(b).name) })}</span>`); if (b.stock < 200000) out.push(`<span class="minus">${t('کاڵای دووکانی دووەم خەریکە تەواو دەبێت.')}</span>`); }
  return out;
}

// ───────── لاپەڕەکانی دەفتەر ─────────
export const PAGES = {
  home() {
    const h = H(), n = h.fam, w = n >= 70 ? 'خێزانەکەت دڵخۆشە. ماڵێکی ئارام بەرەکەت دەهێنێت.' : n >= 35 ? 'منداڵەکان دەیانەوێت زیاتر لەگەڵت بن.' : 'زۆر لە ماڵەوە نیت. ئەمشەو زووتر بگەڕێرەوە.';
    return `<div class="fam"><div class="sons">${[0, 1].map(i => `<figure>${FACE('son' + i)}<figcaption>${t(SONS[i])}</figcaption></figure>`).join('')}</div><div><h3>${t('دڵی خێزان')}</h3><i class="big"><u style="width:${n}%"></u></i><p>${t(w)}</p></div></div>
    <div class="rows grid2">${HOME_ITEMS.map(x => { const own = h.items[x.id], no = x.need && !h.items[x.need]; return `<div class="row2 ${own ? 'own' : ''}"><h3>${t(x.name)}</h3><p>${t(x.text)}</p>${own ? `<b>${t('هەیە')}</b>` : `<button class="go" data-home="${x.id}" ${no || S.money < x.cost ? 'disabled' : ''}>${no ? t(x.need === 'big' ? 'پێشتر ماڵ گەورە بکە' : 'پێشتر {x}', { x: t(HOME_ITEMS.find(q => q.id === x.need).name) }) : iqd(x.cost)}</button>`}</div>`; }).join('')}</div>${decoCards()}${MORE.map(f => f()).join('')}`;
  },
  city() {
    const p = cityPics(), n = doneCount(); return `<p class="lead">${t('ئەم پڕۆژانە بە خێر دروست دەبن، نەک بە زەکات. لە شەقامەکەوە دەیانبینیت چۆن بەرز دەبنەوە.')} ${n ? t('{x} پڕۆژەت تەواو کردووە، بۆیە کڕیاری زیاتر دێن.', { x: num(n) }) : ''}</p><div class="city2">${PROJECTS.map(x => { const v = Math.min(x.cost, S.city[x.id] || 0), ok = built(x.id), left = x.cost - v; return `<article class="${ok ? 'done' : ''}"><img src="${p[x.id]}" alt=""><h3>${t(x.name)}</h3><p>${t(x.text)}</p><i class="big"><u style="width:${v / x.cost * 100}%"></u></i>${ok ? `<b>${t('تەواو بوو')}</b>` : `<small>${num(v)} ${t('لە')} ${iqd(x.cost)}</small><div>${[10000, 50000].filter(a => a < left).map(a => `<button class="pale" data-fund="${x.id}" data-v="${a}" ${a > S.money ? 'disabled' : ''}>+ ${num(a)}</button>`).join('')}<button class="go" data-fund="${x.id}" data-v="${left}" ${left > S.money ? 'disabled' : ''}>${t('تەواوکردن')}</button></div>`}</article>`; }).join('')}</div>`;
  },
  branch() {
    const b = B(); if (!b) return ''; const m = mgr(b), k = canDrive(), wb = whiteBuy() ? WHITE_BUY : 1;
    return `<div class="two"><div><div class="fam"><div class="sons"><figure>${FACE(b.mgr)}<figcaption>${t(m.name)}</figcaption></figure></div><div><p>${t(m.text)}</p><p>${t('مووچەی مانگانە')} ${iqd(b.wage)} · ${t('توانا')} ٪${num(b.skill * 100)}</p></div></div>${b.mgr === 'me' ? `<p>${t(b.shift === S.day ? 'ئەمڕۆ لێرە کارت کرد. ئافەرین!' : 'ئەمڕۆ هێشتا نەچوویت. ئەو ڕۆژانەی ناچیت، دووکانەکە داخراوە.')}</p>` : ''}<div class="mgrs">${[...Object.entries(MANAGERS), ['me', ME]].map(([k, q]) => `<button class="pale" data-mgr="${k}" aria-pressed="${b.mgr === k}">${t(q.name)}${q.wage ? `<small>${iqd(q.wage)}</small>` : ''}</button>`).join('')}</div>${b.issue ? `<p class="minus">${t('دەیەوێت بتبینێت. سەردانی بکە.')}</p>` : ''}<button class="go wide" data-visit="1">${t('سەردانی دووکانی دووەم')}</button>${b.last ? `<h3>${t('ڕۆژی')} ${num(b.last.day)}</h3><table class="sum"><tr><td>${t('فرۆشتن')}</td><td>${iqd(b.last.sales)}</td></tr><tr class="net"><td>${t(b.last.profit < 0 ? 'زیان' : 'قازانج')}</td><td>${iqd(b.last.profit)}</td></tr></table>` : ''}</div>
    <div><h3>${t('کاڵای دووکانەکە')}</h3><i class="big"><u style="width:${b.stock / SHOP2.max * 100}%"></u></i><p>${iqd(b.stock)} ${t('لە')} ${num(SHOP2.max)}</p>${[150000, 500000].map(v => `<div class="ship"><b>${num(v)}</b><button class="pale" data-ship="by" data-v="${v}" ${b.stock >= SHOP2.max || v * 1.08 * wb > S.money ? 'disabled' : ''}>${t('دابینکەر')}<small>${iqd(v * 1.08 * wb)}</small></button><button class="go" data-ship="truck" data-v="${v}" ${b.stock >= SHOP2.max || !k || v * (1 - TRUCK_OFF) * wb > S.money ? 'disabled' : ''}>${t('پیکابی خۆم')}<small>${iqd(v * (1 - TRUCK_OFF) * wb)}</small></button></div>`).join('')}
    <button class="tick" data-auto aria-pressed="${!!b.auto}"><i></i>${t('هەموو شەوێک خۆی لە دابینکەرەوە پڕ بێتەوە')}</button>${S.truck && !k ? `<p>${t('بۆ لێخوڕین دووکانەکە دابخە یان کاشێرێک دابمەزرێنە.')}</p>` : ''}</div></div><div class="crews">${hooks.helpers('b')}</div>`;
  },
};
export function buyItem(id) { const x = HOME_ITEMS.find(q => q.id === id); if (!x || H().items[id] || S.money < x.cost || (x.need && !H().items[x.need])) return; S.money -= x.cost; H().items[id] = S.day; fam(x.fam); refreshWorld(); sfx.box(); save(); ui.hud(); ui.pc(); ui.toast(t(['coop', 'farm', 'cow'].includes(id) ? '{x} لە کێڵگەکەتە، لە دەرەوەی شار. نەخشەکە ببینە.' : '{x} لە ماڵەکەت زیاد کرا', { x: t(x.name) }), 'good'); }
export function fund(id, v) { const was = PROJECTS.map(p => phase(p.id)).join(); if (!sendMoney(id, v)) return; sfx.drawer(); if (PROJECTS.map(p => phase(p.id)).join() !== was) refreshWorld(); ui.hud(); ui.pc(); ui.toast(t(built(id) ? 'پڕۆژەکە تەواو بوو! سبەینێ دەکرێتەوە.' : 'خوا قبووڵی بکات'), 'good'); }

/** گۆڕینی بەڕێوەبەری دووکانی دووەم؛ me: خۆت کاری تێدا دەکەیت */
export function setMgr(k) { const b = B(), m = k === 'me' ? ME : MANAGERS[k]; if (!b || !m || b.mgr === k) return; const d = r250(b.due || 0); if (d > S.money) return ui.toast(t('پارەت بەش ناکات'), 'bad'); S.money -= d; Object.assign(b, { mgr: k, skill: m.skill, wage: m.wage, due: 0, issue: '', wait: 0 }); save(); ui.hud(); ui.pc(); }
