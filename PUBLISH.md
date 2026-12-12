# Publikasi SDK

Nama `lapakapi` tersedia di npm dan PyPI (dicek 12 Des 2026). Jalankan dari Terminal Mac.
Password, kode OTP, dan token **diketik langsung di Terminal**, jangan ditempel ke chat.

## npm (JavaScript)

1. Buat akun di https://www.npmjs.com/signup, verifikasi email, lalu aktifkan 2FA
   (Account → Two-Factor Authentication).
2. Login dan publikasi:

   ```bash
   cd ~/Projects/lapakapi-sdk/javascript
   npm login
   npm publish --access public
   ```

   `npm login` membuka browser untuk masuk. `npm publish` akan meminta kode OTP dari aplikasi 2FA.
3. Cek: https://www.npmjs.com/package/lapakapi

## PyPI (Python)

1. Buat akun di https://pypi.org/account/register/, verifikasi email, aktifkan 2FA.
2. Buat token: Account settings → API tokens → Add API token, scope **Entire account**
   (khusus unggahan pertama; setelah paket ada, ganti dengan token yang dibatasi ke proyek `lapakapi`).
3. Build dan unggah:

   ```bash
   cd ~/Projects/lapakapi-sdk/python
   python3 -m venv /tmp/lapak-pub && /tmp/lapak-pub/bin/pip install -q --upgrade pip build twine
   rm -rf dist && /tmp/lapak-pub/bin/python -m build
   /tmp/lapak-pub/bin/python -m twine upload dist/*
   ```

   Saat diminta, tempel token (diawali `pypi-`) di Terminal. Jika diminta username, isi `__token__`.
4. Cek: https://pypi.org/project/lapakapi/

## Rilis berikutnya

Naikkan versi dulu (`version` di `javascript/package.json` dan `python/pyproject.toml`, serta `__version__` di
`python/lapakapi/__init__.py`), lalu ulangi langkah publish/upload. Versi yang sama tidak bisa diunggah dua kali.
