<div align="center">
  <img src="src/assets/icon-128.png" width="200" alt="MENTARI Logo">
  
  # MENTARI NEXT (MOD)
  ### *Manajemen Terpadu Pembelajaran Daring*
  
  [![GitHub issues](https://img.shields.io/github/issues/rifkillah/Mentari-Next-Mod?color=green&style=for-the-badge)](https://github.com/rifkillah/Mentari-Next-Mod/issues)
  [![GitHub stars](https://img.shields.io/github/stars/rifkillah/Mentari-Next-Mod?style=for-the-badge)](https://github.com/rifkillah/Mentari-Next-Mod/stargazers)
  [![GitHub license](https://img.shields.io/github/license/rifkillah/Mentari-Next-Mod?style=for-the-badge)](https://github.com/rifkillah/Mentari-Next-Mod)
</div>

## Tentang MENTARI

**MENTARI** (_Manajemen Terpadu Pembelajaran Daring_) adalah platform pembelajaran digital modern yang dirancang untuk menggantikan [e-learning.unpam.ac.id](https://e-learning.unpam.ac.id). Platform ini menawarkan pengalaman belajar yang lebih intuitif, efisien, dan menyenangkan bagi civitas akademika Universitas Pamulang.

**MENTARI NEXT (MOD)** hadir sebagai ekstensi browser yang memperkaya platform ini dengan berbagai fitur tambahan untuk memaksimalkan produktivitas dalam pembelajaran daring.

<div align="center">
  <img width="1920" height="887" alt="{9292697D-E7C6-449D-839F-CCAC2C95D736}" src="https://github.com/user-attachments/assets/44c82042-ae47-447c-aef1-ab86b9926409" />
</div>

## ✨ Fitur

- **Panel asisten** dengan tab Tugas, Riwayat, Kelas, Notif, dan Atur, plus Buku Panduan.
- **Riwayat Forum**: topik dan balasan forum yang kamu kirim, per mata kuliah.
- **Auto-Pilot**: tombol di tab Tugas untuk membuka kuis/kuesioner yang belum selesai satu per satu.
- **Ujian (UTS/UAS)** dan **Dokumen** di baris filter tab Tugas (setelah Kuesioner): **Rekap Tugas Forum (.doc)**, **Rekap Kuis & Evaluasi (.doc)**, dan **Lembar Jawaban UNPAM** siap cetak.
- **Thinking Level AI** dan pilihan model Gemini terbaru.
- **Daftar tugas** forum, kuis, dan kuesioner yang belum selesai dari semua pertemuan, plus tab **Selesai** untuk item yang sudah selesai.
- **Deteksi tenggat** dari teks dan field web: item lewat tenggat ditandai **Ditutup** dan tidak masuk tugas, Auto-Pilot, atau salin jadwal. Balasan forum, kuis, dan kuesioner ikut dikunci.
- **Pengingat tenggat** di tab Notif: H-72 jam, H-24 jam, dan H-3 jam.
- **Forum**: baca topik, balas langsung dari panel, dan salin topik.
- **Notifikasi** balasan dosen di forum, plus notifikasi browser untuk balasan dosen dan tugas baru. Waktu memakai format `DD/MM/YYYY | HH:mm:ss` WIB.
- **Filter Ditarik** di tab Notif: mendeteksi topik atau balasan forum yang hilang sejak pemeriksaan terakhir, lengkap dengan nama penulis dan perannya.
- **Foto profil MyUNPAM**: foto dari `my.unpam.ac.id` tampil di avatar header MENTARI dan panel Atur.
- **Salin jadwal & tugas** yang belum selesai ke clipboard (tombol Salin Jadwal).
- **Asisten AI Gemini**: bantu jawab kuis, saran tanggapan forum, dan chatbot AI melayang.
- **Kuesioner cepat** di MENTARI dan MyUNPAM/KHS, auto isi kuesioner, auto selesai kuis.
- **Presensi MyUNPAM** dan ringkasannya.
- **Tombol Satu Unpam** di samping Presensi pada tab Tugas, plus bypass halaman **Konfirmasi Redirect** SATU UNPAM untuk MyUNPAM.
- **Ringkasan Point KAK SISPEMA** di halaman `https://sispema.unpam.ac.id/beranda-mahasiswa`: hitung otomatis point Prestasi, Rekognisi, Bela Negara, dan Kegiatan Ilmiah yang sudah divalidasi, lengkap dengan predikat dan tautan SK-KAK.
- **Bagi kelompok mahasiswa** per mata kuliah (acak atau berurutan), pencarian nama/NIM, dan salin daftar mahasiswa.
- **Catatan pribadi** per mata kuliah.
- **Tema** terang, gelap, atau otomatis; haptic feedback di perangkat sentuh.
- **Auto password** di halaman login MENTARI/MyUNPAM.
- **Mentari Fox Playground** di halaman utama.

## 📦 Download

<p align="center">
   <a href="https://github.com/rifkillah/Mentari-Next-Mod/raw/main/dist/Mentari-Next-Mod-chromium.zip">
    <img src="https://img.shields.io/badge/⬇%20Chromium-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20Opera%20%7C%20Mises-00C853?style=for-the-badge&logo=github&logoColor=white"/>
  </a>
  <br/>
  <a href="https://github.com/rifkillah/Mentari-Next-Mod/raw/main/dist/Mentari-Next-Mod-firefox.zip">
    <img src="https://img.shields.io/badge/⬇%20Firefox-Desktop%20%26%20Android-FF7139?style=for-the-badge&logo=firefox&logoColor=white"/>
  </a>
</p>

## Cara Instalasi (Ekstensi Lokal)

Ekstensi ini berjalan langsung dari folder lokal di banyak browser
(Chrome, Edge, Brave, Opera, Vivaldi, Firefox, dan Mises).

### Bangun paket

```
node build.mjs
```

Perintah ini membuat:

- `dist/chromium/` — untuk Chrome, Edge, Brave, Opera, Vivaldi, Mises
- `dist/firefox/` — untuk Firefox desktop dan Firefox Android
- `dist/Mentari-Next-Mod-chromium.zip` dan `dist/Mentari-Next-Mod-firefox.zip`

### Chrome, Edge, Brave, Opera, Vivaldi (desktop)

```
1. Buka chrome://extensions/ (Edge: edge://extensions/, Opera: opera://extensions/)
2. Aktifkan "Developer mode" / "Mode Pengembang"
3. Klik "Load unpacked" / "Muat yang belum dikemas"
4. Pilih folder dist/chromium (atau ekstrak Mentari-Next-Mod-chromium.zip, lalu pilih foldernya)
```

### Firefox (desktop)

```
1. Buka about:debugging#/runtime/this-firefox
2. Klik "Load Temporary Add-on..."
3. Pilih file dist/firefox/manifest.json (atau manifest.json di dalam Mentari-Next-Mod-firefox.zip)
```

Catatan: add-on hasil muat sementara hilang saat Firefox ditutup.
Untuk pemakaian permanen di Firefox Developer Edition/Nightly/ESR,
set `xpinstall.signatures.required` ke `false` di about:config,
lalu pasang `dist/Mentari-Next-Mod-firefox.zip` lewat about:addons.

### Mises Browser (iOS/Android)

```
1. Download Mises Browser (AppStore/PlayStore)
2. Buka Mises Browser di perangkat Anda
3. Ketuk menu (tiga titik) di pojok kanan atas
4. Pilih "Extensions"
5. Aktifkan "Developer Mode"
6. Klik "+ (from .zip/.crx/.user.js)"
7. Pilih file dist/Mentari-Next-Mod-chromium.zip
8. Refresh halaman MENTARI
```

## FAQ

> [!IMPORTANT]
> **Apakah Extension ini aman?**
> Ya, extension ini hanya membantu mahasiswa untuk melacak forum diskusi yang sedang berjalan tanpa mencarinya satu-persatu dan mempermudah penggunaan mentari dengan berbagai shortcut

## 📄 Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE) - lihat file LICENSE untuk detail lebih lanjut.

---

<div align="center">
  <p>Dibuat dengan ❤️ untuk mahasiswa UNPAM</p>

[![GitHub](https://img.shields.io/badge/Follow-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/rifkillah)
[![Instagram](https://img.shields.io/badge/Follow-Instagram-E4405F?style=for-the-badge&logo=instagram)](https://www.instagram.com/rifklh.faris_/)

  <p>© 2025 <a href="https://github.com/rifkillah">Rifkillah Muliya Al-faris</a>. All Rights Reserved.</p>
</div>
