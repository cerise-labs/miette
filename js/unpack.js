// Opens the meshes that scripts/landing/pack.mjs packs: see there how it works.
import * as THREE from 'three';

const RING = 64, POS = 16383, UV = 4095, un = (v) => (v >>> 1) ^ -(v & 1);

export function unpack(h, bytes, start) {
  let at = start; const rows = h.rows.map((l) => { const r = { b: bytes, i: at }; at += l; return r; }), [code, back] = rows, varint = (r) => { let v = 0, s = 0, b; do { b = r.b[r.i++]; v |= (b & 127) << s; s += 7; } while (b > 127); return v; };
  const n = h.n, P = new Int32Array(n * 3), E = new Uint8Array(n * 4), U = h.uv ? new Int32Array(n * 2) : null, I = n > 65535 ? new Uint32Array(h.t * 3) : new Uint16Array(h.t * 3);
  const ra = new Int32Array(RING), rb = new Int32Array(RING), ro = new Int32Array(RING); let used = 0, next = 0, w = 0;
  // Recent edges, newest last
  const edge = (a, b, o) => { if (used === RING) { ra.copyWithin(0, 1); rb.copyWithin(0, 1); ro.copyWithin(0, 1); used--; } ra[used] = a; rb[used] = b; ro[used++] = o; };
  const vertex = (a, b, o) => {
    const v = next++; for (let q = 0; q < 3; q++) { const g = a < 0 ? 0 : o < 0 ? P[a * 3 + q] : Math.min(POS, Math.max(0, P[a * 3 + q] + P[b * 3 + q] - P[o * 3 + q])); P[v * 3 + q] = g + un(bytes[rows[2 + q].i++] | (bytes[rows[5 + q].i++] << 8)); }
    for (let q = 0; q < 4; q++) E[v * 4 + q] = (a < 0 ? 0 : E[a * 4 + q]) + un(bytes[rows[8 + q].i++]);
    if (U) for (let q = 0; q < 2; q++) U[v * 2 + q] = (a < 0 ? 0 : o < 0 ? U[a * 2 + q] : U[a * 2 + q] + U[b * 2 + q] - U[o * 2 + q]) + un(varint(rows[12 + q]));
    return v;
  };
  for (let t = 0; t < h.t; t++) {
    const c = bytes[code.i++]; let A, B, C;
    if (c === 255) { const v = [0, 0, 0]; let last = -1; for (let q = 0; q < 3; q++) { const d = varint(back); v[q] = last = d ? next - d : vertex(last, -1, -1); } [A, B, C] = v; edge(A, B, C); edge(B, C, A); edge(C, A, B); }
    else { const s = used - 1 - (c >> 1); A = rb[s]; B = ra[s]; const o = ro[s]; if (s < used - 1) { ra.copyWithin(s, s + 1, used); rb.copyWithin(s, s + 1, used); ro.copyWithin(s, s + 1, used); } used--; C = c & 1 ? next - varint(back) : vertex(A, B, o); edge(C, A, B); edge(B, C, A); }
    I[w++] = A; I[w++] = B; I[w++] = C;
  }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), fx = new Float32Array(n * 2), uv = new Float32Array(n * 2), k = h.size / POS;
  for (let i = 0; i < n; i++) {
    for (let q = 0; q < 3; q++) pos[i * 3 + q] = h.lo[q] + P[i * 3 + q] * k;
    let x = E[i * 4] / 127.5 - 1, y = E[i * 4 + 1] / 127.5 - 1; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const X = x; x = (1 - Math.abs(y)) * (X < 0 ? -1 : 1); y = (1 - Math.abs(X)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, z); nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
    fx[i * 2] = E[i * 4 + 2] / 255; fx[i * 2 + 1] = ((E[i * 4 + 3] << 24) >> 24) / 127; if (U) { uv[i * 2] = U[i * 2] / UV; uv[i * 2 + 1] = U[i * 2 + 1] / UV; }
  }
  const g = new THREE.BufferGeometry(); for (const [name, a, s] of [['position', pos, 3], ['normal', nor, 3], ['aFx', fx, 2], ['uv', uv, 2]]) g.setAttribute(name, new THREE.BufferAttribute(a, s)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
