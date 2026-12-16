# SSW Trainer

Latihan ujian SSW berbahasa Jepang: Next.js 15 App Router + Supabase + Vercel.

## Peta baca
- Skema & ADR: `docs/tech/README.md`. PRD: `docs/prd.md`. Aturan token: `docs/rules/tokens.md`.
- Status kerja & NEXT: `task.md`. Checklist: `checklist.md` (baca via grep, jangan utuh).

## Arsitektur (aturan baku)
- Tiap route di `src/app/**` = `page.tsx` (server, ambil data) + `actions.ts` (server action tipis: panggil RPC + revalidate) + komponen klien di folder yang sama.
- Logika bisnis/penilaian/akses ada di RPC + RLS Supabase (migrasi `supabase/migrations/`). Kunci jawaban tidak pernah ke klien (ADR-02).
- Komponen pindah ke `src/components` hanya bila dipakai >=2 route. `src/lib` hanya util bersama.
- Jangan menambah lapisan baru (mis. `src/features`) tanpa keputusan user.

## Batas file
- Soft limit 250 baris (ESLint `max-lines` warn). File yang lewat dipecah saat berikutnya disentuh, bukan refactor massal.

## Migrasi
- Jangan baca semua file migrasi. Skema dari `docs/tech/README.md`, lalu `grep` nama tabel/fungsi di `supabase/migrations/`.
- Jangan squash migrasi.

## Script konten
- Sekarang: `scripts/konten-tg2/`. Untuk paket/sektor berikutnya, ubah dulu jadi pipeline generik `scripts/konten/` (ekstrak/buat/muat sekali, argumen nama paket) dengan data di `scripts/konten/data/<paket>/`. Jangan salin folder script per paket.
- `mentah.json` tetap di git (satu-satunya salinan sumber).

## File besar
- Di-deny dari Read: `scripts/**/mentah.json`, `scripts/**/suntingan-*.json`, `supabase/content/**`, `package-lock.json`, `*.tsbuildinfo`.
- Pakai `node scripts/intip.mjs <file> [kata]` untuk ringkasan struktur atau cari isi.

## Dokumen kerja
- `task.md` hanya posisi sekarang + NEXT (±100 baris). Bagian selesai dipindah ke `docs/arsip/YYYY-MM.md`.
