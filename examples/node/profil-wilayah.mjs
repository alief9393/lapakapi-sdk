// Semua data tentang satu wilayah dalam satu request.
//   LAPAKAPI_KEY=lapak_... node profil-wilayah.mjs 36.71
import { LapakAPI } from 'lapakapi';

const lapak = new LapakAPI({ apiKey: process.env.LAPAKAPI_KEY });
const { data: p } = await lapak.profil(process.argv[2] ?? '36.71');

console.log(`${p.nama} (${p.hierarki.provinsi?.nama ?? p.nama})`);
console.log(`Penduduk ${p.penduduk?.tahun}: ${p.penduduk?.total.toLocaleString('id-ID')}`);
console.log(`Kode pos: ${p.kode_pos.jumlah} (${p.kode_pos.daftar.slice(0, 5).join(', ')}, ...)`);
console.log(`Kode telepon: ${p.kode_telepon.map((t) => t.kode).join(', ')} · Plat: ${p.plat_nomor.map((x) => x.kode).join(', ')}`);
console.log(`UMP ${p.upah_minimum?.tahun}: Rp${Math.round(p.upah_minimum?.nilai ?? 0).toLocaleString('id-ID')}`);
console.log(`Maghrib hari ini: ${p.jadwal_sholat_hari_ini?.maghrib} ${p.jadwal_sholat_hari_ini?.zona_waktu}`);
