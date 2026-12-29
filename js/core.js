// Renderer, shared shader helpers, geometry kit and the final image pass
// (contact shadows, depth of field, glow, grain). Grown from the Cerise Labs site.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const { Vector3: V3, Vector2: V2, Matrix4: M4 } = THREE;
export { THREE, V3, V2, M4 };
export const PI = Math.PI, TAU = PI * 2;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const seg = (p, a, b) => cl((p - a) / (b - a));
export const ss = (t) => t * t * (3 - 2 * t);
export const sseg = (p, a, b) => ss(seg(p, a, b));
export const back = (t) => { const c = 1.7; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; };
export const col = (h) => new THREE.Color(h);
export const lin = (h) => { const c = col(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
let _s = 23;
export const rnd = () => { _s = (_s * 16807) % 2147483647; return _s / 2147483647; };
export const pick = (a) => a[Math.floor(rnd() * a.length)];

export const Q = new URLSearchParams(location.search);
export const DEV = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || (DEV && Q.has('quieto'));
// Phones and tablets: same scene, less work
export const LITE = matchMedia('(pointer:coarse)').matches || innerWidth < 800 || (DEV && Q.has('ligera'));

/** Hands the turn back to the browser every few milliseconds, so the phone answers while the scene is being built. */
let turn = performance.now();
const give = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
export const breathe = async () => { if (performance.now() - turn < 6) return; await give(); turn = performance.now(); };

export const canvas = document.getElementById('stage');
export let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  // Without a graphics card the scene would crawl and freeze the page: those visitors get the plain version, with every text
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  if (info && /swiftshader|llvmpipe|softpipe|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) throw new Error('No graphics card: plain version');
} catch (e) {
  document.body.classList.add('nogl');
  throw e;
}
renderer.debug.checkShaderErrors = DEV && Q.has('nivel'); // checking makes the page wait for the graphics card
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

/* ---------- shaders ---------- */
export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
${LITE ? 'float fbm(vec3 p){return .66*n3(p)+.31*n3(p*2.03+7.1);}' : 'float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}'}`;

/** Adds GLSL to a built-in material: colour, roughness, relief and emission from the local position. */
export function patch(mat, { uniforms = {}, pars = '', color = '', rough = '', normal = '', emis = '', vpars = '', vert = '' }) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    const U = Object.entries(uniforms).map(([k, u]) => `uniform ${u.value.isTexture ? 'sampler2D' : u.value.isVector2 ? 'vec2' : u.value.isVector3 || u.value.isColor ? 'vec3' : 'float'} ${k};`).join('\n');
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;varying vec2 vQ;\n${U}\n${vpars}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=position;vQ=vec2(uv);\n${vert}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;varying vec2 vQ;\n${U}\n${NOISE}
      vec3 bump(vec3 N,float h,float k){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec3 r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-k*g);}\n${pars}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${color}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${emis}`);
  };
  mat.defines = { ...mat.defines, USE_UV: '' };
  mat.customProgramCacheKey = () => color + rough + normal + emis + vert + pars;
  return mat;
}
export const phys = (o) => new THREE.MeshPhysicalMaterial(o);
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const mesh = (g, m, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o; };
export const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.paint = (f = draw) => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); f(g, w, h); t.needsUpdate = true; };
  t.paint(); return t;
};

/* ---------- geometry ---------- */
const DET = LITE ? 0.62 : 1;
const sg = (n, min = 6) => Math.max(min, Math.round(n * DET));
export const box = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, LITE || Math.max(w, h, d) < 0.6 || r < 0.015 ? 1 : 2, Math.min(r, w * 0.49, h * 0.49, d * 0.49)).translate(0, h / 2, 0);
export const raw = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
export const lathe = (p, s = 28) => new THREE.LatheGeometry(p.map((a) => new V2(...a)), s > 8 ? sg(s, 10) : s);
export const cyl = (r, h, r2 = r, b = 0.008, n = 24) => lathe([[0, 0], [r - b, 0], [r - b * 0.3, b * 0.3], [r, b], [r, b * 1.6], [r2, h - b * 1.6], [r2, h - b], [Math.max(0, r2 - b * 0.3), h - b * 0.3], [Math.max(0, r2 - b), h], [0, h]], n);
export const ball = (r, s = 18) => new THREE.SphereGeometry(r, sg(s, 7), Math.ceil(sg(s, 7) * 0.7));
export const torus = (R, r, arc = TAU, s = 40, rs = 10) => new THREE.TorusGeometry(R, r, sg(rs), sg(s, 10), arc);
export const tube = (pts, r, s = 30, rs = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((a) => new V3(...a)), closed), sg(s), r, sg(rs, 5), closed);
export const rod = (a, b, r, s = 8) => {
  const A = new V3(...a), B = new V3(...b), L = A.distanceTo(B);
  // Thin bars need no rounded ends
  return (r < 0.015 ? new THREE.CylinderGeometry(r, r, L + r, 5, 1, true) : new THREE.CapsuleGeometry(r, L, 3, sg(s, 5))).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize())).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
};
export const rrect = (w, h, r) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.moveTo(0, -h / 2); s.absarc(x, -y, r, -PI / 2, 0); s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); return s; };
export const extrude = (s, d, b = 0.012, cs = 12) => new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - b * 2), bevelSize: b, bevelThickness: b, bevelSegments: LITE ? 2 : 3, curveSegments: sg(cs, 4) }).translate(0, 0, b);
/** Arched doorway standing on the floor: h is where the round top starts. */
export const arch = (w, h, d, b = 0.008) => { const s = new THREE.Shape(), r = w / 2 - b; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h); s.absarc(0, h, r, 0, PI); s.closePath(); return extrude(s, d, b, 24); };
export const slab = (w, h, r, d, b = 0.012, cs = 12) => extrude(rrect(w - b * 2, h - b * 2, Math.max(0.002, r - b)), d, b, cs);

/** Kinds of surface the world shader knows how to draw. */
export const K = { plain: 0, stone: 1, paint: 2, wood: 3, zinc: 4, cobble: 5, tiles: 6, metro: 7, wicker: 8, asphalt: 9, slate: 10, leaf: 11, basket: 12 };
/** Gathers hundreds of pieces into one mesh. o: rx ry rz s | r roughness, m metal, g glow, k kind */
export class Kit {
  constructor() { this.g = []; this.st = [new M4()]; }
  push(x, y, z, ry = 0, s = 1) { this.st.push(new M4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), Array.isArray(s) ? new V3(...s) : new V3(s, s, s)).premultiply(this.st.at(-1))); return this; }
  pop() { this.st.pop(); return this; }
  add(geo, color, x = 0, y = 0, z = 0, o = {}) {
    const s = o.s ?? 1, S = Array.isArray(s) ? s : [s, s, s], c = col(color); if (!o.even) c.multiplyScalar(0.96 + rnd() * 0.08);
    this.g.push([geo, new M4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.o || 'XYZ')), new V3(...S)).premultiply(this.st.at(-1)), c, o]); return this;
  }
  /** Writes every piece straight into the final arrays: nothing is copied twice. */
  mesh(mat, cast = true) {
    let nv = 0, ni = 0; for (const [g] of this.g) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 3), A = new Float32Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new THREE.Matrix3(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let v = 0, w = 0;
    for (const [g, m, c, o] of this.g) {
      const p = g.attributes.position.array, q = g.attributes.normal.array, t = g.attributes.uv?.array, n = p.length / 3, e = m.elements, f = nm.getNormalMatrix(m).elements, r = o.r ?? 0.6, k = o.m ?? 0, l = o.g ?? 0, kind = o.k ?? 0;
      if (g.index) { const x = g.index.array; for (let i = 0; i < x.length; i++) I[w++] = x[i] + v; } else for (let i = 0; i < n; i++) I[w++] = v + i;
      for (let i = 0, a = v * 3, b = v * 4; i < n; i++, a += 3, b += 4) {
        const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], X = (P[a] = e[0] * x + e[4] * y + e[8] * z + e[12]), Y = (P[a + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]), Z = (P[a + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]);
        if (X < lo[0]) lo[0] = X; if (X > hi[0]) hi[0] = X; if (Y < lo[1]) lo[1] = Y; if (Y > hi[1]) hi[1] = Y; if (Z < lo[2]) lo[2] = Z; if (Z > hi[2]) hi[2] = Z;
        const nx = q[i * 3], ny = q[i * 3 + 1], nz = q[i * 3 + 2], u = f[0] * nx + f[3] * ny + f[6] * nz, h = f[1] * nx + f[4] * ny + f[7] * nz, j = f[2] * nx + f[5] * ny + f[8] * nz, d = 1 / (Math.sqrt(u * u + h * h + j * j) || 1); N[a] = u * d; N[a + 1] = h * d; N[a + 2] = j * d;
        C[a] = c.r; C[a + 1] = c.g; C[a + 2] = c.b; A[b] = r; A[b + 1] = k; A[b + 2] = l; A[b + 3] = kind;
      }
      if (t) U.set(t, v * 2); v += n;
    }
    const g = new THREE.BufferGeometry(); for (const [name, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3], ['aM', A, 4]]) g.setAttribute(name, new THREE.BufferAttribute(a, s)); g.setIndex(new THREE.BufferAttribute(I, 1));
    g.boundingSphere = new THREE.Sphere(new V3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
    const o = new THREE.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = true; this.g = []; return o;
  }
}

/* ---------- image: contact shadows, depth of field, glow and grain ---------- */
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, uniforms, fragmentShader });
const aoM = sm({ tZ: { value: null }, px: { value: new V2() }, iP: { value: new M4() }, P: { value: new M4() }, rad: { value: 0.42 } }, `
 varying vec2 v;uniform sampler2D tZ;uniform vec2 px;uniform mat4 iP,P;uniform float rad;
 vec3 at(vec2 u){u=(floor(u/px+.01)+.5)*px;vec4 p=iP*vec4(u*2.-1.,texture2D(tZ,u).x*2.-1.,1.);return p.xyz/p.w;}
 void main(){float z=texture2D(tZ,v).x;if(z>=.99999){gl_FragColor=vec4(1.);return;}
  vec3 p=at(v);vec3 a=at(v+vec2(px.x,0.))-p,b=p-at(v-vec2(px.x,0.)),c=at(v+vec2(0.,px.y))-p,d=p-at(v-vec2(0.,px.y));
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),R=rad*P[1][1]/(-p.z)*.5,o=0.;R=clamp(R,px.y*4.,.18);
  const int N=${LITE ? 7 : 12};for(int i=0;i<N;i++){float t=(float(i)+j)/float(N),e=float(i)*2.39996+j*6.2832;vec2 u=v+vec2(cos(e),sin(e)*px.y/px.x)*R*t*vec2(px.x/px.y,px.x/px.y);
   vec3 q=at(u)-p;float l=dot(q,q);o+=max(0.,dot(q,n)-.012-.0015*(-p.z))/(l+.012)*max(0.,1.-l/(rad*rad*2.2));}
  gl_FragColor=vec4(clamp(1.-o*${LITE ? '.13' : '.085'}*rad*2.,0.,1.));}`);
const dofM = sm({ tC: { value: null }, tZ: { value: null }, tA: { value: null }, px: { value: new V2() }, n: { value: 0.1 }, f: { value: 120 }, foc: { value: 8 }, ap: { value: 1 }, mx: { value: 16 }, stp: { value: 1.25 }, ao: { value: 1 } }, `
 varying vec2 v;uniform sampler2D tC,tZ,tA;uniform vec2 px;uniform float n,f,foc,ap,mx,stp,ao;
 float lin(vec2 u){float d=texture2D(tZ,u).x*2.-1.;return 2.*n*f/(f+n-d*(f-n));}
 float coc(float z){return min(abs(1./foc-1./z)*foc*ap*mx*1.35,mx);}
 void main(){float cz=lin(v),cs=coc(cz);vec3 c=min(texture2D(tC,v).rgb,vec3(12.));float tot=1.,r=stp;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.8;
  for(float a=j;r<mx;a+=2.39996323){vec2 u=v+vec2(cos(a),sin(a))*px*r;vec3 s=min(texture2D(tC,u).rgb,vec3(12.));float z=lin(u),k=coc(z);if(z>cz)k=clamp(k,0.,cs*2.);float m=smoothstep(r-.5,r+.5,k);c+=mix(c/tot,s,m);tot+=1.;r+=stp/r;}
  c/=tot;
  if(ao>0.){float A=0.,W=0.;for(int x=-2;x<=1;x++)for(int y=-2;y<=1;y++){vec2 u=v+(vec2(float(x),float(y))+.5)*px*2.;float w=1./(1e-3+abs(lin(u)-cz)/cz*30.+.06);A+=w*texture2D(tA,u).r;W+=w;}A=mix(1.,A/W,ao);
   vec3 k=mix(vec3(.36,.13,.10),vec3(1.),A);c*=mix(k,vec3(1.),smoothstep(1.2,4.,dot(c,vec3(.333))));}
  gl_FragColor=vec4(c,1.);}`);
export const finM = sm({ tC: { value: null }, tm: { value: 0 }, asp: { value: 1 }, gl: { value: 0.55 }, px: { value: new V2() }, ex: { value: 1.08 }, fade: { value: 0 }, fc: { value: col('#ffe3cf') } }, `
 varying vec2 v;uniform sampler2D tC;uniform float tm,asp,gl,ex,fade;uniform vec2 px;uniform vec3 fc;
 vec3 neutral(vec3 c){float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float dd=1.-s;float np=1.-dd*dd/(p+dd-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
 vec3 glow(vec2 u){vec3 s=vec3(0.);for(int l=3;l<7;l++){float L=float(l),k=exp2(L);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*px*k;s+=max(textureLod(tC,u+o,L).rgb-.92,0.);}}return s/16.;}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tm)*43758.5453);}
 vec3 T(vec2 u){return textureLod(tC,u,0.).rgb;}
 float L(vec3 c){c=c/(1.+c);return dot(c,vec3(.299,.587,.114));}
 vec3 aa(vec2 u){vec3 m=T(u);float M=L(m),a=L(T(u+px*vec2(-1.,-1.))),b=L(T(u+px*vec2(1.,-1.))),c=L(T(u+px*vec2(-1.,1.))),d=L(T(u+px));float mn=min(M,min(min(a,b),min(c,d))),mx=max(M,max(max(a,b),max(c,d)));if(mx-mn<.018)return m;
  vec2 D=vec2((c+d)-(a+b),(a+c)-(b+d));float s=1./(min(abs(D.x),abs(D.y))+max((a+b+c+d)*.03,.006));D=clamp(D*s,-8.,8.)*px;vec3 A=.5*(T(u-D/6.)+T(u+D/6.)),B=A*.5+.25*(T(u-D*.5)+T(u+D*.5));float l=L(B);return(l<mn||l>mx)?A:B;}
 void main(){vec3 c=aa(v);c+=glow(v)*gl;vec2 q=(v-.5)*vec2(min(asp,1.6),1.);c*=1.-.2*smoothstep(.45,1.15,length(q));c=neutral(c*ex);{float l=dot(c,vec3(.2627,.678,.0593));c=max(mix(vec3(l),c,1.03),0.);c*=mix(.9,1.03,smoothstep(.0,.42,l));}c=mix(c,fc,fade);
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)*.018;gl_FragColor=vec4(c,1.);}`);

/* Quality steps. What shows least goes first: blur, then shadows, sharpness last.
   d sharpness, mx blur size, st blur step, sh shadow map, ao contact shadows, aa edge samples */
const LEVELS = LITE ? [
  { d: 1.5, mx: 0.6, st: 2.4, sh: 1024, ao: 1, aa: 2 }, { d: 1.5, mx: 0.4, st: 2.8, sh: 1024, ao: 0, aa: 2 }, { d: 1.5, mx: 0, st: 3, sh: 1024, ao: 0, aa: 2 },
  { d: 1.25, mx: 0, st: 3, sh: 768, ao: 0, aa: 2 }, { d: 1, mx: 0, st: 3, sh: 512, ao: 0, aa: 0 }] : [
  { d: 1.4, mx: 1, st: 1.5, sh: 2048, ao: 1, aa: 4 }, { d: 1.3, mx: 0.75, st: 2.4, sh: 2048, ao: 1, aa: 4 }, { d: 1.25, mx: 0.45, st: 2.8, sh: 1024, ao: 1, aa: 4 },
  { d: 1.15, mx: 0, st: 3, sh: 1024, ao: 0, aa: 4 }, { d: 1, mx: 0, st: 3, sh: 1024, ao: 0, aa: 0 }];
export const view = { W: 1, H: 1, level: DEV && Q.has('nivel') ? Math.min(LEVELS.length - 1, +Q.get('nivel')) : 0, levels: LEVELS.length };
export const shadowLights = [];
let rtS, rtD, rtA;
export function resize() {
  const l = LEVELS[view.level]; view.W = innerWidth; view.H = canvas.clientHeight || innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, l.d), w = Math.round(view.W * dpr), h = Math.round(view.H * dpr);
  renderer.setPixelRatio(dpr); renderer.setSize(view.W, view.H, false);
  rtS?.dispose(); rtS?.depthTexture?.dispose(); rtD?.dispose(); rtA?.dispose();
  rtS = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: l.aa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
  rtD = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
  rtA = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { depthBuffer: false });
  dofM.uniforms.tC.value = rtS.texture; dofM.uniforms.tZ.value = aoM.uniforms.tZ.value = rtS.depthTexture; dofM.uniforms.tA.value = rtA.texture;
  dofM.uniforms.px.value.set(1 / w, 1 / h); aoM.uniforms.px.value.set(1 / w, 1 / h); finM.uniforms.px.value.set(1 / w, 1 / h);
  dofM.uniforms.mx.value = cl(Math.round(view.H * dpr) / 64, 9, 24) * l.mx; dofM.uniforms.stp.value = l.st; dofM.uniforms.ao.value = l.ao;
  finM.uniforms.tC.value = rtD.texture; finM.uniforms.asp.value = view.W / view.H; camera.aspect = view.W / view.H;
}
export function setLevel(n) {
  view.level = n;
  for (const s of shadowLights) { s.shadow.map?.dispose(); s.shadow.map = null; s.shadow.mapSize.setScalar(LEVELS[n].sh); s.shadow.needsUpdate = true; }
  resize();
}
/* On phones the browser bar comes and goes while scrolling: the canvas keeps the tall size */
addEventListener('resize', () => { if (innerWidth !== view.W || Math.abs(canvas.clientHeight - view.H) > 1) resize(); });
export const shadowSize = () => LEVELS[view.level].sh;
const pass = (m, rt) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(qs, qc); };
export function draw(t, focus, aperture) {
  renderer.setRenderTarget(rtS); renderer.render(scene, camera);
  if (dofM.uniforms.ao.value) { aoM.uniforms.iP.value.copy(camera.projectionMatrixInverse); aoM.uniforms.P.value.copy(camera.projectionMatrix); pass(aoM, rtA); }
  dofM.uniforms.foc.value = focus; dofM.uniforms.ap.value = aperture; dofM.uniforms.n.value = camera.near; dofM.uniforms.f.value = camera.far; pass(dofM, rtD);
  finM.uniforms.tm.value = reduce ? 0 : t % 7; pass(finM, null);
}
