# Pembaruan — Mentari Next (Mod)

## v1.2 — Ringkasan Point KAK SISPEMA dan logo baru

### Ringkasan Point KAK SISPEMA (khusus beranda mahasiswa)
- Fitur **Ringkasan Point KAK** hanya muncul di `https://sispema.unpam.ac.id/beranda-mahasiswa`.
- Tombol melayang di pojok kanan bawah membuka popup ringkasan point KAK.
- Menghitung otomatis point **Prestasi, Rekognisi, Bela Negara, dan Kegiatan Ilmiah** yang sudah divalidasi dari data ajuan di SISPEMA.
- Ringkasan per kategori, total keseluruhan, dan predikat (Kurang, Baik, Sangat Baik, Unggul).
- Daftar detail per kategori hanya untuk luaran berstatus "TELAH DIVALIDASI".
- Memakai sesi login SISPEMA milik pengguna sendiri; data tidak dikirim ke pembuat ekstensi.
- Tautan dokumen resmi SK-KAK (SK-KAK.pdf).
- Tombol muat ulang data, tombol "Coba Lagi", dan pesan jelas bila sesi login berakhir.
- Tampilan mengikuti tema terang/gelap dan responsif di layar HP.
- Logika perhitungan diadaptasi dari ekstensi KAK SISPEMA oleh Lukman Muludin.

### Logo dan tampilan
- **Logo ekstensi baru** (MOD NEXT) untuk ikon ekstensi, popup, panel, notifikasi, halaman login, dan README.
- Logo halaman login kini memakai file lokal di dalam ekstensi, tidak lagi mengambil dari URL GitHub.

### Catatan rilis ini
- Versi: `1.2`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.1 — Fitur baru dari Mentari Enhancer, Mentari Assistant, dan Mentari Antigravity Copilot

Rilis ini menambah banyak fitur baru. Semua fitur berjalan lokal di browser. Tidak ada server tambahan dan tidak perlu kunci aktivasi.

### Panel asisten baru
- Panel baru dengan tab **Tugas, Kelas, Notif, Atur**.
- Ada **Buku Panduan** di dalam panel.
- Tema panel: **Otomatis, Gelap, atau Terang**.
- Pencarian tugas dan filter tipe: **Semua, Forum, Kuis, Kuesioner**.
- Pencarian dan filter mata kuliah di tab Kelas.
- Tombol cek pembaruan di tab Atur.

### Tugas dan forum
- Daftar forum, kuis, dan kuesioner yang belum selesai dari semua pertemuan.
- Baca konten topik forum dari panel.
- Balas forum langsung dari panel.
- Salin NIM, salin semua daftar mahasiswa, salin topik forum.
- Tab **Notif**: balasan dosen di forum, filter "Ke Saya" dan "Semua", hapus satu atau semua.

### Asisten AI Gemini
- **Chatbot AI Gemini melayang** di halaman MENTARI. Riwayat chat tersimpan di browser.
- Bantuan jawab kuis dengan AI.
- Saran tanggapan, rangkuman, dan pertanyaan forum dengan AI.
- Pilih model Gemini, termasuk daftar model dari API key sendiri.
- API key disimpan di browser (localStorage), tidak dikirim ke pembuat ekstensi.

### Kuesioner dan presensi
- Auto isi kuesioner MENTARI.
- QuickSurvey untuk survei MyUNPAM/KHS.
- **Panel Auto-Kuesioner KHS MyUNPAM**: banyak preset jawaban dan mode batch untuk beberapa mata kuliah.
- Presensi MyUNPAM dan tautan cepat ke halaman presensi.

### Kelas
- **Bagi kelompok mahasiswa**: acak atau berurutan.
- Salin dan hapus data kelompok.

### Catatan, tampilan, dan lainnya
- **Catatan pribadi per mata kuliah** di halaman mata kuliah.
- **Notifikasi browser**: kabar saat ada balasan dosen baru dan tugas baru.
- **Salin Jadwal**: menyalin jadwal dan tugas yang belum selesai ke clipboard.
- **Haptic feedback** di perangkat sentuh.
- **Auto password login** di halaman login MENTARI dan MyUNPAM.
- Halaman login MENTARI dengan info versi, author, dan tautan sosial.
- Mentari Fox Playground tetap ada.

### Perbaikan
- Nama ekstensi dan tautan GitHub memakai repo ini.
- Deskripsi manifest tetap di bawah 132 karakter.
- Perintah `node build.mjs` membuat paket untuk Chromium dan Firefox.

### Catatan rilis ini
- Versi: `1.1`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.0 — Rilis pertama

- Rilis awal Mentari Next (Mod).
