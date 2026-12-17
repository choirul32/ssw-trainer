-- Uji A23.02 + A23.09: penilaian, interval kotak, streak lintas minggu, batas hari WIB. Selalu di-rollback; hasil di "HASIL: ...".
-- HARAPAN-PERSIS: skor=2; selesai_lagi=ditolak; interval=1:1,2:3,3:7,4:12,5:19,5:19,; salah_kotak=1; streak_libur_ke2_setelah_7hari=9; streak_libur_ke2_dalam_6hari=6; wib_tengah_malam=true;
-- Harapan: skor=2; selesai_lagi=ditolak; interval=1:1,2:3,3:7,4:12,5:19,5:19; salah_kotak=1;
--          streak_libur_ke2_setelah_7hari=9; streak_libur_ke2_dalam_6hari=6; wib_tengah_malam=true
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); v_sec uuid; v_pg uuid;
  q1 uuid; q2 uuid; q3 uuid; at uuid; sk int; t uuid; a record; s record; i int;
  wib date := (now() at time zone 'Asia/Jakarta')::date;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;
  delete from daily_stats where user_id = v_sid;

  -- penilaian: 3 soal, kunci 0, jawab benar/benar/salah
  select sector_id into v_sec from packages limit 1;
  insert into packages (sector_id, judul, urutan, gratis, published, durasi_menit) values (v_sec, '[TES] skor', 98, true, true, 10) returning id into v_pg;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 1, 'a', '["a","b"]', 'published') returning id into q1;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 2, 'b', '["a","b"]', 'published') returning id into q2;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 3, 'c', '["a","b"]', 'published') returning id into q3;
  insert into question_keys (question_id, kunci) values (q1, 0), (q2, 0), (q3, 0);
  insert into terms (kanji, arti_id, kategori, published) values ('[TES]X', 'x', 'tes', true) returning id into t;
  insert into terms (kanji, arti_id, kategori, published) values ('[TES]Y', 'y', 'tes', true);

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  at := start_attempt(v_pg, 'simulasi');
  perform submit_answer(at, q1, 0); perform submit_answer(at, q2, 0); perform submit_answer(at, q3, 1);
  sk := finish_attempt(at); r := r || 'skor=' || sk || '; ';
  begin perform finish_attempt(at); r := r || 'selesai_lagi=DITERIMA(BAD); ';
  exception when others then r := r || 'selesai_lagi=ditolak; '; end;

  -- interval kotak: benar terus (jatuh tempo diundur ke hari ini tiap putaran), lalu salah
  r := r || 'interval=';
  for i in 1..6 loop
    reset role;
    update card_states set jatuh_tempo = wib where user_id = v_sid and term_id = t;
    set local role authenticated;
    select * into a from answer_card(t, 'x'); r := r || a.kotak || ':' || (a.jatuh_tempo - wib) || ',';
  end loop;
  select * into a from answer_card(t, 'salah'); r := r || '; salah_kotak=' || a.kotak || '; ';

  -- streak A: libur di wib-1 dan wib-8 (jarak 7 hari) -> keduanya dimaafkan
  reset role;
  delete from daily_stats where user_id = v_sid;
  insert into daily_stats (user_id, tanggal, kartu, soal)
    select v_sid, wib - g, 20, 10 from unnest(array[0,2,3,4,5,6,7,9,10]) g;
  set local role authenticated;
  select * into s from ringkasan_hari(); r := r || 'streak_libur_ke2_setelah_7hari=' || s.streak || '; ';

  -- streak B: libur di wib-1 dan wib-7 (jarak 6 hari) -> memutus
  reset role;
  delete from daily_stats where user_id = v_sid;
  insert into daily_stats (user_id, tanggal, kartu, soal)
    select v_sid, wib - g, 20, 10 from unnest(array[0,2,3,4,5,6,8,9,10]) g;
  set local role authenticated;
  select * into s from ringkasan_hari(); r := r || 'streak_libur_ke2_dalam_6hari=' || s.streak || '; ';
  reset role;

  -- batas hari WIB: 17:30 UTC = 00:30 WIB hari berikutnya
  r := r || 'wib_tengah_malam=' ||
    (((timestamptz '2026-12-14 17:30:00+00') at time zone 'Asia/Jakarta')::date = date '2026-12-15'
     and ((timestamptz '2026-12-14 16:59:00+00') at time zone 'Asia/Jakarta')::date = date '2026-12-14') || '; ';

  raise exception 'HASIL: %', r;
end $$;
