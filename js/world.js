// One material that paints stone, wood, zinc, tiles, cobbles and leaves, plus small shared pieces.
import { THREE, V3, V2, PI, TAU, patch, std, phys, lin, LITE, K, box, raw, lathe, cyl, ball, torus, rod, tube, extrude, rnd, pick } from './core.js';

/** uLit 0..1 switches the lights of this piece of world on, lamp by lamp. */
export function worldMat(uLit) {
  return patch(std({ vertexColors: true, roughness: 0.6 }), {
    uniforms: { uLit },
    vpars: 'attribute vec4 aM;varying vec4 vM;varying vec3 vN3;', vert: 'vM=aM;vN3=normal;', pars: `varying vec4 vM;varying vec3 vN3;
     float ln(float d,float w){float f=fwidth(d)*.7;return 1.-smoothstep(w-f,w+f,abs(d));}
     float fade(vec2 q){vec2 f=fwidth(q);return 1.-smoothstep(.25,.7,max(f.x,f.y));}`,
    color: `float kd=floor(vM.w+.5),hh=0.,rk=vM.x;vec3 an=abs(vN3);vec2 wp=an.y>.6?vO.xz:(an.x>an.z?vO.zy:vO.xy);vec3 cc=diffuseColor.rgb;
     if(kd<.5){cc*=.95+.1*fbm(vO*4.);}
     else if(kd<1.5){float row=floor(wp.y/.46);vec2 b=vec2(wp.x/1.05+.5*mod(row,2.),wp.y/.46);float j=max(ln(fract(b.x+.5)-.5,.007),ln(fract(b.y+.5)-.5,.016))*step(an.y,.6);float g=fbm(vO*7.),g2=fbm(vO*vec3(1.1,.5,1.1)+3.);
      cc*=(.86+.18*g)*(.93+.12*h31(vec3(floor(b),2.)))*(.86+.24*g2);cc=mix(cc,cc*vec3(.72,.62,.58),j*.75);hh=-j*.8+g*.25;}
     else if(kd<2.5){float g=fbm(vec3(wp.x*22.,wp.y*1.4,1.));cc*=.9+.2*g;hh=g*.12;rk+=.12*(g-.5);}
     else if(kd<3.5){vec3 w=vO*vec3(1.6,1.6,1.6);float g=fbm(an.y>.6?vec3(w.x*1.2,vO.z*20.,1.):vec3(w.x*1.2,vO.y*20.,vO.z*6.));cc*=.68+.62*g;hh=g*.3;}
     else if(kd<4.5){float s=ln(fract(wp.x/.55+.5)-.5,.03);float g=fbm(vO*2.5);cc*=.84+.3*g;cc*=1.-.25*s;hh=s;}
     else if(kd<5.5){float ro=vO.z/.17+.35*sin(vO.x*.8);float r=floor(ro);vec2 b=vec2(vO.x/.25+.5*mod(r,2.)+.12*sin(r*3.),ro);vec2 q=fract(b)-.5;float d=length(max(abs(q)-vec2(.34,.3),0.))/.17,fd=fade(b),t=h31(vec3(floor(b),1.));
      float up=1.-smoothstep(.35,1.05,d);cc*=mix(1.,mix(.52,.82+.42*t,up),fd)*(.86+.28*fbm(vO*9.));hh=up*fd*1.7+.3*fbm(vO*22.);rk=mix(.75,.42+.3*t,up);}
     else if(kd<6.5){vec2 b=vO.xz/.42;vec2 c=floor(b),q=fract(b)-.5;float ch=mod(c.x+c.y,2.),fd=fade(b);vec2 a=abs(q);float dm=a.x+a.y,ci=length(q),pet=length(a-vec2(.25))-.15;
      vec3 A=${lin('#fbe9d6')},B=${lin('#e79a92')},C=${lin('#2f6f6c')};vec3 k=mix(A,B,ln(dm-.42,.045)*.9);k=mix(k,ch>.5?C:B,1.-smoothstep(.0,.015+fwidth(pet),pet));k=mix(k,A,1.-smoothstep(.09,.1+fwidth(ci),ci));k=mix(k,ch>.5?B:C,1.-smoothstep(.05,.06+fwidth(ci),ci));
      float g=max(ln(a.x-.5,.012),ln(a.y-.5,.012));k=mix(k,A*.62,g*.8);cc=mix((A*.55+B*.28+C*.17),k,fd)*(.9+.16*fbm(vO*5.));hh=-g*.4;}
     else if(kd<7.5){float r=floor(wp.y/.1);vec2 b=vec2(wp.x/.2+.5*mod(r,2.),wp.y/.1),q=abs(fract(b)-.5);float g=max(smoothstep(.485,.5,q.x),smoothstep(.465,.49,q.y))*fade(b);cc*=.95+.09*h31(vec3(floor(b),4.));cc=mix(cc,cc*.72,g);hh=-g*.5;}
     else if(kd<8.5){vec2 b=vec2(wp.x*34.,wp.y*46.);float w=sin(b.x)*sin(b.y);cc*=.72+.38*smoothstep(-.6,.7,w)+.12*fbm(vO*20.);hh=w*.5;}
     else if(kd<9.5){float r=floor(vO.z/.62);vec2 b=vec2(vO.x/.95+.37*r,vO.z/.62),q=abs(fract(b)-.5);float g=max(ln(q.x-.5,.007),ln(q.y-.5,.011));cc*=(.92+.14*h31(vec3(floor(b),7.)))*(.86+.26*fbm(vO*6.))*(.93+.13*fbm(vO*40.));cc*=1.-.42*g;hh=-g+.2*fbm(vO*40.);}
     else if(kd<10.5){float r=floor(vO.y/.13);vec2 b=vec2(wp.x/.2+.5*mod(r,2.),vO.y/.13);float g=max(ln(abs(fract(b.x)-.5)-.5,.03),ln(fract(b.y)-.04,.07));cc*=(.8+.35*h31(vec3(floor(b),3.)));cc*=1.-.35*g*fade(b);hh=-g*.6;}
     else if(kd>11.5){vec2 b=vec2(vQ.x*46.,vO.y/.025);float r=floor(b.y),fd=fade(b),ov=sin((b.x+mod(r,2.))*3.14159),cy=1.-pow(abs(fract(b.y)-.5)*2.,2.4);float up=cy*(.55+.45*ov);cc*=mix(.8,.34+.92*up,fd)*(.88+.2*h31(vec3(floor(b.x*.5+r*.5),r,5.)))*(.9+.2*fbm(vO*60.));hh=up*fd*1.5;}
     else{float g=fbm(vO*11.);cc*=.62+.8*g;hh=g*1.4;}
     diffuseColor.rgb=cc;`,
    rough: 'roughnessFactor=clamp(rk,.05,1.);', normal: `normal=bump(normal,hh,${LITE ? '.006' : '.008'});`,
    emis: `metalnessFactor=vM.y;{float th=.08+.8*h31(floor(vec3(vO.x*.45,vO.y*.36,3.)));totalEmissiveRadiance+=vColor*vM.z*smoothstep(th*.8,th*.8+.12,uLit);}`,
  });
}
export const glass = (o = {}) => { const m = phys({ color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.13, envMapIntensity: 1.7, depthWrite: false, side: THREE.DoubleSide, ...o }); return m; };
export const gold = { r: 0.28, m: 0.85 };

/** Draws text with the carved letters. align: 'c' centres it. */
export function sign(k, L, text, size, depth, x, y, z, color, o = {}) {
  const track = (o.track ?? 0.06) * size, w = [...text].reduce((s, c) => s + L[c].a * size + track, -track);
  let cx = x - (o.align === 'l' ? 0 : w / 2);
  for (const c of text) {
    const sp = new THREE.ShapePath();
    for (const d of L[c].c) { sp.moveTo(d[0][0] * size, d[0][1] * size); for (const s of d.slice(1)) if (s.length === 2) sp.lineTo(s[0] * size, s[1] * size); else sp.quadraticCurveTo(s[0] * size, s[1] * size, s[2] * size, s[3] * size); }
    const S = sp.toShapes(); if (S.length) k.add(extrude(S, depth, Math.min(0.012, size * 0.028), LITE ? 5 : 8), color, cx, y, z, { ...gold, even: 1, ...o }); cx += L[c].a * size + track;
  }
  return w;
}

/* ---------- foliage ---------- */
const blob = (q, a, b) => {
  const g = new THREE.SphereGeometry(1, a, b), p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 4.1 + q * 2) * Math.sin(v.y * 4.7 + q) * Math.sin(v.z * 4.3 + q * 3) * 0.18 + 0.07 * Math.sin(v.x * 11 + q) * Math.sin(v.z * 12) * Math.sin(v.y * 10); v.multiplyScalar(1 + n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
};
export const blobs = [0, 1, 2].map((q) => blob(q, LITE ? 20 : 34, LITE ? 14 : 24));
/** For flowers and crumbs: small on screen, repeated a lot. */
export const bits = [0, 1, 2].map((q) => blob(q, 11, 8));
export const leaf = { k: K.leaf, r: 0.85 };
export function tree(k, x, z, s = 1, c = '#7fae6a') {
  k.push(x, 0, z, rnd() * 6, s); k.add(tube([[0, 0, 0], [0.03, 1, 0.02], [-0.02, 2, 0], [0.05, 3, 0.03]], 0.09, 14, 9), '#6d4a3a', 0, 0, 0, { k: K.wood, r: 0.9 });
  for (const [X, Y, Z, S, b] of [[0, 3.5, 0, 0.95, 0], [0.7, 3.15, 0.2, 0.66, 1], [-0.65, 3.2, -0.15, 0.7, 2], [0.1, 3.0, 0.62, 0.6, 1], [0.15, 4.2, -0.1, 0.62, 2], [-0.2, 3.1, -0.6, 0.6, 0]]) k.add(blobs[b], c, X, Y, Z, { s: S, ...leaf }); k.pop();
}
/** Clipped box ball in a pot, by the door. */
export function topiary(k, x, z, s = 1, pot = '#f3c4b8') {
  k.push(x, 0, z, 0, s); k.add(lathe([[0, 0], [0.17, 0], [0.18, 0.02], [0.23, 0.36], [0.27, 0.37], [0.27, 0.44], [0.24, 0.45], [0.22, 0.4], [0, 0.4]], 28), pot, 0, 0, 0, { r: 0.7 });
  k.add(cyl(0.022, 0.6), '#6d4a3a', 0, 0.35, 0); k.add(blobs[0], '#5f8f58', 0, 1.02, 0, { s: 0.27, ...leaf }); k.add(blobs[1], '#6b9c60', 0, 0.45, 0, { s: [0.2, 0.09, 0.2], ...leaf }); k.pop();
}
export function flowers(k, x, y, z, w, c = ['#f06a90', '#ff9db4', '#e2435f']) {
  k.add(box(w, 0.13, 0.17, 0.02), '#b96a52', x, y, z, { r: 0.8 }); const n = Math.round(w / 0.07);
  for (let i = 0; i < n; i++) { const X = x - w / 2 + 0.05 + ((w - 0.1) * i) / (n - 1); k.add(bits[i % 3], '#5f8f58', X, y + 0.16, z + (rnd() - 0.5) * 0.05, { s: 0.055 + rnd() * 0.025, ...leaf }); k.add(ball(0.032, 7), pick(c), X + (rnd() - 0.5) * 0.05, y + 0.2 + rnd() * 0.06, z + (rnd() - 0.35) * 0.12, { r: 0.7 }); if (rnd() > 0.45) k.add(ball(0.026, 6), pick(c), X, y + 0.1 - rnd() * 0.08, z + 0.1, { r: 0.7 }); }
}

/** The tower, small: skyline in the haze, landmark on the map. */
export function eiffel(k, x, z, s, c = '#c9a3a0') {
  k.push(x, 0, z, 0.35, s); const w = (y) => 0.36 * Math.exp(-y * 1.35) + 0.012, N = 18;
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < N; i++) { const y = (i / N) * 2.3, Y = ((i + 1) / N) * 2.3; k.add(rod([a * w(y), y, b * w(y)], [a * w(Y), Y, b * w(Y)], 0.026 * (1 - i / N) + 0.008, 5), c); }
  for (let i = 0; i < N; i++) { const y = (i / N) * 2.3, Y = ((i + 1) / N) * 2.3; for (const s of [-1, 1]) for (const d of [-1, 1]) { if (i < 3) continue; k.add(rod([-d * w(y), y, s * w(y)], [d * w(Y), Y, s * w(Y)], 0.007, 4), c); k.add(rod([s * w(y), y, -d * w(y)], [s * w(Y), Y, d * w(Y)], 0.007, 4), c); } }
  k.add(raw(0.68, 0.05, 0.68), c, 0, 0.4, 0); k.add(raw(0.4, 0.05, 0.4), c, 0, 0.82, 0); k.add(raw(0.09, 0.08, 0.09), c, 0, 2.25, 0); k.add(rod([0, 2.3, 0], [0, 2.6, 0], 0.008, 5), c); for (const r of [0, PI / 2, PI, PI * 1.5]) k.add(torus(0.23, 0.016, PI, 24, 6), c, 0.31 * Math.sin(r), 0.1, 0.31 * Math.cos(r), { ry: r }); k.pop();
}
export { V2, TAU, PI, rod, torus, raw };

/** Flour sack: linen gathered by a string, with the miller's two blue stripes. */
let bag = null;
export function sack(k, x, y, z, s = 1, ry = 0) {
  const prof = (h) => { const P = [[0, 0.2], [0.03, 0.27], [0.14, 0.305], [0.32, 0.3], [0.46, 0.25], [0.55, 0.16], [0.59, 0.105], [0.63, 0.14], [0.7, 0.19]]; let i = 0; while (i < P.length - 2 && h > P[i + 1][0]) i++; const t = Math.min(1, (h - P[i][0]) / (P[i + 1][0] - P[i][0])), u = t * t * (3 - 2 * t); return P[i][1] + (P[i + 1][1] - P[i][1]) * u; };
  const shape = (h, a) => { const neck = Math.max(0, 1 - Math.abs(h - 0.6) / 0.2), r = prof(h) * (1 + 0.1 * neck * Math.sin(a * 11) + 0.035 * Math.sin(a * 3 + h * 9) + 0.02 * Math.sin(a * 5 - h * 17)); return [r * Math.cos(a), h + 0.02 * Math.sin(a * 2 + 1) * (h > 0.62 ? 1.6 : h), r * Math.sin(a) * 0.9]; };
  const skin = (h0, h1, nv, out) => { const g = new THREE.PlaneGeometry(1, 1, 44, nv), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = -uv.getX(i) * TAU, h = h0 + (h1 - h0) * uv.getY(i), q = shape(h, a); p.setXYZ(i, q[0] * (1 + out), q[1], q[2] * (1 + out)); } g.computeVertexNormals(); return g; };
  bag ??= { body: skin(0, 0.7, 26, 0), lines: [skin(0.2, 0.225, 1, 0.012), skin(0.245, 0.285, 1, 0.012)], top: lathe([[0.17, 0.665], [0.08, 0.64], [0, 0.63]], 20) };
  k.push(x, y, z, ry, s); k.add(bag.body, '#f1dfc3', 0, 0, 0, { r: 0.97 }); for (const g of bag.lines) k.add(g, '#7f97c4', 0, 0, 0, { r: 0.97 }); k.add(bag.top, '#e2cba8', 0, 0, 0, { r: 0.97 }); k.add(torus(0.112, 0.014, TAU, 24, 6), '#a8763f', 0, 0.592, 0, { rx: PI / 2, r: 0.9, s: [1, 0.92, 1] }); k.pop();
}
