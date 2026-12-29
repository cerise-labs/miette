// "Follow the crumbs": one continuous shot from the street to the counter, driven by scroll.
import { THREE, V3, V2, canvas, finM, PI, TAU, cl, mix, seg, ss, sseg, back, rnd, col, Q, DEV, LITE, reduce, renderer, scene, camera, view, draw, resize, setLevel, shadowLights, shadowSize, canvasTex } from './core.js';
import { loadModels, crustMat } from './bread.js';
import { Miette, Gustave, macaron } from './characters.js';
import { studio } from './light.js';
import { buildStreet, SEAT, TABLE } from './street.js';
import { MEDAL, pop as popMedal } from './medals.js';
import { buildShop, COUNTER } from './shop.js';
import { buildTerrace, PHOTO } from './terrace.js';
import { buildBakehouse, DOUGH, OVEN } from './bakehouse.js';
import { buildParis, buildRoofs, STAGE } from './paris.js';
import { buildSketch } from './sketch.js';
import { bits } from './world.js';
import { T } from './text.js';
import { first, write } from './hello.js';

/* ---------- stores ---------- */
// Paste each address once the app is out: the buttons replace "Coming soon" by themselves.
const STORES = { 'App Store': '', 'Google Play': '' };
for (const [name, url] of Object.entries(STORES)) if (url) { const box = document.getElementById('stores'), a = Object.assign(document.createElement('a'), { className: 'store', href: url, textContent: name }); box.querySelector('.pill')?.remove(); box.insertBefore(a, document.getElementById('again')); const cta = document.getElementById('cta'); delete cta.dataset.t; cta.textContent = name; cta.href = url; }

/* ---------- language ---------- */
let lang = 'en', shotImg = null, noteDrawn = -1, terrace = null, classes = [], total = 225;
const sel = document.getElementById('lang');
function setLang(l) {
  lang = l; write(l, total); terrace?.paint(T[l]); showClasses(); try { localStorage.setItem('lang', l); } catch {}
  if (window.__ready) phoneMap();
}
/** The app's map on the phones, in the reader's language: only once the page is up. */
function phoneMap() { const l = lang, im = new Image(); im.onload = () => { if (lang === l) { shotImg = im; noteDrawn = -1; } }; im.src = `/img/map-${l}.webp`; }
/** The three best croissant classes, those given in the reader's language first, as in the app. */
const GYG = { fr: 'fr-fr/', es: 'es-es/', de: 'de-de/', it: 'it-it/', pt: 'pt-pt/', zh: 'zh-cn/', ja: 'ja-jp/' };
function showClasses() {
  const top = [...classes].sort((a, z) => z.languages.includes(lang) - a.languages.includes(lang) || z.score - a.score).slice(0, 3), num = (n, d = 0) => n.toLocaleString(document.documentElement.lang, { minimumFractionDigits: d });
  document.getElementById('classes').replaceChildren(...top.map((c) => {
    const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), i = document.createElement('i'); a.href = c.provider === 'GetYourGuide' ? c.url.replace('getyourguide.com/', `getyourguide.com/${GYG[lang] ?? ''}`) : c.url; a.target = '_blank'; a.rel = 'sponsored noopener';
    b.textContent = c.titles[lang] ?? c.title; i.textContent = [`★ ${num(c.rating, 1)} (${num(c.reviews)})`, c.hours && T[lang].hrs.replace('{h}', num(c.hours)), c.provider].filter(Boolean).join(' · '); const go = document.createElement('span'); go.textContent = T[lang].book; a.append(b, i, go); li.append(a); return li;
  }));
}
fetch('/models/classes.json').then((r) => r.json()).then((c) => { classes = c; showClasses(); }).catch(() => {});
setLang(first);
sel.onchange = () => setLang(sel.value);

/** The screen's own rhythm, measured while the files arrive. */
const cadence = () => new Promise((ok) => { const a = []; let l = 0; const k = (n) => { if (l) a.push(n - l); l = n; if (a.length < 24) requestAnimationFrame(k); else ok(cl(a.slice(4).sort((x, y) => x - y)[8] / 1000, 1 / 144, 1 / 28)); }; requestAnimationFrame(k); });
const pace = cadence();

/* ---------- light ---------- */
studio(0.62);
const sky = { a: { value: col('#8fa0d6') }, b: { value: col('#f2b4bf') }, c: { value: col('#ffd3ab') }, m: { value: 0 }, n: { value: 0 } };
const dome = new THREE.Mesh(new THREE.SphereGeometry(95, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...sky, sun: { value: new V3(-0.62, 0.14, -0.6).normalize() } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 a,b,c,sun;uniform float m,n;
  float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 k=normalize(d);float y=k.y;vec3 s=mix(c,b,smoothstep(.0,.2,y));s=mix(s,a,smoothstep(.13,.62,y));float g=max(dot(k,sun),0.);s+=vec3(1.,.62,.34)*(.32*pow(g,9.)+.4*pow(g,90.));
  vec2 q=k.xz/(abs(y)+.16)*vec2(1.1,2.4);float w=.55*nz(q)+.3*nz(q*2.3+4.)+.15*nz(q*5.1);s=mix(s,vec3(1.,.88,.82),smoothstep(.5,.86,w)*.62*smoothstep(.02,.16,y));
  if(n>0.){vec3 z=mix(vec3(.085,.075,.20),vec3(.018,.03,.105),smoothstep(0.,.5,y));z+=vec3(.05,.05,.11)*smoothstep(.45,.9,w)*(1.-smoothstep(.1,.7,y));vec3 g=floor(k*150.);float r=h3(g),st=smoothstep(.5,.0,length(fract(k*150.)-.5));z+=vec3(1.,.93,.82)*st*step(.9925,r)*(1.+4.*h3(g+3.))*smoothstep(.04,.2,y);
   float mo=dot(k,normalize(vec3(.1,.33,.94)));z+=vec3(1.7,1.6,1.35)*smoothstep(.99905,.9992,mo)+vec3(.22,.25,.42)*pow(max(mo,0.),40.);s=mix(s,z,n);}
  gl_FragColor=vec4(s,1.);}` }));
dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
scene.fog = new THREE.Fog(col('#f8c9b4'), 20, 66);
const sun = new THREE.DirectionalLight('#ffd0a0', 2.4); sun.position.set(-11, 9, 13); sun.target.position.set(0, 2, 0);
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 10.5, bottom: -5.5, near: 2, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2.6;
const key = new THREE.SpotLight('#fff5e6', 0, 0, 0.62, 0.7, 0); key.position.set(-3.1, 3.5, 0.1); key.target.position.set(0.25, 0.9, -4.1); key.shadow.camera.near = 0.6; key.shadow.camera.far = 11; key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
for (const l of [sun, key]) { l.castShadow = true; l.shadow.mapSize.setScalar(shadowSize()); l.shadow.autoUpdate = false; shadowLights.push(l); scene.add(l, l.target); }
const hemi = new THREE.HemisphereLight('#e9d3ea', '#cf9f84', 0.95), lamp = new THREE.PointLight('#ffdcae', 6, 11, 1.6), front = new THREE.PointLight('#ffc588', 5, 7, 1.8);
lamp.position.set(-0.2, 2.35, -3.55); front.position.set(0, 2.5, -1.1); scene.add(hemi, lamp, front);

/* ---------- world ---------- */
const marks = [], mark = (n) => marks.push(`${n} ${Math.round(performance.now())}`);
const json = (f) => fetch(`/models/${f}.json`).then((r) => r.json()), [G, L, MAP] = await Promise.all([loadModels(), json('letters'), json('paris')]);
mark('models');
const PW = 440, PH = 956, screenTex = canvasTex(PW, PH, (g) => { g.fillStyle = '#fff8f1'; g.fillRect(0, 0, PW, PH); });
const street = buildStreet(G, L); mark('street'); const shop = buildShop(G, L); mark('shop'); const bake = buildBakehouse(G); terrace = buildTerrace(screenTex); mark('bakehouse'); const roofs = buildRoofs(), sketch = buildSketch(); mark('sketch'); scene.add(street.root, shop.root, bake.root, terrace.rig, roofs.root, sketch.street, sketch.roofs);
const paris = buildParis(MAP, screenTex); total = paris.count; setLang(lang); scene.add(paris.root); mark('paris');
const miette = new Miette(G), gustave = new Gustave(G, screenTex); scene.add(miette.root, gustave.root);
const sweet = macaron(); sweet.scale.setScalar(0.09); sweet.visible = false; miette.body.add(sweet);

/** The app's own map on Gustave's phone, and the alert sliding in. */
function paintPhone(n) {
  const q = Math.round(n * 40) / 40; if (q === noteDrawn || !shotImg) return; noteDrawn = q;
  screenTex.paint((g) => {
    g.drawImage(shotImg, 0, 0, PW, PH); if (q <= 0) return; const t = T[lang], e = back(q), y = mix(-190, 74, e), x = 16, w = PW - 32, h = 150;
    g.fillStyle = `rgba(74,31,36,${0.16 * cl(q)})`; g.fillRect(0, 0, PW, PH); g.save(); g.shadowColor = 'rgba(74,31,36,.35)'; g.shadowBlur = 34; g.shadowOffsetY = 12; g.fillStyle = '#fffaf3'; g.beginPath(); g.roundRect(x, y, w, h, 34); g.fill(); g.restore();
    if (icon.complete && icon.naturalWidth) { g.save(); g.beginPath(); g.roundRect(x + 18, y + 34, 82, 82, 19); g.clip(); g.drawImage(icon, x + 18, y + 34, 82, 82); g.restore(); }
    const fit = (s, f, W, z) => { do g.font = f.replace('$', z); while (g.measureText(s).width > W && --z > 12); }, B = 'Nunito, "PingFang SC", "Hiragino Sans", sans-serif';
    g.fillStyle = '#4a1f24'; fit('Chez Miette', `800 $px ${B}`, 200, 30); g.fillText('Chez Miette', x + 116, y + 52); g.fillStyle = '#9a7d78'; fit(t.now, `700 $px ${B}`, 70, 20); g.textAlign = 'right'; g.fillText(t.now, x + w - 20, y + 50); g.textAlign = 'left';
    g.fillStyle = '#4a1f24'; fit(t.near, `700 $px ${B}`, w - 134, 27); g.fillText(t.near, x + 116, y + 87); g.fillStyle = '#b8791c'; fit(`🥇 ${t.award}`, `800 $px ${B}`, w - 134, 24); g.fillText(`🥇 ${t.award}`, x + 116, y + 121);
  });
}
const icon = new Image(); icon.onload = () => (noteDrawn = -1); icon.src = '/img/icon.jpg';
Promise.all(['800 30px Nunito', '500 30px Nunito', '700 60px Fraunces'].map((f) => document.fonts.load(f))).then(() => { noteDrawn = -1; terrace?.paint(T[lang]); });

/* ---------- crumbs ---------- */
// Starts by the headline: from the left on wide screens, from the bottom on phones
const TALL = innerWidth / innerHeight < 0.9;
const trail = new THREE.CatmullRomCurve3([...(TALL ? [[-2.2, -0.08, 9.6], [-1.5, -0.08, 8.2], [-1.7, -0.08, 6.6], [-0.5, -0.08, 5.2], [-0.35, -0.08, 3.9], [0.15, 0.02, 2.9]] : [[-10.4, -0.08, 5.6], [-8.6, -0.08, 4.5], [-6.9, -0.08, 4.1], [-6.0, 0.02, 3.0], [-4.4, 0.02, 2.75], [-2.9, 0.02, 3.02], [-1.5, 0.02, 2.6]]), [-0.4, 0.02, 1.75], [-0.05, 0.06, 0.8], [0.05, 0.05, -0.2], [0.1, 0.05, -1.3], [0.45, 0.04, -2.2], [0.95, 0.04, -2.9]].map((a) => new V3(...a)));
const NC = 88, crumbGeo = bits[2].clone(); crumbGeo.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(crumbGeo.attributes.position.count * 2).fill(1), 2));
const crumbs = new THREE.InstancedMesh(crumbGeo, crustMat({ light: '#ffe0a0', mid: '#f2ae55', dark: '#c4702a', flour: 0.3 }), NC); crumbs.castShadow = crumbs.receiveShadow = true; crumbs.frustumCulled = false; scene.add(crumbs);
const CB = Array.from({ length: NC }, (_, i) => { const u = i / (NC - 1), v = trail.getPointAt(u), n = trail.getTangentAt(u), o = (rnd() - 0.5) * 0.42; return { u, x: v.x - n.z * o, y: v.y, z: v.z + n.x * o, s: mix(0.04, 0.095, rnd() * rnd()), r: rnd() * 6, k: rnd() * 6, a: 0 }; });
const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), va = new V3(), vb = new V3();
let crumbT = 0;
/** Scroll decides how far the trail reaches; each crumb then lands on its own, so none hangs in the air. */
function setCrumbs(p, t) {
  const dt = cl(t - crumbT, 0, 0.1) * 2.4; crumbT = t;
  const head = mix(TALL ? 0.44 : 0.5, TALL ? 0.7 : 0.79, seg(p, 0, 0.3)) + (TALL ? 0.42 : 0.33) * seg(p, 0.7, 1.0);
  CB.forEach((c, i) => { const want = head > c.u && !(p > 1.1 && p < 2.06 && c.z > -1.2), on = reduce || !window.__ready ? +want * 2 - 1 : want ? dt : -dt; c.a = cl(c.a + on); const a = c.a, s = c.s * Math.max(1e-4, back(a)); m4.compose(va.set(c.x, c.y + s * 0.5 + 0.35 * Math.sin(PI * a) * (a < 1 ? 1 : 0), c.z), qt.setFromEuler(eu.set(c.r + a * 4, c.k, c.r)), vb.set(s * 1.15, s * 0.8, s)); crumbs.setMatrixAt(i, m4); }); crumbs.instanceMatrix.needsUpdate = true;
}

/* ---------- Gustave's walk ---------- */
const WALK = [[0.1, 9.2, 2.35], [0.41, 1.75, 2.45], [0.74, 1.75, 2.45], [0.86, 0.05, 0.85], [0.96, 0.05, -1.0], [1.14, 1.1, -2.7], [9, 1.1, -2.7]];
const path = new THREE.Vector3();
function walkAt(p, out) { let i = 0; while (i < WALK.length - 2 && p > WALK[i + 1][0]) i++; const [a, x, z] = WALK[i], [b, X, Z] = WALK[i + 1], t = seg(p, a, b), e = i === 0 ? 1 - Math.pow(1 - t, 1.6) : i === 2 ? t * t * (1.6 - 0.6 * t) : i === 5 ? t : i === 4 ? 1 - Math.pow(1 - t, 1.5) : t; return out.set(mix(x, X, e), 0, mix(z, Z, e)); }
const LEN = (() => { const n = 600, a = [0], u = new V3(), v = new V3(); walkAt(0.1, u); for (let i = 1; i <= n; i++) { walkAt(0.1 + (1.05 * i) / n, v); a.push(a[i - 1] + u.distanceTo(v)); u.copy(v); } return (p) => { const f = cl((p - 0.1) / 1.05) * n, i = Math.min(n - 1, Math.floor(f)); return mix(a[i], a[i + 1], f - i); }; })();
const turn = (a, b, t) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return a + d * t; };

/** Bakehouse coordinates (its own front is -z) to world. */
const inB = (x, y, z, o = new V3()) => o.set(-x, y, -12.6 - z);
/** A world point as a hand target of a character. */
const reach = (who, i, w) => { who.root.updateMatrixWorld(true); return who.h[i].copy(who.body.worldToLocal(va.copy(w))); };
/** On the terrace: a coffee, a croissant, a bite. */
function gustaveTerrace(p, t) {
  gustave.root.position.set(SEAT.x, SEAT.y, SEAT.z); gustave.root.scale.setScalar(0.93); gustave.root.rotation.y = SEAT.ry; const h = gustave.h, bite = sseg(p, 2.58, 2.645) * (1 - 0.55 * sseg(p, 2.71, 2.78)), chew = sseg(p, 2.668, 2.68);
  h[0].set(-0.6, 1.0 + 0.02 * Math.sin(t * 1.4), 0.34); h[1].set(0.56, 0.86 + 0.015 * Math.sin(t * 1.7), 0.5).lerp(va.set(0.33, 0.97, 0.5), bite);
  gustave.pose(t, { talk: chew * (0.5 + 0.5 * Math.sin(t * 9)), bow: 0.03 + 0.03 * bite, lean: 0.03 * Math.sin(t * 0.9), hold: 'latte', cup: 0, flag: false, hop: chew * 0.012 * Math.abs(Math.sin(t * 4.5)) });
}
/** In the bakehouse he watches, amazed, and copies the folds in the air. */
function gustaveBakes(p, t) {
  inB(-1.0, 0.02, -4.06, gustave.root.position); gustave.root.rotation.y = PI + 0.2; const h = gustave.h, folds = sseg(p, 3.62, 3.65) * (1 - sseg(p, 3.86, 3.9)), wow = sseg(p, 3.84, 3.87) * (1 - sseg(p, 3.96, 3.99)) + sseg(p, 4.44, 4.48) * (1 - sseg(p, 4.56, 4.6)), hurrah = sseg(p, 4.47, 4.53), a = p * 80;
  h[0].set(-0.4, 0.98 + 0.03 * Math.sin(t * 1.8), 0.46); h[1].set(0.4, 0.98 + 0.03 * Math.sin(t * 1.8 + 1), 0.46); h[0].lerp(va.set(-0.4 + 0.16 * Math.sin(a), 1.08 + 0.12 * Math.cos(a), 0.48), folds); h[1].lerp(va.set(0.4 + 0.16 * Math.sin(a + 2), 1.08 + 0.12 * Math.cos(a + 2), 0.48), folds);
  h[0].lerp(va.set(-0.34, 1.16, 0.4), wow); h[1].lerp(va.set(0.34, 1.16, 0.4), wow); h[0].lerp(va.set(-0.6, 1.5 + 0.05 * Math.sin(t * 5), 0.2), hurrah); h[1].lerp(va.set(0.6, 1.5 + 0.05 * Math.sin(t * 5 + 1), 0.2), hurrah);
  gustave.pose(t, { wide: wow, bow: 0.1, lean: 0.03 * Math.sin(t * 1.1), hold: 'none', flag: false, hop: hurrah * 0.05 * Math.abs(Math.sin(t * 4.5)), talk: hurrah * (0.4 + 0.4 * Math.sin(t * 8)) });
}
const work = { x: 0 };
/** Miette the baker: hands on the rolling pin, folding, cheering. */
function mietteBakes(p, t) {
  const s = bake.step(p, t), aside = sseg(p, 4.12, 4.165) * (1 - sseg(p, 4.525, 4.58)); inB(mix(0.75, 0.32, aside), 0.44, -3.9, miette.root.position); /* a step back: her scarf hangs clear of the bench */ miette.root.rotation.y = PI - 0.06 + 0.7 * aside; const h = miette.h, cheer = sseg(p, 4.53, 4.59), pinOn = p < 4.0 ? 1 : 0, y = 0.95, bob = Math.sin(t * 2);
  // Both hands on the pin, or shaping the dough
  for (const i of [0, 1]) { const m = i ? 1 : -1; if (pinOn && s.onPin) inB(s.pin.x + m * 0.42, s.pin.y - 0.01, s.pin.z - 0.045, vb); else { const u = ((p - 3.62) / 0.078) % 1, f = p > 3.6 && p < 3.86 ? 1 : 0, sw = f ? Math.sin(PI * seg(u, i ? 0.46 : 0.24, i ? 0.68 : 0.46)) : p > 3.99 && p < 4.1 ? 0.4 * Math.abs(Math.sin(p * 120 + i)) : 0; const off = sseg(p, 4.07, 4.095); inB(DOUGH.x + m * (0.5 - 0.4 * sw * f), y + 0.12 + 0.2 * sw * (1 - off) + 0.06 * off + 0.01 * bob, DOUGH.z - 0.12 - 0.42 * off, vb); } reach(miette, i, vb); }
  h[0].lerp(va.set(-0.5, 0.42, 0.42), aside); h[1].lerp(va.set(0.5, 0.46, 0.42), aside); h[0].lerp(va.set(-0.62, 0.84 + 0.04 * Math.sin(t * 5), 0.2), cheer); h[1].lerp(va.set(0.64 + 0.08 * Math.sin(t * 7), 0.86, 0.2), cheer);
  miette.pose(t, { bow: 0.16 * (1 - cheer) * (1 - aside), hop: cheer * 0.05 * Math.abs(Math.sin(t * 5)) + (s.onPin ? 0.01 * Math.sin(p * 190) : 0), lean: 0.02 * Math.sin(t * 1.2) }); work.x = s.n;
}

/** The finale: both friends as in the app, giants over the rooftops. */
const friends = (p) => back(seg(p, 5.82, 5.9)), TALLX = () => (view.W / view.H < 0.9 ? 0.8 : 1);
function gustaveEnds(p, t) {
  const k = friends(p), h = gustave.h, [x, y, z] = STAGE.right; gustave.root.visible = k > 0.001; gustave.root.scale.setScalar(Math.max(1e-4, 1.32 * k)); gustave.root.position.set(x * TALLX(), y, z); gustave.root.rotation.y = -0.22;
  h[0].set(-0.6, 1.2 + 0.05 * Math.sin(t * 2.4), 0.22); h[1].set(0.6, 1.26 + 0.02 * Math.sin(t * 1.7), 0.26); gustave.pose(t, { hold: 'latte', lean: 0.03 * Math.sin(t * 1.3), hop: 0.03 * Math.abs(Math.sin(t * 2.6)), talk: 0.25 + 0.25 * Math.sin(t * 3), wind: 1.2 });
}
function mietteEnds(p, t) {
  const k = friends(p - 0.02), h = miette.h, [x, y, z] = STAGE.left; miette.root.visible = k > 0.001; miette.root.scale.setScalar(Math.max(1e-4, 1.62 * k)); miette.root.position.set(x * TALLX(), y, z); miette.root.rotation.y = 0.2;
  h[0].set(-0.64 - 0.05 * Math.sin(t * 5), 0.78 + 0.04 * Math.sin(t * 5), 0.2); h[1].set(0.6, 0.62 + 0.02 * Math.sin(t * 2), 0.26); miette.pose(t, { hop: 0.05 * Math.abs(Math.sin(t * 2.6 + 0.8)), lean: 0.03 * Math.sin(t * 1.5) }); sweet.position.copy(h[1]).add(va.set(0.03, 0.13, 0.05)); sweet.rotation.set(0.25, t * 0.4, 0.1);
}

/** Two short buzzes when the alert comes in, then the phone keeps still however long we stay. */
let rang = -9, before = 0;
function buzz(p, t) { if (before < 0.5 && p >= 0.5 && p < 0.7) rang = t; before = p; const d = t - rang; return reduce || d < 0 ? 0 : d < 0.28 ? 1 : d > 0.42 && d < 0.7 ? 0.8 : 0; }
function poseGustave(p, t) {
  gustave.root.visible = true; gustave.root.scale.setScalar(1); if (p > 4.97) return gustaveEnds(p, t);
  if (p > 1.92) return p < 3.13 ? gustaveTerrace(p, t) : gustaveBakes(p, t);
  walkAt(p, path); gustave.root.position.set(path.x, path.z < 0.4 ? 0.05 : 0, path.z);
  const step = LEN(p) / 0.62, walking = Math.min(1, (LEN(p + 0.012) - LEN(p - 0.012)) / 0.09) * (p > 0.1 && p < 1.15 ? 1 : 0);
  let ry = -1.05; ry = turn(ry, -0.3, sseg(p, 0.37, 0.44)); ry = turn(ry, -2.35, sseg(p, 0.71, 0.78)); ry = turn(ry, -3.1, sseg(p, 0.82, 0.88)); ry = turn(ry, -PI - 0.75, sseg(p, 0.95, 1.0) * (1 - sseg(p, 1.1, 1.18))); ry = p > 1.1 ? turn(-PI - 0.75, -0.98, sseg(p, 1.1, 1.2)) : ry;
  gustave.root.rotation.y = ry;
  const jit = buzz(p, t) * Math.sin(t * 95) * 0.0022, lift = sseg(p, 0.4, 0.49) * (1 - sseg(p, 0.71, 0.77)), order = sseg(p, 1.17, 1.24) * (1 - sseg(p, 1.56, 1.62)), joy = sseg(p, 1.7, 1.76);
  const h = gustave.h, sw = Math.sin(step * PI) * walking;
  h[0].set(mix(-0.6 - 0.03 * sw, -0.52, lift), mix(1.16 + 0.05 * sw + 0.12 * joy, 0.7, lift), mix(0.2, 0.38, lift));
  h[1].set(mix(0.56 + 0.04 * sw, 0.5, lift), mix(1.12 - 0.05 * sw, 1.2, lift), mix(0.26, 0.44, lift));
  const tuck = sseg(p, 0.835, 0.87) * (1 - sseg(p, 0.905, 0.94)); h[0].lerp(vb.set(-0.36, 1.1, 0.5), tuck); h[1].lerp(vb.set(0.36, 1.08, 0.5), tuck); // elbows in through the door
  vb.set(0.66 + 0.05 * Math.sin(t * 2.6), 1.2 + 0.06 * Math.sin(t * 3.1), 0.26); h[1].lerp(vb, order); h[1].lerp(vb.set(0.58, 1.5 + 0.04 * Math.sin(t * 5), 0.24), joy);
  gustave.phoneAt.set(0.0 + jit, 0.155, 0.085); gustave.phoneRot.set(mix(-0.35, -0.1, lift), mix(0, 0.22, lift), jit * 2 - 0.05);
  const talk = order * (0.5 + 0.5 * Math.sin(t * 11)) * (0.6 + 0.4 * Math.sin(t * 4.3)) * (p < 1.5 ? 1 : 0);
  gustave.pose(t, { walk: step, amount: walking, talk, wide: sseg(p, 0.5, 0.512) * (1 - sseg(p, 0.6, 0.62)) + joy * (1 - sseg(p, 1.8, 1.84)) * 0, hop: 0.09 * Math.sin(PI * seg(p, 0.5, 0.53)) + joy * 0.03 * Math.abs(Math.sin(t * 4)), bow: 0.09 * lift + 0.05 * order, wind: 0.6 + walking * 0.6, hold: p < 1.1 ? 'phone' : 'none' }); gustave.phone.scale.setScalar(1 - 0.999 * sseg(p, 1.03, 1.09));
}
const HOME = new V3(-0.42, 0.6, COUNTER.z - 1.62);
function poseMiette(p, t) {
  sweet.visible = p > 4.97; if (p > 4.97) return mietteEnds(p, t); miette.root.scale.setScalar(1.06);
  miette.root.visible = p < 2.42 || p > 3.13; if (p > 3.13) return mietteBakes(p, t); if (p > 2.42) return;
  miette.root.position.copy(HOME); miette.root.rotation.y = mix(0.05, 0.32, sseg(p, 1.15, 1.25)) * (1 - 0.6 * sseg(p, 1.62, 1.72));
  const hi = sseg(p, 0.96, 1.02) * (1 - sseg(p, 1.17, 1.23)), give = sseg(p, 1.65, 1.73), h = miette.h, listen = sseg(p, 1.2, 1.26) * (1 - give);
  h[0].set(-0.6, 0.4 + 0.02 * Math.sin(t * 2), 0.24); h[1].set(0.62, 0.42, 0.24);
  h[1].lerp(va.set(0.66 + 0.09 * Math.sin(t * 7), 0.86, 0.2), hi); h[0].lerp(va.set(-0.34, 0.3, 0.5), listen); h[1].lerp(va.set(0.34, 0.3, 0.5), listen);
  const duck = sseg(p, 1.58, 1.63) * (1 - sseg(p, 1.65, 1.72)); h[0].lerp(va.set(-0.6, 0.14, 0.27), duck); h[1].lerp(va.set(0.6, 0.14, 0.27), duck); /* hands stay behind the counter, clear of the marble */ miette.root.position.y -= 0.42 * duck;
  h[0].lerp(va.set(-0.64, 0.56 + 0.02 * Math.sin(t * 2.2), 0.45), give); h[1].lerp(va.set(view.W / view.H < 0.9 ? 0.5 : 0.62, 0.76 + 0.02 * Math.sin(t * 2.2 + 1), 0.3), give);
  const yes = seg(p, 1.71, 1.73) * (1 - seg(p, 1.8, 1.84));
  miette.pose(t, { talk: yes * (0.5 + 0.5 * Math.sin(t * 10)), hop: (hi * 0.05 + give * 0.05) * Math.abs(Math.sin(t * 5)), lean: 0.05 * listen * Math.sin(t * 1.5), bow: 0.08 * listen });
}

/* ---------- the winners ---------- */
const { win } = shop;
/** Miette ducks behind the counter and comes back with one winner in each hand. */
function poseWinners(p, t) {
  if (p > 2.42) { win.baguette.visible = false; win.medals.forEach((m) => (m.visible = false)); win.straps.forEach((r) => (r.visible = false)); return; }
  const up = seg(p, 1.62, 1.655), on = up > 0; win.croissant.visible = win.baguette.visible = on; win.medals.forEach((m) => (m.visible = false)); if (!on) return;
  miette.root.updateMatrixWorld(); const s = miette.root.scale.x, sway = 0.05 * Math.sin(t * 1.6);
  va.copy(miette.h[1]).add(vb.set(0.05, -0.015, 0.03)).applyMatrix4(miette.body.matrixWorld); win.croissant.position.copy(va); win.croissant.rotation.set(0.3, 0.12 + 0.12 * Math.sin(t * 0.9), 0.1 + sway); win.croissant.scale.setScalar(Math.max(1e-4, ss(up)) * s * 1.2);
  va.copy(miette.h[0]).add(vb.set(-0.015, 0.2, -0.085)).applyMatrix4(miette.body.matrixWorld); win.baguette.position.copy(va); win.baguette.rotation.set(PI / 2 - 0.3 + 0.12 * Math.sin(t * 0.8), 0.0, PI / 2 + 0.1 + sway * 0.6, 'ZYX'); win.baguette.scale.setScalar(Math.max(1e-4, ss(up)) * s * 0.82);
  win.medals.forEach((m, i) => { // the medal hangs from the knot and swings a little
    const d = seg(p, 1.77 + i * 0.03, 1.83 + i * 0.03), o = i ? win.baguette : win.croissant, r = win.straps[i], k = Math.max(1e-4, popMedal(d) * (i ? 1 : 1 - ss(seg(p, 2.055, 2.09)))), size = (MEDAL === 'b' ? (i ? 0.092 : 0.1) : i ? 0.1 : 0.108) * k; m.visible = d > 0 && k > 0.001; if (r) { r.visible = m.visible; r.scale.setScalar(k); }
    o.updateMatrixWorld(); m.position.copy(r ? r.userData.knot : va.set(...(i ? [0.16, 0.075, 0] : [0.1, 0.16, 0.1]))); o.localToWorld(m.position); const sw = 0.07 * Math.sin(t * 1.7 + i * 2) + (1 - back(d)) * 0.5; m.rotation.set(0, 0.22 * Math.sin(t * 1.1 + i) + (1 - ss(d)) * 6, sw);
    m.scale.setScalar(size); if (r) m.position.add(va.set(Math.sin(sw), -Math.cos(sw), 0).multiplyScalar(m.userData.top * size)); m.position.z += i ? 0.022 : 0.012;
  });
}
/* The winning croissant leaves Miette's hand, flies ahead of us through the door and lands on Gustave's plate */
const fA = new V3(), fB = new V3(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), NB = 16, burst = new THREE.InstancedMesh(crumbGeo, crumbs.material, NB); burst.frustumCulled = false; scene.add(burst); const BS = Array.from({ length: NB }, () => [(rnd() - 0.5) * 1.3, rnd() * 1.2, 0.3 + rnd() * 0.9, 0.012 + rnd() * 0.02]);
function flyCroissant(p, t) {
  const c = win.croissant, b = seg(p, 2.667, 2.76); burst.visible = b > 0 && b < 1; win.bite.value = p > 2.667 ? 1 : 0; win.crumb.visible = p > 2.667; if (p < 2.05) return; c.visible = p < 3.13; if (!c.visible) return;
  const s1 = sseg(p, 2.05, 2.15), s2 = sseg(p, 2.27, 2.41), s3 = sseg(p, 2.575, 2.64), por = view.W / view.H < 0.9, d = por ? 3.2 : 2.3, half = d * Math.tan((camera.fov * PI) / 360);
  qA.copy(c.quaternion); fA.copy(c.position); fB.set(por ? 0.02 : half * 0.5, por ? -half * 0.62 : -half * 0.2 + 0.03 * Math.sin(t * 1.3), -d).applyMatrix4(camera.matrixWorld); c.position.lerpVectors(fA, fB, s1); c.quaternion.setFromEuler(eu.set(0.35, p * 7 + 0.3 * Math.sin(t * 0.7), 0.15 * Math.sin(t * 0.9))); if (s1 < 1) c.quaternion.copy(qA.slerp(qB.copy(c.quaternion), s1));
  if (s2 > 0) { fA.copy(c.position); c.position.lerpVectors(fA, fB.set(TABLE.x, TABLE.y + 0.066, TABLE.z), s2); c.position.y += 0.35 * Math.sin(PI * s2); c.quaternion.slerp(qB.setFromEuler(eu.set(-1.15, 0, 0.5)), s2); }
  if (s3 > 0) { fA.copy(c.position); fB.copy(gustave.h[1]).add(va.set(-0.1, 0.1, 0.05)).applyMatrix4(gustave.body.matrixWorld); c.position.lerpVectors(fA, fB, s3); c.quaternion.slerp(qB.setFromEuler(eu.set(0.15, SEAT.ry, -0.62, 'YXZ')), s3); eu.order = 'XYZ'; }
  c.scale.setScalar(mix(mix(1.27, 1.12, s2), 0.95, s3));
  if (burst.visible) { fA.set(0.02, 1.2, 0.42).applyMatrix4(gustave.body.matrixWorld); BS.forEach(([x, y, z, r], i) => { const q = b * 1.1; m4.compose(va.set(fA.x + x * q * 0.45 + z * q * 0.2, fA.y + y * q * 0.7 - 1.9 * q * q, fA.z + z * q * 0.5), qt.setFromEuler(eu.set(i + q * 8, i * 2, q * 6)), vb.setScalar(r * (1 - b * b))); burst.setMatrixAt(i, m4); }); burst.instanceMatrix.needsUpdate = true; }
}

/* ---------- camera ---------- */
// at: wide screens (ox moves the subject right, away from the text). tall: phones, with their own route
const KF = [], KP = [], at = (p, c, l, fov, ox, ap) => KF.push([p, ...c, ...l, fov, ox, ap]), tall = (p, c, l, fov, ap) => KP.push([p, ...c, ...l, fov, 0, ap]);
at(0.0, [-6.4, 2.5, 18.2], [-0.1, 3.75, 0], 29, 0.17, 0.12);
at(0.16, [-4.4, 1.9, 13.4], [0.4, 2.7, 0], 29, 0.14, 0.25);
at(0.34, [-0.9, 1.45, 9.2], [2.0, 1.6, 1.4], 28, 0.12, 0.55);
at(0.44, [1.0, 1.5, 7.6], [1.8, 1.3, 2.6], 26, 0.2, 0.7);
at(0.54, [1.5, 1.52, 6.2], [1.98, 1.4, 2.92], 25, 0.255, 0.6);
at(0.575, [1.52, 1.52, 6.1], [1.99, 1.4, 2.92], 25, 0.255, 0.6);
// Close enough to read the alert
poseGustave(0.6, 0); gustave.root.updateMatrixWorld(true); const PHN = gustave.phone.getWorldPosition(new V3());
at(0.65, [PHN.x - 0.24, PHN.y + 0.04, PHN.z + 1.5], [PHN.x - 0.15, PHN.y, PHN.z], 25, 0.2, 0.55);
at(0.7, [PHN.x - 0.22, PHN.y + 0.04, PHN.z + 1.5], [PHN.x - 0.15, PHN.y, PHN.z], 25, 0.2, 0.55);
at(0.81, [-0.9, 1.7, 7.8], [0.2, 1.45, 0.5], 28, 0.03, 0.4);
at(0.94, [-0.15, 1.62, 3.9], [0.05, 1.4, -2], 30, 0, 0.3);
at(1.03, [-0.25, 1.62, 0.6], [0.05, 1.4, -4], 34, 0.02, 0.25);
at(1.11, [-0.35, 1.62, -0.2], [0.1, 1.42, -4], 35, 0.05, 0.25);
at(1.23, [-0.75, 1.6, 0.75], [0.22, 1.5, -3.6], 35, 0.12, 0.3);
at(1.52, [-0.7, 1.6, 0.55], [0.22, 1.5, -3.6], 34.5, 0.12, 0.3);
at(1.72, [-0.85, 1.66, -0.3], [-0.36, 1.56, -4.75], 31, 0.18, 0.55);
at(1.88, [-0.95, 1.62, -0.85], [-0.4, 1.58, -4.75], 31, 0.185, 0.7);
at(2.0, [-0.92, 1.62, -0.95], [-0.4, 1.58, -4.75], 31, 0.185, 0.7);
// Terrace
at(2.06, [-0.9, 1.62, -0.92], [-0.36, 1.56, -4.7], 31, 0.17, 0.6);
at(2.2, [-0.1, 1.6, 1.3], [-0.1, 1.45, -4], 34, 0.02, 0.3);
at(2.33, [-0.5, 1.6, 5.6], [-1.4, 1.4, 0.5], 31, 0.06, 0.3);
at(2.46, [-1.15, 1.6, 5.6], [-2.95, 1.45, 1.75], 28, 0.17, 0.4);
at(2.57, [-1.5, 1.7, 5.1], [-3.0, 1.6, 1.8], 27, 0.17, 0.07);
at(2.66, [-1.6, 1.7, 4.85], [-3.02, 1.62, 1.8], 27, 0.17, 0.07);
at(2.8, [-1.6, 1.7, 4.9], [-3.0, 1.6, 1.8], 27, 0.17, 0.4);
at(2.96, [-1.7, 1.72, 5.0], [-3.0, 1.6, 1.8], 28, 0.17, 0.4);
// Half a turn round the building while night falls. bk: bakehouse coordinates
const bk = (f) => (p, c, l, ...r) => f(p, [-c[0], c[1], -12.6 - c[2]], [-l[0], l[1], -12.6 - l[2]], ...r), atB = bk(at), tallB = bk(tall);
at(3.05, [-9.5, 3.4, 8.4], [-2.4, 3.6, -1.5], 36, 0.12, 0.1);
at(3.13, [-18.5, 6.2, -4], [-3.2, 4.9, -6.2], 38, 0.13, 0.1);
at(3.215, [-11, 4.3, -21], [-1.6, 3.7, -9.5], 38, 0.13, 0.1);
atB(3.29, [0.9, 1.9, 6.8], [0, 1.95, -0.5], 34, 0.12, 0.15);
atB(3.37, [0.1, 1.65, 2.3], [0.1, 1.5, -3], 36, 0.05, 0.2);
atB(3.45, [-0.5, 1.74, 0.5], [-0.12, 1.36, -3.3], 43, 0.185, 0.25);
atB(3.6, [-0.35, 1.78, 0.1], [0.0, 1.24, -3.2], 41, 0.185, 0.35);
atB(3.69, [0.0, 1.78, -0.95], [0.5, 1.06, -2.9], 34, 0.17, 0.6);
atB(3.85, [0.05, 1.72, -1.05], [0.5, 1.05, -2.9], 34, 0.17, 0.6);
atB(3.96, [0.1, 2.0, -0.6], [0.5, 0.98, -2.85], 37, 0.12, 0.5);
atB(4.1, [0.1, 1.95, -0.6], [0.5, 1.02, -2.85], 37, 0.12, 0.5);
atB(4.21, [0.5, 1.75, -0.7], [1.35, 1.3, -4.2], 37, 0.08, 0.35);
atB(4.3, [1.5, 1.5, -2.3], [1.85, 1.29, -4.9], 33, 0.15, 0.35);
atB(4.41, [1.55, 1.48, -2.45], [1.87, 1.29, -4.9], 33, 0.15, 0.35);
atB(4.55, [-0.5, 1.74, 0.6], [-0.16, 1.4, -3.3], 43, 0.185, 0.25);
atB(4.68, [-0.45, 1.73, 0.5], [-0.16, 1.4, -3.3], 43, 0.185, 0.25);
atB(4.84, [-0.42, 1.73, 0.55], [-0.14, 1.4, -3.3], 43, 0.185, 0.25);
atB(4.97, [0.5, 2.5, -0.9], [1.3, 2.75, -4.2], 42, 0.05, 0.3);
// Up the chimney: the rooftops at dawn (the smoke hides the change of place)
at(4.971, [3.6, 13.9, 6.6], [-3.4, 11.9, -12], 36, 0.12, 0.08);
at(5.1, [3.0, 14.9, 7.4], [-3.8, 13.2, -14], 36, 0.14, 0.08);
at(5.22, [2.0, 18.5, 7.0], [-4.6, 21.5, -14], 38, 0.05, 0.08);
// Through a cloud: Paris from above, then down among the roofs
at(5.221, [0.6, 24, 9], [0, 0, 0.5], 34, 0.13, 0.05);
at(5.34, [0, 16, 13.4], [0, 0, 0.7], 33, 0.17, 0.08);
at(5.66, [0.5, 14, 13], [0, 0, 0.8], 33, 0.17, 0.08);
at(5.88, [0.2, 4.4, 14.6], [0, 2.1, 3], 30, 0.17, 0.25);
at(6.02, [-0.4, 2.9, 13.6], [0, 1.95, 3], 32, 0.17, 0.3);
at(6.2, [-0.5, 2.8, 13.4], [0, 1.95, 3], 32, 0.17, 0.3);
tall(0.0, [-6.6, 2.4, 18.6], [-0.95, 2.95, 0], 36, 0.1);
tall(0.16, [-3.4, 1.9, 13.3], [-0.3, 2.35, 0], 36, 0.2);
tall(0.34, [0.6, 1.5, 10.6], [1.7, 1.5, 1.4], 35, 0.4);
tall(0.44, [1.4, 1.5, 8.6], [1.8, 1.3, 2.6], 34, 0.6);
tall(0.54, [1.62, 1.5, 7.2], [1.86, 1.3, 2.92], 32, 0.6);
tall(0.575, [1.64, 1.5, 7.1], [1.86, 1.3, 2.92], 32, 0.6);
tall(0.65, [PHN.x - 0.05, PHN.y + 0.03, PHN.z + 1.55], [PHN.x - 0.02, PHN.y - 0.01, PHN.z], 25, 0.5);
tall(0.7, [PHN.x - 0.04, PHN.y + 0.03, PHN.z + 1.55], [PHN.x - 0.02, PHN.y - 0.01, PHN.z], 25, 0.5);
tall(0.81, [-0.1, 1.65, 9.4], [0.35, 1.35, 0.5], 34, 0.35);
tall(0.94, [0.0, 1.6, 4.8], [0.05, 1.4, -2], 36, 0.3);
tall(1.03, [0.02, 1.6, 0.9], [0.0, 1.35, -4], 40, 0.25);
tall(1.11, [0.1, 1.62, -0.2], [0.0, 1.35, -4], 44, 0.25);
tall(1.23, [1.0, 1.66, 2.5], [0.4, 1.74, -3.6], 48, 0.2);
tall(1.52, [0.95, 1.66, 2.3], [0.4, 1.72, -3.6], 48, 0.2);
tall(1.72, [-0.2, 1.66, 1.7], [-0.38, 1.62, -4.75], 39, 0.4);
tall(1.88, [-0.42, 1.64, 1.35], [-0.38, 1.6, -4.75], 39, 0.45);
tall(2.0, [-0.42, 1.64, 1.25], [-0.38, 1.6, -4.75], 39, 0.45);
tall(2.06, [-0.42, 1.64, 1.15], [-0.36, 1.6, -4.75], 39, 0.45);
tall(2.2, [-0.2, 1.6, 2.6], [-0.1, 1.5, -4], 38, 0.3);
tall(2.33, [-1.0, 1.6, 6.8], [-1.7, 1.45, 0.5], 38, 0.3);
tall(2.46, [-1.6, 1.62, 6.7], [-2.85, 1.42, 1.8], 32, 0.4);
tall(2.57, [-1.75, 1.7, 6.2], [-2.98, 1.6, 1.8], 29, 0.07);
tall(2.66, [-1.8, 1.7, 6.0], [-3.0, 1.62, 1.8], 28, 0.07);
tall(2.96, [-1.85, 1.72, 6.1], [-3.0, 1.6, 1.8], 29, 0.4);
tall(3.05, [-9.5, 3.6, 9.5], [-3.2, 3.4, -1], 44, 0.1);
tall(3.13, [-20, 6.4, -4], [-3.6, 5.0, -6.5], 44, 0.1);
tall(3.215, [-11.5, 4.4, -23], [-1.0, 3.3, -12], 42, 0.1);
tallB(3.29, [0.6, 1.9, 8.8], [0, 2.0, -0.5], 40, 0.15);
tallB(3.37, [0.15, 1.7, 3.6], [0.1, 1.6, -3], 40, 0.2);
tallB(3.45, [0.45, 1.8, 1.4], [0.5, 1.5, -3.2], 44, 0.25);
tallB(3.6, [0.55, 1.95, 0.6], [0.55, 1.25, -3.0], 44, 0.35);
tallB(3.69, [0.5, 1.95, -0.1], [0.55, 1.08, -2.85], 42, 0.45);
tallB(3.85, [0.5, 1.9, -0.15], [0.55, 1.07, -2.85], 42, 0.45);
tallB(3.95, [0.55, 2.75, -0.35], [0.55, 0.98, -2.8], 58, 0.35);
tallB(4.1, [0.55, 2.7, -0.3], [0.55, 1.05, -2.8], 58, 0.35);
tallB(4.21, [0.95, 1.9, -0.45], [1.3, 1.32, -4.0], 50, 0.3);
tallB(4.3, [1.85, 1.52, -1.0], [1.95, 1.27, -4.9], 40, 0.3);
tallB(4.41, [1.85, 1.5, -1.1], [1.95, 1.27, -4.9], 40, 0.3);
tallB(4.475, [0.55, 1.7, -0.6], [0.7, 1.38, -3.8], 46, 0.25);
tallB(4.56, [-0.1, 1.8, 2.6], [-0.2, 1.42, -3.3], 48, 0.2);
tallB(4.68, [-0.1, 1.8, 2.4], [-0.2, 1.42, -3.3], 48, 0.2);
tallB(4.84, [-0.1, 1.8, 2.4], [-0.2, 1.42, -3.3], 48, 0.2);
tallB(4.97, [0.6, 2.4, -0.7], [1.4, 2.7, -4.2], 48, 0.3);
tall(4.971, [2.4, 14.4, 9.8], [-3.0, 11.9, -12], 44, 0.08);
tall(5.1, [1.9, 15.4, 10.8], [-3.4, 13.2, -14], 44, 0.08);
tall(5.22, [1.2, 19, 10], [-4, 22.5, -14], 44, 0.08);
tall(5.221, [0, 38, 13], [0, 0, 0.8], 42, 0.05);
tall(5.34, [0.2, 25, 16.5], [0.2, 0, 0.7], 41, 0.08);
tall(5.66, [0.2, 22.5, 16], [0.2, 0, 0.8], 41, 0.08);
tall(5.88, [0, 5.4, 19.4], [0, 2.4, 3], 40, 0.25);
tall(6.02, [0, 3.7, 18.2], [0, 2.25, 3], 39, 0.3);
tall(6.2, [0, 3.6, 17.8], [0, 2.25, 3], 39, 0.3);
const END = 6.15, cam = new Float32Array(10);
function camAt(p, KF) { // Smooth, never overshoots
  let i = 0; while (i < KF.length - 2 && p > KF[i + 1][0]) i++; const h = KF[i + 1][0] - KF[i][0], t = cl((p - KF[i][0]) / h), t2 = t * t, t3 = t2 * t;
  for (let c = 0; c < 9; c++) { const d = (j) => (j < 0 || j >= KF.length - 1 ? 0 : (KF[j + 1][c + 1] - KF[j][c + 1]) / (KF[j + 1][0] - KF[j][0])), m = (j) => { const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }; cam[c] = (2 * t3 - 3 * t2 + 1) * KF[i][c + 1] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * KF[i + 1][c + 1] + (t3 - t2) * h * m(i + 1); }
}

/* ---------- speech bubbles: real text, pinned to the characters ---------- */
const says = [['b1', 1.25, 1.43, gustave, [-0.36, 1.86, 0], 86, [0, 2.2, 0]], ['b2', 1.45, 1.56, gustave, [-0.36, 1.86, 0], 86, [0, 2.2, 0]], ['b3', 1.72, 1.8, miette, [0.1, 1.42, 0], 50]].map(([id, a, b, who, o, tail, o2 = o]) => ({ e: document.getElementById(id), a, b, who, o: new V3(...o), o2: new V3(...o2), tail }));
function bubbles(p) {
  for (const s of says) {
    const k = back(seg(p, s.a, s.a + 0.03)) * (1 - ss(seg(p, s.b, s.b + 0.02))), on = k > 0.01; if (s.e.hidden === on) s.e.hidden = !on; if (!on) continue;
    va.copy(s.who.root.position).add(view.W / view.H < 0.9 ? s.o2 : s.o).project(camera); const w = s.e.offsetWidth, h = s.e.offsetHeight, x = (va.x * 0.5 + 0.5) * view.W, y = (-va.y * 0.5 + 0.5) * view.H, X = cl(x - (w * s.tail) / 100, 14, view.W - w - 14), Y = Math.max(78, y - h - 16);
    s.e.style.setProperty('--tail', `${cl(((x - X) / w) * 100, 12, 88)}%`); s.e.style.transform = `translate(${X}px,${Y}px) scale(${k})`;
  }
}

/* ---------- one frame ---------- */
const chaps = [...document.querySelectorAll('.chap')].map((e) => ({ e, a: +e.dataset.in, b: +e.dataset.out }));
const look = new V3(), mouse = new V2(), ms = new V2(), skyA = ['#8d9bd3', '#8fbfe6'].map(col), skyB = ['#f0b2c0', '#fbd3c4'].map(col), skyC = ['#ffc79b', '#ffe6c4'].map(col), fogC = ['#f3bfae', '#fbdcc8'].map(col);
if (!reduce && matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => mouse.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));
/** Jumps (header button, start again) go through a white blink instead of rewinding the whole film. */
const hop = { v: 0 }; function jump(y) { const t0 = performance.now(); let done = false; const k = () => { const q = (performance.now() - t0) / 420; if (q >= 1 && !done) { done = true; scrollTo(0, y); P = goal(); } hop.v = q < 1 ? ss(q) : Math.max(0, 1 - ss(cl(q - 1.15))); if (q < 2.2) requestAnimationFrame(k); else hop.v = 0; }; k(); }
document.getElementById('again').onclick = () => jump(0); document.querySelector('.brand').onclick = (e) => { e.preventDefault(); jump(0); };
document.getElementById('cta').onclick = (e) => { if (e.currentTarget.getAttribute('href') !== '#fin') return; e.preventDefault(); jump(document.documentElement.scrollHeight); };
let focus = 5, aperture = 0.3, shooting = false; finM.uniforms.fc.value = col('#fffaf0');
/** 3, 9, 27: the number of layers, pinned over the dough. */
const pill = document.getElementById('layers'), pillN = pill.querySelector('b');
function countLayers(p) { const k = back(seg(p, 3.655, 3.68)) * (1 - ss(seg(p, 3.865, 3.885))), on = k > 0.01; if (pill.hidden === on) pill.hidden = !on; if (!on) return; if (pillN.textContent !== String(work.x)) pillN.textContent = work.x; inB(DOUGH.x + (view.W / view.H < 0.9 ? 0 : 0.34), 1.42, DOUGH.z, va).project(camera); pill.style.transform = `translate(${cl((va.x * 0.5 + 0.5) * view.W, 70, view.W - 150)}px,${(-va.y * 0.5 + 0.5) * view.H}px) translate(-50%,-100%) scale(${k})`; }
function update(p, t) {
  poseGustave(p, t); poseMiette(p, t); poseWinners(p, t); setCrumbs(p, t); paintPhone(p < 4 ? sseg(p, 0.5, 0.545) : sseg(p, 6.02, 6.08));
  street.door(back(seg(p, 0.8, 0.89)) * (p < 1.3 ? 1 : 0) + sseg(p, 2.03, 2.05) * (1 - sseg(p, 2.28, 2.36))); street.gc.rotation.set(0, 0.25 + 0.06 * Math.sin(t * 0.8), 0.05 * Math.sin(t * 1.1));
  // Dawn turns into morning; the shop's own light; the terrace at midday; night falls; the bakehouse lights up
  // place: 0 the street, 1 the bakehouse at night, 2 the rooftops at dawn, 3 the toy city
  const place = p < 3.13 ? 0 : p < 4.97 ? 1 : p < 5.2205 ? 2 : 3, late = place > 1, far = place === 1;
  const day = late ? (place === 2 ? 0.25 : mix(0.85, 0.5, sseg(p, 5.66, 5.95))) : sseg(p, 0, 0.7), inn = sseg(p, 0.94, 1.09) * (1 - sseg(p, 2.1, 2.24)), night = late ? 0 : sseg(p, 2.99, 3.125), room = late ? 0 : sseg(p, 3.3, 3.43), glow = sseg(p, 4.14, 4.3) * (1 - sseg(p, 4.42, 4.56));
  sky.a.value.lerpColors(skyA[0], skyA[1], day); sky.b.value.lerpColors(skyB[0], skyB[1], day); sky.c.value.lerpColors(skyC[0], skyC[1], day); sky.n.value = night; scene.fog.color.lerpColors(fogC[0], fogC[1], day).lerp(fogN, night); scene.fog.near = place === 3 ? 26 : mix(20, 12, night); scene.fog.far = place === 3 ? 78 : mix(66, 52, night);
  street.uLit.value = mix(0.62, 1, sseg(p, 0.0, 0.2)); shop.uLit.value = 1;
  if (sun.userData.place !== place) { // Swapped while neither side is in view
    sun.userData.place = place; sun.shadow.normalBias = place === 3 ? 0.11 : 0.035; sun.shadow.bias = place === 3 ? -0.002 : -0.0006; if (far) { sun.position.set(9, 14, -27); sun.target.position.set(0, 1.5, -12); sun.color.set('#9fb2ff'); inB(-2.9, 3.35, 0.3, key.position); inB(0.55, 0.9, -3.1, key.target.position); inB(0.45, 2.3, -2.4, lamp.position); inB(OVEN.x, OVEN.y + 0.4, OVEN.z + 0.36, front.position); front.color.set('#ffb25e'); front.distance = 2.6; }
    else { sun.position.set(-11, 9, 13); sun.target.position.set(0, 2, 0); sun.color.set('#ffd0a0'); key.position.set(-3.1, 3.5, 0.1); key.target.position.set(0.25, 0.9, -4.1); lamp.position.set(-0.2, 2.35, -3.55); front.position.set(0, 2.5, -1.1); front.color.set('#ffc588'); front.distance = 7; if (place === 2) { sun.position.set(-14, 21, 9); sun.target.position.set(0, 11, -3); } if (place === 3) { sun.position.set(-11, 13, 10); sun.target.position.set(0, 0, 0.5); sun.color.set('#fff0dc'); } }
  }
  sun.intensity = late ? (place === 2 ? 2.2 : 2.7) : far ? sseg(p, 3.13, 3.2) * (1 - room) : mix(1.0, 3.0, day) * (1 - inn) * (1 - night); key.intensity = late ? 0 : far ? mix(1.4, 2.2, room) : 2.3 * inn; lamp.intensity = late ? 0 : far ? mix(6, 3.0, room) : mix(mix(9, 7, sseg(p, 0, 0.3)), 3.2, inn); front.intensity = late ? 0 : far ? 0.2 + 0.45 * glow * (0.93 + 0.07 * Math.sin(t * 7) * Math.sin(t * 3.1)) : mix(6, 0.8, inn);
  hemi.color.lerpColors(vcA, vcB, day).lerp(vcIn, late ? 0 : inn).lerp(vcN, night).lerp(vcIn, room); hemi.intensity = late ? 0.95 : mix(mix(mix(mix(1.0, 0.9, day), 0.72, inn), 0.62, night), 0.6, room); scene.environmentIntensity = late ? 0.55 : mix(mix(mix(mix(0.42, 0.6, day), 0.5, inn), 0.2, night), 0.42, room);
  street.root.visible = p < 1.11 || (p > 2.05 && p < 3.43) || place === 2; dome.visible = street.root.visible || place === 3; shop.front.visible = p < 1.11 || p > 2.05; shop.root.visible = p < 3.13; bake.root.visible = p > 2.965 && place < 3; sketch.pose(night, scene.fog.color); sketch.street.visible = street.root.visible && place < 2; sketch.roofs.visible = roofs.root.visible = place === 2; if (place === 2) roofs.pose(p, t); paris.root.visible = place === 3; if (place === 3) paris.pose(p, t); crumbs.visible = place < 2; document.body.classList.toggle('in', (p > 0.41 && p < 4.97) || view.W / view.H < 0.9);
  const por = view.W / view.H < 0.9; camAt(p, por ? KP : KF); const square = por ? 0 : cl((1.63 - view.W / view.H) / 0.7);
  camera.position.set(cam[0], cam[1], cam[2]); look.set(cam[3], cam[4], cam[5]);
  // Squarer windows: step back so the scene still fits beside the text (not while crossing the door)
  if (square) camera.position.sub(look).multiplyScalar(1 + 0.5 * square * (1 - sseg(p, 0.76, 0.9) * (1 - sseg(p, 1.12, 1.22))) * (1 - sseg(p, 2.0, 2.06) * (1 - sseg(p, 2.24, 2.33))) * (1 - 0.8 * sseg(p, 3.3, 3.37))).add(look);
  focus = camera.position.distanceTo(look); ms.lerp(mouse, 0.05); camera.position.x += ms.x * 0.045 * focus; camera.position.y -= ms.y * 0.03 * focus;
  camera.up.set(0, 1, 0); camera.lookAt(look); camera.fov = cam[6]; camera.setViewOffset(view.W, view.H, por ? 0 : -cam[7] * view.W, por ? view.H * (0.15 + 0.085 * sseg(p, 3.4, 3.48) * (1 - sseg(p, 4.86, 4.95))) : 0, view.W, view.H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  gustave.root.updateMatrixWorld(); miette.root.updateMatrixWorld(); flyCroissant(p, t); const own = terrace.pose(p, t, fB.set(0.02, 1.3, 0.36).applyMatrix4(gustave.body.matrixWorld)); focus = mix(focus, 0.95, own); aperture = mix(cam[8], 0.55, own) * (1 - (p < 2.69 ? terrace.out.sharp : 0)); finM.uniforms.fade.value = shooting ? 0 : Math.max(hop.v, terrace.flash(p), sseg(p, 4.93, 4.966) * (1 - sseg(p, 4.974, 5.005)), sseg(p, 5.192, 5.217) * (1 - sseg(p, 5.224, 5.248))); bubbles(p); countLayers(p);
  for (const { e, a, b } of chaps) { const i = ss(seg(p, a, a + 0.035)), o = ss(seg(p, b, b + 0.03)), k = i * (1 - o); e.style.opacity = k; e.style.visibility = k > 0.01 ? 'visible' : 'hidden'; e.style.transform = `translateY(${(1 - i) * 34 - o * 34}px)`; }
}
const vcA = col('#c3c3f2'), vcB = col('#fff0e4'), vcIn = col('#fff0dc'), vcN = col('#7f92ea'), fogN = col('#141a3d');
const shadows = () => { if (sun.intensity > 0.01) sun.shadow.needsUpdate = true; if (key.intensity > 0.01) key.shadow.needsUpdate = true; };

/* ---------- loop: aims at 60 images a second and lowers quality only if needed ---------- */
/* Scroll to story. The craft in the bakehouse runs at twice the pace: there the classes are what matters. [scroll, story] */
const PACE = [[0, 0], [3.38, 3.38], [3.9, 4.5], [4.1, 4.86], [4.1 + END - 4.86, END]];
const story = (s) => { let i = 0; while (i < PACE.length - 2 && s > PACE[i + 1][0]) i++; return mix(PACE[i][1], PACE[i + 1][1], seg(s, PACE[i][0], PACE[i + 1][0])); };
const goal = () => (DEV && window.__p != null ? window.__p : DEV && Q.has('p') ? +Q.get('p') : story(PACE.at(-1)[0] * cl(scrollY / (document.documentElement.scrollHeight - innerHeight))));
let P = goal(), last = 0, base = 1 / 60, acc = [], calm = 30, still = 0, fr = 0;
function adapt(dt) { if (calm > 0) { calm--; return; } if (dt > 0.25) return; acc.push(dt); if (acc.length < 40) return; const avg = acc.reduce((a, b) => a + b) / acc.length; acc = []; if (avg > Math.max(base, 1 / 60) * 1.1 && view.level < view.levels - 1) { setLevel(view.level + 1); calm = 20; } }
function frame(p, t) { update(p, t); if (still < 0.3 || ++fr % 2 === 0) shadows(); draw(t, focus, aperture); }
/** A real picture of the scene, taken once from the table, for the card. */
function takePhoto() {
  shooting = true; update(2.672, 1.35); terrace.rig.visible = false; const w = 1.72, asp = view.W / view.H; look.set(0.02, 1.27, 0.2).applyMatrix4(gustave.root.matrixWorld); camera.position.set(0.62, 1.42, 3.3).applyMatrix4(gustave.root.matrixWorld);
  camera.clearViewOffset(); camera.fov = (2 * Math.atan((asp > PHOTO ? w / PHOTO : w / asp) / 2 / 3.1) * 180) / PI; camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); shadows(); draw(0, camera.position.distanceTo(look), 0.75);
  const { width: X, height: Y } = canvas, W = asp > PHOTO ? Y * PHOTO : X, H = W / PHOTO, c = terrace.shot; c.getContext('2d').drawImage(canvas, (X - W) / 2, (Y - H) / 2, W, H, 0, 0, c.width, c.height); shooting = false; terrace.paint(T[lang]);
}
/* The other scenes are drawn once out of sight, one at a time, while the visitor reads the first screen: that way the graphics card has them ready */
const ahead = [1.3, 2.85, 'photo', 3.3, 4.02, 0.3, 5.05, 5.5, 6.1]; let since = 0;
function warm() {
  if (!ahead.length || ++since < (still > 0.1 ? 3 : 24)) return; since = 0; calm = Math.max(calm, 12);
  const at = ahead.findIndex((a) => (a === 'photo' ? 2.5 : a) > P), [a] = ahead.splice(Math.max(0, at), 1); if (a === 'photo') takePhoto(); else frame(a, 0); if (!ahead.length) mark('warm');
}
function loop(ms0) {
  requestAnimationFrame(loop); const t = ms0 / 1000, raw = t - last, dt = Math.min(0.1, raw), g = goal(); still = Math.abs(g - P) < 2e-5 ? still + raw : 0; if (LITE && still > 2 && raw < 1 / 40) return;
  last = t; P = reduce || (DEV && window.__p != null) ? g : P + (g - P) * (1 - Math.exp(-dt * 5)); warm(); if (P > 2.2 && ahead.includes('photo')) { ahead.splice(ahead.indexOf('photo'), 1); takePhoto(); } frame(P, reduce ? 1 : t); if (still < 1 && !document.hidden && !(DEV && Q.has('nivel'))) { adapt(raw); meter?.add(P, raw); } else { acc = []; calm = Math.max(calm, 8); }
}
/* ?medir on the address: images per second, scene by scene. Nothing is sent anywhere. */
const meter = Q.has('medir') ? (() => {
  const S = [['Calle', 0], ['Aviso', 0.44], ['Entrada', 0.78], ['Pedido', 1.15], ['Medallas', 1.62], ['Terraza', 2.1], ['Tarjeta', 2.68], ['Giro', 2.98], ['Obrador', 3.4], ['Horno', 4.17], ['Talleres', 4.5], ['Tejados', 4.97], ['Mapa', 5.22], ['Final', 5.7]], D = S.map(() => []), el = document.createElement('div'); el.id = 'medir'; document.body.append(el); let n = 0, buf = [], done = false;
  const f = (a) => Math.round(a.length / a.reduce((x, y) => x + y)), worst = (a) => Math.round(1 / [...a].sort((x, y) => y - x)[Math.floor(a.length * 0.05)]), quality = () => `calidad ${view.levels - view.level}/${view.levels}`;
  return { add(p, dt) {
    if (done || dt > 0.25) return; let i = S.length - 1; while (i && p < S[i][1]) i--; D[i].push(dt); buf.push(dt); if (++n % 20 === 0) { el.textContent = `${S[i][0]} · ${f(buf)}/s · ${quality()}`; buf = []; }
    if (p > END - 0.02) { done = true; el.className = 'fin'; el.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'Imágenes por segundo' }), ...S.map(([a], j) => Object.assign(document.createElement('div'), { textContent: D[j].length > 8 ? `${a}: ${f(D[j])} (peor momento, ${worst(D[j])})` : `${a}: –` })), Object.assign(document.createElement('small'), { textContent: `${innerWidth}×${innerHeight} · x${devicePixelRatio} · ${quality()}${LITE ? ' · versión ligera' : ''}` })); }
  } };
})() : null;
resize(); if (DEV) window.__dbg = { scene, camera, renderer, KF, update, frame, view, setLevel, sun, key, hemi, lamp, front, street, shop, bake, paris, terrace, miette, gustave, get P() { return P; } };
try {
  mark('scene'); await renderer.compileAsync(scene, camera); mark('compiled'); frame(P, 0); mark('first');
  if (DEV) window.__marks = marks; window.__ready = 1; document.body.classList.remove('nogl'); document.body.classList.add('up'); phoneMap(); base = await pace; requestAnimationFrame(loop);
} catch (e) { document.body.classList.add('nogl'); console.error(e); }
