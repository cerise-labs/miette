// Miette and Gustave: baked bodies plus everything that moves.
import { THREE, V3, V2, PI, TAU, cl, mix, ss, patch, phys, std, mesh, lin, lathe, slab, canvasTex, LITE, ball, torus } from './core.js';
import { croissantMat, crustMat } from './bread.js';

const wool = (c, sheen = '#ffd9e2') => patch(phys({ color: c, roughness: 0.92, sheen: LITE ? 0 : 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color(sheen).multiplyScalar(0.35) }), {
  color: 'float w=fbm(vO*110.)*.7+n3(vO*38.)*.3;diffuseColor.rgb*=.8+.4*w;', normal: 'normal=bump(normal,w,.0034);' });
/** Hand-knitted wool: columns of little V stitches. */
const knit = (c, sheen, sx, sy) => { const m = patch(phys({ color: c, roughness: 0.95, sheen: LITE ? 0 : 0.7, sheenRoughness: 0.55, sheenColor: new THREE.Color(sheen).multiplyScalar(0.35), side: THREE.DoubleSide }), { uniforms: { uS: { value: new V2(sx, sy) } },
  color: 'vec2 q=vQ*uS;float cx=fract(q.y)-.5,ry=fract(q.x+abs(cx)*.95),fw=clamp(1.4-length(fwidth(q))*2.2,0.,1.);float st=smoothstep(0.,.3,ry)*smoothstep(1.,.7,ry)*smoothstep(.5,.36,abs(cx))*smoothstep(0.,.1,abs(cx));st=mix(.62,st,fw);float fz=fbm(vO*95.);diffuseColor.rgb*=(.5+.62*st)*(.86+.3*fz);', normal: 'normal=bump(normal,st*fw+fz*.35,.0075);' }); m.customProgramCacheKey = () => 'knit'; return m; };
/** Loose ends along the last row of a scarf. */
function fringe(o, mat, n, len, r) {
  const g = o.geometry, p = g.attributes.position, uv = g.attributes.uv, hi = 1 - 1e-3, end = [], prev = []; let near = 0; for (let i = 0; i < p.count; i++) if (uv.getX(i) < hi) near = Math.max(near, uv.getX(i));
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = [uv.getY(i), new V3().fromBufferAttribute(p, i)]; if (u >= hi) end.push(v); else if (u > near - 1e-3) prev.push(v); }
  const at = (rows, v) => { const a = rows.filter((q) => Math.abs(q[0] - v) < 0.09), s = new V3(); a.forEach((q) => s.add(q[1])); return s.multiplyScalar(1 / Math.max(1, a.length)); }, geo = new THREE.CapsuleGeometry(r, len, 2, 6).translate(0, -len / 2, 0); geo.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2).fill(1), 2));
  for (let i = 0; i < n; i++) { const v = 0.06 + (0.88 * i) / (n - 1), a = at(end, v), d = a.clone().sub(at(prev, v)).normalize(), m = mesh(geo, mat); m.position.copy(a); m.quaternion.setFromUnitVectors(new V3(0, -1, 0), d); m.rotateZ(0.16 * Math.sin(i * 2.4)); m.scale.y = 0.85 + 0.25 * ((i * 0.618) % 1); o.add(m); }
}
const FXV = { vpars: 'attribute vec2 aFx;varying vec2 vFx;', vert: 'vFx=aFx;', pars: 'varying vec2 vFx;' };
const gloss = (c, r = 0.25) => phys({ color: c, roughness: r, clearcoat: LITE ? 0 : 0.8, clearcoatRoughness: 0.15 });

/** Soft beret that sags to one side. */
function beret(R, color, sag = 0.2) {
  const prof = new THREE.SplineCurve([[0, 0.4], [0.3, 0.395], [0.62, 0.34], [0.88, 0.2], [1, 0.04], [0.93, -0.08], [0.76, -0.12], [0.62, -0.13], [0.55, -0.15], [0.48, -0.13]].map((a) => new V2(...a)));
  const g = new THREE.PlaneGeometry(1, 1, 64, 40), p = g.attributes.position, uv = g.attributes.uv, v = new V2();
  for (let i = 0; i < p.count; i++) {
    const a = uv.getX(i) * TAU, t = 1 - uv.getY(i); prof.getPoint(t, v);
    const fold = 1 + (0.025 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 7)) * cl(v.x * 1.5 - 0.4), up = cl((v.y + 0.15) / 0.5);
    p.setXYZ(i, (v.x * Math.cos(a) * fold + sag * up * 0.8) * R, (v.y * (1 + 0.16 * Math.cos(a) * -1) - sag * Math.max(0, Math.cos(a)) * v.x * 0.55) * R, v.x * Math.sin(a) * fold * R);
  }
  g.computeVertexNormals(); const n = g.attributes.normal;
  for (let j = 0; j <= 40; j++) { const a = j * 65, b = a + 64, q = new V3().fromBufferAttribute(n, a).add(new V3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); }
  const m = wool(color, color); m.side = THREE.DoubleSide; const o = new THREE.Group(); o.add(mesh(g, m));
  const st = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.36, 0], [0, 0.48, 0], [-0.05, 0.6, 0.02], [-0.14, 0.66, 0.03]].map((a) => new V3(a[0] * R + sag * 0.7 * R, a[1] * R, a[2] * R))), 14, 0.055 * R, 8); o.add(mesh(st, m));
  const tip = mesh(ball(0.066 * R, 12), m); tip.position.set(-0.14 * R + sag * 0.7 * R, 0.66 * R, 0.03 * R); o.add(tip); return o;
}

/** Arm or leg: a bendy tube redrawn between two points. */
export class Limb {
  constructor(r, mat, bend = new V3(0, -0.12, 0.05), r2 = r) {
    this.n = 16; this.k = 10; this.r = r; this.r2 = r2; this.bend = bend; const c = (this.n + 1) * (this.k + 1), idx = [];
    for (let i = 0; i < this.n; i++) for (let j = 0; j < this.k; j++) { const a = i * (this.k + 1) + j, b = a + this.k + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    this.g = new THREE.BufferGeometry(); this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c * 3), 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(c * 3), 3)); this.g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(c * 2), 2));
    this.g.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(c * 2).fill(1), 2)); this.g.setIndex(idx); this.mesh = mesh(this.g, mat); this.mesh.frustumCulled = false; this.dir = new V3();
    this.c = new V3(); this.s = new V3(); this.u = new V3(); this.m = new V3(); this.p = new V3();
  }
  set(a, b, bend = this.bend) {
    const { c, s, u, m, p, n, k, dir } = this, P = this.g.attributes.position, N = this.g.attributes.normal; m.addVectors(a, b).multiplyScalar(0.5).addScaledVector(bend, 2);
    let q = 0; for (let i = 0; i <= n; i++) {
      const t = i / n, w = 1 - t; c.set(w * w * a.x + 2 * w * t * m.x + t * t * b.x, w * w * a.y + 2 * w * t * m.y + t * t * b.y, w * w * a.z + 2 * w * t * m.z + t * t * b.z);
      dir.set(w * (m.x - a.x) + t * (b.x - m.x), w * (m.y - a.y) + t * (b.y - m.y), w * (m.z - a.z) + t * (b.z - m.z)).normalize();
      s.set(0, 0, 1).cross(dir); if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize(); u.crossVectors(dir, s); const r = mix(this.r, this.r2, t);
      for (let j = 0; j <= k; j++) { const h = (j / k) * TAU, x = Math.cos(h), y = Math.sin(h); p.copy(s).multiplyScalar(x).addScaledVector(u, y); N.setXYZ(q, p.x, p.y, p.z); P.setXYZ(q++, c.x + p.x * r, c.y + p.y * r, c.z + p.z * r); }
    }
    P.needsUpdate = N.needsUpdate = true; return dir;
  }
}
/** Cartoon mitten; the hand points along +y. */
export function mitt(s, mat) {
  const g = new THREE.Group(), add = (r, x, y, z, S = [1, 1, 1]) => { const geo = ball(r * s, 18); geo.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2).fill(1), 2)); const m = mesh(geo, mat); m.position.set(x * s, y * s, z * s); m.scale.set(...S); g.add(m); };
  add(1, 0, 0.5, 0, [1, 1.02, 0.8]); add(0.42, 0.82, 0.62, 0.1, [0.85, 1.25, 0.85]); add(0.4, -0.5, 1.22, 0, [0.95, 1, 1]); add(0.42, 0.02, 1.34, 0, [0.95, 1, 1]); add(0.38, 0.5, 1.2, 0, [0.95, 1, 1]); return g;
}
const Y = new V3(0, 1, 0);
const aim = (o, d, roll = 0) => { o.quaternion.setFromUnitVectors(Y, d); o.rotateY(roll); };

/** Face shared by both: happy eyes, wide open eyes, mouth that talks. */
function face(G, id, group, { ink, blush, mini, miniScale, miniMat, wide }) {
  const dark = gloss(ink, 0.18), F = { eyes: [], open: [], mouth: new THREE.Group() }, put = (n, m, parent = group, cast = false) => { const o = mesh(G[`${id}.${n}`], m, cast, true); o.position.copy(G[`${id}.${n}`].userData.pivot); parent.add(o); return o; };
  F.mouth.position.copy(G[`${id}.lip`].userData.pivot); group.add(F.mouth);
  const lip = mesh(G[`${id}.lip`], dark, false), inside = mesh(G[`${id}.mouth`], std({ color: '#6b1420', roughness: 0.6 }), false), tongue = mesh(G[`${id}.tongue`], gloss('#ee5a63', 0.35), false); F.mouth.add(lip, inside, tongue);
  for (const i of [0, 1]) {
    F.eyes.push(put(`eye${i}`, dark)); const at = G[`${id}.eye${i}`].userData.at, w = new THREE.Group(); w.position.copy(at); const e = mesh(ball(1, 26), dark, false); e.scale.set(wide * 0.82, wide * 1.12, wide * 0.5); w.add(e);
    const hl = mesh(ball(1, 12), new THREE.MeshBasicMaterial({ color: '#fff' }), false, false); hl.scale.setScalar(wide * 0.27); hl.position.set(wide * 0.26, wide * 0.44, wide * 0.42); w.add(hl); w.scale.setScalar(1e-4); group.add(w); F.open.push(w);
    const b = put(`blush${i}`, std({ color: blush, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); const c = mesh(mini, miniMat, false); c.scale.setScalar(miniScale); const bn = b.geometry.attributes.normal, nrm = new V3(); for (let j = 0; j < bn.count; j++) nrm.add(new V3().fromBufferAttribute(bn, j)); nrm.normalize(); c.quaternion.setFromUnitVectors(new V3(0, 0, 1), nrm); c.rotateZ(i ? -0.14 : 0.14); c.scale.set(miniScale, miniScale, miniScale * 0.5); c.position.copy(b.position).addScaledVector(nrm, miniScale * 0.13).add(new V3(0, miniScale * -0.13, 0)); group.add(c);
  }
  /** talk 0..1 opens the mouth, wide 0..1 swaps happy arcs for round eyes */
  F.set = (talk, wd = 0) => { F.mouth.scale.set(mix(1, 0.9, talk), mix(1, 0.62, talk), 1); F.eyes.forEach((e) => { e.visible = wd < 0.5; e.scale.set(1, 1 - wd, 1); }); F.open.forEach((o) => { const k = ss(cl(wd * 2 - 0.6)); o.visible = k > 0.01; o.scale.set(k, k, k); }); };
  return F;
}

/* ---------- props ---------- */
export function macaron(c = '#f58aa6') {
  const g = new THREE.Group(), sh = patch(phys({ color: c, roughness: 0.5, clearcoat: LITE ? 0 : 0.25, clearcoatRoughness: 0.5 }), { color: 'diffuseColor.rgb*=.92+.16*fbm(vO*30.);' });
  const top = lathe([[0, 0], [0.98, 0], [1.05, 0.02], [1.04, 0.07], [0.98, 0.1], [0.95, 0.2], [0.75, 0.38], [0.4, 0.48], [0, 0.5]], 40);
  const a = mesh(top, sh), b = mesh(top, sh), f = mesh(lathe([[0, -0.12], [0.9, -0.12], [0.98, -0.06], [0.98, 0.06], [0.9, 0.12], [0, 0.12]], 36), std({ color: '#fff0dc', roughness: 0.7 })); a.position.y = 0.11; b.position.y = -0.11; b.rotation.x = PI; g.add(a, b, f); return g;
}
export function latte() {
  const g = new THREE.Group(), glaze = phys({ color: '#fff3e2', roughness: 0.22, clearcoat: LITE ? 0 : 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  g.add(mesh(lathe([[0, 0.03], [0.4, 0.03], [0.44, 0], [0.5, 0.02], [0.72, 0.24], [0.86, 0.6], [0.92, 0.98], [0.9, 1.02], [0.85, 1], [0.8, 0.62], [0.66, 0.3], [0, 0.2]], 48), glaze));
  const h = mesh(torus(0.26, 0.075, PI * 1.25, 30), glaze); h.position.set(0.95, 0.58, 0); h.rotation.z = -PI * 0.62; g.add(h);
  const t = canvasTex(256, 256, (c) => { const r = c.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, '#b87538'); r.addColorStop(1, '#8a4a1c'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff0d8'; c.beginPath(); c.moveTo(128, 205); c.bezierCurveTo(20, 130, 60, 50, 128, 95); c.bezierCurveTo(196, 50, 236, 130, 128, 205); c.fill(); });
  const s = mesh(new THREE.CircleGeometry(0.88, 40).rotateX(-PI / 2), std({ map: t, roughness: 0.35 }), false); s.position.y = 0.9; g.add(s); return g;
}
function flag() {
  const g = new THREE.Group(), pole = mesh(lathe([[0, 0], [0.011, 0], [0.011, 0.56], [0, 0.56]], 10), gloss('#c98a3c', 0.4)), knob = mesh(ball(0.021, 12), phys({ color: '#e8b24a', roughness: 0.3, metalness: 0.6 })); pole.position.y = -0.13; knob.position.y = 0.44; g.add(pole, knob);
  const W = 0.34, H = 0.22, geo = new THREE.PlaneGeometry(W, H, 24, 8).translate(W / 2 + 0.01, 0.3, 0), base = geo.attributes.position.array.slice();
  const m = patch(std({ roughness: 0.75, side: THREE.DoubleSide }), { color: `diffuseColor.rgb=vQ.x<.3333?${lin('#2c4fa3')}:vQ.x<.6667?${lin('#fff8ee')}:${lin('#e0303c')};diffuseColor.rgb*=.94+.1*n3(vec3(vQ*vec2(90.,60.),1.));` });
  const c = mesh(geo, m); g.add(c);
  g.tick = (t, wind = 1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], u = x / W; p.setXYZ(i, x * (1 - 0.05 * u), base[i * 3 + 1] - 0.03 * u * u + 0.012 * u * Math.sin(t * 4 - u * 5), 0.045 * wind * u * Math.sin(t * 5.2 - u * 6)); } p.needsUpdate = true; geo.computeVertexNormals(); }; g.tick(0); return g;
}
/** Phone with a painted screen (canvas set by main.js). */
export function phone(tex) {
  const g = new THREE.Group(), W = 0.185, H = 0.4, D = 0.024, b = mesh(slab(W, H, 0.032, D, 0.006, 10), phys({ color: '#f3a9b6', roughness: 0.28, metalness: 0.25, clearcoat: LITE ? 0 : 0.8 })); b.position.z = -D / 2; g.add(b);
  const s = new THREE.Shape(), w = W / 2 - 0.007, h = H / 2 - 0.007, r = 0.026; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, PI / 2, PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, PI, PI * 1.5);
  const sg = new THREE.ShapeGeometry(s, 10), p = sg.attributes.position, u = sg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (w * 2) + 0.5, p.getY(i) / (h * 2) + 0.5);
  const scr = mesh(sg, std({ color: '#111', roughness: 0.2, emissive: '#fff', emissiveMap: tex, emissiveIntensity: 1 }), false, false); scr.position.z = D / 2 + 0.0012; g.add(scr); g.screen = scr; return g;
}

export const mietteSkin = () => patch(phys({ color: '#6a3a2b', roughness: 0.5, clearcoat: LITE ? 0 : 0.3 }), { color: 'diffuseColor.rgb*=.9+.2*fbm(vO*20.);' });

/* ---------- Miette ---------- */
export class Miette {
  constructor(G) {
    const root = (this.root = new THREE.Group()), body = (this.body = new THREE.Group()); root.add(body); this.G = G;
    const dough = croissantMat({ light: '#ffdc84', mid: '#f0a02e', dark: '#b85818', scale: 1 }), skin = mietteSkin();
    body.add(mesh(G['miette.body'], dough));
    const ging = patch(phys({ roughness: 0.85, sheen: LITE ? 0 : 0.5, sheenColor: '#ffc2d2', sheenRoughness: 0.6, side: THREE.DoubleSide }), { uniforms: { uS: { value: new V2(1, 1) } }, ...FXV,
      color: `vec2 q=vQ*uS;vec2 e=fwidth(q)+.02;vec2 a=smoothstep(.5-e,.5+e,abs(fract(q)*2.-1.));float w=n3(vec3(vQ*uS*22.,2.));vec3 k=mix(${lin('#fff3e4')},${lin('#f06a90')},(a.x+a.y)*.5);k*=.9+.16*w;diffuseColor.rgb=k*mix(vec3(.5,.28,.3),vec3(1.),smoothstep(.1,.8,vFx.x));`, normal: 'normal=bump(normal,w,.0012);' });
    const cloth = (n, sx, sy) => { const m = ging.clone(); m.onBeforeCompile = ging.onBeforeCompile; const u = { value: new V2(sx, sy) }, f = ging.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); s.uniforms.uS = u; }; m.customProgramCacheKey = ging.customProgramCacheKey; m.defines = { ...ging.defines }; const o = mesh(G[`miette.${n}`], m); o.position.copy(G[`miette.${n}`].userData.pivot); body.add(o); return o; };
    cloth('scarf', 24, 1.5); cloth('knot', 1.5, 2.5); this.tails = [cloth('tail0', 3.6, 1.5), cloth('tail1', 2.8, 1.5)];
    this.face = face(G, 'miette', body, { ink: '#2a0f0c', blush: '#ff9f8c', mini: G.croissantLite, miniScale: 0.082, miniMat: croissantMat({ light: '#ffb35c', mid: '#ee7f2c', dark: '#b4501a', scale: 0.35, coat: 0.2 }), wide: 0.042 });
    this.beret = beret(0.27, '#ee7096', 0.24); this.beret.position.set(-0.115, 0.83, 0.02); this.beret.rotation.set(-0.06, 0.1, 0.34); body.add(this.beret);
    this.arms = [-1, 1].map(() => { const l = new Limb(0.021, skin); body.add(l.mesh); return l; }); this.hands = [0, 1].map(() => { const h = mitt(0.05, skin); body.add(h); return h; });
    this.legs = [-1, 1].map(() => { const l = new Limb(0.027, skin, new V3(0, 0.02, 0.05)); root.add(l.mesh); return l; });
    this.shoes = [0, 1].map(() => { const s = mesh(ball(0.07, 20), skin); s.scale.set(0.82, 0.68, 1.35); root.add(s); return s; });
    this.shoulder = [new V3(-0.33, 0.25, 0.0), new V3(0.31, 0.27, 0.0)]; this.h = [new V3(-0.62, 0.42, 0.2), new V3(0.64, 0.5, 0.2)]; this.roll = [0, 0]; this.a = new V3(); this.b = new V3();
  }
  /** h: hand targets (body space). lean, hop, talk, wide in 0..1 */
  pose(t, { talk = 0, wide = 0, hop = 0, lean = 0, bow = 0 } = {}) {
    const br = Math.sin(t * 2.1) * 0.008; this.body.position.set(0, 0.4 + hop + br, 0); this.body.rotation.set(bow, 0, -0.08 + lean + 0.015 * Math.sin(t * 1.3)); this.face.set(talk, wide);
    this.arms.forEach((l, i) => { const s = i ? 1 : -1, d = l.set(this.shoulder[i], this.h[i], this.a.set(s * 0.05, -0.06, 0.03)); this.hands[i].position.copy(this.h[i]); aim(this.hands[i], d, this.roll[i]); });
    this.legs.forEach((l, i) => { const s = i ? 1 : -1; this.a.set(s * 0.14, 0.04, 0).applyEuler(this.body.rotation).add(this.body.position); this.b.set(s * 0.17, 0.05 + Math.max(0, hop * 0.6), 0.02); l.set(this.a, this.b); this.shoes[i].position.set(this.b.x + s * 0.012, this.b.y - 0.006, 0.055); this.shoes[i].rotation.set(hop * 1.5, s * 0.2, 0); });
    this.tails.forEach((o, i) => o.rotation.set(0.06 * Math.sin(t * 1.9 + i), 0, 0.05 * Math.sin(t * 1.5 + i * 2) - lean * 0.6)); this.beret.rotation.z = 0.34 + 0.02 * Math.sin(t * 1.3 + 1);
  }
}

/* ---------- Gustave ---------- */
export class Gustave {
  constructor(G, screen) {
    const root = (this.root = new THREE.Group()), body = (this.body = new THREE.Group()); root.add(body);
    const tone = { light: '#ffcb6c', mid: '#e99c37', dark: '#b05a1b' }, crust = crustMat({ ...tone, leaves: 0.55 }), arm = crustMat({ ...tone, flour: 0.2, leaves: 0.35 }), wrap = (n, sx, sy) => { const o = mesh(G[`gustave.${n}`], knit('#dc2a3c', '#ff7a80', sx, sy)); body.add(o); return o; }, yarn = wool('#dc2a3c', '#ff7a80');
    body.add(mesh(G['gustave.body'] || G['gustave.bodyLite'], crust)); wrap('scarf', 64, 19); wrap('knot', 7, 14);
    this.tails = [0, 1].map((i) => { const o = wrap(`tail${i}`, 17, 7); o.position.copy(G[`gustave.tail${i}`].userData.pivot); fringe(o, yarn, LITE ? 5 : 7, 0.05, 0.0075); return o; });
    this.face = face(G, 'gustave', body, { ink: '#2a0f0c', blush: '#ffab84', mini: G.croissantLite, miniScale: 0.064, miniMat: croissantMat({ light: '#ffb35c', mid: '#ee7f2c', dark: '#b4501a', scale: 0.35, coat: 0.2 }), wide: 0.036 });
    this.beret = beret(0.315, '#4a393d', 0.22); this.beret.position.set(-0.03, 1.872, 0); this.beret.rotation.set(-0.05, 0, 0.2); body.add(this.beret);
    this.arms = [0, 1].map(() => { const l = new Limb(0.042, arm, undefined, 0.036); body.add(l.mesh); return l; }); this.hands = [0, 1].map(() => { const h = mitt(0.066, arm); body.add(h); return h; });
    this.shoulder = [new V3(-0.24, 1.0, 0.1), new V3(0.24, 1.0, 0.1)]; this.h = [new V3(-0.62, 1.12, 0.22), new V3(0.6, 1.2, 0.25)]; this.roll = [0, 0]; this.a = new V3(); this.phoneAt = new V3(0.01, 0.16, 0.075); this.phoneRot = new THREE.Euler(-0.12, -0.25, -0.06);
    this.flag = flag(); this.phone = phone(screen); this.latte = latte(); this.latte.scale.setScalar(0.12); body.add(this.flag, this.phone, this.latte);
  }
  /** walk: phase in steps; amount 0..1 */
  pose(t, { walk = 0, amount = 0, talk = 0, wide = 0, lean = 0, bow = 0, hop = 0, wind = 1, hold = 'phone', flag = true, cup = 1 } = {}) {
    const w = Math.sin(walk * PI), up = Math.abs(w); this.body.position.set(0, amount * up * 0.07 + hop, 0); const br = Math.sin(t * 1.9) * 0.006;
    this.body.rotation.set(bow, amount * 0.16 * w, amount * 0.085 * w + lean + 0.008 * Math.sin(t * 1.2)); this.body.scale.set(1 - br, 1 + br, 1 - br); this.face.set(talk, wide);
    this.arms.forEach((l, i) => { const s = i ? 1 : -1, d = l.set(this.shoulder[i], this.h[i], this.a.set(s * 0.05, -0.08, 0.05)); this.hands[i].position.copy(this.h[i]); aim(this.hands[i], d, this.roll[i]); });
    this.flag.position.copy(this.h[0]).add(this.a.set(-0.01, 0.03, 0.05)); this.flag.rotation.set(0.05, -0.2, 0.16 + 0.05 * Math.sin(t * 2)); this.flag.tick(t, wind);
    this.phone.visible = hold === 'phone'; this.phone.position.copy(this.h[1]).add(this.phoneAt); this.phone.rotation.copy(this.phoneRot); this.latte.visible = hold === 'latte'; this.flag.visible = flag; this.latte.position.copy(this.h[cup]).add(this.a.set(0.02, 0.09, 0.06)); this.latte.rotation.set(0, -0.5, 0.04 * Math.sin(t * 2));
    this.tails.forEach((o, i) => o.rotation.set(0.08 * Math.sin(t * 2.3 + i) - amount * 0.1, 0, 0.07 * Math.sin(t * 1.7 + i * 2) + amount * 0.1 * w)); this.beret.rotation.z = 0.2 + 0.02 * Math.sin(t * 1.5) - amount * 0.05 * w;
  }
}
