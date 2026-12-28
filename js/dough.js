// Croissant dough: a sheet that folds in three and triangles that roll themselves up.
import { THREE, patch, phys, std, lin, mesh, LITE, PI, TAU } from './core.js';

const buf = (g, n, k, name) => { const a = new THREE.BufferAttribute(new Float32Array(n * k), k); g.setAttribute(name, a); return a; };

/** Sheet of dough along x. L length, W width, th thickness, f1/f2 0..1 fold the right and left thirds over. */
export class Sheet {
  constructor() {
    this.ns = LITE ? 48 : 80; this.nw = LITE ? 8 : 12; const { ns, nw } = this, idx = []; this.rows = [];
    let n = 0; const strip = (kind, a, b) => { const o = n; this.rows.push([kind, a, b, o]); n += (a + 1) * (b + 1); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const p = o + i * (b + 1) + j, q = p + b + 1; if (kind === 'top' || kind === 'back' || kind === 'right') idx.push(p, p + 1, q, q, p + 1, q + 1); else idx.push(p, q, p + 1, q, q + 1, p + 1); } };
    strip('top', ns, nw); strip('bottom', ns, nw); strip('front', ns, 1); strip('back', ns, 1); strip('right', nw, 1); strip('left', nw, 1);
    const g = (this.g = new THREE.BufferGeometry()); this.P = buf(g, n, 3, 'position'); this.N = buf(g, n, 3, 'normal'); this.U = buf(g, n, 2, 'uv'); this.E = buf(g, n, 1, 'aE'); g.setIndex(idx);
    this.layers = { value: 1 };
    this.mesh = mesh(g, patch(phys({ color: '#fff', roughness: 0.62, clearcoat: LITE ? 0 : 0.18, clearcoatRoughness: 0.6, side: THREE.DoubleSide }), {
      uniforms: { uN: this.layers }, vpars: 'attribute float aE;varying float vE;', vert: 'vE=aE;', pars: 'varying float vE;',
      color: `float f1=fbm(vec3(vQ*vec2(9.,6.),1.)),f2=fbm(vec3(vQ*vec2(60.,40.),2.));vec3 k=mix(${lin('#f9e6bd')},${lin('#fff3d8')},smoothstep(.35,.7,f1));k=mix(k,${lin('#ffe08a')},smoothstep(.56,.72,f1)*.35);k*=.92+.14*f2;k=mix(k,${lin('#fffaf0')},smoothstep(.55,.7,f2)*.5);
       float y=vQ.y*uN,w=fwidth(y),b=smoothstep(.27-w,.27+w,.5-abs(fract(y)-.5));b=mix(b,.45,smoothstep(.4,1.,w));vec3 e=mix(${lin('#fff1d2')},${lin('#f7b62e')},b);diffuseColor.rgb=mix(k,e,vE);`,
      normal: 'normal=bump(normal,f2,.0012*(1.-vE));', emis: 'totalEmissiveRadiance+=diffuseColor.rgb*vE*.22;' })); this.mesh.frustumCulled = false;
  }
  path(s, L, th, f1, f2, o) {
    const h = L / 6, m = s < 0 ? -1 : 1, d = Math.abs(s) - h, a = (m > 0 ? f1 : f2) * PI, r = m > 0 ? th * 0.5 : th;
    if (d <= 0) { o[0] = s; o[1] = th / 2; o[2] = 0; o[3] = 1; return; }
    const ph = Math.min(d / r, a), rest = Math.max(0, d - a * r); o[0] = m * (h + r * Math.sin(ph) + rest * Math.cos(a)); o[1] = th / 2 + r * (1 - Math.cos(ph)) + rest * Math.sin(a); o[2] = -m * Math.sin(ph); o[3] = Math.cos(ph);
  }
  set({ L, W, th, f1 = 0, f2 = 0, n = 1 }) {
    this.layers.value = n; const o = [0, 0, 0, 0], { P, N, U, E, ns, nw } = this, soft = (v) => 1 - 0.4 * Math.pow(Math.abs(v), 14);
    for (const [kind, a, b, at] of this.rows) for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) {
      const q = at + i * (b + 1) + j, side = kind === 'right' || kind === 'left', u = side ? (kind === 'right' ? 1 : -1) : (i / ns) * 2 - 1, w = side ? (i / nw) * 2 - 1 : kind === 'front' ? 1 : kind === 'back' ? -1 : (j / nw) * 2 - 1;
      this.path((u * L) / 2, L, th, f1, f2, o); const flat = kind === 'top' || kind === 'bottom', lift = (flat ? (kind === 'top' ? 1 : -1) : j * 2 - 1) * th * 0.5 * soft(w) * soft(u), wob = 1 + 0.012 * Math.sin(u * 7 + w * 2);
      P.setXYZ(q, o[0] + o[2] * lift, o[1] + o[3] * lift, (w * W * wob) / 2);
      if (flat) { const s = kind === 'top' ? 1 : -1; N.setXYZ(q, o[2] * s, o[3] * s, 0); } else if (side) N.setXYZ(q, o[3] * u, -o[2] * u, 0); else N.setXYZ(q, 0, 0, w);
      U.setXY(q, flat ? u * 0.5 + 0.5 : side ? w : u, flat ? w * 0.5 + 0.5 : j); E.setX(q, flat ? 0 : 1);
    }
    P.needsUpdate = N.needsUpdate = U.needsUpdate = E.needsUpdate = true;
  }
}

/** One triangle of dough: q 0..1 rolls it from the wide end to the tip, along +x. */
export class Roll {
  constructor(mat) {
    this.ns = LITE ? 50 : 84; this.nw = LITE ? 6 : 10; const { ns, nw } = this, n = 2 * (ns + 1) * (nw + 1), idx = [];
    for (const o of [0, n / 2]) for (let i = 0; i < ns; i++) for (let j = 0; j < nw; j++) { const p = o + i * (nw + 1) + j, q = p + nw + 1; if (o) idx.push(p, q, p + 1, q, q + 1, p + 1); else idx.push(p, p + 1, q, q, p + 1, q + 1); }
    const g = (this.g = new THREE.BufferGeometry()); this.P = buf(g, n, 3, 'position'); this.N = buf(g, n, 3, 'normal'); const U = buf(g, n, 2, 'uv'); g.setIndex(idx);
    for (let k = 0; k < 2; k++) for (let i = 0; i <= ns; i++) for (let j = 0; j <= nw; j++) U.setXY((k * n) / 2 + i * (nw + 1) + j, i / ns, j / nw);
    this.mesh = mesh(g, mat); this.mesh.frustumCulled = false; this.last = -1;
  }
  set(q, H, b, th) {
    if (Math.abs(q - this.last) < 1e-4) return; this.last = q; const { ns, nw, P, N } = this, Q = q * H, r0 = 0.012, r = (s) => Math.sqrt(r0 * r0 + (s * th) / PI), th0 = (s) => (TAU / th) * (r(s) - r0), RQ = r(Q);
    for (let i = 0; i <= ns; i++) {
      const s = (i / ns) * H; let x = s, y = th / 2, nx = 0, ny = 1; if (s < Q) { const a = th0(Q) - th0(s), R = r(s); x = Q - R * Math.sin(a); y = RQ + th / 2 - R * Math.cos(a); nx = Math.sin(a); ny = Math.cos(a); }
      const hw = (b / 2) * (1 - s / H) + 0.008; for (let j = 0; j <= nw; j++) { const w = (j / nw) * 2 - 1, e = th * 0.5 * (1 - 0.5 * Math.pow(Math.abs(w), 6)); for (let k = 0; k < 2; k++) { const m = k ? -1 : 1, c = k * (ns + 1) * (nw + 1) + i * (nw + 1) + j; P.setXYZ(c, x + nx * e * m, y + ny * e * m, w * hw); N.setXYZ(c, nx * m, ny * m, 0); } }
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}
export const rawDough = () => patch(std({ color: '#fff', roughness: 0.62, side: THREE.DoubleSide }), { color: `float f2=fbm(vec3(vQ*vec2(30.,20.),2.));vec3 k=mix(${lin('#f7e2b4')},${lin('#fff3d8')},f2);k=mix(k,${lin('#ffd97a')},smoothstep(.4,.5,abs(vQ.y-.5))*.5);diffuseColor.rgb=k*(.94+.1*f2);` });
