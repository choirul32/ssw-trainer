-- Uji pengingat harian. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: jam_salah=0; tanpa_langganan=0; belum=1; tercapai=0; siswa_ditolak=ya;
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); n int;
  wib date := (now() at time zone 'Asia/Jakarta')::date;
begin
  delete from daily_stats where user_id = v_sid;
  delete from push_subscriptions where user_id = v_sid;
  insert into user_settings (user_id, target_kartu, target_soal, pengingat_jam) values (v_sid, 20, 10, 19)
  on conflict (user_id) do update set target_kartu = 20, target_soal = 10, pengingat_jam = 19;
  select count(*) into n from pengingat_tertunda(19); r := r || 'tanpa_langganan=' || n || '; ';
  insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (v_sid, 'https://uji.invalid/x', 'p', 'a');
  select count(*) into n from pengingat_tertunda(18) where user_id = v_sid; r := 'jam_salah=' || n || '; ' || r;
  select count(*) into n from pengingat_tertunda(19) where user_id = v_sid; r := r || 'belum=' || n || '; ';
  insert into daily_stats (user_id, tanggal, kartu, soal) values (v_sid, wib, 20, 10);
  select count(*) into n from pengingat_tertunda(19) where user_id = v_sid; r := r || 'tercapai=' || n || '; ';
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;
  begin
    perform * from pengingat_tertunda(19);
    r := r || 'siswa_ditolak=tidak; ';
  exception when insufficient_privilege then
    r := r || 'siswa_ditolak=ya; ';
  end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
