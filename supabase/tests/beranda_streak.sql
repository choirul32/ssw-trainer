-- Uji X.26 + X.28. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: kosong=0; tiga_hari=3; libur_1=5; libur_2=4; target_nol=7;
-- Harapan: kosong=0; tiga_hari=3; libur_1=5 (1 hari kosong dimaafkan); libur_2=4 (kosong kedua dalam 7 hari memutus); target_nol=7 (target 0+0: semua hari sejak baris pertama, wib-6, tercapai)
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); s record;
  wib date := (now() at time zone 'Asia/Jakarta')::date;
begin
  delete from daily_stats where user_id = v_sid;
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  select * into s from ringkasan_hari(); r := r || 'kosong=' || s.streak || '; ';
  reset role;
  insert into daily_stats (user_id, tanggal, kartu, soal) select v_sid, wib - g, 20, 10 from generate_series(0, 2) g;
  set local role authenticated;
  select * into s from ringkasan_hari(); r := r || 'tiga_hari=' || s.streak || '; ';
  reset role;
  insert into daily_stats (user_id, tanggal, kartu, soal) select v_sid, wib - g, 20, 10 from generate_series(4, 5) g;  -- wib-3 kosong
  set local role authenticated;
  select * into s from ringkasan_hari(); r := r || 'libur_1=' || s.streak || '; ';
  reset role;
  delete from daily_stats where user_id = v_sid and tanggal = wib - 5;  -- wib-3 dan wib-5 kosong
  insert into daily_stats (user_id, tanggal, kartu, soal) values (v_sid, wib - 6, 20, 10);
  set local role authenticated;
  select * into s from ringkasan_hari(); r := r || 'libur_2=' || s.streak || '; ';
  reset role;
  insert into user_settings (user_id, target_kartu, target_soal) values (v_sid, 0, 0)
  on conflict (user_id) do update set target_kartu = 0, target_soal = 0;
  set local role authenticated;
  select * into s from ringkasan_hari(); r := r || 'target_nol=' || s.streak || '; ';
  reset role;
  raise exception 'HASIL: %', r;
end $$;
