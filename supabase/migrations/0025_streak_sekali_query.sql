-- Audit 10: ringkasan_hari tidak lagi menjalankan satu SELECT per hari mundur sepanjang streak.
-- Hari yang mencapai target diambil sekali ke array, lalu dihitung di memori. Aturan tetap (ADR-07, ADR-09):
-- batas hari WIB, hari ini yang belum selesai tidak memutus, 1 hari libur per 7 hari.
create or replace function ringkasan_hari()
returns table (kartu int, soal int, target_kartu int, target_soal int, streak int, hari_ini_tercapai boolean)
language plpgsql stable security definer set search_path = public as $$
declare
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  v_tk int := 20; v_ts int := 10;
  v_k int := 0; v_s int := 0;
  v_ok date[]; v_min date;
  d date; v_count int := 0; v_skip date := null;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  select us.target_kartu, us.target_soal into v_tk, v_ts from user_settings us where us.user_id = auth.uid();
  v_tk := coalesce(v_tk, 20); v_ts := coalesce(v_ts, 10);
  select ds.kartu, ds.soal into v_k, v_s from daily_stats ds where ds.user_id = auth.uid() and ds.tanggal = v_wib;
  v_k := coalesce(v_k, 0); v_s := coalesce(v_s, 0);
  hari_ini_tercapai := v_k >= v_tk and v_s >= v_ts;

  select min(ds.tanggal),
         coalesce(array_agg(ds.tanggal) filter (where ds.kartu >= v_tk and ds.soal >= v_ts), '{}')
    into v_min, v_ok
  from daily_stats ds where ds.user_id = auth.uid();

  d := case when hari_ini_tercapai then v_wib else v_wib - 1 end;   -- hari ini yang belum selesai tidak memutus streak
  while v_min is not null and d >= v_min loop
    if d = any(v_ok) or (v_tk = 0 and v_ts = 0) then               -- target 0+0: hari tanpa baris pun tercapai (sama dgn 0011) v_count := v_count + 1;
    elsif v_skip is null or v_skip - d >= 7 then v_skip := d;       -- 1 libur per 7 hari
    else exit;
    end if;
    d := d - 1;
  end loop;

  kartu := v_k; soal := v_s; target_kartu := v_tk; target_soal := v_ts; streak := v_count;
  return next;
end $$;
