// main.js — merakit scene. window.renderFrame(f) menggambar frame ke-f secara deterministik (30 fps, 2022 frame).
import * as T from './lib/three.module.js';
import { U, KABUT } from './bahan.js';
import { buatTekstur, teksturRoma } from './tekstur.js';
import { buatLangit, buatCahaya } from './langit.js';
import { dasarDunia, buatDesa } from './desa.js';
import { buatTempat } from './tempat.js';
import { buatUap } from './uap.js';
import { buatCermin, buatLingkungan, C as KILAP } from './kilap.js';
import { Tokoh, Kerumunan } from './karakter.js';
import { TanganBesar } from './tangan.js';
import { SHOT, keadaan } from './animasi.js';
import { FPS, FRAME, DURASI, sambungan, kameraShot } from './kamera.js';
import { buatProperti } from './properti.js';
import { buatEfek } from './efek.js';
import { buatPasca, PAJANAN } from './pasca.js';

const CERAH = KABUT.clone(), KELAM = new T.Color(.30, .275, .26), SENJA = new T.Color(.95, .16, .05), MALAM = new T.Color(.030, .044, .092), EMAS = new T.Color('#f3bd8c'), NAMA = ['bunda', 'hero', 'tokoh', 'bocah'];
const CAMPUR = { transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor };
async function mulai() {
  const arg = new URLSearchParams(location.search), W = Math.round(+(arg.get('w') || window.LEBAR || 1080) / 4) * 4, H = Math.round(W * 16 / 9 / 4) * 4, kanvas = document.getElementById('c'); kanvas.width = W; kanvas.height = H;
  const r = new T.WebGLRenderer({ canvas: kanvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.info.autoReset = false;
  const adegan = new T.Scene(); adegan.fog = new T.Fog(KABUT, 60, 1500); const kam = new T.PerspectiveCamera(50, W / H, .06, 5000);
  const catat = m => { window.kabar?.(m); }; catat('textures…'); await document.fonts?.load?.('40px Anton').catch(() => 0); const tex = await buatTekstur(), RO = teksturRoma(); U.derau.value = tex.derau;
  catat('sky…'); const langit = buatLangit(r, adegan), cahaya = buatCahaya(adegan), env = buatLingkungan(r), cermin = buatCermin(r, W, H); catat('village…'); const S = dasarDunia(adegan, tex, RO, env); buatDesa(S); catat('rooms…'); buatTempat(S); const uap = buatUap(adegan); catat('props…');
  const properti = buatProperti(S, adegan, PAJANAN), tokoh = Object.fromEntries(NAMA.map(n => [n, new Tokoh(adegan, n === 'bocah' ? 'tokoh' : n, PAJANAN)])), ramai = { warga: new Kerumunan(adegan, PAJANAN, Array(6).fill('warga'), 6, 6), anak: new Kerumunan(adegan, PAJANAN, Array(6).fill('anak'), 6, 16) }, tangan = [new TanganBesar(adegan, PAJANAN, CAMPUR), new TanganBesar(adegan, PAJANAN, CAMPUR)], efek = buatEfek(adegan, tex, []), pasca = buatPasca(r, W, H); void KELAM;
  // satu shot digambar utuh pada waktu t (boleh sedikit di luar batasnya: dipakai saat transisi)
  const pasang = (s, t) => {
    const X = window.UJI?.[s.nama] ? { ...keadaan(s, t), ...window.UJI[s.nama] } : keadaan(s, t), K = X.K || kameraShot(s, t), D = X.D || {}, P = X.P || {}; U.waktu.value = t; kam.position.set(...K.pos); kam.up.set(Math.sin(K.roll || 0), Math.cos(K.roll || 0), 0); kam.fov = K.fov; kam.lookAt(...K.lihat); if (K.geser) kam.rotateOnWorldAxis(new T.Vector3(0, 1, 0), K.geser); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
    const set = [].concat(X.set); for (const n in S.G) S.G[n].visible = set.includes(n); for (const n in tokoh) tokoh[n].atur(P[n], kam); for (const n in ramai) ramai[n].atur(P[n], kam); tangan.forEach((o, i) => o.atur(P.tangan?.[i]));
    const gl = D.gelap || 0, mlm = D.malam || 0, em = D.emas || 0, mr = D.merah || 0; KABUT.copy(CERAH).lerp(EMAS, em).lerp(KELAM, gl).lerp(MALAM, mlm).lerp(SENJA, mr); if (D.kabutWarna) KABUT.lerp(new T.Color(...D.kabutWarna), D.kabutK ?? 1); adegan.fog.color.copy(KABUT); adegan.fog.near = D.kabutDekat ?? 60; adegan.fog.far = D.kabutJauh ?? 1700; cahaya.nada(gl, mr, mlm, em); cahaya.fokus(D.fokusCahaya || (P.bunda ? P.bunda.pos : [0, 0, 0]), D.R || 14, D.arahCahaya); cahaya.terang?.(D.terang ?? 1, D.ambien ?? 1); langit.set(t + 40 + (D.lompatAwan || 0), gl, mr, D.senja, mlm, D.kabutLangit || 0, D.awanLangit ?? 1, D.langitSenja || 0); U.abu.value = D.abu || 0; U.bukit.value = 0;
    KILAP.basah.value = D.basah ? 1 : 0; KILAP.siang.value = 1 - Math.max(mlm, D.dalam || 0) * .92; KILAP.rim.value.setRGB(...(D.rim || [.42, .52, .72])); KILAP.salju.value = D.salju || 0; KILAP.cair.value.set(...(D.basah || D.cair || [0, 0, 0, 0])); KILAP.bara.value = D.bara ?? 1; KILAP.depan.value = D.depan ?? 1e4; S.M.cahaya.color.setScalar((D.nyala ?? 1) * 3.0); S.M.cahaya2.color.setScalar((D.nyala ?? 1) * 1.5);
    if (set.includes('desa')) S.desa.atur(D, t); S.podium.visible = !!D.podium; uap(D, t, kam, adegan.fog); properti(D, t, kam, set);
    const ada = NAMA.filter(n => P[n]).map(n => P[n]); efek(t, kam, ada[0]?.pos[1] ?? Math.max(0, K.pos[1] - 2.4), ada.map(q => new T.Vector3(q.pos[0], q.pos[1] + 1.6, q.pos[2])), D);
    kam.updateMatrixWorld(); r.shadowMap.autoUpdate = true; const lt = S.lantai.filter(o => { let q = o; while (q && q.visible) q = q.parent; return !q; }); cermin(adegan, kam, lt, lt.length ? D.cermin ?? 1 : 0); const o = P.bunda?.pos || ada[0]?.pos, z = D.jarak || (o ? kam.position.distanceTo(new T.Vector3(o[0], o[1] + 1.5, o[2])) : 60); return { fokus: z, tajam: (D.tajam || 0) * .55, kilat: D.kilat || 0, dengung: D.dengung || 0, bias: D.bias ?? 1 };
  };
  window.renderFrame = f => { const t = f / FPS, J = sambungan(t); r.info.reset();
    if (J.B) { const a = pasang(J.A, t); pasca.keA(adegan, kam, a); const b = pasang(J.B, t); pasca.keB(adegan, kam, b); pasca.sambung(J); }
    else { const a = pasang(J.A, t); if (J.sapu || a.dengung) { pasca.keA(adegan, kam, a); pasca.sambung({ sapu: J.sapu, dengung: a.dengung }); } else pasca.satu(adegan, kam, a); } };
  window.ADEGAN = adegan; window.INFO = { FRAME, FPS, DURASI, SHOT, r }; catat(''); window.ready = true;
  if (!arg.has('w') && !window.TANPA_PUTAR) { let a = null; const main = n => { a ??= n; window.renderFrame(((n - a) / 1000 * FPS) % FRAME); requestAnimationFrame(main); }; requestAnimationFrame(main); }   // pratinjau langsung di peramban ber-GPU
}
mulai().catch(e => { window.err = String(e.stack || e); console.log('ERR ' + window.err); window.kabar?.('Error: ' + e.message); });
