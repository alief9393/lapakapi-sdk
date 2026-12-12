"""Data untuk dropdown alamat bertingkat.

    LAPAKAPI_KEY=lapak_... python dropdown_wilayah.py
"""
import os
from lapakapi import LapakAPI

lapak = LapakAPI(os.environ["LAPAKAPI_KEY"])

provinsi = lapak.wilayah.provinsi()["data"]
banten = next(p for p in provinsi if p["nama"] == "Banten")
kab = lapak.wilayah.anak(banten["kode"])["data"]
kota_tangerang = next(k for k in kab if k["nama"] == "Kota Tangerang")
kec = lapak.wilayah.anak(kota_tangerang["kode"])["data"]
desa = lapak.wilayah.anak(kec[0]["kode"])["data"]

print(len(provinsi), "provinsi;", len(kab), "kab/kota di Banten;", len(kec), "kecamatan di Kota Tangerang")
for d in desa:
    print(d["kode"], d["nama"], d.get("kodepos"))
