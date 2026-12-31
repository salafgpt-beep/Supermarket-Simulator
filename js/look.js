// ───────── ڕووکاری سرووشتی: ڕووناکیی گڵۆپ، پەنجەرەی شەو، زەوی تەڕ، بەفر و پلەی گرافیک ─────────
// هەموو ماددەکان یەک کۆمەڵە نرخ بەکاردەهێنن؛ بۆیە هیچ گڵۆپێکی ڕاستەقینەی زیاد ناکرێت و مۆبایلیش خاو نابێتەوە.
import * as THREE from '../vendor/three.module.min.js';
import { S } from './state.js';

const v = x => ({ value: x }), C = (r, g, b) => v(new THREE.Color(r, g, b));
/** night شەو، wet تەڕی، snow بەفر، rain بارانی ئێستا، shop ڕووناکیی دووکان، day ڕەنگی ڕۆژ */
export const U = { uNight: v(0), uWet: v(0), uSnow: v(0), uRain: v(0), uTm: v(0), uHW: v(5), uD: v(9), uShop: v(1), uDay: C(1, 1, 1), uTop: C(0.2, 0.5, 0.9), uLow: C(0.7, 0.85, 0.95), uRooms: v([0, 1, 2, 3, 4].map(() => new THREE.Vector4())), uFr: v([0, 0, 0, 0, 0]) };
/** نیشانەی بەشەکانی دەرەوە (لە ناو uv ـدا) */
export const TAG = { win: 5, leaf: 6, glow: 7, block: 8, wall: 9 };

// ───── پلەی گرافیک: ٠ سووک، ١ ناوەند، ٢ بەرز ─────
/** eco ٠-٢: کاتێک کەمکردنەوەی وردی بەس نەبوو، شتی دوور و خەڵکی دوور سووکتر دەبن. cap: ماوەی نێوان وێنەکان بە میلیچرکە */
export const Q = { auto: 2, scale: 1, fit: 1, lite: false, eco: 0, cap: 0 };
export const tier = () => ({ low: 0, mid: 1, high: 2 })[S.gfx] ?? Q.auto;
/** ئەنجامی خێراییی ئەم مۆبایلە لە جارەکانی پێشوو: tier و وردی. بۆیە هەموو جارێک لە سفرەوە تاقی ناکرێتەوە */
const KEY = 'market-gpu'; export const phone = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
/** لەسەر مۆبایل هەموو پلەکان سێبەرکارە سووکەکە بەکاردەهێنن؛ «بەرز» تەنها وردی و سێبەری زیاترە، بۆیە بیرگە پڕ ناکات */
export const lite = () => phone || tier() < 2; const shade = () => phone ? Math.min(1, tier()) : tier();
const RUN = 'market-run';
/** ئەگەر جاری پێشوو لە کاتی «بەرز»دا یارییەکە لەناکاو داخرابوو، یەک پلە سووکتر دەستپێدەکات */
export function mark(on) { try { on && S.gfx === 'high' ? localStorage.setItem(RUN, '1') : localStorage.removeItem(RUN); } catch { /* */ } }
export function guard() { try { if (localStorage.getItem(RUN) && S.gfx === 'high' && phone) S.gfx = 'mid'; } catch { /* */ } mark(true); }
export function initLook() { let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch { /* */ } Q.auto = o?.t ?? (phone ? 0 : 2); Q.scale = o?.s ?? (phone ? 0.75 : 1); Q.eco = phone ? Math.min(2, o?.e || 0) : 0; Q.cap = phone ? 16.67 : 0; setLite(lite()); }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ t: next ?? Q.auto, s: Math.round(Q.scale * 100) / 100, e: Q.eco })); } catch { /* */ } }; let next = null;
/** گرافیکی سووک: سێبەرکارێکی زۆر سادەتر بۆ هەموو ماددەکان، بێ ڕەنگدانەوەی دەوروبەر */
const FULL = THREE.ShaderLib.physical.fragmentShader, inc = a => a.map(k => `#include <${k}>`).join('\n');
const LITE = `#define LAMBERT
uniform vec3 diffuse;uniform vec3 emissive;uniform float opacity;
${inc(['common', 'packing', 'color_pars_fragment', 'uv_pars_fragment', 'map_pars_fragment', 'alphamap_pars_fragment', 'alphatest_pars_fragment', 'emissivemap_pars_fragment', 'bsdfs', 'fog_pars_fragment', 'normal_pars_fragment', 'normalmap_pars_fragment', 'lights_pars_begin', 'lights_lambert_pars_fragment', 'shadowmap_pars_fragment', 'shadowmask_pars_fragment'])}
void main(){vec4 diffuseColor=vec4(diffuse,opacity);
ReflectedLight reflectedLight=ReflectedLight(vec3(0.),vec3(0.),vec3(0.),vec3(0.));vec3 totalEmissiveRadiance=emissive;float specularStrength=1.;
${inc(['map_fragment', 'color_fragment', 'alphamap_fragment', 'alphatest_fragment', 'normal_fragment_begin', 'emissivemap_fragment', 'lights_lambert_fragment', 'lights_fragment_begin', 'lights_fragment_maps', 'lights_fragment_end'])}
vec3 outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
${inc(['opaque_fragment', 'tonemapping_fragment', 'colorspace_fragment', 'fog_fragment'])}
}`;
export function setLite(on) { Q.lite = on; THREE.ShaderLib.physical.fragmentShader = on ? LITE : FULL; }
/** هەموو ماددەکانی ناو دیمەنەکە بۆ سێبەرکاری نوێ */
export function reLite(scene, env) { const on = lite(); scene.environment = on ? null : env; if (on === Q.lite) return; setLite(on); scene.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial) { m.defines = { ...m.defines, STANDARD: '', LITE: on ? 1 : 0 }; m.needsUpdate = true; } }); }
/** ڕێژەی وردیی وێنە بەپێی پلەکە */
export const ratio = () => { const d = Math.min(devicePixelRatio || 1, 3), t = tier(), r = Math.min(d, S.gfx === 'auto' ? [1.7, 1.8, 2][t] : [1.5, 1.8, phone ? 2.2 : 2][t]); return Math.max(Math.min(d, 1), r * (S.gfx === 'auto' ? Q.scale : Q.fit)); };
const mats = new Set();
export function applyTier() { const q = shade(); for (const m of mats) if (m.defines.TIER !== q) { m.defines.TIER = q; m.needsUpdate = true; } }
/** تۆمارکردنی خێراییی هەر وێنەیەک؛ هەر کاتێک قورس بوو، یەک پلە سووکتر دەبێت. true: پێویستە شاشە ڕێک بخرێتەوە */
let slow = 0, n = 0, sum = 0, good = 0, hold = 1, calm = 0;
export function measure(ms) {
  if (document.hidden || ms > 700) return false; n++; sum += ms; if (sum < 900 || n < 6) return false; const a = sum / n; n = sum = 0;
  // پلەی سووک لە مۆبایل: وردی، ئینجا شتی دوور، ئینجا ٣٠ وێنەی جێگیر لە جیاتی پەڕینی ناڕێک
  if (phone && tier() === 0) {
    if (hold > 0) { hold--; return false; } const auto = S.gfx === 'auto', sc = () => (auto ? Q.scale : Q.fit), set = v => { if (auto) Q.scale = v; else Q.fit = v; };
    if (Q.cap > 30) { if (a < 35.5 && ++good > 24) { good = 0; Q.cap = 16.67; hold = 1; } return false; }
    if (a > 23) { good = 0; calm = 14; hold = 1; const v = sc(); if (v > 0.68) set(Math.max(0.66, v * 0.86)); else if (Q.eco < 1) { Q.eco = 1; keep(); return false; } else if (v > 0.57) set(0.56); else if (Q.eco < 2) { Q.eco = 2; keep(); return false; } else if (v > 0.5) set(0.48); else { if (a > 26) Q.cap = 33.33; return false; } keep(); return true; }
    if (a < 18.6 && calm-- <= 0 && ++good > 7) { good = 0; const v = sc(); if (v < 0.99) { set(Math.min(1, v + 0.07)); calm = 6; hold = 1; keep(); return true; } if (Q.eco) { Q.eco--; calm = 12; } else if (auto && next === null) next = 1; keep(); } return false;
  }
  if (S.gfx !== 'auto') { if (hold-- > 0 || a < 30) return false; if (Q.fit <= 0.72) { if (!phone || a < 42 || S.gfx === 'low' || ++slow < 3) return false; slow = 0; S.gfx = 'auto'; Q.auto = 0; Q.scale = 0.7; keep(); return 2; } Q.fit = Math.max(0.7, Q.fit * 0.88); hold = 2; return true; } if (hold-- > 0) return false; const q0 = Q.scale, min = [phone ? 0.5 : 0.62, 0.66, 0.6][Q.auto];
  if (a > 23) { good = 0; if (Q.scale > min + 0.01) Q.scale = Math.max(min, Q.scale * Math.max(0.62, Math.min(0.9, Math.sqrt(18 / a)))); else if (Q.auto > 0) { Q.auto--; Q.scale = 0.8; next = null; } else return false; hold = 1; calm = 12; keep(); return true; }
  // خێرا بوو: وردی کەم کەم زیاد دەبێت. پلەی بەرزتر تەنها لە کردنەوەی داهاتوودا دادەنرێت تا لەناو یاریدا نەوەستێت
  if (a < 17.8 && calm-- <= 0 && ++good > 4) { good = 0; if (Q.scale < 1) { Q.scale = Math.min(1, Q.scale + 0.08); hold = 1; } else if (Q.auto < (phone ? 1 : 2) && next === null) { next = Q.auto + 1; } keep(); return Q.scale !== q0; } return false;
}

// ───── پارچە کۆدەکان ─────
const VERT_HEAD = `varying vec3 nW,nN,nP;varying vec2 nT;uniform float uTm;`;
const VERT = `
nP=position;nT=uv;
#ifdef OUT
if(nT.x>5.5&&nT.x<6.5){float s=uTm*1.7+position.x*.9+position.z*.7;transformed.x+=sin(s)*.022*nT.y;transformed.z+=cos(s*.8)*.018*nT.y;transformed.y+=sin(s*2.3+position.y*5.)*.008*nT.y;}
#endif
vec4 nQ=vec4(transformed,1.);vec3 nM=objectNormal;
#ifdef USE_INSTANCING
nQ=instanceMatrix*nQ;nM=mat3(instanceMatrix)*nM;
#endif
nW=(modelMatrix*nQ).xyz;nN=mat3(modelMatrix)*nM;
#include <project_vertex>`;
const FRAG_HEAD = `varying vec3 nW,nN,nP;varying vec2 nT;
uniform float uNight,uWet,uSnow,uRain,uTm,uHW,uD,uShop;uniform vec3 uDay,uTop,uLow;uniform vec4 uRooms[5];uniform float uFr[5];
float nh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+1.),f.x),f.y);}
vec3 nLamp(vec3 p){if(uNight<.01)return vec3(0.);float x=mod(p.x+8.5,17.)-8.5,a=1.+(x*x+(p.z-4.2)*(p.z-4.2))*.085,b=1.+(x*x+(p.z-14.4)*(p.z-14.4))*.085;float h=smoothstep(6.4,3.2,p.y);
float s=smoothstep(uHW+1.6,uHW-1.6,abs(p.x))*exp(-max(p.z,0.)*.42)*step(-.4,p.z)*smoothstep(4.6,2.2,p.y);
return uNight*(vec3(1.,.7,.36)*h*(smoothstep(7.5,9.,abs(p.x))/(a*a)+1./(b*b))*1.25+vec3(1.,.8,.52)*s*uShop*1.05);}
vec3 nSky(vec3 r){return mix(uLow,uTop,clamp(r.y*1.7,0.,1.));}`;
const FRAG_COLOR = `#include <color_fragment>
vec3 nG=normalize(nN);vec3 nE=vec3(0.);float nR=0.;
#ifdef OUTDOOR
 #ifdef OUT
 float nk=nT.x;
 if(abs(nG.y)<.6)diffuseColor.rgb*=mix(.74,1.,smoothstep(-.15,1.3,nW.y));
 if(nk>7.5){ float u=abs(nG.x)>abs(nG.z)?nW.z:nW.x;
  #if TIER>0
  float far=smoothstep(46.,14.,distance(nW,cameraPosition));
  if(nk<8.5){ if(abs(nG.y)<.5){float r=floor(nW.y/.36),q=u/.78+mod(r,2.)*.5+nh(vec2(r,3.))*.4,b=floor(q);vec2 f=vec2(fract(q)*.78,fract(nW.y/.36)*.36);float e=min(min(f.x,.78-f.x),min(f.y,.36-f.y)),t=nh(vec2(b,r+floor(nT.y*37.)));
   diffuseColor.rgb*=mix(1.,(.84+.28*t)*mix(.62,1.,smoothstep(.006,.024,e))*(1.+.07*smoothstep(.05,.02,.36-f.y)),far);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.98,.88),t*far);} }
  else { float g=nz(vec2(u*.55,nW.y*.8)+nT.y*20.)*.6+nz(vec2(u*2.3,nW.y*2.9))*.4;diffuseColor.rgb*=.9+.17*g;diffuseColor.rgb*=1.-.13*smoothstep(.55,.9,nz(vec2(u*1.7+nT.y*9.,nW.y*.22)))*smoothstep(.5,3.,nW.y); }
  #endif
 }
 if(nk>4.5&&nk<5.5){ vec3 V=normalize(nW-cameraPosition),R=reflect(V,nG);float f=.28+.72*pow(1.-abs(dot(V,nG)),3.),on=step(.42,nT.y)*uNight;
  diffuseColor.rgb*=.5;nE+=nSky(R)*f*.5*(1.-on);{float q=nz(vec2((nW.x+nW.z)*2.6+nT.y*50.,nW.y*1.1));nE+=mix(vec3(1.,.5,.16),vec3(1.,.72,.36),fract(nT.y*7.))*on*(.42+.6*q);} }
 #if TIER>0
 if(nk>5.5&&nk<6.5&&nW.y>1.){vec3 q=nP*9.;float l=nz(q.xy+q.z*1.7)*.5+nz(q.zy*1.9+q.x)*.5;diffuseColor.rgb*=.62+.72*smoothstep(.25,.75,l);}
 #endif
 if(nk>6.5&&nk<7.5)nE+=vColor*uNight*1.6;
 #endif
 #ifdef MULT
 diffuseColor.rgb*=1.+nLamp(nW)/max(diffuse,vec3(.06));
 #else
 float nO=smoothstep(.02,.34,nW.z);diffuseColor.rgb*=mix(vec3(1.),uDay+nLamp(nW),nO);
 #endif
 #ifdef SNOWY
 if(uSnow>.01){ float s=smoothstep(.45,.8,nG.y+(nz(nW.xz*3.)-.5)*.3)*uSnow; 
  #ifndef MULT
  s*=nO*smoothstep(2.1,2.4,nW.y);
  #endif
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.93,.98)*uDay,s*.94); }
 #endif
#endif
#ifdef GROUND
 { float o=smoothstep(.0,.3,nW.z);
  #if TIER>0
  float a=nz(nW.xz*.42)*.62+nz(nW.xz*1.3+7.)*.26+nz(nW.xz*3.7)*.12;
  #else
  float a=.5;if(uSnow>.01)a=nz(nW.xz*.42);
  #endif
  diffuseColor.rgb*=1.-.16*smoothstep(.35,.75,nz(nW.xz*.21+3.))*o;
  #if TIER>0
  float w=uWet*o;diffuseColor.rgb*=1.-.4*w;float pd=smoothstep(.52,.64,a)*w;nR=max(w*.72,pd);
  vec3 V=normalize(nW-cameraPosition);vec2 rp=vec2(nz(nW.xz*7.+uTm*1.6)-.5,nz(nW.xz*7.-uTm*1.4+9.)-.5)*(.05+.13*(1.-pd));
  #if TIER>1
  if(uRain>.5&&pd>.1){vec2 g=nW.xz*3.2,c=floor(g),q=fract(g)-.5;float h=nh(c),t=fract(uTm*1.3+h),d=length(q-(vec2(nh(c+3.),h)-.5)*.5);rp+=normalize(q+.001)*sin((d-t*.5)*46.)*smoothstep(.09,.0,abs(d-t*.5))*(1.-t)*.22;}
  #endif
  vec3 R=reflect(V,normalize(vec3(rp.x,1.,rp.y)));float f=.05+.95*pow(1.-max(-V.y,0.),4.);vec3 sk=nSky(R);
  if(R.z<-.01){float t=(nW.z-.2)/-R.z;vec3 h=nW+R*t;float in1=smoothstep(4.6,4.3,h.y)*step(abs(h.x),70.);sk=mix(sk,vec3(.55,.44,.29)*uDay*.8,in1);sk+=vec3(1.,.74,.42)*uNight*uShop*in1*smoothstep(uHW,uHW-.7,abs(h.x))*smoothstep(.3,.8,h.y)*smoothstep(4.2,3.3,h.y)*.8;}
  if(uNight>.05){ float lx=floor(nW.x/17.+.5)*17.;vec3 l1=vec3(lx,4.45,4.9)-nW,l2=vec3(lx,4.45,13.6)-nW;float g1=pow(max(dot(R,normalize(l1)),0.),190.)*step(8.,abs(lx)),g2=pow(max(dot(R,normalize(l2)),0.),190.);f=max(f,.35*(g1+g2));sk+=vec3(1.,.66,.3)*(g1+g2)*uNight*3.2; }
  float k=mix(f*.55*w,clamp(f*1.1+.12,0.,1.),pd);diffuseColor.rgb*=1.-k*.9;nE+=sk*k;
  #else
  diffuseColor.rgb*=1.-.32*uWet*o;
  #endif
  if(uSnow>.01){float s=uSnow*o*(.72+.28*smoothstep(.3,.6,a));
  if(nW.z>5.3&&nW.z<13.){float y=abs(abs(nW.z-9.2)-1.85);s*=mix(.35,1.,smoothstep(.55,1.05,abs(y-.78)+nz(nW.xz*2.)*.25));} else s*=mix(.72,1.,smoothstep(.2,1.2,abs(nW.z-3.5)+nz(nW.xz*1.6)*.7));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.93,.985)*uDay*(1.+nLamp(nW)/max(uDay,vec3(.08))),s);} }
#endif
#ifdef ROOM
 if(nW.z<-.02&&nW.z>-uD-.15&&abs(nW.x)<uHW+.12){
  float ax=mix(uHW-abs(nW.x),9.,step(.5,abs(nG.x))),az=mix(uD+nW.z,9.,step(.5,abs(nG.z))),ay=mix(min(nW.y,3.62-nW.y),9.,step(.5,abs(nG.y)));
  diffuseColor.rgb*=(.66+.34*smoothstep(0.,.95,ax))*(.66+.34*smoothstep(0.,.95,az))*(.74+.26*smoothstep(0.,.85,ay));
  float x=mod(nW.x+uHW-2.2+1.4,2.8)-1.4,z=mod(-nW.z-2.+1.3,2.6)-1.3,y=nW.y-2.8,d=x*x+z*z+y*y;
  diffuseColor.rgb*=mix(vec3(.94),vec3(1.24,1.1,.88),(1./(1.+d*.55)+exp(-(x*x+z*z)*.8)*.32*step(.5,nG.y))*(.75+.6*uNight)*uShop); }
 else if(nW.z<-.05)for(int i=0;i<5;i++){ vec4 q=uRooms[i];float fr=uFr[i];if(nW.x>q.x-.12&&nW.x<q.y+.12&&nW.z>q.z-.45&&nW.z<fr+.05&&nW.y<q.w+.1){
  float ax=mix(min(nW.x-q.x,q.y-nW.x)-.1,9.,step(.5,abs(nG.x))),az=mix(min(nW.z-q.z,fr-.2-nW.z),9.,step(.5,abs(nG.z))),ay=mix(min(nW.y,q.w-nW.y),9.,step(.5,abs(nG.y)));
  diffuseColor.rgb*=(.6+.4*smoothstep(-.05,1.2,ax))*(.6+.4*smoothstep(-.05,1.2,az))*(.7+.3*smoothstep(0.,.9,ay));
  vec2 c=vec2((q.x+q.y)*.5,(q.z+fr)*.5),h=vec2((q.y-q.x)*.25,(q.z-fr)*-.22),k=abs(nW.xz-c)-h;float d=dot(k,k)+(nW.y-q.w+.7)*(nW.y-q.w+.7);diffuseColor.rgb*=mix(vec3(.96),vec3(1.3,1.13,.88),1./(1.+d*.42)*(.8+.5*uNight)); } }
#endif
#ifdef CLOTH
 { float nk=nT.x;if(nk>9.5){ vec3 p=nP;float a=atan(p.x,p.z);
  #if TIER>0
  float dd=distance(nW,cameraPosition),nr=smoothstep(7.,2.,dd);
  if(nk<12.5){ if(nk>10.5){ float sg=p.x<0.?-1.:1.,t=(abs(p.x)-.165)*.5-(p.y-1.225)*.866;
    if(nk<11.5){ if(p.y<.84)a=atan(p.x-sg*.095,p.z)*.75;else if(t>.06&&abs(p.x)>.17)a=atan((abs(p.x)-.165)*.866+(p.y-1.225)*.5,p.z)*.42;
      float u=a*15.,w=min(.5,length(vec2(dFdx(u),dFdy(u)))),d=abs(fract(u)-.5);diffuseColor.rgb*=1.-.17*smoothstep(.13+w,.13-w,d)*(1.-smoothstep(.2,.5,w));diffuseColor.rgb*=1.+.1*smoothstep(.04+w,.04-w,abs(d-.26))*(1.-smoothstep(.12,.35,w)); }
    else { vec2 q=vec2(a*6.,p.y*34.+a*1.2),f=abs(fract(q)-.5);float d=f.x+f.y;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.06,smoothstep(.3,.22,d)*.5*nr);diffuseColor.rgb*=1.-.3*smoothstep(.12,.06,d)*nr; } }
   diffuseColor.rgb*=1.+(nz(vec2(p.x*330.+p.z*250.,p.y*330.))-.5)*.13*nr; }
  #endif
  if(nk>13.5&&nk<14.5){ float an=atan(p.x,p.z+.012),r=length(p.xz+vec2(0.,.012));vec2 u=r>.055?vec2(an*r*46.+p.y*18.,p.y*62.-an*2.4):p.xz*60.;float w=clamp(length(fwidth(u)),.0,2.),q=sin(u.x*3.1416)*sin(u.y*3.1416);w=min(w,3.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.87,.8)*(.35+.65*clamp(length(vColor)*3.2,.0,1.)),mix(smoothstep(-w*.9-.02,w*.9+.02,q+.12),.52,smoothstep(.7,1.6,w))); }
  if(nk>15.5&&nk<16.5){ float an=atan(p.x,p.z+.012),R=an+.32,r=length(p.xz+vec2(0.,.012)),f=R>0.?1.628+.1*smoothstep(-.12,.92,R)-.068*smoothstep(.95,2.2,R)+.01*smoothstep(2.4,3.3,R):1.628+.062*smoothstep(-.1,.9,-R)-.03*smoothstep(1.,2.6,-R),e=(p.y-f)*(R>0.&&R<.85?.8:.93),A=abs(e);
   vec2 u=r>.06?vec2(an*r*62.,p.y*62.-r*38.):p.xz*62.;float w=clamp(length(fwidth(u)),0.,3.),q=sin(u.x*3.1416)*sin(u.y*3.1416)+.3*sin((u.x+u.y)*3.1416);
   if(e<-.026&&R>0.&&p.y>1.637){ vec2 z=vec2(an*r*116.,p.y*112.);q=sin((z.y+abs(fract(z.x*.5)-.5)*2.6)*3.1416)*1.1+.1; }
   float k=mix(smoothstep(-w*.8-.04,w*.8+.04,q+.1),.55,smoothstep(.7,1.6,w)),v=clamp(fwidth(p.y)*1.2,.0004,.01);vec3 c=mix(vec3(.05,.05,.065),vec3(1.),k);
   float s=1.-smoothstep(.0265-v,.0265+v,A);vec3 b=vec3(.97);b=mix(b,vec3(.4,.4,.44),1.-smoothstep(.0017,.0017+v,abs(A-.0195)));b=mix(b,vec3(.33,.33,.37),1.-smoothstep(.012,.012+v,A));b=mix(b,vec3(.05,.05,.11),(1.-smoothstep(.012,.012+v,A))*smoothstep(-.05,0.,R)*smoothstep(.2,.15,R));diffuseColor.rgb*=mix(c,b,s); }
  if(nk>14.5&&nk<15.5){ float an=atan(p.x,p.z+.012)*7.,b=smoothstep(1.604,1.609,p.y)*smoothstep(1.644,1.639,p.y),d=abs(fract(an)-.5)+abs(p.y-1.622)*22.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.29,.07),b*(smoothstep(.36,.3,d)*(1.-smoothstep(.2,.14,d))+smoothstep(.1,.05,d)));diffuseColor.rgb*=1.-.13*(1.-b)*smoothstep(.3,.5,abs(fract(an*2.)-.5)); }
  if(nk>20.5&&nk<21.5){ float an=atan(p.x,p.z);diffuseColor.rgb*=.86+.3*nz(vec2(an*34.+sin(p.y*22.)*1.4,p.y*9.)); }
  if(nk>19.5&&nk<20.5){ vec3 c=vec3(abs(p.x)-.07,p.y-1.485,p.z-.11);diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.9,.86),exp(-dot(c,c)*420.)); }
 } }
#endif`;
const FRAG_ROUGH = `#include <roughnessmap_fragment>
#ifdef GROUND
roughnessFactor=mix(roughnessFactor,.34,nR);
#endif`;
const FRAG_NORMAL = `#include <normal_fragment_maps>`;
const FRAG_OUT = `
#ifdef CLOTH
{ vec3 vd=normalize(vViewPosition);float nv=saturate(dot(normal,vd)),rim=pow(1.-nv,3.),o=smoothstep(.02,.34,nW.z);vec3 en=mix(vec3(1.),uDay,o);
 outgoingLight+=(diffuseColor.rgb*.5+vec3(.075,.06,.045)*en)*rim*saturate(nN.y*.5+.75)*.7;outgoingLight+=diffuseColor.rgb*en*.16*(1.-saturate(normal.y))*.6;
 if(nT.x>19.5&&nT.x<20.5)outgoingLight+=diffuseColor.rgb*vec3(.34,.07,.02)*(1.-nv)*en*.75;
 if(nT.x>20.5&&nT.x<21.5)outgoingLight+=diffuseColor.rgb*pow(saturate(normal.y*.5+.5),4.)*.5; }
#endif
outgoingLight+=nE;
#include <opaque_fragment>`;
const KIND = { out: ['OUTDOOR', 'OUT', 'MULT', 'SNOWY'], stoneOut: ['OUTDOOR', 'MULT', 'SNOWY'], ground: ['OUTDOOR', 'MULT', 'GROUND'], lit: ['OUTDOOR', 'ROOM'], wood: ['OUTDOOR', 'ROOM', 'SNOWY'], room: ['ROOM'], cloth: ['OUTDOOR', 'CLOTH'], plainlit: ['OUTDOOR'] };
/** ماددەیەکی ئاسایی دەکات بە ماددەی سرووشتی */
export function natural(m, kind) {
  m.defines = { ...m.defines, TIER: shade() }; for (const d of KIND[kind]) m.defines[d] = 1;
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, U); q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\n${VERT_HEAD}`).replace('#include <project_vertex>', VERT);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG_HEAD}`).replace('#include <color_fragment>', FRAG_COLOR).replace('#include <roughnessmap_fragment>', FRAG_ROUGH).replace('#include <normal_fragment_maps>', FRAG_NORMAL).replace('#include <opaque_fragment>', FRAG_OUT);
  };
  m.customProgramCacheKey = () => 'look-' + kind; m.needsUpdate = true; mats.add(m); return m;
}
/** نیشانەدان بۆ پارچەیەک: tag(part(...), TAG.win, هەڕەمەکی) */
export function tag(g, k, r = Math.random()) { const u = g.attributes.uv.array; for (let i = 0; i < u.length; i += 2) { u[i] = k; u[i + 1] = r; } return g; }
