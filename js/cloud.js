// ───────── Firebase: یاری و دەنگەکان لە داتابەیسی خۆتدا ─────────
// یاری:   users/{uid}/game/save    · پاشەکەوتی پێشوو: users/{uid}/game/backup
// دەنگ:   users/{uid}/game/sounds  (لیستەکە) و users/{uid}/sounds/{ناو}-{پارچە}
// Firestore ڕێگە بە ١ مێگابایت دەدات بۆ هەر بەڵگەیەک، بۆیە دەنگەکان پارچە پارچە دەکرێن. Cloud Storage بەکارنایەت، چونکە کارتی بانکی دەوێت.
import { S, WEEK, WHITE, save, snapshot, restore } from './state.js';
import { deviceTracks, blobOf, setCloud, importKhutbas } from './audio.js';
import { num, iqd, clock } from './data.js';
import { t } from './i18n.js';

const CONF = 'market-firebase', META = 'market-cloud', PART = 900000, FIELDS = ['apiKey', 'authDomain', 'projectId', 'appId'];
export const RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}`;
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { /* بیرگە نییە */ } };
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h + '-' + s.length; };
export const cloud = { state: 'off', user: null, error: '', at: 0, job: null, list: {}, ask: null };
let F = null, auth = null, base = null, loading = null, busy = null, idle = () => true, draw = () => {};
export const configured = () => !!get(CONF);
/** دەقی firebaseConfig وەردەگرێت، چۆن لە کۆنسۆڵی Firebase کۆپی کرابێت */
export function setConfig(text) {
  const c = {}; for (const f of FIELDS) { const m = text.match(new RegExp(`["']?${f}["']?\\s*:\\s*["'\`]([^"'\`]+)["'\`]`)); if (m) c[f] = m[1].trim(); }
  if (FIELDS.some(f => !c[f])) return false; put(CONF, c); return true;
}
const set = (state, error = '') => { cloud.state = state; cloud.error = error; draw(); };
const at = (...p) => F.doc(base, 'users', cloud.user.uid, ...p);

/** کتێبخانەکە بار دەکات و دەزانێت پێشتر چوویتەتە ژوورەوە یان نا. isIdle: یاری دەستی پێ نەکردووە */
export function connect(isIdle, redraw) {
  if (isIdle) idle = isIdle; if (redraw) draw = redraw; if (!configured()) { set('off'); return Promise.resolve(); }
  return loading ??= (async () => {
    set('wait'); F = await import('../vendor/firebase.js'); const app = F.initializeApp(get(CONF));
    auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver }); base = F.getFirestore(app); window.__cloudTest?.(F, auth, base);
    await new Promise(ok => F.onAuthStateChanged(auth, u => { cloud.user = u; if (!u) { set('out'); ok(); } else { set('in'); sync().then(sounds).catch(fail); ok(); } }));
  })().catch(e => { loading = null; fail(e); });
}
function fail(e) {
  const c = e?.code || ''; console.warn('cloud', c, e?.message);
  set(cloud.user ? 'in' : cloud.state === 'wait' ? 'out' : cloud.state, /permission/.test(c) ? 'یاساکانی Firestore دانەنراون. هەنگاوی ٥ دووبارە بکەرەوە.' : /unauthorized-domain/.test(c) ? 'ئەم ناونیشانە لە Firebase ڕێگەی پێ نەدراوە. هەنگاوی ٣ دووبارە بکەرەوە.' : /not-found/.test(c) ? 'داتابەیسی Firestore هێشتا دروست نەکراوە. هەنگاوی ٤ دووبارە بکەرەوە.' : /operation-not-allowed|configuration-not-found/.test(c) ? 'چوونەژوورەوە بە Google لە Firebase چالاک نەکراوە. هەنگاوی ٢ دووبارە بکەرەوە.' : /api-key|invalid-argument/.test(c) ? 'ڕێکخستنەکە هەڵەیە. دووبارە کۆپی بکە.' : /exhausted/.test(c) ? 'سنووری بێبەرامبەری ئەمڕۆ تەواو بووە. سبەینێ بەردەوام دەبێت.' : /popup-(closed|blocked)|cancelled/.test(c) ? 'پەنجەرەی چوونەژوورەوە داخرا. دووبارە هەوڵ بدەرەوە.' : 'پەیوەندی نەبوو. دواتر خۆکارانە هەوڵ دەدرێتەوە.');
}
export function signIn() { if (!auth) return connect(); F.signInWithPopup(auth, new F.GoogleAuthProvider()).catch(fail); }
export async function signOut() { await push().catch(() => {}); put(META, null); setCloud([], null); cloud.list = {}; await F.signOut(auth); }
export function forget() { put(CONF, null); put(META, null); location.reload(); }

// ───────── یاری ─────────
const fresh = () => S.day === 1 && S.step === 0 && !S.history.length;
/** لەگەڵ Firebase یەکی دەخات: کامیان نوێترە ئەویان دەمێنێتەوە، ئەگەر هەردووکیان گۆڕابن دەپرسێت */
async function sync() {
  const d = await F.getDoc(at('game', 'save')), c = d.exists() ? d.data() : null, m = get(META)?.uid === cloud.user.uid ? get(META) : { rev: 0, hash: '' };
  if (!c) return push(true); if (c.rev === m.rev) return push();
  const mine = snapshot(), same = hash(mine) === m.hash;
  if (idle() && (fresh() || same)) return take(c);
  cloud.ask = { rev: c.rev, day: c.day, money: c.money, at: c.at, data: c.data }; draw();
}
function take(c) { put(META, { uid: cloud.user.uid, rev: c.rev, hash: hash(c.data), day: c.day }); if (restore(c.data)) location.reload(); }
/** وەڵامی پرسیارەکە: 'here' یان 'cloud'. ئەوەی تریان لە backup دەمێنێتەوە */
export async function choose(which) {
  const c = cloud.ask; if (!c) return;
  try { const mine = which === 'cloud' ? { data: snapshot(), day: S.day, money: S.money } : c; await F.setDoc(at('game', 'backup'), { data: mine.data, day: mine.day, money: mine.money, at: Date.now() }); cloud.ask = null; if (which === 'cloud') return take(c); put(META, { uid: cloud.user.uid, rev: c.rev, hash: '' }); await push(true); draw(); } catch (e) { fail(e); }
}
export function push(force) {
  if (!cloud.user || cloud.ask || !F) return Promise.resolve(); return busy ??= (async () => {
    save(); const data = snapshot(), h = hash(data), m = get(META)?.uid === cloud.user.uid ? get(META) : { rev: 0, hash: '' }; if (!force && m.hash === h) return;
    if (m.day > S.day) { const old = await F.getDoc(at('game', 'save')); if (old.exists()) await F.setDoc(at('game', 'backup'), old.data()); }      // یاریی نوێ: کۆنەکە لە backup دەمێنێتەوە
    const rev = m.rev + 1; await F.setDoc(at('game', 'save'), { rev, data, day: S.day, money: S.money, name: S.name, at: Date.now() }); put(META, { uid: cloud.user.uid, rev, hash: h, day: S.day }); cloud.at = Date.now(); set('in');
  })().finally(() => { busy = null; });
}
export const autosave = () => (WEEK || WHITE ? Promise.resolve() : push()).catch(fail);

// ───────── دەنگەکان ─────────
async function sounds() { const d = await F.getDoc(at('game', 'sounds')); cloud.list = d.exists() ? d.data().list || {} : {}; setCloud(Object.keys(cloud.list), download); draw(); for (const k of missing()) if (cloud.list[k]?.size < 700000 && !cloud.job) await blobOf(k); draw(); }      // قسەکان و قورئان هەر ئێستا، وتارە درێژەکان کاتی پێویست
async function download(k) {
  const x = cloud.list[k]; if (!x) return null; const parts = await Promise.all(Array.from({ length: x.n }, (_, i) => F.getDoc(at('sounds', `${k}-${i}`)))); if (parts.some(p => !p.exists())) return null;
  const b = new Blob(parts.map(p => p.data().b.toUint8Array()), { type: x.type }); return b.size === x.size ? b : null;
}
/** چەند کارێک پێکەوە، بە پێشکەوتنەوە */
async function run(kind, keys, work, after) {
  if (cloud.job) return; let done = 0, bad = 0, i = 0; cloud.job = { kind, done, all: keys.length }; cloud.error = ''; draw();
  const lane = async () => { while (i < keys.length && bad < 4) { const k = keys[i++]; try { await work(k); } catch (e) { bad++; i--; fail(e); await new Promise(r => setTimeout(r, 1500)); if (/permission|exhausted/.test(e?.code || '')) bad = 9; continue; } cloud.job.done = ++done; if (done % 8 === 0) await after?.().catch(() => {}); draw(); } };
  let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch { /* گرنگ نییە */ }
  await Promise.all([lane(), lane(), lane()]); try { await after?.(); } catch (e) { fail(e); } lock?.release?.(); cloud.job = null; if (done === keys.length) cloud.error = ''; draw(); return done;
}
/** هەر دەنگێک لەسەر ئەم ئامێرەیە و لە Firebase نییە، دەینێرێت */
export async function upload() {
  let dirty = false; const flush = async () => { if (!dirty) return; dirty = false; try { await F.setDoc(at('game', 'sounds'), { list: cloud.list }); } catch (e) { dirty = true; throw e; } };
  return run('up', deviceTracks(), async k => {
    const b = await blobOf(k); if (!b || cloud.list[k]?.size === b.size) return; const n = Math.ceil(b.size / PART);
    for (let i = 0; i < n; i++) await F.setDoc(at('sounds', `${k}-${i}`), { b: F.Bytes.fromUint8Array(new Uint8Array(await b.slice(i * PART, (i + 1) * PART).arrayBuffer())) });
    cloud.list[k] = { n, size: b.size, type: b.type || 'audio/ogg' }; dirty = true;
  }, flush);
}
export const missing = () => { const have = new Set(deviceTracks()); return Object.keys(cloud.list).filter(k => !have.has(k)); };
export const unsent = () => deviceTracks().filter(k => !cloud.list[k]);
export const downloadAll = () => run('down', missing(), async k => { if (!await blobOf(k)) throw new Error('missing ' + k); });

// ───────── پەنجەرەکە ─────────
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const STEPS = [      // [ڕوونکردنەوە, ڕێگا لە کۆنسۆڵی Firebase, دوگمە]
  ['پڕۆژەیەکی نوێ دروست بکە، جیا لە هی کاشێرەکە.', 'console.firebase.google.com → Create project'],
  ['چوونەژوورەوە بە Google چالاک بکە و Save دابگرە.', 'Security → Authentication → Sign-in method → Google → Enable'],
  ['ناونیشانی وێبسایتەکە زیاد بکە.', 'Authentication → Settings → Authorized domains → Add domain', 'copyhost', 'کۆپیکردنی ناونیشان'],
  ['داتابەیسەکە دروست بکە.', 'Databases & Storage → Firestore → Create database → Standard → Production mode'],
  ['ئەوەی لە Rules هەیە هەمووی بسڕەوە، ئەم یاسایانە دابنێ و Publish دابگرە.', 'Firestore → Rules', 'copyrules', 'کۆپیکردنی یاساکان'],
  ['وێبسایتەکە بناسێنە، بەشی firebaseConfig کۆپی بکە و لێرە دایبنێ.', 'Project settings → General → Your apps → </> → Register app'],
];
export function openCloud() { $('cloudbox').hidden = false; connect(); panel(); }
export function panel() {
  const el = $('cloudbox'); if (!el || el.hidden) return; const c = cloud, p = c.job, err = c.error ? `<p class="err">${t(c.error)}</p>` : '', when = new Date(c.at), stamp = c.at ? clock(when.getHours() * 60 + when.getMinutes()) : '';
  const typed = el.querySelector('textarea')?.value || '', top = el.firstElementChild?.scrollTop || 0; let h = '';
  if (c.ask) h = `<h2>${t('دوو یاریی جیاواز هەن')}</h2><p>${t('کامیان بەردەوام بێت؟ ئەوی تریان وەک یەدەگ لە Firebase دەمێنێتەوە.')}</p><button class="go" data-c="cloud">${t('ئەوەی Firebase')}: ${t('ڕۆژی')} ${num(c.ask.day)} · ${iqd(c.ask.money)}</button><button class="go alt" data-c="here">${t('ئەوەی ئەم ئامێرە')}: ${t('ڕۆژی')} ${num(S.day)} · ${iqd(S.money)}</button>${err}`;
  else if (c.state === 'off') h = `<h2>${t('پاشەکەوت لە Firebase')}</h2><ol>${STEPS.map(([x, path, act, label]) => `<li>${t(x)}<bdi dir="ltr">${esc(path)}</bdi>${act ? `<button data-c="${act}">${t(label)}</button>` : ''}</li>`).join('')}</ol><textarea dir="ltr" rows="5" spellcheck="false" placeholder="const firebaseConfig = { apiKey: ..."></textarea>${err}<button class="go" data-c="config">${t('پەیوەستکردن')}</button>`;
  else if (c.state === 'wait') h = `<h2>${t('پاشەکەوت لە Firebase')}</h2><p>${t('چاوەڕێ بە…')}</p>`;
  else if (c.state === 'out') h = `<h2>${t('پاشەکەوت لە Firebase')}</h2><p>${t('ڕێکخستنەکە دانراوە. ئێستا بە هەژماری Googleـەکەت بچۆ ژوورەوە.')}</p>${err}<button class="go" data-c="in">${t('چوونەژوورەوە بە Google')}</button><button class="link" data-c="forget">${t('گۆڕینی ڕێکخستن')}</button>`;
  else {
    const m = missing().length, u = unsent().length, all = Object.keys(c.list).length;
    h = `<h2>${t('پاشەکەوت لە Firebase')}</h2><p><bdi>${esc(c.user?.email || '')}</bdi></p><h3>${t('یارییەکەت')}</h3><p>${t('پارە، ڕۆژ، کاڵا، قەرز و هەموو شتێک خۆکارانە پاشەکەوت دەکرێن.')} ${stamp ? `${t('دوا جار')}: ${stamp}` : ''}</p><button class="go" data-c="push">${t('پاشەکەوتکردن ئێستا')}</button>
      <h3>${t('دەنگەکان')}</h3><p>${t('لەسەر ئەم ئامێرە: {a} · لە Firebase: {b}', { a: num(deviceTracks().length), b: num(all) })}</p>${p ? `<p>${t(p.kind === 'up' ? 'دەنێردرێن بۆ Firebase…' : p.kind === 'down' ? 'دادەبەزن…' : 'فایلەکە دەخوێنرێتەوە…')} ${num(p.done)} / ${num(p.all)} (${num(Math.floor(p.done / Math.max(1, p.all) * 100))}٪)</p><progress max="${p.all}" value="${p.done}"></progress><p>${t('ئەم لاپەڕەیە دامەخە تا تەواو دەبێت.')}</p>`
        : `<label class="go">${t('هەڵبژاردنی فایلی دەنگەکان')}<input type="file" multiple accept="audio/*,.ogg,.mp3,.zip,application/zip" hidden></label>${u ? `<button class="go" data-c="up">${t('ناردنی {x} دەنگ بۆ Firebase', { x: num(u) })}</button>` : ''}${m ? `<button class="go alt" data-c="down">${t('دابەزاندنی {x} دەنگ بۆ ئەم ئامێرە', { x: num(m) })}</button>` : ''}`}${err}<button class="link" data-c="outn">${t('چوونەدەرەوە')}</button>`;
  }
  el.innerHTML = `<div class="sheet"><button class="x" data-c="close" aria-label="${t('داخستن')}">✕</button>${h}</div>`; if (typed && el.querySelector('textarea')) el.querySelector('textarea').value = typed; el.firstElementChild.scrollTop = top;
}
const copy = (s, b) => navigator.clipboard.writeText(s).then(() => { b.textContent = t('کۆپی کرا'); }).catch(() => { b.textContent = s; });
export function bindCloud() {
  const el = $('cloudbox');
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return; const v = b.dataset.c;
    if (v === 'close') { if (cloud.ask) return; el.hidden = true; } else if (v === 'copyhost') copy(location.hostname, b); else if (v === 'copyrules') copy(RULES, b);
    else if (v === 'config') { if (setConfig(el.querySelector('textarea').value)) { cloud.error = ''; connect().then(panel); } else { cloud.error = 'ڕێکخستنەکە تەواو نییە. هەموو بەشی firebaseConfig کۆپی بکە.'; panel(); } }
    else if (v === 'in') signIn(); else if (v === 'forget') forget(); else if (v === 'outn') signOut().catch(fail); else if (v === 'push') push(true).catch(fail); else if (v === 'up') upload(); else if (v === 'down') downloadAll(); else if (v === 'here' || v === 'cloud') choose(v);
  });
  el.addEventListener('change', e => {
    if (e.target.type !== 'file' || !e.target.files.length) return; const f = [...e.target.files]; cloud.job = { kind: 'read', done: 0, all: 1 }; panel();
    importKhutbas(f, (a, n) => { cloud.job = { kind: 'read', done: a, all: n }; if (a % 6 === 0 || a === n) panel(); }).catch(() => ({ ok: 0 })).then(r => { cloud.job = null; if (r.ok) return upload(); cloud.error = 'هیچ دەنگێک نەناسرایەوە. ناوی فایلەکە بگۆڕە و دووبارە هەوڵ بدەرەوە.'; panel(); });
  });
}
