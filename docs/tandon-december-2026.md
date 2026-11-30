# Cek tandon — Desember 2026

## Perubahan dan alasan
- Anggota baru Cahyo dan Dinda ikut tugas cek tandon; 81 penugasan masak sebelumnya tidak berubah.
- Tambah 31 penugasan cek tandon pada 1–31 Desember 2026, termasuk Minggu. Rotasi: Cahyo → Dinda → Ahmad → Natan → Arfan → Kezia, berulang setiap enam hari. Cahyo enam giliran; lainnya lima. Kelanjutan berikutnya adalah Dinda pada 1 Januari, tetapi belum ada jadwal Januari yang dipublikasikan.
- Validator memisahkan aturan masak (Minggu libur, satu nasi dan dua lauk, tiga orang berbeda) dari cek tandon (maksimal satu petugas/hari). Seseorang dapat masak sekaligus cek tandon. CSV masak lama tetap valid dan override lokal lama tidak otomatis ditimpa.
- Kalender, agenda, detail tanggal, rekap dan ringkasan hari ini menampilkan jenis tugas baru. Tandon memakai warna hijau dari token yang sudah ada.

## Pencegahan event duplikat
- Tombol utama tetap langganan feed anggota, bukan API insert event atau impor salinan. URL feed tidak diganti dan tidak ditambah cache-busting/query unik.
- UID semua event masak sebelumnya dipertahankan tepat; event tandon mempunyai assignment_id/UID terpisah. Dua tugas Ahmad pada 3 Desember adalah dua event berbeda yang memang disengaja.
- Feed domain baru dan legacy diperbarui bersama. Pengguna yang sudah berlangganan cukup menunggu refresh Google; tidak perlu menambahkan kalender lagi.
- Feed setiap anggota tidak mengandung UID duplikat. Tidak mengklaim dapat mendeteksi/menghapus salinan manual di akun Google tanpa OAuth. Impor ICS berulang atau berlangganan kedua URL domain yang berbeda tetap dapat menggandakan tampilan; gunakan satu langganan saja. Peringatan ditampilkan di halaman dan dialog ekspor.
- Polling Google dan keberhasilan langganan terautentikasi belum diuji dalam akun pengguna; browser QA mengintersep navigasi Google secara eksplisit, bukan menyimulasikan penyimpanan event.

## Verifikasi nyata
- RED: tes baru gagal pada jenis tugas/anggota yang belum dikenal dan ketiadaan rotasi; browser produksi lama gagal menemukan Cahyo.
- GREEN: 45 unit tests lulus di 8 file; TypeScript dan build Vite lulus.
- Browser produksi: enam filter anggota; Ahmad tanggal 3 punya lauk dan tandon; Kezia tanggal 6 punya tandon tanpa masak; link langganan stabil sesudah reload; panduan tidak menambah ulang; tidak ada horizontal overflow mobile atau runtime error.
- Keenam feed HTTPS domain baru/legacy HTTP 200 text/calendar, UID set identik dan unik: Ahmad/Natan/Arfan masing-masing 30, Kezia 11, Cahyo 6, Dinda 5.
- CSV produksi identik byte-for-byte dengan sumber. Screenshot desktop 1440px dan mobile 390px diperiksa; badge tandon terbaca termasuk Minggu. Impeccable detector mengembalikan [] untuk perubahan ini.

Deploy: dist ke /var/www/piket.ahmadzaenimubarok.my.id/; dist/calendars ke /var/www/konten.ahmadzaenimubarok.my.id/piket-calendar/calendars/.
