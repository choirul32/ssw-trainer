-- Uji X.08 / X.09. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: resume_sama=true; kunci_tersembunyi=true; sisa_ok=true; dijawab=1; telat=ditolak; baru_beda=true;
-- Harapan: resume_sama=true; kunci_tersembunyi=true; sisa_ok=true; dijawab=1; telat=ditolak; baru_beda=true
do $$
declare r text := ''; v_sec uuid; v_pg uuid; v_q uuid; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
  a1 uuid; a2 uuid; a3 uuid; k record; st record;
begin
  select sector_id into v_sec from packages limit 1;
  insert into packages (sector_id, judul, urutan, gratis, published, durasi_menit) values (v_sec, '[TES] sim', 99, true, true, 1) returning id into v_pg;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 1, 'x', '["a","b"]', 'published') returning id into v_q;
  insert into question_keys (question_id, kunci, penjelasan) values (v_q, 0, 'p');

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  a1 := start_attempt(v_pg, 'simulasi');
  a2 := start_attempt(v_pg, 'simulasi'); r := r || 'resume_sama=' || (a1 = a2) || '; ';
  select * into k from submit_answer(a1, v_q, 0); r := r || 'kunci_tersembunyi=' || (k.kunci is null and k.benar is null) || '; ';
  select * into st from attempt_state(a1); r := r || 'sisa_ok=' || (st.sisa_detik between 50 and 60) || '; dijawab=' || (select count(*) from jsonb_object_keys(st.dijawab)) || '; ';
  reset role;
  update attempts set mulai = now() - interval '2 minutes' where id = a1;
  delete from answers where attempt_id = a1;
  set local role authenticated;
  begin perform submit_answer(a1, v_q, 0); r := r || 'telat=DITERIMA(BAD); ';
  exception when others then r := r || 'telat=ditolak; '; end;
  a3 := start_attempt(v_pg, 'simulasi'); r := r || 'baru_beda=' || (a3 <> a1) || '; ';
  reset role;
  raise exception 'HASIL: %', r;
end $$;
