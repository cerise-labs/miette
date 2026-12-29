// Paris as a toy: the real districts, the Seine, a few landmarks and one pin per bakery.
// The crumbs we have been following fall on the city and each one becomes a pin.
import { THREE, V3, Kit, PI, TAU, box, raw, lathe, cyl, ball, torus, rod, rnd, pick, mesh, std, phys, patch, LITE, canvasTex, cl, mix, seg, ss, sseg, back, col, lin, view, breathe } from './core.js';
import { worldMat, bits, blobs, leaf, eiffel } from './world.js';
import { crustMat } from './bread.js';
import { phone } from './characters.js';

const PASTEL = ['#ffd3ac', '#ffe79f', '#dccaf8', '#ffc6b4', '#ffc3d6', '#bfe8cc', '#bfdff6'], KIND = ['#e2812f', '#eba81c', '#9a78e2', '#ee7452', '#e9558a', '#45ad79', '#519fdc'], T = 0.15;
/** Where the three giants of the finale stand. */
export const STAGE = { phone: [0, 2.02, 3.0], left: [-1.85, T, 3.45], right: [1.85, T, 3.45] };

export async function buildParis(D, screen) {
  const root = new THREE.Group(), M = worldMat({ value: 1 }), k = new Kit();
  await breathe();
  /* ---------- ground and districts ---------- */
  k.add(new THREE.PlaneGeometry(90, 70).rotateX(-PI / 2), '#fff3e4', 0, -0.02, 0, { r: 0.95, even: 1 });
  const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  await breathe();
  for (const { n, p } of D.districts) { const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelOffset: -0.055, bevelSegments: LITE ? 1 : 3 }).rotateX(-PI / 2).translate(0, 0.02, 0), PASTEL[(n * 3) % 7], 0, 0, 0, { r: 0.7, even: 1 }); }
  await breathe();
  for (const { p } of D.districts) k.add(new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-PI / 2), '#fffdf8', 0, 0.05, 0, { r: 0.9, even: 1 });
  await breathe();
  /* ---------- the Seine ---------- */
  const river = new THREE.CatmullRomCurve3(D.seine.map(([x, z]) => new V3(x, 0, z))), N = LITE ? 120 : 220, R = river.getSpacedPoints(N), ribbon = (w, y) => { const pos = [], uv = [], idx = []; R.forEach((q, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(N, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); for (const s of [-1, 1]) { pos.push(q.x - (dz / l) * w * s, y, q.z + (dx / l) * w * s); uv.push(i / 8, s * 0.5 + 0.5); } if (i < N) { const c = i * 2; idx.push(c, c + 1, c + 2, c + 2, c + 1, c + 3); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); g.computeVertexNormals(); } return g; };
  k.add(ribbon(0.185, T + 0.004), '#fffaf1', 0, 0, 0, { r: 0.8, even: 1 });
  const uT = { value: 0 }, water = mesh(ribbon(0.135, T + 0.01), patch(phys({ color: '#8fcbe6', roughness: 0.16, clearcoat: LITE ? 0 : 0.6 }), { uniforms: { uT }, color: `float w=fbm(vec3(vO.xz*vec2(5.,5.)+vec2(uT*.12,0.),uT*.1));diffuseColor.rgb=mix(${lin('#8ecbe8')},${lin('#bfe4f3')},smoothstep(.35,.75,w));`, normal: 'normal=bump(normal,w,.02);' }), false); root.add(water);
  await breathe();
  for (const u of [0.13, 0.17, 0.205, 0.235, 0.3, 0.325, 0.36, 0.395, 0.43, 0.47, 0.5, 0.535, 0.565]) { const q = river.getPointAt(u), t = river.getTangentAt(u); k.add(box(0.05, 0.035, 0.42, 0.01), '#fff3e0', q.x, T + 0.012, q.z, { ry: Math.atan2(-t.z, t.x), r: 0.7 }); }
  const S = D.spots; for (const [n, l, w, r] of [['cite', 0.62, 0.15, -0.42], ['stlouis', 0.36, 0.12, -0.62]]) k.add(cyl(1, 0.05, 0.98, 0.02, 30), '#ffe9cf', S[n][0], T, S[n][1], { s: [l / 2, 1, w / 2], ry: r, r: 0.7 });

  await breathe();
  /* ---------- parks ---------- */
  const inPark = (x, z, m = 1) => D.parks.some(([X, Z, a, b, r]) => { const dx = x - X, dz = z - Z, c = Math.cos(r), s = Math.sin(r); return ((dx * c - dz * s) / (a * m)) ** 2 + ((dx * s + dz * c) / (b * m)) ** 2 < 1; });
  await breathe();
  for (const [x, z, a, b, r] of D.parks) { k.add(cyl(1, 0.02, 1, 0.004, 40), '#b9dcbc', x, T - 0.004, z, { s: [a, 1, b], ry: r, r: 0.9 }); const n = Math.round(a * b * (LITE ? 11 : 20)) + 4; for (let i = 0; i < n; i++) { const h = rnd() * TAU, q = Math.sqrt(rnd()) * 0.86, u = Math.cos(h) * a * q, v = Math.sin(h) * b * q; k.add(bits[i % 3], pick(['#7fb58a', '#93c49a', '#6fa77c']), x + u * Math.cos(r) + v * Math.sin(r), T + 0.08, z - u * Math.sin(r) + v * Math.cos(r), { s: 0.075 + rnd() * 0.05, ...leaf }); } }

  await breathe();
  /* ---------- landmarks ---------- */
  const C = '#fff1dc', G = '#e8b04a', at = (n, f) => { k.push(S[n][0], T, S[n][1]); f(); k.pop(); };
  await breathe();
  k.push(S.eiffel[0], T, S.eiffel[1], 0.6); eiffel(k, 0, 0, 0.6, '#d99a55'); k.pop();
  at('arc', () => { k.push(0, 0, 0, 0.45); for (const s of [-1, 1]) k.add(box(0.1, 0.24, 0.15, 0.01), C, s * 0.1, 0, 0); k.add(box(0.31, 0.12, 0.16, 0.012), C, 0, 0.22, 0); k.pop(); });
  at('notredame', () => { k.push(0, 0.05, 0, 0.42); k.add(box(0.36, 0.13, 0.12, 0.012), C, 0.04, 0, 0); k.add(raw(0.34, 0.05, 0.09), '#8f97b5', 0.04, 0.13, 0); for (const s of [-1, 1]) k.add(box(0.075, 0.27, 0.06, 0.008), C, -0.15, 0, s * 0.042); k.add(cyl(0.012, 0.18, 0.002, 0.001, 8), '#8f97b5', 0.06, 0.16, 0); k.pop(); });
  at('louvre', () => k.add(lathe([[0.13, 0], [0, 0.16]], 4), '#bfe3ee', 0, 0, 0, { r: 0.12, ry: 0.4 }));
  at('sacrecoeur', () => { k.add(blobs[0], '#a9d18e', 0, 0, 0, { s: [0.5, 0.2, 0.42], ...leaf }); k.push(0, 0.17, 0); k.add(box(0.2, 0.13, 0.2, 0.01), '#fffaf4', 0, 0, 0); k.add(lathe([[0.07, 0], [0.075, 0.07], [0.06, 0.15], [0.02, 0.2], [0, 0.24]], 20), '#fffaf4', 0, 0.12, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(lathe([[0.03, 0], [0.03, 0.04], [0.015, 0.08], [0, 0.1]], 12), '#fffaf4', a * 0.075, 0.12, b * 0.075); k.pop(); });
  at('pantheon', () => { k.add(box(0.2, 0.12, 0.17, 0.01), C, 0, 0, 0); k.add(lathe([[0.065, 0], [0.065, 0.08], [0.05, 0.13], [0, 0.16]], 20), '#a9b4cf', 0, 0.12, 0); }); at('opera', () => { k.add(box(0.24, 0.12, 0.17, 0.012), C, 0, 0, 0); k.add(lathe([[0.075, 0], [0.06, 0.045], [0, 0.07]], 20), '#7fb8a4', 0, 0.12, 0); k.add(ball(0.016, 8), G, 0, 0.2, 0); });
  await breathe();
  root.add(k.mesh(M));

  await breathe();
  /* ---------- roofs, roofs, roofs ---------- */
  const step = LITE ? 0.27 : 0.205, spots = Object.values(S), giants = [STAGE.phone, STAGE.left, STAGE.right], H = [], tones = ['#ffffff', '#fff6ee', '#ffeede', '#f6f4ff', '#ffe9e4'];
  const near = (x, z, d) => R.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < d * d) || spots.some(([X, Z]) => (X - x) ** 2 + (Z - z) ** 2 < 0.085);
  const feet = (x, z) => giants.findIndex(([X, , Z]) => ((X * 0.9 - x) / 1.35) ** 2 + ((Z - z) / 1.12) ** 2 < 1), duck = []; // houses that make room when a giant arrives
  await breathe();
  for (let x = -8.2; x < 8.2; x += step) for (let z = -4.5; z < 4.5; z += step) { const X = x + (rnd() - 0.5) * 0.07, Z = z + (rnd() - 0.5) * 0.07; if (inPark(X, Z, 1.06) || near(X, Z, 0.27)) continue; const d = D.districts.find((q) => inside(q.p, X, Z)); if (!d || !inside(d.p, X + 0.09, Z) || !inside(d.p, X - 0.09, Z) || !inside(d.p, X, Z + 0.09) || !inside(d.p, X, Z - 0.09)) continue; H.push([X, T - 0.01, Z, d.n * 0.6 + (rnd() > 0.8 ? 0.5 : 0), 0.75 + rnd() * 0.5, 0.7 + rnd() * 0.75, pick(tones)]); }
  await breathe();
  const hk = new Kit(); hk.add(raw(0.15, 0.085, 0.12), '#ffffff', 0, 0, 0, { even: 1, r: 0.8 }); hk.add(lathe([[0.108, 0], [0.085, 0.05], [0, 0.056]], 4), '#c9cfe8', 0, 0.085, 0, { even: 1, ry: PI / 4, s: [1, 1, 0.8], r: 0.5 }); const houses = new THREE.InstancedMesh(hk.mesh(M).geometry, M, H.length), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), e = new THREE.Euler(), v = new V3(), w = new V3(), c = new THREE.Color();
  const house = (i, k1 = 1) => { const [x, y, z, r, s, h] = H[i]; houses.setMatrixAt(i, m4.compose(v.set(x, y - 0.16 * (1 - k1), z), qt.setFromEuler(e.set(0, r, 0)), w.set(s * (0.4 + 0.6 * k1), h * 1.15 * Math.max(0.02, k1), s * (0.4 + 0.6 * k1)))); };
  H.forEach(([x, , z, , , , tone], i) => { house(i); houses.setColorAt(i, c.set(tone)); const f = feet(x, z); if (f >= 0) duck.push([i, f ? 5.775 : 5.655, Math.min(1, Math.hypot(x - giants[f][0] * 0.9, z - giants[f][2]) / 1.35)]); }); let ducked = -1; houses.castShadow = houses.receiveShadow = true; houses.frustumCulled = false; root.add(houses);
  // Two river boats
  await breathe();
  const boats = [0, 1].map((i) => { const b = new Kit(); b.add(box(0.3, 0.035, 0.09, 0.015), i ? '#ee8fa3' : '#fffaf4', 0, 0, 0); b.add(box(0.2, 0.035, 0.065, 0.012), '#bfe3ee', -0.02, 0.034, 0, { r: 0.15 }); const m = b.mesh(M); root.add(m); return m; });

  await breathe();
  /* ---------- crumbs that turn into pins ---------- */
  const B = D.bakeries, n = B.length, order = B.map(([x, z], i) => ({ i, d: Math.hypot(x, z * 1.5) + rnd() * 2.2 })).sort((a, b) => a.d - b.d).reduce((o, q, r) => { o[q.i] = r / n; return o; }, []);
  const pg = lathe([[0, 0], [0.016, 0.03], [0.055, 0.14], [0.1, 0.25], [0.108, 0.31], [0.092, 0.375], [0.05, 0.42], [0, 0.43]], LITE ? 14 : 22), pins = new THREE.InstancedMesh(pg, phys({ roughness: 0.3, clearcoat: LITE ? 0 : 0.8, clearcoatRoughness: 0.2 }), n), dots = new THREE.InstancedMesh(ball(0.056, LITE ? 10 : 14), std({ color: '#fffaf1', roughness: 0.5 }), n), cg = bits[1].clone(); cg.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(cg.attributes.position.count * 2).fill(1), 2));
  const crumbs = new THREE.InstancedMesh(cg, crustMat({ light: '#ffe0a0', mid: '#f2ae55', dark: '#c4702a', flour: 0.3 }), n); for (const o of [pins, dots, crumbs]) { o.castShadow = true; o.frustumCulled = false; root.add(o); } B.forEach(([, , t], i) => pins.setColorAt(i, c.set(KIND[t])));

  await breathe();
  /* ---------- clouds and the giant phone ---------- */
  const cm = std({ color: '#fffaf6', roughness: 1, emissive: '#ffd9cf', emissiveIntensity: 0.25 }), clouds = [[-8.5, 4.2, -3.4, 1.5], [8.8, 3.6, -4.4, 1.7], [5.2, 5.2, -7.5, 1.3], [-4.0, 5.6, -8.4, 1.6], [10.5, 3.0, 1.4, 1.2], [-11.5, 3.0, 1.2, 1.1]].map(([x, y, z, s], i) => { const g = new THREE.Group(); for (const [a, b, d, q] of [[0, 0, 0, 0.62], [0.62, -0.08, 0.1, 0.45], [-0.62, -0.1, -0.05, 0.47], [0.22, 0.26, -0.1, 0.42], [-0.28, 0.2, 0.1, 0.38], [1.02, -0.2, 0, 0.28], [-1.0, -0.2, 0.05, 0.27]]) { const m = new THREE.Mesh(blobs[i % 3], cm); m.position.set(a, b, d); m.scale.set(q * 1.15, q * 0.8, q * 0.9); g.add(m); } g.position.set(x, y, z); g.scale.setScalar(s); g.userData.x = x; root.add(g); return g; });
  const big = phone(screen); big.scale.setScalar(9); root.add(big);

  /** p in scroll units. Crumbs 5.3–5.62, pins fly into the phone 5.72–5.9 */
  const pose = (p, t) => {
    uT.value = t; const tall = view.W / view.H < 0.9, size = tall ? 1.45 : 1.12, rise = back(seg(p, 5.68, 5.8)); clouds.forEach((g, i) => { g.position.x = g.userData.x + 0.5 * Math.sin(t * 0.09 + i * 1.7); });
    boats.forEach((b, i) => { const u = 0.12 + ((t * 0.008 + i * 0.27) % 0.44), q = river.getPointAt(u), d = river.getTangentAt(u); b.position.set(q.x, T + 0.012, q.z); b.rotation.y = Math.atan2(-d.z, d.x); });
    if (ducked !== (ducked = cl((p - 5.6) / 0.3))) { for (const [i, at, far] of duck) house(i, 1 - ss(seg(p, at + 0.02 * far, at + 0.02 * far + 0.025))); houses.instanceMatrix.needsUpdate = true; }
    big.visible = rise > 0.001; big.position.set(STAGE.phone[0], mix(-2.2, STAGE.phone[1], rise) + 0.03 * Math.sin(t * 1.1), STAGE.phone[2]); big.rotation.set(-0.05, 0.1 * Math.sin(t * 0.6) + (1 - rise) * 2.4, 0.02 * Math.sin(t * 0.8)); big.screen.material.emissiveIntensity = 0.04 + 0.96 * sseg(p, 5.8, 5.9);
    B.forEach(([x, z, , top], i) => {
      const s = 5.29 + order[i] * 0.27, fall = seg(p, s, s + 0.05), up = back(seg(p, s + 0.046, s + 0.075)), go = seg(p, 5.72 + order[i] * 0.09, 5.81 + order[i] * 0.09), q = size * (top ? 1.45 : 1) * up * (1 - ss(seg(go, 0.72, 1))), y0 = Math.abs(x) < 8.2 && Math.abs(z) < 4.5 ? T : 0;
      v.set(x, y0 + 0.02 * Math.sin(t * 2.2 + i) * (up > 0.99 ? 1 : 0), z); if (go > 0) { const a = ss(go); w.set(STAGE.phone[0] + (order[i] - 0.5) * 0.9, STAGE.phone[1] + (((i * 0.618) % 1) - 0.5) * 2.4, STAGE.phone[2] + 0.12); v.lerp(w, a); v.y += 1.3 * Math.sin(PI * a) * (0.6 + 0.8 * ((i * 0.37) % 1)); v.z += 1.0 * Math.sin(PI * a); }
      const k1 = Math.max(1e-5, q); pins.setMatrixAt(i, m4.compose(v, qt.setFromEuler(e.set(0, 0, go * 3)), w.setScalar(k1))); v.y += 0.305 * k1; v.z += 0.062 * k1; dots.setMatrixAt(i, m4.compose(v, qt.identity(), w.setScalar(go > 0.02 ? 1e-5 : k1)));
      const cs = fall > 0 && up < 0.6 ? 0.1 * size * (0.8 + 0.5 * ((i * 0.77) % 1)) : 1e-5; crumbs.setMatrixAt(i, m4.compose(v.set(x + (1 - fall) * 0.6 * Math.sin(i), y0 + 0.06 + 9 * (1 - fall * fall), z + (1 - fall) * 0.6 * Math.cos(i)), qt.setFromEuler(e.set(fall * 6 + i, i, fall * 4)), w.setScalar(cs)));
    });
    for (const o of [pins, dots, crumbs]) o.instanceMatrix.needsUpdate = true; pins.visible = dots.visible = p > 5.29 && p < 5.95; crumbs.visible = p > 5.28 && p < 5.66;
  };
  return { root, pose, count: n };
}

/** Smoke from the chimneys and three pigeons, for the rooftop shot. */
export function buildRoofs() {
  const root = new THREE.Group(), k = new Kit(), M = worldMat({ value: 1 }); root.visible = false;
  const pigeon = (x, y, z, r, s = 1) => { k.push(x, y, z, r, s); k.add(blobs[0], '#a7a3bd', 0, 0.17, 0, { s: [0.13, 0.115, 0.19], rx: -0.25, r: 0.8 }); k.add(ball(0.075, 14), '#8d93b8', 0, 0.33, 0.14, { r: 0.7 }); k.add(lathe([[0.075, 0], [0.085, 0.05], [0.06, 0.12]], 14), '#7fb09a', 0, 0.21, 0.11, { rx: 0.4, r: 0.35 }); k.add(rod([0, 0.325, 0.2], [0, 0.31, 0.25], 0.016, 5), '#f0a15e', 0, 0, 0); for (const q of [-1, 1]) { k.add(ball(0.013, 7), '#2a0f0c', q * 0.062, 0.35, 0.17, { r: 0.1 }); k.add(rod([q * 0.04, 0.1, 0], [q * 0.045, 0, 0.02], 0.009, 5), '#ee8f7c', 0, 0, 0); k.add(blobs[1], '#8f8bab', q * 0.1, 0.18, -0.03, { s: [0.04, 0.08, 0.16], rx: -0.25, r: 0.8 }); } k.add(box(0.1, 0.02, 0.16, 0.008), '#8f8bab', 0, 0.13, -0.24, { rx: 0.25 }); k.pop(); };
  pigeon(1.55, 12.86, -1.75, 0.5, 1.15); pigeon(2.15, 12.86, -1.95, -0.7, 1.05); pigeon(-1.1, 12.86, -1.8, 0.9, 1.1); k.add(bits[0], '#f2ae55', 1.95, 12.93, -1.6, { s: 0.07 }); root.add(k.mesh(M));
  const puff = canvasTex(96, 96, (g) => { const r = g.createRadialGradient(48, 48, 0, 48, 48, 48); r.addColorStop(0, 'rgba(255,246,238,.6)'); r.addColorStop(0.6, 'rgba(255,236,226,.22)'); r.addColorStop(1, 'rgba(255,236,226,0)'); g.fillStyle = r; g.fillRect(0, 0, 96, 96); }), smoke = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false })); s.userData = { o: [[-3.7, 14.2, -2.6], [3.6, 14.2, -2.2], [-1.95, 9, -8]][i % 3], f: rnd() }; root.add(s); return s; });
  return { root, pose: (p, t) => { smoke.forEach((s, i) => { const { o, f } = s.userData, q = (t * 0.085 + f) % 1; s.position.set(o[0] - q * 2.6 + 0.3 * Math.sin(t * 0.7 + i), o[1] + q * 6, o[2] - q * 1.4); s.scale.setScalar(0.6 + q * 3.4); s.material.opacity = Math.sin(PI * Math.pow(q, 0.6)) * 0.75; }); } };
}
export { col, torus };
