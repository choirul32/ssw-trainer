# App Profile — SSW Trainer (nama kerja)

Diputuskan: 2026-12-12 (sesi app-grill). Nama final: [KEPUTUSAN DIBUTUHKAN]

## Ringkasan
Aplikasi trainer berbasis web (PWA) + Android (Play Store via TWA) untuk calon pekerja migran Indonesia yang menyiapkan **ujian keterampilan Tokutei Ginou (SSW)**. Referensi pasar: tg2pertanian.com (latihan soal, kunci langsung, timer, terjemahan, video, akun via admin, 1 akun 1 HP).

## Jawaban gerbang

| Gerbang | Jawaban | Sumber |
| --- | --- | --- |
| Cakupan | Ujian kerja SSW per sektor; mulai **satu sektor**. Sektor pertama: Pertanian *(asumsi, konfirmasi)* | User 2026-12-12 |
| Sumber konten | Soal & video dibuat sendiri / tim pengajar. User sudah punya data soal | User 2026-12-12 |
| G-TYPE | Web app (PWA) + dibungkus Play Store (TWA). Satu kode | User 2026-12-12 |
| G-AUTH | Ya. Login sendiri; akun dibuat admin (tanpa daftar mandiri) | Referensi + user |
| G-ROLE | Ya: admin, siswa. (Pengajar/editor konten: *asumsi, konfirmasi*) | Referensi |
| G-MULTI | Tidak, satu organisasi *(asumsi, konfirmasi)* | — |
| G-PAY | Tidak ada gateway. Transfer manual ke admin, admin aktifkan akun | User 2026-12-12 |
| G-NOTIF | Tidak ada notifikasi otomatis di rilis 1; admin kontak via WhatsApp manual *(asumsi, konfirmasi)* | — |
| G-REALTIME | Tidak | — |
| G-OFFLINE | Tidak, online saja | User 2026-12-12 |
| G-AI | Ya, **di pipeline konten**: soal diterjemahkan AI dari data user. Tidak dipanggil saat siswa klik *(asumsi, konfirmasi: batch sekali, dicek manusia)* | User 2026-12-12 |
| G-INTEG | Ya: API LLM (terjemahan), hosting video | Turunan |
| G-ADMIN | Ya: kelola akun, reset perangkat, kelola soal/video | Referensi |
| G-PII | Ya: nama, nomor HP/WA, ID perangkat | Referensi |
| G-LANG | UI Bahasa Indonesia; soal bahasa Jepang + furigana; terjemahan **Indonesia saja** di rilis 1. 6 bahasa lain menyusul | User 2026-12-12 |
| G-SCALE | < 500 siswa tahun pertama | User 2026-12-12 |
| G-PUBLIC | Ya: landing page + 20 soal gratis perlu ditemukan di Google *(asumsi, konfirmasi)* | Referensi |

## Fitur pembeda dari referensi (usulan, belum disetujui)
- Mode **Latihan** (kunci langsung) vs mode **Simulasi Ujian** (timer, kunci di akhir) — ujian asli tidak menampilkan kunci per soal.
- **Bank soal salah**: soal yang pernah salah dikumpulkan untuk diulang.
- Progres per topik/paket.

## Stack
[KEPUTUSAN DIBUTUHKAN] — usulan di `docs/tech/README.md`.
