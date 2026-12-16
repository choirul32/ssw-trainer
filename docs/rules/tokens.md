# Aturan token & model (SSW Trainer)

Disepakati 2026-12-15. Diperbarui 2026-12-16. Melengkapi aturan global di `~/.claude/CLAUDE.md`.

## Model
- Aturan model mengikuti aturan global `~/.claude/CLAUDE.md` poin 6. Jangan minta user pindah `/model`.
- Dari Opus: delegasikan kerja tulis/baca ke subagent Sonnet. Dari Sonnet: delegasikan desain/debug rumit ke subagent Opus.
- Default sesi projek: Sonnet, lewat `.claude/settings.json`.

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

## File besar & MCP
- Read di-deny (`.claude/settings.json`): `scripts/**/mentah.json`, `scripts/**/suntingan-*.json`, `supabase/content/**`, `package-lock.json`, `*.tsbuildinfo`. Pakai `node scripts/intip.mjs <file> [kata]`.
- Konektor claude.ai (Google Sheets, Claude Docs) dimatikan lewat env `ENABLE_CLAUDEAI_MCP_SERVERS=false`. Supabase MCP (`.mcp.json`) dan Chrome tetap aktif.
