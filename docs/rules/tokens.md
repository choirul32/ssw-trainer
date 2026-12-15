# Aturan token & model (SSW Trainer)

Disepakati 2026-12-15. Melengkapi aturan global di `~/.claude/CLAUDE.md`.

## Model
- Default sesi: **Sonnet** (di-set di `.claude/settings.json`). Baca, tulis, edit, docs, data.
- Naik ke **Opus** (`/model opus`) hanya untuk desain, arsitektur, debugging rumit, dan penilaian visual final. Turun lagi ke Sonnet setelah selesai.
- Subagent penulis (Sonnet) hanya bila sesi sedang di Opus dan ada edit massal/boilerplate dengan spesifikasi jelas.

## Haiku (subagent)
- Cari file/kode dan inventaris.
- Jalankan build/tes, laporkan hanya yang gagal.
- Rangkum file/log panjang (spot-check hasilnya sebelum dipercaya).
- Jalankan lint/aksesibilitas otomatis dan laporkan temuan. Perbaikannya tetap di Sonnet.

## Skill UI
- `frontend-design`, `design-taste-frontend`, `animation-vocabulary`, `animation-performance`: dipanggil sekali di awal task yang membangun atau me-redesign UI. Jangan dimuat di sesi non-UI.
- `accessibility`: dijalankan sekali di akhir task UI sebagai audit.
- `clean-architecture`: hanya saat memutuskan batas modul/layer.

## Sesi
- Satu task per sesi. Selesai + commit → `/clear`.
- Konteks ±150k → `/compact`. ±250k → tulis handoff ke dokumen fitur yang ada, mulai sesi baru.
- File >300 baris: `grep -n` dulu, baca rentang yang perlu saja.
- Screenshot ≤960 px lebar; gabungkan jadi satu contact sheet.
