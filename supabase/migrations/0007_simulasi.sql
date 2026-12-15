-- X.08 / X.09: Mode Simulasi. Waktu mulai disimpan di server (attempts.mulai), jadi timer tahan refresh/tutup tab.
-- Durasi default 60 menit sesuai A01.07 (SSW Pertanian, CBT Prometric).

alter table packages add column durasi_menit int not null default 60 check (durasi_menit > 0);

create or replace function start_attempt(p_package uuid, p_mode attempt_mode)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_durasi int;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  select p.durasi_menit into v_durasi from packages p
  where p.id = p_package and p.published and (p.gratis or has_paid_access());
  if not found then raise exception 'tidak ada akses ke paket ini'; end if;

  if p_mode = 'simulasi' then
    -- Simulasi yang masih berjalan dilanjutkan (bukan dimulai ulang), supaya refresh tidak mengulang waktu.
    select a.id into v_id from attempts a
    where a.user_id = auth.uid() and a.package_id = p_package and a.mode = 'simulasi'
      and a.selesai is null and a.mulai + make_interval(mins => v_durasi) > now()
    order by a.mulai desc limit 1;
    if found then return v_id; end if;
    -- Simulasi lama yang waktunya sudah habis ditutup dengan skor dari jawaban yang masuk.
    update attempts a set selesai = now(),
      skor = (select count(*) filter (where w.benar) from answers w where w.attempt_id = a.id)
    where a.user_id = auth.uid() and a.package_id = p_package and a.mode = 'simulasi' and a.selesai is null;
  end if;

  insert into attempts (user_id, package_id, mode) values (auth.uid(), p_package, p_mode)
  returning id into v_id;
  return v_id;
end $$;

create or replace function submit_answer(p_attempt uuid, p_question uuid, p_pilihan int)
returns table (benar boolean, kunci int, penjelasan text)
language plpgsql security definer set search_path = public as $$
declare
  v_att   attempts%rowtype;
  v_key   question_keys%rowtype;
  v_opsi  int;
  v_ok    boolean;
  v_durasi int;
  v_wib   date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into v_att from attempts where id = p_attempt and user_id = auth.uid();
  if not found then raise exception 'attempt tidak valid'; end if;
  if v_att.selesai is not null then raise exception 'attempt sudah selesai'; end if;

  -- Simulasi: tolak jawaban setelah waktu habis (toleransi 5 detik untuk jaringan).
  if v_att.mode = 'simulasi' then
    select durasi_menit into v_durasi from packages where id = v_att.package_id;
    if now() > v_att.mulai + make_interval(mins => v_durasi) + interval '5 seconds' then
      raise exception 'waktu habis';
    end if;
  end if;

  select jsonb_array_length(q.opsi) into v_opsi
  from questions q join packages p on p.id = q.package_id
  where q.id = p_question and q.package_id = v_att.package_id
    and q.status = 'published' and p.published
    and (p.gratis or has_paid_access());
  if not found then raise exception 'tidak ada akses ke soal ini'; end if;
  if p_pilihan is null or p_pilihan < 0 or p_pilihan >= v_opsi then
    raise exception 'pilihan tidak valid';
  end if;

  select * into v_key from question_keys where question_id = p_question;
  v_ok := (v_key.kunci = p_pilihan);

  insert into answers (attempt_id, question_id, pilihan, benar)
  values (p_attempt, p_question, p_pilihan, v_ok)
  on conflict (attempt_id, question_id) do nothing;
  if not found then raise exception 'soal sudah dijawab'; end if;

  insert into daily_stats (user_id, tanggal, soal, benar)
  values (auth.uid(), v_wib, 1, case when v_ok then 1 else 0 end)
  on conflict (user_id, tanggal)
  do update set soal = daily_stats.soal + 1,
                benar = daily_stats.benar + (case when v_ok then 1 else 0 end);

  -- Simulasi: kunci dan penjelasan tidak dibuka sampai selesai (hasil di akhir).
  if v_att.mode = 'simulasi' then
    return query select null::boolean, null::int, null::text;
  end if;
  return query select v_ok, v_key.kunci, v_key.penjelasan;
end $$;

-- Status simulasi untuk melanjutkan setelah refresh: sisa waktu dihitung di server.
create function attempt_state(p_attempt uuid)
returns table (sisa_detik int, dijawab jsonb)
language plpgsql security definer set search_path = public as $$
declare v_att attempts%rowtype; v_durasi int;
begin
  select * into v_att from attempts where id = p_attempt and user_id = auth.uid();
  if not found then raise exception 'attempt tidak valid'; end if;
  select durasi_menit into v_durasi from packages where id = v_att.package_id;
  return query select
    greatest(0, ceil(extract(epoch from (v_att.mulai + make_interval(mins => v_durasi) - now()))))::int,
    coalesce((select jsonb_object_agg(question_id, pilihan) from answers where attempt_id = p_attempt), '{}'::jsonb);
end $$;

revoke all on function attempt_state(uuid) from public, anon;
grant execute on function attempt_state(uuid) to authenticated;
