# Lapak API SDK

SDK resmi dan contoh pemakaian untuk [Lapak API](https://lapakapi.com): API data referensi Indonesia.
Satu API key untuk wilayah sampai desa, kode pos, normalisasi alamat, hari libur, jadwal sholat, kalender
Hijriah & Jawa, KBLI 2025, UMP, kode bank, kurs Bank Indonesia, jumlah penduduk BPS, rumah sakit, kampus,
sekolah, puskesmas, program studi, stasiun kereta, bandara, plat nomor, statistik daerah BPS (IPM, kemiskinan, pengangguran, PDRB), kurs pajak, dan validasi NIK/NPWP/nomor HP. Semua data memakai kode wilayah Kemendagri.

[![npm](https://img.shields.io/npm/v/lapakapi?label=npm)](https://www.npmjs.com/package/lapakapi)
[![PyPI](https://img.shields.io/pypi/v/lapakapi?label=PyPI)](https://pypi.org/project/lapakapi/)

| Folder | Isi |
|---|---|
| [`javascript/`](javascript) | SDK JavaScript/TypeScript: Node 18+, Deno, Bun, browser |
| [`python/`](python) | SDK Python 3.8+ |
| [`examples/`](examples) | Contoh siap jalan: form alamat, hari kerja, profil wilayah, cek libur, kode pos (JS, Python, PHP, HTML) |

## Mulai

Daftar gratis (1.000 request/bulan) dan buat API key di [lapakapi.com/daftar](https://lapakapi.com/daftar).

### JavaScript / TypeScript

```bash
npm install lapakapi
```

```js
import { LapakAPI } from 'lapakapi';

const lapak = new LapakAPI({ apiKey: process.env.LAPAKAPI_KEY });

// Semua data tentang satu wilayah dalam satu request
const { data } = await lapak.profil('36.71');
console.log(data.nama, data.penduduk.total, data.kode_pos.daftar);

// Alamat teks bebas -> kode wilayah + kode pos
const a = await lapak.alamat('jl mawar 5 duri kosambi cengkareng jakbar');
console.log(a.data.hasil.kode_wilayah, a.data.hasil.kode_pos); // 31.73.01.1002 11750
```

### Python

```bash
pip install lapakapi
```

```python
from lapakapi import LapakAPI

lapak = LapakAPI(api_key="lapak_...")
print(lapak.libur.cek("2027-03-10")["data"]["hari_kerja"])
print(lapak.wilayah.anak("36")["data"])  # kabupaten/kota di Banten
print(lapak.statistik.wilayah("36.71")["data"]["indikator"]["ipm"])  # IPM Kota Tangerang
print(lapak.kurs.pajak()["data"]["kurs"][0])  # kurs pajak KMK minggu ini
```

### Tanpa SDK

```bash
curl "https://lapakapi.com/v1/kodepos/40115" -H "x-api-key: API_KEY_ANDA"
```

## Form alamat tanpa menulis JavaScript

```html
<div data-lapak-alamat data-key="lapak_pub_KEY_ANDA"></div>
<script src="https://lapakapi.com/widget/alamat.js" defer></script>
```

Dropdown provinsi sampai desa/kelurahan dengan kode pos otomatis. Demo: [lapakapi.com/widget-alamat](https://lapakapi.com/widget-alamat).

## Tautan

- Dokumentasi: [lapakapi.com/docs](https://lapakapi.com/docs)
- Harga: [lapakapi.com/harga](https://lapakapi.com/harga)
- Status layanan: [lapakapi.com/status](https://lapakapi.com/status)
- Sumber data & lisensi: [lapakapi.com/sumber-data](https://lapakapi.com/sumber-data)
- Kontak: [lapakapi.com/kontak](https://lapakapi.com/kontak)

## Lisensi

Kode di repositori ini berlisensi [MIT](LICENSE). Data yang dikembalikan API mengikuti lisensi sumbernya
(lihat [sumber data](https://lapakapi.com/sumber-data)).
