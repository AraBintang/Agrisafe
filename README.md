# 🌿 AgriSafe AR
> **Aplikasi Edukasi Keselamatan Kerja dan Teknik Penyemprotan Pestisida Berbasis WebAR**

[![Platform](https://img.shields.io/badge/Platform-WebAR%20%7C%20PWA-green.svg)](https://github.com/AraBintang/Agrisafe)
[![Milestone](https://img.shields.io/badge/Milestone-Minggu%204%20(Final)-success.svg)](https://github.com/AraBintang/Agrisafe)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Siap%20Asistensi%20%26%20Production-success.svg)](https://github.com/AraBintang/Agrisafe)

---

## 📌 1. Tentang Proyek

**AgriSafe AR** adalah aplikasi web interaktif (Web App / PWA) yang dirancang untuk meningkatkan kesadaran keselamatan dan kesehatan kerja (K3) serta teknik penyemprotan pestisida yang aman bagi petani, praktisi pertanian, dan akademisi.

Dengan menggunakan teknologi **WebAR (Web-based Augmented Reality)**, pengguna dapat melihat visualisasi model 3D simulasi Alat Pelindung Diri (APD) dan simulasi arah angin **langsung dari browser smartphone (Google Chrome / Safari) tanpa perlu mengunduh atau menginstal aplikasi apa pun dari Google Play Store atau Apple App Store.**

---

## 📱 2. 8 Fitur Antarmuka Aplikasi (Finalisasi Minggu ke-1 s.d. Minggu ke-4)

| No | Modul / Fitur | Deskripsi Implementasi Sistem | Status |
|:--:|:---|:---|:---:|
| 1 | **Beranda** | Menu navigasi utama mobile modern dengan hero art petani di sawah, indikator progres K3, 4 kartu fitur utama, pintasan simulasi arah angin, dan notifikasi keselamatan. | ✅ Selesai |
| 2 | **Materi Edukasi** | 3 Modul interaktif dengan tab navigasi: Bahaya Pestisida, Prinsip 5 Tepat penyemprotan, dan SOP Pengelolaan Limbah Wadah (Metode 3K). | ✅ Selesai |
| 3 | **Simulasi AR (WebAR)** | Integrasi kamera live HP dengan model 3D (`petani_apd.glb`), `<model-viewer>` WebXR/Scene Viewer, hotspot interaktif APD, modal Marker Hiro, putar otomatis, & shutter capture. | ✅ Selesai |
| 4 | **Simulasi Arah Angin** | Simulator interaktif Canvas HiDPI dengan visual petani semprot, animasi kabut partikel semprotan & hembusan angin, dan deteksi kondisi aman vs berbahaya. | ✅ Selesai |
| 5 | **Panduan APD** | Tampilan anatomis APD interaktif dengan 5 kartu spesifikasi standar K3 (NIOSH, ANSI Z87.1, EN 374, Coverall, Boot Karet). | ✅ Selesai |
| 6 | **Kuis Interaktif** | Uji pemahaman 5 soal studi kasus SOP penyemprotan di lapangan dengan progress bar, sorotan jawaban benar/salah, dan penjelasan ilmiah instan. | ✅ Selesai |
| 7 | **Hasil Evaluasi** | Penghitungan skor otomatis skala 0–100, jumlah benar/salah, piala evaluasi, pesan motivasi kepatuhan K3, dan penyimpanan riwayat otomatis. | ✅ Selesai |
| 8 | **Profil & PWA Offline** | Profil dapat diedit langsung di modal Pengaturan, statistik progres belajar, riwayat scan & kuis (`LocalStorage`), serta dukungan offline via Service Worker (`sw.js`). | ✅ Selesai |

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
│ Orang 4      │ Profil, Data, QA & PWA     │ Bab 5 & Pengujian          │
│              │ (Menu 8, Storage, Testing) │ (Black Box, SUS, Simpulan) │
└──────────────┴────────────────────────────┴────────────────────────────┘
```

---

## 📂 4. Struktur Berkas Proyek (Lengkap Minggu ke-4)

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
│       └── petani_apd.glb         # Model 3D biner GLTF petani APD low-poly (~45 KB)
├── docs/
│   └── laporan_akhir_qa.html      # Laporan Bab 1-5, Black Box Testing & Kalkulator SUS
├── app.js                         # Logika SPA, hash routing, kamera AR, kuis, canvas angin
├── index.html                     # 8 Layar antarmuka mobile responsif (PWA Ready)
├── style.css                      # Desain visual modern tema hijau pertanian
├── manifest.json                  # Manifest PWA (installable di HP)
├── sw.js                          # Service Worker untuk caching & mode offline
├── .nojekyll                      # Konfigurasi GitHub Pages
├── presentasi_asistensi.html      # Slide presentasi interaktif untuk asistensi
├── generate_model.py              # Script generator aset model 3D .glb
├── generate_svgs.py               # Script generator aset ilustrasi vektor .svg
├── proposal_rancang_bangun.html   # Proposal rancang bangun proyek
├── Rancang_Bangun_Aplikasi_AgriSafe_AR.pdf
└── README.md
```

---

## 🚀 5. Cara Menjalankan Demo & Asistensi Lokal

### Opsi A: Menggunakan Live Server / Python HTTP Server (Direkomendasikan)
Agar fitur **Service Worker (PWA)** dan **SPA Hash Routing** berjalan optimal saat asistensi:
```bash
python -m http.server 8080
```
Lalu buka di browser:
- **Aplikasi Utama:** `http://localhost:8080/index.html`
- **Slide Presentasi Asistensi:** `http://localhost:8080/presentasi_asistensi.html`
- **Laporan Akhir, Black Box & SUS:** `http://localhost:8080/docs/laporan_akhir_qa.html`

### Opsi B: Publikasi Live via GitHub Pages
Setelah tahap asistensi selesai dan kode di-push ke `main`:
1. Masuk ke **Settings > Pages > Deploy from branch `main` / `(root)`**.
2. Buka `https://arabintang.github.io/Agrisafe/` di smartphone untuk menggunakan WebAR berbasis HTTPS.

---

*AgriSafe AR &bull; Proyek Kolaborasi Mahasiswa 2026*
