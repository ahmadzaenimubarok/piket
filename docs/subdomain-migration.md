# Migrasi subdomain

Alamat utama: https://piket.ahmadzaenimubarok.my.id/ . Source tetap `/home/ubuntu/piket-calendar`, output `dist/` disalin ke `/var/www/piket.ahmadzaenimubarok.my.id/`.

- DNS piket telah menunjuk origin 43.173.48.121, jadi tidak diperlukan perubahan record DNS.
- nginx virtual host khusus dan sertifikat Let's Encrypt dipasang. SAN sertifikat memuat hostname persis; HTTPS diverifikasi tanpa bypass TLS.
- HTTP domain baru redirect ke HTTPS. HTML dan CSV memakai no-cache; asset hashed cache immutable; feed `/calendars/piket-{member}.ics` berjenis text/calendar dan unknown feed 404.
- Entry lama `https://konten.ahmadzaenimubarok.my.id/piket-calendar/` (dengan atau tanpa slash) redirect 301 ke root domain baru dan mempertahankan query anggota/bulan.
- Feed lama di `/piket-calendar/calendars/` tetap 200, tidak dialihkan atau dihapus; langganan Google yang sudah memakai URL lama tetap dapat mengambil jadwal. Saat memperbarui jadwal, deploy feed baru juga ke lokasi legacy ini selama masa kompatibilitas.
- Link Google dan share dirakit dari URL halaman, sehingga domain baru otomatis memakai feed domain baru. Seluruh suite browser, subscription dan clean hierarchy diulang pada URL baru. Hasil JSON/log terbaru berada di folder docs.
- localStorage dipisahkan oleh origin browser: preferensi/override lokal pada domain lama tidak otomatis pindah ke domain baru; CSV publik tidak berubah.

## Update produksi berikutnya
Jalankan build, salin seluruh dist ke root baru, pastikan read/traverse permission untuk nginx. Pertahankan kompatibilitas feed lama dengan menyalin `dist/calendars/` ke `/var/www/konten.ahmadzaenimubarok.my.id/piket-calendar/calendars/` juga; jangan hanya memperbarui UI baru dan membiarkan pelanggan URL lama memakai jadwal usang.

## Verifikasi
Root HTTPS 200; HTTP→HTTPS; old entry 301 dengan query tetap; 4 feed baru 200 dengan 25/25/25/6 event; old feed tetap 200; UID dibandingkan antara feed baru/lama; sertifikat SAN hostname tepat. Tidak mengklaim konfirmasi kalender dalam akun Google atau perilaku alarm provider.
