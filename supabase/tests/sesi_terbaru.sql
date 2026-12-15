-- Uji L1: perangkat terbaru menang + catatan ganti perangkat. Berakhir 'ROLLBACK_OK' = lolos.
do $$
declare s uuid; a uuid; n int; ok boolean;
  s1 uuid := gen_random_uuid(); s2 uuid := gen_random_uuid();
begin
  select id into s from profiles where role='siswa' limit 1;
  select id into a from profiles where role='admin' limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role','authenticated')::text, true);
  delete from user_sessions where user_id = s;
  ok := claim_session(s1);                       -- login pertama: bukan pergantian
  if not ok or not touch_session(s1) then raise exception 'GAGAL login pertama'; end if;
  ok := claim_session(s2);                       -- perangkat kedua ambil alih
  if not ok or touch_session(s1) or not touch_session(s2) then raise exception 'GAGAL ambil alih'; end if;
  ok := claim_session(s2);                       -- sesi sama: bukan pergantian
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role','authenticated')::text, true);
  select ganti_7h into n from admin_daftar_siswa() where id = s;
  if n < 1 then raise exception 'GAGAL hitungan ganti=%', n; end if;
  if exists (select 1 from pg_proc where proname = 'login_ok') then raise exception 'GAGAL login_ok masih ada'; end if;
  raise exception 'ROLLBACK_OK n=%', n;
end $$;
