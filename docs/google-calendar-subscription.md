# Redirect Google Calendar dan feed statis

Permintaan lanjutan pengguna: tombol utama langsung menuju Google Calendar, bukan mengunduh file terlebih dahulu.

## Implementasi
- Aksi utama adalah anchor ke Google Calendar render dengan parameter `cid` berisi URL webcal feed anggota. Tautan membuka tab baru; tanpa anggota pilihan, modal meminta nama dahulu.
- Feed terpisah Ahmad/Natan/Arfan/Kezia dibuat pada build dari CSV publik, bukan dari localStorage; jumlah event 25/25/25/6. Parser dan generator ICS yang sudah diuji dipakai ulang. UID stabil, tanggal dan pembagian tugas tidak diubah.
- Kalender ditambahkan sebagai langganan read-only terpisah, bukan salinan event ke kalender utama dan bukan sinkronisasi dua arah. Google menentukan refresh; tidak menjanjikan real-time, alarm provider atau bypass konfirmasi/login.
- Mode impor lokal tidak menawarkan link Google agar tidak mengirim feed publik yang berbeda. Tetap tersedia download ICS; ekspor semua/bulan ini tetap berjalan.
- Feed publik HTTPS memberi `text/calendar`, status 200, Cache-Control no-cache. Prefix nginx khusus `/piket-calendar/calendars/` di situs konten; tidak menambah backend aplikasi.
- Unduh ICS tetap tersedia sebagai opsi sekunder. Modal memiliki fallback URL HTTPS untuk fitur “Dari URL” Google Calendar desktop, jika shortcut/aplikasi HP tidak bekerja.

## Bukti dan batas uji
- Unit test memeriksa URL cid, path subfolder, penolakan anggota kosong/unknown serta parse feed tiap anggota dengan ical.js.
- Browser test memeriksa klik tombol benar-benar membuka target Google (intercept eksplisit hanya untuk pengujian navigasi), seluruh feed live tanpa login dan member isolation, wajib pilih nama, dan proteksi local override. Hasil `subscription-results.json`.
- Navigasi tambahan **tanpa intercept** benar-benar mencapai HTTP 200 halaman login Google Calendar; parameter continue mempertahankan URL cid anggota. **Tidak ada akun yang login dan konfirmasi langganan belum diuji.** Tidak mengklaim jadwal telah tersimpan di akun siapa pun.
- Seluruh suite lama tetap dijalankan untuk memastikan ICS, kalender/filter, impor, keyboard, kontras dan mobile tidak rusak.
- Penambahan dari Chrome Android fisik/iOS dan reminder provider belum diuji.

## Sumber yang dibuka
- Google resmi: https://support.google.com/calendar/answer/37100?hl=en — kalender publik melalui URL, penambahan dari browser komputer, lalu tampil di Other calendars.
- Shortcut cid (sumber praktik, bukan dokumentasi API resmi): https://til.simonwillison.net/ics/google-calendar-ics-subscribe-link — format render?cid=webcal:// dan prompt konfirmasi.
- Diskusi kompatibilitas/mobile: https://stackoverflow.com/questions/71595047/google-url-to-subscribe-to-a-calendar . Karena perilakunya tergantung Google/perangkat, fallback URL resmi tetap disediakan.
