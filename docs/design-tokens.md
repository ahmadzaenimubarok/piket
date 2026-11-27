# Design tokens
Ditetapkan setelah riset dan sebelum implementasi UI, 27 November 2026. Source of truth implementasi: `src/styles.css`, CSS custom properties.

## Provenance
Terukur Cal.com: surface #fff, judul 20/28 600, body 16/24 400, tanggal 14/20, radius tanggal 8 px. Terukur TimeTree: text #1a1b1c, system sans, control radius 8 px. Nilai berikut yang berbeda adalah **adaptasi produk**, bukan hasil ekstraksi literal: hijau primer dibuat lebih gelap untuk AA; warna tugas diciptakan untuk dua role; ukuran kontrol dinaikkan ke 44 px. Font system sans dipilih karena utilitas, ringan, tidak perlu jaringan eksternal, dan grounded pada TimeTree (bukan display face).

## Warna
- `--background: #f7f8f5` — netral hangat (adaptasi).
- `--surface: #ffffff` — terukur kedua referensi.
- `--text: #1a1b1c` — terukur TimeTree.
- `--muted: #58635d` — adaptasi teks sekunder hijau-abu, AA.
- `--border: #dce1dc` — adaptasi pemisah dekoratif (bukan indikator kontrol tunggal).
- `--control-border: #7b8780` — batas kontrol interaktif.
- `--primary: #235c42`, `--primary-hover: #194730`, `--primary-soft: #eaf2ec` — adaptasi aksen kelompok TimeTree.
- `--task-rice: #755019`, `--rice-soft: #fbf1dd` — label Nasi.
- `--task-side: #285b78`, `--side-soft: #eaf2f8` — label Lauk.
- `--focus: #1e6246` — outline 3 px, offset 3 px, bukan warna saja.
- `--error: #9c3027`, `--error-soft: #fff1ee`.
Kontras semua pasangan teks/permukaan diuji dalam automated QA; tidak menuntut separator dekoratif 4.5:1. Kontrol aktif memiliki batas/outline kontras ≥3:1. Role selalu disertai kata Nasi/Lauk, bukan warna saja.

## Tipografi
`--font: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
Body 16/24 400; judul aplikasi 20/28 600; bulan 28/36 600 desktop, 24/32 mobile; heading detail 20/28 600; small 14/20; micro 12/18 untuk indikator. Weight 400/500/600/700, angka tabular. Tracking heading -0.02em. Tidak ada font remote.

## Geometri
Spacing custom props `--space-1..8`: 4,8,12,16,20,24,32,48 px (adaptasi 4 px rhythm). Radius `--radius:8px` (Cal tanggal/TimeTree CTA), surface calendar tidak pakai kartu berlapis; dialog radius 8. Shadow `--shadow:0 12px 40px rgb(26 27 28 / .16)` hanya dialog. Main max 1160 px, gutter 24 desktop, 16 mobile; breakpoint 760 px (adaptasi), desktop kalender+detail 1fr/280px. Kalender mobile 7 equal columns, sel minimal 44×72 px pada 360px; kontrol umum min-height 44 px, tombol ikon min-width 44 px. Tidak mengecilkan target sentuh untuk muat.

## States
Hover: background primary-soft/peningkatan gelap CTA. Focus-visible: outline focus 3px + offset 3px. Selected: inset outline primary 2px dan aria-pressed; hari ini lingkaran angka + teks aksesibel. Disabled: opacity .55, cursor not-allowed, native disabled. Loading: role status, bukan skeleton berulang. Error: role alert + pesan tindakan dan retry. Empty: sebutkan bulan/nama, bedakan tidak ada data dengan libur Minggu. Dialog native menahan fokus, Esc menutup dan mengembalikan fokus. Reduced motion dihormati; tidak ada animasi dekoratif.

## Revisi clean UI — nilai aktif menggantikan baseline di atas
Atas feedback pengguna: kurangi penjelasan dan metadata yang selalu terlihat. Tetap memakai riset yang sama, tanpa riset fiktif baru.
- Background/surface putih #ffffff; border dekoratif #e5e8e5; warna teks, fokus dan dua role tidak diubah.
- Radius kontrol 6px; dialog 8px. Tidak ada kartu ringkasan atau panel samping permanen.
- Main max 1008px termasuk gutter; kalender full width. Sel desktop minimum 92px tinggi, mobile 74px.
- Judul aplikasi 18/26px; bulan desktop 24/32px, mobile 21/28px. Semua kontrol tetap target 44px.
- Filter nama tab underline, bukan deretan kartu/pill. Calendar/agenda menjadi kontrol teks rendah bobot.
- Rekap dan pengelolaan data closed disclosure. Detail hari baru muncul setelah memilih tanggal.
- CTA singkat “Tambahkan ke kalender”, mempertahankan aria-label ekspor seluruh jadwal. Mobile CTA di bawah kalender dengan sticky bottom.
- Instruksi lengkap impor/pengingat di disclosure modal. Peringatan singkat tetap terlihat; fungsi ICS tidak berubah.

