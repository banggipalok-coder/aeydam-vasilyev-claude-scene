// pohon.js — pohon, semak, dan penebaran instance (dipakai semua set).
import * as T from './lib/three.module.js';
import { Tukang, acak, klem, campur, TAU } from './util.js';
// ---- Pohon ----
export function dahan(g, a, b, r0, r1, lk = .12, R, seg = 9, n = 6) { // tabung melengkung dari a ke b
  const A = new T.Vector3(...a), B = new T.Vector3(...b), M = A.clone().lerp(B, .5); const L = A.distanceTo(B); M.x += (R() - .5) * L * lk * 2; M.z += (R() - .5) * L * lk * 2; M.y += L * lk * .5; if (A.distanceTo(B) > 0 && lk === 0) M.copy(A).lerp(B, .5); const kv = new T.QuadraticBezierCurve3(A, M, B), F = kv.computeFrenetFrames(n), Q = [];
  for (let i = 0; i <= n; i++) { const t = i / n, c = kv.getPoint(t), r = campur(r0, r1, t); Q.push([...Array(seg + 1)].map((_, k) => { const f = k / seg * TAU, d = F.normals[i].clone().multiplyScalar(Math.cos(f)).addScaledVector(F.binormals[i], Math.sin(f)); return [[c.x + d.x * r, c.y + d.y * r, c.z + d.z * r], [d.x, d.y, d.z], [k / seg * 2, t * L * .32]]; })); }
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) { const q = [Q[i][k], Q[i][k + 1], Q[i + 1][k + 1], Q[i + 1][k]]; g.quad(...q.map(v => v[0]), q.map(v => v[1]), q.map(v => v[2]), [1, 1, 1, 1]); } return kv;
}
function rumpun(g, c, r, pusat, n, uk, R, rTajuk) { // kartu daun di kulit bola; normal = arah keluar rumpun + tajuk
  for (let i = 0; i < n; i++) {
    const f = Math.acos(1 - 2 * (i + .5) / n), a = i * 2.39996 + R() * .6, d = new T.Vector3(Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)), k = r * (.62 + R() * .42), p = new T.Vector3(c[0] + d.x * k, c[1] + d.y * k * .78, c[2] + d.z * k); const N = p.clone().sub(new T.Vector3(...pusat)).normalize().multiplyScalar(.55).addScaledVector(d, .8); N.y += .22; N.normalize();
    const x = new T.Vector3(R() - .5, R() - .5, R() - .5).cross(d).normalize(), y = x.clone().cross(d).addScaledVector(d, (R() - .5) * .9).normalize(), s = uk * (.75 + R() * .5) * .5; const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [p.x + x.x * u * s + y.x * v * s, p.y + x.y * u * s + y.y * v * s, p.z + x.z * u * s + y.z * v * s]);
    const dl = klem(p.distanceTo(new T.Vector3(...pusat)) / rTajuk), ao = klem(.42 + .4 * dl * dl + .22 * (d.y * .5 + .5)) * (.85 + R() * .3); g.quad(...q, [N.x, N.y, N.z], [[0, 0], [1, 0], [1, 1], [0, 1]], [ao, ao, ao, ao]);
  }
}
export function bentukPohon(seed, { t = 9, rT = 4.6, nR = 22, nD = 36, uk = 1.5, cabang = 7, rB = .42, lurus = false, ambang = .42 } = {}) {
  const R = acak(seed), k = new Tukang(), d = new Tukang(), yb = t * ambang, pusat = [0, t * .78, 0];
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R(); dahan(k, [Math.cos(a) * rB * 2.1, -.25, Math.sin(a) * rB * 2.1], [Math.cos(a) * rB * .3, 1.5, Math.sin(a) * rB * .3], rB * .34, rB * .5, .1, R, 6, 3); }
  dahan(k, [0, -.3, 0], lurus ? [0, yb, 0] : [(R() - .5) * .8, yb, (R() - .5) * .8], rB, rB * .72, lurus ? 0 : .06, R, lurus ? 20 : 12); const ujung = [];
  for (let i = 0; i < cabang; i++) { const a = i / cabang * TAU + R() * .6, y0 = yb * (.78 + .22 * R()), L = rT * (.62 + R() * .3), e = [Math.cos(a) * L, yb + (t - yb) * (.25 + R() * .55), Math.sin(a) * L]; const kv = dahan(k, [0, y0, 0], e, rB * .5, rB * .14, .16, R, 8); ujung.push(e); for (let j = 0; j < 2; j++) { const q = kv.getPoint(.45 + j * .25), b = a + (j ? 1 : -1) * (.6 + R() * .4), f = [q.x + Math.cos(b) * L * .5, q.y + 1 + R() * 1.4, q.z + Math.sin(b) * L * .5]; dahan(k, [q.x, q.y, q.z], f, rB * .22, rB * .07, .14, R, 6, 4); ujung.push(f); } }
  dahan(k, [0, yb * .9, 0], [R() - .5, t * .95, R() - .5], rB * .6, rB * .12, .08, R, 8); ujung.push([0, t, 0]);
  while (ujung.length < nR) { const a = R() * TAU, r = Math.sqrt(R()) * rT * .85; ujung.push([Math.cos(a) * r, t * (.72 + R() * .36) - r * .16, Math.sin(a) * r]); }
  ujung.slice(0, nR).forEach(e => rumpun(d, e, rT * (.27 + R() * .13), pusat, nD, uk, R, rT * 1.02)); return [k.jadi(), d.jadi()];
}
export function semak(seed) { const R = acak(seed), d = new Tukang(); for (let i = 0; i < 5; i++) { const a = R() * TAU, r = i ? .55 : 0; rumpun(d, [Math.cos(a) * r, .42 + R() * .2, Math.sin(a) * r], .55, [0, .1, 0], 20, .75, R, 1.3); } return d.jadi(); }
export function tebar(adegan, geo, mat, L, o = {}) { // >60 benda dipecah per sektor supaya yang di belakang kamera tidak ikut dihitung
  if (L.length < 60) return tebar1(adegan, geo, mat, L, o); const S = new Map(); for (const q of L) { const r = Math.hypot(q[0], q[1]), k = `${Math.floor((Math.atan2(q[0], q[1]) / TAU + .5) * (r > 80 ? 14 : 6))}|${r > 80 ? (r > 260 ? 2 : 1) : 0}`; S.has(k) || S.set(k, []); S.get(k).push(q); } let i = 0; for (const q of S.values()) tebar1(adegan, geo, mat, q, { ...o, seed: (o.seed || 1) + 100 * ++i });
}
function tebar1(adegan, geo, mat, L, { bayang = true, variasi = .16, seed = 1, terima = true, y = null } = {}) { if (!L.length) return; const R = acak(seed), o = new T.InstancedMesh(geo, mat, L.length), d = new T.Object3D(), c = new T.Color(); L.forEach(([x, z, s, r], i) => { d.position.set(x, typeof y === 'function' ? y(x, z) : y ?? 0, z); d.rotation.set(0, r ?? R() * TAU, 0); d.scale.set(s, s * (.92 + R() * .16), s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); const v = 1 - variasi / 2 + R() * variasi; o.setColorAt(i, c.setRGB(v * (1 + (R() - .5) * variasi * 1.4), v, v * .92)); }); o.castShadow = bayang; o.receiveShadow = terima; o.computeBoundingSphere(); adegan.add(o); return o; }
