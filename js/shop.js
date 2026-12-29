// Inside the bakery: tiled floor, glass counter, bread shelves and the two winners.
import { THREE, V3, Kit, K, PI, TAU, box, raw, lathe, cyl, ball, rod, extrude, arch, slab, rnd, mesh, std, canvasTex, LITE, breathe } from './core.js';
import { worldMat, glass, sign, gold, sack } from './world.js';
import { MEDAL, medal, strap } from './medals.js';
import { baguette, baguetteMat, lean, crustMat, croissantMat, crumbMat, many } from './bread.js';

const GREEN = '#1f5a57', GREEN2 = '#2a6d69', WOOD = '#a9713f', MARBLE = '#f8efe8';
const paint = { k: K.paint, r: 0.38 }, wood = { k: K.wood, r: 0.55 };
export const COUNTER = { x0: -2.5, x1: 2.1, z: -3.75, h: 1.06 };

/** Round country loaf with a cross cut on top. */
function loaf() {
  const g = new THREE.SphereGeometry(1, LITE ? 22 : 40, LITE ? 15 : 26), p = g.attributes.position, v = new V3(), fx = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const c = Math.min(Math.abs(v.x + v.z * 0.3), Math.abs(v.z - v.x * 0.3)), up = v.y > 0.35 ? 1 : 0, cut = up * Math.max(0, 1 - c / 0.13) * Math.min(1, (v.y - 0.35) * 4), ear = up * Math.exp(-(((c - 0.17) / 0.05) ** 2));
    const r = 1 + 0.03 * Math.sin(v.x * 7) * Math.sin(v.z * 6 + 1) - cut * 0.07 + ear * 0.035; p.setXYZ(i, v.x * r, v.y * r * (v.y < 0 ? 0.35 : 0.72), v.z * r); fx[i * 2] = v.y < -0.1 ? 0.5 : 1; fx[i * 2 + 1] = 1 - cut * 0.9;
  }
  g.setAttribute('aFx', new THREE.BufferAttribute(fx, 2)); g.computeVertexNormals(); return g;
}

export async function buildShop(G, L) {
  const root = new THREE.Group(), uLit = { value: 0.6 }, M = worldMat(uLit), k = new Kit(), gl = new Kit();
  const W = 4.0, D = -6.75, Hc = 3.62;
  await breathe();
  /* room */
  k.add(new THREE.PlaneGeometry(W * 2, 6.6).rotateX(-PI / 2), '#ffffff', 0, 0.022, -3.45, { k: K.tiles, r: 0.32 });
  k.add(new THREE.PlaneGeometry(W * 2, 6.7).rotateX(PI / 2), '#fff3e2', 0, Hc, -3.45, { r: 0.9 });
  const wall = (x, z, w, ry) => {
    k.push(x, 0, z, ry); k.add(raw(w, Hc, 0.06), '#fbe9d2', 0, 0, 0, { r: 0.85 }); k.add(raw(w, 1.02, 0.1), GREEN, 0, 0, 0, paint); k.add(box(w, 0.07, 0.17, 0.02), GREEN2, 0, 1.02, 0, paint); k.add(box(w, 0.16, 0.13, 0.02), GREEN2, 0, 0.02, 0.01, paint);
    const n = Math.round(w / 0.85); for (let i = 0; i < n; i++) { const X = -w / 2 + (w * (i + 0.5)) / n; k.add(slab(w / n - 0.14, 0.68, 0.012, 0.024, 0.008, 4), GREEN2, X, 0.6, 0.045, paint); k.add(slab(w / n - 0.24, 0.58, 0.01, 0.02, 0.01, 4), GREEN, X, 0.6, 0.062, paint); }
    k.add(box(w, 0.14, 0.2, 0.05), '#fff3e2', 0, Hc - 0.14, 0.02, { r: 0.8 }); k.add(box(w, 0.05, 0.12, 0.02), '#fff3e2', 0, Hc - 0.3, 0.01, { r: 0.8 }); k.pop();
  };
  wall(-W, -3.45, 6.6, PI / 2); wall(W, -3.45, 6.6, -PI / 2); wall(0, D, W * 2, 0);
  await breathe();
  /* door to the bakehouse, glowing: scene 4 starts behind it */
  await breathe();
  k.push(3.05, 0, D + 0.03); k.add(arch(1.16, 2.3, 0.08), GREEN, 0, 0, 0, paint); k.add(arch(0.94, 2.3, 0.03), '#ffb765', 0, 0, 0.075, { g: 0.75 }); k.pop();

  await breathe();
  /* ---------- bread wall ---------- */
  const sx = -0.35, sw = 5.0; k.push(sx, 0, D + 0.32);
  k.add(raw(sw, 2.5, 0.04), '#7d5033', 0, 0.8, -0.2, wood); for (const x of [-sw / 2, -sw / 6, sw / 6, sw / 2]) k.add(raw(0.06, 2.52, 0.46), WOOD, x, 0.78, 0, wood); for (const y of [0.78, 1.42, 1.98, 2.54]) for (const q of [-1, 0, 1]) { if (!q && y === 1.98) continue; k.add(raw(sw / 3 - 0.06, 0.045, 0.45), WOOD, (q * sw) / 3, y, 0, wood); k.add(raw(sw / 3 - 0.1, 0.012, 0.02), '#ffce86', (q * sw) / 3, y - 0.014, 0.17, { g: 1.7 }); } // the middle bay is taller: the baguettes stand there
  k.add(box(sw + 0.2, 0.12, 0.56, 0.02), WOOD, 0, 3.27, 0, wood); k.add(raw(sw + 0.04, 0.8, 0.5), GREEN, 0, 0, 0, paint);
  sign(k, L, 'BOULANGERIE', 0.36, 0.04, 0, 2.76, -0.02, '#f6c768', { track: 0.14, g: 0.12 });
  const bask = (x, y, w) => { k.add(box(w, 0.2, 0.36, 0.03), '#c98f58', x, y, 0.03, { k: K.wicker, r: 0.85 }); k.add(box(w + 0.03, 0.03, 0.39, 0.012), '#dba66c', x, y + 0.19, 0.03, { k: K.wicker, r: 0.85 }); };
  await breathe();
  for (const x of [-0.55, 0, 0.55]) bask(x, 1.46, 0.48); k.pop();
  const BZ = D + 0.32, LO = [], CR = [];
  const lo = LITE ? { nu: 56, nv: 16 } : { nu: 100, nv: 26 }, seeds = [baguette({ seed: 1, ...lo }), baguette({ seed: 5, ...lo })], bread = baguetteMat({ flour: 0.5 }), dough = croissantMat({ scale: 0.55 });
  const stand = [[], []]; for (const x of [-0.55, 0, 0.55]) for (let i = 0; i < 6; i++) { const X = sx + x + ((i % 3) - 1) * 0.135, Z = BZ + 0.03 + (i > 2 ? -0.075 : 0.075); stand[i % 2].push(lean([X, 1.49, Z], [X + (rnd() - 0.5) * 0.03, 2.2, Z + (rnd() - 0.5) * 0.03], PI / 2 + (rnd() - 0.5) * 1.3, 1, 0.84 + rnd() * 0.07)); }
  await breathe();
  for (const s of [-1, 1]) for (let q = 0; q < 6; q++) stand[q % 2].push([sx + s * 1.67, 2.062 + Math.floor(q / 3) * 0.105, BZ + 0.135 - (q % 3) * 0.145 + (q > 2 ? -0.06 : 0), 0.62 + (rnd() - 0.5) * 0.3, 0.03 * (rnd() - 0.5), 0, 1.3]);
  await breathe();
  root.add(many(seeds[0], bread, stand[0]), many(seeds[1], bread, stand[1]));
  await breathe();
  for (const s of [-1, 1]) for (const [y, n, r] of [[1.465, 3, 0.235], [0.83, 3, 0.25]]) for (let i = 0; i < n; i++) LO.push([sx + s * 1.67 + (i - (n - 1) / 2) * 0.49, y + r * 0.34, BZ + 0.02, 0, rnd() * 6, 0, r * (0.94 + rnd() * 0.1)]);
  await breathe();
  for (let i = 0; i < 3; i++) LO.push([sx + (i - 1) * 0.52, 0.915, BZ + 0.02, 0, rnd() * 6, 0, 0.23]); 
  await breathe();
  root.add(many(loaf(), crustMat({ light: '#f7c57b', mid: '#cf8238', dark: '#8a4517', flour: 0.95 }), LO));

  await breathe();
  /* ---------- counter ---------- */
  const { x0, x1, z, h } = COUNTER, cw = x1 - x0, cx = (x0 + x1) / 2;
  k.add(box(cw, 0.42, 0.86, 0.015), GREEN, cx, 0.02, z - 0.43, paint); for (let i = 0; i < 6; i++) { const X = x0 + (cw * (i + 0.5)) / 6; k.add(slab(cw / 6 - 0.1, 0.3, 0.01, 0.024, 0.008, 4), GREEN2, X, 0.24, z, paint); } k.add(box(cw + 0.06, 0.09, 0.92, 0.02), GREEN2, cx, 0.02, z - 0.43, paint);
  k.add(box(cw + 0.04, 0.04, 0.9, 0.012), MARBLE, cx, 0.44, z - 0.43, { r: 0.22 }); k.add(box(cw + 0.1, 0.055, 0.98, 0.02), MARBLE, cx, h - 0.055, z - 0.45, { r: 0.18 }); k.add(raw(cw + 0.06, 0.02, 0.02), '#edbf62', cx, h - 0.078, z + 0.02, gold); k.add(raw(cw + 0.04, 0.02, 0.02), '#edbf62', cx, 0.48, z + 0.01, gold);
  await breathe();
  for (const x of [x0, x0 + cw / 3, x0 + (cw * 2) / 3, x1]) k.add(raw(0.024, 0.54, 0.024), '#edbf62', x, 0.48, z, gold); k.add(raw(cw, 0.54, 0.03), GREEN, cx, 0.48, z - 0.84, paint); k.add(raw(cw - 0.06, 0.014, 0.42), '#e9f2f0', cx, 0.74, z - 0.56, { r: 0.1 }); k.add(raw(cw - 0.08, 0.012, 0.03), '#ffe3b5', cx, h - 0.076, z - 0.06, { g: 3 });
  gl.add(new THREE.PlaneGeometry(cw, 0.54), '#fff', cx, 0.75, z + 0.004); for (const x of [x0, x1]) gl.add(new THREE.PlaneGeometry(0.86, 0.54).rotateY(PI / 2), '#fff', x, 0.75, z - 0.43);
  await breathe();
  /* The gluten-free corner: a compartment of its own, closed on both sides, so no flour gets in */
  const FREE = 3, MINT = '#bfe6d3', glutenFree = (X, w, Z) => {
    for (const q of [-1, 1]) k.add(raw(0.014, 0.5, 0.8), MINT, X + q * (w / 2 - 0.02), 0.48, z - 0.42, { r: 0.4 }); k.add(raw(w - 0.05, 0.5, 0.012), MINT, X, 0.48, z - 0.815, { r: 0.6 });
    for (const [x, d] of [[0.045, -0.075], [0.165, -0.075], [0.045, 0.06], [0.165, 0.06]]) { k.add(lathe([[0, 0], [0.043, 0], [0.053, 0.05], [0.047, 0.066], [0, 0.072]], 22), '#6b3a26', X + x, 0.498, Z + d, { r: 0.5 }); k.add(ball(0.021, 10), '#d8243c', X + x, 0.578, Z + d, { r: 0.25 }); } // chocolate fondants
    for (const [x, d] of [[-0.18, -0.075], [-0.075, -0.075], [-0.18, 0.06], [-0.075, 0.06]]) { k.add(lathe([[0.046, 0], [0.048, 0.018], [0.034, 0.05], [0.012, 0.078], [0, 0.081]], 14), '#ffedcd', X + x, 0.498, Z + d, { r: 0.95 }); k.add(lathe([[0.02, 0], [0.012, 0.016], [0, 0.02]], 10), '#d18a3c', X + x, 0.563, Z + d, { r: 0.8 }); } // coconut rochers
    const S = canvasTex(920, 220, (g, a, b) => {
      g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(6, 6, a - 12, b - 12, 60); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1f5a57'; g.stroke();
      g.save(); g.translate(132, 112); g.rotate(0.62); g.lineJoin = g.lineCap = 'round'; const ink = '#3a1016', leaf = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 13, 27, 0, 0, 7); g.lineWidth = 9; g.strokeStyle = ink; g.stroke(); g.fillStyle = '#f3b548'; g.fill(); g.restore(); };
      g.lineWidth = 15; g.strokeStyle = ink; g.beginPath(); g.moveTo(0, 92); g.lineTo(0, -40); g.stroke(); g.lineWidth = 7; g.strokeStyle = '#f3b548'; g.stroke(); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) leaf(q * 21, 42 - i * 33, q * 0.55); leaf(0, -82, 0); g.restore(); // the app's own icon, redrawn
      g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = ink; g.beginPath(); g.moveTo(70, 50); g.lineTo(194, 174); g.stroke(); g.lineWidth = 19; g.strokeStyle = '#ee7f9b'; g.stroke();
      g.fillStyle = '#1f5a57'; g.font = '700 104px Fraunces, serif'; g.textBaseline = 'middle'; g.fillText('Sans gluten', 246, 116, 630);
    }); document.fonts?.ready.then(() => document.fonts.load('700 104px Fraunces')).then(() => S.paint());
    const m = mesh(new THREE.PlaneGeometry(0.47, 0.1124), std({ map: S, transparent: true, roughness: 0.5, emissive: '#fff', emissiveMap: S, emissiveIntensity: 0.28 }), false); m.position.set(X, 0.918, z - 0.03); root.add(m);
  };
  // Pastries: front row on the marble, back row on the glass shelf
  await breathe();
  const tray = (x, w, y, Z, d, free) => { k.add(box(w, 0.016, d, 0.006), free ? MINT : '#f3d58d', x, y, Z, free ? { r: 0.4 } : { r: 0.35, m: 0.5 }); };
  const T = cw / 9, fz = z - 0.23, bz = z - 0.56, tart = lathe([[0, 0], [0.066, 0], [0.085, 0.036], [0.079, 0.04], [0.07, 0.032], [0, 0.032]], 24), spot = (n, w) => (i) => (i - (n - 1) / 2) * (w / n);
  await breathe();
  for (let s = 0; s < 9; s++) {
    const X = x0 + T * (s + 0.5); tray(X, T - 0.06, 0.482, fz, 0.36, s === FREE); tray(X, T - 0.06, 0.755, bz, 0.3, s === FREE);
    if (s === FREE) glutenFree(X, T, fz);
    else if (s < 4) { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) CR.push([X + (i - 0.5) * 0.225, 0.54, fz + (j - 0.5) * 0.17 + 0.03, -PI / 2 + 0.5, 0, (rnd() - 0.5) * 0.3, 0.2]); CR.push([X + 0.01, 0.615, fz + 0.01, -PI / 2 + 0.55, 0, (rnd() - 0.5) * 0.4, 0.2]); }
    else if (s === 4) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = [X + spot(3, 0.42)(i), 0.5, fz + spot(3, 0.32)(j)]; k.add(tart, '#d99a4e', ...p, { r: 0.7 }); for (let a = 0; a < 6; a++) k.add(ball(0.0215, 9), '#d8243c', p[0] + 0.041 * Math.cos(a * 1.047), 0.543, p[2] + 0.041 * Math.sin(a * 1.047), { r: 0.16 }); k.add(ball(0.024, 9), '#e8374c', p[0], 0.552, p[2], { r: 0.16 }); } }
    else if (s === 5) { for (let i = 0; i < 4; i++) for (let j = 0; j < 1; j++) { k.add(new THREE.CapsuleGeometry(0.04, 0.2, 5, 14).rotateX(PI / 2), '#d99a4e', X + spot(4, 0.44)(i), 0.535, fz, { r: 0.6 }); k.add(new THREE.CapsuleGeometry(0.034, 0.18, 5, 14).rotateX(PI / 2), i % 2 ? '#4a2418' : '#f6a3b6', X + spot(4, 0.44)(i), 0.556, fz, { r: 0.16, s: [1, 0.8, 1] }); } }
    else if (s === 6) { for (let i = 0; i < 2; i++) { k.push(X + (i - 0.5) * 0.22, 0.5, fz, 0.15); const f = new THREE.Shape(); f.moveTo(0, 0.14); f.lineTo(-0.085, -0.13); f.absarc(0, 0.14, 0.285, -PI / 2 - 0.3, -PI / 2 + 0.3); f.closePath(); k.add(extrude(f, 0.12, 0.01).rotateX(-PI / 2), '#f7d384', 0, 0, 0, { r: 0.4 }); k.add(extrude(f, 0.014, 0.004).rotateX(-PI / 2), '#a7521f', 0, 0.118, 0, { r: 0.35 }); k.pop(); } }
    else { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = [X + spot(3, 0.42)(i), 0.5, fz + spot(2, 0.3)(j)]; k.add(lathe([[0, 0], [0.05, 0], [0.06, 0.05], [0.04, 0.08], [0.02, 0.12], [0, 0.125]], 20), s === 7 ? '#fff3e0' : '#f6a3b6', ...p, { r: 0.45 }); k.add(ball(0.022, 9), s === 7 ? '#d8243c' : '#7a3f8e', p[0], 0.63, p[2], { r: 0.2 }); } }
    // Back shelf: macarons in rainbow rows, brioches
    const mc = ['#f58aa6', '#a9d18e', '#fff0c2', '#c9a7e8', '#8d5a3c', '#f7b56b']; if (s % 3 !== 2) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const c = mc[(i + s) % 6], q = [X + spot(6, 0.44)(i), 0.79, bz + spot(3, 0.24)(j)]; k.add(lathe([[0, -0.024], [0.026, -0.022], [0.032, -0.006], [0.03, 0.006], [0.032, 0.008], [0.026, 0.024], [0, 0.026]], 16), c, ...q, { r: 0.5 }); k.add(cyl(0.029, 0.009, 0.029, 0.002, 14), '#fff3e2', q[0], q[1] - 0.004, q[2]); } else for (let i = 0; i < 3; i++) { k.add(lathe([[0, 0], [0.05, 0], [0.075, 0.05], [0.066, 0.09], [0.03, 0.105], [0, 0.105]], 22), '#d5873a', X + spot(3, 0.42)(i), 0.772, bz, { r: 0.35 }); k.add(ball(0.034, 14), '#c4722a', X + spot(3, 0.42)(i), 0.888, bz, { r: 0.32 }); }
    k.add(slab(0.15, 0.075, 0.01, 0.006, 0.002, 4), '#fff9ee', X, 0.52, z - 0.028, { rx: -0.18, r: 0.8 }); k.add(raw(0.09, 0.008, 0.002), '#7a4a55', X, 0.523, z - 0.021, { rx: -0.18 });
  }

  await breathe();
  /* on the counter: till, bell, basket of baguettes */
  await breathe();
  k.push(1.55, h, z - 0.5, -0.15); const br = { r: 0.3, m: 0.75 }; k.add(box(0.46, 0.16, 0.4, 0.02), '#c9913f', 0, 0, 0, br); k.add(extrude(new THREE.Shape([[-0.2, 0], [0.2, 0], [0.08, 0.2], [-0.12, 0.26], [-0.2, 0.24]].map((a) => new THREE.Vector2(...a))), 0.42, 0.012), '#d9a64c', 0.21, 0.16, 0, { ry: -PI / 2, ...br }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.add(cyl(0.017, 0.02, 0.015, 0.004, 14), '#fff4e4', -0.13 + i * 0.085, 0.215 + j * 0.045, 0.165 - j * 0.045, { rx: 0.75 }); k.add(slab(0.3, 0.11, 0.02, 0.05), '#7a3c28', 0, 0.47, -0.12, br); k.pop();
  k.add(lathe([[0, 0], [0.05, 0], [0.05, 0.012], [0.042, 0.02], [0.036, 0.045], [0.012, 0.062], [0, 0.063]], 26), '#f2c65c', 0.95, h, z - 0.2, gold); k.add(ball(0.009, 8), '#f2c65c', 0.95, h + 0.068, z - 0.2, gold);
  await breathe();
  k.push(-2.05, h, z - 0.48); k.add(lathe([[0, 0], [0.14, 0], [0.19, 0.34], [0.205, 0.35], [0.205, 0.38], [0.175, 0.38], [0.13, 0.03], [0, 0.03]], 30), '#c98f58', 0, 0, 0, { k: K.basket, r: 0.85 }); k.pop(); const bk = [[], []]; for (let i = 0; i < 7; i++) { const a = i * 1.047 + 0.3, lo2 = i ? 0.078 : 0, hi = i ? 0.128 : 0, c = Math.cos(a), q = Math.sin(a); bk[i % 2].push(lean([-2.05 + lo2 * c, h + 0.04, z - 0.48 + lo2 * q], [-2.05 + hi * c, h + 0.36, z - 0.48 + hi * q], PI / 2 + Math.sin(i * 2.7) * 0.7, 1, 0.74 + (i % 3) * 0.03)); } root.add(many(seeds[0], bread, bk[0]), many(seeds[1], bread, bk[1]));

  await breathe();
  /* ---------- window displays, seen from the street ---------- */
  const kw = new Kit(), CW = [], front = new THREE.Group(); root.add(front);
  await breathe();
  for (const s of [-1, 1]) {
    const c = s * 2.6; kw.add(raw(2.7, 0.05, 0.6), '#e9d2bf', c, 0.754, -0.38, { r: 0.4 }); kw.add(raw(2.7, 0.76, 0.05), '#f7d9c8', c, 0, -0.62, { r: 0.8 });
    if (s < 0) { for (const x of [-0.85, 0.05, 0.9]) { kw.push(c + x, 0.81, -0.32); kw.add(lathe([[0, 0], [0.24, 0], [0.3, 0.13], [0.32, 0.135], [0.32, 0.16], [0.28, 0.16], [0.23, 0.02], [0, 0.02]], 34), '#c98f58', 0, 0, 0, { k: K.basket, r: 0.85 }); kw.pop(); const N = [[0, 0], [0.13, 1], [0.13, 2.2], [0.13, 3.4], [0.13, 4.6], [0.13, 5.8]]; N.forEach(([r, a], i) => CW.push([c + x + r * Math.cos(a), 0.99 + (i ? 0.015 : 0.11), -0.32 + r * Math.sin(a), -PI / 2 + 0.3, 0, a, 0.24])); }
      kw.add(cyl(0.015, 0.62), '#edbf62', c - 0.4, 0.81, -0.42, gold); }
    else { // A tower of macarons and a cake stand
      const mcs = ['#f58aa6', '#ffb7c6', '#fff0c2', '#a9d18e', '#c9a7e8']; for (let r = 0; r < 7; r++) { const R = 0.2 - r * 0.027, n = Math.max(1, Math.round((R * TAU) / 0.1)); for (let i = 0; i < n; i++) { const a = (i * TAU) / n + r * 0.4; kw.add(lathe([[0, -0.034], [0.036, -0.032], [0.046, -0.009], [0.042, 0], [0.046, 0.009], [0.036, 0.032], [0, 0.034]], 16), mcs[(r + (i % 2)) % 5], c - 0.85 + R * Math.cos(a), 0.93 + r * 0.082, -0.33 + R * Math.sin(a), { r: 0.5, rx: 1.35, ry: -a + PI / 2, o: 'YXZ' }); } } kw.add(cyl(0.29, 0.03, 0.29, 0.01, 40), '#fff6ea', c - 0.85, 0.81, -0.33, { r: 0.2 }); kw.add(lathe([[0, 0.8], [0.2, 0], [0, 0]], 24), '#fff0dc', c - 0.85, 0.83, -0.33, { s: [0.8, 0.82, 0.8] });
      for (const [x, y] of [[0.05, 0.98], [0.85, 0.9]]) { kw.add(lathe([[0, 0], [0.1, 0], [0.02, 0.03], [0.02, y - 0.83], [0.24, y - 0.81], [0.25, y - 0.79], [0, y - 0.79]], 34), '#fff6ea', c + x, 0.81, -0.33, { r: 0.2 }); }
      kw.add(cyl(0.2, 0.16, 0.2, 0.02, 40), '#fff3e2', c + 0.05, 1.0, -0.33, { r: 0.5 }); for (let i = 0; i < 9; i++) kw.add(ball(0.034, 12), '#d8243c', c + 0.05 + 0.15 * Math.cos(i * 0.698), 1.185, -0.33 + 0.15 * Math.sin(i * 0.698), { r: 0.18 }); kw.add(cyl(0.22, 0.05, 0.22, 0.01, 40), '#d98a3c', c + 0.85, 0.92, -0.33, { r: 0.4 }); for (let i = 0; i < 14; i++) kw.add(ball(0.03, 10), i % 2 ? '#3b2a6b' : '#d8243c', c + 0.85 + 0.17 * Math.cos(i * 0.449), 0.985, -0.33 + 0.17 * Math.sin(i * 0.449), { r: 0.2 }); }
  }
  kw.add(raw(8.2, 0.62, 0.08), '#fbe9d2', 0, 3.02, -0.16, { r: 0.85 });
  kw.add(slab(1.3, 0.7, 0.03, 0.02).rotateX(-PI / 2), '#8d6a58', 0, 0.02, -0.75, { k: K.wicker, r: 0.95 });
  front.add(kw.mesh(M), many(G.croissantLite, dough, CW));
  await breathe();
  root.add(many(G.croissantLite, dough, CR));

  await breathe();
  /* ---------- lamps ---------- */
  await breathe();
  for (const x of [-1.75, -0.2, 1.35]) { k.add(rod([x, Hc, z - 0.35], [x, 2.75, z - 0.35], 0.01, 6), '#d9a64c', 0, 0, 0, gold); k.add(lathe([[0.03, 0.26], [0.05, 0.22], [0.09, 0.2], [0.24, 0.02], [0.245, 0], [0.235, 0], [0.08, 0.17], [0, 0.18]], 40), GREEN2, x, 2.52, z - 0.35, { r: 0.3 }); k.add(ball(0.085, 22), '#ffe0a8', x, 2.56, z - 0.35, { g: 4.5 }); k.add(cyl(0.05, 0.03), '#d9a64c', x, Hc - 0.03, z - 0.35, gold); }
  // Pictures on the left wall
  await breathe();
  for (const [Z, y, w, hh, c] of [[-2.1, 1.65, 0.8, 1.05, '#f6b7a9'], [-3.25, 1.8, 0.62, 0.8, '#ffe0a0'], [-4.2, 1.62, 0.62, 0.95, '#bcd9d2']]) { k.push(-W + 0.05, y, Z, PI / 2); k.add(slab(w, hh, 0.02, 0.05), '#d9a64c', 0, hh / 2, 0, gold); k.add(slab(w - 0.1, hh - 0.1, 0.01, 0.05), '#fff6ea', 0, hh / 2, 0.008, { r: 0.9 }); k.add(slab(w - 0.24, hh - 0.26, 0.01, 0.05), c, 0, hh / 2, 0.014, { r: 0.9 }); k.pop(); }
  const mat = dough; for (const [Z, y, s] of [[-2.1, 2.17, 0.46], [-3.25, 2.2, 0.32]]) { const c = mesh(G.croissantLite, mat); c.position.set(-W + 0.12, y, Z); c.rotation.y = PI / 2; c.scale.set(s, s, s * 0.35); root.add(c); }
  // Doormat and flour sacks
  await breathe();
  for (const [x, Z, s] of [[3.48, -4.5, 1], [2.92, -5.2, 0.85], [3.58, -5.3, 1]]) sack(k, x, 0.02, Z, s, x);

  await breathe();
  root.add(k.mesh(M)); const panes = gl.mesh(glass({ opacity: 0.1 })); panes.castShadow = false; panes.renderOrder = 3; root.add(panes);

  await breathe();
  /* ---------- the winners ---------- */
  const win = { croissant: new THREE.Group(), baguette: new THREE.Group() }; win.bite = { value: 0 }; const hero = mesh(G.croissant, croissantMat({ light: '#ffd888', mid: '#ee9d3a', dark: '#b2561b', scale: 0.7, coat: 0.7, bite: win.bite })); hero.scale.setScalar(0.46); win.croissant.add(hero);
  win.crumb = mesh(ball(1, 30), crumbMat()); win.crumb.scale.set(0.07, 0.17, 0.165); win.crumb.position.set(-0.3, 0.262, 0); win.crumb.rotation.z = 0.5; hero.add(win.crumb);
  const bg = mesh(baguette({ R: 0.064, seed: 2, nu: LITE ? 200 : 340, nv: LITE ? 56 : 88 }), baguetteMat({ flour: 0.45 })); bg.scale.setScalar(1.15); win.baguette.add(bg);
  // Each prize: a ribbon tied round the bread, and the medal that hangs from its knot
  win.medals = [medal(L), medal(L)]; win.straps = MEDAL === 'b' ? [] : [strap(hero.geometry, 0.46, { at: 0.125, from: PI, w: 0.05 }), strap(bg.geometry, 1.15, { at: 0.3, from: 0, w: 0.052, drop: 0.13 })]; win.straps.forEach((r, i) => (i ? win.baguette : win.croissant).add(r)); win.medals.forEach((m) => root.add(m)); root.add(win.croissant, win.baguette);
  return { root, uLit, win, front };
}
