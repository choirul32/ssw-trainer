-- Redesign simulasi (item 18): jawaban simulasi boleh diganti sampai attempt ditutup.
-- Supaya "boleh ganti" tidak menjadi cara mencari kunci (ADR-02), benar/salah tidak bisa dibaca selama simulasi berjalan:
--   1. baris answers simulasi yang belum selesai disembunyikan dari siswa (attempt_state tetap memberi pilihannya);
--   2. daily_stats.benar baru ditambah saat simulasi ditutup (daily_stats.soal tetap saat soal pertama kali dijawab).

drop policy answers_self on answers;
create policy answers_self on answers for select using (
  exists (select 1 from attempts a where a.id = answers.attempt_id
    and (is_admin() or (a.user_id = auth.uid() and (a.mode <> 'simulasi' or a.selesai is not null))))
);

-- Simulasi yang sedang terbuka sudah terhitung dengan aturan lama: tarik dulu, dihitung lagi saat ditutup.
update daily_stats d set benar = greatest(0, d.benar - x.n)
from (
  select a.user_id, (w.dijawab_pada at time zone 'Asia/Jakarta')::date as tanggal, count(*)::int as n
  from answers w join attempts a on a.id = w.attempt_id
  where a.mode = 'simulasi' and a.selesai is null and w.benar
  group by 1, 2
) x
where d.user_id = x.user_id and d.tanggal = x.tanggal;

-- Dipicu semua jalur penutupan (finish_attempt dan start_attempt). Masuk ke hari soal itu dijawab, jadi benar <= soal.
create function catat_benar_simulasi()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update daily_stats d set benar = d.benar + x.n
  from (
    select (w.dijawab_pada at time zone 'Asia/Jakarta')::date as tanggal, count(*)::int as n
    from answers w where w.attempt_id = new.id and w.benar group by 1
  ) x
  where d.user_id = new.user_id and d.tanggal = x.tanggal;
  return null;
end $$;
revoke all on function catat_benar_simulasi() from public, anon, authenticated;

create trigger attempts_catat_benar_simulasi
after update of selesai on attempts
for each row when (new.mode = 'simulasi' and old.selesai is null and new.selesai is not null)
execute function catat_benar_simulasi();

-- Sama seperti 0012, kecuali: simulasi boleh mengganti jawaban, dan baris attempt dikunci agar tidak ada jawaban masuk setelah ditutup.
create or replace function submit_answer(p_attempt uuid, p_question uuid, p_pilihan int)
returns table (benar boolean, kunci int, penjelasan text)
language plpgsql security definer set search_path = public as $$
declare
  v_att   attempts%rowtype;
  v_key   question_keys%rowtype;
  v_opsi  int;
  v_ok    boolean;
  v_baru  boolean;
  v_durasi int;
  v_wib   date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into v_att from attempts where id = p_attempt and user_id = auth.uid() for update;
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
  v_baru := found;
  if not v_baru then
    if v_att.mode <> 'simulasi' then raise exception 'soal sudah dijawab'; end if;
    -- dijawab_pada sengaja tetap: itulah hari soal ini terhitung di daily_stats.
    update answers w set pilihan = p_pilihan, benar = v_ok
    where w.attempt_id = p_attempt and w.question_id = p_question;
  else
    insert into daily_stats (user_id, tanggal, soal, benar)
    values (auth.uid(), v_wib, 1, case when v_ok and v_att.mode <> 'simulasi' then 1 else 0 end)
    on conflict (user_id, tanggal)
    do update set soal = daily_stats.soal + 1, benar = daily_stats.benar + excluded.benar;
  end if;

  if v_att.mode = 'simulasi' then
    return query select null::boolean, null::int, null::text;
    return;
  end if;
  return query select v_ok, v_key.kunci, v_key.penjelasan;
end $$;
