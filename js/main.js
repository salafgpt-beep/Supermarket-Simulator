// ───────── دەستپێک و خولی سەرەکیی یاری ─────────
import * as THREE from '../vendor/three.module.min.js';
import { mshopLabel, mshopUse, setBarber } from './minishops.js';
import { CLOSE_MIN, OPEN_MIN, pace, STAGES, FIXTURES, CITY, byId, capacity, iqd, num } from './data.js';
import { startFront, WEEK, WHITE, WHITE_PACE, S, load, save, canPlace, addTo, closeDay, allSlots, setCarrying, stockValue, expiring, feast, isFriday, newDayWorld, seasonOf, yearOf, fasting, rank, startFixtures, toPayday, nextPay } from './state.js';
import { t } from './i18n.js';
import { amana, monthEnded, lastTen, distribute } from './faith.js';
import { FACES } from './stories.js';
import { startTalk, friendLabel } from './neighbour.js';
import { updateEvents, setEventHooks, eventHint, eventMorning, clearEvents, touch, touchLabel, helpOffer, lostShop, noPower, run, running } from './events.js';
import { cloud, connect, openCloud, bindCloud, panel, autosave } from './cloud.js';
import { pr, startPrayer, setWorship, beginPrayer, tickWorship, checkPrayer, itikaf } from './worship.js';
import { A, buildAssets, renderThumbs, drawTags, texture, canvas } from './assets.js';
import { environment } from './textures.js';
import { seeGoods, viewGoods, W, buildOutside, buildStore, refreshGoods, refreshBoxes, setDaylight, aimShadow, showHighlight, showArrow, decorKey, mosqueKey, stairK, showGhost, animateStore, setShadows, night, fits, editView, drawSign, drawScreen, updateCars, storeSpot, inStore, updateDoors, toggleDoor, setDoor } from './world.js';
import { loadCars } from './vehicles.js';
import { buildLooks, portraits, loadFolk } from './people.js';
import { buildWeather, updateWeather } from './weather.js';
import { updateCustomers, customers, queue, clearCustomers, inHands, reroute, spawnCollector } from './customers.js';
import { pos, updateCheckout, weigh, scan, resetCheckout, confirm, cardPay, collectDebts } from './checkout.js';
import { tickDelivery, porter, deliveryAt } from './delivery.js';
import { movers, updateStaff, updateManager, setManagerHooks, syncStaff, sendHome, updateOrders, clean, shipParcel, call } from './staff.js';
import { view, camera, me, input, initPlayer, edgeLook, jump, move, placeCamera, updateBody, cut, unlock, can } from './player.js';
import { ui, bindUI, setHooks } from './ui.js';
import { animalPage, animalAct, animalBids } from './animals.js';
import * as life from './life.js';
import * as plus from './plus.js';
import { refreshWorld } from './events.js';
import { live, onWeekSetup, weekOver, resultCard, takePrize, weekCard, leaveWeek, enterWhite, whiteDay } from './week.js';
import { cam, openStudio, closeStudio, setStudioHooks, tickStudio, studioTime, toggleBar, bindStudio, setClean, openIntro, clean as hidden } from './studio.js';
import { updateHome, kids } from './home.js';
import { updateTown } from './town.js';
import { branchMovers } from './branch.js';
import * as extra from './extra.js';
import { staging, tickStage } from './stage.js';
import { playStack, playFish } from './games.js';
import { visit } from './places.js';
import { toolUse, toolLabel, tickTools, setToolHooks, flyGoods, handPos, trash, tr, putTrolley, releaseTrolley, working, FULL } from './tools.js';
import { leaveUp, floorHits, linkLabel, climbTo, tickRamps } from './floors.js';
import { OUT } from './home.js';
import { tickJumua, noWork } from './jumua.js';
import { parkedLabel } from './garage.js';
import { tickGate } from './gate.js';
import { pressLift, liftLabel, putPallet, palLabel, deskUp, palMenu, tickUp, hideDown } from './upgrade.js';
import { tickDeco, setDecoHooks, startPlace, placing, decoBtn, touchDeco, decoEdit, DECO } from './deco.js';
import { openMap, closeMap, mapOpen, tickGuide } from './bigmap.js';
import { buildRival, rivalUse, rivalLabel } from './rival.js';
import { mount, dismount, rideAct, nearRide, nearCar, setFix, wheelUI, fuelBar, rideLabel, rideHint, tickRide, syncRides, parkAll, speedKmh } from './ride.js';
import { buildDistrict, tickDistrict, libUse, libLabel } from './district.js';
import { walkTo, stopWalk, tickWalk } from './walk.js';
import { tickHud } from './hud.js';
import { setTruck } from './data.js';
import { tickShadows } from './shadows.js';
import { tickLead, openedToday, learning } from './newbie.js';
import { tickGoals, setStars, seedStats, weekEnd } from './goals.js';
import { drawStars } from './world.js';
import { buildNotes } from './notes.js';
import { natural, tier, ratio, applyTier, measure, initLook, reLite, Q, lite, phone, mark, guard } from './look.js';
import { install, setupInstall, installed } from './install.js';
import { tickDrive, driveSpeed, driveState, endDrive } from './drive.js';
import { sfx, startAudio, ambience, suspend, loadTracks, voiceCount, importKhutbas, khutbas, from, hushVoice } from './audio.js';
import { setBarberHooks, goBarber } from './barber.js';
import { setTailorHooks, goTailor } from './tailor.js';
import * as MS from './missions.js';
import { setJobPage, SPOKEN } from './stories.js';
import { warm as warmVoices } from './audio.js';
import * as PH from './phone.js';
import { tickSuburb } from './suburb.js';
import { bankPage, bankAct } from './bank.js';
import { hideLights, buildLights, tickLights } from './fleet.js';
import * as EMP from './empire.js';
import * as ROAD from './road.js';
import * as TUBE from './tube.js';
import { cull, uncull, recull } from './cull.js';
import { mallBuy, waqfShelf } from './inside.js';
import { tickCooler, tapGlass, openGlass, glassOpen, openHome, act as coolAct, setCooler } from './cooler.js';
import { eye } from './people.js';
import { setFeasts, tickFeasts, iftar, market } from './feasts.js';
import { setNight, tickNight, startNight, nightCard } from './night.js';
import { tickLives, livesCard, appTalk } from './lives.js';
import { openBook, bookAct, bookNew } from './book.js';
import { setShift } from './shift.js';
import { page as memoPage, setMemoExtra } from './memory.js';
import { designCard, designAct, tickDesign, setDesignHooks, hired, rackLimit, rackCount, upCount, upLimit, rackSpot, autoPlan } from './design.js';

const $ = id => document.getElementById(id), root = $('game');
let renderer, mode = 'title', paused = false, hand = null, handMesh, target = null, holdT = 0, uiT = 0, T = 0, steps = [];

// ───────── شاشە: هەمیشە بە باری پانی ─────────
function resize() {
  const rot = matchMedia('(pointer:coarse)').matches && innerHeight > innerWidth; if (rot && !$('namebox').hidden) return;
  // شاشەی زۆر کورت (وەک مۆبایل بە پانی لەگەڵ شریتی وێبگەڕ): هەموو ڕووکارەکە بچووک دەبێتەوە تا هیچ دوگمەیەک نەبڕدرێت
  const W0 = rot ? innerHeight : innerWidth, H0 = rot ? innerWidth : innerHeight, k = Math.max(0.55, Math.min(1, H0 / 340)); view.k = k;
  root.classList.toggle('rot', rot); root.style.width = W0 / k + 'px'; root.style.height = H0 / k + 'px'; root.style.transform = `${rot ? `translateX(${innerWidth}px) rotate(90deg) ` : ''}${k < 1 ? `scale(${k})` : ''}`;
  const w = root.clientWidth, h = root.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h > 1.9 ? 58 : 65; offset(w, h);
}
function offset(w = root.clientWidth, h = root.clientHeight) { const s = mode === 'cashier' ? Math.min(380, Math.max(300, w * 0.37)) / 2 : mode === 'title' ? w * 0.17 : 0; s ? camera.setViewOffset(w, h, s, 0, w, h) : camera.clearViewOffset(); camera.updateProjectionMatrix(); }
function setMode(m) { mode = m; recull(); root.dataset.mode = m; offset(); cut(); if (m !== 'play') { releaseTrolley(); stopWalk(); if (!['cam', 'edit'].includes(m)) leaveUp(); if (placing()) decoBtn('no'); if (!['edit', 'cam'].includes(m)) dismount(true); me.jy = me.jv = 0; unlock(); showHighlight(null); } }
let lastTier = -1; function graphics() { renderer.setPixelRatio(ratio()); if (tier() !== lastTier) { lastTier = tier(); applyTier(); reLite(W.scene, lite() ? null : (W.env ??= environment(renderer))); setShadows(tier()); renderer.shadowMap.autoUpdate = !lite(); renderer.shadowMap.needsUpdate = true; Q.fit = 1; mark(true); } resize(); }
/** پیشاندانی ئامادەبوون لە لاپەڕەی دەستپێک، و هەناسەیەک بۆ شاشە لەنێوان کارە قورسەکاندا */
const step = k => { const e = $('load'); if (e) e.firstElementChild.style.width = k + '%'; return new Promise(r => { let d = 0; const f = () => { if (!d) { d = 1; r(); } }; requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 60); }); };

// ───────── دەستلێدان ─────────
const ray = new THREE.Raycaster(), center = new THREE.Vector2();
function aimAt(p) { const gv = !p && !hand && MS.nearGiver(); if (gv) return gv; ray.setFromCamera(p || center, camera); const far = S.view === 3; ray.far = far ? 6.2 : p ? 5 : 3.4; const near = ray.intersectObjects(me.fl ? floorHits() : [...W.things, ...W.hits, ...W.boxes, ...W.dirt], false).filter(x => !far || Math.hypot(x.point.x - me.x, x.point.z - me.z) < 3.3), h = near[0]; if (h?.object.userData.type === 'counter') { const q = near.find(x => x.object.userData.ref?.kind === 'counter'); if (q) return q.object.userData; } return h?.object.userData || (p ? null : nearRide()); }
function act(p) {
  if (mode === 'cam') return toggleBar(); if (mode === 'stage') return staging()?.tap?.(); if (paused) return; if (mode === 'cashier') { ray.setFromCamera(p || input.aim, camera); ray.far = 6; const h = ray.intersectObjects(pos.items, false)[0]; if (h) scan(h.object); return; }
  if (mode === 'play') { if (me.ride) return p ? null : rideAct(); holdT = 0.32; const u = aimAt(p); if (u || !p || S.tap === 0) return use(u); ray.far = 60; if (ray.ray.direction.y < -0.02 && ray.ray.intersectPlane(floor, hitP) && Math.hypot(hitP.x - me.x, hitP.z - me.z) < 26) walkTo(hitP.x, hitP.z); }
}
function use(u) {
  if (W.jum === 2 && u && !['stairs', 'lift', 'liftd', 'door', 'mat', 'waqf', 'ride', 'bike', 'truck', 'gcar', 'jar', 'bed'].includes(u.type) && noWork()) return;
  if (u?.type === 'stairs') { if (tr.on) releaseTrolley(); if (hand) dropBox(); return climbTo(u.ref, x => ui.toast(t(x))); } if (u?.type === 'lift') { if (tr.on) releaseTrolley(); return pressLift(u.ref); } if (u?.type === 'liftd') return ui.toast(liftLabel(u)); if (u?.type === 'desk2') return deskUp(); if (u?.type === 'pallet') { if (hand && !hand.parcel) { if (putPallet(u.ref, hand)) setHand(null); } else if (!hand) palMenu(u.ref); return; }
  if (placing()) return decoBtn('ok'); if (u?.type === 'deco') return hand ? null : touchDeco(u.ref);
  if (u?.type === 'lib') return libUse(); if (u?.type === 'gcar') { if (hand) dropBox(); S.car = u.ref; syncRides(); save(); mount('car'); return; } if (u?.type === 'gfix') { if (!S.cars?.length) return ui.toast(t('هێشتا هیچ سەیارەیەکت نییە')); paused = true; return plus.fixMenu(); } if (u?.type === 'ride') { if (tr.on) releaseTrolley(); if (hand) dropBox(); mount(u.ref); return; } if (u?.type === 'bike' && !hand && !tr.on) return mount('moto');
  if (!u || touch(u.type) || life.lifeUse(u) || extra.extraUse(u) || toolUse(u, hand)) return;
  if (u.type === 'box') return hand ? ui.toast(t('دەستت پڕە، سەرەتا ئەوەی دەستت دابنێ')) : take(u.ref);
  if (u.type === 'cooler') return hand ? ui.toast(t('دەستت پڕە، سەرەتا ئەوەی دەستت دابنێ')) : openHome();
  if (u.type === 'slot' && !hand && tapGlass(u.ref)) return;
  if (u.type === 'slot') return hand ? put(u.ref) : u.ref.slot.n && ui.toast(t('بۆ پڕکردنەوە کارتۆنێک لە کۆگا بهێنە'));
  if (u.type === 'counter') { if (hand) dropBox(); return enterCashier(); }
  if (u.type === 'rslot' || u.type === 'rkeeper') return rivalUse(u); if (u.type === 'mshop') return mshopUse(u);
  if (u.type === 'door' && learning() && u.ref.open > 0.5 && ['gate', 'store'].includes(u.ref.key)) return; if (u.type === 'door') { sfx.door(); return toggleDoor(u.ref); }
  if (u.type === 'bike') { if (hand?.parcel) ui.modal(`<h2>${t('گەیاندنی پاکەت')}</h2><p>${t('ئەگەر خۆت بیگەیەنیت و زوو بگەیت، بەخشیشیش وەردەگریت.')}</p><div class="btns"><button class="go" data-parcel="me">${t('خۆم دەیگەیەنم')}</button><button class="pale" data-parcel="send">${t('بیدە بە گەیێنەر')}</button></div>`); return; }
  if (u.type === 'computer') return openPC(shopNow ? 'buy' : undefined); if (u.type === 'mat') return beginPrayer(); if (u.type === 'waqf') return waqfShelf(); if (u.type === 'app') return appTalk(); if (u.type === 'giver') return MS.talkGiver(u.ref); if (u.type === 'friend') return startTalk($('talk'), v => { paused = v; if (v) unlock(); }); if (u.type === 'meal' || u.type === 'jar') return meal(u.type);
  if (u.type === 'bed') return canEndDay() ? endDay() : ui.toast(t(S.open || S.time > OPEN_MIN + 5 ? 'سەرەتا دووکانەکە دابخە' : 'هێشتا کاتی خەو نییە'));
}
function setHand(b) { hand = b; handMesh.visible = !!b && !b.trash; if (b) handMesh.material = b.parcel ? A.parcelMat : A.boxMat[b.id]; }
function take(b) { b.held = true; setHand(b); refreshBoxes(); sfx.box(); }
function dropBox() {
  if (tr.on) return releaseTrolley(); if (!hand) return; if (me.fl) { Object.assign(hand, { held: false, r: 0 }, storeSpot(hand.id)); setHand(null); return refreshBoxes(); } if (hand.trash) { S.trash = Math.max(S.trash || 0, 6); return setHand(null); } const x = me.x - Math.sin(me.yaw) * 0.75, z = me.z - Math.cos(me.yaw) * 0.75, bad = W.colliders.some(c => x > c.x0 - 0.2 && x < c.x1 + 0.2 && z > c.z0 - 0.2 && z < c.z1 + 0.2);
  Object.assign(hand, { held: false, x: bad ? me.x : x, z: bad ? me.z : z, y: 0, r: me.yaw }); if (inStore(hand.x, hand.z)) Object.assign(hand, storeSpot(hand.id), { r: 0 }); setHand(null); refreshBoxes(); sfx.box(); save();
}
const WHY = { up: 'شوێنی ئەمە لە قاتی سەرەوەیە', other: 'ئەم خانەیە کاڵای تری تێدایە', full: 'ئەم خانەیە پڕە' };
function put(s, quiet) {
  if (hand.parcel) return; const why = canPlace(s.kind, s.slot, hand.id); if (why) { if (!quiet) { sfx.no(); ui.toast(why === 'zone' ? t('شوێنی ئەمە {x}ـە', { x: t(FIXTURES[byId[hand.id].zones.at(-1)].name) }) : t(WHY[why]), 'bad'); } return; }
  openGlass(s, 2); addTo(s.slot, hand.id, hand.exp); hand.n--; flyGoods(s, hand.id, handPos()); sfx.place(); if (!hand.n) { trash(0.5); S.boxes.splice(S.boxes.indexOf(hand), 1); setHand(null); sfx.tear(); }
}
function takeBack() {
  if (mode !== 'play' || target?.type !== 'slot' || hand?.parcel || tr.on) return; const { slot } = target.ref; if (!slot.n) return;
  if (hand && (hand.id !== slot.id || hand.n >= byId[hand.id].box)) return ui.toast(t('لەم کارتۆنەدا جێگەی نابێتەوە'), 'bad'); if (!hand) { const b = { id: slot.id, n: 0, x: 0, z: 0, held: true, exp: slot.exp }; S.boxes.push(b); setHand(b); }
  flyGoods(target.ref, slot.id, handPos(), true); slot.n--; hand.n++; if (!slot.n) slot.id = null; sfx.place(); refreshGoods();
}
function enterCashier() { setMode('cashier'); ui.checkout(); }
function exitCashier() { setMode('play'); Object.assign(me, { x: 4.1, z: -2.6, yaw: Math.PI / 2, pitch: -0.1 }); relock(); }
function openPC(tab) { if (mode === 'title' || mode === 'pray' || mode === 'edit' || (paused && $('pc').hidden)) return; if (noWork()) return; paused = true; unlock(); ui.pc(true, tab); }
function showMap() { if (paused || mode !== 'play' || pr.on) return; paused = true; unlock(); openMap(() => { paused = false; relock(); }); }
function openMobile() { if (PH.phoneOpen()) return PH.closePhone(); if (mode === 'title' || mode === 'pray' || mode === 'edit' || paused || pr.on) return; paused = true; unlock(); sfx.tap(); PH.openPhone(); }
function closePC() { paused = false; ui.pc(false); relock(); }
/** کۆمپیوتەر: دوای داخستنی هەر پەنجەرەیەک ماوسەکە ڕاستەوخۆ کامێراکە دەجووڵێنێتەوە */
const relock = () => { if (!input.touch && mode === 'play' && !paused) setTimeout(() => { if (mode === 'play' && !paused) input.lock?.(); }, 60); };

// ───────── ڕێکخستنی ڕەفەکان ─────────
let grab = null, picked = null;
const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
function startEdit() { closePC(); W.ef = me.fl === 1 && W.F2 ? 1 : 0; setMode('edit'); editFloor(W.ef); }
/** ڕێکخستنی ڕەفەکانی کام نهۆم */
function editFloor(k) { W.ef = k && W.F2 ? 1 : 0; picked = null; W.upOn = W.ef; editView(true); hideDown(W.ef); floor.constant = W.ef ? -W.stair.y : 0; const b = $('b-floor'); b.hidden = !W.F2; b.textContent = t(W.ef ? 'بڕۆ بۆ قاتی خوارەوە' : 'بڕۆ بۆ قاتی سەرەوە'); }
function edit(type, p) {
  ray.setFromCamera(p, camera); if (!ray.ray.intersectPlane(floor, hitP)) return; const { x, z } = hitP;
  if (type === 'down') { const f = W.fix.find(q => (q.f.fl ? 1 : 0) === (W.ef || 0) && Math.abs(q.f.x - x) < q.hx + 0.15 && Math.abs(q.f.z - z) < q.hz + 0.15); grab = f && { f: f.f, g: f.g, dx: f.f.x - x, dz: f.f.z - z, moved: false, to: null }; if (grab) picked = grab.f; }
  else if (type === 'move' && grab) {
    const F = FIXTURES[grab.f.kind], [hx, hz] = grab.f.r % 2 ? [F.d / 2, F.w / 2] : [F.w / 2, F.d / 2], s = v => Math.round(v * 5) / 5; let nx = Math.max(-W.hw + hx + 0.03, Math.min(W.hw - hx - 0.03, s(x + grab.dx))), nz = Math.max(-W.D + hz + 0.03, Math.min(-0.5, s(z + grab.dz)));
    if (!grab.moved && Math.hypot(nx - grab.f.x, nz - grab.f.z) < 0.25) return; grab.moved = true; grab.to = { x: nx, z: nz, ok: fits(grab.f.kind, nx, nz, grab.f.r, grab.f, grab.f.fl) }; grab.g.position.set(nx, 0.05, nz); showGhost({ kind: grab.f.kind, r: grab.f.r, ...grab.to });
  } else if (type === 'up' && grab) { const g = grab; grab = null; if (!g.moved) return turn(g.f); if (g.to.ok) { g.f.x = g.to.x; g.f.z = g.to.z; S.handmade = 1; sfx.box(); } else { sfx.no(); ui.toast(t('لێرە جێی نابێتەوە'), 'bad'); } showGhost(null); rebuild(); }
}
function turn(f) { if (!f) return; for (let k = 1; k < 4; k++) { const r = (f.r + k) % 4, F = FIXTURES[f.kind], h = (r % 2 ? F.d : F.w) / 2 + 0.03, v = (r % 2 ? F.w : F.d) / 2 + 0.03, x = Math.max(-W.hw + h, Math.min(W.hw - h, f.x)), z = Math.max(-W.D + v, f.z); if (fits(f.kind, x, z, r, f, f.fl)) { Object.assign(f, { r, x, z }); S.handmade = 1; sfx.box(); return rebuild(); } } sfx.no(); ui.toast(t('لێرە ناسووڕێت، سەرەتا بیبە بۆ شوێنێکی کراوە'), 'bad'); }
function rebuild() { buildStore(); syncRides(); editView(mode === 'edit'); reroute(); sendHome(); }
function endEdit() { showGhost(null); grab = null; W.ef = 0; W.upOn = me.fl === 1 ? 1 : 0; floor.constant = 0; editView(false); hideDown(0); setMode('play'); cut(); if (me.fl === 1 && !can(me.x, me.z)) Object.assign(me, { x: 0, z: -W.D / 2 }); if (!me.fl && W.colliders.some(c => me.x > c.x0 - 0.25 && me.x < c.x1 + 0.25 && me.z > c.z0 - 0.25 && me.z < c.z1 + 0.25)) Object.assign(me, { x: -1.6, z: -2.6 }); save(); }

// ───────── نوێژ و ماڵەوە ─────────
const fade = f => { const e = $('fade'); e.className = 'on'; setTimeout(() => { f(); e.className = ''; }, 480); };
const atHome = () => Math.abs(me.x - W.home.x) < 4.8 && me.z < -OUT;
function parcel(k) { ui.closeModal(); const b = hand; if (!b?.parcel) return; setHand(null); if (k !== 'me') return shipParcel(b); S.boxes.splice(S.boxes.indexOf(b), 1); refreshBoxes(); mount('moto', b.order); }
function goHome() { leaveUp(); dismount(true); releaseTrolley(); fade(() => { if (mode === 'cashier') setMode('play'); Object.assign(me, { x: W.home.x, z: -OUT - 1.1, yaw: 0, pitch: -0.08 }); cut(); life.cameHome(); }); }
setWorship({
  pause: v => { paused = v; if (v) unlock(); },
  go: () => { leaveUp(); dismount(true); if (mode === 'cashier') exitCashier(); if (hand) dropBox(); setDoor('mosque', true); for (const k of ['home', 'gate', 'store']) setDoor(k, true); }, where: () => ({ x: me.x, z: me.z, yaw: me.yaw, pitch: me.pitch }), fade: f => fade(f),
  lift: () => { const m = W.mosque; Object.assign(me, { x: m.x, z: 1.6, yaw: 0, pitch: 0, fl: 0 }); if ('y' in me) me.y = 0; cut(); },
  after: (k, back) => {      // back: ئەگەر نوێژەکە پەڕێنرابێت، دەگەڕێیتەوە ئەو شوێنەی لێی بوویت
    setMode('play'); Object.assign(me, back || { x: W.mosque.spot.x, z: W.mosque.spot.z, yaw: Math.PI, pitch: 0 });
    if (k === 'maghrib' && feast() === 'ramadan') { S.food = Math.min(100, S.food + 40); S.water = Math.min(100, S.water + 50); ui.sub(t('بەربانگت بە خورما و ئاو کردەوە')); }
    if (['fajr', 'eid', 'itikaf'].includes(k)) runSteps();
  },
});
function needs(dt) {
  const m = dt * pace(S.time); S.food = Math.max(0, S.food - m * 0.052); S.water = Math.max(0, S.water - m * 0.066);
}
function meal(kind) {
  if (fasting()) return ui.toast(t('بەڕۆژوویت')); if (kind === 'jar') { if (S.water > 96) return ui.toast(t('تینووت نییە')); S.water = Math.min(100, S.water + 60); ui.sub('الحمد لله'); }
  else { if (S.food > 94) return ui.toast(t('تێریت')); S.food = Math.min(100, S.food + 65); S.water = Math.min(100, S.water + 15); life.ateHome(); ui.sub('بسم الله'); } sfx.place(); ui.hud();
}

// ───────── ڕۆژ ─────────
let collectT = -1;
const canEndDay = () => S.time > OPEN_MIN + 5 && !customers.some(c => c.state !== 'leaving');
function toggleShop() {
  if (S.open) { S.open = false; ui.toast(t('دەرگا داخرا. کڕیارەکانی ناوەوە بەڕێ بکە.')); } else if (canEndDay()) return atHome() ? endDay() : lastTen() ? nightChoice() : goHome(); else if (S.time > OPEN_MIN + 5) return ui.toast(t('سەرەتا کڕیارەکانی ناوەوە بەڕێ بکە'));
  else if (!allSlots().some(s => s.n)) return ui.toast(t('ڕەفەکان بەتاڵن! سەرەتا کاڵا دابنێ.'), 'bad'); else { S.open = true; S.time = Math.max(S.time, OPEN_MIN); if (feast() === 'ramadan' && S.visited !== yearOf()) collectT = 25; ui.toast(t('بسم الله. دووکان کرایەوە'), 'good'); }
  sfx.door(); save(); ui.hud(); if (mode === 'cashier') ui.checkout();
}
/** کۆتایی ڕۆژ: ڕاپۆرت، ئینجا هەنگاوەکان یەک لە دوای یەک */
function endDay() {
  dismount(true); parkAll();  if (hand) dropBox(); unlock(); call.order = null; ui.call(); clearEvents(); clearCustomers(); resetCheckout(); const r = closeDay(); autosave(); const broke = S.money < 15000 && stockValue() < 60000, e = S.ev; refreshGoods(); refreshBoxes(); drawTags(); ui.hud(); sendHome();
  if (decorKey() + mosqueKey() !== dressed) { dressed = decorKey() + mosqueKey(); buildStore(); refreshBoxes(); }
  steps = []; if (weekOver()) { night10 = false; steps.push(() => ui.modal(resultCard(), 'week')); return ui.dayReport(r); }
  if (weekEnd()) steps.push(() => ui.week7()); if (monthEnded()) steps.push(() => ui.month()); if (broke) { if (!e.help && (e.helped || 0) < 2) { e.helped = (e.helped || 0) + 1; steps.push(() => helpOffer(next)); } else if (!S.partner && !e.refused) steps.push(() => ui.partnerOffer()); else if (S.money < 0) steps.push(() => lostShop(smallShop, next)); }
  if (feast() === 'fitr') steps.push(() => ui.fitr());
  if (WHITE) { S.food = S.water = 85; steps.push(morning); return ui.dayReport(r); }
  const eid = ['fitr', 'adha'].includes(feast()); steps.push(...(night10 ? [() => { ui.closeModal(); itikaf(); }] : []), night10 ? () => dawn(W.mosque.spot.x, W.mosque.spot.z) : sleep, ...(eid ? [() => { ui.closeModal(); startPrayer('eid'); }] : []), ...life.fresh().map(k => () => { ui.closeModal(); life.openProject(k, next); }), morning); night10 = false; ui.dayReport(r);
}
function smallShop() { Object.assign(S, { stage: 0, fixtures: startFixtures(), front: startFront(), staff: {}, money: 120000, boxes: [], pending: [], debts: [], dirt: [], partner: false }); Object.assign(S.ev, { help: 0, helped: 0, refused: 0, riba: null }); buildStore(); refreshBoxes(); syncStaff(); save(); ui.hud(); }
const sleep = () => dawn(W.home.x + 1.75, -OUT - 2.6);
function dawn(x, z) {
  ui.closeModal(); paused = true; const ram = feast() === 'ramadan'; S.food = Math.max(ram ? 90 : 0, S.food - 8); S.water = Math.max(ram ? 90 : 0, S.water - 8);
  fade(() => { setMode('play'); Object.assign(me, { x, z, yaw: Math.PI, pitch: 0 }); cut(); setDaylight(S.time, T); startPrayer('fajr'); });
}
/** شەوانی دە شەوی کۆتایی: ئیعتیکاف یان ماڵەوە */
let night10 = false, dressed = '';
function nightChoice() { ui.modal(`<h2>${t('دە شەوی کۆتایی ڕەمەزان')}</h2>${ui.quote('qadr')}<div class="btns"><button class="go" data-itikaf="1">${t('ئیعتیکاف لە مزگەوت')}</button><button class="pale" data-itikaf="">${t('چوونەوە بۆ ماڵ')}</button></div>`); }
function next() { const f = steps.shift(); if (f) f(); else ui.closeModal(); }
const runSteps = () => { if (steps.length) next(); };
function morning() { const nw = openedToday(); if (nw.length) setTimeout(() => ui.toast(t('لە دەفتەرەکەت کرایەوە: {x}', { x: nw.map(k => ui.tabName(k)).join('، ') }), 'good'), 2600);
  S.time = Math.max(S.time, WHITE ? 8 * 60 : 7 * 60); const paid = collectDebts(), f = feast(), out = [], line = s => out.push(`<p>${s}</p>`); eventMorning().forEach(line); if (!WHITE) life.lifeMorning().forEach(line); else line(`<b>${plus.whiteLine()}</b>`); setDaylight(S.time);
  if (f) line(t({ ramadan: 'مانگی ڕەمەزانە: خورما و شەربەت و نیسک زۆر دەخوازرێن، کڕیار پێش بەربانگ زۆر دەبێت.', fitr: 'جەژنی ڕەمەزانتان پیرۆز! کولێچە و شیرینی ئامادە بکە.', adha: 'جەژنی قوربانتان پیرۆز! گۆشت و برنج زۆر دەخوازرێن.' }[f])); if (isFriday()) line(t('ئەمڕۆ هەینییە. لە کاتی نوێژی هەینیدا دووکان دابخە.'));
  if (S.weather !== 'clear') line(t({ rain: 'ئەمڕۆ باران دەبارێت، زەوی زووتر پیس دەبێت.', snow: 'ئەمڕۆ بەفر دەبارێت، کڕیار کەمترن و چای و هەنگوین دەخوازرێن.', hot: 'ئەمڕۆ زۆر گەرمە، ئاو و شەربەت و ماستاو دەخوازرێن.', cloudy: 'ئەمڕۆ هەورە.' }[S.weather]));
  if (toPayday() < 3 && nextPay() > 0) line(t(toPayday() ? 'دوای {a} ڕۆژ ڕۆژی مووچەیە. {b} ئامادە بکە.' : 'ئەمڕۆ ڕۆژی مووچەیە: {b} لە کۆتایی ڕۆژدا دەدرێت.', { a: num(toPayday()), b: iqd(Math.round(nextPay() / 250) * 250) })); const shared = distribute(); if (shared) line(t('دەوڵەت {x}ی ناردوی تۆی بەسەر شایستەکاندا دابەش کرد.', { x: iqd(shared) }));
  if (S.rival) line(t('مارکێتی ڕۆژهەڵات نرخی {x}ی داشکاندووە.', { x: t(byId[S.rival.id].name) })); for (const d of paid) line(t('{a} قەرزەکەی دایەوە: {b}', { a: t(d.name), b: iqd(d.sum) })); const e = expiring(); if (e) line(`<span class="minus">${t('{x} کاڵا ئەمڕۆ دوا ڕۆژیانە.', { x: num(e) })}</span>`);
  if (!out.length) line(t('نرخی کۆ گۆڕاوە. پێش کردنەوە سەیری دەفتەرەکە بکە.')); refreshBoxes(); ui.hud(); save(); ui.morning(out.join(''));
}

// ───────── ڕێنمایی ─────────
/** ڕێگای نێوان دووکان، کۆگا و شەقام: یەکەم دەرگای داخراو، ئینجا ناو دەرگاکە، ئینجا شوێنەکە خۆی */
const shutDoor = k => (W.doors.find(d => d.key === k && (k !== 'gate' || d.z < -1))?.open ?? 1) < 0.5;      // حەوشەی ماڵیش دەرگایەکی بە ناوی gate هەیە
/** لە ژوورەکانی ماڵەوە بۆ هۆڵ، ئینجا دەرگای ماڵ، ئینجا حەوشە و کۆڵان */
function homeWay() {
  const hx = W.home.x, dx = me.x - hx; if (me.z > -OUT - 0.1) return { x: hx, z: 0.9, y: 1.9 };
  const d = Math.abs(dx) > 1 ? W.doors.filter(q => /^h\d/.test(q.key) && (q.x - hx) * dx > 0).sort((a, b) => Math.abs(a.z - me.z) - Math.abs(b.z - me.z))[0] : null; return d ? { x: hx + Math.sign(dx) * 0.35, z: d.z, y: 1.9 } : { x: hx, z: -OUT + 0.9, y: 1.9 };
}
function thru(to) {
  if (!to || me.fl || to.fl) return to; const a = inStore(me.x, me.z), b = inStore(to.x, to.z), out = me.z > 0.3; const shop = (x, z) => Math.abs(x) < W.hw + 0.1 && z < 0 && z > -W.D - 0.2;
  if (!a && !b) return shop(me.x, me.z) && to.z > 0.3 ? { x: W.door.x, z: 0.9, y: 1.9 } : out && shop(to.x, to.z) ? { x: W.door.x, z: -1.3, y: 1.9 } : to; if (a && b) return to;
  if (out && b) return shutDoor('store') ? { x: W.room.cx, z: 0.1, y: 1.3 } : { x: W.room.cx, z: -1.4, y: 1.9 };
  if (a && to.z > 0.3) return shutDoor('store') ? { x: W.room.cx, z: -0.2, y: 1.3 } : { x: W.room.cx, z: 1.4, y: 1.9 };
  if (a) return shutDoor('gate') ? { x: W.hw + 0.3, z: -3.3, y: 1.3 } : { x: W.hw - 1.3, z: -3.3, y: 1.9 };
  return shutDoor('gate') ? { x: W.hw + 0.2, z: -3.3, y: 1.3 } : { x: W.hw + 1.6, z: -3.3, y: 1.9 };
}
let hint = null, shopNow = false;
/** نزیکترین خانەی ڕەفە کە ئەم کاڵایەی تێدا جێی دەبێتەوە؛ یەکەم ئەوەی هەمان کاڵای تێدایە */
const HP = new THREE.Vector3(); function shelfFor(id) { const s = W.slots.filter(q => !q.fl && !canPlace(q.kind, q.slot, id)).map(q => [Math.hypot(q.front.x - me.x, q.front.z - me.z) - (q.slot.n ? 6 : 0) + (q.front.z > 0 ? 50 : 0), q]).sort((a, b) => a[0] - b[0])[0]?.[1]; if (!s) return null; s.hit.getWorldPosition(HP); return thru({ x: HP.x + (s.front.x - HP.x) * 0.45, z: HP.z + (s.front.z - HP.z) * 0.45, y: HP.y + 0.42, slot: s }); }
/** ڕۆژانی یەکەم: کاتێک هیچ شتێکی بەپەلە نییە، کاری داهاتوو دەڵێت */
function coach() {
  if (WEEK || WHITE || S.week || S.day > 4 || S.tester) return null; const store = S.boxes.filter(b => !b.held && !b.parcel), kinds = new Set(allSlots().filter(q => q.n).map(q => q.id)).size, desk = thru({ x: W.desk.x + 0.1, z: W.desk.z });
  if (hand && !hand.parcel && !hand.trash) { const at = shelfFor(hand.id); return at ? ['کاڵاکە لەسەر ڕەفە دابنێ.', at] : ['ڕەفەکان بۆ ئەم کاڵایە پڕن. کارتۆنەکە دابنێ.', null]; }
  if (S.open && S.time > 21 * 60) return ['درەنگە. کەی ویستت دووکان دابخە و بچۆوە ماڵەوە.', null];
  const box = S.staff.stocker ? null : store.find(b => W.slots.some(q => !q.fl && !canPlace(q.kind, q.slot, b.id))); if (box) return ['کارتۆن لە کۆگا ماوە. بیهێنە و لەسەر ڕەفە دایبنێ.', thru({ x: box.x, z: box.z, y: (box.y || 0) + 1 })];
  if (S.pending.length) return ['بارەکەت لە ڕێگایە.', null];
  if (!store.length && S.money > 25000 && (kinds < 10 || allSlots().reduce((a, q) => a + q.n, 0) < 40)) return [kinds < 10 ? 'جۆری زیاتر بکڕە. کڕیار کە شتەکەی خۆی دۆزییەوە، دەگەڕێتەوە.' : 'کاڵاکانت کەم بوون. لە کۆمپیوتەرەکە بیکڕە.', desk, 1];
  return S.open ? ['چاوەڕێی کڕیار بە. دەتوانیت زەوی پاک بکەیتەوە یان نرخەکان ببینیت.', null] : S.time < 20 * 60 ? ['دووکانەکە بکەرەوە.', null] : null;
}
function guide() {
  const stocked = allSlots().reduce((a, s) => a + s.n, 0), box = S.boxes.find(b => !b.held && !b.parcel), ready = queue[0]?.ready; let x = '', at = null;
  if (S.step === 0 && (S.pending.length || S.boxes.length || stocked)) S.step = 1; if (S.step === 1 && (hand || stocked)) S.step = 2; const kindsOn = new Set(allSlots().filter(q => q.n).map(q => q.id)).size; if (S.step === 2 && !hand && stocked >= 16 && (kindsOn >= 4 || !box)) S.step = 3; if (S.step === 3 && S.open) S.step = 4; if (S.step === 4 && (S.today.served || S.history.length)) S.step = 5;
  if (S.step === 0) { x = 'بڕۆ بۆ لای مێزی کۆمپیوتەرەکە و کاڵا بە کۆ بکڕە.'; at = { x: W.desk.x + 0.1, z: W.desk.z }; }
  else if (S.step === 1) { const inn = inStore(me.x, me.z); x = !box ? 'بارەکە بە بارهەڵگر دێت بۆ بەردەم کۆگا.' : inn ? 'کارتۆنێک هەڵبگرە.' : shutDoor(me.z > 0.3 ? 'store' : 'gate') ? 'بارەکە لە کۆگایە، لە تەنیشتی دووکانەکە. دەرگاکەی بکەرەوە.' : 'بڕۆ ژوورەوە و کارتۆنێک هەڵبگرە.'; at = !box ? deliveryAt() : thru({ x: box.x, z: box.z, y: (box.y || 0) + 1 }); }
  else if (S.step === 2) { x = 'کاڵاکان لەسەر ڕەفە و لە ساردکەرەوە دابنێ.'; if (hand && !hand.parcel) at = shelfFor(hand.id); else if (box) { x = 'کارتۆنێکی تر لە کۆگا بهێنە.'; at = thru({ x: box.x, z: box.z, y: (box.y || 0) + 1 }); } }
  else if (S.step === 3) x = 'ئامادەیت. دووکانەکە بکەرەوە.'; else if (S.step === 4) x = ready ? 'کڕیار لە کاشێرە. بڕۆ پشت مێزەکە.' : 'چاوەڕێ بە تا کڕیارەکە دێتە لای کاشێر.';
  else if (hand?.parcel && !hand.trash) { x = 'پاکەتەکە ببە بۆ لای ماتۆڕەکە لە دەرەوە.'; at = { x: W.bike.x, z: W.bike.z, y: 1.8 }; } else if (ready && !S.staff.cashier) x = 'کڕیار لە کاشێر چاوەڕێیە.'; else if (hand?.trash) { x = 'کیسەی زبڵەکە ببە بۆ کۆنتەینەری دەرەوە.'; at = { x: W.room.cx + 2.1, z: 0.9, y: 1.9 }; } else if (S.fixtures.some(f => f.broken)) { x = 'ساردکەرەوەیەک خراپ بووە، چاکی بکەرەوە پێش ئەوەی کاڵاکان خراپ بن.'; const s = W.slots.find(q => S.fixtures.find(f => f.broken)?.slots.includes(q.slot)); if (s) at = { x: s.front.x, z: s.front.z, y: 1.9 }; } else if (S.dirt.length > 5) { x = 'زەوی پیس بووە، پاکی بکەرەوە.'; const q = S.dirt.filter(d => !d.fl).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; if (q) at = thru({ x: q.x, z: q.z, y: 0.7, low: 1 }); } else if (S.trash >= FULL && !S.staff.cleaner) { x = 'سەبەتەی زبڵی پشت مێزی کاشێر پڕ بووە. هەڵیبگرە و بیبە بۆ کۆنتەینەرەکەی دەرەوە.'; at = { x: W.binAt.x, z: W.binAt.z, y: 1.3 }; } else if (S.dust > 0.7 && !S.staff.cleaner) x = 'پەنجەرەکان تۆزاوین، پاکیان بکەرەوە.';
  shopNow = S.step === 0; if (!x && S.step >= 5) { const c = coach(); if (c) { [x, at] = c; shopNow = !!c[2]; } }
  if (pr.phase === 'go') { x = 'بڕۆ بۆ مزگەوت و لە سەفدا بوەستە. تا نەگەیت نوێژ دەست پێ ناکات.'; const m = W.mosque, inn = Math.abs(me.x - m.x) < m.w / 2 && me.z < m.z + (Math.abs(me.x - m.x) < 0.9 ? 1.6 : 0.2); at = inn ? { x: m.spot.x, z: m.spot.z, y: 1.7 } : Math.abs(me.x - m.x) < 5.8 && me.z < (Math.abs(me.x - m.x) < 1.6 ? 1.4 : 0) ? { x: m.x, z: m.z + 0.9, y: 2 } : Math.abs(me.x - W.home.x) < 4.9 && me.z < 0 ? homeWay() : thru({ x: m.x, z: 0.6, y: 2 }); }
  else if (!S.open && canEndDay()) { x = atHome() ? 'نان بخۆ و بخەوە. ڕاپۆرتی قازانج و زیان پێش خەوتن دێت.' : 'دووکان داخراوە. بچۆوە بۆ ماڵەوە.'; at = atHome() ? { x: W.home.bed.x, z: W.home.bed.z, y: 1.3 } : { x: W.home.x, z: -OUT + 0.6, y: 2 }; }
  else if (S.step >= 5 && !S.open && S.met !== S.day && S.time <= OPEN_MIN) { x = 'سڵاو لە دراوسێکەت بکە.'; at = me.z < 0.2 && Math.abs(me.x - W.friend.in) < 2.9 ? { x: W.friend.x, z: W.friend.z - 1, y: 2.2 } : { x: W.friend.in, z: 0.6, y: 2.4 }; }
  else if (S.food < 15 || S.water < 15) x = fasting() ? 'بەڕۆژوویت، سەبر بگرە تا بەربانگ.' : S.food < 15 ? 'برسیتە. شتێک بخۆ.' : 'تینووتە. ئاو بخۆرەوە.';
  if (me.ride && !pr.on) { const r = rideHint(); if (r) { x = r.x; at = r.at; } }
  const lh = pr.on ? null : life.lifeHint(atHome()); if (lh) { x = lh.x; at = lh.at; }
  if (S.job && !pr.on) { const j = MS.jobHint(); if (j) { x = j.x; at = j.at; } }
  const ev = pr.on ? null : eventHint(); if (ev && !(ev.low && x)) { x = ev.x; if (!ev.low) at = ev.at || null; }
  let s = x && t(x); if (!s) { const nx = CITY.find(c => c[1] > S.total); s = S.stage < STAGES.length - 1 && S.money >= STAGES[S.stage + 1].cost ? t('پارەی گەورەکردنی دووکانەکەت هەیە.') : nx ? t('لە ڕیزبەندیی مارکێتەکانی شار پلەی {a}ـیت. پێشت: {b}', { a: num(rank()), b: t(nx[0]) }) : t('تۆ گەورەترین مارکێتی شاریت!'); }
  if (S.step >= 4 && ready && !S.staff.cashier && !pr.on && !(ev && !ev.low)) at = thru({ x: W.counter.x + 0.4, z: W.counter.z, y: 1.75 }); ui.goal(s); hint = mode === 'play' ? at : null;
}
function promptFor(u) {
  if (me.ride) return rideLabel(); if (placing()) return t('لێرە دایبنێ'); if (!u) return ''; if (u.type === 'gcar') return parkedLabel(u.ref); if (u.type === 'gfix') return t('شوشتن و چاککردنەوە'); if (u.type === 'app') return t('دیار، شاگردەکەت'); if (u.type === 'waqf') return `${t('وەقفی قورئانێک')}: ${iqd(10000)}`; if (u.type === 'rslot' || u.type === 'rkeeper') return rivalLabel(u); if (u.type === 'mshop') return mshopLabel(u); if (u.type === 'giver') return MS.giverLabel(u.ref); if (u.type === 'friend') return friendLabel(); if (u.type === 'deco') return hand ? '' : t(DECO[(S.home.deco || [])[u.ref]?.k]?.name || ''); if (u.type === 'stairs') return t(linkLabel(u.ref)); if (u.type === 'lift' || u.type === 'liftd') return liftLabel(u); if (u.type === 'desk2') return t('فرۆشتنی بە کۆ'); if (u.type === 'pallet') return palLabel(u.ref, hand) || t('داواکردنی کارتۆن'); if (u.type === 'lib') return libLabel(); if (u.type === 'ride' || (u.type === 'bike' && !hand)) return (hand || tr.on) && u.type === 'bike' ? '' : t(u.type === 'bike' ? 'سواربوونی ماتۆڕ' : u.ref === 'car' ? 'سواربوونی ئۆتۆمبێل' : 'سواربوونی پایسکیل'); const tl = toolLabel(u, hand); if (tl !== null) return tl; if (u.type === 'cooler') return t('کردنەوەی سەلاجە'); if (u.type === 'slot' && !hand && u.ref.rec?.doors) return t(glassOpen(u.ref) ? 'داخستنی ساردکەرەوە' : 'کردنەوەی ساردکەرەوە'); if (u.type === 'rival') return t('سەیرکردنی نرخەکانیان'); if (u.type === 'door' && learning() && u.ref.open > 0.5 && ['gate', 'store'].includes(u.ref.key)) return ''; if (u.type === 'door') return t(u.ref.open < 0.5 ? 'کردنەوەی دەرگا' : 'داخستنی دەرگا'); const ev = touchLabel(u.type) || life.lifeLabel(u) || extra.extraLabel(u); if (ev) return t(ev); if (!u.ref && !['counter', 'computer', 'mat', 'friend', 'meal', 'jar', 'bed', 'bike'].includes(u.type)) return ''; if (u.type === 'box') return hand ? '' : u.ref.parcel ? t('هەڵگرتنی پاکەت') : `${t('هەڵگرتنی')} ${t(byId[u.ref.id].name)} (${num(u.ref.n)})`; if (u.type === 'counter') return t('کاشێر'); if (u.type === 'computer') return t('دەفتەری دووکان'); if (u.type === 'dirt') return t(Math.floor(u.ref.r) % 2 ? 'گسکدان' : 'سڕینەوەی زەوی'); if (u.type === 'mat') return pr.phase === 'go' ? t('نوێژکردن') : ''; if (u.type === 'friend') return t(S.met === S.day ? 'قسەکردن لەگەڵ دراوسێ' : 'سڵاوکردن لە دراوسێ'); if (u.type === 'meal') return t('نانخواردن'); if (u.type === 'jar') return t('ئاو خواردنەوە'); if (u.type === 'bed') return t('خەوتن'); if (u.type === 'bike') return hand?.parcel ? t('ناردنی پاکەت') : '';
  const { slot, kind } = u.ref; if (hand && !hand.parcel) { const w = canPlace(kind, slot, hand.id); return w ? (w === 'full' ? t('پڕە') : '') : `${t('دانانی')} ${t(byId[hand.id].name)} (${num(slot.n)}/${num(capacity(byId[hand.id]))})`; } return '';
}

// ───────── خولی سەرەکی ─────────
/** ئایا یاریزان لە دووکان (یان کۆگا، یان بەردەرگا) یە؟ ئەگەر نا، دەنگی ناو دووکان نابیستێت */
const inShop = (p = me) => !(p === me && (me.ride || (me.fl && false))) &&  mode === 'cashier' || mode === 'edit' || (p.x > -W.hw - 0.4 && p.x < W.room.x1 + 0.2 && p.z > -W.D - 0.4 && p.z < 1.9); let was = true;
let last = 0, fr = 0, stopped = false, carD = 99;
/** بۆ خەڵک: کامێرا بەرەو کوێ دەڕوانێت، تا ئەوانەی لە پشتەوەن ژمێریاریی جووڵەیان بۆ نەکرێت */
function gaze() { const q = ['play', 'cashier'].includes(mode), e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; eye.on = phone && q && Math.abs(e[9]) < 0.7 ? 1 : 0; eye.fx = -e[8] / l; eye.fz = -e[10] / l; eye.cos = Math.cos(Math.min(1.5, Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + 0.42)); }
let odd = false, due = 0; function frame(now) { if (stopped) return; requestAnimationFrame(frame); const ms = now - last; if (Q.cap) { if (now < due - 4) return; due = Math.max(due + Q.cap, now + Q.cap * 0.5); } last = now; if (!$('cloudbox').hidden) return; const st = Math.min(0.05, ms / 1000 || 0.016); gaze(); tick(st); if (fast()) { eye.skip = phone ? 1 : 0; tick(st, true); eye.skip = 0; } if (tier() && lite() && (odd = !odd)) renderer.shadowMap.needsUpdate = true; { const st2 = mode === 'stage' || mode === 'drive'; if (st2) { eye.x = camera.position.x; eye.z = camera.position.z; } W.haze = phone && ['play', 'cashier'].includes(mode); cull(st, W.scene, camera, st2 || mode === 'cam' || mode === 'title' || mode === 'edit'); slimGoods(); } renderer.render(W.scene, camera); watch(ms); }
/** خێرایی ×٢: تەنها لە کاتی کاری دووکاندا، نەک لە نوێژ و ڕووداو و پەیامدا */
const fast = () => S.fast && !paused && !pr.on && !running() && ['play', 'cashier'].includes(mode);
/** twice: گەڕی دووەمی خێرایی ×٢؛ یاریزان و کامێرا ناگرێتەوە */
export function tick(dt, twice) {
  T += dt; if (!twice) tickCooler(dt); if (mode === 'cam' || mode === 'title') aimShadow(mode === 'title' ? 1 : camera.position.x - Math.sin(me.yaw) * 4, mode === 'title' ? 0 : camera.position.z - Math.cos(me.yaw) * 4); else if (mode !== 'stage' && mode !== 'drive') aimShadow(me.x - Math.sin(me.yaw) * 4, me.z - Math.cos(me.yaw) * 4); else aimShadow(0, -3); if (mode === 'stage') { tickStage(dt); const st = staging(); if (st && (uiT -= dt) < 0) { uiT = 0.12; const w = S.weather; S.weather = 'clear'; setDaylight(st.hour, T); S.weather = w; ambience(0.12, { outside: st.indoor ? 0.15 : 0.7, night: 0, fridge: 0, car: 99, water: st.roar || 0 }); } return; }
  if (mode === 'drive') { tickDrive(dt); updateWeather(dt, T); if ((uiT -= dt) < 0) { uiT = 0.15; setDaylight(Math.max(7 * 60, Math.min(S.time, 18 * 60)), T); ambience(0.15, { outside: 0.4, night: 0, fridge: 0, car: 9 - driveSpeed() * 7 }); } return; }
  if (mode === 'cam') {
    tickStudio(dt); updateDoors(dt, [...movers(), ...branchMovers(), porter(), ...kids], me); const at = { x: camera.position.x, z: camera.position.z }; tickLights(dt); carD = updateCars(dt, at.x, at.z); updateWeather(dt, T); updateHome(dt, at, false); updateTown(dt, at, true); wheelUI(mode === 'play' && !!me.ride && !paused); tickRide(dt); tickDistrict(dt, { x: at.x, z: at.z, cam: 1 }); from(inShop(at), () => { updateCustomers(dt, null, true); updateStaff(dt, false); }); updateBody(dt, mode, !!hand); animateStore(dt, Math.abs(at.x + 2) < 1.8 && Math.abs(at.z) < 2.6, T); handMesh.position.y = -9; showArrow(null, T); showHighlight(null);
    if ((uiT -= dt) < 0) { uiT = 0.1; setDaylight(studioTime(), T); ambience(0.1, { outside: at.z > 0 ? 1 : 0.2, night, fridge: 0, car: carD }); } return;
  }
  W.walker = mode === 'play' ? me : null; if (!twice) { tickWorship(dt); if (mode !== 'title') tickJumua(dt); } updateDoors(dt, [...movers(), ...branchMovers(), porter(), ...kids], me); life.tickLife(dt); updateHome(dt, me, !$('modal').hidden); updateTown(dt, me, true);
  tickLights(dt); hideLights(mode === 'title' || !!cam.intro); carD = updateCars(paused ? 0 : dt, me.x, me.z); updateWeather(dt, T); let near = mode === 'title' ? false : Math.abs(me.x + 2) < 1.5 && Math.abs(me.z) < 1.7;
  if (mode !== 'title' && mode !== 'edit' && !paused) {
    if (S.open && !pr.on) { S.time += dt * (WHITE ? WHITE_PACE : pace(S.time) * (WEEK ? 1 : S.dayLen || 1)); if (!WHITE) { needs(dt); checkPrayer(); } if (collectT > 0 && (collectT -= dt) <= 0) { S.visited = yearOf(); spawnCollector(() => ui.collector()); } if (S.time >= CLOSE_MIN) { S.time = CLOSE_MIN; S.open = false; sfx.door(); ui.toast(t('کاتژمێر ١٠ی شەوە، دووکان داخرا.')); if (mode === 'cashier') ui.checkout(); } }
    tickDelivery(dt); if (mode === 'play' && !twice) { edgeLook(dt); move(dt); } const here = inShop(); if (was && !here && !pr.on) hushVoice(); was = here;
    from(here, () => { near = updateCustomers(dt, pos.customer, !!pr.on) || near; updateCheckout(dt, pr.on ? '' : mode === 'cashier' ? 'player' : S.staff.cashier ? 'staff' : ''); updateStaff(dt, mode === 'cashier'); if (!pr.on) { updateOrders(dt); if (mode === 'play' || mode === 'cashier') updateManager(dt, !steps.length && $('modal').hidden && $('talk').hidden); } });
  }
  if (mode !== 'title' && !twice) { TUBE.tickTube(dt, !paused && !pr.on && ['play', 'cashier'].includes(mode)); ROAD.tickBus(dt); tickFeasts(dt, !paused && !pr.on && mode === 'play' && !me.ride && !hand); tickNight(dt, !paused && !pr.on && mode === 'play' && !me.ride && !hand); if (tr.on && stairK(me.x, me.z) > 0.01) releaseTrolley(); tickLives(dt, me, mode === 'play' || mode === 'cashier' || mode === 'cam'); }
  if (mode !== 'title' && !twice) MS.tickMissions(dt, !paused && !pr.on && mode === 'play');
  if (mode !== 'title' && !WHITE) updateEvents(dt, !paused && !pr.on && ['play', 'cashier'].includes(mode));
  if (twice) return tickTools(dt, { twice });
  if (mode !== 'title' && !paused && !steps.length) tickGoals(dt, !customers.some(c => c.state !== 'leaving'));
  wheelUI(mode === 'play' && !!me.ride && !paused); tickRide(dt); tickDeco(); tickUp(dt); tickGate(dt); tickRamps(); tickDistrict(dt, mode === 'title' ? camera.position : me); tickSuburb(dt, mode === 'play' && !paused); tickDesign(mode === 'play' && !paused); if (mode === 'play') tickWalk(dt); tickHud(dt, ['play', 'cashier'].includes(mode), mode === 'play'); tickGuide(dt, mode === 'play' && !pr.on);
  if (mode !== 'title') tickTools(dt, { playing: mode === 'play' && !paused && !me.ride, hand }); animateStore(dt, near, T); updateBody(dt, mode, !!hand || tr.on); placeCamera(dt, mode, T); handMesh.position.set(0, S.view === 3 ? -9 : -0.6, -0.78);
  if (mode === 'play') { camera.updateMatrixWorld(); target = me.ride ? null : aimAt(null); if (hand && !hand.parcel && target?.type === 'slot') showHighlight(target.ref, !canPlace(target.ref.kind, target.ref.slot, hand.id)); else showHighlight(hand && hint?.slot && !canPlace(hint.slot.kind, hint.slot.slot, hand.id) ? hint.slot : null, true); if (input.hold && (hand || tr.on) && target?.type === 'slot' && (holdT -= dt) < 0) { holdT = 0.13; tr.on ? putTrolley(target.ref, true) : put(target.ref, true); } }
  tickShadows(dt, mode !== 'stage' && mode !== 'drive');
  showArrow(mode === 'play' && !hidden() ? hint : null, T); tickLead(hint, mode === 'play' && !paused && !hidden() && !me.ride && !pr.on);
  if ((uiT -= dt) < 0) {
    uiT = 0.15; setDaylight(mode === 'title' ? 17.3 * 60 : S.time, T); const inside = me.z < 0;
    if (mode !== 'title') { ui.hud(); if (!paused) guide(); }
    if (mode === 'play') { ui.prompt(me.ride && root.classList.contains('touch') ? '' : promptFor(target), root.classList.contains('touch')); $('b-run').classList.toggle('on', !!me.run); $('pad').classList.toggle('riding', !!me.ride); { const sp = speedKmh(), e = $('speed'); e.hidden = !me.ride; if (me.ride) { const f = fuelBar(); e.innerHTML = `<b>${sp}</b> ${t('کم/ک')}${f >= 0 ? `<i class="${f < 0.15 ? 'low' : ''}"><u style="width:${f * 100}%"></u></i>` : ''}`; } } ui.hand(hand, target?.type === 'slot' && target.ref.slot.n > 0 && !hand?.parcel && !tr.on && (!hand || (hand.id === target.ref.slot.id && hand.n < byId[hand.id].box)), tr); $('b-gun').hidden = !(S.tools?.gun && !hand && !tr.on && target?.type === 'slot' && target.ref.slot.n); }
    const d = Math.min(9, ...W.slots.filter(s => FIXTURES[s.kind].power).map(s => Math.hypot(s.front.x - me.x, s.front.z - me.z))); ambience(0.15, { outside: mode === 'title' || !inside ? 1 : W.door.open * 0.4 + 0.1, night, fridge: mode === 'title' || noPower() ? 0 : Math.max(0, 1 - d / 5), car: mode === 'title' ? 99 : carD });
  }
}
/** ئەگەر ئامێرەکە خاو بوو، گرافیک خۆکارانە سووک دەبێت */
/** لە مۆبایل: لە دەرەوە کارتی نرخ و کاڵاکانی ناوەوە ناکێشرێن */
function slimGoods() { if (!phone) return; const z = camera.position.z, t = tier(), out = ['play', 'cashier'].includes(mode) ? z : 0; seeGoods(out < [6, 10, 16][t], out < [1.2, 3, 6][t]); viewGoods(camera, !['play', 'cashier'].includes(mode), 0.017); }
function watch(ms) { const r = measure(ms); if (r) graphics(); if (r === 2) ui.toast(t('گرافیکم سووک کرد تا یارییەکە خێراتر بێت'), 'good'); }

// ───────── ئامادەکردن ─────────
async function boot() {
  onWeekSetup(); const had = load(), prize = takePrize(); guard(); initLook(); await step(8); if (S.open && S.time >= CLOSE_MIN) S.open = false;
  await Promise.all([document.fonts.load('40px Rudaw', 'کوردی ڵڕێۆ ١٢٣'), document.fonts.load('40px Amiri', 'ٱللَّه'), document.fonts.load('40px Vazirmatn', 'کوردی')]).catch(() => {});
  renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: !(Q.lite && Q.scale < 0.65 && devicePixelRatio > 1.8), powerPreference: 'high-performance' }); $('view').addEventListener('webglcontextlost', e => { e.preventDefault(); if (S.gfx === 'high' || S.gfx === 'mid') S.gfx = 'auto'; if (mode !== 'title') save(); try { const o = JSON.parse(localStorage.getItem('market-gpu') || '{}'); localStorage.setItem('market-gpu', JSON.stringify({ t: 0, s: o.t === 0 && o.s <= 0.55 ? Math.max(0.3, o.s - 0.12) : 0.55 })); } catch { /* */ } setTimeout(() => location.reload(), 600); }); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.98; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  await step(16); buildAssets(); await step(28); await buildNotes(); { const [c, g] = canvas(256, 178); g.fillStyle = '#c9a066'; g.fillRect(0, 0, 256, 178); g.fillStyle = '#a3242f'; g.fillRect(118, 0, 20, 178); g.fillRect(0, 78, 256, 20); A.parcelMat = new THREE.MeshStandardMaterial({ map: texture(c), roughness: 0.9 }); }
  await step(36); renderThumbs(); await step(44); await Promise.all([loadFolk(), loadCars()]); buildLooks(); await step(54); natural(A.folk, 'cloth'); portraits(['hemin', 'aram', 'karim', 'rahim', 'son0', 'son1', 'sarkawt', 'sherko', 'dana'], FACES); W.scene.environment = Q.lite ? null : (W.env = environment(renderer)); W.scene.environmentIntensity = 0.5; await buildOutside(); await step(66); W.dirt = []; setTruck(S.truck); buildStore(); await step(76); buildDistrict(); buildRival(); await step(84); syncRides(); buildWeather(); syncStaff();
  handMesh = new THREE.Mesh(A.boxGeo, A.boxMat.rice); handMesh.scale.setScalar(0.82); handMesh.visible = false; camera.add(handMesh); W.scene.add(camera);
  setCarrying(inHands); bindUI(); bindCloud(); $('b-cloud').hidden = window !== window.top; loadTracks().then(() => { voiceButton(); if (window === window.top && !WEEK && !WHITE) return connect(() => mode === 'title', () => { if (cloud.ask) $('cloudbox').hidden = false; panel(); if (mode === 'title' && cloud.user && voiceCount()[0]) $('b-voice').hidden = true; }); });
  setEventHooks({ staff: syncStaff, mode: () => mode, paused: () => paused, pause: v => { paused = v; if (v) unlock(); }, rebuild: () => rebuild(), stand: () => { if (mode === 'cashier') exitCashier(); if (hand) dropBox(); }, fade });
  const H = { fade, pause: v => { paused = v; if (v) unlock(); }, goods: () => { refreshGoods(); refreshBoxes(); }, closePC, openPC: k => openPC(k), cut, mode: m => { paused = false; setMode(m); }, play: () => { paused = false; if (mode === 'cashier') exitCashier(); if (hand) dropBox(); setMode('play'); }, ride: k => { if (hand) dropBox(); mount(k); }, home: f => fade(() => { Object.assign(me, { x: W.home.x + 1.75, z: -OUT - 2.6, yaw: Math.PI, pitch: 0 }); cut(); f(); }) }; H.helpers = plus.helpers; setJobPage(MS.jobPage); setTimeout(() => warmVoices(SPOKEN.filter(q => q[1] === 'k' || q[1] === 'l').map(q => q[0])), 9000); plus.setPlus({ close: closePC, mission: MS.markJob, quit: MS.quitJob, enter: enterWhite, leave: leaveWeek, day: whiteDay, staff: syncStaff, rides: syncRides, world: refreshWorld, riding: () => me.ride?.kind === 'car', drive: () => { if (S.open && !S.staff.cashier) ui.toast(t('دووکانەکە کراوەیە و کاشێری لێ نییە، زوو بگەڕێوە.'), 'bad'); H.closePC(); leaveUp(); releaseTrolley(); if (mode === 'cashier') exitCashier(); fade(() => { H.play(); mount('car'); cut(); }); } }); H.rides = () => { setTruck(S.truck); syncRides(); }; life.setLifeHooks(H); setBarberHooks(H); setTailorHooks(H); setBarber(goBarber, goTailor); extra.setExtraHooks(H);
  setToolHooks({ carry: setHand, release: () => setHand(null) }); seedStats(); setStars(drawStars); setManagerHooks({ open: () => { if (!S.open) toggleShop(); } }); bindStudio(); setStudioHooks({ enter: () => { paused = false; unlock(); setMode('cam'); }, leave: () => { setMode('play'); resize(); }, photo });
  setDecoHooks({ rebuild: () => rebuild() }); W.me = me; PH.setPhone({ closed: () => { paused = false; relock(); }, jobs: k => openPC(k), car: () => (S.cars?.length ? (paused = true, ROAD.roads()) : openPC('car')) }); $('phone').addEventListener('click', e => { if (e.target.dataset?.phClose !== undefined) PH.closePhone(); }); $('b-phone').addEventListener('click', openMobile); PH.badge(); setDesignHooks({ fade, close: closePC, rebuild: all => { rebuild(); if (all) dressed = decorKey() + mosqueKey(); } }); buildLights(W.scene); W.cam = camera; setFix(() => { paused = true; plus.fixMenu(); }); { const enter = f => fade(() => { H.play(); H.mode('stage'); f(); }); EMP.setEmpire({ rebuild, toMosque: () => Object.assign(me, { x: W.mosque.x, z: 4.6, yaw: 0, pitch: 0.2 }), close: closePC, enter, fade, play: H.play, cut }); const leave = f => fade(() => { f(); H.play(); cut(); }); setFeasts({ enter, leave }); setNight({ enter, leave }); setShift({ enter: f => { closePC(); enter(f); }, leave }); TUBE.setTube({ close: closePC, shoot });  ROAD.setRoad({ close: closePC, fade, mode: H.mode, play: H.play, cut, free: () => { paused = false; relock(); }, drive: H.drive, openPC: k => openPC(k), trip: k => extra.tripTo('!' + k), visit: EMP.visit, home: () => { dismount(true); parkAll(); const v = nearCar(); Object.assign(me, v); } }); EMP.syncOwn(); } setCooler(() => { refreshGoods(); refreshBoxes(); }); setMemoExtra(() => `<div class="two">${nightCard()}<section class="bookc"><h4>${t('دەفتەری ژیان')}</h4><p>${t('چیرۆکی خۆت، بەو شتانەی بەڕاستی کردووتن. هەموو ڕۆژێک دێڕێکی نوێ.')}</p><button class="go" data-book="open">${t(bookNew() ? 'ساڵێک تەواو بوو: بیخوێنەرەوە' : 'بیکەرەوە')}</button></section></div>${livesCard()}`, () => ''); setHooks({ memo: memoPage, book: v => { if (v === 'open') closePC(); bookAct(v); }, night: () => { closePC(); setTimeout(startNight, 80); }, cool: v => coolAct(v), mall: v => mallBuy(v), emp: EMP, tube: TUBE, road: v => ROAD.go(v), fix: (v, d) => plus.fixMenu(v, d), design: { card: designCard, act: designAct, hired, full: () => rackCount() >= rackLimit() && upCount() >= upLimit(), spot: rackSpot, auto: autoPlan, note: () => t('ڕەفەکانی ناو دووکان: {a} لە {b}. سنوورەکە بەپێی گەورەیی دووکانە.', { a: num(rackCount() + upCount()), b: num(rackLimit() + upLimit()) }) }, bank: { page: bankPage, act: bankAct }, phone: (v, d) => { if (!['call', 'send'].includes(v)) sfx.tap(); PH.act(v, d); }, plus, ani: { page: animalPage, act: animalAct, bids: animalBids }, deco: decoBtn, decoEdit, decoBuy: k => { closePC(); if (hand) dropBox(); if (!atHome() && !(me.z < 0 && Math.abs(me.x - W.home.x) < 5)) return fade(() => { if (mode === 'cashier') setMode('play'); leaveUp(); dismount(true); Object.assign(me, { x: W.home.x, z: -1.2, yaw: 0, pitch: -0.12 }); cut(); startPlace(k); }); startPlace(k); }, palMenu, deskUp, parcel, map: () => {}, life, extra, rebuild: () => { rebuild(); dressed = decorKey() + mosqueKey(); }, studio: () => { if (mode === 'cashier') exitCashier(); openStudio(); }, clean: setClean, intro: () => { if (mode === 'cashier') exitCashier(); paused = false; openIntro(); }, sign: () => drawSign(), weekClosed: () => { paused = false; },  cloud: openCloud, itikaf: v => { ui.closeModal(); if (!v) return goHome(); night10 = true; if (mode === 'cashier') setMode('play'); fade(() => { Object.assign(me, { x: W.mosque.spot.x, z: W.mosque.spot.z, yaw: 0, pitch: 0 }); cut(); endDay(); }); }, closePC, canEndDay, next, edit: startEdit, gfx: graphics, praying: () => !!pr.on, atHome, goods: () => { refreshGoods(); refreshBoxes(); }, resumed: () => { if (steps.length && !pr.on) next(); }, pause: v => { paused = v || pr.phase === 'call' || !$('pc').hidden; if (v) unlock(); else relock(); }, restart: () => location.reload() });
  initPlayer(root, $('view'), {
    mode: () => (paused ? 'ui' : mode === 'stage' && staging()?.walk ? 'play' : mode), act, edit, lock: on => { if (!on && mode === 'play' && !paused && !input.touch) { ui.menu(); } },
    key: (c, e) => {
      if (pr.phase === 'call' || pr.phase === 'pray') return; if (mode === 'drive') return; if (mode === 'stage') { if (c === 'KeyE' || c === 'Space') staging()?.tap?.(); return; } if (mode === 'cam') { if (c === 'Escape') closeStudio(); if (c === 'KeyH') toggleBar(); return; } if (c === 'KeyH' && mode === 'play') return setClean(!hidden()); if (c === 'KeyP' && mode === 'play' && !paused) return openStudio(); if (c === 'Escape') { if (!$('pc').hidden) return closePC(); if (!$('modal').hidden) return $('modal').querySelector('[data-resume]')?.click(); if (mode === 'cashier') return exitCashier(); if (mode === 'edit') return endEdit(); if (mode !== 'title') ui.menu(); return; }
      if (mapOpen()) { if (c === 'KeyM' || c === 'Escape') closeMap(); return; } if (c === 'KeyM' && !paused && mode === 'play') return showMap();
      if (PH.phoneOpen()) { if (c === 'Escape' || c === 'KeyT') return PH.closePhone(); e.preventDefault?.(); return PH.phoneKey(e.key.replace(/[٠-٩]/, q => '٠١٢٣٤٥٦٧٨٩'.indexOf(q))); } if (c === 'KeyT') return openMobile();
      if (c === 'KeyC') return $('pc').hidden ? openPC() : closePC(); if (paused || mode === 'title' || mode === 'drive') return;
      if (mode === 'cashier') { if (c === 'Space' || c === 'KeyE') pos.stage === 'scan' ? scan() : pos.stage === 'card' ? cardPay() : pos.stage === 'pay' && c === 'Space' && confirm(); return; } if (mode !== 'play') return;
      if (c === 'KeyE') { input.hold = true; act(null); } if (c === 'Space') jump(); if (c === 'KeyG') dropBox(); if (c === 'KeyR') takeBack(); if (c === 'KeyF' && !$('b-gun').hidden) $('b-gun').click(); if (c === 'KeyV') S.view = S.view === 3 ? 1 : 3;
    },
  });
  root.classList.toggle('touch', input.touch); const on = (id, f) => $(id).addEventListener('click', f);
  // ئەگەر شاشەی تەواو داخرا (گەڕانەوە، گۆڕینی ئەپ)، بە یەکەم دەستلێدان دەگەڕێتەوە
  let full = 0; root.addEventListener('pointerup', () => { if (mode === 'title' || !input.touch || document.fullscreenElement || installed() || Date.now() - full < 6000) return; full = Date.now(); wide(); });
  $('b-act').addEventListener('pointerdown', e => { e.preventDefault(); input.hold = true; act(null); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('b-act').addEventListener(ev, () => { input.hold = false; });
  on('b-gun', () => { if (target?.type === 'slot' && target.ref.slot.n) { sfx.scan(); ui.gun(target.ref.slot.id); } }); on('b-drop', dropBox); on('map', showMap); on('b-back', takeBack); on('b-pc', () => openPC()); on('b-run', () => { me.run = !me.run; }); $('b-jump').addEventListener('pointerdown', e => { e.preventDefault(); if (!paused) jump(); }); on('b-fast', () => { S.fast = S.fast ? 0 : 1; sfx.tap(); ui.hud(); save(); }); on('b-menu', () => !paused && mode !== 'edit' && ui.menu()); on('toggle', () => !paused && !pr.on && toggleShop()); on('b-exit', exitCashier); on('b-meter', () => !paused && ui.meter()); on('b-floor', () => editFloor(W.ef ? 0 : 1)); on('b-turn', () => turn(picked)); on('b-done', endEdit);
  on('b-white', () => (WHITE ? leaveWeek() : ui.modal(plus.whiteCard(), 'week'))); on('b-week', () => (WEEK ? leaveWeek() : ui.modal(weekCard(), 'week'))); on('b-cloud', openCloud); on('b-start', start); on('b-name', () => { $('namebox').hidden = false; $('name').value = S.name; $('name').focus(); });
  $('namebox').addEventListener('submit', e => { e.preventDefault(); S.name = $('name').value.trim() || 'مارکێتی کوردستان'; $('name').blur(); $('namebox').hidden = true; drawSign(); ui.labels(); save(); setTimeout(resize, 250); });
  on('b-new', () => { const b = $('b-new'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t('دڵنیایت؟'); return; } import('./state.js').then(m => { m.reset(); location.reload(); }); });
  document.querySelectorAll('#game svg').forEach(s => s.setAttribute('viewBox', '0 0 24 24'));
  setMode('title'); graphics(); await step(90); await warm(); $('load').hidden = true; ui.labels(); $('b-start').firstElementChild.textContent = t(had ? 'بەردەوامبوون' : 'دەستپێکردن'); $('b-start').disabled = false; $('b-new').hidden = !had;
  addEventListener('resize', resize); const keep = () => { if (mode !== 'title' && mode !== 'cam') save(); }; document.addEventListener('visibilitychange', () => { suspend(document.hidden); mark(!document.hidden); if (document.hidden) { keep(); if (mode !== 'title') autosave(); } }); addEventListener('pagehide', keep); setInterval(keep, 8000); setInterval(() => { if (mode !== 'title') autosave(); }, 180000); addEventListener('online', () => (cloud.user ? autosave() : connect()));
  dressed = decorKey() + mosqueKey(); if (WEEK || WHITE) { $('b-cloud').hidden = $('b-new').hidden = true; } else if (prize) { save(); ui.toast(t('خەڵاتی تەحەدای هەفتانە: {x}', { x: iqd(prize) }), 'good'); }
  requestAnimationFrame(frame); pwa();
}
/** سێبەرکار و وێنەکان پێش دەستپێکردن ئامادە دەکرێن، تا یەکەم دەستلێدان نەوەستێت */
async function warm() {
  try {
    await Promise.race([renderer.compileAsync(W.scene, camera), new Promise(r => setTimeout(r, 9000))]); await step(95);
    const seen = new Set(); W.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of ['map', 'emissiveMap', 'normalMap']) if (m[k]?.image && !seen.has(m[k])) { seen.add(m[k]); renderer.initTexture(m[k]); } }); await step(100);
  } catch (e) { console.warn(e); }
}
const wide = () => { try { Promise.resolve(document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* پشتگیری ناکرێت */ } };
function start() {
  $('title').hidden = true; startAudio(); sfx.door(); if (S.day === 1 && !S.history.length && S.step === 0) { S.weather = 'clear'; Object.assign(me, { x: -1.7, z: -3.6, yaw: Math.atan2(-(W.desk.x - -1.7), -(W.desk.z - -3.6)) - 0.25, pitch: -0.12 }); } save();
  if (input.touch) wide(); else input.lock?.();
  setMode('play'); ui.hud(); guide(); if (!S.asked && !navigator.webdriver) return ui.askView(() => { S.asked = 1; save(); if (S.intro !== 0) openIntro(); }); if (S.intro !== 0 && (!navigator.webdriver || window.INTRO)) openIntro();
}
/** ئەگەر دەنگی کارەکتەرەکان دانەنرابن، لە لاپەڕەی دەستپێکدا دوگمەیەک دەردەکەوێت */
function voiceButton() {
  const b = $('b-voice'), s = b.firstElementChild; const v = voiceCount()[0] > 0; b.hidden = v; s.textContent = t('دانانی دەنگەکان');
  b.lastElementChild.onchange = e => {
    const f = [...e.target.files]; if (!f.length) return; s.textContent = t('چاوەڕێ بە…');
    importKhutbas(f, (a, n) => { s.textContent = `${num(a)} / ${num(n)}`; }).then(r => { s.textContent = r.ok ? t('{x} دەنگ دانرا', { x: num(r.ok) }) : t('فایلەکە نەکرایەوە'); }).catch(() => { s.textContent = t('فایلەکە نەکرایەوە'); }); e.target.value = '';
  };
}
/** وێنەیەکی 1920×1080 بۆ تەمبنەیڵ */
function photo() {
  uncull(W.scene);
  renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false); camera.aspect = 16 / 9; camera.updateProjectionMatrix(); renderer.render(W.scene, camera);
  $('view').toBlob(async b => { resizeKeep(); const f = new File([b], 'marketakam.png', { type: 'image/png' }); if (input.touch && navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch { return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }, 'image/png');
}
/** وێنەیەک بە قەبارەی دیاریکراو: front بەردەم دووکان، in ناو دووکان، now دیمەنی ئێستا */
function shoot(w, h, v) {
  uncull(W.scene); const P = camera.position.clone(), Q = camera.quaternion.clone(), f = camera.fov, hm = handMesh?.visible, D = W.D; renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = v === 'now' ? f : 58;
  if (v === 'front') { camera.position.set(Math.min(W.hw, 9) * 0.55 + 1.2, 2.7, 10.2 + Math.max(0, W.hw - 7) * 0.5); camera.lookAt(0.2, 2.3, -0.6); } else if (v === 'in') { camera.position.set(-1.6, 2.5, -0.9); camera.lookAt(0.5, 0.9, -D * 0.62); } if (v !== 'now' && handMesh) handMesh.visible = false; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); viewGoods(camera, 2, 9); renderer.render(W.scene, camera);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage($('view'), 0, 0, w, h); camera.position.copy(P); camera.quaternion.copy(Q); camera.fov = f; if (handMesh) handMesh.visible = hm; resizeKeep(); return c;
}
function resizeKeep() { const v = camera.fov; graphics(); camera.fov = v; camera.updateProjectionMatrix(); }
function pwa() {
  setupInstall($('b-install')); $('b-install').addEventListener('click', () => ui.modal(install(), 'inst'));
  try { if (window === window.top && 'serviceWorker' in navigator && location.protocol.startsWith('http')) { if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (mode === 'title') location.reload(); }, { once: true }); setTimeout(() => navigator.serviceWorker.register('sw.js').catch(() => {}), navigator.serviceWorker.controller ? 1500 : 5000); } } catch { /* لێرە ڕێگەپێدراو نییە */ }
}
boot().catch(e => { console.error(e); window.bootFail?.(e?.message || e, /WebGL/i.test(e?.message || '')); $('b-start').firstElementChild.textContent = 'ئەم وێبگەڕە 3D پشتگیری ناکات'; });
// بۆ تاقیکردنەوە لە کۆنسۆڵی وێبگەڕ
window.__game = { hint: () => hint, slim: n => { gaze(); const st2 = mode === 'stage' || mode === 'drive'; if (st2) { eye.x = camera.position.x; eye.z = camera.position.z; } W.haze = phone && ['play', 'cashier'].includes(mode); recull(); for (let i = 0; i < (n || 3); i++) cull(0.1, W.scene, camera, st2 || mode === 'edit'); slimGoods(); }, mem: () => renderer.info.memory, feasts: { iftar, market }, tube: TUBE, shoot, pressLift, palMenu, deskUp, mount, dismount, rideAct, walkTo, parcel, jump, gfx: graphics, tr, working, dropBox, visit, extra, staging, games: { playStack, playFish }, setMode, cam, closeStudio, photo, life, drive: driveState, endDrive, event: run, running,  S, W, me, customers, queue, pos, camera, tick, use, ui, call, hand: () => hand, pr, mode: () => mode, stop: () => { stopped = true; }, render: () => renderer.render(W.scene, camera), info: () => renderer.info.render, newDayWorld, seasonOf, edit, startEdit, endEdit, turn };
