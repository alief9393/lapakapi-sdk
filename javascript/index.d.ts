export type Respons<T = any> = { data: T; meta?: Record<string, any> };
export type Kuota = { limit: number; remaining: number; reset: string | null };
type Q = Record<string, string | number | boolean | undefined>;

export declare class LapakAPIError extends Error {
  status: number;
  /** Kode error Lapak API, mis. invalid_api_key, quota_exceeded, not_found */
  code: string;
}

export declare class LapakAPI {
  constructor(opts: { apiKey: string; baseUrl?: string; fetch?: typeof fetch; /** coba ulang saat kena batas request/detik, default 2 */ retry?: number });
  kuota: Kuota | null;
  get<T = any>(path: string, query?: Q): Promise<Respons<T>>;
  post<T = any>(path: string, body: unknown): Promise<Respons<T>>;
  wilayah: {
    provinsi(): Promise<Respons>;
    cari(q: string, opsi?: { level?: 1 | 2 | 3 | 4; parent?: string; page?: number; limit?: number }): Promise<Respons>;
    daftar(opsi: { level?: 1 | 2 | 3 | 4; parent?: string; page?: number; limit?: number }): Promise<Respons>;
    get(kode: string): Promise<Respons>;
    anak(kode: string, opsi?: { page?: number; limit?: number }): Promise<Respons>;
  };
  profil(kode: string): Promise<Respons>;
  /** Normalisasi alamat teks bebas -> kode wilayah + kode pos */
  alamat(alamat: string): Promise<Respons>;
  kodepos(kodepos: string): Promise<Respons>;
  libur: {
    daftar(opsi?: { tahun?: number; bulan?: number; jenis?: 'libur_nasional' | 'cuti_bersama' }): Promise<Respons>;
    cek(tanggal: string): Promise<Respons>;
    hariKerja(dari: string, sampai: string): Promise<Respons>;
  };
  sholat(opsi: { kode?: string; lat?: number; lng?: number; tz?: 7 | 8 | 9; elevasi?: number; tanggal?: string; bulan?: string }): Promise<Respons>;
  kalender: { tanggal(tanggal: string): Promise<Respons>; bulan(bulan?: string): Promise<Respons> };
  rumahSakit: { cari(opsi?: Q): Promise<Respons>; get(kode: string): Promise<Respons> };
  kampus: { cari(opsi?: Q): Promise<Respons>; get(kode: string): Promise<Respons>; prodi(kode: string): Promise<Respons> };
  prodi: { cari(opsi: { q?: string; jenjang?: string; bidang?: string; provinsi?: string; kode_wilayah?: string; kelompok?: string; stem?: boolean; page?: number; limit?: number }): Promise<Respons> };
  puskesmas: { cari(opsi?: { kode_wilayah?: string; q?: string; jenis?: 'rawat_inap' | 'non_rawat_inap'; wilayah_kerja?: string; page?: number; limit?: number }): Promise<Respons>; get(kode: string): Promise<Respons> };
  stasiun: { cari(opsi?: { q?: string; provinsi?: string; kode_wilayah?: string; status?: string; wilayah_operasi?: string; page?: number; limit?: number }): Promise<Respons>; get(kode: string): Promise<Respons> };
  sekolah: { cari(opsi?: Q): Promise<Respons>; get(npsn: string): Promise<Respons> };
  validasi: { nik(nik: string): Promise<Respons>; npwp(npwp: string): Promise<Respons>; hp(nomor: string): Promise<Respons> };
  ump: { daftar(tahun?: number): Promise<Respons>; provinsi(kode: string, tahun?: number): Promise<Respons> };
  kbli: { cari(opsi?: Q): Promise<Respons>; get(kode: string): Promise<Respons> };
  bank: { daftar(opsi?: Q): Promise<Respons>; get(sandi: string): Promise<Respons> };
  kurs: {
    terbaru(): Promise<Respons>;
    mataUang(kode: string, opsi?: Q): Promise<Respons>;
    jisdor(opsi?: Q): Promise<Respons>;
    /** Kurs pajak KMK Kemenkeu yang berlaku pada tanggal (default hari ini) */
    pajak(tanggal?: string): Promise<Respons>;
    pajakMataUang(kode: string, opsi?: { tanggal?: string; dari?: string; sampai?: string }): Promise<Respons>;
  };
  statistik: {
    indikator(): Promise<Respons>;
    wilayah(kode: string, tahun?: number): Promise<Respons>;
    peringkat(opsi: { indikator: string; tingkat?: 'provinsi' | 'kabupaten_kota'; tahun?: number; provinsi?: string; urut?: 'asc' | 'desc'; limit?: number }): Promise<Respons>;
  };
  bandara: { cari(opsi?: Q): Promise<Respons>; get(kode: string): Promise<Respons> };
  kodeTelepon: { cari(opsi?: Q): Promise<Respons>; get(kode: string): Promise<Respons> };
  penduduk: { nasional(tahun?: number): Promise<Respons>; wilayah(kode: string, tahun?: number): Promise<Respons> };
  plat: { daftar(): Promise<Respons>; get(kodeAtauNomor: string): Promise<Respons> };
}
export default LapakAPI;
