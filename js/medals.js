// First prize, in three designs. Each one hangs from a ribbon tied round the bread itself.
//   a: contest medal, wheat in relief   b: pleated tricolour rosette   c: crown of wheat ears round red enamel
import { THREE, V3, Kit, PI, TAU, ball, torus, lathe, mesh, std, phys, patch, LITE, Q, seg, ss } from './core.js';
import { sign } from './world.js';

const GOLD = '#e2a526', PALE = '#ffd873', DEEP = '#a86f14', CREAM = '#fff3da';
const TRICOLOUR = 'diffuseColor.rgb=vQ.x<.3333?vec3(.02,.07,.33):vQ.x<.6667?vec3(1.,.93,.84):vec3(.72,.02,.05);diffuseColor.rgb*=.86+.1*sin(vQ.y*900.)*.5+.18*n3(vec3(vQ*vec2(30.,220.),1.));';
export const MEDAL = ['a', 'b', 'c'].includes(Q.get('medalla')) ? Q.get('medalla') : 'c';

/** Two ears of wheat that climb from the bottom and nearly meet at the top. */
function ears(k, R, len, n, z, open = 0.42) {
  const grain = ball(1, LITE ? 8 : 12), o = { even: 1 };
  for (const s of [-1, 1]) {
    k.add(torus(R, len * 0.09, PI - open, 40, 6), DEEP, 0, 0, z - len * 0.1, { ...o, rz: s > 0 ? -PI / 2 : -PI / 2 - (PI - open) });
    for (let j = 0; j < n; j++) {
      const a = -PI / 2 + s * (0.3 + (j * (PI - 0.3 - open)) / (n - 1)), up = a + (s * PI) / 2, q = len * (0.8 + 0.2 * Math.sin((PI * (j + 1)) / (n + 1)));
      for (const [side, lift, tone] of j < n - 1 ? [[-1, 0, GOLD], [1, 0, GOLD], [0, 0.32, PALE]] : [[0, 0.1, PALE]]) { const d = up + side * 0.62, r = R + side * q * 0.3; k.add(grain, tone, r * Math.cos(a) + Math.cos(d) * q * 0.32 * Math.abs(side), r * Math.sin(a) + Math.sin(d) * q * 0.32 * Math.abs(side), z + lift * q * 0.5, { ...o, s: [q * 0.52, q * 0.2, q * 0.2], rz: d }); }
    }
  }
}
/** A ring of folded ribbon. */
function pleats(r0, r1, n, h) {
  const p = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, b = ((i + 1) / (n * 2)) * TAU, za = i % 2 ? h : 0, zb = i % 2 ? 0 : h, A = [r0 * Math.cos(a), r0 * Math.sin(a), za * 0.5], B = [r0 * Math.cos(b), r0 * Math.sin(b), zb * 0.5], ra = r1 * (i % 2 ? 1 : 0.965), rb = r1 * (i % 2 ? 0.965 : 1), C = [ra * Math.cos(a), ra * Math.sin(a), za], D = [rb * Math.cos(b), rb * Math.sin(b), zb]; p.push(...A, ...C, ...D, ...A, ...D, ...B); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
/** A hanging end with a swallow-tail cut. */
function tail(w, l) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -l); s.lineTo(0, -l + w * 0.42); s.lineTo(-w / 2, -l); s.closePath(); return new THREE.ShapeGeometry(s); }

/** The piece itself, radius 1, facing +z; its ring is at (0, top, 0). */
export function medal(L, kind = MEDAL) {
  const g = new THREE.Group(), au = new Kit(), o = { even: 1 }, coat = LITE ? 0 : 0.7;
  const gold = phys({ vertexColors: true, roughness: 0.3, metalness: 0.55, clearcoat: coat, clearcoatRoughness: 0.25, emissive: '#a86400', emissiveIntensity: 0.36 }), enamel = (c, r) => { const m = mesh(lathe([[r, -0.02], [r * 0.94, 0.02], [r * 0.6, 0.06], [0, 0.075]], 48).rotateX(PI / 2), phys({ color: c, roughness: 0.3, clearcoat: LITE ? 0 : 0.6, clearcoatRoughness: 0.3, emissive: c, emissiveIntensity: 0.18 })); return m; };
  const one = (size, z, c = CREAM) => { sign(au, L, '1', size, 0.1, 0.012, -0.36 * size, z, DEEP, { m: 0 }); sign(au, L, '1', size * 0.97, 0.13, 0, -0.35 * size, z + 0.01, c, { m: 0 }); };
  const loop = (y) => { au.add(torus(0.13, 0.04, TAU, 26, 9), GOLD, 0, y + 0.1, 0.02, o); g.userData.top = y + 0.2; };
  if (kind === 'b') {
    const cloth = new Kit(); for (const [r0, r1, z, c, n] of [[0.5, 1.2, 0, '#20398f', 30], [0.45, 0.98, 0.09, '#fff1de', 26], [0.4, 0.77, 0.18, '#cf2338', 22]]) cloth.add(pleats(r0, r1, n, 0.085), c, 0, 0, z, o);
    for (const [s, c] of [[-1, '#20398f'], [1, '#cf2338']]) cloth.add(tail(0.46, 1.95), c, s * 0.2, -0.3, -0.05 - s * 0.01, { ...o, rz: s * 0.2 });
    g.add(cloth.mesh(patch(std({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), { color: 'diffuseColor.rgb*=.9+.16*n3(vO*vec3(34.));' })));
    au.add(lathe([[0, 0], [0.5, 0], [0.55, 0.05], [0.55, 0.11], [0.5, 0.15], [0.45, 0.1], [0, 0.1]], 48), GOLD, 0, 0, 0.22, { ...o, rx: PI / 2 }); for (let i = 0; i < 24; i++) au.add(ball(0.03, 8), PALE, 0.5 * Math.cos((i * TAU) / 24), 0.5 * Math.sin((i * TAU) / 24), 0.36, o); one(0.72, 0.32); g.userData.top = 0;
  } else if (kind === 'c') {
    au.add(lathe([[0, -0.08], [0.7, -0.08], [0.8, -0.03], [0.82, 0.05], [0.77, 0.12], [0.69, 0.1], [0.66, 0.02], [0, 0.02]], 60), GOLD, 0, 0, 0, { ...o, rx: PI / 2 }); const e = enamel('#a3162f', 0.68); e.position.z = 0.045; g.add(e);
    ears(au, 0.98, 0.34, LITE ? 8 : 10, 0.02, 0.5); for (const s of [-1, 1]) au.add(ball(1, 12), PALE, s * 0.14, -1.0, 0.1, { ...o, s: [0.15, 0.09, 0.06], rz: s * 0.5 }); au.add(ball(0.075, 12), GOLD, 0, -1.0, 0.13, o); one(0.98, 0.1); loop(0.86);
  } else {
    au.add(lathe([[0, -0.07], [0.92, -0.07], [1, -0.02], [1.03, 0.05], [1, 0.12], [0.94, 0.15], [0.88, 0.12], [0.86, 0.03], [0, 0.03]], 72), GOLD, 0, 0, 0, { ...o, rx: PI / 2 }); const e = enamel('#0f4a45', 0.86); e.scale.z = 0.5; e.position.z = 0.035; g.add(e);
    for (let i = 0; i < 44; i++) au.add(ball(0.027, 7), PALE, 0.945 * Math.cos((i * TAU) / 44), 0.945 * Math.sin((i * TAU) / 44), 0.145, o);
    ears(au, 0.64, 0.225, LITE ? 7 : 9, 0.1, 0.62); one(0.9, 0.08); loop(1.02);
  }
  g.add(au.mesh(gold)); return g;
}

/** Outline of the bread where the ribbon goes: the hull of a thin slice, as [y, z] points. */
function slice(geo, scale, at, half = 0.02) {
  const p = geo.attributes.position, P = []; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) * scale - at) < half) P.push([p.getY(i) * scale, p.getZ(i) * scale]);
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), run = (Q0) => { const h = []; for (const q of Q0) { while (h.length > 1 && cross(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  const H = [...run(P), ...run(P.slice().reverse())], c = H.reduce((s, q) => [s[0] + q[0] / H.length, s[1] + q[1] / H.length], [0, 0]);
  return (a) => { const dy = Math.cos(a), dz = Math.sin(a); let best = 0; H.forEach((q, i) => { const r = H[(i + 1) % H.length], ex = r[0] - q[0], ez = r[1] - q[1], det = dy * ez - dz * ex; if (Math.abs(det) < 1e-9) return; const t = ((q[0] - c[0]) * ez - (q[1] - c[1]) * ex) / det, u = ((q[0] - c[0]) * dz - (q[1] - c[1]) * dy) / det; if (u >= -1e-6 && u <= 1 + 1e-6 && t > best) best = t; }); return new V3(0, c[0] + dy * best, c[1] + dz * best); };
}
/**
 * A tricolour ribbon round a loaf that lies along x. from: angle of the knot (0 = +y, PI = -y).
 * drop: how far along x the knot hangs from the rest, which draws a V on the front.
 */
export function strap(geo, scale, { at, from, w, drop = 0 }) {
  const out = slice(geo, scale, at), n = LITE ? 40 : 72, P = [], N = [];
  for (let i = 0; i <= n; i++) { const a = from + (i / n) * TAU, q = out(a), e = Math.min(i, n - i) / n, nor = new V3(0, Math.cos(a), Math.sin(a)); q.addScaledVector(nor, 0.005); q.x = at - drop * Math.max(0, 1 - e / 0.24); P.push(q); N.push(nor); }
  const knot = P[0].clone(), pos = [], nor = [], uv = [], idx = [], T = new V3(), S = new V3(); let len = 0;
  P.forEach((q, i) => { T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize(); S.crossVectors(T, N[i]).normalize(); if (i) len += q.distanceTo(P[i - 1]); for (const s of [-1, 1]) { pos.push(q.x + S.x * s * w * 0.5 - knot.x, q.y + S.y * s * w * 0.5 - knot.y, q.z + S.z * s * w * 0.5 - knot.z); nor.push(N[i].x, N[i].y, N[i].z); uv.push(s * 0.5 + 0.5, len); } if (i < n) { const c = i * 2; idx.push(c, c + 1, c + 2, c + 2, c + 1, c + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = mesh(g, patch(std({ roughness: 0.6, side: THREE.DoubleSide }), { color: TRICOLOUR })); m.position.copy(knot); m.userData.knot = knot; return m;
}
export const pop = (d) => ss(seg(d, 0, 0.35));
