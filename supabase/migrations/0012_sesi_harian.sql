-- X.25: sesi harian = 10 soal gabungan lintas paket; ±1/4 dari soal yang paling sering salah (attempt mode 'harian').
-- Soal terpilih disimpan di attempt_questions supaya refresh tidak mengubah isi sesi.

alter table attempts alter column package_id drop not null;

create table attempt_questions (
  attempt_id  uuid not null references attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  urutan      int not null,
  primary key (attempt_id, question_id)
);
alter table attempt_questions enable row level security;
create policy aq_self on attempt_questions for select using (
  exists (select 1 from attempts a where a.id = attempt_id and (a.user_id = auth.uid() or is_admin()))
);

create function start_daily(p_jumlah int default 10)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  v_lemah int;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke sesi harian'; end if;
  if p_jumlah is null or p_jumlah < 1 or p_jumlah > 50 then p_jumlah := 10; end if;

  -- Sesi hari ini yang belum selesai dilanjutkan.
  select a.id into v_id from attempts a
  where a.user_id = auth.uid() and a.mode = 'harian' and a.selesai is null
    and (a.mulai at time zone 'Asia/Jakarta')::date = v_wib
  order by a.mulai desc limit 1;
  if found then return v_id; end if;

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

-- Daftar id soal sesi (urut), untuk dimuat klien lewat RLS questions.
create function daily_question_ids(p_attempt uuid)
returns setof uuid
language sql stable security definer set search_path = public as $$
  select aq.question_id from attempt_questions aq
  join attempts a on a.id = aq.attempt_id
  where aq.attempt_id = p_attempt and a.user_id = auth.uid() and a.mode = 'harian'
  order by aq.urutan;
$$;

-- submit_answer: soal sesi harian harus ada di attempt_questions; selain itu sama seperti 0007.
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

  if v_att.mode = 'simulasi' then
    select durasi_menit into v_durasi from packages where id = v_att.package_id;
    if now() > v_att.mulai + make_interval(mins => v_durasi) + interval '5 seconds' then
      raise exception 'waktu habis';
    end if;
  end if;

  select jsonb_array_length(q.opsi) into v_opsi
  from questions q join packages p on p.id = q.package_id
  where q.id = p_question
    and q.status = 'published' and p.published
    and (p.gratis or has_paid_access())
    and (case when v_att.mode = 'harian'
              then exists (select 1 from attempt_questions aq where aq.attempt_id = p_attempt and aq.question_id = q.id)
              else q.package_id = v_att.package_id end);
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

  if v_att.mode = 'simulasi' then
    return query select null::boolean, null::int, null::text;
  end if;
  return query select v_ok, v_key.kunci, v_key.penjelasan;
end $$;

revoke all on function start_daily(int), daily_question_ids(uuid) from public, anon;
grant execute on function start_daily(int), daily_question_ids(uuid) to authenticated;
