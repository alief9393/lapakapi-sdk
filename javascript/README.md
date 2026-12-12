# lapakapi

Klien JavaScript/TypeScript resmi untuk [Lapak API](https://lapakapi.com): data referensi Indonesia dalam satu API.
Wilayah sampai desa, kode pos, hari libur, jadwal sholat, kalender Hijriah & Jawa, KBLI 2025, UMP, kode bank,
kurs Bank Indonesia, jumlah penduduk BPS, rumah sakit, kampus, sekolah, bandara, plat nomor, dan validasi NIK/NPWP/HP.

Tanpa dependensi. Berjalan di Node 18+, Deno, Bun, dan browser.

```bash
npm install lapakapi
```

```js
import { LapakAPI } from 'lapakapi';

const lapak = new LapakAPI({ apiKey: process.env.LAPAKAPI_KEY });

// Semua data tentang satu wilayah dalam satu request
const { data } = await lapak.profil('36.71');
console.log(data.nama, data.penduduk.total, data.kode_pos.daftar);

// Apakah 10 Maret 2027 hari kerja?
const cek = await lapak.libur.cek('2027-03-10');
console.log(cek.data.hari_kerja);

// Alamat teks bebas -> kode wilayah + kode pos
const a = await lapak.alamat('jl mawar 5 duri kosambi cengkareng jakbar');
console.log(a.data.hasil.kode_wilayah, a.data.hasil.kode_pos); // 31.73.01.1002 11750

// Dropdown alamat
const provinsi = await lapak.wilayah.provinsi();
const kabupaten = await lapak.wilayah.anak('36');
```

API key gratis (1.000 request/bulan) di [lapakapi.com/daftar](https://lapakapi.com/daftar).
Dokumentasi lengkap: [lapakapi.com/docs](https://lapakapi.com/docs).

## Error & kuota

```js
import { LapakAPIError } from 'lapakapi';

try {
  await lapak.kodepos('99999');
} catch (e) {
  if (e instanceof LapakAPIError) console.log(e.status, e.code, e.message); // 404 not_found ...
}
console.log(lapak.kuota); // { limit: 1000, remaining: 998, reset: '2027-01-12T...' }
```

## Lisensi

MIT. Data mengikuti lisensi sumbernya, lihat [lapakapi.com/sumber-data](https://lapakapi.com/sumber-data).
