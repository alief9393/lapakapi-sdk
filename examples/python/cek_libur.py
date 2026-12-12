"""Cek apakah sebuah tanggal hari libur / hari kerja.

    LAPAKAPI_KEY=lapak_... python cek_libur.py 2027-03-10
"""
import os
import sys
from lapakapi import LapakAPI

lapak = LapakAPI(os.environ["LAPAKAPI_KEY"])
info = lapak.libur.cek(sys.argv[1] if len(sys.argv) > 1 else "2027-03-10")["data"]
status = "hari kerja" if info["hari_kerja"] else "bukan hari kerja"
alasan = ", ".join(k["nama"] for k in info["keterangan"]) or ("akhir pekan" if info["akhir_pekan"] else "")
print(f"{info['tanggal']} ({info['hari']}): {status}" + (f" ({alasan})" if alasan else ""))
