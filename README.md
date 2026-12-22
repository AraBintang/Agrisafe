# AgriSafe Kids

Aplikasi web edukasi keselamatan dan kesehatan kerja (K3) pertanian untuk anak **TK dan SD**. Anak belajar mengenal pestisida, melihat alat pelindung diri (APD) Pak Tani dalam model 3D dan kamera AR, mencoba simulasi arah angin, mempelajari pertolongan pertama (P3K), dan menguji pemahaman lewat kuis berbintang — langsung dari browser, tanpa instalasi.

**Versi live:** https://arabintang.github.io/Agrisafe/

## Fitur

| Layar | Isi |
|---|---|
| Beranda | Sapaan dengan nama anak, ilustrasi sawah beranimasi bersama maskot Pak Tani, peta petualangan 4 pemberhentian, dan 6 kartu menu belajar |
| Kenal Pestisida | 4 bab materi: apa itu pestisida, penggunaan yang benar, tanda bahaya di botol, dan kebiasaan bersih setelah menyemprot |
| APD Pak Tani 3D | Model 3D Pak Tani (cara benar memakai APD lengkap vs cara salah tanpa pengamanan) dengan `<model-viewer>`, kamera live di belakang model, dan 6 chip APD berisi fungsi tiap pelindung |
| Simulasi Arah Angin | Animasi canvas Pak Tani menyemprot dengan kabut partikel; anak mencoba angin dari belakang, dari depan, dan angin kencang |
| Pertolongan P3K | 4 langkah pertolongan pertama jika terkena kulit, mata, terhirup, atau tertelan |
| Kuis Pintar | 6 soal pilihan ganda dengan umpan balik benar/salah dan penjelasan langsung di tiap soal |
| Hasil Kuis | Skor 0–100, bintang, jumlah jawaban benar/salah, dan confetti bintang |
| Profil & Bintang | Nama anak (bisa diubah), nilai kuis tertinggi, APD yang sudah dijelajahi, progres petualangan, dan tombol hapus data |

Progres belajar (nama, nilai tertinggi, APD yang dibuka, peta petualangan) tersimpan di `localStorage` perangkat anak. Aplikasi adalah PWA: service worker menyimpan aset inti termasuk kedua model 3D, sehingga aplikasi tetap bisa dibuka saat offline setelah kunjungan pertama.

## Teknologi

- HTML, CSS, dan JavaScript vanilla (tanpa framework dan tanpa proses build)
- [Google model-viewer](https://modelviewer.dev/) 3.4.0 untuk model 3D dan WebAR (`webxr scene-viewer quick-look`)
- Canvas 2D untuk simulasi arah angin
- Font Baloo 2 (judul) dan Nunito (isi) dari Google Fonts
- Ikon dan maskot Pak Tani digambar sebagai inline SVG; tidak ada emoji di antarmuka
- PWA: `manifest.json` + service worker `sw.js`
- Navigasi hash (`#/beranda`, `#/materi`, `#/apd`, `#/angin`, `#/p3k`, `#/kuis`, `#/hasil`, `#/profil`) sehingga tombol back browser bekerja

## Struktur berkas

```
Agrisafe/
├── index.html                 # 8 layar aplikasi + sprite ikon SVG + maskot
├── style.css                  # Sistem desain "buku cerita sawah", responsif HP–desktop
├── app.js                     # Routing, AR/kamera, simulasi angin, kuis, profil, PWA
├── manifest.json              # Manifest PWA
├── sw.js                      # Service worker (cache offline)
├── assets/
│   ├── images/
│   │   ├── icon-192.png       # Ikon PWA
│   │   ├── icon-512.png       # Ikon PWA
│   │   └── leaf_logo.svg      # Logo daun
│   └── models/
│       ├── petani_apd_benar.glb   # Model 3D Pak Tani memakai APD lengkap
│       └── petani_apd_salah.glb   # Model 3D Pak Tani tanpa pengamanan
├── presentasi_asistensi.html  # Slide presentasi asistensi
├── proposal_rancang_bangun.html
└── docs/
    └── laporan_akhir_qa.html
```

## Menjalankan secara lokal

Service worker dan kamera membutuhkan konteks aman (HTTPS atau localhost), jadi jalankan lewat server lokal, bukan membuka berkas langsung:

```bash
python -m http.server 8080
```

Lalu buka `http://localhost:8080/` di browser. Fitur kamera AR bekerja di localhost dan di versi live HTTPS; izin kamera diminta hanya saat tombol "Nyalakan Kamera AR" ditekan.

## Catatan

- Materi disusun untuk anak TK–SD dengan bahasa sederhana dan pendampingan orang dewasa tetap dianjurkan, terutama pada bagian tanda bahaya dan P3K.
- Model 3D petani dibuat prosedural dengan `generate_model.py`; ilustrasi SVG lama dibuat dengan `generate_svgs.py`.
