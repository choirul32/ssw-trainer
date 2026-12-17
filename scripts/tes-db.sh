#!/usr/bin/env bash
# Menjalankan semua tes SQL di supabase/tests/ terhadap Supabase LOKAL/CI (seed.sql), bukan produksi.
# Tiap tes berakhir dengan exception (rollback). Lolos bila:
#   - file punya baris "-- HARAPAN-PERSIS: <teks>" dan pesannya persis "HASIL: <teks>", atau
#   - tanpa baris itu, pesannya diawali "ROLLBACK_OK".
# Pakai: npm run test:db   (butuh psql + `supabase start`; DB_URL bisa diganti lewat env)
set -u
DB_URL="${DB_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"
cd "$(dirname "$0")/../supabase/tests" || exit 2
gagal=0; total=0
for f in *.sql; do
  total=$((total + 1))
  pesan=$(psql "$DB_URL" -X -q -v ON_ERROR_STOP=1 -f "$f" 2>&1 | grep -m1 'ERROR:' | sed -E 's/^.*ERROR:  //; s/[[:space:]]+$//')
  harap=$(grep -m1 '^-- HARAPAN-PERSIS: ' "$f" | sed -E 's/^-- HARAPAN-PERSIS: //; s/[[:space:]]+$//')
  if [ -n "$harap" ]; then
    [ "$pesan" = "HASIL: $harap" ] && ok=1 || ok=0
  else
    case "$pesan" in ROLLBACK_OK*) ok=1 ;; *) ok=0 ;; esac
  fi
  if [ "$ok" = 1 ]; then
    echo "LOLOS  $f"
  else
    gagal=$((gagal + 1))
    echo "GAGAL  $f"
    echo "   dapat : $pesan"
    [ -n "$harap" ] && echo "   harap : HASIL: $harap"
  fi
done
echo "$((total - gagal))/$total lolos"
[ "$gagal" = 0 ]
