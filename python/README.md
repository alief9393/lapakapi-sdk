# lapakapi

Klien Python resmi untuk [Lapak API](https://lapakapi.com): data referensi Indonesia dalam satu API.
Wilayah sampai desa, kode pos, hari libur, jadwal sholat, KBLI 2025, UMP, kode bank, kurs Bank Indonesia,
jumlah penduduk BPS, rumah sakit, kampus, sekolah, bandara, plat nomor, dan validasi NIK/NPWP/HP.

Tanpa dependensi, Python 3.8+.

```bash
pip install lapakapi
```

```python
from lapakapi import LapakAPI, LapakAPIError

lapak = LapakAPI(api_key="lapak_...")

profil = lapak.profil("36.71")["data"]          # semua data tentang Kota Tangerang
print(profil["nama"], profil["penduduk"]["total"])

print(lapak.libur.cek("2027-03-10")["data"]["hari_kerja"])
alamat = lapak.alamat("jl mawar 5 duri kosambi cengkareng jakbar")["data"]["hasil"]
print(alamat["kode_wilayah"], alamat["kode_pos"])  # 31.73.01.1002 11750

kabupaten = lapak.wilayah.anak("36")["data"]    # untuk dropdown alamat

try:
    lapak.kodepos("99999")
except LapakAPIError as e:
    print(e.status, e.code, e)                  # 404 not_found ...
print(lapak.kuota)                              # {'limit': 1000, 'remaining': ..., 'reset': ...}
```

API key gratis (1.000 request/bulan) di [lapakapi.com/daftar](https://lapakapi.com/daftar).
Dokumentasi lengkap: [lapakapi.com/docs](https://lapakapi.com/docs).

Lisensi MIT. Data mengikuti lisensi sumbernya: [lapakapi.com/sumber-data](https://lapakapi.com/sumber-data).
