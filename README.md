# 🌿 AgriSafe AR
> **Aplikasi Edukasi Keselamatan Kerja dan Teknik Penyemprotan Pestisida Berbasis WebAR**

[![Platform](https://img.shields.io/badge/Platform-WebAR%20%7C%20PWA-green.svg)](https://github.com/AraBintang/Agrisafe)
[![Milestone](https://img.shields.io/badge/Milestone-Minggu%202%20Selesai-success.svg)](https://github.com/AraBintang/Agrisafe)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Project-Active%20Development-success.svg)](https://github.com/AraBintang/Agrisafe)

---

## 📌 1. Tentang Proyek

**AgriSafe AR** adalah aplikasi web interaktif (Web App) yang dirancang untuk meningkatkan kesadaran keselamatan dan kesehatan kerja (K3) serta teknik penyemprotan pestisida yang aman bagi petani, praktisi pertanian, dan akademisi.

Dengan menggunakan teknologi **WebAR (Web-based Augmented Reality)**, pengguna dapat melihat visualisasi model 3D simulasi Alat Pelindung Diri (APD) dan simulasi arah angin **langsung dari browser smartphone (Google Chrome / Safari) tanpa perlu mengunduh atau menginstal aplikasi apa pun dari Google Play Store atau Apple App Store.**

---

## 📱 2. 8 Fitur Antarmuka Aplikasi (Telah Selesai Hingga Minggu ke-2)

Sesuai dengan rancangan wireframe dan pembagian kerja tim 4 orang:

| No | Modul / Fitur | Deskripsi Implementasi Sistem | Status |
|:--:|:---|:---|:---:|
| 1 | **Beranda** | Menu navigasi utama mobile modern dengan header brand, hero art petani di sawah, 4 kartu fitur utama (Edukasi, AR, APD, Kuis), banner arah angin, dan info keselamatan. | ✅ Selesai |
| 2 | **Materi Edukasi** | Panduan komprehensif bahaya pestisida, simbol racun, prinsip 5 Tepat penyemprotan, dan SOP pengelolaan limbah botol (Metode 3K). | ✅ Selesai |
| 3 | **Simulasi AR (WebAR)** | Integrasi kamera live HP dengan model 3D (`petani_apd.glb`), Google Model-Viewer WebXR, hotspot interaktif komponen APD, dan tombol shutter kamera AR. | ✅ Selesai |
| 4 | **Simulasi Arah Angin** | Simulator interaktif Canvas dengan visual petani semprot, animasi partikel angin dinamis, mode arah angin (Kanan ke Kiri, Kiri ke Kanan, Berlawanan), indikator badge aman vs bahaya. | ✅ Selesai |
| 5 | **Panduan APD** | Tampilan anatomis APD interaktif dengan 5 kartu spesifikasi standar K3 (Masker/Respirator, Goggles, Sarung Tangan Nitril, Wearpack, Sepatu Boot). | ✅ Selesai |
| 6 | **Kuis Interaktif** | Uji pemahaman 5 soal studi kasus SOP penyemprotan di lapangan, indikator nomor soal, pilihan radio responsif, dan umpan balik langsung jawaban benar/salah. | ✅ Selesai |
| 7 | **Hasil Evaluasi** | Penghitungan skor otomatis skala 0–100, piala evaluasi, pesan motivasi kepatuhan K3, dan pencatatan otomatis ke penyimpanan riwayat. | ✅ Selesai |
| 8 | **Profil Pengguna** | Profil pengguna (`Gilang Hanif Yuananta`), penyimpanan riwayat scan AR dan skor kuis secara persisten di browser (`LocalStorage`), pengaturan, dan info tim pengembang. | ✅ Selesai |

---

## 👥 3. Pembagian Tanggung Jawab Tim (Sistem & Jurnal Ilmiah)

```
┌────────────────────────────────────────────────────────────────────────┐
│                   AGRISAFE AR - TIM PENGEMBANG                         │
├──────────────┬────────────────────────────┬────────────────────────────┤
│ Anggota      │ Tanggung Jawab Web App     │ Tanggung Jawab Laporan     │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 1      │ Frontend Layout & Edukasi  │ Bab 1 & Bab 2              │
│              │ (Menu 1, Menu 2, Menu 5)   │ (Pendahuluan & Teori K3)   │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 2      │ Core WebAR & Simulasi      │ Bab 3                      │
│              │ (Menu 3, Menu 4, 3D GLB)   │ (Metodologi & WebAR)       │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 3      │ Logika Kuis & Evaluasi     │ Bab 4                      │
│              │ (Menu 6 & Menu 7)          │ (Implementasi Kode & UI)   │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 4      │ Profil, Data, QA Testing   │ Bab 5                      │
│              │ (Menu 8, Storage, Testing) │ (Pengujian SUS & Simpulan) │
└──────────────┴────────────────────────────┴────────────────────────────┘
```

---

## 🏗️ 4. Metodologi & Arsitektur Sistem (Capaian Minggu ke-2)

### A. Alur Kerja Pengguna (User Flowchart)
```
[ Pengguna Buka Web via Browser HP / Laptop ]
                    │
                    ▼
          [ Halaman Beranda ]
       ┌────────────┼────────────┐
       ▼            ▼            ▼
[Materi Edukasi] [Simulasi AR] [Panduan APD]
       │            │            │
       ▼            ▼            │
[Simulasi Angin] [WebXR Camera]  │
       │            │            │
       └────────────┼────────────┘
                    ▼
           [ Kuis Interaktif ]
                    │
                    ▼
        [ Hasil Evaluasi Skor ]
                    │
                    ▼
     [ Profil & Riwayat Tersimpan ]
```

### B. Arsitektur WebAR Tanpa Instalasi
1. **Model 3D Format GLB (`assets/models/petani_apd.glb`):**
   - Karakter petani berseragam Hazmat/Wearpack kuning K3, masker respirator berfilter ganda, kacamata goggle, sarung tangan nitril biru, sepatu boot karet hitam, dan tangki semprot ransel lengkap dengan nozel semprot.
   - Ukuran sangat ringan (< 50 KB) sehingga waktu muat instan tanpa membebani kuota atau memori smartphone petani.
2. **WebXR & Scene Viewer Engine:**
   - Menggunakan `<model-viewer>` Google WebAR yang otomatis memilih mode terbaik (WebXR di Android Chrome, Quick Look / USDZ fallback di iOS Safari).
   - Akses kamera real-time melalui WebRTC MediaDevices API dengan fallback cerdas.

---

## 📂 5. Struktur Berkas Repositori

```
Agrisafe/
├── assets/
│   ├── images/
│   │   ├── hero_field.svg         # Vektor lanskap sawah & petani
│   │   ├── pesticide_warning.svg  # Vektor botol pestisida & simbol bahaya
│   │   ├── apd_farmer.svg         # Vektor anatomi perlengkapan APD
│   │   ├── trophy.svg             # Vektor piala hasil evaluasi
│   │   └── leaf_logo.svg          # Logo daun AgriSafe AR
│   └── models/
│       └── petani_apd.glb         # Model 3D biner GLTF petani APD low-poly
├── app.js                         # Logika sistem, kamera AR, kuis, canvas angin
├── index.html                     # 8 Layar antarmuka mobile responsif
├── style.css                      # Desain visual modern tema hijau pertanian
├── generate_model.py              # Script pembuatan aset model 3D .glb
├── generate_svgs.py               # Script pembuatan aset ilustrasi vektor .svg
├── proposal_rancang_bangun.html   # Proposal lengkap rancang bangun proyek
├── Rancang_Bangun_Aplikasi_AgriSafe_AR.pdf
└── README.md
```

---

## 🚀 6. Cara Menjalankan & Menguji Aplikasi

### Opsi A: Melalui Browser Langsung
1. Clone repositori ini:
   ```bash
   git clone https://github.com/AraBintang/Agrisafe.git
   cd Agrisafe
   ```
2. Buka berkas `index.html` dengan Google Chrome, Microsoft Edge, atau Safari.

### Opsi B: Akses Web Live di HP (GitHub Pages)
1. Aktifkan GitHub Pages pada menu **Settings > Pages > Deploy from branch `main` / root**.
2. Buka URL:
   ```
   https://arabintang.github.io/Agrisafe/
   ```
3. Buka link tersebut di smartphone untuk mencoba interaksi 3D dan kamera WebAR!

---

*AgriSafe AR &bull; Proyek Kolaborasi Mahasiswa 2026*
