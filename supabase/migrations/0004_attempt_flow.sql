-- A04.05 / A07.02: alur latihan sepenuhnya lewat fungsi server.
-- Siswa tidak punya INSERT/UPDATE ke attempts/answers; kunci hanya keluar setelah dijawab.

create function start_attempt(p_package uuid, p_mode attempt_mode)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  if not exists (
    select 1 from packages p
    where p.id = p_package and p.published and (p.gratis or has_paid_access())
  ) then
    raise exception 'tidak ada akses ke paket ini';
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
  v_wib   date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into v_att from attempts where id = p_attempt and user_id = auth.uid();
  if not found then raise exception 'attempt tidak valid'; end if;
  if v_att.selesai is not null then raise exception 'attempt sudah selesai'; end if;

  -- Soal harus milik paket attempt ini dan terlihat oleh pemanggil.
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

  return query select v_ok, v_key.kunci, v_key.penjelasan;
end $$;

create function finish_attempt(p_attempt uuid)
returns int
language plpgsql security definer set search_path = public as $$
declare v_skor int;
begin
  select count(*) filter (where benar) into v_skor from answers where attempt_id = p_attempt;
  update attempts set selesai = now(), skor = v_skor
  where id = p_attempt and user_id = auth.uid() and selesai is null;
  if not found then raise exception 'attempt tidak valid atau sudah selesai'; end if;
  return v_skor;
end $$;

revoke all on function start_attempt(uuid, attempt_mode), finish_attempt(uuid) from public, anon;
grant execute on function start_attempt(uuid, attempt_mode), finish_attempt(uuid) to authenticated;
