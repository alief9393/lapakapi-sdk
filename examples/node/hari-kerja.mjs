// Tenggat N hari kerja dari hari ini, melewati akhir pekan, libur nasional, dan cuti bersama.
//   LAPAKAPI_KEY=lapak_... node hari-kerja.mjs 10
import { LapakAPI } from 'lapakapi';

const lapak = new LapakAPI({ apiKey: process.env.LAPAKAPI_KEY });
const n = Number(process.argv[2] ?? 5);

const iso = (d) => d.toISOString().slice(0, 10);
const mulai = new Date();
const sampai = new Date(mulai.getTime() + (n * 2 + 30) * 86_400_000); // jendela cukup lebar
const { data } = await lapak.libur.daftar({ tahun: mulai.getFullYear() });
const libur = new Set(data.map((l) => l.tanggal));
if (sampai.getFullYear() !== mulai.getFullYear()) {
  (await lapak.libur.daftar({ tahun: sampai.getFullYear() })).data.forEach((l) => libur.add(l.tanggal));
}

let d = new Date(mulai);
for (let sisa = n; sisa > 0; ) {
  d = new Date(d.getTime() + 86_400_000);
  const hari = d.getUTCDay();
  if (hari !== 0 && hari !== 6 && !libur.has(iso(d))) sisa--;
}
console.log(`${n} hari kerja dari ${iso(mulai)} jatuh pada ${iso(d)}`);
