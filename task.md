# Task — catatan kerja antar sesi

Baca file ini PERTAMA setelah `/clear`. Detail item ada di `checklist.md` (sumber kebenaran, pakai ID-nya). File ini hanya penunjuk: sedang apa, berikutnya apa, apa yang sudah diaudit.
Perbarui di akhir tiap task (status + 1 baris catatan), lalu commit + push.

Aturan kerja: satu task per sesi; selesai → tsc + eslint → commit + push → sarankan `/clear`. Aturan skill: `docs/rules/tokens.md`.

## Posisi sekarang (2026-12-15)

Milestone M2 (Fitur inti). Sudah jadi: login + sesi tunggal + rate limit, ganti password awal, RLS siswa, alur attempt via fungsi server, halaman latihan (daftar paket, kuis, skor), design system Stitch, furigana, tombol terjemahan, audit 360 px.

## Berikutnya (urut usulan)

1. [x] A06.05 + A15.05 + A06.10 — SELESAI 2026-12-15 (migrasi 0005, middleware, uji akses_kedaluwarsa.sql). Sisa: tombol admin putuskan sesi ikut A19.03; uji video saat A04.08.
2. [x] X.13 + FTX.02 + FTX.03 — SELESAI 2026-12-15 (migrasi 0006, /coba, landing). Sisa: isi NEXT_PUBLIC_ADMIN_WA (nomor WA admin, format 62812...) di .env.local + Vercel; event A22.01 menyusul.
3. [x] X.08 + X.09 — SELESAI 2026-12-15 (migrasi 0007, /app/simulasi/[id], uji simulasi.sql). Sisa: jawaban terkunci (tidak bisa diubah), belum ada review kunci setelah selesai, simulasi belum ada di beranda; uji visual 360 px belum.
4. [~] X.02 SELESAI 2026-12-15 (/admin/impor, migrasi 0009; JSON+CSV, Excel belum, belum uji di browser). X.03 BELUM: pipeline terjemahan AI, butuh keputusan user: model + biaya (A18.02) dan glosarium (A18.03). Soal impor berstatus draft; halaman review/terbit (X.04) belum ada.
5. [~] X.22 + X.24 SELESAI 2026-12-15 (migrasi 0010, /app/kartu, uji flashcard.sql; tombol di beranda). Sisa: X.21 ekstraksi istilah (tabel terms kosong, butuh keputusan AI), X.23 arah lain, X.25 sesi harian gabungan. 2026-12-15: X.28 streak + progres target di beranda selesai (migrasi 0011, uji beranda_streak.sql; belum uji visual 360 px).
6. [x] A19.01–A19.03 — SELESAI 2026-12-15 (migrasi 0008, /admin). Sisa: uji visual 360 px, tes SQL admin_panel.sql, halaman log audit, akun admin sungguhan (admin.uji punya password acak; reset lewat dashboard Supabase).
7. [x] A23.02 + A23.09 — SELESAI 2026-12-15 (supabase/tests/logika_inti.sql: skor, interval kotak, streak lintas minggu, batas WIB; timer/kedaluwarsa/gratis sudah di simulasi.sql, akses_kedaluwarsa.sql, coba_gratis.sql). Tes berupa skrip SQL manual, belum otomatis di CI.

8. [x] X.25 — SELESAI 2026-12-15 (migrasi 0012, /app/harian, uji sesi_harian.sql; tombol di beranda; belum uji visual 360 px, uji soal-di-luar-sesi butuh >10 soal terbit). X.26 ikut DONE.

9. [x] X.04 + A18.05 — SELESAI 2026-12-15 (migrasi 0013, /admin/review, uji review_soal.sql; setujui per soal/semua, terbit/tarik paket; belum uji visual 360 px). Berikutnya butuh keputusan user: X.03 (model AI + biaya + glosarium), X.21, A04.08 (hosting video).

10. [x] X.05 + X.30 — SELESAI 2026-12-15 (halaman paket: skor terakhir, saran paket berikutnya; tanpa migrasi). Video (A04.08) DITAHAN sampai keputusan user.

11. KEPUTUSAN 2026-12-15: terjemahan TANPA AI. Data yang sudah diterjemahkan dimasukkan lewat /admin/impor (kolom terjemahan). X.03, A18.02–A18.04 jadi N/A. X.21 (ekstraksi istilah) masih perlu diputuskan: tanpa AI, istilah juga diimpor dari file?

12. [x] X.21 — SELESAI 2026-12-15 (impor istilah dari file, /admin/impor-istilah, migrasi 0014 sudah diterapkan, uji impor_istilah.sql lolos). Sisa: user menyiapkan file istilah (kategori wajib diisi agar pengecoh kartu masuk akal); belum uji di browser/360 px.

13. KEPUTUSAN GRILL 2026-12-15 (kesiapan rilis; audit ponytail 11 temuan). Kerjakan urut, satu langkah per sesi:
    - [x] L1 SELESAI 2026-12-15 (migrasi 0015 diterapkan, uji sesi_terbaru.sql lolos; belum uji 2 perangkat di browser). Login & sesi: perangkat TERBARU menang (claim_session selalu ambil alih, perangkat lama keluar dengan /login?pesan=sesi); cookie ssw_sid maxAge 30 hari; signOut({scope:"local"}) di login/actions.ts + middleware; HAPUS login_ok (fungsi + pemanggil); catat tiap ganti perangkat, panel admin tampilkan "ganti perangkat N kali / 7 hari". Migrasi + tes SQL.
    - [x] L2 SELESAI 2026-12-15 (migrasi 0016 diterapkan, uji penjaga_signup.sql lolos, regresi sesi_terbaru lolos). SISA USER: matikan "Allow new users to sign up" di Supabase Auth settings. Penjaga sign-up: akun tanpa profil buatan admin tidak bisa baca apa pun (user matikan "Allow new users to sign up" di dashboard). Hapus kolom profiles.catatan.
    - [x] L3 SELESAI 2026-12-15 (migrasi 0017 diterapkan, uji impor_ganti_draft.sql + regresi impor_soal.sql lolos, tsc lolos; tombol belum dicoba di browser). Draft yang pernah dijawab siswa tidak dihapus (FK answers). Impor ulang ke paket yang sama = ganti semua soal DRAFT (yang terbit tidak disentuh). Tombol tandai paket "gratis" di review paket (coba gratis = paket khusus 20 soal pilihan).
    - [x] L4 SELESAI 2026-12-16 (public/template-soal.csv + link di /admin/impor; route /admin/impor-istilah/kandidat + link; tsc+eslint lolos; belum dicoba di browser). Template CSV soal (header impor + 2 contoh, furigana 漢字[かんじ], terjemahan). Tombol admin unduh CSV kandidat istilah (kanji+furigana unik dari soal, arti/kategori kosong) untuk diisi di Sheets lalu /admin/impor-istilah.
    - Keputusan 2026-12-16: domain utama = landing + coba gratis; siswa login di / langsung ke /app (middleware); landing punya link WA admin (muncul bila NEXT_PUBLIC_ADMIN_WA terisi). Sisa: blok harga/isi paket menunggu angka dari user.
    - UI 2026-12-16 (UPDATE: user minta IKUT STITCH, bukan Duolingo; acuan = zip stitch_ssw_agriculture_trainer_app, 6 layar. Sawah dihapus; tombol tema + beranda ala Stitch jadi. 2026-12-16: beranda sudah ada akurasi kemarin, target tercapai x/7 hari, kartu Lanjutkan + Saran berikutnya (tanpa RPC, dari daily_stats/attempts; tsc+eslint lolos, belum dilihat di browser/360 px). SISA Stitch: maskot asli (link Google 403, minta user ekspor PNG ke public/), layar paket/progres/akun/sesi_soal/sesi_kartu. APK: PWA (manifest+ikon+service worker) lalu Bubblewrap, belum dimulai). Catatan lama: UI playful 2026-12-16 (grill: Duolingo-like, sawah+tunas, animasi transform/opacity, hormati reduced-motion). SELESAI: token+keyframes di globals.css, Tunas/Sawah di ui.tsx, landing, login, beranda. 2026-12-16: kuis/simulasi/kartu sudah pantul (benar), getar (salah), konfeti + trofi tumbuh saat selesai (tsc+eslint lolos). 2026-12-16: halaman Progres diisi (ringkasan + skor per paket, tanpa migrasi; tsc+eslint lolos; belum dilihat di 360 px). Paket/akun sudah ikut Stitch. SISA: admin; uji 360 px.
    - [~] L5 Daftar langkah rilis DITULIS 2026-12-16 (belum dijalankan; jalankan tepat sebelum paket pertama terbit, urut):
        1. Supabase Auth settings: matikan "Allow new users to sign up" (sisa L2).
        2. Buat akun admin sungguhan (email + password kuat) di dashboard Supabase, set profiles.role = admin; login dan cek /admin.
        3. Isi NEXT_PUBLIC_ADMIN_WA (format 62812...) di .env.local DAN Vercel env, lalu redeploy.
        4. Cek dulu (SELECT) lalu hapus data [CONTOH] (paket/soal/istilah contoh) dan akun *.uji (admin.uji, dll.). Konfirmasi user sebelum DELETE; draft yang sudah dijawab tidak bisa dihapus (FK answers).
        5. Impor paket pertama lewat /admin/impor, review di /admin/review, tandai paket gratis, terbitkan.
        6. Uji di browser: login 2 perangkat, /coba, 360 px (beranda, /admin, /admin/review, /app/harian, /app/simulasi).
    Data soal (693) masih disusun user; rilis BERTAHAP per paket. Ditunda setelah rilis: audit 5 (pemisah CSV + tes parser), 6 (script check/CI), 7 (middleware 3 panggilan), 9 (README/SVG bawaan), 10 (streak per hari), 11 (start_daily dobel).

14. [~] UI ikut Stitch: 2026-12-16 disamakan dengan mockup (akun uji stitch.uji di Supabase, hapus saat L5): Progres (kesiapan, target 7 hari, akurasi per topik, tombol tema), Akun (avatar + saklar furigana/mode gelap, tersimpan di perangkat), Paket (ikon status, bilah skor, tombol tema), Kartu (tombol tema), Beranda (ikon statistik). Target harian bisa diubah (Akun, user_settings) dan "Lanjutkan paket" + bilah kemajuan di Paket SELESAI. SENGAJA BELUM (butuh keputusan/fitur besar): banner/chip Offline + unduh Wi-Fi (konten soal tidak disimpan offline, kunci jawaban di server), pengingat harian (butuh web push + VAPID + cron), kartu flip + contoh penggunaan (tabel terms tanpa kolom contoh; butuh migrasi + impor), judul kanji furigana di paket (packages tanpa kolom), maskot asli (user ekspor PNG).

16. [x] Loading UX 2026-12-16 (hasil grill): spinner/skeleton muncul setelah 200 ms (.tunda), reduced-motion = berdenyut; skeleton per halaman (4 tab, kartu, harian, latihan, simulasi; admin spinner); tombol aksi = spinner + kata kerja (SubmitButton pendingLabel); opsi jawaban terpilih ber-highlight, lainnya redup; >5 dtk "Koneksi lambat…"; gagal/offline = pesan + "Coba lagi" (GagalNote). Belum diuji di browser/HP (throttle jaringan).

15. [x] PWA 2026-12-16 (commit 5c61d97 + lanjutan): manifest (id, shortcuts, ?source=pwa), SW cache dibatasi 120 entri (v2), toast pasang/versi baru/offline di sw-register.tsx (tidak tampil di halaman sesi soal). Diuji di Chrome (build produksi). Sisa: Lighthouse di situs deploy, screenshots manifest (butuh akun uji), toast versi baru (butuh 2 deploy), APK Bubblewrap.

Urutan boleh diubah; tanya user bila ragu.

## Konten KotobaMaster TG2 畜産業 (grill 2026-12-16; KONTEN SELESAI 2026-12-16 di branch konten-kotobamaster-tg2, fitur belum)

Status: [x] konten termuat di Supabase: sektor 畜産業, 5 paket × 12 soal terbit (Paket 1 gratis), kunci + penjelasan, terjemahan ID (sumber 'ai', perlu dicek di /admin/review), 2 diagram di bucket `gambar-soal/tg2/`, 240 istilah terbit dengan `contoh_ja`/`contoh_id`/`sector_id`. Furigana opsi + kanji yang terlewat ditambahkan (bacaan 豚丹毒=とんたんどく, 密飼い=みつがい, 10日=とおか dikoreksi). Gambar soal kini tampil di latihan/simulasi/harian/coba/admin review.
- Alur: `scripts/konten-tg2/ekstrak.mjs` (HTML -> mentah.json + svg) -> suntingan-*.json (furigana/terjemahan) -> `buat-konten.mjs` -> `supabase/content/tg2-chikusan.json` -> `muat.mjs` (RPC `admin_muat_konten`, migrasi 0019, login admin). Migrasi 0018: kolom terms + bucket + fungsi membawa gambar_url.
- [x] Fitur (a)-(d) SELESAI 2026-12-16 (migrasi 0020 diterapkan, uji kartu_sektor_balik.sql lolos, tsc+eslint lolos; BELUM dicoba di browser/HP): /app/kartu punya pilihan mode (Pilihan ganda / Kartu balik) + chip sektor lewat URL (?mode=balik&sektor=uuid); contoh kalimat tampil setelah menjawab (PG) atau di sisi belakang (balik); TTS `components/suara.tsx` (Web Speech, baca furigana, pesan bila tidak ada suara ja); flip 3D (reduced-motion tanpa animasi), nilai sendiri Hafal/Belum = RPC nilai_kartu. Pengecoh: sektor sama dulu, lalu kategori.
- Catatan tes: flashcard.sql & logika_inti.sql memakai id akun uji lama (220b4df2..., sudah tidak ada) → perlu diganti ke email siswa.uji seperti kartu_sektor_balik.sql.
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

- `.mcp.json` untracked: jangan di-commit kecuali diminta.
- Lintas sesi: tandai item di `checklist.md` (DONE/WIP) saat selesai, bukan di sini.

- PWA 2026-12-16: manifest.ts, ikon (public/icons, sementara tunas hijau, ganti dgn maskot asli), sw.js (cache aset statis saja, halaman/API tidak), offline.html, meta iOS, middleware tidak lagi mengalihkan file PWA. tsc+eslint lolos. SISA: uji installable di HP/Lighthouse setelah deploy, tombol "Pasang app" (beforeinstallprompt), bottom-nav/safe-area cek, lalu Bubblewrap (A13).
