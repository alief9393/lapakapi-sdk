// Klien resmi Lapak API (https://lapakapi.com). Tanpa dependensi; butuh fetch (Node 18+, browser, Deno, Bun).
export class LapakAPIError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'LapakAPIError';
    this.status = status;
    this.code = code;
  }
}

export class LapakAPI {
  /**
   * @param {{ apiKey: string, baseUrl?: string, fetch?: typeof fetch, retry?: number }} opts
   *   retry: berapa kali mencoba ulang otomatis saat kena batas request/detik (default 2).
   */
  constructor({ apiKey, baseUrl = 'https://lapakapi.com', fetch: f, retry = 2 } = {}) {
    if (!apiKey) throw new Error('apiKey wajib diisi. Buat key di https://lapakapi.com/dashboard');
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this._fetch = f ?? globalThis.fetch.bind(globalThis);
    this.retry = retry;
    /** Info kuota dari respons terakhir: { limit, remaining, reset } */
    this.kuota = null;

    const g = (p, q) => this.get(p, q);
    const e = encodeURIComponent;
    this.wilayah = {
      provinsi: () => g('/wilayah/provinsi'),
      cari: (q, opsi = {}) => g('/wilayah', { q, ...opsi }),
      daftar: (opsi) => g('/wilayah', opsi),
      get: (kode) => g(`/wilayah/${e(kode)}`),
      anak: (kode, opsi) => g(`/wilayah/${e(kode)}/anak`, opsi),
    };
    this.profil = (kode) => g(`/profil/${e(kode)}`);
    /** Alamat teks bebas -> desa, kecamatan, kab/kota, provinsi + kode pos */
    this.alamat = (alamat) => this.post('/alamat', { alamat });
    this.kodepos = (kodepos) => g(`/kodepos/${e(kodepos)}`);
    this.libur = {
      daftar: (opsi) => g('/libur', opsi),
      cek: (tanggal) => g('/libur/cek', { tanggal }),
      hariKerja: (dari, sampai) => g('/libur/hari-kerja', { dari, sampai }),
    };
    this.sholat = (opsi) => g('/sholat', opsi);
    this.kalender = {
      tanggal: (tanggal) => g(`/kalender/${e(tanggal)}`),
      bulan: (bulan) => g('/kalender', { bulan }),
    };
    this.rumahSakit = { cari: (opsi) => g('/rumah-sakit', opsi), get: (kode) => g(`/rumah-sakit/${e(kode)}`) };
    this.kampus = { cari: (opsi) => g('/kampus', opsi), get: (kode) => g(`/kampus/${e(kode)}`), prodi: (kode) => g(`/kampus/${e(kode)}/prodi`) };
    this.prodi = { cari: (opsi) => g('/prodi', opsi) };
    this.puskesmas = { cari: (opsi) => g('/puskesmas', opsi), get: (kode) => g(`/puskesmas/${e(kode)}`) };
    this.stasiun = { cari: (opsi) => g('/stasiun', opsi), get: (kode) => g(`/stasiun/${e(kode)}`) };
    this.sekolah = { cari: (opsi) => g('/sekolah', opsi), get: (npsn) => g(`/sekolah/${e(npsn)}`) };
    this.validasi = {
      nik: (nik) => this.post('/validasi/nik', { nik }),
      npwp: (npwp) => this.post('/validasi/npwp', { npwp }),
      hp: (nomor) => this.post('/validasi/hp', { nomor }),
    };
    this.ump = { daftar: (tahun) => g('/ump', { tahun }), provinsi: (kode, tahun) => g(`/ump/${e(kode)}`, { tahun }) };
    this.kbli = { cari: (opsi) => g('/kbli', opsi), get: (kode) => g(`/kbli/${e(kode)}`) };
    this.bank = { daftar: (opsi) => g('/bank', opsi), get: (sandi) => g(`/bank/${e(sandi)}`) };
    this.kurs = {
      terbaru: () => g('/kurs'),
      mataUang: (kode, opsi) => g(`/kurs/${e(kode)}`, opsi),
      jisdor: (opsi) => g('/kurs/jisdor', opsi),
      /** Kurs pajak KMK Kemenkeu yang berlaku pada tanggal (default hari ini) */
      pajak: (tanggal) => g('/kurs/pajak', { tanggal }),
      pajakMataUang: (kode, opsi) => g(`/kurs/pajak/${e(kode)}`, opsi),
    };
    this.statistik = {
      indikator: () => g('/statistik'),
      wilayah: (kode, tahun) => g(`/statistik/${e(kode)}`, { tahun }),
      peringkat: (opsi) => g('/statistik/peringkat', opsi),
    };
    this.bandara = { cari: (opsi) => g('/bandara', opsi), get: (kode) => g(`/bandara/${e(kode)}`) };
    this.kodeTelepon = { cari: (opsi) => g('/kode-telepon', opsi), get: (kode) => g(`/kode-telepon/${e(kode)}`) };
    this.penduduk = { nasional: (tahun) => g('/penduduk', { tahun }), wilayah: (kode, tahun) => g(`/penduduk/${e(kode)}`, { tahun }) };
    this.plat = { daftar: () => g('/plat'), get: (kodeAtauNomor) => g(`/plat/${e(kodeAtauNomor)}`) };
  }

  /** GET /v1{path}. Mengembalikan { data, meta }. */
  get(path, query) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    return this._request('GET', path + (qs.size ? `?${qs}` : ''));
  }

  /** POST /v1{path} dengan body JSON. */
  post(path, body) {
    return this._request('POST', path, body);
  }

  async _request(method, path, body, attempt = 0) {
    const res = await this._fetch(`${this.baseUrl}/v1${path}`, {
      method,
      headers: { 'x-api-key': this.apiKey, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    // Batas request/detik: tunggu sesuai Retry-After lalu coba lagi. Kuota bulanan habis tidak dicoba ulang.
    if (res.status === 429 && attempt < this.retry && res.headers.get('retry-after')) {
      const j = await res.clone().json().catch(() => null);
      if (j?.error?.code === 'rate_limited') {
        await new Promise((r) => setTimeout(r, Math.min(10, Number(res.headers.get('retry-after')) || 1) * 1000));
        return this._request(method, path, body, attempt + 1);
      }
    }
    const limit = res.headers.get('x-quota-limit');
    if (limit) {
      this.kuota = {
        limit: Number(limit),
        remaining: Number(res.headers.get('x-quota-remaining')),
        reset: res.headers.get('x-quota-reset'),
      };
    }
    let json;
    try {
      json = await res.json();
    } catch {
      throw new LapakAPIError(res.status, 'invalid_response', `Respons tidak valid (HTTP ${res.status}).`);
    }
    if (!res.ok || !json.success) {
      throw new LapakAPIError(res.status, json?.error?.code ?? 'error', json?.error?.message ?? `HTTP ${res.status}`);
    }
    return { data: json.data, meta: json.meta };
  }
}

export default LapakAPI;
