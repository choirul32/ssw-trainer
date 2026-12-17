-- Uji X.25. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: jumlah=10; lanjut=true; jawab_ok=true; luar_sesi=ditolak;
-- Harapan: jumlah=10 (atau semua soal bila <10); lanjut=true (panggilan kedua memakai sesi yang sama);
-- jawab_ok=true; luar_sesi=ditolak
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); a uuid; a2 uuid; q uuid; q_luar uuid; n int;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;  -- akun uji butuh masa aktif
  delete from attempts where user_id = v_sid and mode = 'harian';
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  a := start_daily(10);
  select count(*) into n from daily_question_ids(a); r := r || 'jumlah=' || n || '; ';
  a2 := start_daily(10); r := r || 'lanjut=' || (a = a2) || '; ';
  select x into q from daily_question_ids(a) x limit 1;
  perform submit_answer(a, q, 0); r := r || 'jawab_ok=true; ';
  reset role;
  select id into q_luar from questions where status = 'published' and id not in (select question_id from attempt_questions where attempt_id = a) limit 1;
  set local role authenticated;
  begin
    if q_luar is null then r := r || 'luar_sesi=tidak_ada_soal_lain; ';
    else perform submit_answer(a, q_luar, 0); r := r || 'luar_sesi=LOLOS(SALAH); '; end if;
  exception when others then r := r || 'luar_sesi=ditolak; '; end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
