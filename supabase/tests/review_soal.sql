-- Uji X.04. Di-rollback; hasil di pesan "HASIL: ...". Harapan: siswa_daftar=ditolak; siswa_set=ditolak; siswa_terbit=ditolak
-- HARAPAN-PERSIS: siswa_daftar=ditolak; siswa_set=ditolak; siswa_terbit=ditolak;
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
begin
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  begin perform * from admin_daftar_paket(); r := r || 'siswa_daftar=LOLOS(SALAH); '; exception when others then r := r || 'siswa_daftar=ditolak; '; end;
  begin perform admin_set_status_soal(array[gen_random_uuid()], 'published'); r := r || 'siswa_set=LOLOS(SALAH); '; exception when others then r := r || 'siswa_set=ditolak; '; end;
  begin perform admin_terbit_paket(gen_random_uuid(), true); r := r || 'siswa_terbit=LOLOS(SALAH); '; exception when others then r := r || 'siswa_terbit=ditolak; '; end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
