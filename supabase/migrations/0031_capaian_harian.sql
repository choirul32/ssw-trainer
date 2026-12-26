-- Redesign v2 (item 21b): rekor streak + yang dikuasai hari ini. Hanya membaca; aturan target, streak, dan penilaian tetap.

-- Streak terpanjang yang pernah dicapai. Aturan hari dan libur sama dengan ringkasan_hari (0030), dihitung mundur dari tiap hari tercapai.
create function rekor_streak()
returns int
language plpgsql stable security definer set search_path = public as $$
declare
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  v_tk int; v_ts int; v_ok date[]; v_min date;
  e date; d date; v_skip date; v_count int; v_rekor int := 0;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  select us.target_kartu, us.target_soal into v_tk, v_ts from user_settings us where us.user_id = auth.uid();
  v_tk := coalesce(v_tk, 20); v_ts := coalesce(v_ts, 10);
  select min(ds.tanggal),
         coalesce(array_agg(ds.tanggal) filter (where (ds.kartu >= v_tk or ds.kartu_habis) and ds.soal >= v_ts), '{}')
    into v_min, v_ok
  from daily_stats ds where ds.user_id = auth.uid();
  if v_min is null then return 0; end if;
  if v_tk = 0 and v_ts = 0 then return v_wib - v_min + 1; end if;   -- target 0+0: setiap hari tercapai

  foreach e in array v_ok loop
    d := e; v_skip := null; v_count := 0;
    while d >= v_min loop
      if d = any(v_ok) then v_count := v_count + 1;
      elsif v_skip is null or v_skip - d >= 7 then v_skip := d;     -- 1 libur per 7 hari
      else exit;
      end if;
      d := d - 1;
    end loop;
    v_rekor := greatest(v_rekor, v_count);
  end loop;
  return v_rekor;
end $$;

-- Dikuasai hari ini (WIB): istilah yang pertama kali dijawab benar, dan soal yang jawaban sebelumnya salah lalu benar.
-- Simulasi yang masih berjalan tidak ikut: benar/salahnya belum boleh terbaca (0028, ADR-02).
create function capaian_hari()
returns table (jenis text, teks text, arti text)
language sql stable security definer set search_path = public as $$
  with hari as (
    select (now() at time zone 'Asia/Jakarta')::date::timestamp at time zone 'Asia/Jakarta' as mulai
  ),
  istilah as (
    select tm.kanji, tm.arti_id, min(r.dijawab_pada) as pada
    from card_reviews r join terms tm on tm.id = r.term_id
    where r.user_id = auth.uid() and r.benar
    group by tm.id, tm.kanji, tm.arti_id
    having min(r.dijawab_pada) >= (select mulai from hari)
  ),
  jawaban as (
    select w.question_id, w.pilihan, w.benar, w.dijawab_pada,
           lag(w.benar) over (partition by w.question_id order by w.dijawab_pada) as sebelumnya
    from answers w join attempts a on a.id = w.attempt_id
    where a.user_id = auth.uid() and (a.mode <> 'simulasi' or a.selesai is not null)
  ),
  soal as (
    select distinct on (j.question_id) q.opsi ->> j.pilihan as teks, j.dijawab_pada as pada
    from jawaban j join questions q on q.id = j.question_id
    where j.benar and not j.sebelumnya and j.dijawab_pada >= (select mulai from hari)
    order by j.question_id, j.dijawab_pada
  )
  select x.jenis, x.teks, x.arti from (
    select 'istilah' as jenis, i.kanji as teks, i.arti_id as arti, i.pada from istilah i
    union all
    select 'soal', s.teks, null, s.pada from soal s
  ) x
  order by x.pada;
$$;

revoke all on function rekor_streak(), capaian_hari() from public, anon;
grant execute on function rekor_streak(), capaian_hari() to authenticated;
