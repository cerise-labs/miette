// The Paris around the bakery, drawn in ink and watercolour like a sketchbook.
// Everything here is flat pictures painted once in a canvas, in two lights: the
// bakery is the only building modelled in 3D, so it stands out and the rest weighs nothing.
import { THREE, PI, TAU, LITE, breathe } from './core.js';

let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, pick = (a) => a[Math.floor(rnd() * a.length)];
const DAY = { ink: 'rgba(98,56,68,', wall: ['#f4dac6', '#efcdb9', '#f7e4d0', '#ebc7b7', '#f2d5ca', '#ead6d2'], roof: ['#a7adcb', '#b4b6d2', '#99a2c3'], glass: '#a9a6c6', dormer: '#ecd0c0', lit: ['#ffd990', '#ffcf82', '#ffe3ab'], few: 0.9, glow: 0.12, shutter: 'rgba(126,172,168,.6)', door: '#8fb0a8', stack: '#dba48e', pot: '#c97f62', washes: ['255,248,238', '190,128,122'], shop: '#8f6d86', slat: '#b79bb0' };
const NIGHT = { ink: 'rgba(214,214,250,', wall: ['#3d427c', '#474c8a', '#39406f', '#505393', '#434a80', '#565a96'], roof: ['#282d59', '#2e3363', '#252a52'], glass: '#242a57', dormer: '#4a4f8c', lit: ['#ffcb7d', '#ffbf6a', '#ffd898'], few: 0.74, glow: 0.32, shutter: 'rgba(70,120,135,.45)', door: '#23405a', stack: '#6b4f6d', pot: '#a3667a', washes: ['150,150,225', '18,20,58'], shop: '#4a3d6b', slat: '#5b4f80' };

/** Pen with a slightly shaky hand: every line is drawn twice. */
function pen(g, C) {
  const line = (x0, y0, x1, y1, a = 0.7, w = 1.6) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(l / 26)); for (let q = 0; q < 2; q++) { g.strokeStyle = `${C.ink}${a * (q ? 0.45 : 1)})`; g.lineWidth = w * (0.8 + rnd() * 0.5); g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, j = i && i < n ? 1.5 : 2.2; g.lineTo(x0 + (x1 - x0) * t + (rnd() - 0.5) * j, y0 + (y1 - y0) * t + (rnd() - 0.5) * j); } g.stroke(); } };
  const rect = (x, y, w, h, a, lw) => { line(x - 2, y, x + w + 2, y, a, lw); line(x + w, y - 2, x + w, y + h + 2, a, lw); line(x + w + 2, y + h, x - 2, y + h, a, lw); line(x, y + h + 2, x, y - 2, a, lw); };
  const hatch = (x, y, w, h, gap = 9, a = 0.2) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let i = -h; i < w; i += gap) line(x + i, y + h, x + i + h * 0.8, y, a * (0.6 + rnd() * 0.7), 1.1); g.restore(); };
  /** Watercolour: a flat tone with uneven washes on top. */
  const wash = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${C.washes[rnd() > 0.5 ? 0 : 1]},${0.06 + rnd() * 0.08})`; g.beginPath(); g.ellipse(x + rnd() * w, y + rnd() * h, w * (0.2 + rnd() * 0.4), h * (0.1 + rnd() * 0.22), rnd() * 3, 0, TAU); g.fill(); } g.restore(); };
  return { g, C, line, rect, hatch, wash };
}
function windowAt(P, x, y, w, h, lit) {
  const { g, C } = P; if (lit) { const r = g.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, h * 1.05); r.addColorStop(0, `rgba(255,196,110,${C.glow})`); r.addColorStop(1, 'rgba(255,196,110,0)'); g.fillStyle = r; g.fillRect(x - h, y - h, w + h * 2, h * 3); }
  const tone = pick(C.lit); g.fillStyle = lit ? tone : C.glass; g.fillRect(x, y, w, h); P.rect(x, y, w, h, 0.75); P.line(x + w / 2, y, x + w / 2, y + h, 0.6, 1.3); P.line(x, y + h * 0.36, x + w, y + h * 0.36, 0.5, 1.2);
  if (rnd() > 0.35) for (const s of [-1, 1]) { const X = s < 0 ? x - w * 0.52 : x + w * 1.04, W = w * 0.46; g.fillStyle = C.shutter; g.fillRect(X, y, W, h); P.rect(X, y, W, h, 0.5, 1.2); for (let i = 1; i < 9; i++) P.line(X + 1, y + (h * i) / 9, X + W - 1, y + (h * i) / 9, 0.28, 1); }
  else P.line(x - 5, y - 6, x + w + 5, y - 6, 0.5);
  if (rnd() > 0.6) { for (let i = 0; i <= 6; i++) P.line(x - 4 + ((w + 8) * i) / 6, y + h * 0.72, x - 4 + ((w + 8) * i) / 6, y + h + 3, 0.5, 1); P.line(x - 6, y + h * 0.72, x + w + 6, y + h * 0.72, 0.65); } else if (rnd() > 0.55) for (let i = 0; i < 9; i++) { g.fillStyle = pick(['#d77f9b', '#e6a3b5', '#7fae8e', '#6b9c80']); g.beginPath(); g.arc(x + rnd() * w, y + h - 3 - rnd() * 7, 3 + rnd() * 2.5, 0, TAU); g.fill(); }
}
function house(P, x, base, w, h, { open = true, shop = false } = {}) {
  const { g, C } = P, roof = open ? 62 + rnd() * 42 : 0, top = base - h; P.wash(x, top, w, h, pick(C.wall)); P.hatch(x + w * 0.8, top, w * 0.2, h, 8, 0.2); P.line(x, base, x, top, 0.8, 2); P.line(x + w, base, x + w, top, 0.8, 2);
  if (open) { // zinc roof, dormers, chimneys
    const i = 14 + rnd() * 12; g.fillStyle = pick(C.roof); g.beginPath(); g.moveTo(x - 5, top); g.lineTo(x + i, top - roof); g.lineTo(x + w - i, top - roof); g.lineTo(x + w + 5, top); g.fill(); P.line(x - 5, top, x + i, top - roof, 0.8, 2); P.line(x + i, top - roof, x + w - i, top - roof, 0.8, 2); P.line(x + w - i, top - roof, x + w + 5, top, 0.8, 2); P.line(x - 8, top, x + w + 8, top, 0.85, 2.4); for (let q = 1; q < 9; q++) P.line(x + (w * q) / 9, top - 2, x + i + ((w - i * 2) * q) / 9, top - roof, 0.22, 1);
    for (let q = 0, n = Math.max(1, Math.round(w / 95)); q < n; q++) { const X = x + (w * (q + 0.5)) / n - 14; g.fillStyle = C.dormer; g.fillRect(X - 5, top - 47, 38, 45); P.rect(X - 5, top - 47, 38, 45, 0.6); windowAt(P, X + 2, top - 39, 24, 34, rnd() > C.few); }
    for (let q = 0; q < 2; q++) if (rnd() > 0.25) { const X = x + 24 + rnd() * (w - 74), H = 34 + rnd() * 26; g.fillStyle = C.stack; g.fillRect(X, top - roof - H, 34, H); P.rect(X, top - roof - H, 34, H, 0.7); P.hatch(X, top - roof - H, 34, H, 7, 0.22); for (let c = 0; c < 3; c++) { g.fillStyle = C.pot; g.fillRect(X + 3 + c * 10, top - roof - H - 13, 7, 13); P.rect(X + 3 + c * 10, top - roof - H - 13, 7, 13, 0.55, 1); } }
  }
  const low = shop ? 238 : 0, cols = Math.max(2, Math.round(w / 84)), rows = Math.max(2, Math.round((h - 80 - low) / 96)), cw = w / cols; for (let r = 0; r < rows; r++) { const y = top + 26 + (r * (h - 100 - low * 0.9)) / rows; for (let c = 0; c < cols; c++) windowAt(P, x + cw * (c + 0.5) - 16, y, 32, 60, rnd() > C.few); if (r) P.line(x + 2, y - 17, x + w - 2, y - 17, 0.28, 1.2); }
  if (shop) { // a shop still closed: painted front, blind down
    const y = base - 222, W = w - 40; g.fillStyle = C.shop; g.fillRect(x + 20, y, W, 222); P.rect(x + 20, y, W, 222, 0.8, 2); P.line(x + 20, y + 40, x + 20 + W, y + 40, 0.7, 1.8); P.hatch(x + 20, y, W, 40, 11, 0.16); for (let q = 0; q < 2; q++) { const X = x + 40 + q * (W / 2 - 6), B = W / 2 - 36; g.fillStyle = C.slat; g.fillRect(X, y + 56, B, 160); for (let i = 0; i <= 16; i++) P.line(X, y + 56 + i * 10, X + B, y + 56 + i * 10, 0.42, 1.1); P.rect(X, y + 56, B, 160, 0.7); } P.line(x, y - 12, x + w, y - 12, 0.7, 2);
  } else { const d = x + w * (0.25 + rnd() * 0.4); g.fillStyle = C.door; g.beginPath(); g.moveTo(d, base); g.lineTo(d, base - 44); g.arc(d + 19, base - 44, 19, PI, 0); g.lineTo(d + 38, base); g.fill(); P.line(d, base, d, base - 44, 0.7); P.line(d + 38, base, d + 38, base - 44, 0.7); P.line(d + 19, base, d + 19, base - 60, 0.5, 1.2); }
  const px = x + w * (rnd() > 0.5 ? 0.04 : 0.96); P.line(px, base, px, top, 0.55, 2.6); // rain pipe
  if (rnd() > 0.45) for (let i = 0; i < 70; i++) { const t = rnd(); g.fillStyle = pick(['rgba(94,146,122,.75)', 'rgba(72,120,106,.8)', 'rgba(122,170,138,.6)']); g.beginPath(); g.arc(x + w * 0.9 - rnd() * 46 * (1 - t) - 4, base - (shop ? 0.4 : 0) * h - t * h * (shop ? 0.5 : 0.66), 4 + rnd() * 6, 0, TAU); g.fill(); } // ivy
}
/** Washing between two façades. */
function laundry(P, x0, x1, y) { const { g } = P, at = (t) => [x0 + (x1 - x0) * t, y + 22 * Math.sin(PI * t)]; for (let i = 0; i < 10; i++) P.line(...at(i / 10), ...at((i + 1) / 10), 0.6, 1.2); for (let i = 0; i < 5; i++) { const [X, Y] = at(0.14 + i * 0.17); g.fillStyle = pick(['#e9e4f7', '#e7a3b6', '#9db7e0', '#f3d9a8']); g.globalAlpha = 0.85; g.fillRect(X, Y + 2, 20 + rnd() * 9, 26 + rnd() * 14); g.globalAlpha = 1; P.rect(X, Y + 2, 22, 30, 0.5, 1); } }
/** The Eiffel Tower in pen. */
function tower(P, cx, base, h) {
  const { g, C } = P, w = (t) => h * (0.2 * Math.exp(-t * 3.4) + 0.006), at = (t, s) => [cx + s * w(t), base - t * h], n = 26; g.fillStyle = C.stack; g.globalAlpha = 0.55; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...at(i / n, -1)); for (let i = n; i >= 0; i--) g.lineTo(...at(i / n, 1)); g.fill(); g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(cx, base + 2, h * 0.125, h * 0.115, 0, PI, TAU); g.fill(); g.fillRect(cx - h * 0.045, base - h * 0.2, h * 0.09, h * 0.045); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const s of [-1, 1]) { P.line(...at(a, s), ...at(b, s), 0.85, 2.4); if (a > 0.12) P.line(...at(a, s), ...at(b, -s), 0.5, 1.2); if (a < 0.24) { P.line(cx + s * w(a) * 0.62, base - a * h, cx + s * w(b) * 0.62, base - b * h, 0.5, 1.3); P.line(...at(a, s), cx + s * w(b) * 0.62, base - b * h, 0.5, 1.2); } } }
  for (const [t, k] of [[0.145, 1.18], [0.3, 1.25], [0.93, 2.6]]) { const W = w(t) * k; g.fillStyle = C.stack; g.fillRect(cx - W, base - t * h - 9, W * 2, 11); P.rect(cx - W, base - t * h - 9, W * 2, 11, 0.8, 1.8); } P.line(cx, base - h, cx, base - h * 1.06, 0.9, 2.4);
  for (let i = 0; i < 20; i++) { const a = PI + (PI * i) / 20, b = PI + (PI * (i + 1)) / 20; P.line(cx + Math.cos(a) * h * 0.125, base + Math.sin(a) * h * 0.115, cx + Math.cos(b) * h * 0.125, base + Math.sin(b) * h * 0.115, 0.8, 2); }
}

/** Paints the same drawing twice, by day and by night. */
function pictures(w, h, s, start, draw) {
  return [DAY, NIGHT].map((C) => { const q = LITE ? s * 0.5 : s, c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q); const g = c.getContext('2d'); g.scale(q, q); g.lineCap = g.lineJoin = 'round'; seed = start; draw(pen(g, C)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t; });
}
const light = { value: 0 }, air = { value: new THREE.Color() };
/** haze: how much of the sky's colour lies between us and the drawing. */
const paper = ([day, night], haze) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, uniforms: { d: { value: day }, k: { value: night }, n: light, a: air, z: { value: haze } }, vertexShader: 'varying vec2 v;varying float y;void main(){v=uv;y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 v;varying float y;uniform sampler2D d,k;uniform float n,z;uniform vec3 a;void main(){vec4 p=texture2D(d,v),q=texture2D(k,v);if(max(p.a,q.a)<.5)discard;float m=clamp(z+.22*(1.-y)*(1.-n),0.,1.);gl_FragColor=vec4(mix(mix(p.rgb,q.rgb*vec3(.72,.76,.9),n),a,m*mix(1.,.45,n)),1.);}',
});

export async function buildSketch() {
  await breathe();
  const street = new THREE.Group(), roofs = new THREE.Group(), RW = 3072, RH = 860, plane = (w, h, mat, x, y, z, ry = 0, off = 0, rep = 1) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, off + uv.getX(i) * rep); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; return m; };
  const row = pictures(RW, RH, 1, 91, (P) => { let x = 0; while (x < RW - 12) { const left = RW - x, w = left < 330 ? left : 170 + rnd() * 150; house(P, x + 3, RH - 2, w - 6, 470 + rnd() * 190); x += w; } laundry(P, 700, 940, 420); laundry(P, 1980, 2230, 380); P.line(0, RH - 3, RW, RH - 3, 0.8, 3); });
  const long = (w, h) => (w / h) * (RH / RW); // how many times the drawing fits
  // The square and the streets around: a full ring, so there is a city wherever we look
  const R = 36, H = 12.6, ring = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 72, 1, true), paper(row, 0.4)); { const uv = ring.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 0.12 - uv.getX(i) * 5); } ring.position.set(0, H / 2 - 0.15, -8); street.add(ring);
  // Across the yard
  street.add(plane(26, 10.6, paper(row, 0.06), 12.4, 5.15, -20.2, -PI / 2 - 0.12, 0.08, long(26, 10.6)));
  // Next door: front and back drawn, a plain body between them
  const NW = 8.9, NH = 13, door = pictures(614, 897, LITE ? 2 : 2.3, 47, (P) => house(P, 6, 895, 602, 662, { shop: true })), back = pictures(614, 897, 1.8, 133, (P) => house(P, 6, 895, 602, 662)), blank = pictures(256, 256, 1, 12, (P) => { P.wash(0, 0, 256, 256, P.C.wall[1]); P.hatch(0, 0, 256, 256, 12, 0.16); });
  street.add(plane(NW, NH, paper(door, 0.0), 8.9, NH / 2, 0.03), plane(NW, NH, paper(back, 0.05), 8.9, NH / 2, -6.62, PI)); const body = new THREE.Mesh(new THREE.BoxGeometry(NW - 0.25, 9.4, 6.5), paper(blank, 0.05)); body.position.set(8.9, 4.7, -3.3); street.add(body);
  const T = pictures(460, 1080, 1, 5, (P) => tower(P, 230, 1070, 990)); street.add(plane(9.6, 22.5, paper(T, 0.5), -10.5, 11, -56));
  // The rooftop view: one row of roofs behind another, paler and paler, up to the horizon
  await breathe();
  for (const [z, h, haze, off] of [[-19, 12.2, 0.08, 0.3], [-28, 14.6, 0.24, 0.72], [-39, 17.4, 0.42, 0.05], [-53, 21, 0.58, 0.5]]) roofs.add(plane(150, h, paper(row, haze), 0, h / 2 - 0.4, z, 0, off, long(150, h))); roofs.add(plane(15, 35, paper(T, 0.5), -21, 16.5, -58));
  return { street, roofs, /** night 0..1, sky: the colour of the air */ pose: (night, sky) => { light.value = night; air.value.copy(sky); } };
}

