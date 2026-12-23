-- Item 20a2: hari tercapai bila (kartu >= target ATAU kartu hari itu habis) dan soal >= target.
-- Kartu yang sudah dinilai baru jatuh tempo besok atau sesudahnya, jadi stok sehari bisa kurang dari target.
-- Dicatat per hari saat ada aktivitas, karena stok kartu hari lampau tidak bisa dihitung ulang.
alter table daily_stats add column kartu_habis boolean not null default false;

create function _catat_kartu_habis()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- Sekali habis tetap habis untuk hari itu (istilah yang baru diterbitkan tidak membatalkannya).
  if not new.kartu_habis and new.tanggal = (now() at time zone 'Asia/Jakarta')::date then
    new.kartu_habis := not exists (   -- syarat kartu tersedia sama dengan next_cards
      select 1 from terms tm
      left join card_states cs on cs.term_id = tm.id and cs.user_id = new.user_id
      where tm.published and (cs.user_id is null or cs.jatuh_tempo <= new.tanggal)
    );
  end if;
  return new;
end $$;
revoke all on function _catat_kartu_habis() from public, anon, authenticated;

create trigger daily_stats_kartu_habis before insert or update on daily_stats
for each row execute function _catat_kartu_habis();

-- Sama dengan 0025, hanya syarat kartu yang berubah.
create or replace function ringkasan_hari()
returns table (kartu int, soal int, target_kartu int, target_soal int, streak int, hari_ini_tercapai boolean)
language plpgsql stable security definer set search_path = public as $$
declare
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  v_tk int := 20; v_ts int := 10;
  v_k int := 0; v_s int := 0; v_habis boolean := false;
  v_ok date[]; v_min date;
  d date; v_count int := 0; v_skip date := null;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  select us.target_kartu, us.target_soal into v_tk, v_ts from user_settings us where us.user_id = auth.uid();
  v_tk := coalesce(v_tk, 20); v_ts := coalesce(v_ts, 10);
  select ds.kartu, ds.soal, ds.kartu_habis into v_k, v_s, v_habis from daily_stats ds where ds.user_id = auth.uid() and ds.tanggal = v_wib;
  v_k := coalesce(v_k, 0); v_s := coalesce(v_s, 0); v_habis := coalesce(v_habis, false);
  hari_ini_tercapai := (v_k >= v_tk or v_habis) and v_s >= v_ts;

  select min(ds.tanggal),
         coalesce(array_agg(ds.tanggal) filter (where (ds.kartu >= v_tk or ds.kartu_habis) and ds.soal >= v_ts), '{}')
    into v_min, v_ok
  from daily_stats ds where ds.user_id = auth.uid();

  d := case when hari_ini_tercapai then v_wib else v_wib - 1 end;   -- hari ini yang belum selesai tidak memutus streak
  while v_min is not null and d >= v_min loop
    -- target 0+0: hari tanpa baris pun tercapai (sama dengan 0011)
    if d = any(v_ok) or (v_tk = 0 and v_ts = 0) then v_count := v_count + 1;
    elsif v_skip is null or v_skip - d >= 7 then v_skip := d;       -- 1 libur per 7 hari
    else exit;
    end if;
    d := d - 1;
  end loop;

  kartu := v_k; soal := v_s; target_kartu := v_tk; target_soal := v_ts; streak := v_count;
  return next;
end $$;

-- Sama dengan 0027, hanya syarat kartu yang berubah.
create or replace function pengingat_tertunda(p_jam int)
returns table (user_id uuid, endpoint text, p256dh text, auth text, kartu int, soal int, target_kartu int, target_soal int)
language sql stable security definer set search_path = public as $$
  select s.user_id, p.endpoint, p.p256dh, p.auth,
         coalesce(d.kartu, 0), coalesce(d.soal, 0), s.target_kartu, s.target_soal
  from user_settings s
  join push_subscriptions p on p.user_id = s.user_id
  left join daily_stats d on d.user_id = s.user_id and d.tanggal = (now() at time zone 'Asia/Jakarta')::date
  where s.pengingat_jam = p_jam
    and not ((coalesce(d.kartu, 0) >= s.target_kartu or coalesce(d.kartu_habis, false)) and coalesce(d.soal, 0) >= s.target_soal);
$$;
