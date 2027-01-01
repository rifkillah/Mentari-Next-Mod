# Pembaruan — Mentari Next (Mod)

## v2.22 — Catatan Pribadi hanya di halaman topik

### Perbaikan
- Kotak **Catatan Pribadi untuk Mata Kuliah Ini** sekarang hanya muncul di halaman topik diskusi (`/forum/<id>/topics/<id>`).
- Di halaman mata kuliah dan halaman daftar forum, kotak itu tidak lagi ditampilkan.

### Catatan rilis ini
- Versi: `2.22`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.21 — Cari Balasan hanya di halaman topik

### Perbaikan
- Kotak **Cari Balasan di Diskusi Ini** sekarang hanya muncul di halaman topik diskusi (`/forum/<id>/topics/<id>`).
- Di halaman daftar forum, kotak itu tidak lagi ditampilkan karena halaman itu bukan halaman topik.

### Catatan rilis ini
- Versi: `2.21`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.20 — Dua kotak kustom ikut tema

### Perbaikan
- Kotak **Cari Balasan di Diskusi Ini** dan **Catatan Pribadi untuk Mata Kuliah Ini** sekarang menyesuaikan warna dengan tema yang sedang aktif: tema terang, tema gelap, maupun semua tema wallpaper ASCII.
- Warna latar, garis tepi, teks, kotak input, dan area catatan mengikuti warna tema, jadi tidak lagi hitam tetap dan tetap terbaca di semua tema.

### Catatan rilis ini
- Versi: `2.20`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.19 — Sakelar on/off Cari Balasan Forum di Pengaturan

### Fitur Baru
- Di **Pengaturan** bagian **Tampilan & Fitur Bantuan** sekarang ada sakelar **Cari Balasan Forum**.
- Jika dimatikan, kotak pencarian balasan tidak ditampilkan di halaman forum dan semua balasan tampil normal kembali.
- Jika dinyalakan lagi, kotak pencarian langsung muncul kembali tanpa perlu memuat ulang halaman.

### Catatan rilis ini
- Versi: `2.19`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.18 — Posisi kotak cari balasan diperbaiki di situs asli

### Perbaikan
- Kotak **Cari Balasan di Diskusi Ini** sekarang tampil penuh selebar daftar balasan di atas postingan pertama, tidak lagi menghimpit postingan atau berada di luar daftar saat halaman baru dimuat.
- Kotak menempel di bawah header forum saat halaman di-scroll, mengikuti posisi bar atas situs yang bisa sembunyi.
- Jumlah balasan diperbarui otomatis setelah semua balasan selesai dimuat.

### Catatan rilis ini
- Versi: `2.18`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.17 — Pencarian balasan di forum diskusi

### Fitur Baru
- Di halaman forum diskusi sekarang ada kotak **Cari Balasan di Diskusi Ini**.
- Ketik kata atau nama penulis untuk menyaring balasan yang cocok, tanpa perlu scroll jauh.
- Kata yang dicari disorot, dan tombol panah atas/bawah (atau Enter / Shift+Enter) melompat ke hasil berikutnya atau sebelumnya.
- Tombol **Hapus** mengembalikan semua balasan seperti semula.

### Catatan rilis ini
- Versi: `2.17`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.16 — Dukungan kunci API Gemini format baru (AQ.)

### Perbaikan
- Kunci API Gemini baru dari Google AI Studio (format `AQ.`) sekarang diterima. Sebelumnya kunci ditolak karena hanya menerima awalan lama.
- Semua permintaan ke Gemini kini mengirim kunci lewat header `x-goog-api-key`, bukan di URL. Format `AQ.` hanya bekerja dengan cara ini.
- Spasi dan karakter tak terlihat yang ikut tersalin dari kunci API dibersihkan otomatis.
- Teks validasi dan placeholder tidak lagi menyebut awalan kunci lama.

### Catatan rilis ini
- Versi: `2.16`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.15 — Paket khusus Microsoft Edge dan perbaikan validasi

### Paket Edge
- Ditambahkan paket `Mentari-Next-Mod-edge.zip` (obfuscated, tanpa password) khusus diunggah ke Microsoft Edge Add-ons.
- Paket Edge hanya tersedia di rilis repo sumber privat, tidak masuk ke repo publik.
- Referensi file `src/content/ascii-wallpapers.js` yang sudah tidak ada dihapus dari manifest dan pemuat script, sehingga validasi paket Edge lolos.

### Catatan rilis ini
- Versi: `2.15`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.14 — Perlindungan build publik ditingkatkan

### Build Publik
- Obfuscation JavaScript diperkuat ke level tertinggi: control flow flattening penuh, dead code lebih banyak, transformasi pemanggilan string array penuh, indeks string array heksadesimal, pemecahan string lebih rapat, dan pemeriksaan debug lebih sering.
- Build publik tetap memakai enkripsi string RC4, self-defending, anti-debug, transformasi kunci objek, dan penyamaran nama identifier.
- Build privat di repo sumber tetap polos dan hanya dipakai untuk pengembangan.

### Catatan rilis ini
- Versi: `2.14`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.13 — Materi offline bisa dibuka tanpa internet

### Mode Offline
- Saat internet mati dan halaman MENTARI gagal dibuka, ekstensi otomatis membuka halaman **Materi Offline** berisi mata kuliah, materi, dan forum yang sudah tersimpan.
- Tombol **Materi Offline** ditambahkan di popup ekstensi untuk membuka halaman itu kapan saja.
- Di halaman Materi Offline ada pencarian, daftar pertemuan, topik dan balasan forum, serta info balasan tertunda.
- Data offline disalin ke penyimpanan ekstensi setiap kali data tersimpan di halaman MENTARI.

### Catatan rilis ini
- Versi: `2.13`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.12 — Kata "ASCII" dihapus dari panel tema

### Panel Pengaturan
- Judul "Tema Wallpaper ASCII" menjadi "Tema Wallpaper".
- Deskripsi tidak lagi menyebut "ASCII".

### Catatan rilis ini
- Versi: `2.12`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.11 — Teks kredit di panel tema dihapus

### Panel Pengaturan
- Teks "Wallpaper ASCII oleh erlttt0/antigravity-ascii-wallpapers (MIT)" di bagian bawah daftar tema dihapus.

### Catatan rilis ini
- Versi: `2.11`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.10 — Efek hover biru dihapus, kotak tetap ikut tema

### Efek latar saat kursor di atas kartu
- Latar biru yang muncul di belakang kartu saat kursor memilih kartu sekarang dihilangkan.
- Sebagai gantinya, kartu menampilkan garis tipis warna aksen tema saat disentuh kursor.
- Kotak tengah tetap semi-transparan dengan efek blur sesuai tema.

### Perbaikan tema lain
- Kotak berwarna (misalnya biru) dan kotak putih transparan sekarang ikut diwarnai sesuai tema, bukan dibiarkan memakai warna halaman.
- Saat halaman digulir, tema dipasang ulang sehingga warna tidak tertinggal.
- Saat memilih **Nonaktif**, semua efek asli halaman kembali seperti semula.

### Catatan rilis ini
- Versi: `2.10`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.9 — Warna kotak tidak lagi tertimpa warna bawaan halaman

### Kotak mengikuti tema
- Aturan tema pada kotak kustom sekarang memakai selektor yang lebih kuat dan juga menulis gaya penting langsung ke elemen.
- Jika halaman mengganti gaya elemen secara otomatis, perubahan itu terdeteksi lalu tema dipasang ulang.
- Kotak tidak lagi berubah menjadi biru atau warna bawaan halaman; warnanya mengikuti tema yang dipilih.
- Saat memilih **Nonaktif**, semua gaya dikembalikan seperti semula.

### Catatan rilis ini
- Versi: `2.9`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.8 — Perbaikan kotak yang kembali gelap setelah halaman diperbarui

### Kotak tetap bertema
- Penanda tema pada kotak kustom sekarang memakai atribut dan aturan CSS `!important`, jadi tidak hilang walaupun halaman memperbarui gaya elemen secara otomatis.
- Teks yang sebelumnya menjadi gelap di atas kotak gelap sekarang ikut diperbaiki dengan cara yang sama.
- Saat memilih **Nonaktif**, semua penanda dihapus dan tampilan kembali seperti semula.

### Catatan rilis ini
- Versi: `2.8`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.7 — Kontras teks dan kotak kustom ikut tema

### Teks dan ikon selalu jelas
- Teks atau ikon yang warnanya menyatu dengan latar (misalnya tulisan putih di tema terang atau tulisan hitam di tema gelap) otomatis diganti ke warna teks tema.
- Warna teks asli yang masih kontras (misalnya judul biru) tetap dipertahankan.
- Warna placeholder dan isi kolom input juga mengikuti tema.

### Kotak yang belum bertema
- Kotak atau kartu berlatar gelap/terang yang tidak memakai kelas MUI standar (kartu kustom, header, sidebar, dan pembungkus halaman) sekarang ikut diberi latar semi-transparan sesuai tema.
- Pembungkus halaman berlatar penuh dibuat transparan agar wallpaper terlihat.
- Saat memilih **Nonaktif**, warna dan gaya asli halaman dikembalikan seperti semula.

### Catatan rilis ini
- Versi: `2.7`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.6 — Kotak dan kartu menyesuaikan tema wallpaper ASCII

### Tampilan kotak mengikuti tema
- Kotak gelap di dashboard dan halaman lain (kartu, panel, bilah atas, sidebar, menu, dialog, kolom input) sekarang memakai warna panel/kartu dari tema yang dipilih, dengan latar semi-transparan, efek blur, serta warna teks, garis tepi, dan tombol yang serasi.
- Tema terang memakai kotak terang dengan teks gelap; tema gelap memakai kotak gelap dengan teks terang. Contoh: Aurora menjadi biru tua tembus pandang, Emerald Matrix menjadi hijau tua tembus pandang.
- Saat tema dimatikan (Nonaktif), tampilan kotak kembali seperti semula.

### Catatan rilis ini
- Versi: `2.6`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.5 — Tema Wallpaper ASCII di seluruh halaman MENTARI

### Menu Tema Wallpaper ASCII
- Di Pengaturan ada bagian **Tema Wallpaper ASCII** berisi semua 109 tema dari repo `erlttt0/antigravity-ascii-wallpapers` (Cloud Drift, Aurora, Koi Pond, Sakura, Emerald Matrix, dan lain-lain).
- Pilihan **Nonaktif** untuk mematikan wallpaper. Ada kolom cari untuk menyaring nama tema.
- Wallpaper animasi tampil sebagai latar seluruh halaman `mentari.unpam.ac.id` sampai akar (halaman awal, mata kuliah, forum, dan halaman lain), dengan latar `html`/`body`/root dibuat transparan agar wallpaper terlihat.
- Pilihan tema tersimpan di `localStorage` (`mentari_ascii_theme`) dan diterapkan lagi saat halaman dimuat.
- Kredit: wallpaper ASCII oleh `erlttt0/antigravity-ascii-wallpapers` (lisensi MIT, Copyright (c) 2026 Mix4o445). Kode skennya disatukan di `token.js` (blok `KEEP_PLAIN`) supaya selalu dimuat tanpa file terpisah, dan blok itu tidak di-obfuscate pada build publik.

### Catatan rilis ini
- Versi: `2.5`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.4 — Modul offline disatukan ke skrip utama

### Perbaikan "Modul offline belum siap"
- Kode modul offline sekarang disatukan di `token.js`, jadi tidak bergantung pada file `offline.js` yang terpisah.
- Sakelar dan tombol **Sinkronkan Sekarang** tetap berfungsi walaupun `offline.js` gagal dimuat.
- Status di Pengaturan tidak lagi tertahan di tulisan "Memuat status offline...".

### Catatan rilis ini
- Versi: `2.4`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.3 — Mode offline otomatis tanpa tab Offline

### Tab Offline dihapus
- Tab **Offline** di panel dihapus. Data offline sekarang dipakai langsung di tab **Tugas**, tanpa menu terpisah.
- Semua mata kuliah dan isi pertemuan (forum, post, reply, tugas, kuis, kuesioner, materi) tetap tampil dari cache saat internet lambat, server tidak merespons, atau muncul verifikasi Cloudflare.

### Perbaikan sakelar on/off
- Sakelar **Simpan Materi & Forum Offline** di Pengaturan sekarang tersimpan di `localStorage` dan tidak mati lagi saat halaman di-refresh.
- Status on/off dibaca langsung dari `localStorage`, jadi tetap benar walaupun modul offline belum selesai dimuat.
- Modul offline dimuat ulang otomatis bila belum tersedia.

### Cadangan data offline
- Jika pengambilan data mata kuliah gagal, ekstensi memakai data tersimpan di cache offline.
- Jika detail salah satu mata kuliah gagal dimuat, ekstensi memakai detail terakhir yang tersimpan.

### Catatan rilis ini
- Versi: `2.3`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.2 — Mode Offline: semua mata kuliah, post, dan reply forum

### Tab Offline
- Tab baru **Offline** di panel untuk membuka semua mata kuliah beserta isi setiap pertemuan tanpa internet.
- Setiap mata kuliah menampilkan pertemuan dan itemnya: forum (topik, post, dan reply), tugas, kuis, kuesioner, serta materi beserta tautan atau lampirannya.
- Ada pencarian untuk menyaring mata kuliah, pertemuan, dan topik forum.
- Data disimpan di IndexedDB browser (cadangan di `localStorage` bila tidak tersedia), jadi tidak hilang saat tab ditutup.

### Sinkronisasi dan antrean offline
- Tombol **Sinkronkan Sekarang** menyimpan data mata kuliah dan forum terbaru saat online.
- Saat jaringan putus, balasan forum yang dikirim disimpan dulu di antrean offline.
- Saat online kembali, ekstensi otomatis mengirim balasan pending, lalu menyegarkan data mata kuliah dan forum.
- Tab Tugas juga memakai cache offline sebagai cadangan bila pengambilan forum gagal.

### Pengaturan
- Sakelar **Simpan Materi & Forum Offline** di Pengaturan untuk mengaktifkan atau menonaktifkan fitur ini.
- Status menampilkan jumlah mata kuliah tersimpan, waktu sinkron terakhir, dan jumlah balasan yang menunggu dikirim.

### Catatan rilis ini
- Versi: `2.2`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.1 — Pengaturan pindah ke header panel

### Panel utama
- Kartu profil di tab Atur dihapus, karena menu Profil sudah punya tab sendiri.
- Tombol **Atur** dipindah dari bar tab ke header panel: ikon gerigi di antara ikon tanda tanya dan ikon perbarui.
- Klik ikon gerigi untuk membuka pengaturan; klik lagi untuk kembali ke tab sebelumnya.
- Bar tab sekarang berisi 5 tab: Tugas, Riwayat, Kelas, Notif, dan Profil.
- Nama penulis di footer panel ditulis lengkap: **Rifkillah Muliya Al-faris**.

### Catatan rilis ini
- Versi: `2.1`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v2.0 — Tab Profil dan data pribadi MyUNPAM

### Tab Profil
- Tab **Profil** baru di panel, di antara **Notif** dan **Atur**.
- Kartu data pribadi menampilkan foto potret di kiri, lalu nama, NIM, kelas, status, dan program studi di kanan.
- Di bawahnya ada 8 baris data: **Awal Kuliah**, **NIM**, **Nama**, **Tanggal Lahir**, **Program Studi**, **Prog. Perkuliahan**, **Kelas**, dan **Status Mahasiswa**.
- Data diambil realtime dari `https://my.unpam.ac.id/data-pribadi` (API `biodata/mahasiswa` dan `biodata/mahasiswa/foto`) memakai sesi login MyUNPAM milik pengguna sendiri.
- Tombol **Perbarui** mengambil data terbaru, dan tombol **Buka Data Pribadi** membuka halaman `my.unpam.ac.id/data-pribadi`.
- Selama data belum ada, panel menampilkan petunjuk untuk membuka dan login di `my.unpam.ac.id`.
- Bila sesi MyUNPAM berakhir, panel menampilkan pesan untuk login ulang.

### Sinkronisasi data MyUNPAM
- Content script di `my.unpam.ac.id` menangkap token sesi dari `localStorage` dan request halaman, lalu menyimpan data pribadi dan foto ke `chrome.storage.local`.
- Panel MENTARI menerima salinan data lewat `localStorage` dan event, sehingga data tetap tersedia saat tab Profil dibuka.
- Tab navigasi dirapatkan agar 6 tab muat rapi.

### Catatan rilis ini
- Versi: `2.0`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.9 — Hitung mundur UTS/UAS, agenda kalender akademik, dan ringkasan beranimasi

### Ringkasan akademik beranimasi
- Ringkasan tab Tugas sekarang punya animasi: ikon jam dengan cincin berputar dan denyut halus saat hitung mundur berjalan.
- Angka hari memakai warna gradien, jam dan menit berganti tiap detik, dan detik berkedip oranye tanpa mereset animasi lain.
- Kilau cahaya bergerak di bilah ringkasan, badge semester dan titik agenda berdenyut, serta label bernapas saat data sedang dimuat.
- Ringkasan bereaksi halus saat disorot dan difokus. Semua animasi berhenti otomatis bila pengguna mengaktifkan pengurangan gerak (`prefers-reduced-motion`).

### Hitung mundur dan agenda kalender akademik
- Teks jumlah pertemuan menunggu di kiri ringkasan tab Tugas diganti menjadi hitung mundur **UTS**, lalu otomatis lanjut ke **UAS** setelah pekan UTS selesai. Format sisa waktu: jumlah hari dan `HH:mm:ss`.
- Tanggal UTS/UAS dan seluruh agenda diambil dari gambar kalender akademik di `KALENDER-AKADEMIK-<kode semester>` bagian `KALENDER_AKADEMIK`, lalu dibaca dengan **Gemini AI** dan disimpan di cache.
- Ringkasan juga menampilkan semester saat ini (diambil dari `my.unpam.ac.id/beranda`) beserta **Gasal/Genap** dan tahun akademik, serta agenda kalender untuk hari ini atau agenda berikutnya.
- Klik ringkasan membuka daftar lengkap agenda kalender akademik (tanggal, judul, dan keterangan tiap kegiatan), termasuk UTS dan UAS. Ada tombol **Perbarui** untuk memproses ulang gambar kalender.

### Peringatan API key
- Pengguna baru yang belum punya Gemini API key mendapat popup peringatan yang menjelaskan fitur yang tidak bekerja tanpa API key (Asisten AI Gemini, Auto-Pilot/Quiz Helper, dan hitung mundur/agenda kalender). Popup punya pilihan **Lanjut tanpa API key** dan tidak muncul terus setelah ditutup.

### Catatan rilis ini
- Versi: `1.9`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.8 — Bypass Konfirmasi Redirect SSO, tombol Satu Unpam, dan perapian panel

### Bypass Konfirmasi Redirect SSO
- Tombol **Presensi** dan tautan MyUNPAM tidak berhenti di halaman **Konfirmasi Redirect** SATU UNPAM. Saat halaman konfirmasi muncul untuk domain `my.unpam.ac.id`, ekstensi langsung menuju endpoint redirect MyUNPAM. Berlaku di `satu.unpam.ac.id` dan `satu.sasmitagroup.org`.
- Halaman konfirmasi untuk domain lain tetap tampil seperti biasa.

### Menu Satu Unpam dan perapian panel
- Tambah tombol **Satu Unpam** di samping **Presensi** pada tab Tugas. Tombol membuka `https://satu.sasmitagroup.org/` di tab baru.
- Rapikan tombol **Auto-Pilot**, **Salin Jadwal**, **Presensi**, dan **Satu Unpam** di tab Tugas agar menempel ke kanan dan baris keduanya rata kanan.
- Perbaiki label versi di panel, popup, halaman login, panduan, Presensi, dan QuickSurvey agar memakai versi rilis terbaru (`v1.8`).

## v1.7 — Deteksi tenggat, pantau postingan ditarik, dan perbaikan sinkronisasi

### Perbaikan sinkronisasi MENTARI
- Kuesioner hanya tampil di pertemuan yang benar-benar punya kuesioner di web (hapus kuesioner palsu di tiap pertemuan).
- Tugas/Assignment sekarang tampil dan membuka halaman `/assignment/:id` yang sama dengan web.
- Item yang sudah selesai tetap bisa dibuka; tidak dikunci lagi.
- Tab Ujian sekarang berisi semua Pre-Test, Post-Test, dan kuis. Sebelumnya tab kosong karena mencari section UTS/UAS yang tidak ada.
- Data panel diperbarui dari server setiap halaman dimuat, walaupun sudah ada cache.
- Hitungan reply forum dan notifikasi dibatasi ke topik yang benar agar tidak tercampur antartopik.
- Filter **Tugas** hanya menampilkan pertemuan yang dibuka dosen: ada Forum Diskusi, Penugasan Terstruktur, Forum Tambahan Baru (misalnya Tugas Pembuatan Test Case), Post-Test, atau Kuesioner. Buku ISBN, video ajar, PowerPoint, artikel riset, link vcon, dan Pre-Test mati secara bawaan.
- Di **Pengaturan** ada bagian **Deteksi Tugas** untuk menyalakan atau mematikan tiap jenis deteksi (Forum Diskusi, Forum Tambahan Baru, Penugasan Terstruktur, Post-Test, Kuesioner, Pre-Test, Buku ISBN, Video Ajar, Power Point, Artikel Riset/Materi Lain, Link V-Con). Pengaturan bisa untuk **Semua Mata Kuliah** atau satu mata kuliah tertentu, dengan tombol **Pakai Pengaturan Semua** untuk mengembalikan matkul ke bawaan.
- Pertemuan di filter **Tugas** hilang otomatis setelah semua tugas di pertemuan itu selesai, termasuk Pre-Test. Pertemuan yang belum dibuka dosen tidak ditampilkan.
- Filter **Forum** hanya menampilkan forum yang sedang aktif dan belum dikerjakan. Jika tidak ada, muncul tampilan **Semua Beres!** seperti di MENTARI MOD.
- Saat filter **Tugas**, **Forum**, **Kuis**, atau **Kuesioner** tidak menemukan tugas yang perlu dikerjakan, panel menampilkan **Semua Beres!** dengan pesan sesuai jenis tugasnya.
- Post-Test atau item lain yang masih terkunci (masih ada peringatan, misalnya "Silakan selesaikan Pretest terlebih dahulu") tidak dihitung sebagai tugas yang dibuka.
- Panel memeriksa data terbaru tiap 60 detik dan saat tab kembali aktif. Tugas, forum, kuis, atau kuesioner baru muncul di tab Notifikasi dan memicu notifikasi browser bila diaktifkan.
- Perbaikan error pada pemeriksaan berkala yang bisa menghentikan sinkronisasi otomatis.
- Prodi otomatis diisi dari token login untuk lembar jawaban.
- Quiz Helper menutup diri di halaman kuis yang sudah selesai.

### Tugas, tenggat, dan pengingat
- Filter **Tugas** menampilkan tugas yang belum selesai. Tab **Selesai** menampilkan item yang sudah selesai.
- Tenggat dibaca dari teks konten dan field web dengan format yang dipakai dosen, misalnya `Minggu, 5 Sept 2026 Pukul: 23.59 WIB`, `ikuti forum diskusi sampai tanggal 11 september 2026, hari jumat jam 18:00`, atau `DD/MM/YYYY | HH:mm:ss`.
- Item yang melewati tenggat diberi tanda **Tenggat: ... • Ditutup**. Item tertutup tidak masuk daftar tugas, Auto-Pilot, atau salin jadwal.
- Balasan forum dikunci dengan tombol **Ditutup**. Aksi kuis dan kuesioner juga dikunci. Status tenggat dicek ulang saat form dibuka dan dikirim, serta tampil di Ujian, Riwayat, dan Rekap.
- Tab Notif menampilkan pengingat tenggat pada H-72 jam, H-24 jam, dan H-3 jam. Tiap tahap muncul sekali per item.

### Forum, riwayat, dan notifikasi
- Waktu topik forum, balasan, riwayat, dan notifikasi memakai format `DD/MM/YYYY | HH:mm:ss` WIB.
- Perbaikan timestamp notifikasi dosen memakai `createdAt`. Label edit hanya muncul bila web menyediakan data edit, jadi label "Tidak diedit" palsu tidak muncul lagi.
- Filter **Ditarik** di tab Notif (di sebelah kiri **Semua**): ekstensi menyimpan salinan daftar topik dan balasan forum tiap pertemuan, lalu menandai topik atau balasan yang hilang saat pemeriksaan berikutnya.
- Notifikasi **Ditarik** menyebut judul topik, nama penulis, dan perannya (Dosen/Mahasiswa), plus kutipan isi terakhir. Ekstensi hanya tahu penulis postingan, bukan siapa yang menghapus.

### Kelas dan profil
- Tab Kelas punya chip pilihan mahasiswa per mata kuliah. Pilihan mata kuliah ikut menentukan daftar mahasiswa untuk Bagi Kelompok dan Salin Semua.
- Foto profil diambil dari `my.unpam.ac.id` lalu ditampilkan di avatar header MENTARI dan panel Atur. Bila belum ada foto, avatar memakai inisial.
- Izin `storage` ditambahkan untuk menyimpan foto profil antar situs.

### Catatan rilis ini
- Versi: `1.7`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.6 — Animasi antarmuka

- Tambah animasi ringan di panel utama, popup, halaman login, tab Modern/Riwayat, Quiz Helper, kotak diskusi AI, dan dialog API key.
- Animasi mencakup munculnya kartu, hover tombol, perpindahan tab, chip filter, dan ikon status.
- Semua animasi berhenti otomatis bila pengguna mengaktifkan pengurangan gerak (`prefers-reduced-motion`).

### Catatan rilis ini
- Versi: `1.6`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.5 — Gabungkan Ujian & Dokumen ke tab Tugas

- Hapus tab **Modern** dari panel.
- Pindahkan tombol **Ujian** dan **Dokumen** ke baris filter tab **Tugas**, setelah **Kuesioner**.
- Isi Ujian dan Dokumen tampil di tab Tugas saat tombol dipilih.

### Catatan rilis ini
- Versi: `1.5`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.4 — Rapikan fitur duplikat
- Hapus submenu **Kuis & Evaluasi** dan **Mata Kuliah** di tab Modern karena fungsinya sudah ada di tab Tugas.
- Pindahkan **Auto-Pilot** ke tombol di tab Tugas (mulai/stop antrean kuis dan kuesioner yang belum selesai).
- Hapus tombol Lembar Jawaban yang dobel di kartu Ujian; Lembar Jawaban cukup di menu Dokumen.
- Tambah **Rekap Kuis & Evaluasi (.doc)** di menu Dokumen.
- Tab Modern sekarang berisi menu **Ujian** dan **Dokumen**.
- Progres Ujian menampilkan jumlah item selesai/total.

### Catatan rilis ini
- Versi: `1.4`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

## v1.3 — Riwayat Forum dan fitur Mentari Mod v2.3.0

### Riwayat Forum
- Tab **Riwayat** baru di panel: topik dan balasan forum yang kamu kirim, dikelompokkan per mata kuliah.
- Ada tombol **Muat Ulang** untuk mengambil riwayat terbaru dari server MENTARI.
- Tiap topik punya tautan langsung ke halaman forumnya.

### Kuis, Ujian, dan Mata Kuliah
- Tab **Modern** berisi menu **Kuis & Evaluasi**, **Ujian**, **Mata Kuliah**, dan **Alat**.
- **Kuis & Evaluasi**: daftar Pre-Test, Post-Test, dan Kuesioner beserta status selesai/belum.
- **Auto-Pilot Kuis & Evaluasi**: membuka kuis/kuesioner yang belum selesai satu per satu, dengan panel kecil di halaman kuis untuk lanjut atau berhenti.
- **Ujian**: mendeteksi section UTS/UAS dari data mata kuliah.
- **Mata Kuliah**: daftar mata kuliah, progres pertemuan, dan materi yang bisa dibuka atau diunduh.
- **Rekap Tugas Forum**: unduh rekap forum diskusi sebagai file Word (.doc).
- **Lembar Jawaban UNPAM**: lembar siap cetak dengan kop Yayasan Sasmita Jaya / Universitas Pamulang (Kop Bergaris atau Kop Polos).

### AI
- Pilihan model Gemini baru: Gemini Helium, Gemini 4 Hydrogen, Gemini 3.8 Flash, Gemini 3.6 Flash, dan Gemini 3 Flash Preview.
- Pengaturan **Thinking Level AI** (Otomatis, Minimal, Low, Medium, High, XHigh) untuk kuis dan forum.

### Catatan rilis ini
- Versi: `1.3`.
- dibuat oleh **Rifkillah Muliya Al-faris**.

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
- Logika perhitungan diadaptasi dari ekstensi KAK SISPEMA.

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
