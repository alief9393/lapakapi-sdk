# Contoh pemakaian Lapak API

Contoh siap pakai untuk [Lapak API](https://lapakapi.com), API data referensi Indonesia: wilayah sampai desa,
kode pos, hari libur, jadwal sholat, KBLI, UMP, kurs Bank Indonesia, jumlah penduduk, dan lainnya.

Dapatkan API key gratis (1.000 request/bulan) di [lapakapi.com/daftar](https://lapakapi.com/daftar),
lalu simpan di variabel lingkungan `LAPAKAPI_KEY`.

| Contoh | Isi |
|---|---|
| [html/form-alamat.html](html/form-alamat.html) | Form alamat provinsi sampai desa + kode pos otomatis, tanpa menulis JavaScript |
| [node/hari-kerja.mjs](node/hari-kerja.mjs) | Hitung tenggat N hari kerja (melewati libur nasional & cuti bersama) |
| [node/profil-wilayah.mjs](node/profil-wilayah.mjs) | Semua data tentang satu kota dalam satu request |
| [python/dropdown_wilayah.py](python/dropdown_wilayah.py) | Ambil data dropdown provinsi -> kab/kota -> kecamatan -> desa |
| [python/cek_libur.py](python/cek_libur.py) | Cek apakah tanggal tertentu hari libur |
| [php/kode_pos.php](php/kode_pos.php) | Cari desa/kelurahan dari kode pos dengan cURL |

SDK resmi: `npm install lapakapi` · `pip install lapakapi`. Dokumentasi: [lapakapi.com/docs](https://lapakapi.com/docs).
