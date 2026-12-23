-- Uji penjadwal pengingat (pg_cron -> pg_net). Selalu di-rollback; permintaan HTTP tidak pernah terkirim.
-- HARAPAN-PERSIS: jadwal=1; tanpa_rahasia=belum_diatur; tanpa_siswa=kosong; ada_siswa=dipanggil; antrean=1; siswa_ditolak=ya;
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); n int;
begin
  delete from vault.secrets where name in ('pengingat_url', 'cron_secret');
  delete from push_subscriptions;
  delete from daily_stats where user_id = v_sid;
  select count(*) into n from cron.job where jobname = 'pengingat-harian' and schedule = '0 * * * *' and active;
  r := r || 'jadwal=' || n || '; tanpa_rahasia=' || panggil_pengingat() || '; ';
  perform vault.create_secret('https://uji.invalid/api/cron/pengingat', 'pengingat_url');
  perform vault.create_secret('rahasia-uji', 'cron_secret');
  r := r || 'tanpa_siswa=' || panggil_pengingat() || '; ';
  insert into user_settings (user_id, target_kartu, target_soal, pengingat_jam)
  values (v_sid, 20, 10, extract(hour from now() at time zone 'Asia/Jakarta'))
  on conflict (user_id) do update set target_kartu = 20, target_soal = 10, pengingat_jam = excluded.pengingat_jam;
  insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (v_sid, 'https://uji.invalid/x', 'p', 'a');
  r := r || 'ada_siswa=' || panggil_pengingat() || '; ';
  select count(*) into n from net.http_request_queue
  where url = 'https://uji.invalid/api/cron/pengingat' and headers->>'Authorization' = 'Bearer rahasia-uji';
  r := r || 'antrean=' || n || '; ';
  set local role authenticated;
  begin
    perform panggil_pengingat();
    r := r || 'siswa_ditolak=tidak; ';
  exception when insufficient_privilege then
    r := r || 'siswa_ditolak=ya; ';
  end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
