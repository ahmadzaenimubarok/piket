# Piket Calendar
Website publik ringan untuk jadwal piket masak. Tanpa login, database, backend aplikasi, OAuth, tracking atau layanan berbayar. Dibangun dengan Vite + TypeScript + CSS, Papa Parse untuk CSV. Tidak mengubah pembagian jadwal sumber.

**Aplikasi live:** https://piket.ahmadzaenimubarok.my.id/

## Menggunakan
### Google Calendar — tanpa unduh file
1. Pilih nama anggota.
2. Klik **Tambahkan ke Google Calendar**. Browser membuka Google; login Google mungkin diperlukan.
3. Konfirmasi langganan kalender piket terpisah (read-only). Jadwal tidak disalin ke kalender utama.

Feed publik statis dibuat saat `npm run build` di `dist/calendars/piket-{member}.ics`, berisi **seluruh** tugas anggota pada CSV publik. Tidak perlu backend/OAuth aplikasi. Perubahan CSV perlu build dan redeploy; waktu refresh ditentukan Google, bukan real-time dan tidak dijamin aplikasi. Dukungan penambahan lewat aplikasi HP tidak seragam; Google mendokumentasikan jalur browser desktop.

Link shortcut memakai `https://calendar.google.com/calendar/render?cid=webcal://...`. Format shortcut ini bukan kontrak API Google yang terdokumentasi resmi; bila tidak bekerja, buka **Unduh ICS → Tidak terbuka? Pakai URL kalender**, lalu tambahkan URL HTTPS via Google Calendar desktop → Kalender lain → Dari URL. Tidak perlu mengimpor file lewat jalur URL ini.

Impor dataset lokal tidak dipublikasikan sebagai feed. Saat override lokal aktif, tombol beralih ke ekspor ICS agar tidak diam-diam menambahkan jadwal publik yang berbeda.

### Unduh ICS — fallback / kalender lain
1. Pilih nama anggota.
2. Klik **Unduh ICS**.
3. Klik **Unduh ICS**. Satu file memuat semua tugas anggota di seluruh dataset, termasuk bulan lain. Bila dataset multi-bulan, tersedia pilihan sekunder **Bulan ini saja**.
4. Impor file ke aplikasi kalender (langkah ini dilakukan di luar aplikasi).

Kalender dimulai Senin. Klik tanggal untuk detail konteks tim; switch Agenda untuk daftar kronologis. Label Nasi/Lauk tidak hanya mengandalkan warna. Minggu selalu libur, hari tanpa data **bukan** libur. Tanggal merah tetap sesuai CSV. Hari ini dihitung dalam Asia/Jakarta (WIB), bukan timezone perangkat. Default bulan kini jika tersedia, jika tidak bulan terbaru dengan label. URL eksplisit menang atas preferensi lokal: `?member=ahmad&month=2026-12`; `member=semua` untuk seluruh tim. Bagikan link menyertakan filter dan bulan, dengan fallback salin manual.

## Menjalankan lokal
Prasyarat Node.js **22.12+** (diuji Node 26.12.1), npm.

```bash
npm ci
npm run dev
```
Buka URL yang ditampilkan Vite. Berkas `index.html` tidak dapat dijalankan langsung lewat file:// karena CSV dimuat menggunakan fetch.

```bash
npm run lint       # TypeScript strict, noEmit (bukan ESLint)
npm test           # unit/data/format/kontras
npm run build      # typecheck + build statis ke dist/
npm run preview    # lihat build lokal
```

### Browser QA
```bash
# Sekali, jika belum ada Chromium Playwright:
npx playwright install chromium
# Jalankan dev atau preview pada port 4173 di terminal lain:
npm run dev -- --port 4173
# Lalu:
npm run test:browser
# QA URL deployment:
TEST_URL=https://example.com/piket-calendar/ npm run test:browser
```
`CHROMIUM_PATH=/path/to/chrome` dapat menunjuk browser yang tersedia. Test runner memilih executable host bila ada, jika tidak executable Playwright. Output screenshot dan hasil JSON di `qa-artifacts/`. Suite browser menggunakan tanggal referensi Nov 2026; asersi default bulan/hari ini perlu disesuaikan bila dijalankan dengan tanggal sistem lain. Pengujian tidak mengirim data atau mengubah file CSV publik; impor fixture hanya localStorage konteks browser uji.

## Dataset & validasi
- Default: `public/data/jadwal-piket-desember-2026.csv` (81 penugasan, 27 tanggal aktif, byte identik dengan lampiran).
- Template valid satu hari: `public/data/template-jadwal.csv`.
- Header wajib tepat `assignment_id,date,member,task` (urutan boleh berbeda), UTF-8, delimiter koma, quoted fields/BOM/CRLF/LF didukung.
- ID unik stabil; tanggal ISO valid; anggota dinormalisasi trim + case ke konfigurasi tim; task hanya `masak_nasi`/`masak_lauk`.
- Konfigurasi empat anggota berada di `TEAM` pada `src/data.ts`. UI filter mengambil nama dari dataset, bukan daftar tombol hard-coded. Senin–Sabtu yang dimasukkan harus 1 nasi + 2 lauk, tiga anggota berbeda. Minggu tidak boleh bertugas. Kezia hanya nasi. Hari yang sama boleh hilang seluruhnya (status tidak ada data), tetapi tidak boleh diisi parsial.
- Import CSV, maksimum 2 MB: buka **Data jadwal & impor CSV**, pilih file, baca preview/errors, lalu **Terapkan dataset lokal**. Ditolak atomik jika invalid; dataset aktif tidak diganti. Baris error = record logis CSV dengan header baris 1, bukan nomor baris fisik ketika field mengandung newline.
- Opsi **Ingat dataset lokal di browser ini** menyimpan override dalam localStorage. Tanpa opsi ini dataset aktif hanya untuk sesi halaman. **Reset ke jadwal publik** menghapus override. Mode browser yang memblokir storage tetap dapat dipakai tanpa persistence.
- Impor lokal **tidak mengunggah file** dan tidak memperbarui pengguna lain. Link berbagi tidak memuat dataset lokal.
- Seluruh jadwal bersifat publik, filter nama bukan autentikasi. Jangan masukkan data sensitif.

### Menerbitkan perubahan jadwal
1. Ganti isi `public/data/jadwal-piket-desember-2026.csv`, tetap gunakan nama/path ini. Boleh berisi beberapa bulan.
2. Pertahankan `assignment_id` untuk tugas yang sama agar UID konsisten. Jangan rebalance jadwal tanpa persetujuan tim.
3. Jalankan test. Asersi seed pada tests sengaja mengunci jadwal awal; bila dataset resmi baru, perbarui fixture/asersi yang sesuai secara sadar.
4. `npm run build`, deploy **seluruh isi dist/**. Pengguna dengan override lokal perlu reset untuk melihat versi publik terbaru.

## Feed kalender publik
Build menghasilkan `dist/calendars/piket-ahmad.ics` dan feed setiap anggota lain dari **seluruh CSV publik**. Deploy folder calendars/ beserta semua output dist. Sajikan `.ics` dengan `Content-Type: text/calendar`, tanpa login atau redirect ke HTML fallback; file yang tidak ada harus 404. Google mengambil URL ini dari servernya, bukan browser pengguna. Caching/refresh Google tetap di luar kendali aplikasi. Contoh nginx tambahan di server block situs:

```nginx
location ^~ /calendars/ {
    types { text/calendar ics; }
    default_type text/calendar;
    add_header Cache-Control "no-cache";
    try_files $uri =404;
}
```
Untuk deployment domain root ganti prefix menjadi `/calendars/`.

## Deployment statis
`vite.config.ts` memakai `base: './'`: mendukung domain root maupun subfolder. URL subfolder harus diakhiri `/`. Upload **isi** `dist/`, bukan source root. Tidak ada proses Node yang perlu berjalan saat produksi.

### nginx (situs baru)
```nginx
server {
    listen 80;
    server_name piket.example.com;
    root /var/www/piket/dist;
    index index.html;
    location / { try_files $uri $uri/ =404; }
    location /data/ { add_header Cache-Control "no-cache"; }
    location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
}
```
Tambahkan HTTPS mengikuti hosting. File publik perlu readable oleh webserver: direktori 755, berkas 644. Lampiran unggahan kadang memiliki mode 600; `cp -a` dapat mempertahankannya dan menyebabkan CSV HTTP 403 meski halaman utama terbuka. Periksa URL CSV secara terpisah.

Deployment produksi memakai subdomain khusus **piket.ahmadzaenimubarok.my.id**, root `/var/www/piket.ahmadzaenimubarok.my.id`, dan HTTPS Let's Encrypt. Konfigurasi nginx tercatat di `docs/nginx-live.conf`. Entri aplikasi lama diarahkan 301 dengan query anggota/bulan tetap utuh; feed ICS lama tetap disajikan demi kompatibilitas langganan.

```bash
npm run build
sudo mkdir -p /var/www/piket.ahmadzaenimubarok.my.id
sudo cp -a dist/. /var/www/piket.ahmadzaenimubarok.my.id/
sudo chmod -R a+rX /var/www/piket.ahmadzaenimubarok.my.id
```
Cek halaman, JS/CSS, CSV, template, lalu ulangi suite browser pada URL live. Static host lain (Cloudflare Pages, Netlify, Vercel): build command `npm run build`, output `dist`; tidak perlu fungsi server atau environment secret. GitHub Pages: deploy artifact dist menggunakan workflow Pages, bukan root repository.

## Impor ke kalender pribadi & keterbatasan
**Google Calendar**: buka di komputer → Setelan → Impor & ekspor → pilih `.ics` → kalender tujuan → Impor. Login Google mungkin diperlukan. Dokumentasi: https://support.google.com/calendar/answer/37118 . Mengunduh file **bukan** berarti otomatis tersimpan. Bulk import desktop memerlukan tindakan pengguna, bukan satu klik API.

**Apple Calendar / Outlook**: gunakan buka/impor ICS jika didukung perangkat. Ketersediaan fungsi berbeda per platform; aplikasi tidak mendeteksi atau menjamin provider mendukung seluruh fitur.

Event all-day: UID stabil dari assignment_id, DTSTAMP UTC, DTSTART date, DTEND hari berikutnya exclusive, CRLF, escaping, line folding UTF-8 ≤75 octet dan alarm DISPLAY -PT6H. Konteks WIB/Asia/Jakarta, tetapi all-day mengikuti timezone kalender penerima. Target alarm adalah H-1 18.00 waktu lokal kalender. Provider dapat mengabaikan VALARM: **cek/atur reminder all-day H-1 pukul 18.00** pada kalender tujuan. Aplikasi tidak mengirim reminder.

Sebaiknya pakai kalender khusus Piket. Impor ulang bisa menimbulkan duplikasi; UID stabil **tidak menjamin** deduplikasi semua provider. Tidak ada sinkronisasi dua arah, push, generator, pertukaran jadwal, atau akun aplikasi. Langganan feed publik dapat diperbarui oleh Google sesuai jadwal refresh-nya; file ICS hasil unduh tidak tersinkron.

Impor langsung ke akun Google/Apple/Outlook dan alarm provider **belum diuji** karena tidak ada sesi kalender pribadi yang tersedia. Android diuji melalui emulasi Chromium, **bukan perangkat fisik**. Rincian di `docs/qa.md`.

## Struktur
- `src/data.ts`: parser, konfigurasi, validasi atomik.
- `src/selectors.ts`: tanggal WIB/date-only, filter, rekap, next duty, state URL.
- `src/calendar.ts`: rendering kalender/agenda.
- `src/ics.ts`: format RFC 5545, alarm dan download Blob.
- `src/main.ts`: UI, modal native, URL/share, localStorage/import.
- `src/styles.css`: token dan responsive styles.
- `tests/`: unit, parser independen iCalendar, contrast, browser interactions dan research capture.
- `docs/PRD.md`: sumber kebutuhan; `design-research.md`, `design-tokens.md`, screenshots dan pengukuran CSS: hasil riset sebelum UI.

Tidak ada dependency runtime selain Papa Parse. Playwright, axe, ical.js dan Vitest hanya dev dependencies dan tidak masuk bundle publik. Laporan QA memisahkan hasil otomatis dari keterbatasan yang belum diuji secara nyata.
