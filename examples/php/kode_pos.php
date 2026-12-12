<?php
// Cari desa/kelurahan dari kode pos.
//   LAPAKAPI_KEY=lapak_... php kode_pos.php 40115
$kodepos = $argv[1] ?? '40115';
$ch = curl_init("https://lapakapi.com/v1/kodepos/" . urlencode($kodepos));
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['x-api-key: ' . getenv('LAPAKAPI_KEY')],
]);
$res = json_decode(curl_exec($ch), true);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($status !== 200) {
    fwrite(STDERR, "Error {$status}: {$res['error']['message']}\n");
    exit(1);
}
print_r($res['data']);
