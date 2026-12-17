-- Uji A06.05 / A15.05 / A06.10. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: expired_paid_q=0; expired_start=ditolak; touch_ok=true; touch_wrong=false; active_paid_q=1; touch_killed=false;
-- Harapan: expired_paid_q=0; expired_start=ditolak; active_paid_q=1; touch_ok=true; touch_wrong=false; touch_killed=false
do $$
declare r text := ''; n int; v_sec uuid; v_pg uuid; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); v_s uuid := gen_random_uuid(); b boolean;
begin
  select sector_id into v_sec from packages limit 1;
  insert into packages (sector_id, judul, urutan, gratis, published) values (v_sec, '[TES] berbayar', 99, false, true) returning id into v_pg;
  insert into questions (package_id, urutan, teks_ja, opsi, status) values (v_pg, 1, 'x', '["a","b"]', 'published');
  update profiles set aktif_sampai = now() - interval '1 day' where id = v_sid;
  delete from user_sessions where user_id = v_sid;
  insert into user_sessions (user_id, session_id) values (v_sid, v_s);

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from questions where package_id = v_pg; r := r || 'expired_paid_q=' || n || '; ';
  begin perform start_attempt(v_pg, 'latihan'); r := r || 'expired_start=ALLOWED(BAD); ';
  exception when others then r := r || 'expired_start=ditolak; '; end;
  select touch_session(v_s) into b; r := r || 'touch_ok=' || b || '; ';
  select touch_session(gen_random_uuid()) into b; r := r || 'touch_wrong=' || b || '; ';
  reset role;
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;
  set local role authenticated;
  select count(*) into n from questions where package_id = v_pg; r := r || 'active_paid_q=' || n || '; ';
  reset role;
  delete from user_sessions where user_id = v_sid;
  set local role authenticated;
  select touch_session(v_s) into b; r := r || 'touch_killed=' || b || '; ';
  raise exception 'HASIL: %', r;
end $$;
