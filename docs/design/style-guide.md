# Style Guide — SSW Trainer

Status: KERANGKA 2026-12-12. Nilai token [KEPUTUSAN DIBUTUHKAN].

## Prinsip
- HP Android murah, layar 360 px, sinyal lemah: halaman ringan, tanpa animasi berat.
- Teks Jepang adalah konten utama: font Jepang yang jelas, furigana terbaca (min. 11 px), baris lega.
- Satu tangan: tombol pilihan jawaban besar (min. 48 px tinggi), area tekan penuh selebar layar.
- Benar/salah tidak hanya warna: ikon ✓/✗ + teks.

## Token (isi saat desain)
- Warna: primer, latar, teks, benar, salah, peringatan (timer < 5 menit).
- Tipografi: font UI (Latin), font Jepang (mis. Noto Sans JP), ukuran soal ≥ 18 px.
- Radius, jarak, bayangan.

## Komponen inti
Kartu soal (nomor, teks + ruby, tombol terjemahan), tombol pilihan (normal/dipilih/benar/salah/terkunci), bar skor Benar/Salah, timer, navigasi nomor soal, kartu paket (terkunci/terbuka/progres), layar hasil.

## Aksesibilitas
Kontras WCAG AA, fokus keyboard terlihat, label pada tombol ikon, `lang="ja"` pada teks Jepang.
