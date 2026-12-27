# Kebijakan Privasi — Mentari Next (Mod)

Terakhir diperbarui: 24 Desember 2026

Ekstensi Mentari Next (Mod) berjalan hanya di situs MENTARI UNPAM
(`https://mentari.unpam.ac.id/*`), MyUNPAM (`https://my.unpam.ac.id/*`),
dan halaman beranda mahasiswa SISPEMA (`https://sispema.unpam.ac.id/beranda-mahasiswa`).

## Data yang disimpan di perangkat

- API key Google Gemini yang dimasukkan pengguna.
- Pengaturan ekstensi, seperti model AI, kuota, dan status fitur.
- Catatan pribadi per mata kuliah dan daftar kelompok mahasiswa.
- Respons kuesioner hanya diproses di halaman; tidak disimpan.
- Saat fitur Ringkasan Point KAK dibuka, data ajuan KAK dibaca dari API
  SISPEMA memakai sesi login pengguna sendiri. Data tidak dikirim ke
  pembuat ekstensi dan tidak disimpan.

Semua data ini disimpan di penyimpanan lokal browser (localStorage) dan
tidak dikirim ke pembuat ekstensi.

## Data yang dikirim ke pihak lain

- Saat pengguna memakai fitur asisten AI, isi permintaan dikirim ke API
  Google Gemini (`https://generativelanguage.googleapis.com/*`) memakai
  API key milik pengguna sendiri. Pemrosesan mengikuti kebijakan privasi
  Google.
- Ekstensi memeriksa versi terbaru dari API GitHub publik. Tidak ada data
  pengguna yang dikirim dalam permintaan ini.

## Yang tidak dilakukan

- Pembuat ekstensi tidak mengumpulkan, menjual, atau membagikan data
  pengguna.
- Ekstensi tidak memakai analitik, iklan, atau pelacakan.
- Ekstensi tidak mengakses situs selain yang tercantum di manifest.

## Kontak

Pertanyaan tentang privasi: <https://github.com/rifkillah>
