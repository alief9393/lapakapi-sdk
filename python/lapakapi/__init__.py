"""Klien resmi Lapak API (https://lapakapi.com). Tanpa dependensi (hanya pustaka standar)."""
import json
import time
import urllib.error
import urllib.parse
import urllib.request

__all__ = ["LapakAPI", "LapakAPIError"]
__version__ = "0.1.1"


class LapakAPIError(Exception):
    def __init__(self, status, code, message):
        super().__init__(message)
        self.status = status
        self.code = code


class _Grup:
    def __init__(self, **fn):
        self.__dict__.update(fn)


class LapakAPI:
    """Contoh:

        lapak = LapakAPI(api_key="lapak_...")
        profil = lapak.profil("36.71")["data"]
    """

    def __init__(self, api_key, base_url="https://lapakapi.com", timeout=20, retry=2):
        if not api_key:
            raise ValueError("api_key wajib diisi. Buat key di https://lapakapi.com/dashboard")
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.retry = retry  # coba ulang otomatis saat kena batas request/detik
        self.kuota = None  # {'limit', 'remaining', 'reset'} dari respons terakhir

        g, q = self.get, urllib.parse.quote
        self.wilayah = _Grup(
            provinsi=lambda: g("/wilayah/provinsi"),
            cari=lambda q_, **opsi: g("/wilayah", q=q_, **opsi),
            daftar=lambda **opsi: g("/wilayah", **opsi),
            get=lambda kode: g("/wilayah/" + q(kode)),
            anak=lambda kode, **opsi: g("/wilayah/" + q(kode) + "/anak", **opsi),
        )
        self.libur = _Grup(
            daftar=lambda **opsi: g("/libur", **opsi),
            cek=lambda tanggal: g("/libur/cek", tanggal=tanggal),
            hari_kerja=lambda dari, sampai: g("/libur/hari-kerja", dari=dari, sampai=sampai),
        )
        self.kalender = _Grup(tanggal=lambda t: g("/kalender/" + q(t)), bulan=lambda b=None: g("/kalender", bulan=b))
        self.rumah_sakit = _Grup(cari=lambda **o: g("/rumah-sakit", **o), get=lambda k: g("/rumah-sakit/" + q(k)))
        self.kampus = _Grup(cari=lambda **o: g("/kampus", **o), get=lambda k: g("/kampus/" + q(k)), prodi=lambda k: g("/kampus/" + q(k) + "/prodi"))
        self.prodi = _Grup(cari=lambda **o: g("/prodi", **o))
        self.puskesmas = _Grup(cari=lambda **o: g("/puskesmas", **o), get=lambda k: g("/puskesmas/" + q(k)))
        self.stasiun = _Grup(cari=lambda **o: g("/stasiun", **o), get=lambda k: g("/stasiun/" + q(k)))
        self.sekolah = _Grup(cari=lambda **o: g("/sekolah", **o), get=lambda npsn: g("/sekolah/" + q(npsn)))
        self.validasi = _Grup(
            nik=lambda nik: self.post("/validasi/nik", {"nik": nik}),
            npwp=lambda npwp: self.post("/validasi/npwp", {"npwp": npwp}),
            hp=lambda nomor: self.post("/validasi/hp", {"nomor": nomor}),
        )
        self.ump = _Grup(daftar=lambda tahun=None: g("/ump", tahun=tahun), provinsi=lambda k, tahun=None: g("/ump/" + q(k), tahun=tahun))
        self.kbli = _Grup(cari=lambda **o: g("/kbli", **o), get=lambda k: g("/kbli/" + q(k)))
        self.bank = _Grup(daftar=lambda **o: g("/bank", **o), get=lambda sandi: g("/bank/" + q(sandi)))
        self.kurs = _Grup(
            terbaru=lambda: g("/kurs"),
            mata_uang=lambda kode, **o: g("/kurs/" + q(kode), **o),
            jisdor=lambda **o: g("/kurs/jisdor", **o),
            pajak=lambda tanggal=None: g("/kurs/pajak", tanggal=tanggal),
            pajak_mata_uang=lambda kode, **o: g("/kurs/pajak/" + q(kode), **o),
        )
        self.statistik = _Grup(
            indikator=lambda: g("/statistik"),
            wilayah=lambda kode, tahun=None: g("/statistik/" + q(kode), tahun=tahun),
            peringkat=lambda indikator, **o: g("/statistik/peringkat", indikator=indikator, **o),
        )
        self.bandara = _Grup(cari=lambda **o: g("/bandara", **o), get=lambda k: g("/bandara/" + q(k)))
        self.kode_telepon = _Grup(cari=lambda **o: g("/kode-telepon", **o), get=lambda k: g("/kode-telepon/" + q(k)))
        self.penduduk = _Grup(nasional=lambda tahun=None: g("/penduduk", tahun=tahun), wilayah=lambda k, tahun=None: g("/penduduk/" + q(k), tahun=tahun))
        self.plat = _Grup(daftar=lambda: g("/plat"), get=lambda k: g("/plat/" + q(k)))

    def profil(self, kode):
        """Semua data tentang satu wilayah dalam satu request."""
        return self.get("/profil/" + urllib.parse.quote(kode))

    def alamat(self, alamat):
        """Normalisasi alamat teks bebas -> desa, kecamatan, kab/kota, provinsi + kode pos."""
        return self.post("/alamat", {"alamat": alamat})

    def kodepos(self, kodepos):
        return self.get("/kodepos/" + urllib.parse.quote(kodepos))

    def sholat(self, **opsi):
        return self.get("/sholat", **opsi)

    def get(self, path, **query):
        query = {k: v for k, v in query.items() if v is not None and v != ""}
        qs = ("?" + urllib.parse.urlencode(query)) if query else ""
        return self._request("GET", path + qs)

    def post(self, path, body):
        return self._request("POST", path, body)

    def _request(self, method, path, body=None, attempt=0):
        headers = {"x-api-key": self.api_key, "user-agent": "lapakapi-python/" + __version__}
        data = None
        if body is not None:
            data = json.dumps(body).encode()
            headers["content-type"] = "application/json"
        req = urllib.request.Request(self.base_url + "/v1" + path, data=data, headers=headers, method=method)
        try:
            res = urllib.request.urlopen(req, timeout=self.timeout)
            status = res.status
        except urllib.error.HTTPError as e:
            res, status = e, e.code
        limit = res.headers.get("x-quota-limit")
        if limit:
            self.kuota = {"limit": int(limit), "remaining": int(res.headers.get("x-quota-remaining") or 0), "reset": res.headers.get("x-quota-reset")}
        try:
            payload = json.loads(res.read().decode("utf-8"))
        except ValueError:
            raise LapakAPIError(status, "invalid_response", "Respons tidak valid (HTTP %d)." % status)
        err = payload.get("error") or {}
        if status == 429 and err.get("code") == "rate_limited" and attempt < self.retry:
            time.sleep(min(10, int(res.headers.get("retry-after") or 1)))
            return self._request(method, path, body, attempt + 1)
        if status >= 400 or not payload.get("success"):
            raise LapakAPIError(status, err.get("code", "error"), err.get("message", "HTTP %d" % status))
        return {"data": payload.get("data"), "meta": payload.get("meta")}
