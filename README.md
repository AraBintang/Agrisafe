# 🌿 AgriSafe AR
> **Aplikasi Edukasi Keselamatan Kerja dan Teknik Penyemprotan Pestisida Berbasis WebAR**

[![Platform](https://img.shields.io/badge/Platform-WebAR%20%7C%20PWA-green.svg)](https://github.com/AraBintang/Agrisafe)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Project-Active%20Development-success.svg)](https://github.com/AraBintang/Agrisafe)

---

## 📌 1. Tentang Proyek

**AgriSafe AR** adalah aplikasi web interaktif yang dikembangkan untuk meningkatkan pemahaman keselamatan dan kesehatan kerja (K3) serta teknik penyemprotan pestisida yang aman bagi petani, praktisi pertanian, dan akademisi.

Dengan menggunakan teknologi **WebAR (Web-based Augmented Reality)**, pengguna dapat melihat visualisasi 3D simulasi Alat Pelindung Diri (APD) dan simulasi arah angin **langsung dari browser smartphone (Google Chrome / Safari) tanpa perlu mengunduh atau menginstal aplikasi apa pun dari toko aplikasi.**

---

## 📱 2. 8 Fitur Utama Aplikasi

| No | Modul / Fitur | Deskripsi Fungsi |
|:--:|:---|:---|
| 1 | **Beranda** | Menu navigasi utama bergaya mobile modern dengan akses cepat ke seluruh modul pembelajaran. |
| 2 | **Materi Edukasi** | Penjelasan mendalam mengenai bahaya bahan kimia pestisida, simbol racun, dan prinsip 5 Tepat penyemprotan. |
| 3 | **Simulasi AR** | Visualisasi 3D interaktif model APD petani menggunakan Google Model-Viewer / WebAR langsung di atas meja. |
| 4 | **Simulasi Arah Angin** | Simulator canvas dinamis untuk memahami arah hembusan angin yang aman vs berbahaya saat menyemprot. |
| 5 | **Panduan APD** | Rincian spesifikasi wajib 5 perlengkapan APD: Masker/Respirator, Goggles, Sarung Tangan Nitril, Wearpack, dan Boot. |
| 6 | **Kuis K3** | Uji pemahaman interaktif 5 soal studi kasus keselamatan kerja penyemprotan pestisida di lahan pertanian. |
| 7 | **Hasil Evaluasi** | Penghitungan skor otomatis (skala 0–100), pesan motivasi, serta analisis tingkat kepatuhan keselamatan. |
| 8 | **Profil & Riwayat** | Rekam jejak pembelajaran, penyimpanan riwayat skor kuis, dan data pengguna secara lokal (`LocalStorage`). |

---

## 👥 3. Pembagian Tugas Tim 4 Orang (Sistem & Jurnal / Buku)

Agar pembagian kerja adil dan setiap anggota memiliki kontribusi seimbang, pengembangan dibagi berdasarkan modul web dan bab penulisan laporan ilmiah:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   AGRISAFE AR - TEAM STRUCTURE                         │
├──────────────┬────────────────────────────┬────────────────────────────┤
│ Anggota      │ Tanggung Jawab Web App     │ Tanggung Jawab Jurnal/Buku │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 1      │ Frontend Layout & Edukasi  │ Bab 1 & Bab 2 (Pendahuluan │
│              │ (Menu 1, Menu 2, Menu 5)   │ & Tinjauan Pustaka)        │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 2      │ Core WebAR & Simulasi      │ Bab 3 (Metodologi &        │
│              │ (Menu 3 & Menu 4)          │ Arsitektur Sistem)         │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 3      │ Logika Kuis & Evaluasi     │ Bab 4 (Implementasi Kode & │
│              │ (Menu 6 & Menu 7)          │ Desain Antarmuka)          │
├──────────────┼────────────────────────────┼────────────────────────────┤
│ Orang 4      │ Profil, QA & Testing       │ Bab 5 & Penutup (Pengujian │
│              │ (Menu 8, Storage, Testing) │ Usabilitas SUS & Simpulan) │
└──────────────┴────────────────────────────┴────────────────────────────┘
```

---

## 💻 4. Spesifikasi Perangkat Lunak Minimalis (Hemat Laptop)

Proyek ini dirancang agar dapat dikembangkan pada laptop dengan spesifikasi terbatas (RAM 2–4 GB) tanpa lag:

* **Code Editor:** VS Code / Sublime Text (sangat ringan).
* **Teknologi Frontend:** Pure HTML5, CSS3, Modern JavaScript (Vanilla).
* **WebAR Engine:** Google `<model-viewer>` & AR.js via CDN (tanpa instalasi Node.js/build tools).
* **Aset 3D:** Model 3D format `.glb` low-poly dari Poly Pizza / Sketchfab CC0; optimasi via web browser [gltf.report](https://gltf.report/).
* **Kolaborasi Penulisan:** Google Docs (0% beban laptop, sinkronisasi cloud real-time).
* **Hosting:** GitHub Pages (Gratis & otomatis mendukung protokol HTTPS yang diwajibkan untuk akses kamera WebAR).

---

## 🚀 5. Cara Menjalankan Aplikasi

### Opsi A: Langsung Buka File (Paling Sederhana)
1. Unduh atau clone repository ini:
   ```bash
   git clone https://github.com/AraBintang/Agrisafe.git
   ```
2. Klik dua kali file `index.html` untuk membuka di Google Chrome atau Microsoft Edge.

### Opsi B: Menggunakan Ekstensi Live Server (VS Code)
1. Buka folder proyek di VS Code.
2. Pasang ekstensi **Live Server**.
3. Klik kanan pada `index.html` lalu pilih **"Open with Live Server"**.
4. Buka alamat lokal yang muncul di smartphone yang berada dalam 1 jaringan Wi-Fi.

---

## 🌐 6. Panduan Publikasi ke GitHub Pages (Agar Bisa Dibuka di HP)

1. Masuk ke halaman repository: `https://github.com/AraBintang/Agrisafe`
2. Klik menu **Settings** > **Pages** (di bilah menu sebelah kiri).
3. Pada bagian **Branch**, pilih `master` atau `main`, lalu folder `/ (root)`.
4. Klik **Save**.
5. Tunggu sekitar 1–2 menit, web app akan live di URL:
   ```
   https://arabintang.github.io/Agrisafe/
   ```
6. Buka link tersebut di browser HP dan izinkan akses kamera untuk mencoba WebAR!

---

## 📄 7. Dokumen Proposal & Rancang Bangun

File PDF resmi rencana proyek dan pembagian kerja telah tersedia di dalam repositori ini:
* **[Rancang_Bangun_Aplikasi_AgriSafe_AR.pdf](./Rancang_Bangun_Aplikasi_AgriSafe_AR.pdf)**

---
*Dibuat dengan bangga oleh Tim Mahasiswa AgriSafe AR &bull; 2026*
