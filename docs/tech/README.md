# Teknis — SSW Trainer

Status: stack DISETUJUI user 2026-12-15 (Next.js + Supabase + Vercel). Hosting video masih ditunda (A04.08).

## Stack
| Lapisan | Usulan | Alasan |
| --- | --- | --- |
| Frontend | Next.js (App Router) + PWA | Satu kode untuk web & TWA; user sudah punya pengalaman Next.js; SSR untuk landing/SEO |
| Backend | Next.js route handlers / server actions | Monolit, cukup untuk < 500 siswa |
| DB + Auth | Supabase (Postgres + Auth + RLS) | Gratis/murah di skala kecil, RLS untuk melindungi soal berbayar |
| Video | Bunny Stream atau YouTube unlisted [KEPUTUSAN DIBUTUHKAN] | Bunny: token URL, lebih aman; YouTube: gratis, mudah disalin |
| Hosting | Vercel | Deploy otomatis, preview |
| Android | Trusted Web Activity (Bubblewrap) | Bungkus PWA ke Play Store tanpa kode native |
| AI terjemahan | Claude API (batch, sekali per soal), hasil disimpan di DB | Tidak ada biaya per klik siswa |

## Skema data ringkas
- `profiles` (id, nama, no_wa, role: admin|siswa (editor ditunda), aktif_sampai, catatan)
- `devices` (user_id, device_id, terakhir_login) — 1 baris aktif per user
- `sectors` → `packages` (judul, urutan, gratis?) → `questions` (teks_ja dengan ruby, opsi[4], kunci, status: draft|reviewed|published)
- `translations` (question_id, lang, teks, opsi[], sumber: ai|manusia, reviewed_by)
- `videos` (judul, url/asset_id, urutan)
- `attempts` (user_id, package_id, mode: latihan|simulasi|harian, mulai, selesai, skor) + `answers` (attempt_id, question_id, pilihan, benar, dijawab_pada)
- `terms` (kanji, furigana, arti_id, kategori, contoh_ja ADR-01, contoh_id, sector_id; 0018) — kartu flashcard
- Gambar soal: bucket publik `gambar-soal` (tulis khusus admin), `questions.gambar_url` = URL publik (0018)
- Konten langsung (tanpa alur impor): JSON di `supabase/content/` dimuat lewat RPC admin `admin_muat_konten` (0019), skrip di `scripts/konten-*/`
- `card_states` (user_id, term_id, kotak 0-5, jatuh_tempo, benar_total, salah_total)
- `card_reviews` (user_id, term_id, benar, dijawab_pada) — bahan analitik
- `daily_stats` (user_id, tanggal WIB, kartu, soal, benar, target_tercapai, kartu_habis) — diisi saat jawaban masuk; dasar streak dan kalender. Simulasi: jawaban boleh diganti sampai selesai, `answers` disembunyikan selama berjalan, `benar` baru ditambah saat ditutup (0028)

## Keputusan penting (ADR singkat)
- **ADR-01 Furigana** (diputuskan 2026-12-15): simpan sebagai `漢字[かんじ]` di `teks_ja` dan `opsi`; klien merender ke `<ruby>` lewat `src/lib/furigana.tsx`. Tidak ada HTML mentah dari data (aman dari injeksi). Hanya kanji yang diberi kurung; kana tidak.
- **ADR-02 Kunci jawaban tidak dikirim ke klien sebelum dijawab**: penilaian di server, supaya kunci tidak bisa dibaca dari DevTools.
- **ADR-03 1 akun 1 sesi aktif (diputuskan user 2026-12-15)**: login kedua ditolak selama sesi pertama masih aktif; setelah logout/sesi berakhir boleh login dari HP lain. Sesi macet kedaluwarsa otomatis (heartbeat/timeout, angka ditentukan saat build) dan admin bisa memutus sesi dari panel. Bukan kunci permanen ke satu HP.
- **ADR-04 Terjemahan AI saat impor, bukan saat diklik**.
- **ADR-05 Soal gratis dibatasi di server**, bukan hanya disembunyikan di UI.
- **ADR-06 Jadwal flashcard (usulan)**: kotak bertingkat (Leitner). Jarak hari per kotak 0→5: 0, 1, 3, 7, 12, 19. Benar = naik satu kotak, salah = kembali ke kotak 1. Angka disimpan sebagai konfigurasi supaya bisa diubah tanpa deploy. FSRS dipertimbangkan di rilis 2 setelah ada data `card_reviews`.
- **ADR-07 Batas hari = 00:00 WIB (Asia/Jakarta)** untuk target, streak, dan `daily_stats`. Siswa yang sudah di Jepang: [KEPUTUSAN DIBUTUHKAN, rilis 2].
- **ADR-08 Pengecoh flashcard**: 3 pilihan salah diambil dari kartu dengan kategori yang sama, supaya tidak terlalu mudah ditebak.
- **ADR-09 Streak**: dihitung dari `daily_stats`; satu hari tanpa target dalam jendela 7 hari dimaafkan, hari kedua memutus. Target hari tercapai = (kartu >= target atau `kartu_habis`) dan soal >= target; `kartu_habis` dicatat trigger saat tidak ada lagi kartu yang bisa dibuka hari itu (0030, 2026-12-23). `rekor_streak()` = streak terpanjang dengan aturan sama; `capaian_hari()` = istilah yang pertama kali benar + soal yang dulu salah lalu benar hari ini (0031).

## Estimasi biaya bulanan (< 500 siswa)
Supabase free/Pro, Vercel Hobby/Pro, hosting video, domain, akun Google Play Developer (sekali bayar). Angka pasti: cek harga resmi saat memilih [A04.07].
