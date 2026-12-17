-- Uji audit 7: cek_sesi (gabungan touch_session + must_change_password). Selalu di-rollback.
-- HARAPAN-PERSIS: ok=ok; salah=mati; ganti=ganti_password; dicabut=mati; anon=ditolak;
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); v_s uuid := gen_random_uuid();
begin
  update profiles set must_change_password = false where id = v_sid;
  delete from user_sessions where user_id = v_sid;
  insert into user_sessions (user_id, session_id) values (v_sid, v_s);

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  r := r || 'ok=' || cek_sesi(v_s) || '; ';
  r := r || 'salah=' || cek_sesi(gen_random_uuid()) || '; ';
  reset role;
  update profiles set must_change_password = true where id = v_sid;
  set local role authenticated;
  r := r || 'ganti=' || cek_sesi(v_s) || '; ';
  reset role;
  delete from user_sessions where user_id = v_sid;
  set local role authenticated;
  r := r || 'dicabut=' || cek_sesi(v_s) || '; ';
  reset role;
  set local role anon;
  begin perform cek_sesi(v_s); r := r || 'anon=BOLEH(BURUK); ';
  exception when insufficient_privilege then r := r || 'anon=ditolak; '; end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
