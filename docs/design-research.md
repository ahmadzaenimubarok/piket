# Riset desain — sebelum implementasi UI
Diakses 27 November 2026 (WIB). Situs dibuka menggunakan Chromium headless, viewport desktop 1360×960 dan mobile 390×844. Bukti screenshot lokal dan computed CSS berada di folder ini; data mentah: `research-measurements.json`. Tidak ada akun dibuat atau booking dikirim.

## 1. Cal.com — referensi utama
- URL awal https://cal.com/rick → https://cal.com/rick/get-rick-rolled?user=rick&layout=mobile (HTTP 200).
- Screenshot: `cal-desktop.png`, `cal-mobile.png`.
- Yang diperiksa: **halaman booking interaktif asli**, bukan galeri. Kalender bulanan di tengah, konteks di kiri, detail tanggal/slot di kanan; mobile menumpuk informasi.
- Layout: batas tipis, whitespace tenang, navigasi bulan rapat dengan grid, seleksi tanggal berkontras kuat. Calendar/view switch dipisahkan dari isi.
- Typography terukur: main Inter 16/24 px 400; judul 20/28 px 600; tanggal 14/20 px; kontrol 14 px. Text rgb(60,62,68), surface putih, tanggal terpilih rgb(41,41,41); radius tanggal 8 px, tombol 10 px. Ini computed CSS, bukan tebakan.
- Kelebihan: satu keputusan waktu, fokus tanggal sangat jelas; panel detail tidak menimpa kalender.
- Kekurangan: slot jam dan metadata booking berlebihan untuk piket; kontrol ikon kecil tidak seluruhnya sesuai target 44 px kami; minggu mulai Minggu berbeda dari PRD.
- Diadopsi: kalender sebagai isi utama, detail samping desktop/bawah mobile, hirarki 20/28 dan body 16/24, radius kontrol 8 px, permukaan putih dan seleksi tegas. Tidak menyalin merek/font proprietary, urutan Minggu atau slot jam.

## 2. TimeTree — referensi sekunder kelompok
- https://timetreeapp.com/intl/en/ → /intl/en (HTTP 200).
- Screenshot: `timetree-desktop.png`, `timetree-mobile.png`.
- Yang diperiksa: **situs pemasaran asli dengan gambar produk**, bukan aplikasi login. Interaksi kalender pada gambar tidak diklaim diuji. Menu mobile dan layout halaman dirender.
- Layout: headline singkat dan screenshot kalender berbagi; filter kelompok pada preview membuat konsep anggota mudah dipahami. Baris event berwarna membantu skan, bukan dashboard statistik.
- Terukur dari DOM situs: body system sans 16 px 400, text rgb(26,27,28), surface putih; CTA rgb(32,216,140), padding 16×22 px dan radius 8 px. Header menu 15/21 px 700.
- Kelebihan: bahasa kelompok dan warna tugas; mobile satu kolom tanpa horizontal overflow (390 px).
- Kekurangan: gradient besar, ilustrasi dan promosi memakan viewport; bukan pola yang tepat untuk langsung cek piket.
- Diadopsi: konsep filter kelompok menjadi filter nama, aksen hijau **digelapkan untuk AA**, label tugas tetap wajib. Tidak mengambil ilustrasi, gradient, atau CTA download aplikasi.

## 3. Proton Calendar — referensi sekunder agenda
- https://proton.me/calendar (HTTP 200).
- Screenshot: `proton-desktop.png`, `proton-mobile.png`.
- Yang diperiksa: **halaman produk publik dengan preview agenda**; aplikasi kalender terautentikasi tidak diakses. Preview agenda menonjolkan judul kegiatan dan detail terpisah.
- Terukur pada DOM marketing: body ProtonSans 16/24 px; background rgb(247,245,255); tautan primer rgb(109,74,255), tombol 14/21.98 px 600 dengan padding 8×20 px. Tidak menganggap nilai ini token internal aplikasi kalender.
- Kelebihan: preview agenda kronologis, detail mudah dibaca, komunikasi privasi jelas.
- Kekurangan: hero, banner promo dan warna brand tak perlu untuk utilitas rumah; login bukan scope.
- Diadopsi: agenda alternatif ringkas dan penjelasan impor/reminder yang jujur; tidak mengadopsi purple branding atau hero.

## Arah final
Operate, bukan landing page. Kandidat: papan piket dapur; agenda kertas; kalender editorial; tabel roster; booking minimalist; shared-family calendar. Dipilih **papan piket bersih** dengan struktur kalender-detail Cal.com, aksen hijau kelompok TimeTree yang diturunkan saturasi/luminansinya, dan agenda kronologis sebagai alternatif. Background netral hangat untuk lingkungan rumah yang terang. Satu CTA ekspor; data/import ditempatkan pada disclosure sekunder.

Ukuran spacing layout keseluruhan dari screenshot bersifat **interpretasi**, bukan token terukur: gutter 24 px, jarak bagian 32 px, detail 280 px. Semua keputusan adaptasi tercatat di design-tokens.md. Tidak menyalin identitas, logo, foto atau aset referensi.
