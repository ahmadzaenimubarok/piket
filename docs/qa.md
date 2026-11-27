# Hasil QA — Piket Calendar

> Bagian berikut mencatat baseline awal. Revisi clean UI dan redirect Google didokumentasikan pada `ui-cleanup.md` dan `google-calendar-subscription.md`. Suite terkini: 36 unit test; log build/unit/browser di folder ini diperbarui saat verifikasi live. Pengujian redirect tidak membuktikan konfirmasi langganan di akun Google.

Dijalankan 27 November 2026, Node 26.12.1, Chromium headless (Playwright), Linux. URL yang diuji ulang setelah deployment: **https://konten.ahmadzaenimubarok.my.id/piket-calendar/**. Ini aplikasi aktif, bukan mockup.

## Ringkasan verifikasi
- `npm run lint`: PASS — TypeScript strict/noEmit.
- `npm test`: **30 test lulus, 5 file**, mencakup data, validator, selectors, format ICS, parser iCalendar independen dan rasio kontras.
- `npm run build`: PASS — production bundle Vite, CSS sekitar 11.53 kB dan JS sekitar 42.73 kB (gzip CSS 3.06 kB, JS 16.19 kB); seed CSV 4,567 byte. Tidak ada remote font.
- `npm audit`: **0 vulnerability** pada dependency tree saat diuji.
- `TEST_URL=... npm run test:browser`: **13 kelompok alur lulus**, tidak ada uncaught page error. Bukti mesin: `qa-results.json`.
- Axe WCAG 2 A/AA dan 2.1 AA: tidak ada violation pada halaman desktop dan modal ekspor serta viewport 360/390/768 px yang diperiksa. Ini bukan sertifikasi aksesibilitas universal; manual screen reader belum diuji.
- Keyboard: aktivasi tanggal Enter, fokus tanggal tetap setelah rerender, Esc menutup dialog dan fokus kembali ke CTA. Native dialog menyediakan focus containment. Target tombol yang terlihat minimum 44×44 px pada viewport yang diuji.
- Tidak ada horizontal overflow pada 360, 390 (Pixel 5/Android emulation), 768 px; desktop 1360×960 dirender. Screenshot: `qa-desktop.png`, `qa-mobile.png`.

## Data sumber
Seed adalah **byte-identik** dengan lampiran; SHA-256 kedua berkas:
`9edf3a69f6f3080ae22e0ccc3439f01495f2d7cfae32b1a468fb46c7a23770a4`.

- 81 assignment, 27 tanggal aktif. Minggu 6/13/20/27 Des tidak memiliki event; 25 Des tetap aktif.
- Ahmad/Natan/Arfan masing-masing 7 nasi + 18 lauk = 25. Kezia 6 nasi, tanpa lauk.
- Kasus 1 Des Ahmad nasi, 4 Des Kezia nasi, 31 Des Arfan nasi diperiksa; sumber utuh tidak diubah.
- Tidak ada rebalance atau generator.

## Matriks alur browser (seluruhnya lulus pada URL live)
1. Default Semua, bulan terbaru Desember 2026 saat November tidak tersedia, 31 sel tanggal, 81 tugas.
2. Keempat filter konsisten pada rekap, jumlah indikator kalender, agenda, modal dan file ICS yang benar-benar diunduh: 25/25/25/6 VEVENT. Deskripsi tiap event adalah milik anggota pilihan, bukan ekspor tim.
3. Saat Semua dipilih, modal meminta anggota dan tidak menyediakan download tim.
4. Pilih 4 Des dengan keyboard: menampilkan Kezia dan konteks tim; Ahmad bebas, fokus tidak hilang.
5. URL anggota menang atas localStorage; navigasi Des→Jan tahun berikutnya dan kembali; Today menandai hari ini tanpa mengganti dataset; bulan tanpa data memiliki empty state.
6. CSV rusak ditolak tanpa mengganti 81 tugas aktif. Preview CSV valid tidak mengubah data sebelum tombol Terapkan.
7. Fixture multi-bulan menambah satu hari lengkap Januari: ekspor Ahmad seluruh dataset 26 event, bulan Desember saja 25; localStorage override bertahan setelah reload.
8. Clipboard unavailable: modal salin manual, URL memuat anggota/bulan, peringatan penerima melihat dataset publik. Reset menghapus override, bertahan setelah reload.
9. Axe desktop dan modal ekspor.
10. Viewport 360/390/768, overflow, target kontrol 44px dan axe; Android merupakan emulasi.
11. Loading saat respons CSV ditunda ditampilkan sebagai status.
12. HTTP 503 CSV memunculkan error dan tombol Coba lagi.
13. localStorage diblokir: filter tetap bisa dipakai. Browser timezone Los Angeles tetap memakai tanggal WIB untuk logika kalender.

## Parser & ICS
- Unit validator mencakup header hilang/duplikat, tanggal invalid, Minggu, anggota kosong/tidak dikenal, enum salah, Kezia lauk, ID duplikat, date/member duplikat, hari parsial/jumlah role salah, quoted field rusak, kolom berlebih, file/header kosong.
- BOM UTF-8, CRLF, quoted comma, urutan header berbeda dan normalisasi nama diterima.
- ICS diuji: VCALENDAR/VEVENT, UID stabil, DTSTAMP UTC, all-day DTSTART, exclusive DTEND termasuk 31 Des→1 Jan, escaping koma/titik koma/backslash/newline, CRLF, UTF-8 line folding ≤75 octet tanpa merusak multibyte, VALARM DISPLAY -PT6H.
- Library **ical.js** (independen dari generator) berhasil membaca seluruh file keempat anggota, durasi setiap event 1 hari, alarm -21,600 detik. Ini membuktikan format yang dibaca parser, **bukan** pengiriman reminder provider.
- Peringatan impor ulang/duplikasi, kalender khusus, zona all-day dan reminder manual tersedia dalam modal sebelum/sesudah download.
- Kontras token teks pada semua pasangan yang digunakan memenuhi ≥4.5:1; outline fokus dan batas kontrol ≥3:1. Role selalu punya label Nasi/Lauk.

## Perbaikan dari pengujian
- Fokus keyboard sel kalender hilang setelah render → fokus dipulihkan pada tanggal yang sama.
- Toolbar mobile overflow 1 px dan filter membungkus → toolbar dapat wrap, filter menjadi lima kolom; diuji ulang 360 px.
- Loading tidak terlihat selama fetch → status eksplisit dan UI yang belum siap disembunyikan.
- Deploy awal: seed CSV mewarisi mode file lampiran 600 sehingga HTTP 403 → file publik dibuat readable webserver; CSV live kemudian HTTP 200 dan seluruh suite diulang lulus.

## Belum teruji / keterbatasan
- **Belum impor ke akun kalender Google/Apple/Outlook nyata**: tidak ada sesi akun yang tersedia. Tidak mengklaim alarm berfungsi di provider. Pengguna perlu cek reminder H-1 18.00 sendiri.
- **Belum Chrome Android perangkat fisik** atau Safari/iOS nyata; mobile diuji dengan Chromium emulation, bukan perangkat fisik.
- Manual screen reader dan seluruh kombinasi perangkat/provider belum diuji.
- Tidak ada sinkronisasi setelah CSV berubah; perlu unduh dan impor ulang. UID stabil tidak menjamin deduplikasi provider.
- Pengingat tidak dikirim aplikasi. Data lokal tidak bisa disebarkan melalui link; publikasi harus redeploy CSV.
- Kalender memiliki tanggal-only dan jam masak belum ditentukan; tidak menambahkan jam fiktif.
