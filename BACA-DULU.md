# Ibu 69 Anak — keluarga Vassilyev, Shuya 1700-an (stickman 2D di dunia 3D, three.js)

1080x1920, 30 fps, 2022 frame = 67,4 detik (selesai 14 frame setelah kata terakhir). 33 shot, 5 set.

## Jalankan
- GitHub Actions: workflow `render-vasilyev`. Urutannya: `check.mjs` (gerbang standar) -> 30 pekerjaan x 68 frame -> digabung. Hasil: artifact `vasilyev-mp4`.
- Lokal: `npm install`, `export CHROME=/usr/bin/google-chrome`, `node render.mjs frames 0-2021`, `bash gabung.sh`.
- Pratinjau: `python3 -m http.server` dari folder `web/`, atau `npm i` lalu `node buat-satu-file.mjs` dan klik dua kali `vasilyev-satu-file.html`.
- Still: `VW=540 node render.mjs uji 10,120,300,850,1010,1190,1300,1420,1950`. `CEPAT=1` untuk draf, `RESUME=1` melanjutkan render terputus.

## Gerbang standar
`node check.mjs` memeriksa 45 butir (potongan keras, whip pan, ekor penutup, shot berdiri sejajar, efek tanpa penyebab di gambar, kaki meluncur, wajah terpotong, subtitle menimpa wajah, watermark tetap, benda menembus, sebelas teknik render, kenyaringan, dst.) dan keluar dengan kode 1 bila satu saja gagal. `buat-suara.mjs` juga menolak hasil di luar batas.

## Pemeriksaan tabrakan (baru)
`node tabrakan.mjs [langkah]` membangun scene asli tanpa GPU, lalu di setiap frame menguji siluet tiap tokoh (kepala, topi, badan, rok, perut, lengan, tangan, kaki, sepatu, alat yang dipegang), bayi, benda bergerak, dan tangan makro terhadap semua permukaan set, properti, dan tokoh lain. Laporannya menyebut shot, bagian tubuh, kedalaman, dan detiknya. Dipanggil otomatis oleh `check.mjs` pada semua frame, termasuk frame ganda saat transisi. Toleransinya 1 cm. Sentuhan yang disengaja (tangan ke tangan, tangan ke benda yang digenggam) tidak dihitung.

## Cerita di gambar
Ibu mengalami semuanya: kaget melihat bayi kedua, mengandung sambil memikul air, berduka di buaian kosong, memeluk anak di malam bersalju, lalu melihat rekornya diragukan. Objek kunci adalah buku catatan biara, artinya berubah: mencatat kelahiran (turus) -> rekor dunia (halaman emas) -> catatan hilang (terbakar) -> tanda tanya di kolom nama ibu -> ditutup.

## Sebelas teknik render
| Teknik | Letak dan pemakaian |
|---|---|
| Procedural Noise, Bump Mapping, Roughness Map | `kilap.js` -> `tambal()`: kayu gelondong, papan, jerami, tanah, salju, plester, marmer |
| Subsurface Scattering | `kilap.js`: kain dan daun (tembus cahaya semu) |
| Planar Reflection | `kilap.js` -> `buatCermin()`: hanya lantai marmer di Moskow dan ruang rekor. Desa kering, jadi tanpa genangan |
| Fresnel Rim | `kilap.js`: semua bahan, warnanya per suasana (`rim`) |
| Ambient Occlusion, Emissive Bloom, ACES Tone Mapping | `pasca.js` |
| Directional Shadow | `langit.js` |
| Distance Fog | `main.js`, jaraknya per suasana (`kabutDekat`, `kabutJauh`): tipis di musim panas, tebal di malam bersalju |

## Subtitle dan watermark
`node buat-subtitle.mjs`. Tinggi subtitle (`Y`) dan watermark (`YW`) tetap sepanjang video, watermark tepat di bawah subtitle. Naskah melaporkan bila teks menyentuh wajah atau badan.

## Suara
- `campuran.wav` = narator + musik + efek, dipakai `gabung.sh`. `vasilyev-suara.mp3` = salinan ringannya, hanya untuk didengarkan. `musik.wav` dan `sfx.wav` = lapisan terpisah. `suara.wav` = narator asli.
- `node buat-suara.mjs` membuat ulang semuanya; volume musik dan efek ada di baris `MUSIK` dan `EFEK`.
- Waktu efek hanya ada di `web/peristiwa.js`, dipakai bersama oleh gambar, suara, dan pemeriksaan. Ubah di sana, lalu jalankan `buat-suara.mjs`, `buat-subtitle.mjs`, `check.mjs`.

## Isi `web/`
| Berkas | Isi |
|---|---|
| animasi.js | 33 shot: kamera, transisi masuk, pose, ekspresi, suasana, letak panggung (`tata`) |
| kamera.js | interpolasi kamera dan aturan sambungan (whip, larut, tembus, potong) |
| peristiwa.js | daftar waktu kejadian dan efek suara |
| desa.js | lokasi utama: desa Shuya pada musim panas, gugur, salju |
| tempat.js | dalam rumah izba, ruang tulis biara, balai Moskow, ruang arsip dan rekor |
| properti.js | buku catatan, buaian gantung dan bayi, gerobak, gulungan laporan, surat bersegel, spanduk |
| uap.js, pohon.js | asap, api, debu; pohon dan semak |
| kilap.js | teknik permukaan dan pantulan |
| tangan.js, karakter.js | tangan makro (pena bulu, cap) dan tokoh 2D: Ibu (3 usia), hero, Feodor, biarawan, pejabat, dokter, warga, anak |
| pasca.js | AO, bloom, ACES, fokus, lintasan transisi |
| main, langit, bahan, bangunan, tekstur, efek, util | dasar yang sama seperti video sebelumnya |

## Pustaka & aset
three.js r160 (disertakan), font Anton, dan dua foto tekstur lama. Tidak ada pustaka, model, atau sampel suara baru.

## Catatan isi
Wajah dan adegan adalah rekaan; tidak ada potret Ibu yang diketahui. Hero juga rekaan. Halaman buku terbakar adalah kiasan untuk "catatan kelahiran tidak ada lagi", bukan peristiwa yang tercatat. Isi buku, bentuk biara, balai Moskow, dan ruang rekor disederhanakan. Ruang rekor memakai tulisan "WORLD RECORD", tanpa logo lembaga mana pun.
