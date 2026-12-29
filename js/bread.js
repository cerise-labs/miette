// Everything baked: the crust shader and the shapes the shop repeats.
import { THREE, V3, M4, patch, phys, lin, LITE, breathe } from './core.js';
import { unpack } from './unpack.js';

/** Reads the file written by scripts/landing/bake-models.mjs. */
export async function loadModels() {
  const b = new Uint8Array(await (await fetch(`/models/figures${LITE ? '-lite' : ''}.bin`)).arrayBuffer()), len = new DataView(b.buffer).getUint32(0, true), out = {};
  for (const [name, h] of Object.entries(JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + len))))) { const g = (out[name] = unpack(h, b, 4 + len + h.start)); g.userData = { pivot: new V3(...h.pivot), at: h.at && new V3(...h.at) }; await breathe(); }
  return out;
}

const FX = 'attribute vec2 aFx;varying vec2 vFx;', FXF = 'varying vec2 vFx;';
/** Creases: warm, never grey. */
const CREASE = 'float open=smoothstep(.12,.92,vFx.x);diffuseColor.rgb*=mix(vec3(.34,.15,.08),vec3(1.),open);';

/** Laminated dough: pale edges, deep golden crests, fine lines following each layer. */
/** bite: uniform that opens three mouthfuls at one end. bake: uniform from raw dough (0) to golden (1). */
export const croissantMat = ({ light = '#ffd684', mid = '#ec9a3a', dark = '#b4561a', scale = 1, coat = 0.45, bite, bake } = {}) => patch(phys({ color: '#fff', roughness: 0.42, clearcoat: LITE ? 0 : coat, clearcoatRoughness: 0.32, side: bite ? THREE.DoubleSide : THREE.FrontSide }), {
  uniforms: { ...(bite && { uBite: bite }), ...(bake && { uBake: bake }) }, vpars: FX, vert: 'vFx=aFx;', pars: FXF,
  color: `${bite ? 'if(uBite>.5&&(distance(vO,vec3(-.5,.0,0.))<.21||distance(vO,vec3(-.47,.22,.05))<.17||distance(vO,vec3(-.38,.36,-.03))<.1))discard;' : ''}float an=vQ.y*6.2831853;vec2 rr=vec2(cos(an),sin(an));float u=vQ.x*${(150 * scale).toFixed(1)};
   float wv=(n3(vec3(vQ.x*9.,rr*1.7))-.5)*7.,l1=fbm(vec3(u*.46+wv*.2,rr*1.2)),l2=n3(vec3(u*1.15+wv*.5,rr*1.5+5.)),l3=n3(vec3(u*2.7+wv,rr*2.6+9.));float ln=l1*.46+l2*.36+l3*.18,leaf=smoothstep(.5,.66,l2)*smoothstep(.36,.6,l1),gap=smoothstep(.33,.17,l2)*smoothstep(.62,.38,l1);float pt=fbm(vec3(vQ.x*13.,rr*1.6+3.));
   float bake=clamp(vFx.y*1.05+(pt-.5)*.7,0.,1.);
   vec3 k=mix(${lin(light)},${lin(mid)},smoothstep(.1,.62,bake));k=mix(k,${lin(dark)},smoothstep(.72,1.18,bake+(ln-.5)*.55)*.75);
   k=mix(k,${lin(light)},leaf*.62);k=mix(k,${lin(dark)},gap*.42);k*=.95+.1*l3;${bake ? `vec3 rw=mix(${lin('#fff3d4')},${lin('#efd3a0')},smoothstep(.15,1.,bake));rw=mix(rw,${lin('#ffe6a6')},smoothstep(.55,.72,ln)*.5);k=mix(rw,k,smoothstep(0.,1.,clamp(uBake*1.5-.5*(1.-vFx.y),0.,1.)));` : ''}diffuseColor.rgb=k;${bake ? CREASE.replace('vec3(.34,.15,.08)', 'mix(vec3(.74,.6,.44),vec3(.34,.15,.08),uBake)') : CREASE}${bite ? `if(!gl_FrontFacing)diffuseColor.rgb=${lin('#ffe3a4')};` : ''}`,
  rough: 'roughnessFactor=clamp(.44+.34*(.5-l2)+.2*(1.-bake),.24,.9);',
  normal: `normal=bump(normal,ln+.3*leaf-.35*gap,${(0.0062 / Math.sqrt(scale)).toFixed(4)}${bake ? '*mix(.3,1.,uBake)' : ''});`,
});

/** Honeycomb inside a bitten croissant. */
export const crumbMat = () => patch(phys({ color: '#fff', roughness: 0.75 }), { color: `float c=fbm(vO*vec3(16.,16.,16.)),d=n3(vO*34.);float h=smoothstep(.42,.6,c*.6+d*.4);diffuseColor.rgb=mix(${lin('#d99a45')},${lin('#ffeebf')},h);`, normal: 'normal=bump(normal,h,.01);' });

/** Country crust: golden struts, darker panels, a breath of flour. */
export const crustMat = ({ light = '#ffcf7e', mid = '#eda244', dark = '#b9621f', flour = 0.5, leaves = 0 } = {}) => patch(phys({ color: '#fff', roughness: 0.6, clearcoat: LITE ? 0 : 0.16, clearcoatRoughness: 0.5 }), {
  vpars: FX, vert: 'vFx=aFx;', pars: FXF,
  color: `float a1=fbm(vO*9.),a2=fbm(vO*34.+3.),${leaves ? 'sh=n3(vec3(vO.x*4.,vO.y*74.+a1*3.,vO.z*4.)),sf=n3(vec3(vO.x*12.+4.,vO.y*150.+a1*5.,vO.z*12.));' : 'sh=a2,sf=a1;'}float up=vFx.y+(a1-.5)*.34;
   vec3 k=mix(${lin(dark)},${lin(mid)},smoothstep(.12,.58,up));k=mix(k,${lin(light)},smoothstep(.62,1.05,up+(sh-.5)*.5));
   k*=.86+.16*a2+.14*sf;k=mix(k,${lin(dark)},smoothstep(.27,.12,sh)*${(leaves * 0.2).toFixed(2)}*smoothstep(.2,.7,vFx.y));k=mix(k,${lin(light)}*1.07,smoothstep(.62,.84,sh)*${(leaves * 0.45).toFixed(2)}*smoothstep(.3,.8,vFx.y));float fl=smoothstep(.6,.78,fbm(vO*vec3(17.,11.,17.)+9.))*smoothstep(.5,.9,vFx.y);k=mix(k,${lin('#fff0d2')},fl*${flour.toFixed(2)});diffuseColor.rgb=k;${CREASE}`,
  rough: 'roughnessFactor=clamp(.5+.35*(a2-.3),.3,.95);',
  normal: `normal=bump(normal,${leaves ? '.6*a2+.35*a1+.3*sh+.16*sf,.0052' : 'a2+.5*a1,.006'});`,
});

/* The five cuts of a baguette, in units of its length: centre, half width (radians round the loaf), slant.
   The shape and the shader both read them, so the edges stay sharp however simple the mesh is. */
const CUTS = [[-0.326, 0.36, 0.42], [-0.157, 0.4, 0.38], [0.004, 0.37, 0.44], [0.164, 0.41, 0.39], [0.323, 0.35, 0.43]], HALF = 0.1136;
/** Crust for the baguettes: baked skin, pale crumb where the cuts open, toasted ridge along each one. */
export const baguetteMat = ({ flour = 0.5 } = {}) => patch(phys({ color: '#fff', roughness: 0.55, clearcoat: LITE ? 0 : 0.22, clearcoatRoughness: 0.45 }), {
  vpars: `${FX}attribute vec3 aCut;varying vec3 vCut;`, vert: 'vFx=aFx;vCut=aCut;', pars: `${FXF}varying vec3 vCut;const vec3 CT[5]=vec3[5](${CUTS.map((c) => `vec3(${c.map((v) => v.toFixed(3)).join()})`).join()});`,
  color: `float op=0.,er=0.,cr=0.;for(int i=0;i<5;i++){float t=(vCut.x-CT[i].x)/${HALF};if(abs(t)<1.){float w=CT[i].y*pow(1.-t*t,.62),d=vCut.y-t*CT[i].z*1.5,q=min(fwidth(vCut.y)*1.5,.3),fd=smoothstep(1.,.78,abs(t));op=max(op,(1.-smoothstep(w*.84-q,w+q,abs(d)))*fd);er=max(er,exp(-pow((d-w)/(.085+q*.5),2.))*fd);cr=max(cr,exp(-pow((d+w)/(.06+q*.5),2.))*fd);}}
   float b1=fbm(vO*vec3(7.,26.,26.)),b2=fbm(vO*vec3(34.,80.,80.)+4.),st=fbm(vec3(vO.x*22.,2.,vCut.y*11.));
   vec3 k=mix(${lin('#cb7d30')},${lin('#efae55')},smoothstep(.22,.68,b1+.14*(b2-.5)));k=mix(k,${lin('#f9cf86')},smoothstep(.55,.8,b1)*.7);k=mix(k,${lin('#a25a20')},vCut.z*.6);
   vec3 g=mix(${lin('#f0c27a')},${lin('#fdeac0')},smoothstep(.3,.72,st));k=mix(k,g,op*.95);k*=1.-.5*cr;k=mix(k,${lin('#94491a')},smoothstep(.3,1.,er)*.85);
   float fl=smoothstep(.5,.74,fbm(vO*vec3(16.,40.,40.)+9.))*vFx.y*(1.-er);k=mix(k,${lin('#fff3dc')},fl*${(flour * 0.75).toFixed(2)});diffuseColor.rgb=k*(.92+.14*b2);${CREASE}`,
  rough: 'roughnessFactor=clamp(.44+.4*(b2-.3)+.2*op+.25*fl,.28,.95);',
  normal: 'normal=bump(normal,mix(b2*.9+b1*.4,st,op),.0035);',
});

/** Parisian loaf along x: drawn-out tips, flat underside and long, slanted, overlapping cuts that burst open. */
export function baguette({ L = 1, R = 0.055, nu = LITE ? 84 : 150, nv = LITE ? 22 : 36, seed = 1, bend = 0.012 } = {}) {
  const pos = [], fx = [], cut3 = [], uv = [], idx = [], sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const wob = (k) => 0.5 + 0.5 * Math.sin(seed * 12.9 + k * 7.3);
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const e = (i / nu) * 2 - 1, u = Math.sin(e * 1.5708) * 0.35 + e * 0.65, h = (j / nv) * 2 - 1, a = Math.sign(h) * Math.pow(Math.abs(h), 1.45) * Math.PI, x = u * L * 0.5; // more points on top, where the cuts are
    const tip = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.4)), 0.72), r0 = R * tip * (1 + 0.045 * Math.sin(u * 8 + seed * 3) + 0.02 * Math.sin(u * 21 + seed)); let r = r0; const top = Math.cos(a), s = a; // s: across the top, in radians
    if (top > -0.1) for (const [cx, cw, ct] of CUTS) {
      const t = (x / L - cx) / HALF; if (Math.abs(t) >= 1) continue; const w = cw * Math.pow(1 - t * t, 0.62), d = s - t * ct * 1.5, fade = sm(1, 0.78, Math.abs(t));
      const inside = 1 - sm(w * 0.82, w, Math.abs(d)), lip = Math.exp(-(((d - w) / 0.085) ** 2)) * fade, crease = Math.exp(-(((d + w) / 0.07) ** 2)) * fade;
      r += r0 * (0.07 * inside * Math.cos((d / w) * 1.2) - 0.05 * inside * fade + 0.15 * lip - 0.07 * crease);
    }
    const y = Math.max(Math.cos(a) * r * 0.86, -0.6 * r0), z = Math.sin(a) * r * 1.1 + bend * Math.cos(u * 1.5708) * (wob(2) > 0.5 ? 1 : -1);
    pos.push(x, y, z); uv.push(i / nu, j / nv); fx.push(0.62 + 0.38 * sm(-0.9, 0.3, top), sm(0.1, 0.8, top)); cut3.push(x / L, s, sm(0.72, 1, Math.abs(u)) * 0.8);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aFx', new THREE.Float32BufferAttribute(fx, 2)); g.setAttribute('aCut', new THREE.Float32BufferAttribute(cut3, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv, v = new V3().fromBufferAttribute(n, a).add(new V3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } // weld the seam
  return g;
}
/** Position for a loaf standing in a basket: from its foot a towards b, so it never goes through the side. roll turns the cuts. */
export function lean(a, b, roll, len, s = 1) {
  const d = new V3(...b).sub(new V3(...a)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new V3(1, 0, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), roll)), e = new THREE.Euler().setFromQuaternion(q), c = new V3(...a).addScaledVector(d, (len * s) / 2); return [c.x, c.y, c.z, e.x, e.y, e.z, s];
}
/** Same shape many times. list: [x,y,z, rx,ry,rz, s] */
export function many(geo, mat, list, cast = true) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach(([x, y, z, rx = 0, ry = 0, rz = 0, s = 1], i) => m.setMatrixAt(i, new M4().compose(new V3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new V3(s, s, s))));
  m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
