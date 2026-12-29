// The corner bakery seen from the street, at dawn.
import { THREE, Kit, K, PI, TAU, box, raw, lathe, cyl, ball, torus, tube, rod, extrude, slab, mesh, std, canvasTex, breathe } from './core.js';
import { worldMat, glass, sign, gold, tree, topiary, flowers } from './world.js';
import { baguette, baguetteMat, lean, croissantMat, many } from './bread.js';

/** Where Gustave sits and where his croissant lands. */
export const SEAT = { x: -3.3, y: 0.46, z: 1.5, ry: 0.42 }, TABLE = { x: -2.42, y: 0.785, z: 2.28 };
export const DOOR = { w: 0.78, h: 2.5, z: -0.12 }; // half width, height
const GREEN = '#1f5a57', GREEN2 = '#2a6d69', STONE = '#f2dcc4', IRON = '#2e2a33', CREAM = '#fff1df', PINK = '#f29aa8';
const paint = { k: K.paint, r: 0.38 };

export async function buildStreet(G, L) {
  const root = new THREE.Group(), uLit = { value: 0.3 }, M = worldMat(uLit), k = new Kit(), gl = new Kit(), far = new Kit();

  await breathe();
  /* ---------- ground ---------- */
  k.add(new THREE.PlaneGeometry(40, 3.6, 1, 1).rotateX(-PI / 2), '#cfb3a6', 0, 0, 1.6, { k: K.asphalt, r: 0.72 });
  k.add(new THREE.PlaneGeometry(9.2, 30).rotateX(-PI / 2), '#b79f97', -8.9, -0.1, -15.2, { k: K.cobble, r: 0.6 });
  k.add(box(40, 0.16, 0.2, 0.03), '#d9c2b4', 0, -0.155, 3.45, { r: 0.7 });
  k.add(new THREE.PlaneGeometry(60, 30, 1, 1).rotateX(-PI / 2), '#a48f8b', 0, -0.13, 18.3, { k: K.cobble, r: 0.6 });
  k.add(new THREE.PlaneGeometry(130, 130).rotateX(-PI / 2), '#b79f97', 0, -0.16, -8, { k: K.cobble, r: 0.6 });

  await breathe();
  /* ---------- shop front: painted wood ---------- */
  const Z = 0.1;
  k.add(box(8.6, 0.12, 0.34, 0.02), '#c9b3a4', 0, 0, 0.02, { r: 0.8 });
  const panel = (x, y, w, h, z = Z + 0.05) => { k.add(slab(w, h, 0.012, 0.03, 0.008, 4), GREEN2, x, y + h / 2, z, paint); k.add(slab(w - 0.09, h - 0.09, 0.01, 0.022, 0.012, 4), GREEN, x, y + h / 2, z + 0.022, paint); };
  await breathe();
  for (const x of [-4.14, 4.14, -1.05, 1.05]) {
    k.add(box(0.34, 2.96, 0.24, 0.012), GREEN, x, 0.1, Z - 0.04, paint); panel(x, 0.2, 0.26, 0.5, Z + 0.075); panel(x, 0.82, 0.26, 1.86, Z + 0.075);
    k.add(box(0.4, 0.1, 0.3, 0.02), GREEN2, x, 2.94, Z - 0.03, paint); k.add(box(0.4, 0.14, 0.3, 0.02), GREEN2, x, 0.1, Z - 0.03, paint); k.add(cyl(0.035, 0.02, 0.035, 0.006), '#e9b85a', x, 2.83, Z + 0.1, { ...gold, rx: PI / 2 });
  }
  await breathe();
  for (const s of [-1, 1]) {
    const cx = s * 2.6, w = 2.76;
    k.add(box(w, 0.66, 0.16, 0.01), GREEN, cx, 0.1, Z - 0.05, paint); for (const q of [-0.92, 0, 0.92]) panel(cx + q, 0.17, 0.82, 0.48, Z + 0.02);
    k.add(box(w, 0.07, 0.34, 0.02), GREEN2, cx, 0.74, Z, paint);
    // Frame, transom and slim bars
    k.add(raw(w - 0.01, 0.09, 0.128), GREEN, cx, 2.5, Z, paint); k.add(raw(w - 0.01, 0.09, 0.128), GREEN, cx, 2.97, Z, paint); for (const q of [-1, 1]) k.add(raw(0.07, 2.3, 0.12), GREEN, cx + q * (w / 2 - 0.03), 0.78, Z, paint);
    k.add(raw(0.05, 1.75, 0.08), GREEN, cx, 0.8, Z, paint); for (let i = 1; i < 6; i++) k.add(raw(0.03, 0.42, 0.06), GREEN, cx - w / 2 + (w * i) / 6, 2.56, Z, paint);
    gl.add(new THREE.PlaneGeometry(w, 2.2), '#ffffff', cx, 1.88, Z + 0.01);
    awning(k, cx + s * 0.08, 2.98, Z + 0.1, w - 0.06);
  }
  await breathe();
  /* door frame and transom; the leaves are separate so they can open */
  k.add(raw(1.74, 0.1, 0.2), GREEN, 0, DOOR.h + 0.02, -0.02, paint); k.add(raw(1.74, 0.1, 0.2), GREEN, 0, 2.984, -0.02, paint); for (const s of [-1, 1]) k.add(raw(0.08, 2.96, 0.34), GREEN, s * (DOOR.w + 0.05), 0.02, -0.06, paint);
  gl.add(new THREE.PlaneGeometry(1.56, 0.36), '#ffffff', 0, 2.8, -0.02); for (const q of [-0.4, 0, 0.4]) k.add(raw(0.03, 0.4, 0.05), GREEN, q, 2.6, -0.02, paint);
  k.add(box(1.7, 0.06, 0.62, 0.02), '#e3cfc0', 0, 0, 0.18, { r: 0.6 });

  await breathe();
  /* fascia with the carved name */
  k.add(box(8.66, 0.8, 0.26, 0.015), GREEN, 0, 3.06, Z - 0.02, paint); k.add(slab(8.4, 0.62, 0.015, 0.02, 0.006, 4), GREEN2, 0, 3.46, Z + 0.105, paint);
  await breathe();
  for (const y of [3.17, 3.75]) k.add(raw(8.3, 0.014, 0.012), '#edbf62', 0, y - 0.007, Z + 0.13, gold); for (const x of [-4.15, 4.15]) k.add(raw(0.014, 0.58, 0.012), '#edbf62', x, 3.17, Z + 0.13, gold);
  sign(k, L, 'BOULANGERIE', 0.5, 0.055, 0, 3.285, Z + 0.12, '#f6c768', { track: 0.1, g: 0.1 });
  sign(k, L, 'PÂTISSERIE', 0.17, 0.03, -3.15, 3.4, Z + 0.12, '#f6c768', { track: 0.12, g: 0.1 }); sign(k, L, 'VIENNOISERIE', 0.17, 0.03, 3.12, 3.4, Z + 0.12, '#f6c768', { track: 0.1, g: 0.1 });
  k.add(box(8.8, 0.08, 0.42, 0.02), GREEN2, 0, 3.86, Z + 0.02, paint); k.add(box(8.95, 0.09, 0.56, 0.03), STONE, 0, 3.94, Z + 0.03, { k: K.stone });
  await breathe();
  for (let i = 0; i < 44; i++) k.add(raw(0.09, 0.07, 0.09), GREEN, -4.2 + (i * 8.4) / 43, 3.8, Z + 0.17, paint);
  // Swan-neck lamps over the name
  await breathe();
  for (const x of [-3.15, -1.1, 1.1, 3.12]) { k.add(tube([[0, 0, 0], [0, 0.2, 0.1], [0, 0.26, 0.32], [0, 0.14, 0.46]], 0.013, 18, 7), '#d9a64c', x, 3.92, Z + 0.24, gold); k.add(lathe([[0.02, 0.1], [0.05, 0.08], [0.1, 0], [0.095, 0], [0.04, 0.07], [0, 0.08]], 20), GREEN2, x, 3.97, Z + 0.71, { r: 0.35, rx: -0.45 }); k.add(ball(0.04, 12), '#ffd79a', x, 3.985, Z + 0.7, { g: 5 }); }
  // Lanterns by the door
  await breathe();
  for (const s of [-1, 1]) { k.push(s * 1.05, 2.28, Z + 0.1); k.add(tube([[0, 0.2, 0], [0, 0.3, 0.1], [0, 0.26, 0.2], [0, 0.19, 0.2]], 0.012, 14, 7), '#d9a64c', 0, 0, 0, gold); k.add(lathe([[0, 0.2], [0.02, 0.19], [0.085, 0.13], [0.09, 0.12], [0, 0.12]], 6), IRON, 0, 0, 0.2, { r: 0.4, m: 0.6 }); k.add(lathe([[0, -0.09], [0.05, -0.09], [0.075, 0.12], [0, 0.12]], 6), '#ffd08a', 0, 0, 0.2, { g: 2.4 }); k.add(lathe([[0, -0.13], [0.02, -0.12], [0.055, -0.09], [0, -0.085]], 6), IRON, 0, 0, 0.2, { r: 0.4, m: 0.6 }); k.pop(); }

  await breathe();
  /* ---------- the building above ---------- */
  const TOP = 10.2;
  k.add(raw(8.7, TOP - 4.02, 7), STONE, 0, 4.02, -3.5, { k: K.stone, r: 0.85, even: 1 });
  k.add(raw(0.36, 4, 6.8), STONE, -4.17, 0, -3.55, { k: K.stone, r: 0.85, even: 1 }); k.add(raw(0.36, 4, 6.8), STONE, 4.17, 0, -3.55, { k: K.stone, r: 0.85, even: 1 }); k.add(raw(8.7, 4, 0.2), STONE, 0, 0, -6.98, { k: K.stone, r: 0.85, even: 1 });
  await breathe();
  for (const y of [6.95, 9.95]) { k.add(box(8.9, 0.13, 0.3, 0.02), '#f7e4cf', 0, y, 0.02, { r: 0.8 }); k.add(box(0.3, 0.13, 7.2, 0.02), '#f7e4cf', -4.37, y, -3.5, { r: 0.8 }); }
  k.add(box(9.1, 0.18, 0.55, 0.04), '#f7e4cf', 0, TOP - 0.02, 0.1, { r: 0.8 }); for (let i = 0; i < 24; i++) k.add(box(0.13, 0.2, 0.3, 0.02), '#ecd3b9', -4.25 + (i * 8.5) / 23, TOP - 0.22, 0.12, { r: 0.8 });
  const win = (x, y, h, lit, z = 0, ry = 0) => {
    k.push(x, y, z, ry); const w = 1.02; k.add(raw(w + 0.3, h + 0.22, 0.1), '#f7e4cf', 0, -0.05, 0.02, { r: 0.8 }); k.add(raw(w - 0.03, h - 0.03, 0.1), '#6b5a68', 0, 0.012, 0.03, { r: 0.4 });
    k.add(raw(w - 0.12, h - 0.1, 0.03), lit ? '#ffc983' : '#8d8fae', 0, 0.05, 0.076, { r: 0.18, m: lit ? 0 : 0.35, g: lit ? 0.95 : 0 });
    if (lit) for (const s of [-1, 1]) k.add(raw(0.2, h - 0.14, 0.02), '#ffe9cf', s * 0.31, 0.07, 0.1, { r: 0.9, g: 0.45 });
    for (const s of [-1, 1]) k.add(raw(0.07, h, 0.08), CREAM, s * (w / 2 - 0.035), 0, 0.1, { r: 0.5 }); k.add(raw(0.09, h - 0.01, 0.086), CREAM, 0, 0.004, 0.1, { r: 0.5 }); for (const q of [0, 0.42, 0.72, 1]) k.add(raw(w - 0.01, q % 1 ? 0.035 : 0.07, 0.074), CREAM, 0, (h - 0.07) * q, 0.1, { r: 0.5 });
    k.add(box(w + 0.44, 0.12, 0.24, 0.02), '#f7e4cf', 0, h + 0.13, 0.08, { r: 0.8 }); k.add(box(0.2, 0.3, 0.2, 0.03), '#ecd3b9', 0, h - 0.03, 0.08, { r: 0.8 });
    for (const s of [-1, 1]) { k.add(box(0.3, h, 0.05, 0.01), '#a9c0bd', s * (w / 2 + 0.335), 0, 0.093, paint); for (let i = 0; i < 16; i++) k.add(raw(0.23, 0.03, 0.03), '#93aeab', s * (w / 2 + 0.335), 0.1 + (i * (h - 0.25)) / 15, 0.12, { rx: 0.5, r: 0.5 }); } k.pop();
  };
  const X4 = [-3.05, -1.02, 1.02, 3.05];
  X4.forEach((x, i) => { win(x, 4.35, 2.2, [0, 1, 0, 0][i]); win(x, 7.25, 2.05, [0, 0, 0, 1][i]); }); for (const z of [-2, -4.6]) for (const y of [4.35, 7.25]) win(-4.35, y, 2.1, (z === -2) === (y > 5), z, -PI / 2); for (const x of X4) win(x, 7.25, 2.05, x < 0 && x > -2, -7.0, PI);
  // Balcony with wrought iron
  const rail = (x0, x1, y, z) => {
    const w = x1 - x0, cx = (x0 + x1) / 2; k.add(raw(w, 0.035, 0.05), IRON, cx, y + 0.86, z, { r: 0.4, m: 0.5 }); k.add(raw(w, 0.025, 0.03), IRON, cx, y + 0.09, z, { r: 0.4, m: 0.5 }); k.add(raw(w, 0.02, 0.03), IRON, cx, y + 0.7, z, { r: 0.4, m: 0.5 });
    const n = Math.round(w / 0.24); for (let i = 0; i <= n; i++) { const x = x0 + (w * i) / n; k.add(rod([x, y + 0.02, z], [x, y + 0.86, z], 0.009, 5), IRON, 0, 0, 0, { r: 0.4, m: 0.5 }); if (i < n) { const c = x + w / n / 2; k.add(torus(0.07, 0.008, TAU, 16, 5), IRON, c, y + 0.5, z, { r: 0.4, m: 0.5 }); k.add(torus(0.045, 0.007, TAU, 14, 5), IRON, c, y + 0.28, z, { r: 0.4, m: 0.5 }); k.add(torus(0.032, 0.007, TAU, 12, 5), IRON, c, y + 0.62, z, { r: 0.4, m: 0.5 }); } }
  };
  k.add(box(8.7, 0.13, 0.74, 0.03), '#f7e4cf', 0, 4.1, 0.36, { r: 0.8 }); rail(-4.28, 4.28, 4.22, 0.68); for (const x of [-4, -2, 0, 2, 4]) k.add(extrude(new THREE.Shape([[0, 0], [0.5, 0], [0.42, -0.08], [0.1, -0.2], [0, -0.3]].map((a) => new THREE.Vector2(...a))), 0.16, 0.012), '#ecd3b9', x + 0.08, 4.12, 0.04, { ry: -PI / 2, r: 0.8 });
  await breathe();
  for (const x of X4) rail(x - 0.62, x + 0.62, 7.16, 0.16);
  await breathe();
  for (const x of [-3.05, 1.02, 3.05]) flowers(k, x, 4.24, 0.52, 1.1); flowers(k, -1.02, 7.2, 0.24, 1.0);
  // Zinc roof, dormers and chimneys
  k.add(extrude(new THREE.Shape([[-3.5, 0], [3.5, 0], [2.9, 1.9], [2.2, 2.5], [-2.2, 2.5], [-2.9, 1.9]].map((a) => new THREE.Vector2(...a))), 8.6, 0.02), '#8d93ab', 4.3, TOP + 0.16, -3.5, { ry: -PI / 2, k: K.slate, r: 0.5, m: 0.15 });
  await breathe();
  for (const x of [-2.6, 0, 2.6]) { k.push(x, TOP + 0.2, -0.35); k.add(raw(0.96, 1.4, 1.2), '#f7e4cf', 0, 0, -0.35, { r: 0.8 }); k.add(raw(0.66, 1.1, 0.04), x ? '#8d8fae' : '#ffc983', 0, 0.12, 0.26, { g: x ? 0 : 0.9, r: 0.2 }); k.add(raw(0.05, 1.1, 0.06), CREAM, 0, 0.12, 0.27); k.add(raw(0.66, 0.05, 0.06), CREAM, 0, 0.7, 0.27); k.add(cyl(0.6, 1.4, 0.6, 0.02, 30), '#8d93ab', 0, 1.36, -1.05, { rx: PI / 2, s: [1, 1, 0.42], r: 0.45, m: 0.2 }); k.pop(); }
  await breathe();
  for (const [x, z] of [[-3.7, -2.6], [3.6, -2.2]]) { k.add(box(0.7, 3.4, 1.7, 0.03), '#e5bfa6', x, TOP + 0.2, z, { k: K.stone }); for (let i = 0; i < 4; i++) k.add(cyl(0.11, 0.4, 0.09), '#cf7c58', x, TOP + 3.6, z - 0.6 + i * 0.4, { r: 0.8 }); }

  await breathe();
  /* hanging golden croissant */
  await breathe();
  k.push(-4.32, 0, 0.34); k.add(rod([0, 3.0, 0], [-0.95, 3.0, 0], 0.018, 7), IRON, 0, 0, 0, { r: 0.4, m: 0.6 }); k.add(tube([[0, 2.55, 0], [-0.3, 2.66, 0], [-0.55, 2.9, 0], [-0.62, 3.0, 0]], 0.013, 18, 6), IRON, 0, 0, 0, { r: 0.4, m: 0.6 }); k.add(torus(0.1, 0.011, PI * 1.6, 22, 6), IRON, -0.2, 2.87, 0, { r: 0.4, m: 0.6 }); for (const x of [-0.42, -0.86]) k.add(rod([x, 3.0, 0], [x, 2.84, 0], 0.007, 5), IRON, 0, 0, 0, { r: 0.4, m: 0.6 }); k.pop();
  const gc = mesh(G.croissant, croissantMat({ light: '#ffe08e', mid: '#f2ab3e', dark: '#c4711f', scale: 0.7, coat: 1 })); gc.scale.setScalar(0.62); gc.position.set(-4.96, 2.52, 0.34); root.add(gc);

  await breathe();
  /* ---------- on the pavement ---------- */
  topiary(k, -1.46, 0.56); topiary(k, 1.52, 0.52);
  // Blackboard
  await breathe();
  k.push(2.12, 0, 1.25, -0.24); for (const s of [-1, 1]) { k.add(box(0.62, 1.0, 0.035, 0.01), '#a8693c', 0, 0.02, s * 0.13, { rx: -s * 0.13, k: K.wood, r: 0.7 }); } k.add(box(0.5, 0.76, 0.02, 0.006), '#2b3a3a', 0, 0.15, 0.137, { rx: -0.13, r: 0.9 }); k.pop();
  const chalk = canvasTex(300, 450, (g) => { g.fillStyle = '#fff4e4'; g.strokeStyle = '#ffc9d3'; g.textAlign = 'center'; g.font = '700 52px Fraunces, serif'; g.fillText('Bonjour !', 150, 80); g.lineWidth = 4; g.beginPath(); g.moveTo(60, 108); g.quadraticCurveTo(150, 124, 240, 106); g.stroke(); g.font = '600 38px Fraunces, serif'; g.fillStyle = '#ffdca0'; g.fillText('Croissant', 150, 185); g.fillText('Tradition', 150, 245); g.fillText('Flan', 150, 305); g.fillStyle = '#ffc9d3'; g.font = '700 34px Nunito, sans-serif'; g.fillText('tout chaud', 150, 385); });
  document.fonts?.ready.then(() => Promise.all(['700 52px Fraunces', '600 38px Fraunces', '700 34px Nunito'].map((f) => document.fonts.load(f)))).then(() => chalk.paint());
  const ch = mesh(new THREE.PlaneGeometry(0.48, 0.72), std({ map: chalk, transparent: true, roughness: 0.95, depthWrite: false }), false); const cg = new THREE.Group(); cg.position.set(2.12, 0, 1.25); cg.rotation.y = -0.24; ch.position.set(0, 0.55, 0.103); ch.rotation.x = -0.13; cg.add(ch); root.add(cg);
  // Café table, a chair, and a rattan bench wide enough for Gustave
  rattanBench(k, SEAT.x, SEAT.z, SEAT.ry);
  await breathe();
  k.push(TABLE.x, 0, TABLE.z, 0.3); k.add(cyl(0.36, 0.035, 0.36, 0.012, 40), '#f7ece2', 0, 0.74, 0, { r: 0.25 }); k.add(torus(0.36, 0.014, TAU, 50, 8), '#d9a64c', 0, 0.757, 0, { ...gold, rx: PI / 2 }); k.add(cyl(0.026, 0.74), IRON, 0, 0, 0, { r: 0.4, m: 0.6 }); for (let i = 0; i < 3; i++) k.add(tube([[0, 0.16, 0], [0.12, 0.1, 0], [0.26, 0.015, 0]], 0.017, 10, 6), IRON, 0, 0, 0, { ry: (i * TAU) / 3, r: 0.4, m: 0.6 });
  k.add(lathe([[0, 0], [0.1, 0], [0.165, 0.018], [0.16, 0.022], [0.1, 0.008], [0, 0.008]], 40), CREAM, 0, 0.777, 0, { r: 0.2 });
  await breathe();
  for (const [x, z, r] of [[0.68, -0.05, -PI / 2 + 0.2]]) { k.push(x, 0, z, r); const c = '#c98a4a', o = { r: 0.55 }; k.add(cyl(0.21, 0.03, 0.21, 0.012, 30), PINK, 0, 0.45, 0, { k: K.wicker, r: 0.8 }); for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) k.add(rod([a * 0.15, 0.45, b * 0.14], [a * 0.19, 0.01, b * 0.19], 0.014, 6), c, 0, 0, 0, o); k.add(tube([[-0.18, 0.46, -0.15], [-0.2, 0.75, -0.2], [-0.14, 0.92, -0.22], [0, 0.96, -0.23], [0.14, 0.92, -0.22], [0.2, 0.75, -0.2], [0.18, 0.46, -0.15]], 0.015, 34, 7), c, 0, 0, 0, o); k.add(slab(0.32, 0.3, 0.12, 0.02, 0.008, 10), PINK, 0, 0.74, -0.21, { rx: -0.1, k: K.wicker, r: 0.8 }); k.pop(); } k.pop();
  bicycle(k, 3.35, 0.72);
  tree(k, 7.9, 2.6, 1.1, '#93bf78'); lamppost(k, 5.35, 2.9);

  await breathe();
  /* The other buildings are drawings: sketch.js. Here, just the trees and lamps of the square */
  await breathe();
  for (const [x, z] of [[-15.5, -26.5], [-19.4, -27], [-23.3, -26], [-27.4, -24.5]]) tree(far, x, z, 1.25, '#b9cf9c');
  lamppost(far, -13.4, -25.5); lamppost(far, -21.5, -25.5);

  await breathe();
  const main = k.mesh(M), back = far.mesh(M, false); root.add(main, back);
  await breathe();
  const panes = gl.mesh(glass()); panes.castShadow = false; panes.renderOrder = 4; root.add(panes);

  await breathe();
  /* bread in the bicycle basket */
  await breathe();
  root.add(many(baguette({ seed: 3 }), baguetteMat({ flour: 0.4 }), [[-0.05, 0.02, -0.08, 0.05, 1.3], [0.06, -0.04, 0.1, -0.06, 1.9], [0.0, 0.07, 0.0, 0.11, 1.6]].map(([x, z, X, Z, r]) => lean([3.98 + x, 0.82, 0.72 + z], [3.98 + X, 1.1, 0.72 + Z], r, 1, 0.7))));

  await breathe();
  /* door leaves, hinged on each side */
  const leaves = [-1, 1].map((s) => {
    const g = new THREE.Group(), d = new Kit(), w = DOOR.w - 0.01, h = DOOR.h - 0.05; g.position.set(s * DOOR.w, 0.05, DOOR.z); const X = -s * w / 2;
    for (const q of [-1, 1]) d.add(raw(0.085, h, 0.05), GREEN, X + q * (w / 2 - 0.043), 0, 0, paint); d.add(raw(w - 0.012, 0.1, 0.044), GREEN, X, h - 0.104, 0, paint); d.add(raw(w - 0.012, 0.66, 0.044), GREEN, X, 0.004, 0, paint); d.add(slab(w - 0.24, 0.44, 0.01, 0.02, 0.008, 4), GREEN2, X, 0.35, 0.022, paint); d.add(raw(w - 0.012, 0.05, 0.044), GREEN, X, 1.72, 0, paint);
    d.add(tube([[0, 0, 0], [0.01, 0.02, 0.06], [0.01, 0.3, 0.06], [0, 0.32, 0]], 0.013, 18, 8), '#edbf62', -s * (w - 0.045), 0.98, 0.025, gold); g.add(d.mesh(M)); const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.16, h - 0.74), glass()); p.position.set(X, 0.64 + (h - 0.74) / 2, 0); p.renderOrder = 4; g.add(p);
    if (s === 1) { // the plate: gold leaf on dark green, so the name reads from the pavement
      const PW = 0.58, PH = 0.36, Y = 1.42, c = canvasTex(928, 576, (q) => {
        q.fillStyle = '#0c312f'; q.fillRect(0, 0, 928, 576); q.strokeStyle = '#f0bf5a'; q.lineWidth = 11; q.beginPath(); q.roundRect(34, 34, 860, 508, 46); q.stroke(); q.textAlign = 'center';
        for (const [w, z, y] of [['Chez', 172, 236], ['Miette', 232, 458]]) { const l = q.createLinearGradient(0, y - z * 0.72, 0, y); l.addColorStop(0, '#ffe9a8'); l.addColorStop(0.45, '#ffc956'); l.addColorStop(1, '#eda534'); q.font = `700 ${z}px Fraunces, serif`; q.fillStyle = 'rgba(0,0,0,.45)'; q.fillText(w, 467, y + 6); q.fillStyle = l; q.fillText(w, 464, y); }
      }); document.fonts?.ready.then(() => document.fonts.load('700 104px Fraunces')).then(() => c.paint());
      const pk = new Kit(); pk.add(slab(PW + 0.03, PH + 0.03, 0.045, 0.02, 0.005, 8), '#e9b85a', 0, 0, 0, gold); const plate = pk.mesh(M); plate.position.set(X, Y, 0.008); g.add(plate);
      const n = mesh(new THREE.PlaneGeometry(PW, PH), std({ map: c, roughness: 0.34, emissive: '#fff', emissiveMap: c, emissiveIntensity: 0.26 }), false); n.position.set(X, Y, 0.0305); g.add(n); }
    root.add(g); return g;
  });
  return { root, uLit, mat: M, door(o) { leaves[0].rotation.y = o * 1.75; leaves[1].rotation.y = -o * 1.75; }, gc };
}

function rattanBench(k, x, z, ry) {
  const c = '#c98a4a', o = { r: 0.55 }; k.push(x, 0, z, ry); k.add(slab(1.46, 1.3, 0.16, 0.05, 0.015, 12).rotateX(-PI / 2), CREAM, 0, 0.39, 0, { k: K.wicker, r: 0.8 }); k.add(tube([[-0.68, 0.42, 0.65], [0.68, 0.42, 0.65]], 0.022, 8, 7), c, 0, 0, 0, o);
  for (const s of [-1, 1]) { k.add(rod([s * 0.62, 0.4, 0.58], [s * 0.66, 0.01, 0.62], 0.022, 7), c, 0, 0, 0, o); k.add(rod([s * 0.62, 0.4, -0.6], [s * 0.66, 0.01, -0.66], 0.022, 7), c, 0, 0, 0, o); k.add(tube([[s * 0.71, 0.42, 0.55], [s * 0.77, 0.7, 0.5], [s * 0.78, 0.8, 0], [s * 0.74, 0.88, -0.66]], 0.02, 20, 7), c, 0, 0, 0, o); }
  k.add(tube([[-0.7, 0.42, -0.66], [-0.75, 0.9, -0.7], [-0.6, 1.2, -0.73], [0, 1.28, -0.74], [0.6, 1.2, -0.73], [0.75, 0.9, -0.7], [0.7, 0.42, -0.66]], 0.024, 44, 8), c, 0, 0, 0, o); k.add(slab(1.3, 0.62, 0.2, 0.025, 0.008, 12), PINK, 0, 0.86, -0.72, { rx: -0.08, k: K.wicker, r: 0.8 }); k.pop();
}
function awning(k, cx, y, z, w) {
  const n = 12, sw = w / n, out = 0.95, drop = 0.46, sl = Math.atan2(drop, out), len = Math.hypot(out, drop);
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + sw * (i + 0.5), c = i % 2 ? '#fff3e4' : '#ee8fa3', o = { r: 0.85, even: 1 };
    k.add(raw(sw, 0.018, len).translate(0, 0, len / 2), c, x, y, z, { ...o, rx: sl });
    const s = new THREE.Shape(); s.moveTo(-sw / 2, 0); s.lineTo(-sw / 2, -0.12); s.absarc(0, -0.12, sw / 2, PI, TAU); s.lineTo(sw / 2, 0); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: false, curveSegments: 9 }), c, x, y - drop + 0.01, z + out - 0.012, o);
  }
  for (const s of [-1, 1]) k.add(rod([cx + s * (w / 2 - 0.04), y - 0.5, z - 0.02], [cx + s * (w / 2 - 0.04), y - drop - 0.01, z + out - 0.03], 0.012, 6), '#2e2a33', 0, 0, 0, { r: 0.4, m: 0.6 }); k.add(rod([cx - w / 2 + 0.02, y - drop - 0.005, z + out - 0.02], [cx + w / 2 - 0.02, y - drop - 0.005, z + out - 0.02], 0.014, 6), '#2e2a33', 0, 0, 0, { r: 0.4, m: 0.6 });
}
function lamppost(k, x, z) {
  const I = '#33505a', o = { r: 0.4, m: 0.4 }; k.push(x, 0, z); k.add(lathe([[0, 0], [0.2, 0], [0.2, 0.08], [0.13, 0.14], [0.12, 0.5], [0.15, 0.55], [0.07, 0.66], [0.05, 1.2], [0.065, 1.24], [0.045, 1.3], [0.036, 3.1], [0.06, 3.14], [0.03, 3.2], [0, 3.2]], 20), I, 0, 0, 0, o); k.add(rod([-0.24, 2.92, 0], [0.24, 2.92, 0], 0.013, 6), I, 0, 0, 0, o);
  k.add(lathe([[0, 3.2], [0.1, 3.22], [0.17, 3.62], [0, 3.62]], 6), '#ffd79a', 0, 0, 0, { g: 2.2 }); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; k.add(rod([0.1 * Math.sin(a), 3.21, 0.1 * Math.cos(a)], [0.175 * Math.sin(a), 3.63, 0.175 * Math.cos(a)], 0.01, 5), I, 0, 0, 0, o); } k.add(lathe([[0.2, 3.62], [0.2, 3.65], [0.09, 3.78], [0.05, 3.86], [0.03, 3.95], [0, 3.97]], 6), I, 0, 0, 0, o); k.pop();
}
function bicycle(k, x, z) {
  const M = '#f29aa8', D = '#2b2228', S = '#e8dccb', met = { r: 0.35, m: 0.5 }; k.push(x, 0, z, -0.06);
  for (const q of [-0.56, 0.56]) { k.add(torus(0.36, 0.021, TAU, 54, 10), D, q, 0.38, 0, { r: 0.7 }); k.add(torus(0.335, 0.012, TAU, 54, 8), S, q, 0.38, 0, met); for (let i = 0; i < 12; i++) { const a = (i * PI) / 12; k.add(rod([-0.33 * Math.cos(a), -0.33 * Math.sin(a), 0], [0.33 * Math.cos(a), 0.33 * Math.sin(a), 0], 0.0022, 4), S, q, 0.38, 0, met); } k.add(torus(0.4, 0.02, PI * 0.8, 30, 8), M, q, 0.38, 0, { s: [1, 1, 2], rz: PI * 0.12, r: 0.35 }); }
  for (const [a, b] of [[[-0.56, 0.38, 0], [-0.17, 0.84, 0]], [[-0.56, 0.38, 0], [-0.06, 0.34, 0]], [[-0.06, 0.34, 0], [-0.21, 0.94, 0]], [[-0.06, 0.34, 0], [0.38, 0.8, 0]], [[-0.17, 0.72, 0], [0.38, 0.92, 0]], [[0.56, 0.38, 0], [0.35, 1.06, 0]]]) k.add(rod(a, b, 0.019, 8), M, 0, 0, 0, { r: 0.35 });
  k.add(box(0.26, 0.06, 0.15, 0.028), '#9a5a36', -0.23, 0.95, 0, { r: 0.6 }); k.add(tube([[0.2, 1.1, -0.26], [0.34, 1.12, -0.18], [0.35, 1.08, 0], [0.34, 1.12, 0.18], [0.2, 1.1, 0.26]], 0.014, 22, 7), S, 0, 0, 0, met); for (const s of [-1, 1]) k.add(rod([0.22, 1.1, s * 0.25], [0.1, 1.09, s * 0.27], 0.021, 7), '#9a5a36', 0, 0, 0, { r: 0.6 }); k.add(torus(0.1, 0.01, TAU, 26, 7), S, -0.06, 0.34, 0.05, met); k.add(rod([-0.06, 0.34, 0.06], [0.06, 0.22, 0.08], 0.011, 6), S, 0, 0, 0, met); k.add(ball(0.055, 14), '#ffe0a8', 0.48, 0.96, 0, { g: 1.2 });
  k.add(lathe([[0, 0], [0.15, 0], [0.19, 0.26], [0.205, 0.265], [0.205, 0.285], [0.18, 0.285], [0.14, 0.02], [0, 0.02]], 26), '#c98f58', 0.63, 0.78, 0, { k: K.basket, r: 0.85, s: [1, 1, 1.15] }); k.pop();
}
