# Penyederhanaan UI

## Masalah
Halaman awal terasa seperti demo dashboard karena banyak informasi penjelas yang mendahului kalender. Tujuan revisi adalah mengutamakan pekerjaan pengguna, bukan menjelaskan seluruh fitur di layar utama.

## Perubahan
- Hapus tagline, label filter berulang, ringkasan tugas yang selalu tampil, legend berulang dan footer teknis.
- Kalender full width menggantikan sidebar detail permanen. Detail hanya tampil setelah tanggal dipilih; bisa ditutup.
- Rekap nasi/lauk/total/bebas dan next duty tetap tersedia dalam “Rekap jadwal”.
- Impor, template, reset dan penjelasan lokal tetap tersedia dalam “Kelola data”.
- Petugas hari ini tampil jika datanya tersedia; tanpa banner “belum ada data” permanen.
- Gunakan satu CTA pendek di bawah kalender. Modal ekspor menampilkan anggota, jumlah/rentang, download dan catatan singkat; panduan panjang dapat dibuka bila dibutuhkan.
- Tema putih, garis tipis, filter tab underline, tanpa kartu dekoratif. Tidak mengubah sumber jadwal, parser, selector atau format ICS.

## Verifikasi
`npm run lint`, `npm test`, `npm run test:browser`, `node tests/clean-ui.mjs`, dan `npm run build`.
Test hierarki baru memeriksa: tidak ada tagline, rekap/detail default tertutup, kalender mulai sebelum y=320px pada 360 dan 1360px, detail dan download benar-benar dapat dibuka, panduan panjang collapsed, tidak ada overflow. Seluruh test alur sebelumnya tetap dijalankan, bukan diganti screenshot.
Bukti hasil versi live disimpan dalam `docs/browser-results.txt`, `docs/clean-ui-results.txt` dan `docs/qa-results.json` setelah deploy. Batas pengujian provider kalender/perangkat fisik tetap seperti docs/qa.md.
