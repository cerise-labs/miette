// Behind the shop, at four in the morning: the bakehouse where croissants are made.
// Built looking towards -z like the shop, then turned round so its door opens on the back yard.
import { THREE, V3, Kit, K, PI, TAU, box, raw, lathe, cyl, ball, torus, tube, rod, slab, extrude, arch, rnd, mesh, std, LITE, canvasTex, cl, mix, seg, ss, sseg, back, breathe } from './core.js';
import { worldMat, glass, gold, topiary, tree, sack } from './world.js';
import { croissantMat, many } from './bread.js';
import { Sheet, Roll, rawDough } from './dough.js';

const GREEN = '#1f5a57', GREEN2 = '#2a6d69', WALL = '#ead0b6', WOOD = '#a9713f', IRON = '#2e2a33';
const paint = { k: K.paint, r: 0.38 }, wood = { k: K.wood, r: 0.55 }, met = { r: 0.35, m: 0.6 };
export const BENCH = { x: 0.35, z: -2.75, y: 0.95 }, DOUGH = { x: 0.55, z: -2.72 }, OVEN = { x: 1.95, y: 1.14, z: -4.95 };

export async function buildBakehouse(G) {
  const root = new THREE.Group(); root.position.set(0, 0, -12.6); root.rotation.y = PI; const uLit = { value: 1 }, M = worldMat(uLit), k = new Kit();
  await breathe();
  /* ---------- yard and back wall ---------- */
  k.add(new THREE.PlaneGeometry(30, 15).rotateX(-PI / 2), '#b79f97', 0, -0.06, 7.4, { k: K.cobble, r: 0.6 }); // same stone as the square, so no edge shows
  await breathe();
  for (const s of [-1, 1]) { k.add(raw(3.1, 4.05, 0.3), WALL, s * 2.6, -0.06, -0.15, { k: K.stone, r: 0.85, even: 1 }); k.add(raw(0.3, 4.05, 5.6), WALL, s * 4.0, -0.06, -2.8, { k: K.stone, r: 0.85, even: 1 }); }
  k.add(raw(2.2, 1.3, 0.3), WALL, 0, 2.7, -0.15, { k: K.stone, r: 0.85, even: 1 }); k.add(box(2.5, 0.2, 0.42, 0.02), '#f7e4cf', 0, 2.68, -0.1, { r: 0.8 }); k.add(box(8.5, 0.14, 0.4, 0.03), '#f7e4cf', 0, 3.95, 0, { r: 0.8 });
  k.add(box(2.3, 0.1, 0.7, 0.02), '#cbb5a8', 0, -0.06, 0.12, { r: 0.7 });
  // Lean-to roof and the oven chimney
  await breathe();
  for (const s of [-1, 1]) k.add(extrude(new THREE.Shape([[-0.12, 3.96], [5.6, 3.96], [5.6, 5.12], [-0.12, 4.05]].map((a) => new THREE.Vector2(...a))), 0.28, 0.01), WALL, s * 4.0 - 0.14, 0, 0, { ry: PI / 2, k: K.stone, r: 0.85, even: 1 });
  k.add(raw(8.7, 0.07, 6.2), '#7f87a6', 0, 4.62, -2.7, { rx: 0.19, k: K.zinc, r: 0.45, m: 0.25 }); k.add(box(0.95, 4.2, 0.95, 0.03), '#c98b6c', OVEN.x, 3.9, -4.6, { k: K.stone, r: 0.9 }); k.add(box(1.12, 0.14, 1.12, 0.03), '#d9a68c', OVEN.x, 8.0, -4.6, { r: 0.8 }); for (const s of [-1, 1]) k.add(cyl(0.15, 0.4, 0.13), '#cf7c58', OVEN.x + s * 0.22, 8.12, -4.6, { r: 0.8 });
  await breathe();
  for (const s of [-1, 1]) { // warm windows
    k.push(s * 2.62, 1.05, 0); k.add(raw(1.35, 1.5, 0.1), '#f7e4cf', 0, -0.06, 0.02, { r: 0.8 }); k.add(raw(1.15, 1.34, 0.05), '#ffb765', 0, 0, 0.06, { g: 1.25 }); for (const x of [-0.56, -0.19, 0.19, 0.56]) k.add(raw(0.05, 1.36, 0.06), GREEN, x, 0, 0.1, paint); for (const y of [0.004, 0.43, 0.87, 1.302]) k.add(raw(1.15, 0.05, 0.052), GREEN, 0, y, 0.1, paint); k.add(box(1.5, 0.08, 0.28, 0.02), '#f7e4cf', 0, -0.12, 0.08, { r: 0.8 }); k.pop();
    // Barn doors folded back against the wall
    k.push(s * 1.62, 0.02, 0.09); for (let i = 0; i < 6; i++) k.add(raw(0.165, 2.6, 0.05), i % 2 ? GREEN : GREEN2, -0.43 + i * 0.172, 0, 0, paint); for (const y of [0.3, 2.15]) k.add(raw(1.02, 0.14, 0.04), GREEN2, 0, y, 0.04, paint); k.add(raw(0.13, 2.08, 0.035), GREEN2, 0, 0.32, 0.036, { rz: 0, ...paint }); k.pop();
  }
  await breathe();
  k.push(0, 3.28, 0.02); k.add(tube([[0, 0.12, 0], [0, 0.22, 0.14], [0, 0.18, 0.3], [0, 0.08, 0.32]], 0.016, 16, 7), IRON, 0, 0, 0, met); k.add(lathe([[0.02, 0.1], [0.06, 0.08], [0.2, -0.04], [0.195, -0.05], [0.05, 0.05], [0, 0.06]], 26), GREEN2, 0, 0, 0.32, { r: 0.35 }); k.add(ball(0.07, 14), '#ffd79a', 0, -0.03, 0.32, { g: 5 }); k.pop();
  // Flour sacks, crates and logs for the fire
  const bag = (x, z, s, r = 0) => sack(k, x, -0.04, z, s, r);
  bag(2.35, 0.75, 1.05); bag(2.95, 0.62, 0.95, 1); bag(2.7, 1.25, 0.9, 2);
  const crate = (x, y, z, r) => { k.push(x, y, z, r); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { k.add(raw(0.8, 0.12, 0.025), '#b98353', 0, 0.02 + i * 0.145, s * 0.25, wood); k.add(raw(0.025, 0.12, 0.5), '#b98353', s * 0.39, 0.02 + i * 0.145, 0, wood); } k.add(raw(0.78, 0.03, 0.5), '#8c5f3c', 0, 0, 0, wood); k.pop(); };
  crate(-2.5, -0.06, 0.75, 0.1); crate(-2.42, 0.4, 0.72, -0.12); crate(-3.35, -0.06, 0.85, 0.3); for (let i = 0; i < 15; i++) { const r = Math.floor(i / 5); k.add(cyl(0.085, 0.62, 0.085, 0.006, 12), i % 3 ? '#8a5f45' : '#a5785a', -4.35 + (i % 5) * 0.175 + (r % 2) * 0.08, 0.03 + r * 0.155, 0.95, { rx: PI / 2, k: K.wood, r: 0.9 }); }
  topiary(k, 1.42, 0.7, 0.9, '#b9a2a8'); tree(k, -7.6, 3.4, 1.2, '#7b9a7d');

  await breathe();
  /* ---------- room ---------- */
  k.add(new THREE.PlaneGeometry(7.7, 5.3).rotateX(-PI / 2), '#cdb6a4', 0, 0.022, -2.95, { k: K.asphalt, r: 0.5 }); k.add(new THREE.PlaneGeometry(7.7, 5.3).rotateX(PI / 2), '#f0dcc4', 0, 3.72, -2.95, { r: 0.9 }); for (const z of [-1.1, -2.6, -4.1]) k.add(box(7.7, 0.24, 0.2, 0.02), '#7d5033', 0, 3.44, z, wood);
  k.add(raw(2.0, 0.05, 0.36), '#cdb6a4', 0, -0.028, -0.2, { r: 0.6 }); // threshold
  const wall = (x, z, w, ry) => { k.push(x, 0, z, ry); k.add(raw(w, 3.72, 0.06), '#f2dcc2', 0, 0, 0, { r: 0.85 }); k.add(raw(w, 1.95, 0.1), '#fbf3e6', 0, 0, 0, { k: K.metro, r: 0.22 }); k.add(raw(w, 0.09, 0.115), GREEN, 0, 1.95, 0, { r: 0.25 }); k.add(raw(w, 0.16, 0.12), GREEN, 0, 0.02, 0, { r: 0.25 }); k.pop(); };
  wall(0, -5.52, 7.7, 0); wall(-3.82, -2.9, 5.3, PI / 2); wall(3.82, -2.9, 5.3, -PI / 2);
  // Way back to the shop
  await breathe();
  k.push(-3.05, 0, -5.48); k.add(arch(1.16, 2.3, 0.09), GREEN, 0, 0, 0, paint); k.add(arch(0.94, 2.3, 0.03), '#b07647', 0, 0, 0.085, { k: K.wood, r: 0.5 }); for (const q of [-0.157, 0.157]) k.add(raw(0.012, 2.62, 0.004), '#5f3a20', q, 0.02, 0.116, { r: 0.9 }); for (const y of [0.45, 1.95]) k.add(slab(0.8, 0.13, 0.015, 0.02, 0.006, 4), '#a06a3e', 0, y, 0.114, { k: K.wood, r: 0.5 }); k.add(ball(0.045, 14), '#e2b04c', 0.36, 1.15, 0.165, gold); k.add(cyl(0.012, 0.05), '#e2b04c', 0.36, 1.15, 0.115, { ...gold, rx: PI / 2 }); k.pop();

  await breathe();
  /* oven: two decks; the lower one really opens */
  const { x: ox, y: oy } = OVEN, E = '#efdcc4', en = { r: 0.24 };
  await breathe();
  k.push(ox, 0, -4.95); k.add(box(2.3, oy - 0.06, 0.95, 0.03), E, 0, 0.02, 0, en); k.add(box(2.3, 1.08, 0.95, 0.03), E, 0, oy + 0.42, 0, en); for (const s of [-1, 1]) k.add(box(0.29, 0.52, 0.95, 0.02), E, s * 1.005, oy - 0.07, 0, en);
  k.add(raw(1.72, 0.44, 0.04), '#3a1c14', 0, oy - 0.02, -0.44, { r: 0.9, g: 0.8 }); k.add(raw(1.72, 0.02, 0.9), '#4a2a1e', 0, oy - 0.045, 0, { r: 0.8 }); k.add(raw(1.72, 0.02, 0.9), '#4a2a1e', 0, oy + 0.4, 0, { r: 0.8 }); for (let i = 0; i < 4; i++) k.add(rod([-0.82, oy + 0.385, -0.3 + i * 0.2], [0.82, oy + 0.385, -0.3 + i * 0.2], 0.012, 6), '#ff6a1f', 0, 0, 0, { g: 5 });
  k.add(slab(1.8, 0.5, 0.05, 0.05), GREEN, 0, oy + 0.78, 0.46, { r: 0.28 }); k.add(slab(1.55, 0.3, 0.04, 0.02), '#ff9a3d', 0, oy + 0.8, 0.505, { g: 1.1, r: 0.2 }); k.add(rod([-0.55, oy + 0.6, 0.6], [0.55, oy + 0.6, 0.6], 0.02, 8), '#e2b04c', 0, 0, 0, gold); for (const s of [-1, 1]) k.add(rod([s * 0.5, oy + 0.6, 0.5], [s * 0.5, oy + 0.6, 0.6], 0.014, 6), '#e2b04c', 0, 0, 0, gold);
  k.add(raw(2.32, 0.05, 0.97), GREEN, 0, 0.98, 0, en); k.add(box(2.42, 0.16, 1.05, 0.03), GREEN2, 0, oy + 1.48, 0.02, en); k.add(raw(1.0, 1.0, 0.7), E, 0, oy + 1.62, -0.1, en); for (let i = 0; i < 4; i++) k.add(cyl(0.05, 0.05, 0.045), i ? '#fff4e4' : '#c8385a', 0.35 + i * 0.17, oy + 1.27, 0.47, { rx: PI / 2, r: 0.3 }); k.add(slab(0.5, 0.14, 0.03, 0.03), '#2b3a3a', -0.6, oy + 1.27, 0.48, { r: 0.4 }); k.add(slab(0.36, 0.06, 0.02, 0.01), '#ffb45c', -0.6, oy + 1.27, 0.505, { g: 1.6 }); k.pop();
  const door = new THREE.Group(), dk = new Kit(); door.position.set(ox, oy - 0.05, -4.44); for (const y of [0, 0.42]) dk.add(raw(1.8, 0.07, 0.05), GREEN, 0, y, 0, { r: 0.28 }); for (const s of [-1, 1]) dk.add(raw(0.07, 0.49, 0.05), GREEN, s * 0.865, 0, 0, { r: 0.28 }); dk.add(rod([-0.5, 0.46, 0.1], [0.5, 0.46, 0.1], 0.02, 8), '#e2b04c', 0, 0, 0, gold); for (const s of [-1, 1]) dk.add(rod([s * 0.45, 0.46, 0.02], [s * 0.45, 0.46, 0.1], 0.014, 6), '#e2b04c', 0, 0, 0, gold); door.add(dk.mesh(M)); const dg = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.38), glass({ opacity: 0.1 })); dg.position.set(0, 0.245, 0); dg.renderOrder = 4; door.add(dg); root.add(door);

  await breathe();
  /* workbench */
  const { x: bx, z: bz, y: T } = BENCH; k.add(box(3.3, 0.09, 1.16, 0.02), '#e6bd86', bx, T - 0.09, bz, { k: K.wood, r: 0.5 }); k.add(box(3.1, 0.12, 0.98, 0.01), '#c08a55', bx, T - 0.21, bz, wood); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(box(0.13, T - 0.2, 0.13, 0.015), '#b98353', bx + a * 1.45, 0.02, bz + b * 0.42, wood); k.add(box(3.0, 0.05, 0.68, 0.01), '#b98353', bx, 0.26, bz + 0.1, wood);
  await breathe();
  for (const [x, r, c] of [[-0.7, 0.2, '#e9f0ee'], [-0.2, 0.16, '#f3c4b8'], [1.12, 0.22, '#d9a64c']]) k.add(lathe([[0, 0], [r * 0.5, 0], [r, r * 0.75], [r * 0.95, r * 0.78], [r * 0.45, 0.03], [0, 0.03]], 26), c, bx + x, 0.31, bz + 0.1, { r: 0.3, m: c === '#d9a64c' ? 0.6 : 0 }); sack(k, bx + 0.65, 0.312, bz + 0.1, 0.52, 1); // the small flour sack sits on the shelf, under the table top
  // Ingredients at the quiet end
  await breathe();
  k.push(-0.92, T, bz + 0.1); k.add(lathe([[0, 0], [0.1, 0], [0.19, 0.13], [0.18, 0.135], [0.09, 0.02], [0, 0.02]], 30), '#cfe0dd', 0, 0, -0.18, { r: 0.25 }); for (let i = 0; i < 5; i++) k.add(ball(0.05, 14), i % 2 ? '#f3d3b3' : '#fff1df', 0.075 * Math.cos(i * 1.257), 0.09 + (i === 4 ? 0.05 : 0), -0.18 + 0.075 * Math.sin(i * 1.257), { s: [0.85, 1.1, 0.85], r: 0.5 }); k.add(slab(0.3, 0.2, 0.01, 0.004).rotateX(-PI / 2), '#fff8ec', 0.02, 0.002, 0.2, { ry: 0.25, r: 0.8 }); k.add(box(0.22, 0.075, 0.11, 0.012), '#ffd766', 0.02, 0.008, 0.2, { ry: 0.25, r: 0.4 }); k.add(box(0.03, 0.074, 0.11, 0.005), '#ffe08a', 0.155, 0.008, 0.12, { ry: 0.6, rz: -0.35, r: 0.4 }); k.pop();
  // Rack of trays, utensils and jars
  await breathe();
  k.push(-2.02, 0, -5.12); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(raw(0.035, 2.05, 0.035), '#c9ced2', a * 0.42, 0.04, b * 0.26, met); for (let i = 0; i < 6; i++) k.add(box(0.86, 0.02, 0.56, 0.006), '#8e9296', 0, 0.3 + i * 0.31, 0, { r: 0.4, m: 0.5 }); k.pop();
  k.add(raw(1.3, 0.05, 0.05), '#d9a64c', 0.05, 2.45, -5.4, gold); for (let i = 0; i < 5; i++) { const x = -0.42 + i * 0.24; k.add(rod([x, 2.42, -5.36], [x, 2.08, -5.36], 0.01, 5), '#d5d9da', 0, 0, 0, met); if (i % 2) k.add(lathe([[0, 0], [0.05, 0.01], [0.075, 0.05], [0.07, 0.05], [0, 0.015]], 18), '#d58a4c', x, 1.98, -5.36, { r: 0.3, m: 0.7 }); else for (let q = 0; q < 6; q++) k.add(torus(0.05, 0.004, TAU, 18, 5), '#d5d9da', x, 2.02, -5.36, { ry: (q * PI) / 6, s: [1, 1.8, 1], ...met }); }
  k.add(raw(1.3, 0.05, 0.26), WOOD, 0.05, 1.5, -5.3, wood); for (let i = 0; i < 5; i++) { const x = -0.45 + i * 0.25, c = ['#fff3e2', '#e8b04a', '#f3c4b8', '#8d5a3c', '#fff3e2'][i]; k.add(cyl(0.085, 0.22, 0.085, 0.02, 20), c, x, 1.55, -5.3, { r: 0.35 }); k.add(cyl(0.09, 0.03, 0.09, 0.008, 20), GREEN2, x, 1.77, -5.3, { r: 0.4 }); }
  await breathe();
  for (const x of [-0.75, 0.95]) { k.add(rod([x, 3.44, bz], [x, 2.72, bz], 0.01, 6), '#d9a64c', 0, 0, 0, gold); k.add(lathe([[0.03, 0.26], [0.05, 0.22], [0.09, 0.2], [0.27, 0.02], [0.275, 0], [0.265, 0], [0.08, 0.17], [0, 0.18]], 36), GREEN2, x, 2.5, bz, { r: 0.3 }); k.add(ball(0.085, 20), '#ffe0a8', x, 2.54, bz, { g: 4 }); }
  await breathe();
  root.add(k.mesh(M));
  // It is four o'clock
  await breathe();
  const clock = canvasTex(256, 256, (g) => { g.translate(128, 128); g.fillStyle = '#fff6ea'; g.beginPath(); g.arc(0, 0, 122, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1f5a57'; g.stroke(); g.fillStyle = '#4a1f24'; for (let i = 0; i < 12; i++) { g.save(); g.rotate((i * TAU) / 12); g.fillRect(-4, -104, 8, i % 3 ? 12 : 24); g.restore(); } g.lineCap = 'round'; g.strokeStyle = '#4a1f24'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(56 * Math.sin((4 * TAU) / 12), -56 * Math.cos((4 * TAU) / 12)); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -86); g.stroke(); g.fillStyle = '#c8385a'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); });
  const face = mesh(new THREE.CircleGeometry(0.24, 40), std({ map: clock, roughness: 0.5 }), false); face.position.set(0.05, 2.95, -5.46); root.add(face);

  const pale = croissantMat({ scale: 0.55, bake: { value: 0.12 } }), done = croissantMat({ scale: 0.55 }), A = [], B = [];
  await breathe();
  for (let i = 0; i < 6; i++) for (let q = 0; q < 6; q++) (i > 2 ? A : B).push([-2.02 + ((q % 3) - 1) * 0.26, 0.37 + i * 0.31, -5.12 + (q > 2 ? 0.12 : -0.13), -PI / 2 + 0.45, 0, (rnd() - 0.5) * 0.3, 0.22]); root.add(many(G.croissantLite, pale, A), many(G.croissantLite, done, B));

  await breathe();
  /* ---------- the craft ---------- */
  const uBake = { value: 0 }, sheet = new Sheet(), raws = rawDough(), H = 0.52, W0 = 0.44, craft = new THREE.Group(); craft.position.set(DOUGH.x, T, DOUGH.z); root.add(craft); const turnG = new THREE.Group(); turnG.add(sheet.mesh); craft.add(turnG);
  const tris = Array.from({ length: 7 }, () => { const r = new Roll(raws), g = new THREE.Group(); g.add(r.mesh); craft.add(g); return { r, g }; });
  await breathe();
  const cg = (LITE ? G.croissantLite : G.croissant).clone().translate(0, -0.3, 0), cm = croissantMat({ light: '#ffd888', mid: '#ee9d3a', dark: '#b2561b', scale: 0.55, coat: 0.7, bake: uBake }), cs = tris.map(() => { const m = mesh(cg, cm); root.add(m); return m; });
  const pin = new THREE.Group(), pk = new Kit(); pk.add(new THREE.CylinderGeometry(0.045, 0.045, 0.62, 28).rotateZ(PI / 2), '#d9a066', 0, 0, 0, wood); for (const s of [-1, 1]) { pk.add(new THREE.CapsuleGeometry(0.022, 0.13, 4, 12).rotateZ(PI / 2), '#a9653a', s * 0.4, 0, 0, wood); pk.add(cyl(0.024, 0.014), '#d9a64c', s * 0.315, 0, 0, { rz: PI / 2, ...gold }); } pin.add(pk.mesh(M)); root.add(pin);
  await breathe();
  const tray = new THREE.Group(), tk = new Kit(); tk.add(box(1.58, 0.022, 0.6, 0.008), '#50525a', 0, -0.03, 0, { r: 0.35, m: 0.6 }); for (const s of [-1, 1]) { tk.add(box(1.6, 0.045, 0.02, 0.006), '#5c5f67', 0, -0.03, s * 0.3, { r: 0.35, m: 0.6 }); tk.add(box(0.02, 0.045, 0.6, 0.006), '#5c5f67', s * 0.79, -0.03, 0, { r: 0.35, m: 0.6 }); } tk.add(raw(1.5, 0.004, 0.54), '#f6e6cd', 0, -0.007, 0, { r: 0.9 }); tray.add(tk.mesh(M)); root.add(tray);
  // Flour on the wood
  const dust = canvasTex(256, 128, (g) => { for (let i = 0; i < 260; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()), x = 128 + Math.cos(a) * r * 118, y = 64 + Math.sin(a) * r * 56; g.fillStyle = `rgba(255,250,240,${0.18 * (1 - r) + 0.04})`; g.beginPath(); g.arc(x, y, 3 + rnd() * 12, 0, 7); g.fill(); } }); const fl = mesh(new THREE.PlaneGeometry(2.5, 1.1).rotateX(-PI / 2), std({ map: dust, transparent: true, roughness: 1, depthWrite: false }), false); fl.position.set(DOUGH.x, T + 0.002, DOUGH.z); fl.renderOrder = 1; root.add(fl);
  // Steam
  const puff = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,248,238,.55)'); r.addColorStop(1, 'rgba(255,248,238,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), steam = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); root.add(s); return s; });

  const v = new V3(), w = new V3(), out = { pin: new V3(), hands: 0, n: 3, tray: new V3() };
  /** p in scroll units; see the timeline in main.js. Returns where the hands should be. */
  out.step = (p, t) => {
    const S = { L: 0.44, W: 0.62, th: 0.13, f1: 0, f2: 0, n: 1 }; let ry = PI / 2, px = 0, pz = 0, onPin = 0; const press = (a, b) => { const q = seg(p, a, b); onPin = Math.max(onPin, Math.sin(PI * cl(q)) > 0.001 ? 1 : 0); return ss(q); };
    // 1 · roll it out
    const r1 = press(3.42, 3.6); S.L = mix(0.44, 0.92, r1); S.th = mix(0.13, 0.066, r1); let amp = S.L * 0.46, ph = (p - 3.42) * 95;
    // 2 · three turns: quarter turn, fold in three, roll out again
    let c = 0; if (p > 3.62) {
      const u = cl((p - 3.62) / 0.078, 0, 2.9999); c = Math.floor(u); const q = u - c, last = p > 3.62 + 3 * 0.078; S.n = 3 ** c; ry = PI / 2 * (1 - ss(seg(q, 0, 0.24))); S.f1 = ss(seg(q, 0.24, 0.46)); S.f2 = ss(seg(q, 0.46, 0.68));
      if (q > 0.7 || last) { const z = last ? 1 : ss(seg(q, 0.72, 0.98)); S.n = 3 ** (c + 1); S.f1 = S.f2 = 0; ry = PI / 2; S.L = mix(0.62, 0.92, z); S.W = mix(0.32, 0.62, z); S.th = mix(0.198, 0.066, z); if (!last) { onPin = z > 0 && z < 1 ? 1 : 0; ph = q * 24; amp = S.L * 0.4; } }
    }
    out.n = Math.min(27, S.n);
    // 3 · one long thin sheet, cut into triangles
    if (p > 3.86) { const a = ss(seg(p, 3.86, 3.89)), z = press(3.89, 3.96); ry = PI / 2 * (1 - a); S.L = mix(0.92, W0 * 4, z); S.W = mix(0.62, H, z); S.th = mix(0.066, 0.028, z); if (z > 0) { ph = (p - 3.89) * 60; amp = 0.2; } px = mix(-0.1, 0.1, z); }
    const cut = p > 3.965, open = ss(seg(p, 3.97, 4.0)); sheet.mesh.visible = !cut && p > 3.2; if (sheet.mesh.visible) sheet.set(S); turnG.rotation.y = ry;
    tris.forEach(({ r, g }, i) => {
      const flip = i % 2, q = ss(seg(p, 4.0 + i * 0.008, 4.055 + i * 0.008)), pop = seg(p, 4.06 + i * 0.006, 4.085 + i * 0.006), x = (i - 3) * (W0 / 2) * (1 + 0.16 * open), z0 = (flip ? -1 : 1) * (H / 2 + 0.02 * open);
      g.visible = cut && pop < 0.6; if (g.visible) { g.position.set(x, flip ? 0.0022 : 0, z0); g.rotation.y = flip ? -PI / 2 : PI / 2; r.set(q, H, W0, 0.026); g.scale.setScalar(1 - ss(pop) * 0.4); }
      // 4 · each one becomes a croissant, hops on the tray, goes to the oven and comes back golden
      const m = cs[i]; m.visible = pop > 0.05; if (!m.visible) return; const row = i < 4 ? 0 : 1, hop = seg(p, 4.11 + i * 0.005, 4.15 + i * 0.005), grow = mix(1, 1.2, sseg(p, 4.3, 4.4));
      v.set(craft.position.x + x, T + 0.085, craft.position.z + (flip ? 1 : -1) * (H / 2 - 0.03)); w.copy(out.tray).add(new V3(row ? (i - 5) * 0.42 : (i - 1.5) * 0.385, 0.062 * grow, row ? 0.145 : -0.13)); m.position.lerpVectors(v, w, ss(hop)); m.position.y += 0.34 * Math.sin(PI * hop);
      m.rotation.set(-1.12, 0, (flip ? 0.05 : -0.05) + 0.12 * Math.sin(i * 2.3) + hop * 0.2 * (i % 2 ? 1 : -1)); m.scale.setScalar(0.375 * back(cl(pop)) * grow);
    });
    uBake.value = seg(p, 4.29, 4.41);
    pin.visible = p > 3.2 && p < 4.0; const roll = Math.sin(ph) * amp; pz = roll; const rest = p < 3.62 || (p > 3.89 && p < 3.962) ? 0 : p < 3.86 ? 1 - Math.sin(PI * cl(seg(((p - 3.62) / 0.078) % 1, 0.7, 1))) ** 0.5 : 1; // between turns it waits at the end of the bench
    v.set(craft.position.x + (p > 3.86 ? px * roll * 4 : 0), T + S.th + 0.05, craft.position.z + (p > 3.86 ? -0.05 : pz)); w.set(craft.position.x + 1.0, T + 0.05, craft.position.z + 0.12); pin.position.lerpVectors(v, w, rest); pin.position.y += 0.2 * Math.sin(PI * rest); pin.rotation.set(-pz / 0.045, 0.9 * rest, 0, 'YXZ'); /* turn first, then roll: it always lies flat on the bench */ out.pin.copy(pin.position); out.onPin = onPin;
    // Tray: glides in, waits, into the oven, and back to the bench
    const inn = back(seg(p, 4.08, 4.13)), go = sseg(p, 4.165, 4.215), into = sseg(p, 4.215, 4.25), out1 = sseg(p, 4.44, 4.47), home = sseg(p, 4.47, 4.525), yo = OVEN.y + 0.03, mouth = -4.02; v.set(mix(3.4, DOUGH.x, inn), T + 0.32, DOUGH.z); w.set(OVEN.x, yo, mouth); out.tray.lerpVectors(v, w, go); out.tray.x = mix(v.x, w.x, sseg(go, 0, 0.62)); out.tray.z = mix(v.z, w.z, sseg(go, 0.5, 1)); /* along the bench first, then back: round Miette, not through her */ out.tray.y += 0.42 * Math.sin(PI * go) * (1 - go * 0.4); out.tray.z = mix(out.tray.z, OVEN.z + 0.05, into); if (out1 > 0) out.tray.set(OVEN.x, yo, mix(OVEN.z + 0.05, mouth, out1)); if (home > 0) { w.set(OVEN.x, yo, mouth); v.set(DOUGH.x + 0.1, T + 0.05, DOUGH.z + 0.12); out.tray.lerpVectors(w, v, home); out.tray.z = mix(w.z, v.z, sseg(home, 0, 0.5)); out.tray.x = mix(w.x, v.x, sseg(home, 0.4, 1)); out.tray.y += 0.45 * Math.sin(PI * home); } tray.position.copy(out.tray); tray.visible = p > 4.08;
    door.rotation.x = 1.75 * (sseg(p, 4.14, 4.19) * (1 - sseg(p, 4.25, 4.29)) + sseg(p, 4.41, 4.45) * (1 - sseg(p, 4.52, 4.56)));
    steam.forEach((s, i) => { const q = (t * 0.28 + i * 0.37) % 1, on = sseg(p, 4.4, 4.46); s.visible = on > 0; s.position.set(out.tray.x + ((i * 0.61) % 1 - 0.5) * 1.3 + 0.06 * Math.sin(t + i), out.tray.y + 0.1 + q * 0.75, out.tray.z + ((i * 0.37) % 1 - 0.5) * 0.3); s.scale.setScalar(0.16 + q * 0.42); s.material.opacity = on * Math.sin(PI * q) * 0.55; });
    fl.visible = p > 3.2; return out;
  };
  return { root, step: out.step };
}
