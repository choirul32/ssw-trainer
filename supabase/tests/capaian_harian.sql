-- Uji migrasi 0031 (rekor streak + yang dikuasai hari ini). Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: kosong=0; rekor=4; streak=1; sama=true; nol=11; capaian=istilah:[TES]一,soal:dua; simulasi=0; anon=ditolak;
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); s record;
  wib date := (now() at time zone 'Asia/Jakarta')::date; t1 uuid; t2 uuid; t3 uuid; pk uuid; q1 uuid; q2 uuid; a0 uuid; a1 uuid; a2 uuid; n int; x text;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;
  delete from daily_stats where user_id = v_sid;
  delete from card_states where user_id = v_sid;
  delete from card_reviews where user_id = v_sid;
  delete from attempts where user_id = v_sid;
  insert into user_settings (user_id, target_kartu, target_soal) values (v_sid, 20, 10)
  on conflict (user_id) do update set target_kartu = 20, target_soal = 10;
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated; r := r || 'kosong=' || rekor_streak() || '; '; reset role;

  -- 4 hari tercapai (dengan 1 libur di tengah), putus 3 hari, lalu 1 hari tercapai kemarin.
  insert into daily_stats (user_id, tanggal, kartu, soal)
  select v_sid, wib - g, 20, 10 from unnest(array[10, 9, 7, 6, 1]) g;
  update daily_stats set kartu_habis = false where user_id = v_sid;
  update daily_stats set soal = 3 where user_id = v_sid and tanggal = wib - 10;
  insert into daily_stats (user_id, tanggal, kartu, soal) values (v_sid, wib - 5, 25, 12);
  set local role authenticated; n := rekor_streak(); select * into s from ringkasan_hari(); reset role;
  r := r || 'rekor=' || n || '; streak=' || s.streak || '; ';
  -- Rekor tidak pernah di bawah streak yang sedang berjalan.
  update daily_stats set kartu = 20, soal = 10 where user_id = v_sid;
  insert into daily_stats (user_id, tanggal, kartu, soal) select v_sid, wib - g, 20, 10 from unnest(array[8, 4, 3, 2, 0]) g;
  set local role authenticated; n := rekor_streak(); select * into s from ringkasan_hari(); reset role;
  r := r || 'sama=' || (n = s.streak) || '; ';
  update user_settings set target_kartu = 0, target_soal = 0 where user_id = v_sid;
  set local role authenticated; r := r || 'nol=' || rekor_streak() || '; '; reset role;

  -- Istilah: t1 baru hafal hari ini; t2 sudah pernah benar kemarin; t3 hari ini belum hafal.
  insert into terms (kanji, arti_id, published) values ('[TES]一', 'satu', true) returning id into t1;
  insert into terms (kanji, arti_id, published) values ('[TES]二', 'dua', true) returning id into t2;
  insert into terms (kanji, arti_id, published) values ('[TES]三', 'tiga', true) returning id into t3;
  insert into card_reviews (user_id, term_id, benar, dijawab_pada) values
    (v_sid, t1, false, now() - interval '2 days'), (v_sid, t1, true, now()),
    (v_sid, t2, true, now() - interval '2 days'), (v_sid, t2, true, now()), (v_sid, t3, false, now());
  -- Soal: q1 dulu salah sekarang benar; q2 dulu benar sekarang benar.
  select id into pk from packages where published limit 1;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (pk, 901, '[TES]1', '["satu","dua"]', 'published') returning id into q1;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (pk, 902, '[TES]2', '["satu","dua"]', 'published') returning id into q2;
  insert into attempts (user_id, package_id, mode, selesai) values (v_sid, pk, 'latihan', now()) returning id into a0;
  insert into attempts (user_id, package_id, mode, selesai) values (v_sid, pk, 'latihan', now()) returning id into a1;
  insert into answers (attempt_id, question_id, pilihan, benar, dijawab_pada) values
    (a0, q1, 0, false, now() - interval '2 days'), (a0, q2, 1, true, now() - interval '2 days'),
    (a1, q1, 1, true, now()), (a1, q2, 1, true, now());
  set local role authenticated;
  select string_agg(c.jenis || ':' || c.teks, ',' order by c.jenis) into x from capaian_hari() c;
  reset role;
  r := r || 'capaian=' || x || '; ';

  -- Simulasi yang masih berjalan tidak membocorkan benar/salah.
  delete from answers where attempt_id = a1;
  delete from card_reviews where user_id = v_sid;
  insert into attempts (user_id, package_id, mode) values (v_sid, pk, 'simulasi') returning id into a2;
  insert into answers (attempt_id, question_id, pilihan, benar) values (a2, q1, 1, true);
  set local role authenticated; select count(*) into n from capaian_hari(); reset role;
  r := r || 'simulasi=' || n || '; ';

  set local role anon;
  begin perform * from capaian_hari(); r := r || 'anon=LOLOS(SALAH); ';
  exception when insufficient_privilege then r := r || 'anon=ditolak; '; end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
