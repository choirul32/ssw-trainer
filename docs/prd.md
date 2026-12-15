# PRD — SSW Trainer (nama kerja)

Status: DRAFT 2026-12-12. Bagian bertanda [KEPUTUSAN DIBUTUHKAN] belum disetujui.

## 1. Masalah
Calon pekerja migran Indonesia harus lulus ujian keterampilan Tokutei Ginou (SSW) yang soalnya berbahasa Jepang. Mereka butuh latihan yang mirip ujian asli, bisa dipakai dari HP murah kapan saja, dan memberi penjelasan dalam bahasa yang mereka pahami. Les tatap muka mahal dan terikat jadwal.

## 2. Persona
- **Siswa (utama)**: 18–35 th, lulusan SMA/SMK, sedang di LPK atau belajar mandiri, bahasa Jepang dasar (setara N5–N4), HP Android kelas bawah, kuota terbatas.
- **Admin (pemilik)**: menerima pembayaran transfer, membuat akun, mereset perangkat, menjawab WA.
- **Pengajar/editor**: menyiapkan soal, mengecek terjemahan AI, mengunggah video. [KEPUTUSAN DIBUTUHKAN: apakah peran terpisah dari admin]

## 3. Value proposition
"Bimbel digital murah: latihan soal ujian SSW sektor pertanian yang mirip ujian asli, kunci jawaban langsung, terjemahan Bahasa Indonesia, bisa dari HP kapan saja."

## 4. Scope

### Rilis 1 (MVP)
1. Landing page + coba gratis 20 soal tanpa login.
2. Login akun yang dibuat admin; 1 akun 1 perangkat aktif.
3. Daftar paket soal; mengerjakan paket.
4. Soal bahasa Jepang dengan furigana; pilihan ganda.
5. Mode Latihan: benar/salah dan kunci langsung, skor berjalan.
6. Mode Simulasi: timer (durasi mengikuti ujian asli, cek sumber resmi), nomor soal, hasil di akhir.
7. Tombol terjemahan Bahasa Indonesia untuk soal dan pilihan.
8. Video pembelajaran (khusus akun).
9. Riwayat skor per paket.
10. Panel admin: buat/nonaktifkan akun, masa aktif, reset perangkat, kelola paket/soal/video.
11. Pipeline konten: impor data soal → terjemahan AI → review manusia → terbit.
12. **Flashcard istilah** (keputusan 2026-12-12): kartu diambil dari istilah di soal (kanji, furigana, arti ID). Dijawab pilihan ganda, sistem yang menilai. Jadwal ulang sederhana (kotak bertingkat, jarak maksimal ±19 hari).
13. **Sesi harian**: kartu jatuh tempo + 10 soal, ±1/4 diambil dari soal/kartu yang paling sering salah.
14. **Target harian dan streak** (keputusan 2026-12-12): target berupa jumlah kartu/soal; streak punya 1 hari libur per minggu.
15. **Ringkasan harian siswa**: target tercapai/tidak, akurasi hari ini, kalender 30 hari, 3 istilah terlemah.
16. **Analitik admin dasar**: siswa aktif harian, siswa tidak aktif ≥ 3 hari (untuk WA manual), paket dengan soal paling sering salah.
17. Semua paket terbuka; app menyarankan paket berikutnya (tanpa kunci nilai lulus).

### Rilis 2+
- Analitik siswa lengkap: tren akurasi per topik, prediksi siap ujian.
- Pengingat harian (push).
- Dek kosakata umum (N4/JFT) di luar istilah soal.
- Laporan per kelas untuk pengajar/LPK.
- Bank soal salah & ulang otomatis; progres per topik.
- 6 bahasa terjemahan tambahan (EN, Filipino, Thai, Myanmar, Vietnam, Khmer).
- Sektor SSW lain.
- Pembayaran otomatis (QRIS) — lihat catatan aturan Play Store di checklist.
- Penjelasan jawaban (mengapa benar).

### Tidak dikerjakan
Mode offline; daftar mandiri; chat/forum.

## 5. User stories (kriteria selesai)
- **US-01** Sebagai pengunjung, aku bisa mencoba 20 soal tanpa daftar. *Selesai bila*: soal 21 menampilkan ajakan menghubungi admin; tidak ada endpoint yang mengembalikan soal > 20 tanpa sesi.
- **US-02** Sebagai siswa, aku login dengan akun dari admin. *Selesai bila*: login di HP kedua ditolak atau mengeluarkan HP pertama (sesuai keputusan A06.09), dan admin bisa mereset.
- **US-03** Sebagai siswa, aku menjawab soal dan langsung tahu benar/salah. *Selesai bila*: setelah memilih, jawaban terkunci, kunci tampil, skor Benar/Salah bertambah.
- **US-04** Sebagai siswa, aku berlatih dengan timer seperti ujian. *Selesai bila*: waktu habis → paket otomatis selesai dan skor disimpan; tutup tab lalu buka lagi → sisa waktu benar.
- **US-05** Sebagai siswa, aku menekan "Terjemahkan" dan melihat soal + pilihan dalam Bahasa Indonesia. *Selesai bila*: terjemahan muncul < 1 detik (sudah tersimpan), teks Jepang tetap terlihat.
- **US-06** Sebagai admin, aku membuat akun siswa dengan masa aktif. *Selesai bila*: siswa kedaluwarsa tidak bisa membuka konten berbayar.
- **US-07** Sebagai editor, aku mengimpor soal dan menyetujui terjemahan. *Selesai bila*: soal berstatus belum disetujui tidak tampil ke siswa.

- **US-08** Sebagai siswa, aku membuka app dan langsung melihat sesi hari ini. *Selesai bila*: beranda menampilkan jumlah kartu jatuh tempo + soal, tombol "Mulai", dan progres target hari ini.
- **US-09** Sebagai siswa, aku menjawab flashcard pilihan ganda. *Selesai bila*: jawaban benar menaikkan kotak kartu, salah mengembalikan ke kotak awal, dan tanggal ulang berikutnya tersimpan di server.
- **US-10** Sebagai siswa, aku melihat streak dan kalender belajarku. *Selesai bila*: bolos 1 hari dalam seminggu tidak memutus streak; bolos 2 hari memutus; batas hari mengikuti WIB.
- **US-11** Sebagai admin, aku melihat siswa yang tidak aktif ≥ 3 hari. *Selesai bila*: daftar berisi nama, no WA, hari terakhir aktif, dan bisa diurutkan.

## 6. Metrik sukses
[KEPUTUSAN DIBUTUHKAN: target angka] Usulan: konversi coba gratis → hubungi admin; % siswa aktif mingguan; rata-rata paket selesai per siswa; skor rata-rata naik antar percobaan; (jangka panjang) laporan kelulusan ujian dari siswa.

## 7. Model bisnis
Bayar sekali / per periode lewat transfer manual. Harga dan masa aktif: [KEPUTUSAN DIBUTUHKAN].

## 8. Risiko utama
1. Konten disalin & dibagikan (screenshot, berbagi akun).
2. Kebijakan pembayaran Google Play untuk konten digital yang dibeli di luar app.
3. Kemiripan dengan soal ujian resmi (hak cipta / larangan publikasi soal).
4. Akurasi terjemahan AI untuk istilah pertanian.
5. Format ujian berubah.
