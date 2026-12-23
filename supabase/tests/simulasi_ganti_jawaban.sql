-- Uji 0028: ganti jawaban simulasi tanpa membocorkan benar/salah. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: ganti=1; tersembunyi=true; statistik_jalan=2/0; skor=1; statistik_tutup=2/1; terlihat_selesai=2; setelah_tutup=ditolak; latihan_ganti=ditolak; latihan_statistik=3/2;
do $$
declare r text := ''; v_sec uuid; v_pg uuid; q1 uuid; q2 uuid; a1 uuid; a2 uuid; st record; s text;
  v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
begin
  select sector_id into v_sec from packages limit 1;
  delete from daily_stats where user_id = v_sid;
  insert into packages (sector_id, judul, urutan, gratis, published, durasi_menit) values (v_sec, '[TES] ganti', 99, true, true, 5) returning id into v_pg;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 1, 'x', '["a","b"]', 'published') returning id into q1;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 2, 'y', '["a","b"]', 'published') returning id into q2;
  insert into question_keys (question_id, kunci, penjelasan) values (q1, 1, 'p1'), (q2, 1, 'p2');

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  a1 := start_attempt(v_pg, 'simulasi');
  perform submit_answer(a1, q1, 0);
  perform submit_answer(a1, q1, 1);
  perform submit_answer(a1, q2, 0);
  select * into st from attempt_state(a1); r := r || 'ganti=' || (st.dijawab ->> q1::text) || '; ';
  r := r || 'tersembunyi=' || ((select count(*) from answers where attempt_id = a1) = 0) || '; ';
  select soal || '/' || benar into s from daily_stats where user_id = v_sid; r := r || 'statistik_jalan=' || s || '; ';
  r := r || 'skor=' || finish_attempt(a1) || '; ';
  select soal || '/' || benar into s from daily_stats where user_id = v_sid; r := r || 'statistik_tutup=' || s || '; ';
  r := r || 'terlihat_selesai=' || (select count(*) from answers where attempt_id = a1) || '; ';
  begin perform submit_answer(a1, q2, 1); r := r || 'setelah_tutup=DITERIMA(BAD); ';
  exception when others then r := r || 'setelah_tutup=ditolak; '; end;

  a2 := start_attempt(v_pg, 'latihan');
  perform submit_answer(a2, q1, 1);
  begin perform submit_answer(a2, q1, 0); r := r || 'latihan_ganti=DITERIMA(BAD); ';
  exception when others then r := r || 'latihan_ganti=ditolak; '; end;
  select soal || '/' || benar into s from daily_stats where user_id = v_sid; r := r || 'latihan_statistik=' || s || '; ';
  reset role;
  raise exception 'HASIL: %', r;
end $$;
