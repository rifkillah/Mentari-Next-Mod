<div align="center">
  <img src="assets/icon-128.png" width="200" alt="Logo Mentari Next (Mod) - Mentari Mod untuk MENTARI UNPAM">
  
  # MENTARI NEXT (MOD)
  ### *Mentari Mod untuk MENTARI UNPAM - Manajemen Terpadu Pembelajaran Daring*
  
  [![GitHub stars](https://img.shields.io/github/stars/rifkillah/Mentari-Next-Mod?style=for-the-badge)](https://github.com/rifkillah/Mentari-Next-Mod/stargazers)
  [![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-red?style=for-the-badge)](LICENSE)
</div>

## Tentang MENTARI

**MENTARI** (_Manajemen Terpadu Pembelajaran Daring_) adalah platform pembelajaran digital modern yang dirancang untuk menggantikan [e-learning.unpam.ac.id](https://e-learning.unpam.ac.id). Platform ini menawarkan pengalaman belajar yang lebih intuitif, efisien, dan menyenangkan bagi civitas akademika Universitas Pamulang.

**MENTARI NEXT (MOD)** adalah ekstensi browser **Mentari Mod** untuk platform MENTARI Universitas Pamulang (UNPAM). Ekstensi ini memperkaya MENTARI dengan fitur tambahan untuk memaksimalkan produktivitas dalam pembelajaran daring.

Repo ini hanya berisi paket siap pasang (zip). Kode sumber disimpan privat oleh pemilik.

## ✨ Fitur

- **Panel asisten** dengan tab Tugas, Riwayat, Kelas, Notif, dan Profil, plus tombol Pengaturan dan Buku Panduan di header.
- **Riwayat Forum**: topik dan balasan forum yang kamu kirim, per mata kuliah.
- **Auto-Pilot**: tombol di tab Tugas untuk membuka kuis/kuesioner yang belum selesai satu per satu.
- **Ujian (UTS/UAS)** dan **Dokumen** di baris filter tab Tugas (setelah Kuesioner): **Rekap Tugas Forum (.doc)**, **Rekap Kuis & Evaluasi (.doc)**, dan **Lembar Jawaban UNPAM** siap cetak.
- **Thinking Level AI** dan pilihan model Gemini terbaru.
- **Daftar tugas** forum, kuis, dan kuesioner yang belum selesai dari semua pertemuan, plus tab **Selesai** untuk item yang sudah selesai.
- **Deteksi tenggat** dari teks dan field web: item lewat tenggat ditandai **Ditutup** dan tidak masuk tugas, Auto-Pilot, atau salin jadwal. Balasan forum, kuis, dan kuesioner ikut dikunci.
- **Pengingat tenggat** di tab Notif: H-72 jam, H-24 jam, dan H-3 jam.
- **Hitung mundur UTS/UAS beranimasi** di ringkasan tab Tugas: sisa hari dan `HH:mm:ss` menuju UTS, lalu lanjut ke UAS setelah pekan UTS selesai. Tanggal diambil dari kalender akademik MENTARI dengan Gemini AI.
- **Agenda kalender akademik** dan **semester saat ini (Gasal/Genap)** di ringkasan tab Tugas; klik untuk melihat daftar lengkap agenda tiap tanggal.
- **Peringatan pengguna baru** tanpa Gemini API key: menjelaskan fitur yang tidak bekerja tanpa API key dan pilihan lanjut tanpa API key.
- **Forum**: baca topik, balas langsung dari panel, dan salin topik.
- **Notifikasi** balasan dosen di forum, plus notifikasi browser untuk balasan dosen dan tugas baru. Waktu memakai format `DD/MM/YYYY | HH:mm:ss` WIB.
- **Filter Ditarik** di tab Notif: mendeteksi topik atau balasan forum yang hilang sejak pemeriksaan terakhir, lengkap dengan nama penulis dan perannya.
- **Foto profil MyUNPAM**: foto dari `my.unpam.ac.id` tampil di avatar header MENTARI dan panel Atur.
- **Tab Profil**: kartu data pribadi mahasiswa (foto potret, nama, NIM, kelas, status, program studi, dan lainnya) diambil realtime dari `my.unpam.ac.id/data-pribadi`.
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

## 📸 Tangkapan Layar

Tampilan panel Mentari Next (Mod) dengan data contoh.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/tugas.png" width="300" alt="Tab Tugas"><br>
      <b>Tab Tugas</b><br>
      Hitung mundur UTS/UAS, semester, dan agenda kalender. Ada tombol Auto-Pilot, Salin Jadwal, Presensi, dan Satu Unpam. Daftar tugas dikelompokkan per mata kuliah dan per pertemuan, dengan status Belum, Selesai, atau Ditutup serta tenggat waktu.
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/kelas.png" width="300" alt="Tab Kelas"><br>
      <b>Tab Kelas</b><br>
      Daftar mahasiswa per mata kuliah. Cari nama atau NIM, bagi kelompok secara acak atau berurutan, dan salin daftar mahasiswa ke clipboard.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/notif.png" width="300" alt="Tab Notif"><br>
      <b>Tab Notif</b><br>
      Pemberitahuan balasan dosen dan tugas baru. Filter Ke Saya, Ditarik, atau Semua. Tombol Periksa Sekarang mengambil data terbaru, dan Hapus Semua membersihkan daftar.
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/profil.png" width="300" alt="Tab Profil"><br>
      <b>Tab Profil</b><br>
      Data pribadi mahasiswa dari my.unpam.ac.id/data-pribadi: foto, nama, NIM, kelas, status, program studi, dan data lainnya. Tombol Perbarui mengambil data terbaru, dan tombol Buka membuka halaman sumber.
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="assets/screenshots/atur.png" width="300" alt="Pengaturan"><br>
      <b>Pengaturan</b><br>
      Dibuka lewat ikon gerigi di header panel. Atur tema, AI Chatbot, Auto Finish Quiz, notifikasi browser, jenis tugas yang dideteksi, model Gemini, thinking level AI, dan API key.
    </td>
  </tr>
</table>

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

> [!IMPORTANT]
> **Zip dilindungi password.** Password: `MentariMod2026`
>
> Zip memakai enkripsi AES-256. Gunakan **7-Zip** atau **WinRAR** untuk mengekstrak.
> Windows Explorer bawaan belum tentu bisa membuka zip AES.

## ⚡ Cara Instalasi Cepat (Microsoft Edge Add-ons)

Ekstensi ini tersedia resmi di Microsoft Edge Add-ons. Cara ini paling mudah
dan langsung terpasang tanpa zip atau mode pengembang.

<p align="center">
  <a href="https://microsoftedge.microsoft.com/addons/detail/mentari-next-mod/oknpcehiacafclfklgdighliakmkfncc?hl=id">
    <img src="https://img.shields.io/badge/⬇%20Microsoft%20Edge%20Add--ons-Pasang%20Resmi-0078D7?style=for-the-badge&logo=microsoftedge&logoColor=white"/>
  </a>
</p>

1. Buka [Mentari Next (Mod) di Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/mentari-next-mod/oknpcehiacafclfklgdighliakmkfncc?hl=id).
2. Klik **Dapatkan** (Get).
3. Klik **Tambahkan ekstensi** (Add extension) pada dialog konfirmasi.
4. Buka atau muat ulang halaman MENTARI.

> [!NOTE]
> Saat ini rilis resmi di toko hanya tersedia di Microsoft Edge Add-ons.
> Untuk Chrome, Brave, Opera, Vivaldi, Firefox, dan Mises, pakai cara instalasi lokal di bawah.

## Cara Instalasi (Ekstensi Lokal)

Ekstensi ini berjalan langsung dari folder lokal di banyak browser
(Chrome, Edge, Brave, Opera, Vivaldi, Firefox, dan Mises).

1. Unduh zip sesuai browser Anda.
2. Ekstrak zip dengan 7-Zip/WinRAR memakai password di atas.
3. Pasang foldernya sesuai langkah di bawah.

### Chrome, Edge, Brave, Opera, Vivaldi (desktop)

```
1. Buka chrome://extensions/ (Edge: edge://extensions/, Opera: opera://extensions/)
2. Aktifkan "Developer mode" / "Mode Pengembang"
3. Klik "Load unpacked" / "Muat yang belum dikemas"
4. Pilih folder dist/chromium (build lokal) atau folder hasil ekstrak zip (unduhan)
```

### Firefox (desktop)

```
1. Buka about:debugging#/runtime/this-firefox
2. Klik "Load Temporary Add-on..."
3. Pilih file manifest.json di folder dist/firefox atau folder hasil ekstrak zip
```

Catatan: add-on hasil muat sementara hilang saat Firefox ditutup.
Untuk pemakaian permanen di Firefox Developer Edition/Nightly/ESR,
set `xpinstall.signatures.required` ke `false` di about:config,
lalu pasang `manifest.json` (dari folder dist/firefox atau folder hasil ekstrak zip) lewat about:addons.

### Mises Browser (iOS/Android)

Mises membutuhkan file zip biasa. Ekstrak zip berpassword dulu dengan
7-Zip/WinRAR, lalu kompres ulang folder hasil ekstrak menjadi zip baru
tanpa password, kemudian:

```
1. Download Mises Browser (AppStore/PlayStore)
2. Buka Mises Browser di perangkat Anda
3. Ketuk menu (tiga titik) di pojok kanan atas
4. Pilih "Extensions"
5. Aktifkan "Developer Mode"
6. Klik "+ (from .zip/.crx/.user.js)"
7. Pilih file zip (dist/Mentari-Next-Mod-chromium.zip hasil build, atau zip baru hasil kompres ulang)
8. Refresh halaman MENTARI
```

## FAQ

> [!IMPORTANT]
> **Apakah Extension ini aman?**
> Ya, extension ini hanya membantu mahasiswa untuk melacak forum diskusi yang sedang berjalan tanpa mencarinya satu-persatu dan mempermudah penggunaan mentari dengan berbagai shortcut

**Apa itu Mentari Next (Mod)?**
Mentari Next (Mod), sering disebut Mentari Mod, adalah ekstensi browser untuk MENTARI UNPAM. Fiturnya antara lain panel tugas, asisten AI Gemini, auto-pilot kuis, hitung mundur UTS/UAS, kalender akademik, presensi MyUNPAM, dan tab Profil.

**Di browser apa saja Mentari Next (Mod) bisa dipasang?**
Chrome, Edge, Brave, Opera, Vivaldi, Mises, dan Firefox (desktop dan Android).

**Apakah Mentari Next (Mod) gratis?**
Ya. Mentari Next (Mod) gratis dipasang dan dipakai untuk keperluan pribadi.

**Di mana kode sumbernya?**
Kode sumber disimpan privat oleh pemilik. Repo ini hanya berisi paket siap pasang.

## 📄 Lisensi

Proyek ini **bukan** open source. Seluruh kode dan aset adalah milik
**Rifkillah Muliya Al-faris** dan dilindungi hak cipta (All Rights Reserved).

Anda boleh mengunduh dan memasang ekstensi ini untuk pemakaian pribadi.
Anda **tidak boleh** menyalin, mengubah, membagikan ulang, menjual, membuat klon,
atau memakai kode ini untuk melatih AI tanpa izin tertulis dari pemilik.

Baca [LICENSE](LICENSE) untuk aturan lengkap.

> [!WARNING]
> Repo ini publik, jadi siapa pun bisa melihat dan mengunduh paketnya.
> Itu tidak memberi izin untuk menyalin, membongkar, atau memakainya untuk
> karya lain. Jika ada yang melanggar, pemilik dapat mengirim permintaan
> takedown ke GitHub.

---

<div align="center">
  <p>Dibuat dengan ❤️ untuk mahasiswa UNPAM</p>

[![GitHub](https://img.shields.io/badge/Follow-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/rifkillah)
[![Instagram](https://img.shields.io/badge/Follow-Instagram-E4405F?style=for-the-badge&logo=instagram)](https://www.instagram.com/rifklh.faris_/)

  <p>© 2026 <a href="https://github.com/rifkillah">Rifkillah Muliya Al-faris</a>. All Rights Reserved.</p>
</div>
