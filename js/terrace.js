// The café table: Miette's phone seen from her side, the flash, and the card you share.
import { THREE, V3, PI, mix, seg, ss, sseg, back, mesh, phys, canvasTex, extrude, rrect, slab, camera, view, LITE, rnd } from './core.js';
import { mitt, Limb, mietteSkin } from './characters.js';

const FONT = (w, z) => `${w} ${z}px Nunito, "PingFang SC", "Hiragino Sans", sans-serif`, SERIF = (z) => `700 ${z}px Fraunces, "Hiragino Maru Gothic ProN", "PingFang SC", serif`;
const heart = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s, x, y - s * 0.25); g.bezierCurveTo(x + s * 0.7, y - s, x + s * 1.5, y - s * 0.2, x, y + s * 0.9); g.fill(); };
export const PHOTO = 1.36; // width / height of the picture on the card

export function buildTerrace(appTex) {
  const rig = new THREE.Group(); rig.visible = false; const noShadow = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; };
  /* ---------- Miette's phone, held up in front of us ---------- */
  // Pink case, black glass, side keys. It comes up showing the app; then the camera opens and we look through it.
  const W = 0.2, H = 0.415, w = W - 0.02, h = H - 0.02, ph = new THREE.Group(); rig.add(ph);
  const ring = (a, b, r, q, d, z, bev) => { const o = rrect(a, b, r); o.holes.push(new THREE.Path(rrect(a - q, b - q, r - q / 2).getPoints(12).reverse())); return extrude(o, d, bev, 12).translate(0, 0, z); };
  const pink = phys({ color: '#f3a9b6', roughness: 0.24, metalness: 0.3, clearcoat: LITE ? 0 : 0.8 }); ph.add(mesh(ring(W, H, 0.036, 0.009, 0.026, -0.016, 0.004), pink, false), mesh(ring(W - 0.0085, H - 0.0085, 0.032, 0.0125, 0.004, 0.005, 0.001), phys({ color: '#0b0809', roughness: 0.12, clearcoat: LITE ? 0 : 1 }), false));
  for (const [s, y, l] of [[-1, 0.128, 0.018], [-1, 0.088, 0.032], [-1, 0.046, 0.032], [1, 0.082, 0.052]]) { const key = mesh(slab(0.01, l, 0.003, 0.009, 0.002, 4), pink, false); key.position.set(s * (W / 2 + 0.0005), y, -0.008); ph.add(key); }
  const glass = () => { const g = new THREE.ShapeGeometry(rrect(w, h, 0.0265), 12), q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, q.getX(i) / w + 0.5, q.getY(i) / h + 0.5); return g; };
  const veil = new THREE.Shape(); veil.moveTo(-3, -3); veil.lineTo(3, -3); veil.lineTo(3, 3); veil.lineTo(-3, 3); veil.closePath(); veil.holes.push(new THREE.Path(rrect(W - 0.004, H - 0.004, 0.034).getPoints(10).reverse())); const dim = new THREE.Mesh(new THREE.ShapeGeometry(veil, 8), new THREE.MeshBasicMaterial({ color: '#3a1512', transparent: true, opacity: 0.34, depthWrite: false })); dim.renderOrder = 8; ph.add(dim);
  const TOP = 104, BOT = 730, ui = canvasTex(460, 1010, (g, X, Y) => {
    // The camera: solid bars above and below, the picture in between
    g.fillStyle = '#0d0a0b'; g.fillRect(0, 0, X, TOP); g.fillRect(0, BOT, X, Y - BOT); g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 2; for (const q of [1 / 3, 2 / 3]) { g.beginPath(); g.moveTo(X * q, TOP); g.lineTo(X * q, BOT); g.moveTo(0, TOP + (BOT - TOP) * q); g.lineTo(X, TOP + (BOT - TOP) * q); g.stroke(); }
    const sheen = g.createLinearGradient(0, TOP, X, BOT); sheen.addColorStop(0, 'rgba(255,255,255,.2)'); sheen.addColorStop(0.3, 'rgba(255,255,255,.05)'); sheen.addColorStop(0.301, 'rgba(255,255,255,0)'); g.fillStyle = sheen; g.fillRect(0, TOP, X, BOT - TOP);
    // Status bar and the lens
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = FONT(800, 27); g.fillText('9:41', 82, 48); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(344 + i * 8, 53 - i * 5, 5.5, 7 + i * 5, 2); g.fill(); } g.globalAlpha = 0.5; g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(385, 37, 40, 21, 7); g.stroke(); g.globalAlpha = 1; g.beginPath(); g.roundRect(389, 41, 27, 13, 3.5); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.roundRect(X / 2 - 67, 27, 134, 40, 20); g.fill(); g.fillStyle = '#1b2742'; g.beginPath(); g.arc(X / 2 + 45, 47, 9, 0, 7); g.fill(); g.fillStyle = '#5d7bb8'; g.beginPath(); g.arc(X / 2 + 42, 44, 3, 0, 7); g.fill();
    // Zoom, modes, last picture, shutter, turn round
    g.globalAlpha = 0.94;
    for (const [x, r, z] of [[X / 2 - 62, 21, '.5'], [X / 2, 27, '1×'], [X / 2 + 62, 21, '2']]) { g.fillStyle = 'rgba(20,10,10,.55)'; g.beginPath(); g.arc(x, BOT - 44, r, 0, 7); g.fill(); g.fillStyle = z === '1×' ? '#ffd766' : '#fff'; g.font = FONT(800, z === '1×' ? 23 : 19); g.fillText(z, x, BOT - 43); } g.globalAlpha = 1;
    g.font = FONT(800, 23); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('VIDÉO', X / 2 - 118, BOT + 42); g.fillText('PORTRAIT', X / 2 + 134, BOT + 42); g.fillStyle = '#ffd766'; g.fillText('PHOTO', X / 2, BOT + 42);
    const y = BOT + 146; g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(X / 2, y, 59, 0, 7); g.stroke(); g.fillStyle = '#ffe9c9'; g.beginPath(); g.roundRect(44, y - 35, 70, 70, 14); g.fill(); g.font = FONT(400, 48); g.fillText('🥐', 79, y + 3);
    g.fillStyle = '#2b2325'; g.beginPath(); g.arc(X - 79, y, 36, 0, 7); g.fill(); g.lineWidth = 4.5; g.lineCap = 'round'; for (const q of [0, PI]) { g.beginPath(); g.arc(X - 79, y, 16, q + 0.45, q + 2.75); g.stroke(); const ex = X - 79 + 16 * Math.cos(q + 2.75), ey = y + 16 * Math.sin(q + 2.75), d = q ? -1 : 1; g.beginPath(); g.moveTo(ex - 9 * d, ey + 2 * d); g.lineTo(ex, ey - 1 * d); g.lineTo(ex + 5 * d, ey + 9 * d); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(X / 2 - 78, Y - 22, 156, 7, 4); g.fill();
  });
  const scr = new THREE.Mesh(glass(), new THREE.MeshBasicMaterial({ map: ui, transparent: true, depthWrite: false })); scr.position.z = 0.0064; scr.renderOrder = 9; ph.add(scr);
  const bars = new THREE.Mesh(scr.geometry, new THREE.MeshBasicMaterial({ map: ui, alphaTest: 0.97 })); bars.position.z = 0.0062; ph.add(bars); // the solid part really covers what is behind
  const aim = canvasTex(160, 160, (g) => { g.strokeStyle = '#ffd766'; g.lineWidth = 6; g.strokeRect(8, 8, 144, 144); g.lineWidth = 4; for (const [x, y, X, Y] of [[80, 8, 80, 22], [80, 152, 80, 138], [8, 80, 22, 80], [152, 80, 138, 80]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); } }), square = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.068), new THREE.MeshBasicMaterial({ map: aim, transparent: true, depthWrite: false })); square.renderOrder = 10; rig.add(square);
  const knob = new THREE.Mesh(new THREE.CircleGeometry((48 / 460) * w, 32), new THREE.MeshBasicMaterial({ color: '#fff' })); knob.position.set(0, (0.5 - (BOT + 146) / 1010) * h, 0.0066); knob.renderOrder = 10; ph.add(knob);
  const uApp = { map: { value: appTex }, open: { value: 0 } }, app = new THREE.Mesh(glass(), new THREE.ShaderMaterial({ uniforms: uApp, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D map;uniform float open;void main(){float d=length((v-vec2(.5,.5))*vec2(.456,1.));if(d<open*.62)discard;vec3 c=texture2D(map,v).rgb;c=mix(c,vec3(1.),smoothstep(.035,0.,d-open*.62)*step(.001,open)*.8);gl_FragColor=vec4(c,1.);}' })); app.position.z = 0.007; app.renderOrder = 11; ph.add(app);
  const skin = mietteSkin(); for (const s of [-1, 1]) { const m = mitt(0.026, skin); m.position.set(s * (W / 2 - 0.002), -0.135, 0.006); m.rotation.set(0.1, 0, s * 0.5); ph.add(m); const l = new Limb(0.0125, skin, new V3(s * 0.05, 0, 0.02)); l.set(new V3(s * 0.21, -0.42, 0.12), new V3(s * (W / 2 + 0.008), -0.142, 0.004)); ph.add(l.mesh); }

  /* ---------- the card, as the app makes it ---------- */
  const CW = 0.32, CH = 0.4, shot = document.createElement('canvas'); shot.width = 720; shot.height = Math.round(720 / PHOTO); const card = new THREE.Group(); rig.add(card);
  const tex = canvasTex(800, 1000, () => {}); card.add(mesh(slab(CW, CH, 0.028, 0.012, 0.004, 12), phys({ color: '#ffefb5', roughness: 0.5 }), false)); const cf = rrect(CW - 0.006, CH - 0.006, 0.026), cg = new THREE.ShapeGeometry(cf, 12), cp = cg.attributes.position, cu = cg.attributes.uv; for (let i = 0; i < cp.count; i++) cu.setXY(i, cp.getX(i) / (CW - 0.006) + 0.5, cp.getY(i) / (CH - 0.006) + 0.5);
  const front = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ map: tex })); front.position.z = 0.0125; card.add(front);
  const paint = (t) => tex.paint((g) => {
    const X = 800, m = 35, pw = X - m * 2, phh = pw / PHOTO; g.fillStyle = '#ffefb5'; g.fillRect(0, 0, X, 1000); g.save(); g.beginPath(); g.roundRect(m, m, pw, phh, 48); g.clip(); g.drawImage(shot, m, m, pw, phh); g.restore();
    g.font = FONT(800, 30); g.fillStyle = 'rgba(255,255,255,.92)'; const b = `🥐 ${t.croissant}`, bw = g.measureText(b).width + 50; g.beginPath(); g.roundRect(m + 24, m + 24, bw, 58, 29); g.fill(); g.fillStyle = '#3d2c29'; g.fillText(b, m + 49, m + 64);
    const y = m + phh, x = m + 12, fit = (s, f, z, W) => { do g.font = f(z); while (g.measureText(s).width > W && --z > 14); }; g.fillStyle = '#3d2c29'; g.font = SERIF(60); g.fillText('Chez Miette', x, y + 80); g.fillStyle = '#8c6a00'; g.font = FONT(700, 31); g.fillText('📍 Paris', x, y + 128); fit(`🥇 ${t.award}`, (z) => FONT(800, z), 31, pw - 24); g.fillText(`🥇 ${t.award}`, x, y + 174);
    g.font = FONT(800, 50); g.fillStyle = '#e9a51b'; g.fillText('★★★★★', x - 3, y + 236); g.fillStyle = '#3d2c29'; fit(`“${t.note}”`, (z) => `italic ${FONT(500, z)}`, 34, pw - 24); g.fillText(`“${t.note}”`, x, y + 290); g.fillStyle = '#8c7570'; fit(`🥖 ${t.footer}`, (z) => FONT(700, z), 28, pw - 24); g.fillText(`🥖 ${t.footer}`, x, 968);
  });
  /* hearts and replies */
  const hs = new THREE.Shape(); hs.moveTo(0, -0.2); hs.bezierCurveTo(-0.36, 0.02, -0.24, 0.27, -0.09, 0.21); hs.bezierCurveTo(-0.03, 0.19, 0, 0.14, 0, 0.1); hs.bezierCurveTo(0, 0.14, 0.03, 0.19, 0.09, 0.21); hs.bezierCurveTo(0.24, 0.27, 0.36, 0.02, 0, -0.2);
  const hg = extrude(hs, 0.1, 0.03, 14), hm = phys({ color: '#ee4f74', roughness: 0.25, clearcoat: LITE ? 0 : 1, emissive: '#ee4f74', emissiveIntensity: 0.25 }), hearts = Array.from({ length: 11 }, () => { const m = mesh(hg, hm, false); rig.add(m); return m; });
  const chips = [['Miam !', '#fff6ea', '#4a1f24'], ['♥ ♥ ♥', '#ee4f74', '#fff6ea'], ['J’arrive !', '#fff6ea', '#4a1f24']].map(([s, c, ink]) => { const cv = canvasTex(320, 120, (g) => { g.fillStyle = c; g.beginPath(); g.roundRect(8, 8, 304, 104, 52); g.fill(); g.fillStyle = ink; if (s[0] === '♥') for (let i = 0; i < 3; i++) heart(g, 100 + i * 60, 60, 22); else { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = SERIF(50); g.fillText(s, 160, 62); } }); document.fonts.load('700 50px Fraunces').then(() => cv.paint()); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.056), new THREE.MeshBasicMaterial({ map: cv, alphaTest: 0.5 })); m.renderOrder = 10; rig.add(m); return m; });
  noShadow(rig); const seeds = hearts.map(() => [rnd(), rnd(), rnd()]);

  /** Everything here lives in camera space, centred on the subject. Returns how much the card owns the focus. */
  const pose = (p, t, face3) => {
    const asp = view.W / view.H, tall = asp < 0.9, D = 1, vh = 2 * D * Math.tan((camera.fov * PI) / 360), up = sseg(p, 2.465, 2.535) * (1 - seg(p, 2.684, 2.686)), face = sseg(p, 2.485, 2.555), open = sseg(p, 2.56, 2.592), on = p > 2.465 && p < 3.06; rig.visible = on; if (!on) return 0;
    rig.position.copy(camera.position); rig.quaternion.copy(camera.quaternion);
    ph.visible = up > 0; const ps = tall ? Math.min((vh * 0.66) / H, (vh * asp * 0.74) / W) : (vh * 0.86) / H; ph.scale.setScalar(ps); ph.position.set(0.004 * Math.sin(t * 1.1), mix(-vh * 1.2, tall ? -vh * 0.02 : -0.01 * ps, up) + 0.003 * Math.sin(t * 1.7), -D); ph.rotation.set(-0.5 * (1 - face), 1.05 * (1 - face), 0.02 * Math.sin(t * 0.9) - 0.16 * (1 - face)); dim.material.opacity = 0.44 * open; dim.visible = open > 0; scr.visible = bars.visible = knob.visible = open > 0; out.sharp = up * open;
    const lock = seg(p, 2.592, 2.612); square.visible = lock > 0 && up > 0; if (square.visible) { camera.worldToLocal(square.position.copy(face3)); square.position.multiplyScalar((D - 0.02) / -square.position.z); square.scale.setScalar(ps * (1.5 - 0.5 * back(lock))); square.material.opacity = Math.min(1, lock * 3) * (0.8 + 0.2 * Math.sin(t * 5)); } // it finds his face
    app.visible = open < 1; uApp.open.value = open; knob.scale.setScalar(1 - 0.16 * Math.sin(PI * seg(p, 2.65, 2.676)));
    const go = seg(p, 2.685, 2.77), e = 1 - Math.pow(1 - go, 3), off = ss(seg(p, 2.97, 3.05)), full = Math.max(vh / ((CW * 0.9125) / PHOTO), (vh * asp * 1.5) / (CW * 0.9125)), rest = tall ? Math.min((vh * 0.56) / CH, (vh * asp * 0.8) / CW) : (vh * 0.72) / CH, s = mix(full, rest, e);
    card.visible = go > 0; card.scale.setScalar(s); const py = (CH / 2 - 0.014 - (CW * 0.9125) / PHOTO / 2) * s; card.position.set(0, mix(-py, tall ? 0.03 * vh : 0, e) + off * vh * 1.3 + 0.004 * Math.sin(t * 1.3) * e, -D + 0.05); card.rotation.set(0.05 * Math.sin(t * 0.8) * e, (-0.2 + 0.1 * Math.sin(t * 0.7)) * e, (0.045 + 0.015 * Math.sin(t)) * e - off * 0.5);
    const love = sseg(p, 2.8, 2.84) * (1 - sseg(p, 2.95, 2.98)), cw = CW * s; hearts.forEach((m, i) => { const [a, b, c] = seeds[i], q = (t * (0.22 + 0.12 * a) + b) % 1; m.visible = love > 0; m.position.set((i % 2 ? 1 : -1) * (tall ? vh * asp * (0.4 + 0.09 * c) : cw * (0.56 + 0.3 * c)), -vh * 0.34 + q * vh * 0.8, -D + 0.12 + 0.05 * a); m.rotation.set(0, 0.6 * Math.sin(t * 1.4 + i), 0.25 * Math.sin(t * 1.1 + i * 2)); m.scale.setScalar(Math.max(1e-4, love * vh * (0.055 + 0.05 * a) * Math.pow(Math.sin(PI * q), 0.5))); });
    chips.forEach((m, i) => { const q = back(seg(p, 2.82 + i * 0.035, 2.85 + i * 0.035)) * (1 - ss(seg(p, 2.94, 2.97))); m.visible = q > 0.01; m.position.set((i % 2 ? -1 : 1) * (tall ? vh * asp * 0.29 : cw * (i % 2 ? 0.54 : 0.44)), vh * (tall ? [-0.17, -0.24, -0.31] : [0.24, -0.02, -0.24])[i] + 0.004 * Math.sin(t * 1.6 + i), -D + 0.16); m.rotation.z = [0.08, -0.06, 0.05][i]; m.scale.setScalar(Math.max(1e-4, q * vh * (tall ? 0.95 : 1.9))); });
    return Math.max(e * (1 - off) * (go > 0 ? 1 : 0), sseg(p, 2.475, 2.53) * (1 - open)); // the phone first; then the focus falls back on Gustave
  };
  const out = { sharp: 0 };
  return { rig, pose, paint, shot, out, flash: (p) => (p < 2.665 || p > 2.74 ? 0 : p < 2.685 ? seg(p, 2.672, 2.685) : 1 - seg(p, 2.687, 2.74)) };
}
