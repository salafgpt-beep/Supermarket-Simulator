// ───────── خەڵک: کارەکتەری ئەنیمەیشن بە جلی کوردی (بێ ڕوخسار) ─────────
// شێوەکان لە models/folk.bin ـدان؛ هەر کەسێک یەک تۆڕی یەکپارچەیە و بە ئێسک دەجووڵێت، بۆیە شان و ئەژنۆ و ئانیشک بە نەرمی دەچەمێنەوە.
import * as THREE from '../vendor/three.module.min.js';
import { S } from './state.js';
import { rand, pick } from './data.js';
import { A, part, merge, at, box, cyl, ball, lathe, soft } from './assets.js';
import { phone, U, tier, Q } from './look.js';

const SKIN = ['#d8a07a', '#bd8a64', '#e6b896'], PI = Math.PI;
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const shade = (c, l, s = 0) => new THREE.Color(c).offsetHSL(0, s, l), V = (x, y, z) => new THREE.Vector3(x, y, z);

// ───── خوێندنەوەی شێوەکان ─────
let meta, bin;
export async function loadFolk() {
  const b = await (await fetch('models/folk.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true); meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); bin = { b, o: 4 + n }; meta.cache = {};
}
/** بەشێک: pos, nor, ao, bone, weight, index */
function piece(name, far) {
  const k = name + far; if (meta.cache[k]) return meta.cache[k]; const e = meta.parts[name]?.[far]; if (!e) return null; const [o0, n, m] = e; let o = bin.o + o0; const P = new Int16Array(bin.b.slice(o, o += n * 6)), N = new Int8Array(bin.b, o, n * 3); o += n * 3; const O = new Uint8Array(bin.b, o, n); o += n; const B = new Uint8Array(bin.b, o, n * 4); o += n * 4; const W = new Uint8Array(bin.b, o, n * 4); o += n * 4; if (o % 2) o++; const I = new Uint16Array(bin.b.slice(o, o + m * 6));
  return meta.cache[k] = { n, P: Float32Array.from(P, v => v / 15000), N, O, B, W, I };
}
/** پارچەی زۆر سووک بۆ دوورەوە: خاڵە نزیکەکان دەکرێنە یەک */
function coarse(name, cell) {
  const k = name + 'c' + cell; if (meta.cache[k]) return meta.cache[k]; const q = piece(name, 1); if (!q) return null; const M = new Map(), id = new Uint16Array(q.n), P = [], N = [], cnt = [], O = [], B = [], W = [];
  for (let i = 0; i < q.n; i++) { const key = Math.round(q.P[i * 3] / cell) * 73856093 ^ Math.round(q.P[i * 3 + 1] / cell) * 19349663 ^ Math.round(q.P[i * 3 + 2] / cell) * 83492791; let j = M.get(key); if (j === undefined) { j = cnt.length; M.set(key, j); cnt.push(0); P.push(0, 0, 0); N.push(0, 0, 0); O.push(0); for (let e = 0; e < 4; e++) { B.push(q.B[i * 4 + e]); W.push(q.W[i * 4 + e]); } } id[i] = j; cnt[j]++; O[j] += q.O[i]; for (let e = 0; e < 3; e++) { P[j * 3 + e] += q.P[i * 3 + e]; N[j * 3 + e] += q.N[i * 3 + e]; } }
  const I = []; for (let i = 0; i < q.I.length; i += 3) { const a = id[q.I[i]], b = id[q.I[i + 1]], c = id[q.I[i + 2]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
  for (let j = 0; j < cnt.length; j++) { for (let e = 0; e < 3; e++) P[j * 3 + e] /= cnt[j]; O[j] /= cnt[j]; const l = Math.hypot(N[j * 3], N[j * 3 + 1], N[j * 3 + 2]) || 1; for (let e = 0; e < 3; e++) N[j * 3 + e] = N[j * 3 + e] / l * 126; }
  return meta.cache[k] = { n: cnt.length, P: Float32Array.from(P), N: Int8Array.from(N), O: Uint8Array.from(O), B: Uint8Array.from(B), W: Uint8Array.from(W), I };
}
const part2 = (name, far) => (far < 2 ? piece(name, far) : coarse(name, far === 2 ? 0.026 : 0.045));
// جۆری ڕوو بۆ سێبەرکار: ١٠ قوماش، ١١ شاڵ و شەپک، ١٢ پشتێن، ١٤ جامانە، ١٥ کڵاو، ٢٠ پێست، ٢١ موو، ٣٠ چەرم
/** list: [بەش، ڕەنگ، جۆر، {col(i, piece) ڕەنگی جیاواز، cut بەرزیی بڕین}] */
function sew(list, far, seed) {
  const L = list.map(([p, c, k, x = {}]) => [part2(p, far), new THREE.Color(c), k, x]).filter(q => q[0]), n = L.reduce((a, q) => a + q[0].n, 0), P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Float32Array(n * 3), T = new Float32Array(n * 2), B = new Uint8Array(n * 4), W = new Uint8Array(n * 4), I = []; let o = 0; const c2 = new THREE.Color();
  for (const [q, c, k, x] of L) {
    P.set(x.fix ? x.fix(q.P) : q.P, o * 3); B.set(q.B, o * 4); W.set(q.W, o * 4);
    for (let i = 0; i < q.n; i++) { N[(o + i) * 4] = q.N[i * 3]; N[(o + i) * 4 + 1] = q.N[i * 3 + 1]; N[(o + i) * 4 + 2] = q.N[i * 3 + 2]; c2.copy(x.col?.(i, q) || c); const a = 0.22 + 0.78 * q.O[i] / 255, w = k === 20 ? 0.45 : 0.85; C[(o + i) * 3] = c2.r * a ** w; C[(o + i) * 3 + 1] = c2.g * a; C[(o + i) * 3 + 2] = c2.b * a ** 1.05; T[(o + i) * 2] = k; T[(o + i) * 2 + 1] = seed; }
    for (let i = 0; i < q.I.length; i += 3) { if (x.cut && Math.max(q.P[q.I[i] * 3 + 1], q.P[q.I[i + 1] * 3 + 1], q.P[q.I[i + 2] * 3 + 1]) > x.cut) continue; I.push(q.I[i] + o, q.I[i + 1] + o, q.I[i + 2] + o); } o += q.n;
  }
  const g = new THREE.BufferGeometry(), set = (n0, a, s, z) => g.setAttribute(n0, new THREE.BufferAttribute(a, s, z)); set('position', P, 3); set('normal', N, 4, true); set('color', C, 3); set('uv', T, 2); set('skinIndex', B, 4); set('skinWeight', W, 4, true); g.setIndex(I); g.boundingSphere = new THREE.Sphere(V(0, 0.9, 0), 1.25); g.boundingBox = new THREE.Box3(V(-0.9, 0, -0.9), V(0.9, 2, 0.9)); return g;
}
/** جەماوەری مزگەوت لەسەر مۆبایل */
export const bareSlim = l => (l.socks.mid ??= sew(l.socks.a, 2, l.s));
let seeds = 0;
const both = list => { const s = (seeds = (seeds * 16807 + 11) % 9973) / 9973; return { near: sew(list, 0, s), far: sew(list, 1, s), list, s }; };
/** ٢ ناوەند و ٣ زۆر سووک: تەنها لەسەر مۆبایل، و تەنها کە پێویست بوو دروست دەکرێن */
export const slim = (l, i) => ((l.sl ??= [])[i] ??= sew(l.list, i, l.s));
/** بێ پێڵاو: بۆ مزگەوت و ناو ماڵ */
export function barefoot(o) { const l = o.L, q = l.socks ??= (() => { const a = l.list.map(e => (e[0] === 'shoes' || e[0] === 'soles' ? [e[0], '#efe6d2', 10] : e)); return { near: sew(a, 0, l.s), far: sew(a, 1, l.s), a }; })(); o.near.geometry = q.near; o.away.geometry = q.far; o.bare = 1; return o; }
/** قەبارە و درێژیی قژ: [پڕی، درێژیی خوارەوە، نووسان بە سەرەوە]؛ ناوەندی سەر (٠، ١.٥٢، ٠) */
const trim = ([k, long, flat]) => P => {
  const Q = new Float32Array(P); for (let i = 0; i < Q.length; i += 3) {
    const x = Q[i], y = Q[i + 1] - 1.52, z = Q[i + 2] + 0.005, low = Math.max(0, -y), f = 1 + (k - 1) * (0.55 + 0.45 * Math.min(1, Math.abs(y) / 0.12 + 0.4)); let X = x * f, Y = y > 0 ? y * k : y * (1 + long * Math.min(1, low / 0.08)), Z = z * f;
    if (flat) { if (y > 0) { const r = Math.hypot(x / 0.172, y / 0.206, z / 0.166) || 1; X += (x / r - X) * flat; Y += (y / r - Y) * flat; Z += (z / r - Z) * flat; } else { const r = (Math.hypot(x / 0.172, z / 0.166) || 1) / Math.sqrt(Math.max(0.05, 1 - (y / 0.25) ** 2)); X += (x / r - X) * flat; Z += (z / r - Z) * flat; Y = y * (1 - 0.12 * flat); } } Q[i] = X; Q[i + 1] = Y + 1.52; Q[i + 2] = Z - 0.005;
  } return Q;
};
const ME = { weave: 11, cloth: '#8f7440', sash: '#b3202e', skin: SKIN[0], beard: '#2b1c14' };
/** جلەکانی یاریزان: [ناو، نرخ، ڕەنگ، زیادە]؛ ژمارە ٠ هەر لە سەرەتاوە هی خۆیەتی */
export const WEAR = {
  suit: [['شاڵ و شەپکی قاوەیی', 0, '#8f7440', { weave: 11 }], ['شاڵ و شەپکی خۆڵەمێشی', 60000, '#737b82', { weave: 11 }], ['شاڵ و شەپکی ڕەش', 75000, '#34363d', { weave: 11 }], ['ڕانک و چۆغەی سپی', 55000, '#ece4d0', { weave: 10 }], ['ڕانک و چۆغەی زەیتوونی', 50000, '#66734a', { weave: 10 }], ['ڕانک و چۆغەی شین', 50000, '#41597c', { weave: 10 }], ['سەڵتە و شەرواڵ', 45000, '#6b4a30', { weave: 10, cloth: '#f2e6cc', vest: '#6b4a30', trousers: '#4a4238' }], ['جلی دفن', 85000, '#565452', { weave: 10, cut: 'dfn' }, { sash: 6, hat: 4 }]],
  sash: [['پشتێنی سوور', 0, '#b3202e'], ['پشتێنی شین', 8000, '#2f5d9c'], ['پشتێنی سەوز', 8000, '#1f7a5a'], ['پشتێنی زەرد', 8000, '#dba236'], ['پشتێنی ڕەش', 8000, '#2a2a30'], ['پشتێنی سپی', 8000, '#f1ead9'], ['پشتێنی پانی ڕەش', 10000, '#353332', 1]],
  hat: [['جامانەی ڕەش', 0, 'jamana'], ['جامانەی سوور', 12000, 'red'], ['کڵاو', 0, 'cap'], ['سەری ڕووت', 0, 'none'], ['جامانەی پێچراو', 15000, 'kefi']],
  shoe: [['پێڵاوی قاوەیی', 0, '#7a4524'], ['کڵاشی سپی', 15000, '#f2ece0'], ['پێڵاوی ڕەش', 12000, '#1f1f24']],
};
/** ڕەنگەکانی جلی دفن؛ هەر ڕەنگێک جلێکی جیایە */
export const DFN = [['ڕەساسی', '#565452'], ['ڕەش', '#2d2c2d'], ['شینی تۆخ', '#343b4b'], ['قاوەیی', '#6b4c34'], ['خاکی', '#9c8660'], ['زەیتوونی', '#5f6845'], ['بێژ', '#cbb894'], ['ڕەساسیی کاڵ', '#969694'], ['سپی', '#ece8de'], ['شینی ئاسمانی', '#7f9cb8'], ['سەوزی تۆخ', '#2f5243'], ['شەرابی', '#5e2c37']];
export const wearing = () => { const w = S.wear || {}, h = WEAR.hat.findIndex(x => x[2] === (S.cut?.hat || 'jamana')); return { suit: w.suit || 0, sash: w.sash || 0, shoe: w.shoe || 0, hat: Math.max(0, h), col: w.col || DFN[0][1] }; };
/** قژ، جل و سەرپۆشی یاریزان دەگۆڕێت */
export function dressMe({ hat = 'jamana', hair = null, wear = wearing() } = {}) { const u = WEAR.suit[wear.suit] || WEAR.suit[0], l = man({ ...ME, cloth: u[3].cut === 'dfn' && wear.col || u[2], ...u[3], sash: (WEAR.sash[wear.sash] || WEAR.sash[0])[2], wide: (WEAR.sash[wear.sash] || [])[3], shoe: (WEAR.shoe[wear.shoe] || WEAR.shoe[0])[2], hat: hat === 'none' ? '' : hat, fur: hair }), old = [L.me.near, L.me.far]; delete L.me.socks; Object.assign(L.me, l); for (const o of folk) if (o.L === L.me) { o.near.geometry = l.near; o.away.geometry = l.far; } for (const g of old) g.dispose(); }
/** شێوەکان: [ناو، پڕی، درێژیی خوارەوە، نووسان بە سەرەوە] */
export const CUTS = { bald: ['تاشینی تەواو', 1, 0, 1], short: ['کورت', 0.99, 0, 0.42], mid: ['مامناوەند', 1.02, 0.14, 0], long: ['تا نەرمەی گوێ', 1.05, 0.5, 0] };
/** قژ و سەرپۆشی یاریزان، وەک خۆی هەڵیبژاردووە */
export const myLook = () => { const c = S.cut || {}, q = CUTS[c.style]; return { hat: c.hat || 'jamana', hair: q ? q.slice(1) : null }; };
export const applyCut = () => dressMe(myLook());
function man(o) {
  const { cloth, sash, skin, trousers, vest, apron, fur, cut, wide, shirt = '#fff8ea', weave = 10, beard, hat, hair = '#2b1c14', kid, shoe = '#7a4524', long } = o, light = new THREE.Color(cloth).getHSL({}).l > 0.6;
  const seam = shade(cloth, -0.115), top = cut === 'dfn' ? [['kurta', cloth, 10], ['placket', shade(cloth, 0.022), 10], ['stitch', seam, 30], ['welt', shade(cloth, 0.03), 10], ['weltline', seam, 30], ['stand', shade(cloth, 0.018), 10], ['knopf', shade(cloth, 0.09), 30], ['cuff2', shade(cloth, 0.012), 10], ['cuffline', seam, 30], ['hands', skin, 20], ['slacks', shade(cloth, -0.012), 10], ['fly', seam, 30], ['hemline', seam, 30]] : null;
  const belt = wide ? [['wrap', sash, 10]] : [['sash', sash, 12], ['knot', shade(sash, 0.03), 12]];
  const L = top ? [...top, ...belt, ['shoes', shoe, 30], ['soles', '#eadfc6', 30], ['head', skin, 20]] : [...(vest ? [['vest', vest, 10], ['sleeve', shirt, 10]] : [['jacket', cloth, weave]]), ['shirt', shirt, 10], ['lapel', vest ? '#e2b755' : shade(cloth, light ? -0.13 : 0.12, 0.05), 30], ['collar', shirt, 10], ['buttons', '#d2a347', 30], ['cuffs', vest ? shade(shirt, -0.07) : shirt, 10], ['hands', skin, 20], ...belt, [trousers ? 'trousers' : 'pants', trousers || cloth, trousers ? 10 : weave], ['shoes', shoe, 30], ['soles', '#eadfc6', 30], ['head', skin, 20]];
  if (apron) L.push(['apron', apron, 10]); if (beard) L.push([long ? 'beard2' : 'beard', beard, 21], ['stache', shade(beard, 0.03), 21]);
  const hk = fur?.[2] > 0.6 ? 20 : 21, fx = fur ? { fix: trim(fur) } : {}, hc = fur?.[2] > 0.6 ? new THREE.Color(skin).lerp(new THREE.Color('#8f8a88'), 0.5) : beard || hair; if (!hat) L.push(['hair', fur ? hc : hair, hk, fx]); else { L.push(['hair', hc, hk, { cut: hat === 'kefi' ? 1.585 : 1.628, ...fx }]); if (hat === 'kefi') L.push(['kefi', '#dedbd4', 16]); else if (hat === 'cap') L.push(['kilaw', '#fffaf0', 15]); else L.push(['jamana', hat === 'red' ? '#b3202e' : '#26262d', 14], ['tassel', hat === 'red' ? '#b3202e' : '#f4ecd8', 30]); }
  return { ...both(L), man: 1, kid, coat: vest ? '#f2e6cc' : cloth };
}
/** خاتوون: عەبا، خیمار و نیقاب */
function woman({ cloth, scarf, skin, trim }) { return { ...both([['robe', cloth, 10], ['khimar', scarf, 10], ['khem', trim, 30], ['niqab', shade(scarf, 0.02), 10], ['band', shade(scarf, 0.035), 10], ['eyes', skin, 20], ['sleeves', shade(cloth, 0.02), 10], ['hands', '#26262d', 30]]), robe: true, coat: cloth }; }

let L, basketGeo, bagGeo, caneGeo;
export function buildLooks() {
  const s = SKIN;
  L = {
    men: [
      man({ weave: 11, cloth: '#b0925a', sash: '#b3202e', skin: s[0], beard: '#2b1c14', hat: 'jamana' }), man({ cloth: '#4f7c94', sash: '#f0c75e', skin: s[1], beard: '#3a2418', hat: 'cap', shoe: '#5a3520' }),
      man({ weave: 11, cloth: '#6f7d45', sash: '#e08a2e', skin: s[0], beard: '#1f1510', hat: 'jamana', shirt: '#fbe9c8' }), man({ cloth: '#9a5f3a', sash: '#1f8a80', skin: s[2], beard: '#5a371f', hat: 'red' }),
      man({ cloth: '#e3cf9f', sash: '#2f5d9c', skin: s[2], beard: '#2b1c14', hat: '' }), man({ weave: 11, cloth: '#3d4d68', sash: '#e2a93b', skin: s[1], beard: '#241812', hat: 'jamana', shirt: '#eaf0f4' }),
      man({ cloth: '#f2e6cc', sash: '#7a2c4a', skin: s[1], beard: '#241812', hat: '', trousers: '#5a4636', vest: '#2f8a5c' }),
    ],
    elders: [man({ weave: 11, cloth: '#b8a274', sash: '#7a2433', skin: s[0], beard: '#fbf7ee', long: 1, hat: 'jamana', shoe: '#4a2f20' }), man({ cloth: '#7f8f86', sash: '#c98f3c', skin: s[2], beard: '#efe9dc', long: 1, hat: 'cap', shoe: '#4a2f20' })],
    women: [                                                           // هەموویان بە نیقاب
      woman({ cloth: '#24242c', scarf: '#2a2a33', skin: s[0], trim: '#4a4a58' }), woman({ cloth: '#2b2f46', scarf: '#333853', skin: s[2], trim: '#5b6390' }), woman({ cloth: '#3d2a3e', scarf: '#48314a', skin: s[1], trim: '#7a5580' }),
      woman({ cloth: '#1f3b3d', scarf: '#254749', skin: s[2], trim: '#3f7376' }), woman({ cloth: '#4a3427', scarf: '#573d2e', skin: s[0], trim: '#8a6650' }), woman({ cloth: '#1d1d24', scarf: '#23232b', skin: s[1], trim: '#8a6f3c' }),
    ],
    kids: [man({ cloth: '#e0862f', sash: '#1f8a80', skin: s[2], hat: '', kid: 1, shoe: '#c23a3a' }), man({ cloth: '#4a86c5', sash: '#d9342b', skin: s[0], hat: 'cap', kid: 1, shoe: '#f2e6cf' }), man({ cloth: '#5fa04e', sash: '#f0c75e', skin: s[1], hat: 'jamana', kid: 1 })],
    son0: man({ cloth: '#3f8f86', sash: '#e2a93b', skin: s[0], hat: 'cap', kid: 1, shoe: '#5a3520' }), son1: man({ cloth: '#d9573f', sash: '#2f5d9c', skin: s[2], hat: '', hair: '#3a2418', kid: 1, shoe: '#f2e6cf' }),
    sarkawt: man({ cloth: '#5a3f6e', sash: '#e2b755', skin: s[1], beard: '#1f1510', hat: '', shirt: '#f7ecd2', shoe: '#22262b' }), sherko: man({ weave: 11, cloth: '#75845a', sash: '#7a4c26', skin: s[0], beard: '#6b625a', long: 1, hat: 'jamana', shirt: '#f4efe2' }), dana: man({ cloth: '#e8dcc0', sash: '#c23a3a', skin: s[2], beard: '#4a2f1c', hat: 'cap', trousers: '#4d5f7a', vest: '#2f86d1', shoe: '#f2f2f2' }),
    barber: man({ cloth: '#eef1f4', sash: '#2f66a8', skin: s[1], beard: '#241812', hat: 'cap', apron: '#2f66a8', shirt: '#ffffff', shoe: '#22262b' }),
    imam: man({ cloth: '#fbf4e2', sash: '#1f7a72', skin: s[0], beard: '#3a2418', hat: 'cap', shoe: '#5a3520' }),
    me: man({ ...ME, hat: 'jamana' }),
    tourist: man({ cloth: '#f59f3b', sash: '#6b4a30', skin: '#f3c9a6', beard: '#b9773a', hat: '', hair: '#b9773a', trousers: '#6d93b5', shirt: '#ffffff', shoe: '#4d4238' }), hajji: man({ cloth: '#fffdf6', sash: '#d9ceb4', skin: s[0], beard: '#efe9dc', long: 1, hat: 'cap' }),
    official: man({ cloth: '#e9edf2', sash: '#20242c', skin: s[2], beard: '#241812', hat: '', trousers: '#2c3a55', vest: '#2c3a55', shirt: '#dfe8f2', shoe: '#1f1f24' }), lender: man({ cloth: '#3a3145', sash: '#c9982e', skin: s[0], beard: '#1f1510', hat: 'red', shirt: '#f7e3b0', shoe: '#17171b' }),
    trader: man({ weave: 11, cloth: '#7d5a78', sash: '#3b3b44', skin: s[1], beard: '#3a2418', hat: 'jamana', shirt: '#e8dcc6' }), tuber: man({ cloth: '#f2e6cc', sash: '#333a4a', skin: s[2], beard: '#2b1c14', hat: '', trousers: '#333a4a', vest: '#d8453a', shoe: '#f2f2f2' }),
    hemin: man({ cloth: '#3f7a8c', sash: '#e9c46a', skin: s[1], beard: '#3a2418', hat: 'cap', shirt: '#f4efe2', shoe: '#5a3520' }), aram: man({ cloth: '#eadfc6', sash: '#24405e', skin: s[2], beard: '#4a2f1c', hat: '', trousers: '#31507a', vest: '#e08a2e', shoe: '#f2f2f2' }),
    karim: man({ weave: 11, cloth: '#a89b86', sash: '#5b2a36', skin: s[0], beard: '#fbf7ee', long: 1, hat: 'jamana', shirt: '#efe9dc', shoe: '#4a2f20' }), rahim: man({ cloth: '#6f8a6a', sash: '#c98f3c', skin: s[2], beard: '#efe9dc', long: 1, hat: 'cap', shirt: '#f7f0dc', shoe: '#4a2f20' }),
    khidir: man({ cloth: '#5b6f95', sash: '#a3242f', skin: s[2], beard: '#d9d2c4', long: 1, hat: 'jamana', shirt: '#f2ead8', shoe: '#3a2418' }),
    guard: man({ cloth: '#4f5b45', sash: '#22262b', skin: s[1], beard: '#1f1510', hat: 'jamana', vest: '#343d33', shirt: '#cfd6bf', shoe: '#22262b' }),
    loader: man({ cloth: '#6b5a3a', sash: '#a3202e', skin: s[2], beard: '#1d1410', hat: 'cap', vest: '#e08a1e', shirt: '#f2ecdc', shoe: '#2f2a26' }),
    farmer: man({ cloth: '#8a7a4e', sash: '#4f6f2f', skin: s[2], beard: '#2b1c14', hat: 'jamana', vest: '#5f7a3a', shirt: '#f2ead8', shoe: '#2f3a2a' }),
    designer: man({ weave: 11, cloth: '#2f4f6b', sash: '#e2b04a', skin: s[1], beard: '#241812', hat: '', vest: '#8a3f5a', shirt: '#fbf5e6', shoe: '#3a2418' }),
    manager: man({ weave: 11, cloth: '#46505f', sash: '#2d7a72', skin: s[0], beard: '#2b1c14', hat: 'cap', shirt: '#ffffff', shoe: '#2a221d' }),
    cashier: man({ cloth: '#5d7391', sash: '#f0c75e', skin: s[1], beard: '#2b1c14', hat: 'cap', apron: '#1b8f86' }), cashier2: man({ cloth: '#8a6f4d', sash: '#24405e', skin: s[2], beard: '#3a2418', hat: 'jamana', apron: '#1b8f86' }), cashier3: man({ cloth: '#4f6a58', sash: '#c98a35', skin: s[2], beard: '#3a2418', hat: 'jamana', apron: '#1b8f86' }), cashier4: man({ cloth: '#6a5a74', sash: '#1f6f6b', skin: s[2], beard: '#3a2418', hat: 'jamana', apron: '#1b8f86' }), whole: man({ cloth: '#3f4a5c', sash: '#a3242f', skin: s[2], beard: '#3a2418', hat: 'jamana', apron: '#1b8f86' }), stocker: man({ weave: 11, cloth: '#a98a55', sash: '#7a2c4a', skin: s[0], beard: '#3a2418', hat: '', apron: '#d0342c' }),
    cleaner: man({ cloth: '#76905c', sash: '#f2e2b8', skin: s[2], beard: '#5a371f', hat: 'cap', apron: '#2f86d1' }), courier: man({ cloth: '#4b5768', sash: '#f09a2e', skin: s[1], beard: '#241812', hat: 'red', apron: '#f09a2e' }),
  };
}

/** وێنەی ڕووی کەسێک (بێ ڕوخسار) بۆ دەفتەری چیرۆک */
export function portraits(kinds, out) {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(168, 168, false); const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 0.1, 9), sun = new THREE.DirectionalLight('#fff4e0', 2); sun.position.set(1.4, 2.4, 3); sc.add(sun, new THREE.HemisphereLight('#ffffff', '#c9b8a8', 2.2)); cam.position.set(0, 1.62, 2.35); cam.lookAt(0, 1.5, 0);
  for (const k of kinds) { const o = person(k); o.g.rotation.y = 0.32; o.g.scale.setScalar(1); o.g.position.y = /^son/.test(k) ? -0.02 : 0; sc.add(o.g); r.render(sc, cam); out[k] = r.domElement.toDataURL('image/png'); sc.remove(o.g); } A.folk.needsUpdate = A.mat.needsUpdate = true; r.dispose(); r.forceContextLoss();
}

// ───── ئێسکەکان ─────
const TILT = PI / 6, EL = 0.232, FO = 0.248, TH = 0.37, SHN = 0.33, HIP = 0.86;
const REST = { hips: [null, 0, HIP, 0], chest: ['hips', 0, 0.14, 0], head: ['chest', 0, 0.345, -0.01], armL: ['chest', -0.165, 0.225, -0.004], foreL: ['armL', 0, -EL, 0], armR: ['chest', 0.165, 0.225, -0.004], foreR: ['armR', 0, -EL, 0], legL: ['hips', -0.085, -0.06, 0], shinL: ['legL', -0.017, -TH, 0.004], footL: ['shinL', 0.004, -SHN, -0.008], legR: ['hips', 0.085, -0.06, 0], shinR: ['legR', 0.017, -TH, 0.004], footR: ['shinR', -0.004, -SHN, -0.008] };
let inverses = null; const folk = [];
function rig(g) {
  const b = {}; for (const k of meta.bones) { const [p, x, y, z] = REST[k], q = b[k] = new THREE.Bone(); q.position.set(x, y, z); if (k === 'armL') q.rotation.z = -TILT; if (k === 'armR') q.rotation.z = TILT; (p ? b[p] : g).add(q); }
  const list = meta.bones.map(k => b[k]); if (!inverses) { g.updateMatrixWorld(true); inverses = list.map(q => q.matrixWorld.clone().invert()); } b.skeleton = new THREE.Skeleton(list, inverses); return b;
}
/** کەسی لابراو: یادگەی کارتی گرافیکەکەی ئازاد دەکرێت */
function sweep() { for (let i = folk.length - 1; i >= 0; i--) { const o = folk[i]; if (o.g.parent) o.used = 1; else if (o.used) { o.bones.skeleton.dispose(); folk.splice(i, 1); } } }
/** kind: men | elders | women | kids | me | cashier | stocker | cleaner | courier */
export function person(kind) {
  sweep(); const look = Array.isArray(L[kind]) ? pick(L[kind]) : L[kind], g = new THREE.Group(), child = /^(kids|son)/.test(kind), old = ['elders', 'karim', 'rahim', 'khidir', 'hajji'].includes(kind);
  const b = rig(g), mk = geo => { const m = new THREE.SkinnedMesh(geo, A.folk); m.castShadow = m.receiveShadow = true; m.userData.keep = true; m.boundingSphere = geo.boundingSphere; m.boundingBox = geo.boundingBox; m.computeBoundingSphere = m.computeBoundingBox = () => {}; g.add(m); m.bind(b.skeleton, new THREE.Matrix4()); return m; };
  const o = { g, bones: b, near: mk(look.near), away: mk(look.far), far: 0, L: look, walk: Math.random() * 6, idle: Math.random() * 9, sw: 0, coat: look.coat, robe: look.robe, armL: b.armL, armR: b.armR, legL: b.legL, legR: b.legR, head: b.head, amp: 0, gait: 1, look: { x: 0, y: 0, on: 0 }, eL: 0.25, eR: 0.25, bob: 0, style: Math.floor(Math.random() * 3), talkT: 0, greetT: 0 }; o.away.visible = false; folk.push(o);
  // هەر کەسێک قەبارەی خۆی هەیە: باریک، ئاسایی، تێر
  const fat = child ? 0.02 : look.robe ? rand(-0.03, 0.06) : { sarkawt: 0.1, sherko: 0.09, me: 0, manager: 0.03, dana: -0.05, rahim: 0.08, lender: 0.12 }[kind] ?? rand(-0.06, 0.12); o.w = [1 + fat, 1 + fat * 1.35]; b.hips.scale.set(o.w[0], 1, o.w[1]); o.lean = old ? 0.16 : 0; o.old = old;
  const H = child ? 1.36 : look.robe ? 1.03 : 1.09; b.head.scale.set(H / o.w[0], H, H / o.w[1]); for (const k of ['armL', 'armR']) b[k].scale.set(1, child ? 0.94 : 1, 1);
  o.handL = new THREE.Object3D(); o.handR = new THREE.Object3D(); b.foreL.add(o.handL); b.foreR.add(o.handR); o.handL.position.set(0, -FO, 0.012); o.handR.position.set(0, -FO, 0.012);
  basketGeo ??= merge([...[0, 1, 2, 3].map(i => part(at(lathe([[0.12 + i * 0.012, 0], [0.135 + i * 0.012, 0.045], [0.12 + i * 0.012, 0.05]], 16), 0, -0.34 + i * 0.045), i % 2 ? '#c9924e' : '#a8713a')), part(at(cyl(0.12, 0.12, 0.01, 16), 0, -0.33), '#8a5a30'), part(at(new THREE.TorusGeometry(0.155, 0.011, 6, 18, PI).scale(1, 1.12, 1), 0, -0.17), '#a8713a')]);
  bagGeo ??= merge([part(at(soft(0.27, 0.3, 0.13, 0.03), 0, -0.24), '#f4ead8'), part(at(box(0.274, 0.05, 0.132), 0, -0.22), '#a3202e'), part(at(new THREE.TorusGeometry(0.075, 0.008, 5, 12, PI).scale(1, 1.2, 1), 0, -0.092), '#8a5a30')]);
  o.basket = new THREE.Mesh(basketGeo, A.mat); o.bag = new THREE.Mesh(bagGeo, A.mat); o.basket.visible = o.bag.visible = false; o.basket.castShadow = o.bag.castShadow = true; o.basket.userData.keep = o.bag.userData.keep = true; o.handR.add(o.basket, o.bag); o.grown = !/^(kids|son|cashier|cashier2|stocker|cleaner)/.test(kind); o.umbrella = o.grown && (kind === 'me' || Math.random() < 0.8);
  if (['elders', 'karim'].includes(kind)) { caneGeo ??= merge([part(at(cyl(0.011, 0.013, 0.84, 8), 0, -0.42), '#5b3a20'), part(at(new THREE.TorusGeometry(0.036, 0.013, 6, 10, PI).rotateY(PI / 2), 0, 0, 0.036), '#5b3a20'), part(at(cyl(0.015, 0.015, 0.03, 8), 0, -0.83), '#2a2a2e')]); o.caneM = new THREE.Mesh(caneGeo, A.mat); o.caneM.castShadow = true; o.caneM.userData.keep = true; o.handL.add(o.caneM); o.cane = 1; }
  const k = kind === 'son0' ? 0.74 : kind === 'son1' ? 0.62 : child ? rand(0.62, 0.72) : look.robe ? rand(0.95, 1) : rand(0.97, 1.05); g.scale.setScalar(k); o.k = k; o.gait = 1 / k; o.hot = 1; animate(o, 0.5, 0, 0, 0, false, 1); o.hot = 0; const up = b.hips.updateMatrixWorld; b.hips.updateMatrixWorld = function (f) { if (!o.cold) up.call(this, f); }; return o;
}
/** ناوچە سەرگیراوەکان: لێرەدا کەس چەتر ناگرێت */
export const W2 = [];
// ───── چەتر ─────
const UMB = ['#23262e', '#7a2433', '#24405e', '#2f5d46', '#5a4a78', '#8a5a24'], umbs = [];
function umbrella(o) {
  const c = Math.floor(Math.random() * UMB.length), g = umbs[c] ??= (() => {
    const P = [part(at(cyl(0.009, 0.009, 1.02, 6), 0, 0.42), '#4a4f54'), part(at(new THREE.TorusGeometry(0.035, 0.011, 6, 10, PI).rotateX(PI), 0.035, -0.09), '#5b3a20'), part(at(cyl(0.004, 0.012, 0.09, 6), 0, 0.985), '#4a4f54')], nu = 48, nv = 7, dome = off => { const p = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, a = i / nu * PI * 2, w = Math.abs(Math.sin(a * 4)), r = v * 0.62 * (1 - 0.09 * w * v); p.push(Math.sin(a) * r, 0.95 + off - 0.24 * v * v - 0.03 * w * v, Math.cos(a) * r); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; off ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); q.setIndex(I); q.computeVertexNormals(); return q; };
    P.push(part(dome(0), UMB[c]), part(dome(-0.006), shade(UMB[c], -0.08))); for (let i = 0; i < 8; i++) { const a = i * PI / 4; P.push(part(at(cyl(0.004, 0.004, 0.37, 5).rotateX(1.18), 0, 0.79, 0.17).rotateY(a), '#8d9296')); } return merge(P);
  })(); const m = new THREE.Mesh(g, A.mat); m.castShadow = true; m.userData.keep = true; o.g.add(m); return m;
}

// ───── دەست بۆ شوێنێک: دوو ئێسک ─────
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), e1 = new THREE.Euler();
/** s: L یان R، p: شوێنی دەست لە بۆشایی سینگدا. qOut دەگەڕێنێتەوە و چەمانەوەی ئانیشک */
function solve(s, p, pole, qOut) {
  const sh = REST['arm' + s]; v1.set(p.x - sh[1], p.y - sh[2], p.z - sh[3]); const d = clamp(v1.length(), 0.12, EL + FO - 0.004), be = PI - Math.acos(clamp((EL * EL + FO * FO - d * d) / (2 * EL * FO), -1, 1)); v1.normalize();
  const hy = -EL - FO * Math.cos(be), hz = FO * Math.sin(be), hl = Math.hypot(hy, hz); v2.set(0, hy / hl, hz / hl);                       // ئاراستەی دەست لە بۆشایی قۆڵ
  v3.crossVectors(pole, v1).normalize(); m1.makeBasis(v1, v3, v4.crossVectors(v1, v3)); const X = V(1, 0, 0); m2.makeBasis(v2, X, V().crossVectors(v2, X)).transpose(); m1.multiply(m2); qOut.setFromRotationMatrix(m1);
  v4.set(0, -EL, 0).applyQuaternion(qOut); if (v4.dot(pole) - v4.dot(v1) * v1.dot(pole) < 0) { v3.negate(); m1.makeBasis(v1, v3, v4.crossVectors(v1, v3)); m1.multiply(m2); qOut.setFromRotationMatrix(m1); } return be;
}
/** لە دوورەوە شێوەی سووک بەکاردێت */
/** ئەوانەی لەم وێنەیەدا دیارن: shadows.js سێبەریان دەخاتە ژێر پێ */
export const feet = [];
export const eye = { x: 0, z: 0, fx: 0, fz: 0, cos: -2, on: 0, skip: 0 };
/** کەس بەناو یاریزاندا تێناپەڕێت: کەمێک لادەدات */
export const dodge = { on: false, x: 0, z: 0, me: null };
/** هەردوو دەست لەسەر دوو خاڵی دەرەوەی لەش: دەسکی پاسکیل و ماتۆڕ. at: [x, y, z] لە بۆشایی parent */
export function grips(o, parent, at) {
  const B = o.bones; if (!parent) return; parent.updateWorldMatrix(true, false); o.g.updateWorldMatrix(true, false); B.hips.updateWorldMatrix(false, false); B.chest.updateWorldMatrix(false, false);
  for (const n of ['L', 'R']) { const s = n === 'L' ? -1 : 1, p = n === 'L' ? tL : tR, k = n === 'L' ? pL : pR, q = n === 'L' ? qL : qR; p.set(at[0] * s, at[1], at[2]); parent.localToWorld(p); B.chest.worldToLocal(p); k.set(0.75 * s, -0.7, -0.3); const be = solve(n, p, k, q); B['arm' + n].quaternion.copy(q); o['e' + n] = be; B['fore' + n].rotation.x = -be; }
}
function lod(o, x, z) { const d = Math.hypot(x - eye.x, z - eye.z), f = d > (o.far ? 8.5 : 9.5) || (tier() === 0 && d > (phone ? 1.7 : 5)) || (phone && d > 6) ? 1 : 0;
  if (phone) { const k = [1, 0.8, 0.62][Q.eco]; o.cold = eye.on && !o.hot && d > 2.5 && ((x - eye.x) * eye.fx + (z - eye.z) * eye.fz) / d < eye.cos ? 1 : 0; o.dist = d; if (!o.bare && !o.cold) { const g = o.away, n = d > (tier() ? 13 : 8.5) * k ? 3 : tier() ? 1 : d > 4.4 * k ? 2 : 1, w = n === 1 ? o.L.far : slim(o.L, n); if (g.geometry !== w && !(o.L.far !== g.geometry && !o.L.sl?.includes(g.geometry))) g.geometry = w; } }
  if (tier() === 0 && !o.cold && d < 17) feet.push(o); if (f === o.far) return; o.far = f; o.near.visible = !f; o.away.visible = !!f; }
const tL = V(), tR = V(), pL = V(), pR = V(), qL = new THREE.Quaternion(), qR = new THREE.Quaternion();
/** جووڵەی ڕۆیشتن و وەستان.
 *  reach ٠-١ دەست بردن، h بەرزیی شتەکە، hold کارتۆنی بە دەستەوەیە، write دەنووسێت */
export function animate(o, dt, x, z, rot, moving, speed, { reach = 0, hold = false, h = 1.2, write = false, push = false } = {}) {
  lod(o, x, z);
  // دوور، لە پشتەوە، یان جووڵەی دووەمی هەمان وێنە: تەنها شوێنەکە نوێ دەبێتەوە
  if (phone && !o.hot) { if (o.cold || eye.skip || (o.dist > 7 && !o.prayed && (o.odd = ((o.odd || 0) + 1) % (o.dist > 14 || Q.eco > 1 ? 3 : 2)))) { o.lag = (o.lag || 0) + dt; o.g.position.set(x + (o.dx || 0), 0, z + (o.dz || 0)); o.g.rotation.set(0, rot, 0); return; } if (o.lag) { dt = Math.min(0.3, dt + o.lag); o.lag = 0; } }
  const B = o.bones, k = Math.min(1, dt * 8), T = o.idle += dt; if (o.prayed) unpray(o); o.amp += ((moving ? clamp(0.5 + speed * 0.36, 0, 1.25) : 0) - o.amp) * k; if (moving) o.walk += dt * speed * 3.7 * o.gait; const f = o.walk, a = o.amp * (o.old ? 0.8 : 1), s = Math.sin(f), c = Math.cos(f), idle = 1 - Math.min(1, a); o.sw = s * a;
  // قاچەکان: هەنگاو، ئەژنۆ، پاژنە و پەنجە
  const sk = o.robe ? 0.62 : 1; let low = 9;
  for (const [n, sn, cs] of [['L', s, c], ['R', -s, -c]]) { const sw = Math.max(0, cs), hip = -(0.43 * sn + 0.16 * sw + 0.03) * a * sk, kn = (0.1 + 0.86 * sw ** 1.3 + 0.1 * Math.max(0, -cs) * Math.max(0, sn)) * a * sk + 0.02 * idle; B['leg' + n].rotation.set(hip, 0, 0); B['shin' + n].rotation.x = kn; const st = sm(0.25, -0.35, cs); B['foot' + n].rotation.x = -(hip + kn) * st + (-0.28 * Math.max(0, sn) * (1 - st) + 0.42 * Math.max(0, -sn) * sm(-0.5, 0.3, cs)) * a; low = Math.min(low, -(TH * Math.cos(hip) + SHN * Math.cos(hip + kn)) + (TH + SHN) + (B['foot' + n].rotation.x + hip + kn > 0.02 ? -0.06 * Math.sin(Math.min(1, B['foot' + n].rotation.x + hip + kn)) : 0)); }
  const shift = Math.sin(T * 0.55 + o.style) * idle, breath = Math.sin(T * 1.9);
  B.hips.position.set(c * 0.02 * a + shift * 0.012, HIP - low + (Math.abs(c) - 0.6) * 0.012 * a, 0); B.hips.rotation.set(0, s * 0.13 * a, -c * 0.045 * a + shift * 0.02); B.legL.rotation.z = B.legR.rotation.z = -B.hips.rotation.z; B.legL.rotation.y = B.legR.rotation.y = -B.hips.rotation.y * 0.7;
  // لەش و سەر: پێچەوانەی سمت، سەر کەمێک دواتر
  o.greetT = Math.max(0, o.greetT - dt); o.talkT = Math.max(0, o.talkT - dt); const gr = sm(0, 0.35, o.greetT) * sm(1.9, 1.5, o.greetT), tk = Math.min(1, o.talkT * 3) * (gr > 0.1 ? 0 : 1), lean = o.lean + 0.05 * a + reach * 0.24 + gr * 0.2 - (hold ? 0.05 : 0);
  B.chest.rotation.set(lean + breath * 0.008, -s * 0.2 * a, c * 0.05 * a - shift * 0.018); B.chest.position.y = 0.14 + breath * 0.0022;
  const LK = o.look, w = Math.sin(T * 0.45) * Math.max(0, Math.sin(T * 0.17)) * 0.6, hx = (LK.on ? LK.x : moving ? 0 : Math.sin(T * 0.8) * 0.03) - lean * 0.75 + gr * 0.16 + tk * Math.sin(T * 5.2) * 0.05 + Math.sin(f * 2 - 0.8) * 0.028 * a, hy = (LK.on ? LK.y : moving ? 0 : w) + s * 0.08 * a, hk = Math.min(1, dt * 6), R = B.head.rotation; R.x += (hx - R.x) * hk; R.y += (hy - R.y) * hk; R.z = c * -0.03 * a + Math.sin(T * 0.6) * 0.022 * idle + tk * Math.sin(T * 3.1) * 0.035;
  // دەستەکان
  const wet = o.umbrella && !o.indoor && !W2.some(a => x > a[0] && x < a[1] && z > a[2] && z < a[3]) && !o.bag2 && U.uRain.value > 0.5 && z > 0.45 && !hold && !(reach > 0.05), carry = o.basket.visible || o.bag.visible, s2 = Math.sin(f - 0.35), up = 1.0 / o.k;
  let aL = s2 * 0.5 * a + breath * 0.012, aR = -s2 * 0.5 * a * (carry ? 0.3 : 1) - breath * 0.012, eL = 0.24 + 0.42 * a * Math.max(0, -Math.sin(f - 0.7)) + 0.1 * a, eR = carry ? 0.16 : 0.24 + 0.42 * a * Math.max(0, Math.sin(f - 0.7)) + 0.1 * a, kL = 0, kR = 0; const zL = -0.13 - 0.04 * a, zR = 0.13 + 0.04 * a; pL.set(-0.6, -0.6, -0.5); pR.set(0.6, -0.6, -0.5);
  if (o.cane) { aL = -0.3 - 0.3 * Math.max(0, -s) * a; eL = 0.42; }
  if (!moving && !carry && !hold && o.style === 2 && !o.robe && o.L.man && !o.L.kid) { tR.set(0.115, -0.1, 0.135); kR = idle * 0.9; pR.set(1, -0.1, -0.4); }      // دەست لەسەر پشتێن
  if (push) { tL.set(-0.16, -0.03 + 0.02 * up, 0.335 * up); tR.set(0.16, -0.03 + 0.02 * up, 0.335 * up); kL = kR = 1; } else if (o.grip === 'big') { tL.set(-0.27, -0.17, 0.05); kL = 1; pL.set(-0.6, -0.5, -0.6); } else if (o.grip === 'kid') { tR.set(0.29, 0.27, 0.06); kR = 1; pR.set(0.7, -0.7, -0.1); }
  if (hold) { tL.set(-0.225 * up, -0.02 * up, 0.33 * up); tR.set(0.225 * up, -0.02 * up, 0.33 * up); kL = kR = 1; } else if (wet) { tL.set(-0.17, 0.1, 0.24); kL = 1; }
  if (o.board) { tR.set(0.07, 0.03, 0.27); kR = 1; if (write) { tL.set(-0.015 + Math.sin(T * 7) * 0.012 * (Math.sin(T * 0.8) > -0.2 ? 1 : 0), 0.075 + Math.sin(T * 0.9) * 0.03, 0.25); kL = 1; } }
  if (tk > 0 && !kL) { tL.set(-0.13 + Math.sin(T * 2.3) * 0.05, 0.1 + Math.sin(T * 3.7) * 0.045, 0.27 + Math.sin(T * 2.9) * 0.03); kL = tk * 0.95; }
  if (gr > 0) { tL.set(0.03, 0.14, 0.17); kL = Math.max(kL, gr); pL.set(-0.9, -0.5, 0.1); }                       // سڵاو: دەست لەسەر سینگ
  if (reach > 0) { const q = sm(0, 1, reach); tL.set(-0.08, (h / o.k - 1) - 0.04, 0.44); if (q >= kL) { kL = q; pL.set(-0.5, -0.9, -0.2); } }
  qL.setFromEuler(e1.set(aL, 0, zL)); qR.setFromEuler(e1.set(aR, 0, zR)); if (kL) { const b = solve('L', tL, pL, q1); qL.slerp(q1, kL); eL = mix(eL, b, kL); } if (kR) { const b = solve('R', tR, pR, q2); qR.slerp(q2, kR); eR = mix(eR, b, kR); }
  const v = Math.min(1, dt * 11); B.armL.quaternion.slerp(qL, v); B.armR.quaternion.slerp(qR, v); o.eL += (eL - o.eL) * v; o.eR += (eR - o.eR) * v; B.foreL.rotation.x = -o.eL; B.foreR.rotation.x = -o.eR;
  { let gx = x, gz = z; if (dodge.on && o !== dodge.me) { const dx = x - dodge.x, dz = z - dodge.z, d = Math.hypot(dx, dz); if (d < 0.78) { const w1 = (0.78 - d) / (d || 1); if (d < 0.05) gx += 0.78; else { gx += dx * w1; gz += dz * w1; } } o.dx = (o.dx || 0) + (gx - x - (o.dx || 0)) * Math.min(1, dt * 12); o.dz = (o.dz || 0) + (gz - z - (o.dz || 0)) * Math.min(1, dt * 12); gx = x + o.dx; gz = z + o.dz; } o.g.position.set(gx, 0, gz); } o.g.rotation.set(0, rot, 0); hang(o, a, f); if (o.caneM) o.caneM.visible = reach < 0.25 && !wet && gr < 0.1 && tk < 0.1;
  if (wet) { o.umb ??= umbrella(o); o.umb.visible = true; o.umb.position.set(-0.19, 1.13, 0.235); o.umb.rotation.set(-0.2, 0, -0.17 + Math.sin(f) * 0.03 * a); } else if (o.umb) o.umb.visible = false;
}
/** سەبەتە، کیسە، دارعەسا و کاڵا هەمیشە ڕێک هەڵدەواسرێن */
const wq = new THREE.Quaternion(), gq = new THREE.Quaternion();
function hang(o, a, f) {
  const on = [[o.basket, 0], [o.bag, 0], [o.bag2, 0], [o.caneM, 1], [o.item, 2]].filter(q => q[0]?.visible); if (!on.length) return; o.g.updateWorldMatrix(true, false); for (const [m, t] of on) { m.parent.updateWorldMatrix(true, false); m.parent.getWorldQuaternion(wq).invert(); o.g.getWorldQuaternion(gq); m.quaternion.copy(wq).multiply(gq); if (t === 0) m.quaternion.multiply(q1.setFromEuler(e1.set(Math.sin(f - 1) * 0.12 * a, 0, 0))); else if (t === 1) m.quaternion.multiply(q1.setFromEuler(e1.set(0.06, 0, 0))); }
}
/** کاڵایەک دەخاتە دەستەوە (یان لایدەبات) */
export function holdItem(o, id) { if (!id) { if (o.item) o.item.visible = false; return; } const p = A.product[id]; if (!o.item) { o.item = new THREE.Mesh(p.geo, A.mat); o.item.castShadow = true; o.item.userData.keep = true; o.handL.add(o.item); } o.item.geometry = p.geo; o.item.visible = true; o.item.scale.setScalar(Math.min(1, 0.24 / Math.max(p.w, p.h))); o.item.position.set(0.02, -0.05, 0.05); }
/** کیسەی دووەم بۆ کڕیاری زۆر */
export function twoBags(o) { if (o.bag2) return; o.bag2 = new THREE.Mesh(bagGeo, A.mat); o.bag2.castShadow = true; o.bag2.userData.keep = true; o.handL.add(o.bag2); }
/** سەیرکردنی شتێک: yaw بەرەو تەنیشت، pitch بەرەو خوارەوە */
export const lookAt = (o, y, x = 0, on = 1) => { o.look.x = x; o.look.y = y; o.look.on = on; };
/** سڵاو: دەستی ڕاست لەسەر سینگ */
export const greet = o => { if (o) o.greetT = 1.9; };
/** لە کاتی قسەدا دەستەکانی دەجووڵێنێت */
export const chatter = (o, t) => { if (o) o.talkT = t; };

// ───────── نوێژ ─────────
// [بەرزیی سمت، سمت بەرەو پێش، لاری سمت، لاری سینگ، سەر، ڕان، ئەژنۆ، پێ، دەست: x y z (لە بۆشایی کەسەکە)، ئانیشک x y z]
const POSE = {
  stand: [0.86, 0, 0, 0.02, 0.2, 0, 0.02, 0, 0.018, 1.1, 0.2, -0.9, -0.55, 0.05],
  ruku: [0.85, -0.13, 1.12, 0.42, -0.12, -1.12, 0.04, 0, -0.105, 0.535, -0.05, -1, 0.3, -0.2],
  sujud: [0.44, -0.1, 1.58, 0.37, 0.05, -1.7, 1.95, 0.1, -0.2, 0.035, 0.53, -1, 0.5, -0.4],
  sit: [0.235, -0.14, 0.02, 0.05, 0.2, -1.2, 2.86, 0.55, -0.11, 0.24, 0.17, -0.8, 0.2, -0.6],
};
function unpray(o) { o.prayed = 0; o.pp = null; o.bones.footL.rotation.set(0, 0, 0); o.bones.footR.rotation.set(0, 0, 0); }
export function pray(o, name, dt) {
  const G = POSE[name], B = o.bones, P = o.pp ??= [...POSE.stand], k = Math.min(1, dt * 3.6); for (let i = 0; i < P.length; i++) P[i] += (G[i] - P[i]) * k; o.prayed = 1; if (o.umb) o.umb.visible = false; if (o.caneM) o.caneM.visible = false; o.basket.visible = false;
  const [hy, hz, ph, pc, hd, th, kn, ft, x, y, z0, ex, ey, ez] = P, T = o.idle += dt; B.hips.position.set(0, hy, hz); B.hips.rotation.set(ph, 0, 0); B.chest.rotation.set(pc + Math.sin(T * 1.8) * 0.006, 0, 0); B.chest.position.y = 0.14; B.head.rotation.set(hd, 0, 0);
  for (const n of ['L', 'R']) { const s = n === 'L' ? -1 : 1; B['leg' + n].rotation.set(th, 0, s * 0.05 * sm(0.8, 0.4, hy)); B['shin' + n].rotation.x = kn; B['foot' + n].rotation.x = ft; }
  o.g.updateWorldMatrix(true, false); B.chest.updateWorldMatrix(true, false); const fold = name === 'stand' ? 1 : 0, d = o.fold = (o.fold ?? 1) + (fold - (o.fold ?? 1)) * k;
  for (const n of ['L', 'R']) { const s = n === 'L' ? 1 : -1; v1.set(x * s, y + (n === 'L' ? 0.012 : -0.006) * d, z0 + (n === 'L' ? 0.018 : 0) * d); o.g.localToWorld(v1); B.chest.worldToLocal(v1); (n === 'L' ? tL : tR).copy(v1); const p = n === 'L' ? pL : pR; p.set(ex * s, ey, ez); const q = n === 'L' ? qL : qR, be = solve(n, n === 'L' ? tL : tR, p, q); B['arm' + n].quaternion.slerp(q, Math.min(1, dt * 9)); const e = 'e' + n; o[e] += (be - o[e]) * Math.min(1, dt * 9); B['fore' + n].rotation.x = -o[e]; }
}
