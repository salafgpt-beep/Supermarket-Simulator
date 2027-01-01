// Service Worker: یارییەکە بەتەواوی بە ئۆفلاین کاردەکات.
// هەر کاتێک فایلێکت گۆڕی، ژمارەی VERSION زیاد بکە تا وەشانە نوێیەکە بگاتە یاریزانەکان.
const VERSION = 'market-v82';
const VOICE_SET = '10';      // ئەگەر دەنگی ڕستەیەکی کۆنت گۆڕی، ئەمە زیاد بکە تا دەنگە کۆنەکە لە مۆبایلی یاریزانەکان نەمێنێتەوە
const FILES = [
  'manifest.json', 'css/style.css', 'js/assets.js',
  'js/audio.js', 'js/checkout.js', 'js/cloud.js', 'js/customers.js', 'js/data.js', 'js/faith.js',
  'js/i18n.js', 'js/tools.js', 'js/walk.js', 'js/hud.js', 'js/district.js', 'js/ride.js', 'js/upgrade.js', 'js/deco.js', 'js/newbie.js', 'js/shadows.js', 'js/kk.js', 'js/kkdata.js', 'js/farm.js', 'js/mosque.js', 'js/front.js', 'js/rival.js', 'js/minishops.js', 'js/barber.js', 'js/tailor.js', 'js/plus.js', 'js/phone.js', 'js/bank.js', 'js/design.js', 'js/floors.js', 'js/fleet.js', 'js/empire.js', 'js/road.js', 'js/inside.js', 'js/cull.js', 'js/cooler.js', 'js/memory.js', 'js/city.js', 'js/lives.js', 'js/night.js', 'js/book.js', 'js/tube.js', 'js/feasts.js', 'js/shift.js', 'js/guests.js', 'img/buy-jeep.webp', 'img/buy-lorry.webp', 'img/buy-bus.webp', 'img/buy-tractor.webp', 'js/suburb.js', 'js/missions.js', 'img/buy-oldwhite.webp', 'img/buy-oldblue.webp', 'img/buy-old.webp', 'img/buy-taxi.webp', 'img/buy-sedan.webp', 'img/buy-suv.webp', 'js/villa.js', 'js/homefit.js', 'js/bigmap.js', 'js/branch.js', 'js/gate.js', 'js/lod.js', 'js/jumua.js', 'js/garage.js', 'js/whole.js', 'js/shopfit.js', 'js/vehicles.js', 'js/cardata.js', 'img/car-pickup.jpg', 'img/car-taxi.jpg', 'img/car-sedan.jpg', 'img/car-suv.jpg', 'img/car-lorry.jpg', 'img/car-old.jpg', 'img/car-oldblue.jpg', 'img/car-oldwhite.jpg', 'js/animals.js', 'js/places2.js', 'js/carts.js', 'js/goals.js', 'js/notes.js', 'js/look.js', 'js/street.js', 'js/interior.js', 'js/manager.js', 'js/rahim.js', 'models/folk.bin', 'js/lines.js', 'js/main.js', 'js/nav.js',
  'js/neighbour.js', 'js/events.js', 'js/evoices.js', 'js/stories.js', 'js/life.js', 'js/week.js', 'js/studio.js', 'js/home.js', 'js/town.js', 'js/drive.js', 'js/stage.js', 'js/games.js', 'js/extra.js', 'js/delivery.js', 'js/install.js', 'js/people.js', 'js/places.js', 'js/player.js', 'js/staff.js', 'js/state.js',
  'js/textures.js', 'js/ui.js', 'js/unzip.js', 'js/weather.js', 'js/world.js', 'js/worship.js',
  'vendor/three.module.min.js', 'vendor/firebase.js', 'fonts/amiri-bold.woff2', 'fonts/rudaw-fixed.woff2', 'fonts/vazirmatn.woff2', 'img/shahada.png', 'img/notes/50000.jpg', 'img/notes/25000.jpg', 'img/notes/10000.jpg', 'img/notes/5000.jpg', 'img/notes/1000.jpg', 'img/notes/500.jpg', 'img/notes/250.jpg', 'img/place-fall.jpg', 'img/place-hill.jpg', 'img/place-orch.jpg', 'img/place-bazar.jpg', 'img/place-cita.jpg', 'img/place-cave.jpg', 'img/place-vill.jpg', 'img/place-wheat.jpg', 'img/place-lake.jpg',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
];

// هەندێک هۆست (وەک Vercel) index.html دەگوازنەوە بۆ «/». وێبگەڕ وەڵامی گواستراوە بۆ کردنەوەی لاپەڕە قبووڵ ناکات (ERR_FAILED)،
// بۆیە لاپەڕەکە تەنها یەک جار و بە وەڵامێکی پاک لە ژێر ناوی «./» هەڵدەگیرێت.
async function page(c) {
  const r = await fetch(new Request('./', { cache: 'reload' })); if (!r.ok) throw new Error('page ' + r.status);
  await c.put('./', new Response(await r.blob(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
}
const HOME = new URL('./', self.location).pathname;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => Promise.all([page(c), c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))]))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('market-') && k !== VERSION).map(k => caches.delete(k))))
    .then(freshVoices).catch(() => {})
    .then(() => self.clients.claim()));
});

async function freshVoices() {
  const c0 = await caches.open('audio-v1'); for (const r of await c0.keys()) if (/\/audio\/(tracks|khutba)\//.test(r.url)) await c0.delete(r);
  const c = await caches.open('audio-v1'), mark = new URL('audio/voice-set', self.location).href, old = await c.match(mark); if (old && await old.text() === VOICE_SET) return;
  await Promise.all((await c.keys()).filter(r => r.url.includes('/audio/voice/')).map(r => c.delete(r))); await c.put(mark, new Response(VOICE_SET));
}

// دەنگەکان کاتێک دەبیسترێن دادەبەزن و دەمێننەوە. iPhone دەنگ بە پارچە داوا دەکات، بۆیە Range لێرە وەڵام دەدرێتەوە.
async function audio(req) {
  const store = await caches.open('audio-v1'), key = req.url.split('?')[0]; let res = await store.match(key);
  if (!res) { res = await fetch(key, { cache: 'no-cache' }); if (!res.ok) return res; await store.put(key, res.clone()).catch(() => {}); }
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''); if (!m) return res;
  const b = await res.blob(), a = +m[1], z = Math.min(b.size - 1, m[2] ? +m[2] : b.size - 1);
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${z}/${b.size}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
}

// سەرەتا لە کاشەوە، ئەگەر نەبوو لە ئینتەرنێتەوە
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\/audio\//.test(e.request.url)) return e.respondWith(audio(e.request));
  const path = new URL(e.request.url).pathname;
  if (e.request.mode === 'navigate') {      // کردنەوەی یارییەکە: لە وێبگەڕ یان لە شاشەی مۆبایلەوە
    if (path === HOME || path === HOME + 'index.html') return e.respondWith(caches.match('./').then(hit => hit || fetch('./').then(async r => new Response(await r.blob(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
    return e.respondWith(fetch(e.request).catch(() => caches.match('./')));
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
