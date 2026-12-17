# Task — catatan kerja antar sesi

Baca file ini PERTAMA setelah `/clear`. Detail item ada di `checklist.md` (sumber kebenaran, pakai ID-nya). File ini hanya penunjuk: sedang apa, berikutnya apa, apa yang sudah diaudit.
Perbarui di akhir tiap task (status + 1 baris catatan), lalu commit + push.

Item selesai dipindah ke `docs/arsip/2026-12.md` (urutan nomor asli dipertahankan).

Aturan kerja: satu task per sesi; selesai → tsc + eslint → commit + push → sarankan `/clear`. Aturan skill: `docs/rules/tokens.md`.

## Posisi sekarang (2026-12-15)

Milestone M2 (Fitur inti). Sudah jadi: login + sesi tunggal + rate limit, ganti password awal, RLS siswa, alur attempt via fungsi server, halaman latihan (daftar paket, kuis, skor), design system Stitch, furigana, tombol terjemahan, audit 360 px.

## Berikutnya (urut usulan)

4. [~] X.02 SELESAI 2026-12-15 (/admin/impor, migrasi 0009; JSON+CSV, Excel belum, belum uji di browser). X.03 BELUM: pipeline terjemahan AI, butuh keputusan user: model + biaya (A18.02) dan glosarium (A18.03). Soal impor berstatus draft; halaman review/terbit (X.04) belum ada.
5. [~] X.22 + X.24 SELESAI 2026-12-15 (migrasi 0010, /app/kartu, uji flashcard.sql; tombol di beranda). Sisa: X.21 ekstraksi istilah (tabel terms kosong, butuh keputusan AI), X.23 arah lain, X.25 sesi harian gabungan. 2026-12-15: X.28 streak + progres target di beranda selesai (migrasi 0011, uji beranda_streak.sql; belum uji visual 360 px).






13. KEPUTUSAN GRILL 2026-12-15 (kesiapan rilis; audit ponytail 11 temuan). Kerjakan urut, satu langkah per sesi:
    - Keputusan 2026-12-16: domain utama = landing + coba gratis; siswa login di / langsung ke /app (middleware); landing punya link WA admin (muncul bila NEXT_PUBLIC_ADMIN_WA terisi). Sisa: blok harga/isi paket menunggu angka dari user.
    - UI 2026-12-16 (UPDATE: user minta IKUT STITCH, bukan Duolingo; acuan = zip stitch_ssw_agriculture_trainer_app, 6 layar. Sawah dihapus; tombol tema + beranda ala Stitch jadi. 2026-12-16: beranda sudah ada akurasi kemarin, target tercapai x/7 hari, kartu Lanjutkan + Saran berikutnya (tanpa RPC, dari daily_stats/attempts; tsc+eslint lolos, belum dilihat di browser/360 px). SISA Stitch: maskot asli (link Google 403, minta user ekspor PNG ke public/), layar paket/progres/akun/sesi_soal/sesi_kartu. APK: PWA (manifest+ikon+service worker) lalu Bubblewrap, belum dimulai). Catatan lama: UI playful 2026-12-16 (grill: Duolingo-like, sawah+tunas, animasi transform/opacity, hormati reduced-motion). SELESAI: token+keyframes di globals.css, Tunas/Sawah di ui.tsx, landing, login, beranda. 2026-12-16: kuis/simulasi/kartu sudah pantul (benar), getar (salah), konfeti + trofi tumbuh saat selesai (tsc+eslint lolos). 2026-12-16: halaman Progres diisi (ringkasan + skor per paket, tanpa migrasi; tsc+eslint lolos; belum dilihat di 360 px). Paket/akun sudah ikut Stitch. 2026-12-16: admin ikut Stitch (header + tombol tema, menu kartu berikon, siswa = avatar + chip status + "Kelola akun" lipat, form berlabel, review pakai chip + bilah terbit + opsi kunci hijau; komponen baru di ui.tsx: cardTap, muted, Chip, Kembali; hasil-impor.tsx). tsc+eslint lolos. 2026-12-16: uji 360 px admin SELESAI (iframe 360 px, admin.uji, password di-reset lewat SQL): /admin, /admin/impor, /admin/impor-istilah, /admin/review, /admin/review/[id] tanpa overflow-x, tanpa target sentuh < 32 px, tanpa error konsol. Catatan: admin yang login diarahkan ke /app, bukan /admin. 2026-12-16: uji 360 px beranda + Progres SELESAI (iframe 360 px, siswa.uji): tanpa overflow-x, tanpa target sentuh < 32 px, tanpa error konsol; "0 soal terjawab" di kartu Lanjutkan benar (attempt dibuka tanpa jawaban). Catatan: membuka paket yang sama 2x membuat 2 attempt latihan terbuka. [x] 2026-12-17 diperbaiki (migrasi 0022, diterapkan ke produksi; CI 17/17 lolos): latihan terbuka dilanjutkan dari soal pertama yang belum dijawab; attempt yang terjawab semua ditutup; kunci advisory per user di start_attempt/start_daily (audit 11). Tes supabase/tests/lanjut_latihan.sql.
    - [~] L5 Daftar langkah rilis DITULIS 2026-12-16 (belum dijalankan; jalankan tepat sebelum paket pertama terbit, urut):
        (Langkah 1-3: user sedang mengerjakan di dashboard, 2026-12-16; belum ada admin = tidak ada yang bisa login ke /admin sampai langkah 2 selesai.)
        1. Supabase Auth settings: matikan "Allow new users to sign up" (sisa L2). BELUM (dicek 2026-12-16).
        2. [x] 2026-12-16: akun admin (email asli, dashboard) + profil role=admin lewat SQL; user sudah login dan membuka /admin.
        3. [~] 2026-12-16: .env.local diisi NEXT_PUBLIC_ADMIN_WA=6282226551246 (link wa.me tampil di landing + /coba). SISA: isi di Vercel env lalu redeploy.
        4. [x] 2026-12-16: akun siswa.uji + admin.uji (+1 baris admin_audit yang menahan FK) dan sektor [CONTOH] (paket + 3 soal) DIHAPUS dari produksi. Sisa: 0 user, sektor 畜産業, 5 paket, 60 soal, 240 istilah. AKIBAT: 9 tes `supabase/tests/*.sql` tidak bisa lagi jalan di produksi; jalankan di Supabase lokal dengan `seed.sql` (keputusan user). [x] 2026-12-17: tes jalan lagi di GitHub Actions (`.github/workflows/ci.yml`: tsc+eslint + `supabase start` + `scripts/tes-db.sh`), 16/16 lolos. Tes membandingkan hasil persis (baris `-- HARAPAN-PERSIS:`) terhadap `seed.sql` deterministik khusus lokal/CI (12 soal gratis). Lokal: `npm run test:db` (butuh Docker + Supabase CLI + psql).
        5. [x] Konten TG2 sudah termuat + terbit lewat migrasi/muat.mjs (5 paket, Paket 1 gratis). Sisa: review terjemahan AI di /admin/review.
        6. [~] 2026-12-16 uji browser lokal (dev, iframe 360 px, akun siswa.uji sementara, sudah dihapus): landing, /coba (jawab + catatan), login, /app, /app/paket, /app/kartu (PG + balik), /app/progres, /app/akun, /app/harian, /app/latihan/[id], /app/simulasi Paket 3 (diagram, timer, selesai 9/12 cocok dgn server) -> tanpa overflow-x, tanpa target sentuh < 32 px. Sesi tunggal: tes SQL sesi_terbaru lolos (perangkat lama ditolak); uji fisik 2 perangkat BELUM (ssw_sid httpOnly, perlu 2 browser/HP). /admin tidak diuji ulang (password admin asli tidak boleh diketik Claude; 360 px admin sudah lolos sebelumnya).
           TEMUAN: (a) [x] landing kini "Coba N soal gratis", N dari trial_questions (sekarang 12). (b) [x] 2026-12-16 pembahasan simulasi: migrasi 0021 `attempt_review` (diterapkan; hanya attempt sendiri yang sudah selesai, semua soal paket, tidak dijawab = pilihan null), action `selesaiSimulasi` (finish + review sekali jalan), `simulasi/[id]/pembahasan.tsx` (lipat per soal: chip Benar/Salah/Tidak dijawab, kunci, jawabanmu, terjemahan, catatan). Tes `supabase/tests/pembahasan.sql` lolos di produksi (varian user sementara, rollback). tsc+eslint lolos. [x] 2026-12-16 uji browser (dev, akun siswa.uji sementara, SUDAH dihapus): simulasi Paket 3 desktop (skor 5/12 = attempts.skor di server, 3 tidak dijawab tampil benar) + di iframe 360 px (12 item pembahasan, kunci, TF ○/×, penjelasan): tanpa overflow-x, tanpa target sentuh < 32 px, tanpa error konsol. [x] 2026-12-17 catatan UX diperbaiki: status simpan per soal (soal lain tetap bisa dijawab saat menunggu, pilihan yang sedang disimpan tidak lagi tersorot di soal lain, galat diberi nomor soal, Selesai menunggu semua simpanan); setelah selesai URL jadi `?hasil=<attempt>` sehingga muat ulang tetap menampilkan skor + pembahasan (page.tsx). tsc+eslint lolos. [x] 2026-12-17 uji browser (dev, akun siswa.uji sementara di produksi, SUDAH dihapus): Paket 2, jawab 3 soal beruntun tanpa menunggu (hanya opsi yang disimpan berputar, Terjawab naik ke 3), Selesai nonaktif selama simpanan berjalan, skor 3/12 = attempts.skor (4 jawaban tersimpan), muat ulang ?hasil= tetap tampil hasil + pembahasan, ?hasil= palsu kembali ke layar mulai; iframe 360 px tanpa overflow-x/target < 32 px; tanpa error konsol. TEMUAN konten diperbaiki: 約210日 berfurigana とおか (koreksi 10日 di buat-konten.mjs ikut mengenai 210日) -> koreksi kini regex tanpa angka di depan; JSON dibuat ulang (1 baris berubah) + 1 baris produksi di-UPDATE.
    Data soal (693) masih disusun user; rilis BERTAHAP per paket. Ditunda setelah rilis: audit 5 (pemisah CSV + tes parser), 6 (script check/CI) [x] 2026-12-17, 7 (middleware 3 panggilan) [x] 2026-12-17 (getClaims lokal ES256 + RPC cek_sesi gabungan, migrasi 0024 diterapkan; /app 3 -> 1 panggilan, halaman lain 1 -> 0; tes cek_sesi.sql; belum uji login di browser), 9 (README/SVG bawaan), 10 (streak per hari), 11 (start_daily dobel) [x] 2026-12-17.

14. [~] UI ikut Stitch: 2026-12-16 disamakan dengan mockup (akun uji stitch.uji di Supabase, hapus saat L5): Progres (kesiapan, target 7 hari, akurasi per topik, tombol tema), Akun (avatar + saklar furigana/mode gelap, tersimpan di perangkat), Paket (ikon status, bilah skor, tombol tema), Kartu (tombol tema), Beranda (ikon statistik). Target harian bisa diubah (Akun, user_settings) dan "Lanjutkan paket" + bilah kemajuan di Paket SELESAI. SENGAJA BELUM (butuh keputusan/fitur besar): banner/chip Offline + unduh Wi-Fi (konten soal tidak disimpan offline, kunci jawaban di server), pengingat harian (butuh web push + VAPID + cron), kartu flip + contoh penggunaan (tabel terms tanpa kolom contoh; butuh migrasi + impor), judul kanji furigana di paket (packages tanpa kolom), maskot asli (user ekspor PNG).


15. [x] PWA 2026-12-16 (commit 5c61d97 + lanjutan): manifest (id, shortcuts, ?source=pwa), SW cache dibatasi 120 entri (v2), toast pasang/versi baru/offline di sw-register.tsx (tidak tampil di halaman sesi soal). Diuji di Chrome (build produksi). Sisa: Lighthouse di situs deploy, screenshots manifest (butuh akun uji), toast versi baru (butuh 2 deploy), APK Bubblewrap.

16. [~] A25.03 Laporkan soal 2026-12-17: migrasi 0023 (question_reports, lapor_soal maks 20/24 jam, admin_daftar_laporan, admin_selesai_laporan), komponen `components/lapor-soal.tsx` (muncul setelah menjawab di latihan/harian + per soal di pembahasan simulasi), /admin/laporan. CI 18/18. [x] 2026-12-17 migrasi 0023 diterapkan ke produksi; uji browser (dev, iframe 360 px, akun siswa.uji sementara, SUDAH dihapus): tombol Laporkan muncul setelah menjawab di latihan Paket 1, Kirim nonaktif sampai alasan dipilih, laporan tersimpan (alasan+catatan benar), siswa ke /admin/laporan dialihkan ke /app; tanpa overflow-x, target sentuh >= 32 px, tanpa error konsol. SISA: user buka /admin/laporan dengan akun admin asli (menaikkan akun uji jadi admin ditolak pengaman izin); tombol lapor di pembahasan simulasi belum dicoba di browser. Catatan: X.04 ternyata sudah DONE (migrasi 0013); checklist.md banyak item basi (X.07, X.11, X.12, X.18, A05.03).

Urutan boleh diubah; tanya user bila ragu.

## Konten KotobaMaster TG2 畜産業 (grill 2026-12-16; KONTEN SELESAI 2026-12-16 di branch konten-kotobamaster-tg2, fitur belum)

Status: [x] konten termuat di Supabase: sektor 畜産業, 5 paket × 12 soal terbit (Paket 1 gratis), kunci + penjelasan, terjemahan ID (sumber 'ai', perlu dicek di /admin/review), 2 diagram di bucket `gambar-soal/tg2/`, 240 istilah terbit dengan `contoh_ja`/`contoh_id`/`sector_id`. Furigana opsi + kanji yang terlewat ditambahkan (bacaan 豚丹毒=とんたんどく, 密飼い=みつがい, 10日=とおか dikoreksi). Gambar soal kini tampil di latihan/simulasi/harian/coba/admin review.
- Alur: `scripts/konten-tg2/ekstrak.mjs` (HTML -> mentah.json + svg) -> suntingan-*.json (furigana/terjemahan) -> `buat-konten.mjs` -> `supabase/content/tg2-chikusan.json` -> `muat.mjs` (RPC `admin_muat_konten`, migrasi 0019, login admin). Migrasi 0018: kolom terms + bucket + fungsi membawa gambar_url.
- [x] Fitur (a)-(d) SELESAI 2026-12-16 (migrasi 0020 diterapkan, uji kartu_sektor_balik.sql lolos, tsc+eslint lolos; BELUM dicoba di browser/HP): /app/kartu punya pilihan mode (Pilihan ganda / Kartu balik) + chip sektor lewat URL (?mode=balik&sektor=uuid); contoh kalimat tampil setelah menjawab (PG) atau di sisi belakang (balik); TTS `components/suara.tsx` (Web Speech, baca furigana, pesan bila tidak ada suara ja); flip 3D (reduced-motion tanpa animasi), nilai sendiri Hafal/Belum = RPC nilai_kartu. Pengecoh: sektor sama dulu, lalu kategori.
- [x] Tes SQL 2026-12-16: 8 file tes memakai email siswa.uji (bukan id lama); flashcard.sql pakai sektor uji (240 istilah asli menenggelamkan kartu tes). Semua lolos saat dijalankan ulang.
- [x] Uji browser 2026-12-16 (Chrome desktop + iframe 360 px, akun siswa.uji; password uji di-reset lewat SQL): kartu PG (contoh kalimat setelah jawab), kartu balik (flip, Hafal -> kartu 2), chip sektor, TTS (membaca furigana, suara Google 日本語), diagram Paket 1 & 3 di latihan; tanpa overflow-x, tanpa error konsol. Diperbaiki: furigana terpotong di tengah kata saat ganti baris (ruby nowrap, globals.css); diagram bisa diketuk untuk dibuka ukuran penuh (teks kecil diagram ayam).
- Belum: review terjemahan AI, uji kartu di HP sungguhan (TTS Android/iOS, flip, pesan tanpa suara ja), diagram di simulasi/coba/harian (komponen sama, soal-view.tsx).


Sumber: `C:\Users\lenovo\Downloads\Ini fix flascar 14 desember.html` (HTML lepas: `KOTOBA_240` = 240 istilah {day, cat, kanji, hira, idMean, exJp ruby, exId}; `CBT_BANK_60` = 60 soal, 5 paket × 12 {type MCQ/TF, q ruby, svg?, opts, ans, exp}; SVG `SVG_COW_MEASURE`, `SVG_CHICKEN_DIGEST`). Keputusan user:
- Masuk SSW Trainer; pengguna = peserta/murid; gaya bersih, sedikit kawaii.
- Konten LANGSUNG lewat migrasi SQL (bukan alur impor admin), sektor 畜産業, terbit. Diagram SVG disimpan jadi file di storage → `questions.gambar_url`.
- Urutan: konten dulu, lalu fitur.
- Fitur baru: (a) contoh kalimat JP furigana + ID di kartu (kolom baru `terms`), (b) TTS Jepang untuk kanji + kalimat, dengan pesan bila HP tidak punya suara ja-JP, (c) mode kartu balik (flip 3D, nilai sendiri hafal/belum) selain pilihan ganda, (d) kartu per sektor (`terms` belum punya sector_id; `next_cards` harus menyaring sektor).
- Cek dulu: format furigana ADR-01 vs `<ruby>` di HTML; format opsi "A. ..." perlu dibuang hurufnya bila UI sudah menomori; soal TF (○/×) = 2 opsi.
- Bug di HTML lepas (login palsu, crash kartu kosong, dst.) tidak perlu diperbaiki di file itu; versi SSW Trainer sudah menanganinya.

## Audit skill (belum dikerjakan, belum ada catatan sebelumnya)

| Skill | Kapan | Status |
| --- | --- | --- |
| `accessibility` | akhir task UI, sebagai audit | [~] sebagian 2026-12-16: `prefers-reduced-motion` SUDAH ada (globals.css); landing, /coba, /login lolos cek dasar (label, alt, tombol bernama, tanpa overflow-x); target sentuh toast PWA 44 px. 2026-12-16 audit statis kode /app/* + /admin: progressbar kuis/coba diberi nama, hasil benar/salah diumumkan (role=status sr-only), input admin placeholder-saja diberi aria-label; umpan balik sudah bukan warna saja. Belum: uji dengan login sungguhan (screen reader/keyboard), kontras warna
| `design-taste-frontend`, `frontend-design` | awal task yang membangun/redesign UI | [ ] belum tercatat dipakai (design system Stitch sudah diterapkan, commit defb697) |
| `animation-vocabulary`, `animation-performance` | awal task yang menambah animasi | [ ] belum ada animasi |
| `clean-architecture` | hanya saat memutuskan batas modul | — sesuai kebutuhan |
| `ponytail-review` | review sebelum commit besar | — opsional |

## Catatan

- `.mcp.json` di-commit (2026-12-16, hanya URL Supabase MCP, tanpa secret).
- Lintas sesi: tandai item di `checklist.md` (DONE/WIP) saat selesai, bukan di sini.

- PWA 2026-12-16: manifest.ts, ikon (public/icons, sementara tunas hijau, ganti dgn maskot asli), sw.js (cache aset statis saja, halaman/API tidak), offline.html, meta iOS, middleware tidak lagi mengalihkan file PWA. tsc+eslint lolos. SISA: uji installable di HP/Lighthouse setelah deploy, tombol "Pasang app" (beforeinstallprompt), bottom-nav/safe-area cek, lalu Bubblewrap (A13).
