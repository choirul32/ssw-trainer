-- Latihan yang belum selesai dilanjutkan, bukan dibuat dobel (temuan uji 2026-12-16 + audit 11 start_daily dobel).
-- Kunci advisory per user: dua panggilan bersamaan (klik ganda, dua tab) tidak lagi membuat dua attempt.
-- Attempt yang semua soalnya sudah dijawab tapi belum ditutup, ditutup dengan skor dari jawaban yang masuk.

create or replace function start_attempt(p_package uuid, p_mode attempt_mode)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_durasi int; v_total int;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  select p.durasi_menit into v_durasi from packages p
  where p.id = p_package and p.published and (p.gratis or has_paid_access());
  if not found then raise exception 'tidak ada akses ke paket ini'; end if;
  perform pg_advisory_xact_lock(hashtextextended('attempt:' || auth.uid()::text, 0));

  if p_mode = 'simulasi' then
    -- Simulasi yang masih berjalan dilanjutkan (bukan dimulai ulang), supaya refresh tidak mengulang waktu.
    select a.id into v_id from attempts a
    where a.user_id = auth.uid() and a.package_id = p_package and a.mode = 'simulasi'
      and a.selesai is null and a.mulai + make_interval(mins => v_durasi) > now()
    order by a.mulai desc limit 1;
    if found then return v_id; end if;
  elsif p_mode = 'latihan' then
    -- Latihan terbuka yang masih punya soal belum dijawab dilanjutkan.
    select count(*) into v_total from questions q where q.package_id = p_package and q.status = 'published';
    select a.id into v_id from attempts a
    where a.user_id = auth.uid() and a.package_id = p_package and a.mode = 'latihan' and a.selesai is null
      and (select count(*) from answers w where w.attempt_id = a.id) < v_total
    order by a.mulai desc limit 1;
  end if;

  -- Attempt terbuka lain untuk paket+mode ini ditutup dengan skor dari jawaban yang masuk.
  update attempts a set selesai = now(),
    skor = (select count(*) filter (where w.benar) from answers w where w.attempt_id = a.id)
  where a.user_id = auth.uid() and a.package_id = p_package and a.mode = p_mode and a.selesai is null
    and a.id is distinct from v_id;
  if v_id is not null then return v_id; end if;

  insert into attempts (user_id, package_id, mode) values (auth.uid(), p_package, p_mode)
  returning id into v_id;
  return v_id;
end $$;

-- start_daily: sama seperti 0012, ditambah kunci advisory dan penutupan sesi hari ini yang sudah terjawab semua.
create or replace function start_daily(p_jumlah int default 10)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  v_lemah int;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke sesi harian'; end if;
  if p_jumlah is null or p_jumlah < 1 or p_jumlah > 50 then p_jumlah := 10; end if;
  perform pg_advisory_xact_lock(hashtextextended('attempt:' || auth.uid()::text, 0));

  -- Sesi hari ini yang belum selesai dan masih punya soal belum dijawab dilanjutkan.
  select a.id into v_id from attempts a
  where a.user_id = auth.uid() and a.mode = 'harian' and a.selesai is null
    and (a.mulai at time zone 'Asia/Jakarta')::date = v_wib
    and (select count(*) from answers w where w.attempt_id = a.id)
      < (select count(*) from attempt_questions aq where aq.attempt_id = a.id)
  order by a.mulai desc limit 1;
  if found then return v_id; end if;

  -- Sesi harian terbuka lain (hari sebelumnya / sudah terjawab semua) ditutup.
  update attempts a set selesai = now(),
    skor = (select count(*) filter (where w.benar) from answers w where w.attempt_id = a.id)
  where a.user_id = auth.uid() and a.mode = 'harian' and a.selesai is null;

  insert into attempts (user_id, package_id, mode) values (auth.uid(), null, 'harian') returning id into v_id;
  v_lemah := ceil(p_jumlah / 4.0)::int;

  with akses as (
    select q.id from questions q join packages p on p.id = q.package_id
    where q.status = 'published' and p.published
  ),
  salah as (   -- yang paling sering salah dulu
    select w.question_id as id, 1 as grup from answers w
    join attempts a on a.id = w.attempt_id and a.user_id = auth.uid()
    where not w.benar and w.question_id in (select id from akses)
    group by w.question_id
    order by count(*) desc, random()
    limit v_lemah
  ),
  sisa as (    -- sisanya: belum pernah dijawab dulu, lalu yang paling lama tidak dijawab
    select ak.id, 2 as grup from akses ak
    where ak.id not in (select id from salah)
    order by (select max(w.dijawab_pada) from answers w join attempts a on a.id = w.attempt_id
              where a.user_id = auth.uid() and w.question_id = ak.id) nulls first, random()
    limit p_jumlah - (select count(*) from salah)
  ),
  gabung as (select id, grup from salah union all select id, grup from sisa)
  insert into attempt_questions (attempt_id, question_id, urutan)
  select v_id, g.id, row_number() over (order by random()) from gabung g;

  if not exists (select 1 from attempt_questions where attempt_id = v_id) then
    raise exception 'belum ada soal terbit';
  end if;
  return v_id;
end $$;
