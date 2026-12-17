-- Uji A25.03 laporan soal. Di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: lapor=ok; draft=ditolak; alasan_aneh=ditolak; siswa_daftar=ditolak; siswa_selesai=ditolak; ulang_satu_baris=true; anon=ditolak; admin_jumlah=1; admin_catatan=typo b; selesai_kosong=true; lapor_lagi_baru=true;
do $$
declare r text := ''; v_sec uuid; v_pg uuid; q1 uuid; q2 uuid; n int; x record;
  v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
  v_adm uuid := (select id from auth.users where email = 'admin.uji@ssw.invalid');
begin
  select sector_id into v_sec from packages limit 1;
  insert into packages (sector_id, judul, urutan, gratis, published, durasi_menit) values (v_sec, '[TES] lapor', 99, true, true, 5) returning id into v_pg;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 1, 'x', '["a","b"]', 'published') returning id into q1;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 2, 'y', '["a","b"]', 'draft') returning id into q2;

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  perform lapor_soal(q1, 'kunci', 'typo a'); r := r || 'lapor=ok; ';
  perform lapor_soal(q1, 'ketik', '  typo b  ');
  begin perform lapor_soal(q2, 'kunci', null); r := r || 'draft=LOLOS(SALAH); '; exception when others then r := r || 'draft=ditolak; '; end;
  begin perform lapor_soal(q1, 'iseng', null); r := r || 'alasan_aneh=LOLOS(SALAH); '; exception when others then r := r || 'alasan_aneh=ditolak; '; end;
  begin perform * from admin_daftar_laporan(); r := r || 'siswa_daftar=LOLOS(SALAH); '; exception when others then r := r || 'siswa_daftar=ditolak; '; end;
  begin perform admin_selesai_laporan(q1); r := r || 'siswa_selesai=LOLOS(SALAH); '; exception when others then r := r || 'siswa_selesai=ditolak; '; end;
  reset role;
  select count(*) into n from question_reports where question_id = q1;
  r := r || 'ulang_satu_baris=' || (n = 1) || '; ';

  set local role anon;
  begin perform lapor_soal(q1, 'kunci', null); r := r || 'anon=LOLOS(SALAH); '; exception when others then r := r || 'anon=ditolak; '; end;
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', v_adm, 'role','authenticated')::text, true);
  set local role authenticated;
  select * into x from admin_daftar_laporan() where question_id = q1;
  r := r || 'admin_jumlah=' || x.jumlah || '; admin_catatan=' || array_to_string(x.catatan, '|') || '; ';
  perform admin_selesai_laporan(q1);
  r := r || 'selesai_kosong=' || (not exists (select 1 from admin_daftar_laporan() where question_id = q1)) || '; ';

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  perform lapor_soal(q1, 'lain', null);
  reset role;
  select count(*) into n from question_reports where question_id = q1;
  r := r || 'lapor_lagi_baru=' || (n = 2) || '; ';
  raise exception 'HASIL: %', r;
end $$;
