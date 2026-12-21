# Penyesuaian roster 22–31 Desember 2026

- Jadwal 1–21 Desember tetap utuh. Natan tidak lagi mendapat penugasan pada 22–31 Desember; filter dan URL kalender historisnya tetap tersedia.
- Ahmad dan Arfan sama-sama bertugas masak lauk pada sembilan hari masak. Giliran nasi Kezia → Ahmad → Arfan (masing-masing tiga). Giliran tandon Dinda → Cahyo → Ahmad → Arfan; Minggu 27 hanya tandon. Nasi dan tandon tidak jatuh ke orang yang sama pada hari yang sama.
- Validasi membolehkan nasi dan lauk oleh orang yang sama pada tanggal yang sama, tetapi tetap mewajibkan satu nasi, dua petugas lauk berbeda, maksimal satu tandon, dan menolak duplikasi per orang/tanggal/tugas.
- ID tugas yang tidak berubah dipertahankan agar URL langganan dan UID tetap stabil. Sebelum rilis, host legacy `konten` tidak mempunyai vhost dan direktori feed aktif; endpoint HTTP 404 dan sertifikat HTTPS tidak cocok. Rilis ini hanya memperbarui host Piket yang aktif, tanpa mencoba mengaktifkan kembali domain lama.
