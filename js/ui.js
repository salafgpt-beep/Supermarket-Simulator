// ───────── ڕووکار: زانیاری، دەفتەری دووکان، کاشێر، پێوەری ئەمانەت و ڕاپۆرت ─────────
import { homeName } from './district.js';
import { setBudget, dayWhole } from './whole.js';
import { isTill, UPS, TOOLS, SUPPLIERS, TRUCK2_COST, CYCLE_COST } from './data.js';
import { lows, lowOf, known } from './tools.js';
import { goal, goalText, goalState, goalPage, weekReport, medalArt, starRow5, stars } from './goals.js';
import { DUTIES, M as mgr } from './manager.js';
import { CREW, TRAITS, STYLES, WALLS_C, FLOORS, DECOR, TRUCK_COST, TRUCK_OFF, SHOP2, PRODUCTS, EAT, FAMILY, FITR_FOODS, NISAB, PRAYERS, DEPTS, NOTES, NOTE_COLORS, STAGES, LEVELS, FIXTURES, STAFF, CITY, PARTNER, SEASONS, GOUGE, MAX_OFFERS, byId, num, dec, iqd, clock, r250 } from './data.js';
import { racks, WHITE, crewOf, S, save, level, onShelf, inBoxes, dayCosts, avgCost, reset, costNow, priceNow, order, newFixture, dateText, seasonOf, feast, feastName, isFriday, fasting, eat, consume, wageOf, owed, nextPay, toPayday } from './state.js';
import { t } from './i18n.js';
import { instClick, relabel } from './install.js';
import { TEXTS, amana, baraka, giveCharity, payZakat, zakatDue, wealth, hawl, monthProfit, PAYEES, stateParts, sendMoney } from './faith.js';
import { A, drawTags } from './assets.js';
import { buildStore, autoSpot, refreshBoxes } from './world.js';
import { pos, bill, change, givenSum, give, takeBack, clearGiven, confirm, answer, scan, nextItem, autoChange, cardPay, forgive, checkNote } from './checkout.js';
import { storyPage } from './stories.js';
import { choose, CAMERA_COST, payHelp } from './events.js';
import { call, acceptOrder, pickUp, hangUp, declineOrder, syncStaff, sendHome } from './staff.js';
import { sfx, setSound, saveTrack, hasTrack, khutbas, importKhutbas, voiceCount } from './audio.js';
import { TRACKS, KHUTBA_COUNT, KHUTBA_SERIES } from './lines.js';
import { reroute } from './customers.js';
import { live, weekCard, weekScore, weekDay, show, enterWeek, leaveWeek } from './week.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = n => `<svg viewBox="0 0 24 24"><use href="#i-${n}"/></svg>`;
const signed = n => (Math.round(n) === 0 ? iqd(0) : `<span class="${n > 0 ? 'plus' : 'minus'}">${iqd(n)} ${n > 0 ? '+' : '-'}</span>`);
const money = v => (v < 0 ? '-' : '') + iqd(v);
const wire = { to: 'dawla', v: 0, sure: '' };
const cart = {}; let tab = 'buy', dept = 'all', hooks = {};
export const setHooks = h => { hooks = h; };
const TABS = { buy: 'کڕین', price: 'نرخ', grow: 'گەورەکردن', look: 'دیزاین', staff: 'کارمەند', branch: 'دووکانی دووەم', white: 'هەینی سپی', car: 'ئۆتۆمبێل', empire: 'بازرگانی', memo: 'گەڕەک', bank: 'بانکی ئیسلامی', debt: 'قەرز و خێر', send: 'ناردنی پارە', city: 'شار', home: 'ماڵ', animal: 'ئاژەڵ', story: 'ئەرکەکان', goal: 'ئامانج', report: 'ڕاپۆرت' };
const TITLES = { memo: 'گەڕەک لەبیری دەمێنێت', tube: 'ئامرازی یوتیوبەران', empire: 'بازرگانی: کارگە، مۆڵ و خێر', bank: 'بانکی ئیسلامی', white: 'هەینی سپی', car: 'کڕین و فرۆشتنی ئۆتۆمبێل', buy: 'کڕینی کاڵا بە کۆ', price: 'نرخ و داشکاندن', grow: 'گەورەکردنی دووکان', look: 'دیزاینی دووکان', staff: 'کارمەندەکان', debt: 'دەفتەری قەرز و خێر', send: 'ناردنی پارە بە ئەلیکترۆنی', branch: 'دووکانی دووەم', city: 'ئاوەدانیی شار', home: 'ماڵ و خێزان', animal: 'بازاڕی ئاژەڵ', story: 'ئەرکەکان', goal: 'ئامانج و مەدالیا', report: 'قازانج و زیان' };
const ICON = { debt: 'debt', story: 'book' };
const page = k => (...a) => hooks.life.PAGES[k](...a);

export const ui = {
  iqd,
  labels() {                                                            // نووسینە جێگیرەکان (بۆ گۆڕینی زمان)
    const set = (id, s) => { $(id).textContent = t(s); };
    set('m-a', 'ئەمانەت'); set('m-b', 'بەرەکەت'); set('m-f', 'تێری'); set('m-w', 'ئاو'); set('b-exit', 'هەستان لە کاشێر'); set('b-turn', 'سووڕاندن'); set('b-done', 'تەواو'); set('tag', 'دووکانێکی کوردی، بە ئەمانەت و بەرەکەت');
    $('edit').firstElementChild.textContent = t('ڕەفەیەک ڕابکێشە بۆ شوێنی نوێ. بۆ سووڕاندن دەستی لێبدە.');
    $('b-drop').lastElementChild.textContent = t('دانان'); $('b-back').lastElementChild.textContent = t('گەڕاندنەوە'); $('b-gun').lastElementChild.textContent = t('نرخ'); $('b-run').lastElementChild.textContent = t('ڕاکردن'); $('b-jump').lastElementChild.textContent = t('بازدان'); $('b-pc').ariaLabel = t('دەفتەری دووکان'); $('b-menu').ariaLabel = t('مینیۆ');
    relabel(); $('b-white').textContent = t(WHITE ? 'گەڕانەوە بۆ یارییەکەم' : 'هەینی سپی'); $('b-week').hidden = WHITE; $('b-white').hidden = !!live(); if (WHITE) { document.querySelector('#title h1').textContent = t('هەینی سپی'); $('tag').textContent = hooks.plus?.whiteLine() || ''; } $('b-week').textContent = t(live() ? 'گەڕانەوە بۆ یارییەکەم' : 'تەحەدای هەفتانە'); if (live()) { document.querySelector('#title h1').textContent = t(live().name); $('tag').textContent = t(live().text); } $('b-name').textContent = `${t('ناوی دووکان')}: ${S.name}`; $('b-new').textContent = t('یاریی نوێ'); $('b-cloud').textContent = t('پاشەکەوتی ئۆنلاین'); $('b-install').textContent = t('دابەزاندن'); $('note').textContent = t('یارییەکە خۆکارانە پاشەکەوت دەکرێت.');
    document.querySelector('#namebox label').textContent = t('ناوی دووکانەکەت بنووسە'); document.querySelector('#namebox button').textContent = t('تەواو'); this.checkout(); this.call();
  },
  hud() {
    const l = level(), f = feast(), wk = live(); $('money').textContent = money(S.money); $('lvl').textContent = `${t('ئاستی')} ${num(l)}${LEVELS[l] ? ` · ${t('{x} کاڵا ماوە', { x: num(LEVELS[l] - S.xp) })}` : ''}`; if (wk) $('lvl').textContent = `★ ${show(wk, weekScore())} ${t('لە')} ${show(wk, wk.stars.find(x => weekScore() < x) ?? wk.stars[2]).replace(' دینار', '')}`;
    $('v-a').style.width = S.amana + '%'; $('v-b').style.width = S.baraka + '%'; for (const [k, v] of [['f', S.food], ['w', S.water]]) { $('v-' + k).style.width = v + '%'; $('v-' + k).parentElement.parentElement.classList.toggle('low', v < 15); } $('clock').textContent = clock(S.time);
    const wx = { rain: 'باران', snow: 'بەفر', hot: 'گەرما', cloudy: 'هەور' }[S.weather]; $('day').textContent = [wk ? t('ڕۆژی {a} لە {b}', { a: num(Math.min(weekDay(), S.week.days)), b: num(S.week.days) }) : `${t('ڕۆژی')} ${num(S.day)}`, isFriday() ? t('هەینی') : '', f ? t(feastName(f)) : t(dateText()), wx ? t(wx) : ''].filter(Boolean).join(' · ');
    const gl = goal(), gs = goalState(gl), gt = gl ? (gl.done ? `✓ ${t('ئامانج تەواو بوو')}` : gs.low ? goalText(gl) : `${goalText(gl)} · ${gs.cash ? `٪${num(gs.k * 100)}` : `${num(gs.v)}/${num(gs.n)}`}`) : '', ge = $('aim'); if (ge.dataset.k !== gt) { ge.dataset.k = gt; ge.textContent = gt; ge.hidden = !gt; ge.className = gl?.done ? 'on' : ''; } $('b-fast').classList.toggle('on', !!S.fast); $('b-fast').ariaPressed = !!S.fast;
    const b = $('toggle'), done = !S.open && hooks.canEndDay?.(), p = hooks.praying?.(); b.textContent = t(p ? 'داخراوە بۆ نوێژ' : S.open ? 'داخستن' : done ? (hooks.atHome?.() ? 'خەوتن' : 'چوونەوە بۆ ماڵ') : 'کردنەوەی دووکان'); b.className = (S.open ? 'open' : '') + ((!S.open && S.step === 3) || done ? ' pulse' : '');
  },
  goal(s) { if ($('goal').textContent !== s) $('goal').textContent = s; },
  toast(s, cls = '') { const d = document.createElement('div'); d.className = cls; d.textContent = s; $('toasts').append(d); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => d.remove(), 2700); },
  prompt(label, touch) {
    const p = $('prompt'), key = label + touch; if (p.dataset.k === key) return; p.dataset.k = key; p.innerHTML = label ? (touch ? '' : '<kbd>E</kbd>') + esc(label) : ''; $('cross').classList.toggle('hot', !!label); $('b-act').classList.toggle('off', !label); $('b-act').lastElementChild.textContent = label ? label.split(' ')[0] : '';
  },
  hand(b, canTake, cart) {
    const h = $('hand'), c = cart?.on; h.classList.toggle('empty', !b && !c); $('b-drop').lastElementChild.textContent = t(c ? 'بەردان' : 'دانان'); if (c) { h.firstElementChild.hidden = true; h.lastElementChild.textContent = `${t('عەرەبانە')} · ${t('{x} کارتۆن', { x: num(cart.load.length) })}`; } else if (b?.trash) { h.firstElementChild.hidden = true; h.lastElementChild.textContent = t('کیسەی زبڵ'); } else if (b) { h.firstElementChild.hidden = !!b.parcel; if (!b.parcel && h.firstElementChild.dataset.i !== b.id) { h.firstElementChild.dataset.i = b.id; h.firstElementChild.src = A.thumb[b.id]; } h.lastElementChild.textContent = b.parcel ? `${t('پاکەتی')} ${t(b.order.name)}` : `${t(byId[b.id].name)} · ${num(b.n)}`; } $('b-drop').hidden = !b && !c; $('b-back').hidden = !canTake;
  },
  sub(s, d = 0) { const e = $('sub'); e.textContent = s; e.className = 'on'; clearTimeout(e.k); e.k = setTimeout(() => { e.className = ''; }, Math.max(2600, d * 1000 + 300)); },

  // ───── دەفتەری دووکان ─────
  pc(open = true, to) {
    const el = $('pc'); if (to) tab = to; else if (open && el.hidden) tab = 'desk'; el.hidden = !open; if (!open) return; const top = el.querySelector('.body')?.scrollTop, cl = el.querySelector('.chips')?.scrollLeft, same = el.dataset.k === tab + dept; el.dataset.k = tab + dept; const apps = Object.entries(TABS).filter(([k]) => (k !== 'branch' || S.shop2) && !(['bank', 'empire', 'tube', 'memo'].includes(k) && (S.week || WHITE)) && !(k === 'empire' && level() < 8 && !S.emp && !S.tester && S.money < 5e6) && !(k === 'tube' && level() < 2) && !(WHITE && ['home', 'animal', 'city', 'story', 'send'].includes(k))), badge = { buy: lows().length, debt: S.debts.length, animal: hooks.ani?.bids(), white: WHITE && S.day % 100 > 89 ? 100 - S.day % 100 : 0 };
    el.innerHTML = `<div class="win"><div class="scr">${tab === 'desk' ? `<div class="desk"><header><b>${esc(S.name)}</b><span>${money(S.money)}</span><button class="x" data-close aria-label="${t('داخستن')}">${svg('x')}</button></header><nav>${apps.map(([k, v]) => `<button data-tab="${k}" class="a-${k}"><i>${svg(ICON[k] || k)}${badge[k] ? `<em>${num(badge[k])}</em>` : ''}</i>${t(v)}</button>`).join('')}</nav></div>`
      : `<div class="main"><div class="head"><i class="a-${tab}">${svg(ICON[tab] || tab)}</i><h2>${t(TITLES[tab])}</h2><b>${money(S.money)}</b><button class="x" data-close aria-label="${t('داخستن')}">${svg('x')}</button></div>${tab === 'buy' || tab === 'price' ? this.chips() : ''}<div class="body">${this['tab_' + tab]()}</div>${tab === 'buy' ? this.cartBar() : ''}</div>`}</div>
      <div class="task" role="tablist"><button data-tab="desk" class="start" aria-selected="${tab === 'desk'}" aria-label="${t('سەرەتا')}">${svg('grid')}</button><div>${apps.map(([k, v]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}" aria-label="${t(v)}" title="${t(v)}">${svg(ICON[k] || k)}</button>`).join('')}</div><time>${clock(S.time)}<small>${t('ڕۆژی')} ${num(S.day)}</small></time></div></div>`;
    if (same && top) el.querySelector('.body').scrollTop = top; if (cl && el.querySelector('.chips')) el.querySelector('.chips').scrollLeft = cl;
  },
  chips: () => `<div class="chips">${[['all', 'هەموو'], ...(tab === 'buy' ? [['low', 'کەم ماوە']] : []), ...Object.entries(DEPTS)].map(([k, v]) => `<button data-dept="${k}" aria-selected="${k === dept}">${t(v)}</button>`).join('')}</div>`,
  list(all) { const l = level(); const few = dept === 'low' ? lows() : null; if (few && tab !== 'buy') dept = 'all'; return PRODUCTS.filter(p => (tab !== 'buy' || !p.made) && (dept === 'all' || few?.includes(p.id) || p.dept === dept) && (all || p.level <= l)).sort((a, b) => (a.level > l) - (b.level > l) || (a.level > l ? a.level - b.level : 0)); },
  tab_buy() {
    const l = level(), kinds = new Set(racks().map(f => f.kind));
    const list = this.list(true), sup = S.sup || 'alwa', K = SUPPLIERS[sup].k, again = Object.entries(S.last || {}).filter(([id]) => byId[id]);
    return `<div class="sups">${Object.entries(SUPPLIERS).map(([k, s]) => `<button data-sup="${k}" aria-pressed="${k === sup}">${t(s.name)}</button>`).join('')}</div><p class="supt">${t(SUPPLIERS[sup].text)}</p>${again.length && !Object.values(cart).some(Boolean) ? `<button class="pale again" data-again>${t('داواکاریی پێشوو دووبارە بکەرەوە')} (${t('{x} کارتۆن', { x: num(again.reduce((a, [, n]) => a + n, 0)) })})</button>` : ''}${list.length ? '' : `<p>${t('هیچ کاڵایەک کەم نەماوە.')}</p>`}<div class="goods">${list.map(p => {
      if (p.level > l) return `<div class="item lock"><div class="pic"><img src="${A.thumb[p.id]}" alt=""></div><h3>${t(p.name)}</h3><p>${t('لە ئاستی {x}', { x: num(p.level) })}</p></div>`;
      const c = Math.round(costNow(p) * K), r = costNow(p) / p.cost, few = known().includes(p.id) && lowOf(p.id), n = cart[p.id] || 0, need = p.zones.find(z => kinds.has(z)) ? '' : t('پێویستی بە {x} هەیە', { x: t(FIXTURES[p.zones[0]].name) });
      return `<div class="item"><div class="pic">${few ? `<span class="tagk few">${t('کەم ماوە')}</span>` : ''}${r > 1.08 ? `<span class="tagk up">${t('گرانتر')}</span>` : r < 0.92 ? `<span class="tagk down">${t('هەرزانتر')}</span>` : ''}<img src="${A.thumb[p.id]}" alt=""></div><h3>${t(p.name)}</h3>
        <p><b>${iqd(c * p.box)}</b><br>${need || t('{a} دانە · هەتە {b}', { a: num(p.box), b: num(onShelf(p.id) + inBoxes(p.id)) })}</p>
        <div class="qty ${n ? 'on' : ''}"><button data-cart="${p.id}" data-d="1" aria-label="+ ${t(p.name)}">+</button><b>${num(n)}</b><button data-cart="${p.id}" data-d="-1" aria-label="- ${t(p.name)}">-</button></div><button class="auto ${S.autoBuy?.[p.id] ? 'on' : ''}" data-autobuy="${p.id}" aria-pressed="${!!S.autoBuy?.[p.id]}">${t('کڕینی خۆکار')}</button></div>`;
    }).join('')}</div>`;
  },
  cartTotal: (k = SUPPLIERS[S.sup || 'alwa'].k) => Math.round(Object.entries(cart).reduce((a, [id, n]) => a + n * costNow(byId[id]) * byId[id].box, 0) * k),
  cartBar() { const v = this.cartTotal(), base = this.cartTotal(1), min = SUPPLIERS[S.sup || 'alwa'].min, n = Object.values(cart).reduce((a, b) => a + b, 0); if (!n) return ''; return `<div class="pay"><span>${t('{x} کارتۆن', { x: num(n) })}</span><b>${iqd(v)}</b>${v > S.money ? `<span class="minus">${t('پارەت بەش ناکات')}</span>` : n < min ? `<span class="minus">${t('لانیکەم {x} کارتۆن', { x: num(min) })}</span>` : ''}${S.truck ? `<button class="go truck" data-fetch ${!hooks.life.canDrive() || base * (1 - TRUCK_OFF) > S.money ? 'disabled' : ''}>${t('بە پیکاب')} ${num(base * (1 - TRUCK_OFF))}</button>` : ''}<button class="go" data-order ${n < min || v > S.money ? 'disabled' : ''}>${t('کڕین')}</button></div>`; },
  tab_price() {
    return `<div class="bulk"><span>${t('هەموو نرخەکان')}</span><button class="pale" data-bulk="0">${t('وەک نرخی بازاڕ')}</button><button class="pale" data-bulk="-5">${t('٪٥ کەمتر')}</button><button class="pale" data-bulk="5">${t('٪٥ زیاتر')}</button></div><div class="goods">${this.list().map(p => {
      const v = S.prices[p.id], c0 = avgCost(p.id) || costNow(p), won = priceNow(p.id) - c0, r = v / p.market, off = S.offers.includes(p.id), note = v <= costNow(p) ? `<span class="minus">${t('زیان دەکەیت')}</span>` : r > GOUGE ? `<span class="minus">${t('گرانفرۆشی')}</span>` : r > 1.06 ? t('کەمێک گرانە') : `<span class="plus">${t('نرخی ڕەوا')}</span>`;
      return `<div class="item"><div class="pic">${off ? `<span class="tagk up">${num(priceNow(p.id))}</span>` : ''}<img src="${A.thumb[p.id]}" alt=""></div><h3>${t(p.name)}</h3><p>${t('بازاڕ')}: <b>${num(p.market)}</b><br>${t('قازانج')}: <b class="${won > 0 ? 'plus' : 'minus'}">${won < 0 ? '-' : ''}${num(won)}</b> (٪${num(Math.abs(won / c0 * 100))})<br>${note}</p>
        <div class="qty"><button data-price="${p.id}" data-d="250" aria-label="+">+</button><b>${num(v)}</b><button data-price="${p.id}" data-d="-250" aria-label="-">-</button></div><button class="offer ${off ? 'on' : ''}" data-offer="${p.id}">${t(off ? 'لابردنی داشکاندن' : 'داشکاندنی ٢٠٪')}</button></div>`;
    }).join('')}</div>`;
  },
  tab_grow() {
    const next = STAGES[S.stage + 1], l = level(), area = s => num(s.w * s.d), row = (h, d, key, cost, ok, why) => `<div class="row2"><h3>${h}</h3><p>${d}</p><button class="go" data-grow="${key}" ${!ok || S.money < cost ? 'disabled' : ''}>${ok ? iqd(cost) : why}</button></div>`;
    return `<div class="rows"><div class="row2"><h3>${t('ڕێکخستنی ڕەفەکان')}</h3><p>${t('ڕەفەکان بەو شێوەیە دابنێ کە خۆت دەتەوێت.')}</p><button class="go" data-arrange>${t('دەستپێکردن')}</button></div>
      ${next ? row(t('دووکانێکی گەورەتر'), t('لە {a} بۆ {b} مەتر دووجا. کرێی ڕۆژانە دەبێتە {c}.', { a: area(STAGES[S.stage]), b: area(next), c: iqd(next.rent) }), 'stage', next.cost, true) : ''}
      ${S.truck ? '' : row(t('پیکاب'), t('کاڵا خۆت لە عەلوە دەهێنیت و ٪{x} هەرزانترە.', { x: num(TRUCK_OFF * 100) }), 'truck', TRUCK_COST, true)}${S.truck === 1 ? row(t('پیکابی گەورە'), t('باری زیاتر دەبات و کاڵای عەلوە ٪{x} هەرزانترە.', { x: num(17) }), 'truck2', TRUCK2_COST, l >= 4, t('لە ئاستی {x}', { x: num(4) })) : ''}
      ${S.cycle ? '' : row(t('پایسکیل'), t('بۆ گەڕان بە شاردا، بێ سووتەمەنی.'), 'cycle', CYCLE_COST, true)}
      ${S.shop2 ? '' : row(t('دووکانی دووەم'), t('لە گەڕەکی نوێ، لەگەڵ بەڕێوەبەرێک کە خۆت هەڵیدەبژێریت.'), 'shop2', SHOP2.cost, l >= SHOP2.level, t('لە ئاستی {x}', { x: num(SHOP2.level) }))}
      ${S.ev.camera ? '' : row(t('کامێرای چاودێری'), t('هەر کە دزێک هاتە ژوورەوە ئاگادارت دەکاتەوە.'), 'camera', CAMERA_COST, l >= 2, t('لە ئاستی {x}', { x: num(2) }))}
      ${Object.entries(UPS).filter(([k]) => !S.up?.[k]).map(([k, u]) => row(t(u.name), t(u.text), k, u.cost, S.stage >= u.stage, t('دوای {x} جار گەورەکردن', { x: num(u.stage) }))).join('')}
      ${Object.entries(TOOLS).filter(([k]) => !S.tools?.[k]).map(([k, T]) => row(t(T.name), t(T.text) + (T.power ? ` ${t('کارەبای ڕۆژانە')} ${iqd(T.power)}` : ''), k, T.cost, l >= T.level, t('لە ئاستی {x}', { x: num(T.level) }))).join('')}
      <p class="cap">${hooks.design.note()}</p>
      ${Object.entries(FIXTURES).filter(([k, F]) => !F.hidden && (!F.one || !S.fixtures.some(f => f.kind === k)) && (k !== 'till' || S.fixtures.filter(f => f.kind === 'till').length < (S.up?.floor2 ? 3 : 1))).map(([k, F]) => row(t(F.name), `${k === 'till' ? t('خوارەوە: {a} لە ١، سەرەوە: {b} لە ٢', { a: num(S.fixtures.filter(f => f.kind === k && !f.fl).length), b: num(S.fixtures.filter(f => f.kind === k && f.fl).length) }) : `${t('ژمارەی ئێستا')}: ${num(S.fixtures.filter(f => f.kind === k).length)}`}${F.power ? ` · ${t('کارەبای ڕۆژانە')} ${iqd(F.power)}` : ''}`, k, F.cost, F.level <= l && (F.stage || 0) <= S.stage && (isTill(k) || !hooks.design.full()), F.level <= l && (F.stage || 0) <= S.stage ? t('سنوور پڕە') : F.level > l ? t('لە ئاستی {x}', { x: num(F.level) }) : t('دوای گەورەکردنی دووکان'))).join('')}</div>`;
  },
  tab_look() {
    const L = S.look, own = L.own, front = s => `<svg viewBox="0 0 120 74" class="front"><rect width="120" height="74" fill="${s.stone}"/><g stroke="#0002" stroke-width="1">${[18, 34, 50, 66].map((y, i) => `<path d="M0 ${y}h120"/>${[0, 1, 2, 3, 4, 5].map(k => `<path d="M${k * 22 + (i % 2) * 11} ${y - 16}v16"/>`).join('')}`).join('')}</g><rect x="14" y="6" width="92" height="15" rx="1" fill="${s.sign}" stroke="#d9ab4c" stroke-width="2"/>${[[22, 11], [84, 11]].map(([x, r]) => `<path d="M${x - r} 62V40a${r} ${r} 0 0 1 ${r * 2} 0v22z" fill="${s.trim[1]}"/><path d="M${x - r + 3} 60V40a${r - 3} ${r - 3} 0 0 1 ${r * 2 - 6} 0v20z" fill="#cfe6ea" stroke="${s.wood}" stroke-width="2.500"/>`).join('')}<path d="M40 74V42a13 13 0 0 1 26 0v32z" fill="${s.trim[2]}"/><path d="M43 74V42a10 10 0 0 1 20 0v32z" fill="${s.wood}"/><path d="M53 74V33" stroke="${s.panel}" stroke-width="2"/></svg>`;
    const sw = (list, key, cur) => `<div class="swatches">${list.map((x, i) => { const c = x.at(-1), have = !c || own[key + i], col = key === 'floor' ? x[2] : x[1]; return `<button data-paint="${key}" data-i="${i}" aria-pressed="${cur === i}" ${!have && S.money < c ? 'disabled' : ''}><i style="background:${col}" class="${key === 'floor' ? x[1] : ''}"></i>${t(x[0])}<small>${cur === i ? t('ئێستا') : have ? '' : num(c)}</small></button>`; }).join('')}</div>`;
    return `<div class="styles">${Object.entries(STYLES).map(([k, s]) => { const have = !s.cost || own['style' + k], on = L.style === k; return `<article class="${on ? 'on' : ''}">${front(s)}<h3>${t(s.name)}</h3><p>${t(s.text)}</p>${on ? `<b>${t('ئێستا')}</b>` : `<button class="${have ? 'pale' : 'go'}" data-style="${k}" ${!have && S.money < s.cost ? 'disabled' : ''}>${have ? t('هەڵبژاردن') : iqd(s.cost)}</button>`}</article>`; }).join('')}</div>
      <h3>${t('ڕەنگی دیوارەکان')}</h3>${sw(WALLS_C, 'wall', L.wall)}<h3>${t('زەوی')}</h3>${sw(FLOORS, 'floor', L.floor)}
      <h3>${t('ڕازاندنەوە')}</h3><div class="rows grid2">${Object.entries(DECOR).map(([k, d]) => `<div class="row2"><h3>${t(d.name)}</h3><p>${t(d.text)}</p>${!own[k] ? `<button class="go" data-decor="${k}" ${S.money < d.cost ? 'disabled' : ''}>${iqd(d.cost)}</button>` : d.feast ? `<button class="pale" data-decor="${k}">${t(L.show === k ? 'لابردن' : 'ئێستا دایبنێ')}</button>` : `<b>${t('هەیە')}</b>`}</div>`).join('')}</div>
      <h3>${t('لۆگۆی تابلۆکە')}</h3><div class="logo">${S.logo ? `<img src="${S.logo}" alt="">` : `<i></i>`}<p>${t('لۆگۆی کەناڵ یان وێنەیەک لەسەر تابلۆی دووکانەکەت دەردەکەوێت.')}</p><label class="go">${t('هەڵبژاردنی وێنە')}<input type="file" accept="image/*" data-logo hidden></label>${S.logo ? `<button class="pale" data-nologo>${t('لابردن')}</button>` : ''}</div>
      <h3>${t('ناوی کەناڵ')}</h3><div class="chan"><input type="text" maxlength="34" autocomplete="off" enterkeyhint="done" value="${esc(S.channel || '')}" placeholder="${t('ناوی کەناڵەکەت بنووسە')}" aria-label="${t('ناوی کەناڵ')}"><button class="go" data-chan>${t('دانان لەسەر تابلۆ')}</button></div><p>${t('لەژێر ناوی دووکانەکەدا و لە دیمەنی سەرەتادا دەردەکەوێت.')}</p>`;
  },
  tab_staff() {
    const l = level(), np = r250(nextPay()); return `${np ? `<p class="payday">${t(toPayday() ? 'ڕۆژی مووچە: دوای {a} ڕۆژ. ئامادە بکە: {b}' : 'ئەمڕۆ ڕۆژی مووچەیە: {b}', { a: num(toPayday()), b: iqd(np) })}</p>` : ''}<div class="crews">${Object.entries(STAFF).map(([k, s]) => { const on = S.staff[k], m = on && crewOf(k), need = (s.need && !s.need.some(q => S.home.items[q])) || (s.up && !S.up?.[s.up]), no = s.level > l || (s.stage || 0) > S.stage || (need && !on); return `<section class="${no ? 'off' : ''}"><header><h3>${t(s.name)}</h3><p>${t(s.text)}</p>${no ? `<b>${s.level > l ? t('لە ئاستی {x}', { x: num(s.level) }) : t(s.up ? (s.up === 'depot' ? 'سەرەتا «کۆگای گەورەی کۆ» بکڕە، لە بەشی «گەورەکردن»' : 'سەرەتا «قاتی سەرەوە» بکڕە، لە بەشی «گەورەکردن»') : need ? 'سەرەتا گەوڕ، کولانەی مریشک یان باخچە بکڕە، لە بەشی «ماڵ»' : 'دوای گەورەکردنی دووکان')}</b>` : ''}</header>${k === 'manager' && on ? `<nav class="duties">${Object.entries(DUTIES).map(([q, n]) => `<span data-k="${q}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3"/></svg>${t(n)}</span>`).join('')}<p>${t('ئەمڕۆ {a} کارتۆنی کڕیوە: {b}', { a: num(mgr().day === S.day ? mgr().box : 0), b: iqd(r250(mgr().day === S.day ? mgr().cost : 0)) })}</p></nav>` : k === 'designer' && on ? hooks.design.card() : ''}${no ? '' : `<div>${CREW[k].map(([name, sp, pay, trait, text], i) => { const me = m && m.c.i === i; return `<article class="${me ? 'on' : m ? 'rest' : ''}"><h4>${t(name)} <i class="tr ${trait}">${t(TRAITS[trait])}</i></h4><p>${t(text)}</p><span class="sp"><u style="width:${Math.min(100, (me ? m.sp : sp) / 1.9 * 100)}%"></u></span><footer><small>${s.wage ? `${iqd(me ? m.wage : wageOf(k, i))}<br>${t("لە مانگێکدا")}` : t('پارەی گەیاندن بۆ خۆی')}</small><button class="${me ? 'pale' : 'go'}" data-hire="${k}" data-i="${i}">${t(me ? 'دەستلێکێشانەوە' : m ? 'گۆڕین' : 'دامەزراندن')}</button></footer></article>`; }).join('')}</div>`}</section>`; }).join('')}${hooks.plus.helpers('a')}</div>`;
  },
  tab_debt() {
    const z = zakatDue();
    return `<div class="two"><div><h3>${t('قەرزی حەسەن لەلای خەڵک')}</h3>${S.debts.length ? `<div class="rows">${S.debts.map((d, i) => `<div class="row2"><h3>${esc(t(d.name))}</h3><p>${iqd(d.sum)} · ${t('ڕۆژی')} ${num(d.due)}</p><button class="pale" data-forgive="${i}">${t('لێخۆشبوون')}</button></div>`).join('')}</div>` : `<p>${t('هیچ قەرزێک نییە.')}</p>`}</div>
      <div><h3>${t('خێر بۆ هەژاران')}</h3><p>${t('کۆی خێر و زەکاتت')}: ${iqd(S.given)}</p><div class="box-btns" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 18px">${[1000, 5000, 25000].map(v => `<button class="pale" data-charity="${v}" ${v > S.money ? 'disabled' : ''}>${num(v)}</button>`).join('')}</div>
      <h3>${t('زەکات')}</h3><p>${z ? t('زەکاتی ئەم ساڵە: {x}', { x: iqd(z) }) : t(hawl() ? 'ماڵەکەت {x}ـە و نەگەیشتووەتە نیساب.' : 'ماڵەکەت {x}ـە. هێشتا ساڵی بەسەردا نەهاتووە.', { x: iqd(wealth()) })}</p>${z ? `<button class="go" data-zakat ${z > S.money ? 'disabled' : ''} style="margin-top:9px">${t('دانی زەکات')}</button>` : ''}
      ${S.ev.help ? `<h3 style="margin-top:18px">${t('قەرزی حەسەنی دراوسێکان')}</h3><p>${t('کەی توانیت بیدەرەوە، بێ هیچ زیادەیەک.')}</p><button class="go" data-payhelp ${S.money < S.ev.help ? 'disabled' : ''} style="margin-top:9px">${t('دانەوەی')} ${iqd(S.ev.help)}</button>` : ''}
      ${S.partner ? `<h3 style="margin-top:18px">${t('هاوبەشەکەت')}</h3><p>${t('چارەکێک لە قازانج و زیان بەش دەبات.')}</p><button class="go" data-buyout ${S.money < PARTNER.buyout ? 'disabled' : ''} style="margin-top:9px">${t('کڕینەوەی بەشەکەی')} ${iqd(PARTNER.buyout)}</button>` : ''}</div></div>`;
  },
  tab_send() {
    const z = zakatDue(), last = S.sent[0], parts = last?.to === 'dawla' ? stateParts(last.v, last.zakat) : null, top = parts && Math.max(...parts.map(p => p[1]));
    return `<div class="two wire"><div><div class="payees">${Object.entries(PAYEES).map(([k, n]) => `<button data-payee="${k}" aria-pressed="${wire.to === k}">${t(n)}</button>`).join('')}</div>
      <div class="amount"><span>${t('بڕی پارە')}</span><b>${iqd(wire.v)}</b><button data-amount="0" ${wire.v ? '' : 'disabled'}>${t('سڕینەوە')}</button></div><div class="adds">${[1000, 5000, 10000, 25000, 50000, 100000].map(v => `<button data-amount="${v}" ${wire.v + v > S.money ? 'disabled' : ''}>+ ${num(v)}</button>`).join('')}</div>
      <button class="go" data-send="1" ${wire.v ? '' : 'disabled'}>${wire.sure === 'khair' ? t('دڵنیایت؟ ناردنی {x}', { x: iqd(wire.v) }) : t('ناردنی خێر')}</button>
      ${z ? `<button class="go zk" data-send="zakat" ${z > S.money ? 'disabled' : ''}>${wire.sure === 'zakat' ? t('دڵنیایت؟ ناردنی {x}', { x: iqd(z) }) : t('ناردنی زەکات بۆ دەوڵەت: {x}', { x: iqd(z) })}</button>` : ''}</div>
      <div>${last ? `<div class="slip"><h3>${t('پسوولەی ژمارە {x}', { x: num(last.no) })}</h3><p>${t(last.zakat ? 'زەکات' : 'خێر')} · ${t(PAYEES[last.to])} · ${t('ڕۆژی')} ${num(last.day)}</p><b>${iqd(last.v)}</b>${parts ? `<p>${t(last.done ? 'دەوڵەت بەم شێوەیە دابەشی کرد:' : 'سبەینێ دەوڵەت بەم شێوەیە دابەشی دەکات:')}</p><div class="parts">${parts.map(([n, v]) => `<div><span>${t(n)}</span><i><u style="width:${v / top * 100}%"></u></i><span>${iqd(v)}</span></div>`).join('')}</div>` : `<p>${t('ڕاستەوخۆ پێیان گەیشت.')}</p>`}</div>` : `<p>${t('هێشتا هیچ پارەیەکت نەناردووە. ئەگەر بۆ دەوڵەتی بنێریت، خۆی بەسەر شایستەکاندا دابەشی دەکات.')}</p>${this.quote('masarif')}`}
      ${S.sent.length > 1 ? `<h3 style="margin-top:16px">${t('ناردنەکانی پێشوو')}</h3><table class="sum">${S.sent.slice(1, 9).map(r => `<tr><td>${t(r.zakat ? 'زەکات' : 'خێر')} · ${t(PAYEES[r.to])} · ${t('ڕۆژی')} ${num(r.day)}</td><td>${iqd(r.v)}</td></tr>`).join('')}</table>` : ''}</div></div>`;
  },
  sumTable(d, c) {
    const net = d.net ?? d.revenue - d.cogs - d.lost - d.spoiled - (d.home || 0) - (d.fine || 0) + (d.event || 0) + (d.branch || 0) - c.rent - c.power - c.wages, r = (h, v, all) => (v || all ? `<tr><td>${t(h)}</td><td>${signed(v)}</td></tr>` : '');
    return `<table class="sum">${r('فرۆشتن', d.revenue, 1)}${r('تێچووی کاڵای فرۆشراو', -d.cogs, 1)}${r('کرێی دووکان', -c.rent, 1)}${r('کارەبا', -c.power)}${r('مووچەی کارمەند', -c.wages)}${r('کاڵای بەسەرچوو', -d.spoiled)}${r('جیاوازیی باقی', -d.lost)}${r('خواردنی خۆت', -(d.home || 0))}${r('غەرامە', -(d.fine || 0))}${r('ڕووداوەکان', d.event || 0)}${r('دووکانی دووەم', d.branch || 0)}${r('بەشی هاوبەش', -(d.partner || 0))}<tr class="net"><td>${t(net >= 0 ? 'قازانج' : 'زیان')}</td><td>${signed(net)}</td></tr></table>`;
  },
  tab_goal() { return goalPage(); },
  tab_story() { return storyPage(); }, tab_home: page('home'), tab_bank: () => hooks.bank.page(), tab_empire: () => hooks.emp.page(), tab_tube: () => hooks.tube.page(), tab_memo: () => hooks.memo(), tab_white: () => hooks.plus.whitePage(), tab_car: () => hooks.plus.carPage(), tab_animal: () => hooks.ani.page(), tab_city: page('city'), tab_branch: page('branch'),
  tab_report() {
    const h = S.history.slice(-7), m = Math.max(1, ...h.map(d => Math.abs(d.net))), list = [...CITY.map(([n, v]) => [t(n), v]), [S.name, S.total, 1]].sort((a, b) => b[1] - a[1]), top = list[0][1];
    return `<button class="pale again" data-week7>${t('ڕاپۆرتی هەفتانە')}</button><div class="two"><div><h3>${t('ئەمڕۆ تا ئێستا')}</h3>${this.sumTable(S.today, dayCosts())}<p>${t('کڕیار: {a} · ڕۆیشتوو بەبێ کڕین: {b}', { a: num(S.today.served), b: num(S.today.left) })}</p></div>
      <div>${h.length ? `<h3>${t('ڕۆژانی پێشوو')}</h3><div class="days">${h.map(d => `<div><span>${d.net < 0 ? '-' : ''}${num(d.net / 1000)}</span><i class="${d.net < 0 ? 'neg' : ''}" style="height:${Math.abs(d.net) / m * 72}%"></i><span>${num(d.day)}</span></div>`).join('')}</div>` : ''}
      <h3>${t('گەورەترین مارکێتەکانی شار')}</h3><div class="city">${list.map((c, i) => `<div class="${c[2] ? 'me' : ''}"><span>${num(i + 1)}</span><span>${esc(c[0])}</span><i style="width:${Math.max(1.5, Math.sqrt(c[1] / top) * 100)}%"></i></div>`).join('')}</div></div></div>`;
  },

  // ───── کاشێر ─────
  checkout() {
    const el = $('pos'), c = pos.customer, low = c && pos.short && pos.stage === 'pay' ? change() - givenSum() : 0; $('short').hidden = !(low > 0); if (low > 0) $('short').textContent = t('باقییەکە {x} کەمە', { x: iqd(low) }); if (!c) { el.innerHTML = `<div class="mid"><b>${t(S.open ? 'چاوەڕێی کڕیار بە' : 'دووکان داخراوە')}</b>${S.open ? '' : t('بیکەرەوە تا کڕیار بێت.')}</div>`; return; }
    if (pos.stage === 'scan') {
      el.innerHTML = `<header><span>${t('کۆی گشتی')}</span><b>${iqd(pos.total)}</b></header><div class="list">${pos.scanned.map(i => `<div><span>${t(byId[i.id].name)}${i.kg ? ` <small>${dec(i.kg)} ${t('کیلۆ')}</small>` : ''}</span><span>${num(i.price)}</span></div>`).join('')}</div>${pos.weigh ? `<div class="mid"><b>${t(byId[pos.weigh.userData.it.id].name)}</b>${t('کاڵاکە لەسەر تەرازووە.')}</div><div class="acts"><button class="go full" data-weigh>${t('کێشان')}: ${dec(pos.weigh.userData.it.kg)} ${t('کیلۆ')}</button></div>` : nextItem() && pos.hand ? `<p class="tip">${t('دەست لە کاڵاکە بدە بۆ سکانکردن')}</p><div class="acts"><button class="go full scan" data-scan>${t('سکانی {x}', { x: t(byId[nextItem().userData.it.id].name) })} <small>${num(pos.scanned.length + 1)}/${num(c.items.length)}</small></button></div>` : ''}`; const li = el.querySelector('.list'); li.scrollTop = li.scrollHeight; return;
    }
    const head = `<header><span>${t('کۆی گشتی')}</span><b>${iqd(bill())}</b></header>`;
    if (pos.stage === 'ask') {
      const k = pos.ask.kind, who = c.name ? t(c.name) : '';
      el.innerHTML = head + (k === 'haggle' ? `<div class="mid"><b>${t('کڕیارەکە داوای {x} داشکاندن دەکات.', { x: iqd(pos.ask.cut) })}</b></div><div class="acts"><button class="go" data-ans="yes">${t('باشە، پیرۆزت بێت')}</button><button class="pale" data-ans="no">${t('نرخەکە ئەوەندەیە')}</button></div>`
        : k === 'debt' ? `<div class="mid"><b>${t('{x} دەیەوێت بیکڕێت بە قەرز.', { x: who })}</b>${t('چەند ڕۆژێکی تر دەیداتەوە، بەبێ هیچ زیادەیەک.')}</div><div class="acts"><button class="go" data-ans="yes">${t('بینووسە')}</button><button class="pale" data-ans="no">${t('ببورە، بە کاش')}</button></div>`
          : `<div class="mid"><b>${t('کڕیارێکی کەمدەرامەتە و پارەکەی بەش ناکات.')}</b></div><div class="acts"><button class="go" data-ans="qard">${t('قەرزی حەسەن')}</button><button class="go" data-ans="half">${t('خۆشبوون لە نیوەی')}</button><button class="pale" data-ans="all">${t('خۆشبوون لە هەمووی')}</button><button class="pale" data-ans="no">${t('ناتوانم')}</button></div>`); return;
    }
    if (pos.stage === 'card') { el.innerHTML = head + `<div class="mid"><b>${t('بە کارت پارە دەدات.')}</b></div><div class="acts"><button class="go full" data-card>${t('وەرگرتن بە کارت')}</button></div>`; return; }
    const due = change(), g = givenSum();
    el.innerHTML = head + `<div class="tender">${pos.tender.map((n, i) => `<button class="n${n} ${i === pos.fake ? 'bad' : ''}" data-check="${i}" aria-label="${num(n)}"></button>`).join('')}</div><dl><dt>${t('کڕیار داویەتی')}</dt><dd>${iqd(pos.paid)}</dd><dt>${t('باقی')}</dt><dd class="due">${iqd(due)}</dd><dt>${t('لە دەستتدایە')}</dt><dd class="${g === due ? 'ok' : g > due ? 'over' : ''}">${iqd(g)}</dd></dl>
      <div class="given">${pos.given.map((n, i) => `<button class="chip n${n}" data-take="${i}" aria-label="${num(n)}"></button>`).join('') || t(due ? 'پارە هەڵبژێرە بۆ باقییەکەی' : 'پارەکەی تەواوە')}</div>
      <div class="notes">${NOTES.slice(1).map(n => `<button class="note n${n}" data-note="${n}" aria-label="${num(n)}"><b>${num(n)}</b></button>`).join('')}</div>
      <div class="foot"><button class="pale" data-clear>${t('سڕینەوە')}</button>${S.tools?.change && due > 0 && g !== due ? `<button class="go teal" data-autochange>${t('باقیی خۆکار')}</button>` : ''}<button class="go ${g < due ? 'short' : ''}" data-pay>${g < due ? t('{x} کەمە', { x: num(due - g) }) : t(due ? 'پێدانی باقی' : 'تەواو')}</button></div>`;
  },
  call() {
    const el = $('call'), o = call.order; el.hidden = !o; el.className = ''; if (!o) return;
    if (call.ringing) { el.className = 'ring'; el.innerHTML = `<i><svg viewBox="0 0 24 24"><path d="M6.6 3.5l3 .5 1.2 4-2 1.6a13 13 0 0 0 5.6 5.6l1.6-2 4 1.2.5 3c-.2 1.6-1.4 2.7-3 2.6C9.900 19.500 4.500 14.100 4 6.500c-.1-1.600 1-2.800 2.600-3z" fill="currentColor"/></svg></i><b>${t('تەلەفۆن')}: ${t(o.name)}</b><div><button class="go" data-pick>${t('وەڵامدانەوە')}</button><button class="pale" data-hang>${t('داخستن')}</button></div>`; return; }
    el.innerHTML = `<b>${t('تەلەفۆن')}: ${t(o.name)}</b><small>${homeName(o.name)}</small><p class="hm">«${t(call.said.text)}»</p>${o.items.map(i => `${t(byId[i.id].name)} × ${num(i.n)}`).join('، ')}<br>${iqd(o.total)} + ${t('گەیاندن')} ${num(o.fee)}<div><button class="go" data-accept>${t('ئامادەی بکە')}</button><button class="pale" data-decline>${t('ناتوانم')}</button></div>`;
  },

  // ───── پەنجەرەکان ─────
  mini(on, text, btn) { let e = $('mini'); e.hidden = !on; if (!on) return e; e.innerHTML = `<p>${text}</p><i><u></u></i><button>${btn}</button>`; return e.querySelector('button'); },
  miniBar(v) { const u = $('mini').querySelector('u'); if (u) u.style.width = v + '%'; },
  modal(html, cls = '') { $('modal').innerHTML = `<div class="box ${cls}">${html}</div>`; $('modal').classList.toggle('scene', cls.startsWith('ev')); $('modal').hidden = false; hooks.pause(true); },
  closeModal() {  $('modal').hidden = true; hooks.pause(false); },
  quote: k => `<p class="ar">${TEXTS[k].ar}</p><p class="src">${TEXTS[k].src}</p>`,
  notice(k, text) { this.modal(`<h2>${t('ئاگاداری')}</h2><p>${text}</p>${this.quote(k)}<button class="go" data-resume>${t('تێگەیشتم')}</button>`, 'warn'); },
  meter() {
    const g = (k, name, text) => `<div class="gauge ${k[0]}"><div><span>${t(name)}</span><b>${num(S[k])} ${t('لە')} ${num(100)}</b></div><i><i style="width:${S[k]}%"></i></i><p>${t(text)}</p></div>`, have = Object.keys(EAT).filter(k => onShelf(k) + inBoxes(k) > 0), full = S.food > 96 && S.water > 96;
    this.modal(`<h2>${t('پێوەری ئەمانەت و بەرەکەت')}</h2>${g('amana', 'ئەمانەت', 'بە نرخی ڕەوا، باقیی تەواو و خزمەتی باش زیاد دەبێت. بە غش و گرانفرۆشی دادەبەزێت.')}${g('baraka', 'بەرەکەت', 'بە داخستن بۆ نوێژ، زەکات، خێر و قەرزی حەسەن زیاد دەبێت و کڕیاری زیاتر دێن.')}
      <p style="font-size:13px;color:var(--soft)">${t('ئەم ژمارانە تەنها بۆ یارییەکەن. بەرەکەتی ڕاستەقینە لەلای خوایە.')}</p><div class="log">${S.log.slice(0, 5).map(l => `<div><span>${t(l.why)}</span><b class="${l.d > 0 ? 'plus' : 'minus'}">${num(l.d)} ${l.d > 0 ? '+' : '-'}</b></div>`).join('')}</div>
      <h2 style="margin-top:16px">${t('خواردن و خواردنەوە')}</h2><p>${t('تێری')}: ${num(S.food)} · ${t('ئاو')}: ${num(S.water)}</p>${fasting() ? `<p>${t('بەڕۆژوویت. بەربانگ کاتژمێر {x}ـە.', { x: clock(PRAYERS[2][0]) })}</p>` : have.length ? `<div class="foods">${have.map(k => `<button data-eat="${k}" ${full ? 'disabled' : ''}><img src="${A.thumb[k]}" alt="">${t(byId[k].name)}</button>`).join('')}</div>` : `<p>${t('هیچ خواردنێک لە دووکانەکەدا نییە.')}</p>`}<button class="go" data-resume>${t('گەڕانەوە')}</button>`);
  },
  /** کۆکەرەوەی زەکات */
  collector() {
    const z = zakatDue(), w = wealth(), why = !hawl() ? 'هێشتا ساڵێکی تەواو بەسەر ماڵەکەتدا نەهاتووە، بۆیە ئەمساڵ زەکاتت لەسەر نییە.' : w < NISAB ? 'ماڵەکەت نەگەیشتووەتە نیساب، بۆیە زەکاتت لەسەر نییە.' : '';
    this.modal(`<h2>${t('کۆکەرەوەی زەکات هاتووە')}</h2>${this.quote('amwal')}<table class="sum"><tr><td>${t('پارە و کاڵای بازرگانی')}</td><td>${iqd(w)}</td></tr><tr><td>${t('نیساب')}</td><td>${iqd(NISAB)}</td></tr>${z ? `<tr class="net"><td>${t('زەکات (٢.٥٪)')}</td><td>${iqd(z)}</td></tr>` : ''}</table>${why ? `<p style="margin-top:8px">${t(why)}</p><button class="go" data-resume>${t('خوات لەگەڵ')}</button>` : `<div class="btns"><button class="go" data-zakat="c" ${z > S.money ? 'disabled' : ''}>${t('دانی زەکات')}</button><button class="pale" data-refuse>${t(z > S.money ? 'ئێستا پارەم پێ نییە' : 'نایدەم')}</button></div>`}`);
  },
  /** سەرفیترە: شەوی پێش جەژنی ڕەمەزان */
  fitr() {
    const have = FITR_FOODS.filter(k => onShelf(k) + inBoxes(k) >= FAMILY), c = byId.rice.market * FAMILY;
    this.modal(`<h2>${t('سەرفیترە')}</h2><p>${t('سبەینێ جەژنە. پێش نوێژی جەژن، بۆ هەر ئەندامێکی خێزانەکەت یەک ساع خۆراک بدە بە هەژاران: {x} کەس.', { x: num(FAMILY) })}</p>${this.quote('fitr')}<div class="foods">${have.map(k => `<button data-fitr="${k}"><img src="${A.thumb[k]}" alt="">${num(FAMILY)} × ${t(byId[k].name)}</button>`).join('')}</div>${have.length ? '' : `<button class="go" data-fitr="buy" ${c > S.money ? 'disabled' : ''}>${t('کڕینی {x} ساع برنج لە بازاڕ', { x: num(FAMILY) })}: ${iqd(c)}</button>`}<button class="pale" data-fitr="" style="width:100%;margin-top:9px">${t('ئێستا نایدەم')}</button>`);
  },
  /** ئامێری نرخی دەستی: لەبەردەم ڕەفە */
  gun(id) {
    const p = byId[id], v = S.prices[id], c = avgCost(id) || costNow(p), won = priceNow(id) - c;
    this.modal(`<div class="gun"><img src="${A.thumb[id]}" alt=""><div><h2>${t(p.name)}</h2><p>${t('بازاڕ')}: <b>${num(p.market)}</b> · ${t('قازانج')}: <b class="${won > 0 ? 'plus' : 'minus'}">${won < 0 ? '-' : ''}${num(won)}</b></p><div class="qty"><button data-gunp="${id}" data-d="250" aria-label="+">+</button><b>${num(v)}</b><button data-gunp="${id}" data-d="-250" aria-label="-">-</button></div></div></div><div class="btns"><button class="pale" data-gunp="${id}" data-d="0">${t('وەک نرخی بازاڕ')}</button><button class="go" data-resume>${t('تەواو')}</button></div>`);
  },
  sounds() { this.modal(`<h2>${t('دەنگەکان')}</h2><p>${t('فایلی دەنگ لە مۆبایلەکەتەوە هەڵبژێرە. لەسەر ئەم ئامێرە دەمێننەوە.')}</p><div class="sermons"><div><b>${t('وتارەکانی هەینی')}</b><span id="k-state">${t(KHUTBA_SERIES)} · ${t('{a} لە {b} دانراوە', { a: num(khutbas().length), b: num(KHUTBA_COUNT) })}</span></div><label class="go">${t('زیادکردن')}<input type="file" multiple accept="audio/*,.m4a,.mp3,.ogg,.zip,application/zip" data-khutba hidden></label></div><div class="nums">${Array.from({ length: KHUTBA_COUNT }, (_, i) => `<i class="${hasTrack('khutba' + (i + 1)) ? 'have' : ''}">${num(i + 1)}</i>`).join('')}</div><p>${t('دەنگی کارەکتەرەکان: {a} لە {b}', { a: num(voiceCount()[0]), b: num(voiceCount()[1]) })}</p>
    <div class="tracks">${Object.entries(TRACKS).map(([k, v]) => `<label class="${hasTrack(k) ? 'have' : ''}"><span>${t(v)}</span><span>${t(hasTrack(k) ? 'هەیە' : 'دانان')}</span><input type="file" accept="audio/*" data-track="${k}" hidden></label>`).join('')}</div><button class="go" data-menu>${t('گەڕانەوە')}</button>`); },
  /** لە یەکەم جاردا: دیمەن هەڵبژێرە */
  askView(done) { const fig = k => `<svg viewBox="0 0 150 92"><rect width="150" height="92" rx="4" fill="#cfe6ea"/><path d="M0 60h150v32H0z" fill="#d9b98a"/><path d="M14 22h42v38H14zM94 22h42v38H94z" fill="#a87040"/>${[26, 40, 54].map(y => `<path d="M16 ${y}h38M96 ${y}h38" stroke="#f3dfb4" stroke-width="2"/>`).join('')}${k ? '<circle cx="75" cy="40" r="10" fill="#8a5a30"/><path d="M63 37a12 12 0 0 1 24 0z" fill="#f4efe2"/><path d="M60 82c0-22 5-31 15-31s15 9 15 31z" fill="#8f7440"/><path d="M61 66h28v5H61z" fill="#b3202e"/>' : '<path d="M28 92c2-15 9-22 18-19l8 12zM122 92c-2-15-9-22-18-19l-8 12z" fill="#c99a72"/><circle cx="75" cy="42" r="2.500" fill="#fff" stroke="#1c2230"/>'}</svg>`; this.modal(`<h2>${t('چۆن دەتەوێت یاری بکەیت؟')}</h2><div class="views">${[[1, 'لە چاوەوە', 0], [3, 'لە پشتەوە', 1]].map(([v, n, k]) => `<button data-pickview="${v}">${fig(k)}<b>${t(n)}</b></button>`).join('')}</div><p>${t('دوایی لە مینیۆ دەیگۆڕیتەوە.')}</p>`); hooks.viewDone = done; },
  week7() { this.modal(`<h2>${t('ڕاپۆرتی هەفتانە')}</h2>${weekReport()}<button class="go" data-next>${t('بەردەوامبوون')}</button>`, 'wide'); },
  /** مەدالیایەکی نوێ */
  medal(k, n, lv) { const e = $('medal'); e.hidden = false; e.innerHTML = `${medalArt(lv, 'goal', 1)}<div><small>${t('مەدالیای نوێ')}</small><b>${t(n)}</b></div>`; e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(e.k); e.k = setTimeout(() => { e.hidden = true; }, 4300); },
  levelUp(l) { const n = PRODUCTS.filter(p => p.level === l).map(p => t(p.name)).join('، '); this.toast(`${t('گەیشتیتە ئاستی {x}', { x: num(l) })}${n ? ` · ${t('کاڵای نوێ')}: ${n}` : ''}`, 'good'); },
  dayReport(r) { this.modal(`<h2>${t('ڕۆژی {x} تەواو بوو', { x: num(r.day) })}</h2>${this.sumTable(r, r)}<p style="margin-top:7px">${t('{a} کڕیار · {b} کاڵا فرۆشرا', { a: num(r.served), b: num(r.sold) })}${r.orders ? ` · ${t('{x} گەیاندن', { x: num(r.orders) })}` : ''}</p>${dayWhole(r.whole)}${S.week ? '' : `<p>${t('ئەستێرەی دووکان')}: ${starRow5(r.stars || stars())}${r.aim ? ` · ${t(r.aim > 0 ? 'ئامانجی ڕۆژ تەواو بوو' : 'ئامانجی ڕۆژ تەواو نەبوو')}` : ''}</p>`}<button class="go" data-next>${t('بەردەوامبوون')}</button>`); },
  /** کۆتایی مانگ: زەکات و خێر */
  month() {
    const p = Math.max(0, monthProfit()), z = zakatDue(), o = [0.02, 0.05, 0.1].map(k => Math.max(250, Math.round(p * k / 250) * 250));
    this.modal(`<h2>${t('مانگەکە کۆتایی هات')}</h2><p>${t('قازانجی ئەم مانگە')}: ${signed(monthProfit())}</p>${this.quote('sadaqat')}${z ? `<p>${t('ساڵ بەسەر ماڵەکەتدا هاتووە. زەکات: {x}', { x: iqd(z) })}</p><button class="go" data-zakat ${z > S.money ? 'disabled' : ''}>${t('دانی زەکات')}</button>` : ''}
      ${p ? `<p style="margin-top:10px">${t('خێر بۆ هەژاران لە قازانجەکەت:')}</p><div class="btns">${o.map(v => `<button class="pale" data-charity="${v}" ${v > S.money ? 'disabled' : ''}>${iqd(v)}</button>`).join('')}</div>` : ''}<button class="go" data-next style="background:var(--ink)">${t('بەردەوامبوون')}</button>`);
  },
  partnerOffer() { this.modal(`<h2>${t('هاوبەشێک هاتووە')}</h2><p>${t('بازرگانێک {a} دەخاتە ناو دووکانەکەت. لەبری ئەوە چارەکێک لە قازانج و زیانی ڕۆژانە بەش دەبات. ئەمە قەرز نییە و سوودی تێدا نییە.', { a: iqd(PARTNER.capital) })}</p>${this.quote('riba')}<div class="btns"><button class="go" data-partner="1">${t('ڕازیم')}</button><button class="pale" data-partner="">${t('نەخێر، سوپاس')}</button></div>`); },
  morning(html) { this.modal(`<h2>${t('ڕۆژی')} ${num(S.day)} · ${t(SEASONS[seasonOf()])}</h2>${html}<button class="go" data-resume>${t('دەستپێکردنی ڕۆژ')}</button>`); },
  menu() {
    this.modal(`<h2>${t('وەستاندن')}</h2><div class="btns"><button class="go" data-resume style="grid-column:1/-1">${t('گەڕانەوە بۆ یاری')}</button><button class="go teal" data-studio>${t('کامێرای ڤیدیۆ')}</button><button class="go teal" data-intro="play">${t('دیمەنی سەرەتا')}</button><button class="pale" data-intro="set">${t(S.intro === 0 ? 'دیمەنی سەرەتا لە دەستپێکدا: نا' : 'دیمەنی سەرەتا لە دەستپێکدا: بەڵێ')}</button><button class="go teal" data-clean>${t('شاردنەوەی دوگمەکان')}</button>${live() ? `<button class="pale" data-week="home">${t('گەڕانەوە بۆ یارییەکەم')}</button>` : `<button class="pale" data-week="card">${t('تەحەدای هەفتانە')}</button>`}<button class="pale" data-view>${t(S.view === 3 ? 'دیمەن: لە پشتەوە' : 'دیمەن: لە چاوەوە')}</button><button class="pale" data-map>${t(S.map === 0 ? 'نەخشەی بچووک: نا' : 'نەخشەی بچووک: بەڵێ')}</button><button class="pale" data-tapwalk>${t(S.tap === 0 ? 'ڕۆیشتن بە دەستلێدان: نا' : 'ڕۆیشتن بە دەستلێدان: بەڵێ')}</button><button class="pale" data-sound>${t(S.sound ? 'دەنگ: کراوەیە' : 'دەنگ: داخراوە')}</button><button class="pale" data-daylen>${t('درێژیی ڕۆژ')}: ${t({ 0.5: 'زۆر درێژ', 0.7: 'درێژ', 1.5: 'کورت', 2: 'زۆر کورت' }[S.dayLen] || 'ئاسایی')}</button><button class="pale" data-gfx>${t({ low: 'گرافیک: سووک', mid: 'گرافیک: ناوەند', high: 'گرافیک: بەرز' }[S.gfx] || 'گرافیک: خۆکار')}</button><button class="pale" data-sounds>${t('بانگ، قورئان و وتار')}</button>${window === window.top ? `<button class="pale" data-cloud>${t('پاشەکەوتی ئۆنلاین')}</button>` : ''}<button class="pale" data-reset>${t('سەرەتا دەستپێکردنەوە')}</button></div>
      <label class="sens"><span>${t('خێرایی کامێرا')}</span><input type="range" min="0.4" max="2" step="0.1" value="${S.sens || 1}" data-sens></label><div class="keys"><b>${t('جووڵە')}</b><span>${t('جۆیستیک، یان')} W A S D</span><b>${t('دەستلێدان')}</b><span>${t('دوگمەی زەرد، یان E. بیگرە بۆ دانانی خێرا')}</span><b>G / R</b><span>${t('دانانی کارتۆن / گەڕاندنەوە لە ڕەفە')}</span><b>C / V / Q</b><span>${t('دەفتەر / دیمەن / وەڵامی سڵاو')}</span></div>`);
  },
};

const HANDLERS = {
  book: v => hooks.book(v), night: () => hooks.night(),
  deco: v => hooks.deco(v), decobuy: v => hooks.decoBuy(v), decoedit: (v, d) => hooks.decoEdit(v, +d.i),
  pal: (v, d) => (v === '' ? hooks.deskUp() : hooks.palMenu(+v, d.id)), bud: v => { setBudget(+v); hooks.deskUp(); }, parcel: v => hooks.parcel(v), pickview: v => { S.view = +v; ui.closeModal(); hooks.viewDone?.(); },
  map: () => { S.map = S.map === 0 ? 1 : 0; save(); ui.menu(); }, tapwalk: () => { S.tap = S.tap === 0 ? 1 : 0; save(); ui.menu(); },
  studio: () => { ui.closeModal(); hooks.studio(); }, clean: () => { ui.closeModal(); hooks.clean(true); },
  week7: () => ui.modal(`<h2>${t('ڕاپۆرتی هەفتانە')}</h2>${weekReport(Math.min(7, S.history.length) || 1)}<button class="go" data-unmodal>${t('داخستن')}</button>`, 'wide'), unmodal: () => { ui.closeModal(); hooks.pause(!$('pc').hidden); },
  intro: v => { if (v === 'set') { S.intro = S.intro === 0 ? 1 : 0; save(); return ui.menu(); } ui.closeModal(); hooks.intro(); },
  chan: (v, d, b) => { S.channel = b.previousElementSibling.value.trim(); b.previousElementSibling.blur(); hooks.sign(); save(); ui.toast(t(S.channel ? 'ناوی کەناڵ لەسەر تابلۆکە دانرا' : 'ناوی کەناڵ لابرا'), 'good'); },
  week: v => { if (v === 'card') return ui.modal(weekCard(), 'week'); if (v === 'x') return hooks.praying?.() ? ui.closeModal() : (ui.closeModal(), hooks.weekClosed?.()); save(); v === 'home' ? leaveWeek() : enterWeek(v === 'again'); },
  style: v => { const L = S.look, s = STYLES[v]; if (s.cost && !L.own['style' + v]) { if (S.money < s.cost) return; S.money -= s.cost; L.own['style' + v] = 1; } L.style = v; relook(); },
  paint: (v, d) => { const L = S.look, i = +d.i, c = (v === 'wall' ? WALLS_C : FLOORS)[i].at(-1); if (c && !L.own[v + i]) { if (S.money < c) return; S.money -= c; L.own[v + i] = 1; } L[v] = i; relook(); },
  decor: v => { const L = S.look, d = DECOR[v]; if (!L.own[v]) { if (S.money < d.cost) return; S.money -= d.cost; L.own[v] = 1; if (d.feast) L.show = v; } else L.show = L.show === v ? '' : v; relook(); },
  nologo: () => { S.logo = ''; relook(); },
  tab: v => ui.pc(true, v), dept: v => { dept = v; ui.pc(); }, close: () => hooks.closePC(),
  cart: (v, d) => { cart[v] = Math.max(0, Math.min(20, (cart[v] || 0) + +d.d)); ui.pc(); }, order: () => checkoutCart(),
  gunp: (v, d) => { if (S.week?.lock) return ui.toast(t('لەم تەحەدایەدا نرخەکان قوفڵ کراون.'), 'bad'); const p = byId[v]; S.prices[v] = +d.d ? Math.max(250, Math.min(r250(p.market * GOUGE), S.prices[v] + +d.d)) : p.market; sfx.scan(); drawTags(); ui.gun(v); },
  bulk: v => { if (S.week?.lock) return ui.toast(t('لەم تەحەدایەدا نرخەکان قوفڵ کراون.'), 'bad'); const l = level(); for (const p of PRODUCTS) if (p.level <= l) { const was = S.prices[p.id]; let x = +v ? r250(was * (1 + v / 100)) : p.market; if (+v && x === was) x += Math.sign(v) * 250; S.prices[p.id] = Math.max(250, +v > 0 ? Math.min(x, Math.max(was, Math.floor(p.market * GOUGE / 250) * 250)) : x); } drawTags(); save(); ui.pc(); ui.toast(t('هەموو نرخەکان گۆڕدران'), 'good'); },
  sup: v => { S.sup = v; ui.pc(); }, again: () => { const l = level(); for (const id in S.last) if (byId[id]?.level <= l) cart[id] = S.last[id]; ui.pc(); },
  autobuy: v => { (S.autoBuy ??= {})[v] = S.autoBuy[v] ? 0 : 1; if (S.autoBuy[v]) { const k = (S.known2 ??= []); if (!k.includes(v)) k.push(v); ui.toast(t('کە کەم بوو، خۆی یەک کارتۆن داوا دەکات'), 'good'); } save(); ui.pc(); },
  scan: () => scan(), autochange: () => autoChange(),
  price: (v, d) => {
    if (S.week?.lock) return ui.toast(t('لەم تەحەدایەدا نرخەکان قوفڵ کراون.'), 'bad');
    const p = byId[v], was = S.prices[v]; S.prices[v] = Math.max(250, Math.min(p.market * 3, was + +d.d)); drawTags(); ui.pc();
    if (S.prices[v] > p.market * GOUGE && was <= p.market * GOUGE) { amana(-8, 'نرخێکی زۆر گرانت دانا'); baraka(-4); ui.notice('ihtikar', t('نرخی {x} زۆر لە نرخی بازاڕ گرانترە. قۆرخکاری و گرانفرۆشی زیان بە خەڵک دەگەیەنێت و متمانەی کڕیار کەم دەکاتەوە.', { x: t(p.name) })); }
  },
  offer: v => { if (S.week?.lock) return ui.toast(t('لەم تەحەدایەدا نرخەکان قوفڵ کراون.'), 'bad'); const i = S.offers.indexOf(v); if (i < 0 && S.prices[v] <= 500) return ui.toast(t('ئەم نرخە زۆر کەمە بۆ داشکاندن'), 'bad'); if (i >= 0) S.offers.splice(i, 1); else if (S.offers.length >= MAX_OFFERS) return ui.toast(t('لە یەک کاتدا تەنها ٣ داشکاندن'), 'bad'); else S.offers.push(v); drawTags(); ui.pc(); },
  grow: v => (v === 'truck' ? hooks.life.buyTruck() : v === 'shop2' ? hooks.life.buyBranch() : grow(v)), home: v => hooks.life.buyItem(v), ani: v => hooks.ani.act(v), plus: (v, d) => hooks.plus.act(v, d), ph: (v, d) => hooks.phone(v, d), bank: (v, d) => hooks.bank.act(v, d), design: v => hooks.design.act(v), fix: (v, d) => hooks.fix(v, d), mgr: v => hooks.life.setMgr(v), tube: (v, d) => hooks.tube.act(v, d), mall: v => hooks.mall(v), cool: v => hooks.cool(v), emp: (v, d) => hooks.emp.act(v, d), road: v => hooks.road(v), stand: (v, d) => hooks.stand(+v, d.id), fund: (v, d) => hooks.life.fund(v, +d.v), ship: (v, d) => { hooks.life.sendStock(+d.v, v); if (!$('pc').hidden) ui.pc(); }, auto: () => { S.shop2.auto = S.shop2.auto ? 0 : 1; save(); ui.pc(); }, visit: () => { hooks.closePC(); hooks.life.travel('shop2'); }, fetch: () => fetchCart(), arrange: () => hooks.edit(), trip: v => hooks.extra.tripTo(v), inst: (v, d, el) => instClick(v, el, () => ui.closeModal()), hire: (v, d) => { const i = +d.i, c = S.crew[v]; const due = S.staff[v] ? owed(v) : 0; if (due) { if (S.money < due) return ui.toast(t('سەرەتا دەبێت مووچەی ڕۆژەکانی بدەیت: {x}', { x: iqd(due) }), 'bad'); S.money -= due; S.today.event = (S.today.event || 0) - due; c.due = 0; ui.toast(t('مووچەی ڕۆژەکانی درا: {x}', { x: iqd(due) }), 'good'); ui.hud(); } if (S.staff[v] && c?.i === i) S.staff[v] = false; else { if (S.staff[v]) { S.staff[v] = false; syncStaff(); } S.staff[v] = true; const old = (S.known ??= {})[v + i]; S.crew[v] = old || { i, sp: CREW[v][i][1], raise: 0, from: S.day }; S.known[v + i] = S.crew[v]; } syncStaff(); if (v === 'designer' && S.staff[v]) hooks.design.hired(); save(); ui.pc(); },
  forgive: v => { forgive(+v); ui.pc(); }, charity: (v, d, b) => { if (giveCharity(+v)) { ui.hud(); ui.toast(t('خوا قبووڵی بکات'), 'good'); $('pc').hidden ? (b.disabled = true) : ui.pc(); } },
  zakat: (v, d, b) => { if (payZakat()) { if (v === 'c') { ui.closeModal(); ui.hud(); return ui.toast(t('زەکاتەکەت وەرگیرا. خوا قبووڵی بکات'), 'good'); } ui.hud(); ui.toast(t('زەکاتەکەت درا. خوا قبووڵی بکات'), 'good'); $('pc').hidden ? (b.disabled = true) : ui.pc(); } },
  payee: v => { wire.to = v; wire.sure = ''; ui.pc(); }, amount: v => { wire.v = +v ? wire.v + +v : 0; wire.sure = ''; ui.pc(); },
  send: v => {
    const k = v === 'zakat' ? v : 'khair'; if (wire.sure !== k) { wire.sure = k; return ui.pc(); }
    const r = v === 'zakat' ? sendMoney('dawla', 0, true) : sendMoney(wire.to, wire.v); wire.sure = ''; if (!r) return ui.pc(); wire.v = 0; sfx.drawer(); ui.hud(); ui.pc(); $('pc').querySelector('.body').scrollTop = 0; ui.toast(t('پارەکە نێردرا. خوا قبووڵی بکات'), 'good');
  },
  buyout: () => { S.money -= PARTNER.buyout; S.partner = false; ui.pc(); }, payhelp: () => { if (payHelp()) { sfx.drawer(); ui.hud(); ui.pc(); ui.toast(t('قەرزی دراوسێکانت دایەوە. خوا بەرەکەت بکات'), 'good'); } }, ev: v => choose(+v), check: v => checkNote(+v), partner: v => { if (v) { S.partner = true; S.money += PARTNER.capital; } else S.ev.refused = 1; hooks.next(); },
  note: v => give(+v), take: v => takeBack(+v), clear: () => clearGiven(), weigh: () => scan(), ans: v => answer(v), card: () => cardPay(), pay: () => confirm(),
  accept: () => acceptOrder(), decline: () => declineOrder(), pick: () => pickUp(), hang: () => hangUp(), next: () => hooks.next(), resume: () => { ui.closeModal(); save(); hooks.resumed(); },
  refuse: () => { baraka(-18, 'زەکاتت نەدا بە کۆکەرەوەکە'); amana(-6); ui.notice('amwal', t('زەکات مافی هەژارانە لە ماڵەکەتدا. هەر کاتێک توانیت لە دەفتەری قەرز و خێرەوە بیدە.')); },
  fitr: v => { if (v) { if (v === 'buy') S.money -= byId.rice.market * FAMILY; else consume(v, FAMILY); S.given += byId[v === 'buy' ? 'rice' : v].market * FAMILY; baraka(8, 'سەرفیترەی خێزانەکەت دا'); ui.toast(t('خوا قبووڵی بکات'), 'good'); hooks.next(); } else { baraka(-10, 'سەرفیترەت نەدا'); hooks.next(); } },
  eat: v => { if (eat(v)) { sfx.place(); hooks.goods(); ui.hud(); ui.meter(); } }, sounds: () => ui.sounds(), cloud: () => hooks.cloud(), tarawih: v => hooks.tarawih(+v), itikaf: v => hooks.itikaf(v), menu: () => ui.menu(),
  sound: () => { setSound(!S.sound); ui.menu(); }, view: () => { S.view = S.view === 3 ? 1 : 3; ui.menu(); }, daylen: () => { const L = [1, 1.5, 2, 0.5, 0.7]; S.dayLen = L[(L.indexOf(S.dayLen || 1) + 1) % L.length]; save(); ui.menu(); }, gfx: () => { S.gfx = { auto: 'high', high: 'mid', mid: 'low' }[S.gfx] || 'auto'; hooks.gfx(); ui.menu(); },
  reset: (v, d, b) => { if (d.sure) { reset(); hooks.restart(); } else { d.sure = 1; b.textContent = t('دڵنیایت؟ هەمووی دەسڕێتەوە'); b.style.cssText = 'background:#a3242f;color:#fff'; } },
};
const QUIET = ['ph', 'scan', 'gunp', 'autochange', 'check', 'note', 'take', 'weigh', 'card', 'pay', 'clear'];
let downAt = null;
/** ئایا دەستلێدانەکە لەسەر هەمان دوگمە دەستی پێ کردووە؟ ئەگەر پەنجەرەیەک لەژێر پەنجەکەدا کرابێتەوە، ئەو دەستلێدانە وەڵام هەڵنابژێرێت */
function guardTaps() {
  const id = b => b && [b.id, ...Object.entries(b.dataset).flat()].join('|');
  document.addEventListener('pointerdown', e => { const b = e.target.closest?.('button, a, label, input'); downAt = { b, k: id(b), in: e.target }; }, true);
  document.addEventListener('click', e => { if (!e.detail || !downAt || !e.isTrusted) return; const b = e.target.closest?.('button'); if (!b || b.contains(downAt.in) || (downAt.b && !downAt.b.isConnected && downAt.k === id(b) && b.dataset.ev === undefined)) return; e.stopImmediatePropagation(); e.preventDefault(); }, true);
}
export function bindUI() {
  guardTaps();
  $('game').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; for (const k in b.dataset) if (HANDLERS[k]) { if (!QUIET.includes(k)) sfx.tap(); HANDLERS[k](b.dataset[k], b.dataset, b); return; } });
  $('game').addEventListener('input', e => { if ('sens' in e.target.dataset) { S.sens = +e.target.value; save(); } });
  $('game').addEventListener('change', e => { if ('sens' in e.target.dataset) return; if ('khutba' in e.target.dataset && e.target.files.length) { const st = $('k-state'); st.textContent = t('چاوەڕێ بە…'); importKhutbas([...e.target.files], (a, b) => { st.textContent = `${num(a)} / ${num(b)}`; }).then(r => { ui.toast(r.ok ? t('{x} دەنگ دانرا', { x: num(r.ok) }) : t('هیچ دەنگێک نەناسرایەوە. ناوی فایلەکە بگۆڕە و دووبارە هەوڵ بدەرەوە.'), r.ok ? 'good' : 'bad'); if (r.ok && !r.kept) ui.toast(t('بیرگەی ئامێرەکە پڕە، وتارەکان تەنها بۆ ئەم جارەن'), 'bad'); ui.sounds(); }).catch(() => { ui.toast(t('فایلەکە نەکرایەوە'), 'bad'); ui.sounds(); }); return; }
    if ('logo' in e.target.dataset && e.target.files[0]) { readLogo(e.target.files[0]); return; }
    const k = e.target.dataset.track; if (k && e.target.files[0]) saveTrack(k, e.target.files[0]).then(() => { ui.toast(t('دەنگەکە دانرا'), 'good'); ui.sounds(); }); });
}
function checkoutCart() { const v = ui.cartTotal(), q = SUPPLIERS[S.sup || 'alwa']; if (!v || v > S.money || Object.values(cart).reduce((a, b) => a + b, 0) < q.min) return; S.last = {}; for (const id in cart) { if (cart[id]) { order(id, cart[id], 1 - q.k, q.k === 1 ? undefined : q.sec); S.last[id] = cart[id]; } delete cart[id]; } sfx.drawer(); save(); ui.hud(); hooks.closePC(); ui.toast(t('داواکارییەکە لە ڕێگایە'), 'good'); }
function relook() { hooks.life && hooks.rebuild(); sfx.box(); save(); ui.hud(); ui.pc(); }
/** وێنەکە بچووک دەکاتەوە بۆ ٢٥٦ پیکسڵ و لەگەڵ یارییەکەدا هەڵیدەگرێت */
async function readLogo(f) {
  try { const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'), n = 256, k = Math.max(n / i.width, n / i.height); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.drawImage(i, (n - i.width * k) / 2, (n - i.height * k) / 2, i.width * k, i.height * k); URL.revokeObjectURL(u); S.logo = c.toDataURL('image/jpeg', 0.86); relook(); ui.toast(t('لۆگۆکە لەسەر تابلۆکە دانرا'), 'good'); } catch { ui.toast(t('وێنەکە نەکرایەوە'), 'bad'); }
}
function fetchCart() { const v = ui.cartTotal(1) * (1 - TRUCK_OFF); if (!v || v > S.money || !hooks.life.canDrive()) return; hooks.closePC(); sfx.drawer(); hooks.life.fetchGoods(() => { for (const id in cart) { if (cart[id]) { order(id, cart[id], TRUCK_OFF); S.last = { ...(S.last || {}), [id]: cart[id] }; } delete cart[id]; } }); ui.hud(); }
function grow(k) {
  if (k === 'truck2' || k === 'cycle') { const c = k === 'cycle' ? CYCLE_COST : TRUCK2_COST; if (S.money < c) return; S.money -= c; k === 'cycle' ? (S.cycle = 1) : (S.truck = 2); hooks.life.rides(); sfx.truck(); save(); ui.hud(); ui.pc(); return ui.toast(t(k === 'cycle' ? 'پایسکیلەکەت لە بەردەم دووکانە' : 'پیکابەکەت گەورە بوو'), 'good'); }
  if (UPS[k]) { const u = UPS[k]; if (S.money < u.cost || S.stage < u.stage) return; S.money -= u.cost; (S.up ??= {})[k] = 1; if (k === 'floor2') hooks.design.auto(); hooks.rebuild(); refreshBoxes(); sfx.box(); save(); ui.hud(); ui.pc(); return ui.toast(t(k === 'floor2' ? 'قاتی سەرەوە ئامادەیە! پلیکانەکە لە لای ڕاستی دووکانەکەیە، پێیدا سەربکەوە' : 'لە دووکانەکە دانرا'), 'good'); }
  if (k === 'camera') { if (S.money < CAMERA_COST) return; S.money -= CAMERA_COST; S.ev.camera = 1; }
  else if (TOOLS[k]) { if (S.money < TOOLS[k].cost) return; S.money -= TOOLS[k].cost; (S.tools ??= {})[k] = 1; if (k === 'cold') for (const b of S.boxes) if (!b.parcel && !b.held) b.z = -99; }
  else
  if (k === 'stage') {
    const n = STAGES[S.stage + 1]; if (!n || S.money < n.cost) return; hooks.tube.snap(1); const o = STAGES[S.stage], dx = (n.w - o.w) / 2, dz = n.d - o.d; S.money -= n.cost; S.stage++;
    for (const f of S.fixtures) { const F = FIXTURES[f.kind], h = (f.r % 2 ? F.d : F.w) / 2 + 0.12, v = (f.r % 2 ? F.w : F.d) / 2 + 0.12; if (f.x - h < -o.w / 2) f.x -= dx; else if (f.x + h > o.w / 2) f.x += dx; if (f.r === 0 && f.z - v < -o.d) f.z -= dz; }   // ڕەفەی لای دیوار لەگەڵ دیوارەکەدا دەڕوات
    for (const b of S.boxes) if (b.x > o.w / 2) b.z = -99;      // کۆگاکە لەگەڵ دیوارەکەدا دەڕوات، کارتۆنەکان لەوێ ڕیز دەبنەوە
  } else {
    const F = FIXTURES[k]; if (S.money < F.cost || (!isTill(k) && hooks.design.full())) return; const s = hooks.design.spot(k); if (!s) return ui.toast(t('شوێن نەماوە. ڕەفەکان ڕێکبخەرەوە یان دووکانەکە گەورە بکە.'), 'bad'); S.money -= F.cost; S.fixtures.push(s.fl ? { ...newFixture(k, s.x, s.z, s.r), fl: 1 } : newFixture(k, s.x, s.z, s.r)); if (s.fl) setTimeout(() => ui.toast(t('لە قاتی سەرەوە دانرا'), 'good'), 60);
  }
  if (!isTill(k)) hooks.design.auto(); buildStore(); reroute(); sendHome(); refreshBoxes(); sfx.box(); save(); ui.hud(); ui.pc(); ui.toast(t(k === 'stage' ? 'دووکانەکەت گەورەتر بوو' : 'لە دووکانەکە دانرا'), 'good');
}
