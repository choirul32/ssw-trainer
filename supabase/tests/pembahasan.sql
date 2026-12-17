-- Uji L5 (b) attempt_review. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: belum_selesai=ditolak; baris=2; dijawab_ok=true; kosong_ok=true; orang_lain=ditolak; anon=ditolak;
-- Harapan: belum_selesai=ditolak; baris=2; dijawab_ok=true; kosong_ok=true; orang_lain=ditolak; anon=ditolak
do $$
declare r text := ''; v_sec uuid; v_pg uuid; q1 uuid; q2 uuid; a1 uuid; n int; x record;
  v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
  v_lain uuid := (select id from auth.users where email <> 'siswa.uji@ssw.invalid' limit 1);
begin
  select sector_id into v_sec from packages limit 1;
  insert into packages (sector_id, judul, urutan, gratis, published, durasi_menit) values (v_sec, '[TES] bahas', 99, true, true, 5) returning id into v_pg;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 1, 'x', '["a","b"]', 'published') returning id into q1;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 2, 'y', '["a","b"]', 'published') returning id into q2;
  insert into question_keys (question_id, kunci, penjelasan) values (q1, 0, 'p1'), (q2, 1, 'p2');

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  a1 := start_attempt(v_pg, 'simulasi');
  perform submit_answer(a1, q1, 1);
  begin perform * from attempt_review(a1); r := r || 'belum_selesai=DIBUKA(BAD); ';
  exception when others then r := r || 'belum_selesai=ditolak; '; end;
  perform finish_attempt(a1);
  select count(*) into n from attempt_review(a1); r := r || 'baris=' || n || '; ';
  select * into x from attempt_review(a1) where question_id = q1;
  r := r || 'dijawab_ok=' || (x.pilihan = 1 and not x.benar and x.kunci = 0 and x.penjelasan = 'p1') || '; ';
  select * into x from attempt_review(a1) where question_id = q2;
  r := r || 'kosong_ok=' || (x.pilihan is null and not x.benar and x.kunci = 1) || '; ';

  perform set_config('request.jwt.claims', json_build_object('sub', coalesce(v_lain, gen_random_uuid()), 'role','authenticated')::text, true);
  begin perform * from attempt_review(a1); r := r || 'orang_lain=DIBUKA(BAD); ';
  exception when others then r := r || 'orang_lain=ditolak; '; end;
  reset role;
  set local role anon;
  begin perform * from attempt_review(a1); r := r || 'anon=DIBUKA(BAD); ';
  exception when others then r := r || 'anon=ditolak; '; end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
