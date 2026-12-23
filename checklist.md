# Checklist — SSW Trainer

Sumber kebenaran tunggal. Diperbarui 2026-12-12. Gerbang: `docs/app-profile.md`.

## A01 Produk & Perencanaan

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A01.01 | Masalah yang diselesaikan ditulis | P0 | DONE | M0 | docs/prd.md bagian 1 (2026-12-12) |
| A01.02 | Target user dan persona | P0 | REVIEW | M0 | docs/prd.md bagian 2; persona siswa disusun dari referensi, konfirmasi user |
| A01.03 | Analisis kompetitor (tg2pertanian, app JFT/SSW lain, LPK online) | P1 | WIP | M0 | rs-nihongo dicek 2026-12-12: SRS kosakata max 19 hari, dinilai sistem, dosis 15/30 menit, N4-N2 Rp949rb-1,89jt per 3 bln. Sisa: tg2pertanian detail, app Play Store |
| A01.04 | Value proposition | P1 | REVIEW | M0 | docs/prd.md bagian 3 |
| A01.05 | Scope MVP, rilis 2, tidak dikerjakan | P0 | REVIEW | M0 | docs/prd.md bagian 4; fitur pembeda belum disetujui |
| A01.06 | Sektor pertama dipilih | P0 | REVIEW | M0 | Pertanian (asumsi dari referensi), konfirmasi user |
| A01.07 | Format ujian asli sektor terpilih diverifikasi dari sumber resmi (jumlah soal, durasi, bagian teori/praktik, nilai lulus) | P0 | REVIEW | M0 | Dicek 2026-12-15. SSW 1号 Pertanian: ±70 soal (termasuk soal tidak dinilai), 60 menit, CBT Prometric, penyelenggara NCA (asat-nca.jp); bagian teori + "praktik" berbasis gambar/foto + menyimak Jepang; 2 bidang (耕種 tanaman, 畜産 ternak), satu paket per bidang; bahasa Jepang/Inggris/Indonesia, TANPA furigana; ulang tunggu 45 hari. Sumber: moj.go.jp/isa/content/930005135.pdf, prometric-jp.com/en/ssw/test_list/archives/5. BELUM ADA: nilai lulus (tidak dipublikasikan), rasio soal per bagian. Soal contoh resmi: asat-nca.jp/jp/ews/uploads/2021/07/sample.pdf |
| A01.08 | User stories dan kriteria selesai | P1 | DONE | M0 | docs/prd.md bagian 5 (2026-12-12) |
| A01.09 | Metrik sukses dengan target angka | P1 | DONE | M0 | Disetujui user 2026-12-15: beta 10-20 siswa LPK aktif ≥3 hari/minggu, 60% menyelesaikan 1 paket penuh dalam 4 minggu |
| A01.10 | Harga dan masa aktif akun | P0 | DONE | M0 | Struktur disetujui user 2026-12-15: harga flat untuk semua paket; masa aktif 1/3/6 bulan + tanggal bebas, diatur admin per akun; perpanjangan = transfer lagi, harga sama, konten berbayar terkunci saat habis. Angka rupiah: lihat A01.14 |
| A01.14 | Angka harga rupiah per masa aktif (1/3/6 bulan) | P1 | TODO | M1 | Diisi belakangan; sistem tidak bergantung pada angka |
| A01.11 | Roadmap bertanggal disetujui | P1 | REVIEW | M0 | roadmap.md, tanggal masih usulan |
| A01.12 | Daftar risiko | P1 | DONE | M0 | docs/prd.md bagian 8 (2026-12-12) |
| A01.13 | Anggaran waktu dan biaya | P2 | TODO | M0 | |

## A02 Brand & Identitas

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A02.01 | Nama final dicek (domain, Play Store, merek PDKI) | P0 | TODO | M0 | Hindari nama/logo yang mirip lembaga ujian resmi. Menunggu 1-3 nama kandidat dari user (2026-12-15) |
| A02.02 | Logo | P1 | TODO | M3 | |
| A02.03 | Favicon 32 px, apple-touch 180 px, PWA 192 dan 512 px (+ maskable) | P1 | WIP | M3 | |
| A02.04 | Ikon Play Store 512 px + feature graphic 1024x500 | P1 | TODO | M5 | Cek ukuran di dokumentasi Play Console saat membuat |
| A02.05 | Palet warna dan tipografi (termasuk font Jepang) | P1 | DONE | M0 | docs/design/style-guide.md |
| A02.06 | Tone bahasa (santai, sederhana, untuk lulusan SMA) | P2 | TODO | M0 | |
| A02.07 | Gambar Open Graph untuk dibagikan di WA/FB | P2 | TODO | M5 | Promosi utama kemungkinan lewat WA dan FB group |
| A02.08 | Landing page | P1 | TODO | M3 | |
| A02.09 | Email dengan domain sendiri | P3 | TODO | M6 | |

## A03 UX & Desain

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A03.01 | User flow: coba gratis, login, paket, latihan, simulasi, hasil | P0 | TODO | M0 | |
| A03.02 | Sitemap | P1 | TODO | M0 | |
| A03.03 | Wireframe layar inti | P1 | WIP | M0 | Prompt Google Stitch 18 layar: docs/design/stitch-prompts.md (2026-12-12) |
| A03.04 | Design system (token, komponen kartu soal, tombol pilihan, timer) | P1 | TODO | M1 | |
| A03.05 | Desain detail semua layar | P1 | TODO | M2 | |
| A03.06 | Keadaan kosong, loading, error, sesi habis, akun kedaluwarsa | P1 | TODO | M2 | |
| A03.07 | Responsif sampai 360 px, tombol min. 48 px | P0 | DONE | M2 | Audit 360 px 2026-12-15 (login, kuis, nav) |
| A03.08 | Aksesibilitas WCAG AA; benar/salah tidak hanya warna | P1 | TODO | M4 | |
| A03.09 | Furigana terbaca di HP kecil | P0 | DONE | M2 | Furigana 11 px terbaca di 360 px; ADR-01 diputuskan |
| A03.10 | UX writing Bahasa Indonesia | P2 | TODO | M3 | |
| A03.11 | Uji ke 5 calon pekerja migran | P1 | TODO | M3 | Rekrut dari LPK |

## FTX Pengalaman Pengguna Pertama

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| FTX.01 | Target time-to-value: soal pertama terjawab < 30 detik dari landing | P1 | TODO | M0 | Usulan |
| FTX.02 | Tombol "Coba 20 soal gratis" di atas layar landing | P0 | DONE | M2 | |
| FTX.03 | Setelah soal 20: ringkasan skor + tombol hubungi admin (WA) | P0 | DONE | M2 | Lihat A15/X.15 soal aturan Play Store. Tombol WA muncul bila NEXT_PUBLIC_ADMIN_WA terisi |
| FTX.04 | Login pertama: penjelasan singkat mode Latihan vs Simulasi | P2 | TODO | M3 | |
| FTX.05 | Uji pengamat-diam 5 pengguna baru | P1 | TODO | M3 | |

## A04 Arsitektur & Teknologi

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A04.01 | Platform: PWA + TWA Play Store | P0 | DONE | M0 | Konfirmasi user 2026-12-12 |
| A04.02 | Stack frontend, backend, DB dipilih dengan alasan | P0 | DONE | M0 | Disetujui user 2026-12-15: Next.js + Supabase (hosting Vercel). Detail di docs/tech/README.md |
| A04.03 | Diagram arsitektur | P2 | TODO | M0 | |
| A04.04 | Monolit modular | P1 | DONE | M1 | |
| A04.05 | Penilaian jawaban di server; kunci tidak dikirim sebelum dijawab | P0 | DONE | M1 | ADR-02 |
| A04.06 | Konfigurasi dan secret (env) | P0 | DONE | M1 | |
| A04.07 | Estimasi biaya server, video, AI per bulan | P1 | TODO | M0 | Cek harga resmi saat memilih |
| A04.08 | Hosting video dipilih (Bunny Stream / YouTube unlisted / lain) | P1 | TODO | M0 | [KEPUTUSAN DIBUTUHKAN] |
| A04.09 | Target skala < 500 siswa | P2 | DONE | M0 | G-SCALE, konfirmasi user 2026-12-12 |

## A05 Fondasi Proyek

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A05.01 | Repository git dan strategi branch | P0 | DONE | M1 | |
| A05.02 | Lint dan format otomatis | P1 | DONE | M1 | |
| A05.03 | CI menjalankan tes di setiap push | P1 | DONE | M1 | .github/workflows/ci.yml: tsc+eslint + tes DB (2026-12-17) |
| A05.04 | README cara menjalankan | P1 | DONE | M1 | |
| A05.05 | Skrip dev satu perintah | P2 | TODO | M1 | |
| A05.06 | Data seed (1 paket contoh, akun admin dan siswa uji) | P1 | DONE | M1 | |
| A05.07 | Definisi "selesai" | P2 | TODO | M1 | |

## A06 Auth & Akun

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A06.01 | Login (username/no WA + password) | P0 | DONE | M1 | Tanpa daftar mandiri. 0016 (L2): akun auth tanpa profil tidak bisa baca apa pun + claim_session ditolak; uji penjaga_signup.sql. User wajib matikan "Allow new users to sign up" di dashboard Supabase |
| A06.02 | Akun dibuat admin, password awal wajib diganti | P1 | DONE | M1 | |
| A06.03 | Lupa password = reset oleh admin | P1 | DONE | M3 | Tanpa email/SMS di rilis 1 |
| A06.04 | Sesi dan refresh token | P0 | DONE | M1 | |
| A06.05 | Masa aktif akun; kedaluwarsa menutup konten berbayar | P0 | DONE | M2 | RLS has_paid_access + start_attempt sejak 0001; UI paket berbayar terkunci; uji supabase/tests/akses_kedaluwarsa.sql (2026-12-15) |
| A06.06 | 2FA untuk akun admin | P1 | TODO | M3 | Naik dari P2/M4 (2026-12-15): admin bisa ubah masa aktif = kontrol akses berbayar |
| A06.07 | Hapus akun atas permintaan | P0 | TODO | M5 | UU PDP; Play wajib jalur hapus akun di app + tautan web di Data safety, termasuk akun buatan admin (answer/13327111) |
| A06.08 | Rate limit percobaan login | P0 | DONE | M1 | Maju dari M4 (2026-12-15): dibangun bersama auth, bukan ditambal belakangan. 0015: login_ok dihapus (bisa dipanggil anonim untuk mereset hitungan) |
| A06.09 | 1 akun 1 perangkat: perilaku login di HP kedua diputuskan (tolak vs keluarkan yang lama) | P0 | DONE | M0 | Keputusan user 2026-12-15 (diluruskan): TIDAK BOLEH login ganda saat satu sesi masih aktif; login kedua ditolak selagi sesi pertama hidup. BUKAN kunci permanen ke satu HP (ganti HP setelah sesi berakhir/logout boleh, dikonfirmasi user 2026-12-15). Konsekuensi: sesi macet (HP mati/lupa logout) harus kedaluwarsa otomatis (heartbeat/timeout) + admin bisa putuskan sesi. ADR-03 |
| A06.10 | 1 akun 1 sesi aktif diimplementasi (sesi macet kedaluwarsa otomatis) + admin bisa putuskan sesi | P0 | DONE | M2 | Migrasi 0005 touch_session + cek di middleware; admin_kill_session langsung mengeluarkan. 0015 (grill): perangkat terbaru menang, cookie 30 hari, signOut scope local, ganti perangkat dicatat dan tampil di /admin |
| A06.11 | OAuth/SSO | N/A | N/A | - | N/A (G-AUTH: akun dibuat admin) |

## A07 Peran & Multi-tenant

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A07.01 | Peran: admin, siswa (editor ditunda) | P0 | DONE | M0 | Disetujui user 2026-12-15: rilis 1 hanya admin + siswa; editor menyusul bila ada orang kedua |
| A07.02 | Izin dicek di backend / RLS, bukan hanya UI | P0 | DONE | M1 | |
| A07.03 | Log audit aksi admin (buat akun, reset perangkat, ubah masa aktif) | P1 | WIP | M3 | Tercatat di admin_audit oleh fungsi 0008; belum ada halaman melihat log |
| A07.04 | Organisasi/tenant, undang anggota, isolasi tenant | N/A | N/A | - | N/A (G-MULTI: satu organisasi, asumsi) |

## A08 Data & Database

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A08.01 | Skema dan relasi | P0 | DONE | M1 | Draft di docs/tech/README.md |
| A08.02 | Migrasi berversi | P0 | DONE | M1 | |
| A08.03 | Indeks untuk query utama | P2 | TODO | M2 | |
| A08.04 | Format furigana di data diputuskan | P0 | DONE | M0 | ADR-01, butuh contoh data user |
| A08.05 | Cadangan otomatis | P0 | TODO | M5 | Soal adalah aset utama bisnis |
| A08.06 | Uji pemulihan cadangan | P1 | TODO | M5 | |
| A08.07 | Salinan master konten di luar DB (repo/drive) | P0 | DONE | M1 | |
| A08.08 | Kebijakan retensi data siswa | P2 | TODO | M5 | |

## A09 API & Backend

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A09.01 | Endpoint: paket, soal per halaman, jawab, hasil, terjemahan | P0 | DONE | M2 | |
| A09.02 | Validasi input | P0 | TODO | M2 | |
| A09.03 | Format error konsisten | P2 | TODO | M2 | |
| A09.04 | Soal dikirim satu per satu / per halaman, bukan seluruh bank soal | P1 | DONE | M2 | Mempersulit scraping |
| A09.05 | Rate limit endpoint soal (anti-scraping) | P1 | TODO | M4 | |
| A09.06 | Upload video/gambar aman (hanya admin/editor) | P1 | TODO | M3 | |

## A10 Fitur Inti

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| X.01 | Data soal user diterima dan dicek (jumlah, format, kunci, hak cipta) | P0 | TODO | M0 | Minta contoh 1 paket (user: belum siap, dikirim nanti, 2026-12-15). Keputusan user 2026-12-15: data dari user dipakai sebagai bahan; soal DIOLAH ulang (bukan salinan), fungsi/kompetensi uji sama |
| X.02 | Impor soal dari file (CSV/Excel/JSON) | P0 | DONE | M2 | /admin/impor: JSON + CSV (Excel belum; simpan sebagai CSV). Periksa dulu, lalu impor sebagai draft. Migrasi 0009, uji impor_soal.sql |
| X.03 | Pipeline terjemahan AI ke Bahasa Indonesia (batch) | P0 | N/A | M2 | Keputusan user 2026-12-15: tanpa AI; terjemahan sudah dibuat di luar, dimasukkan lewat impor (X.02). |
| X.04 | Review terjemahan oleh manusia; hanya status published tampil | P0 | DONE | M3 | /admin/review, migrasi 0013; terjemahan AI belum ada jadi filter reviewed_by belum dipakai siswa |
| X.05 | Daftar paket dengan status terkunci/terbuka/skor terakhir | P0 | DONE | M2 | Skor terakhir + label belum dicoba (2026-12-15); belum uji visual 360 px |
| X.06 | Tampilan soal Jepang + furigana | P0 | DONE | M2 | Parser 漢字[かんじ] → ruby; seed contoh soal 1 |
| X.07 | Mode Latihan: jawab, kunci langsung, skor Benar/Salah berjalan | P0 | DONE | M2 | halaman latihan + kunci langsung + skor (2026-12-17) |
| X.08 | Mode Simulasi: timer sesuai A01.07, nomor soal, hasil di akhir | P0 | DONE | M2 | |
| X.09 | Timer tahan refresh/tutup tab (waktu mulai di server) | P1 | DONE | M2 | |
| X.10 | Tombol terjemahan Indonesia untuk soal dan pilihan | P0 | DONE | M2 | Tombol per soal; semua terjemahan baris translations tampil, filter review manusia menunggu X.04 |
| X.11 | Lanjutkan paket yang belum selesai | P1 | DONE | M3 | migrasi 0022 lanjut latihan (2026-12-17) |
| X.12 | Riwayat skor per paket | P1 | DONE | M3 | skor per paket di /app/progres (2026-12-17) |
| X.13 | 20 soal gratis tanpa login, dibatasi di server | P0 | DONE | M2 | ADR-05; migrasi 0006 (trial_questions/trial_answer, anon), uji coba_gratis.sql, halaman /coba. Nomor WA admin: env NEXT_PUBLIC_ADMIN_WA (belum diisi) |
| X.14 | Halaman video pembelajaran (khusus akun) | P1 | TODO | M3 | |
| X.15 | Ajakan membeli tidak tampil di versi Play Store bila dilarang kebijakan | P0 | TODO | M3 | Terbuka (A24.09 selesai): ajakan beli/harga/WA hanya di versi web; versi Play Store login-only |
| X.16 | Bank soal salah + ulang | P2 | TODO | M6 | Fitur pembeda |
| X.17 | Progres per topik | P3 | TODO | M6 | |
| X.18 | Penjelasan jawaban (mengapa benar) | P3 | DONE | M6 | penjelasan tampil setelah jawab + di pembahasan simulasi (2026-12-17) |
| X.19 | Sektor SSW kedua | P4 | TODO | M6 | |
| X.20 | Flashcard: isi dari istilah di soal | P1 | DONE | M0 | Keputusan user 2026-12-12 |
| X.21 | Istilah kartu kanji + furigana + arti ID diimpor dari file (tanpa AI) | P0 | DONE | M2 | /admin/impor-istilah, migrasi 0014, uji impor_istilah.sql. CSV: kanji,furigana,arti,kategori. Langsung terbit; belum uji di browser; butuh file istilah dari user |
| X.22 | Flashcard pilihan ganda, dinilai sistem, pengecoh dari kategori yang sama | P0 | DONE | M2 | Migrasi 0010, /app/kartu, uji flashcard.sql. Arah kanji→arti saja; belum diuji di browser; tabel terms masih kosong (X.21) |
| X.23 | Arah latihan kartu: kanji→arti, arti→kanji, kanji→furigana | P1 | DONE | M2 | Migrasi 0026 (next_cards/answer_card p_arah), chip Arah di /app/kartu (?arah=), uji arah_kartu.sql; mode balik tetap kanji→arti; belum dicoba di browser |
| X.24 | Jadwal ulang kotak bertingkat (0,1,3,7,12,19 hari), angka bisa diatur admin | P0 | DONE | M2 | Tabel srs_interval (admin ubah lewat SQL/dashboard; UI admin belum) |
| X.25 | Sesi harian: kartu jatuh tempo + 10 soal, ±1/4 dari yang paling sering salah | P0 | DONE | M2 | Migrasi 0012, /app/harian, uji sesi_harian.sql (hanya 3 soal terbit, uji soal di luar sesi belum bisa) |
| X.26 | Beranda = sesi hari ini + progres target | P0 | DONE | M2 | US-08. Migrasi 0011: progres kartu/soal + streak tampil; sesi gabungan (X.25) belum |
| X.27 | Target harian dalam jumlah kartu/soal | P1 | DONE | M2 | Keputusan user 2026-12-12; default disetujui 2026-12-15: 20 kartu + 10 soal per hari, siswa bisa mengubah sendiri |
| X.28 | Streak dengan 1 hari libur per 7 hari, batas hari WIB | P1 | DONE | M2 | Migrasi 0011 ringkasan_hari(), uji beranda_streak.sql; hari tercapai = kartu≥target dan soal≥target.  Keputusan user 2026-12-12; ADR-07, ADR-09 |
| X.29 | Ringkasan harian siswa: akurasi, kalender 30 hari, 3 istilah terlemah | P1 | TODO | M3 | |
| X.30 | Semua paket terbuka + saran paket berikutnya | P1 | DONE | M2 | Keputusan user 2026-12-12 (tanpa kunci nilai lulus) |
| X.31 | Flashcard termasuk dalam 20 soal gratis? | P1 | DONE | M0 | Disetujui user 2026-12-15: TIDAK; gratis hanya 20 soal, flashcard untuk pelanggan |
| X.32 | Analitik siswa lengkap: tren per topik, prediksi siap ujian | P3 | TODO | M6 | |
| X.33 | Pengingat belajar harian (push) | P3 | DONE | M6 | Keputusan user 2026-12-12: rilis 2; mengubah G-NOTIF |
| X.34 | Dek kosakata umum N4/JFT | P3 | TODO | M6 | |
| X.35 | Migrasi jadwal ke FSRS memakai data card_reviews | P4 | TODO | M6 | |

## A11 Frontend Web

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A11.01 | Routing | P0 | DONE | M1 | |
| A11.02 | Loading skeleton | P2 | DONE | M2 | |
| A11.03 | Error boundary | P1 | DONE | M2 | src/app/error.tsx (2026-12-23) |
| A11.04 | SEO landing + halaman coba gratis | P1 | TODO | M5 | G-PUBLIC (asumsi) |
| A11.05 | Halaman ringan di 3G: JS awal kecil, font Jepang bawaan perangkat (tanpa unduhan) | P0 | DONE | M4 | HP murah, kuota terbatas |
| A11.06 | PWA: manifest, service worker, ikon, installable | P0 | DONE | M3 | Syarat TWA |
| A11.07 | Uji Chrome Android, Samsung Internet, browser bawaan WA/FB | P1 | TODO | M4 | Link sering dibuka dari WA |
| A11.08 | Pencegahan salin teks (best effort) | P3 | TODO | M4 | Tidak bisa mencegah screenshot di PWA/TWA |

## A12 Dashboard & Laporan

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A12.01 | Definisi tiap angka ditulis (siswa aktif, tidak aktif, akurasi, target tercapai) | P1 | TODO | M2 | Dibuka lagi 2026-12-12: analitik untuk siswa + admin |
| A12.02 | Sumber angka: daily_stats + answers + card_reviews | P1 | TODO | M2 | docs/tech/README.md |
| A12.03 | Zona waktu konsisten WIB di semua angka harian | P0 | TODO | M2 | ADR-07 |
| A12.04 | Admin: siswa aktif harian (grafik 30 hari) | P1 | TODO | M3 | |
| A12.05 | Admin: siswa tidak aktif ≥ 3 hari + no WA | P1 | TODO | M3 | US-11; pengganti notifikasi otomatis |
| A12.06 | Admin: soal paling sering salah per paket | P2 | TODO | M3 | Juga untuk mendeteksi kunci jawaban yang salah |
| A12.07 | Admin: konversi coba gratis → hubungi admin | P2 | TODO | M3 | Butuh A22.01 |
| A12.08 | Angka harian direkonsiliasi dengan data jawaban mentah | P1 | TODO | M4 | |
| A12.09 | Ekspor CSV daftar siswa + progres | P3 | TODO | M6 | |

## A13 Mobile

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A13.01 | Framework: TWA (Bubblewrap) membungkus PWA | P0 | DONE | M0 | Konfirmasi user 2026-12-12 (PWA + Play Store) |
| A13.02 | Digital Asset Links (assetlinks.json) supaya tanpa bar URL | P0 | TODO | M5 | |
| A13.03 | Target API level sesuai syarat Play terbaru | P0 | TODO | M5 | Cek dokumentasi resmi saat build |
| A13.04 | Uji di HP Android murah (RAM 2-3 GB) | P0 | TODO | M4 | |
| A13.05 | Akun Google Play Developer + syarat tes tertutup untuk akun pribadi baru | P0 | TODO | M3 | Cek aturan terbaru di Play Console (jumlah penguji dan durasi) |
| A13.06 | Store listing (deskripsi, screenshot, kategori Pendidikan) | P1 | TODO | M5 | |
| A13.07 | Push, deep link, izin kamera/lokasi, offline | N/A | N/A | - | N/A (G-NOTIF, G-OFFLINE: tidak dipakai) |

## A14 Notifikasi
N/A (G-NOTIF: tanpa notifikasi otomatis di rilis 1, admin kontak manual via WA, asumsi)

## A15 Pembayaran & Billing

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A15.01 | Prosedur transfer manual + konfirmasi admin ditulis | P1 | TODO | M3 | Bukan gateway, tapi tetap perlu SOP |
| A15.02 | Pencatatan pembayaran (tanggal, nominal, akun) di panel admin | P2 | TODO | M3 | |
| A15.03 | Gateway, checkout, webhook, invoice otomatis | N/A | N/A | - | N/A (G-PAY: transfer manual) |
| A15.04 | Threat model akses berbayar (ditambah 2026-12-15): akun dibagi/dijual, bypass masa aktif, konten berbayar bocor lewat API/URL video | P0 | TODO | M0 | Kontrol: A06.05, A06.10, A04.05, A07.02, signed URL video (A04.08) |
| A15.05 | Masa aktif dicek di server/RLS pada tiap request konten berbayar, bukan di klien; uji akun kedaluwarsa tidak bisa ambil soal/video | P0 | DONE | M2 | Uji akun kedaluwarsa: soal paket berbayar 0 baris, start_attempt ditolak. Video (A04.08) belum ada, uji ulang saat dibuat |
| A15.06 | Bukti transfer dan refund: SOP verifikasi (cek mutasi rekening, bukan hanya screenshot) + kebijakan refund tertulis | P1 | TODO | M3 | Lihat A15.01 |
| A15.07 | Jika QRIS/gateway masuk (M6): grill ulang webhook (signature, idempotency, rekonsiliasi) | P1 | TODO | M6 | |

## A16 Integrasi Pihak Ketiga

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A16.01 | Daftar integrasi dan kuotanya (LLM, video, hosting) | P1 | TODO | M0 | |
| A16.02 | Video diputar dengan link yang tidak mudah dibagikan | P1 | TODO | M3 | Tergantung A04.08 |
| A16.03 | Rencana kalau hosting video mati | P3 | TODO | M6 | |

## A17 Realtime & Offline
N/A (G-REALTIME dan G-OFFLINE: tidak)

## A18 AI/LLM

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A18.01 | Cara terjemahan: batch saat impor (bukan per klik) | P0 | DONE | M0 | Terjemahan ikut file impor (kolom terjemahan_*) |
| A18.02 | Pilihan model dan biaya per 1.000 soal | P1 | N/A | M0 | Tidak ada AI (keputusan user 2026-12-15) |
| A18.03 | Prompt berversi + glosarium istilah pertanian JP-ID | P0 | N/A | M2 | Tidak ada AI (keputusan user 2026-12-15) |
| A18.04 | Set evaluasi: 50 soal diterjemahkan manusia sebagai pembanding | P1 | N/A | M2 | Tidak ada AI (keputusan user 2026-12-15) |
| A18.05 | Review manusia wajib sebelum terbit | P0 | DONE | M3 | Sama dengan X.04 |
| A18.06 | Label "terjemahan dibantu AI" di UI | P2 | TODO | M3 | |
| A18.07 | Terjemahan tidak membocorkan kunci (mis. pilihan benar diterjemahkan lebih jelas) | P1 | TODO | M3 | |

## A19 Admin & Operasional

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A19.01 | Panel admin terlindungi | P0 | DONE | M2 | /admin: middleware + cek role di halaman; fungsi SQL menolak non-admin |
| A19.02 | Buat/nonaktifkan akun, atur masa aktif | P0 | DONE | M2 | Migrasi 0008; tanpa service-role key. Reset password ikut ada |
| A19.03 | Reset perangkat siswa | P0 | DONE | M2 | Tombol memanggil admin_kill_session |
| A19.04 | Reset password siswa | P1 | DONE | M3 | |
| A19.05 | Kelola paket, soal, terjemahan, video | P0 | TODO | M3 | |
| A19.06 | Lihat progres siswa | P2 | TODO | M3 | Berguna untuk LPK |
| A19.07 | Deteksi akun berbagi (banyak reset/perangkat) | P3 | TODO | M6 | |

## A20 Keamanan

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A20.01 | Threat model: pencurian bank soal, berbagi akun, bocor data siswa | P1 | TODO | M0 | |
| A20.02 | OWASP Top 10 dicek | P0 | TODO | M4 | |
| A20.03 | HTTPS dan HSTS | P0 | DONE | M5 | HSTS 1 tahun di next.config.ts, HTTPS dari Vercel (2026-12-23) |
| A20.04 | Header keamanan (CSP dan lainnya) | P1 | DONE | M4 | next.config.ts (2026-12-23); script masih unsafe-inline (tanpa nonce) |
| A20.05 | RLS di setiap tabel; service key tidak di klien | P0 | DONE | M1 | Bila Supabase dipakai |
| A20.06 | Uji: siswa tanpa akses tidak bisa mengambil soal/kunci/video berbayar lewat API | P0 | DONE | M4 | |
| A20.07 | Pemindaian dependency | P2 | TODO | M4 | |
| A20.08 | Rencana respons insiden | P2 | TODO | M5 | |

## A21 Privasi & Legal

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A21.01 | Kebijakan privasi (wajib untuk Play Store) | P0 | TODO | M5 | |
| A21.02 | Syarat dan ketentuan (larangan berbagi akun, masa aktif, refund) | P0 | TODO | M5 | |
| A21.03 | Hak pengguna atas data sesuai UU PDP | P1 | TODO | M5 | |
| A21.04 | Pendaftaran PSE Lingkup Privat ke Komdigi bila berlaku | P1 | TODO | M5 | Cek aturan terbaru |
| A21.05 | Soal tidak menyalin soal ujian resmi; disclaimer "bukan soal resmi" | P0 | REVIEW | M0 | Keputusan user 2026-12-15: soal dibuat sendiri dari data user, tidak mirip soal asli. NCA tidak menyatakan aturan pakai ulang, anggap dilindungi (asat-nca.jp). Perlu aturan olah (ubah redaksi, angka, gambar, urutan opsi) + disclaimer |
| A21.06 | Lisensi font dan pustaka | P2 | TODO | M5 | |
| A21.07 | Data Safety form Play Console | P0 | TODO | M5 | |

## A22 Analitik & Monitoring

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A22.01 | Rencana event (mulai coba gratis, selesai 20 soal, klik WA, login, paket selesai, sesi harian selesai, kartu dijawab) | P1 | TODO | M2 | |
| A22.02 | Product analytics | P2 | TODO | M3 | |
| A22.03 | Error tracking | P1 | TODO | M3 | |
| A22.04 | Uptime dan alarm ke HP | P2 | TODO | M5 | |

## A23 Testing & QA

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A23.01 | Test plan | P1 | TODO | M2 | |
| A23.02 | Unit test penilaian, timer, batas soal gratis, kedaluwarsa | P0 | DONE | M2 | |
| A23.09 | Unit test jadwal kartu, streak (hari libur, pergantian minggu), batas hari WIB | P0 | DONE | M2 | Logika tanggal rawan bug |
| A23.03 | E2E: coba gratis, login, latihan, simulasi, terjemahan | P0 | TODO | M4 | |
| A23.04 | Uji perangkat ganda (1 akun 1 HP) | P0 | DONE | M4 | |
| A23.05 | Cek kunci jawaban semua soal (sampling manual) | P0 | TODO | M3 | Kunci salah merusak kepercayaan |
| A23.06 | UAT dengan siswa LPK | P1 | TODO | M3 | |
| A23.07 | Triase bug | P2 | TODO | M3 | |
| A23.08 | Load test | P3 | TODO | M6 | G-SCALE < 500, prioritas rendah |

## A24 DevOps & Rilis

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A24.01 | Hosting | P0 | DONE | M1 | |
| A24.02 | Deploy otomatis | P1 | DONE | M1 | |
| A24.03 | Staging terpisah | P1 | TODO | M1 | |
| A24.04 | Domain dan SSL | P0 | TODO | M5 | |
| A24.05 | Migrasi saat deploy | P1 | TODO | M1 | |
| A24.06 | Rollback | P2 | TODO | M5 | |
| A24.07 | Versi dan changelog | P2 | TODO | M3 | |
| A24.08 | Pengiriman ke Play Store (AAB dari Bubblewrap, signing key disimpan aman) | P0 | TODO | M5 | |
| A24.09 | Cek kebijakan pembayaran Google Play untuk akses konten yang dibeli di luar app | P0 | DONE | M0 | Keputusan user 2026-12-15: DUA VARIAN (Play Store login-only tanpa harga/WA/ajakan beli; web/PWA boleh memuat harga+WA). Riset 2026-12-15 (support.google.com/googleplay/android-developer/answer/10281818): konten digital wajib Play Billing KECUALI app consumption-only; steering ke pembayaran luar dilarang; alt billing tidak mencakup Indonesia. Tafsiran: harga/tombol WA beli di versi Play berisiko → rekomendasi versi Play login-only, web/PWA boleh memuat harga+WA. Kutipan steering untuk consumption-only belum dibaca langsung; konfirmasi user |

## A25 Peluncuran & Pasca Rilis

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A25.01 | FAQ / cara pakai | P1 | TODO | M5 | |
| A25.02 | Kanal support (WA admin) | P1 | TODO | M5 | |
| A25.03 | Pengumpulan masukan + laporan soal salah dari siswa | P1 | WIP | M5 | 2026-12-17: tombol Laporkan soal (latihan, harian, pembahasan simulasi) + /admin/laporan, migrasi 0023, tes laporan_soal.sql lolos di CI. Belum diterapkan ke produksi + belum uji browser |
| A25.04 | Tinjauan KPI mingguan | P2 | TODO | M6 | |
| A25.05 | Pantau perubahan format ujian resmi | P2 | TODO | M6 | |
| A25.06 | Rencana bahasa tambahan (6 bahasa) | P3 | TODO | M6 | |
