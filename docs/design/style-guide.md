# Style Guide — SSW Trainer

Status: 2026-12-15. Desain Stitch diterapkan; nilai token ada di `src/app/globals.css` (sumber kebenaran).

## Prinsip
- HP Android murah, layar 360 px, sinyal lemah: halaman ringan, tanpa animasi berat.
- Teks Jepang adalah konten utama: font Jepang yang jelas, furigana terbaca (min. 11 px), baris lega.
- Satu tangan: tombol pilihan jawaban besar (min. 48 px tinggi), area tekan penuh selebar layar.
- Benar/salah tidak hanya warna: ikon ✓/✗ + teks.

## Token (lihat globals.css)
- Warna: hijau `#2F7A4A` (primer, benar), merah `#C0392B` (salah), amber (peringatan/timer). Terang dan gelap mengikuti pengaturan perangkat; tidak ada toggle (keputusan 2026-12-15).
- Tipografi: Nunito (UI), Noto Sans JP via next/font, tanpa preload (Jepang). Soal 22/44 px, furigana 11 px, `ruby-align: center`.
- Radius 8/12/16/20 px, jarak 4–24 px, tombol min. 48 px, lip bawah 4 px untuk tombol/kartu pilihan.
- Ikon: SVG inline di `src/components/ui.tsx` (tanpa font ikon dari CDN). Tambah ikon = tambah path di `ICON_PATH`.

## Komponen inti
Kartu soal (nomor, teks + ruby, tombol terjemahan), tombol pilihan (normal/dipilih/benar/salah/terkunci), bar skor Benar/Salah, timer, navigasi nomor soal, kartu paket (terkunci/terbuka/progres), layar hasil.

## Aksesibilitas
Kontras WCAG AA, fokus keyboard terlihat, label pada tombol ikon, `lang="ja"` pada teks Jepang.

## Hasil audit 360 px (2026-12-15)
Login, kuis (belum dijawab, benar/salah, terjemahan terbuka), navigasi bawah: tidak overflow, kontras terang/gelap baik, tombol ≥48 px, furigana terbaca. Perbaikan: line-height soal 44 px agar furigana baris berikut tidak menempel.
