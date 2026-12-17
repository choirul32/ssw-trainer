-- Uji migrasi 0022: latihan/harian terbuka dilanjutkan, bukan dobel. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: lanjut=true; lanjut_setelah_jawab=true; penuh_baru=true; lama_ditutup=true; terbuka=1; harian_penuh_baru=true; harian_lama_ditutup=true;
do $$
declare
  r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
  v_pg uuid; a1 uuid; a2 uuid; a3 uuid; h1 uuid; h2 uuid; q uuid; n int;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;  -- sesi harian butuh masa aktif
  select p.id into v_pg from packages p where p.published and p.gratis
    and exists (select 1 from questions q where q.package_id = p.id and q.status = 'published') limit 1;
  delete from attempts where user_id = v_sid;
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;

  a1 := start_attempt(v_pg, 'latihan');
  a2 := start_attempt(v_pg, 'latihan'); r := r || 'lanjut=' || (a1 = a2) || '; ';
  select id into q from questions where package_id = v_pg and status = 'published' order by urutan limit 1;
  perform submit_answer(a1, q, 0);
  a2 := start_attempt(v_pg, 'latihan'); r := r || 'lanjut_setelah_jawab=' || (a1 = a2) || '; ';
  -- Semua soal terjawab tapi belum ditutup: panggilan berikutnya menutupnya dan membuat attempt baru.
  for q in select id from questions where package_id = v_pg and status = 'published' and id <> q loop
    perform submit_answer(a1, q, 0);
  end loop;
  a3 := start_attempt(v_pg, 'latihan'); r := r || 'penuh_baru=' || (a3 <> a1) || '; ';
  r := r || 'lama_ditutup=' || exists (select 1 from attempts where id = a1 and selesai is not null and skor is not null) || '; ';
  select count(*) into n from attempts where user_id = v_sid and mode = 'latihan' and selesai is null;
  r := r || 'terbuka=' || n || '; ';

  h1 := start_daily(10);
  for q in select x from daily_question_ids(h1) x loop perform submit_answer(h1, q, 0); end loop;
  h2 := start_daily(10); r := r || 'harian_penuh_baru=' || (h2 <> h1) || '; ';
  r := r || 'harian_lama_ditutup=' || exists (select 1 from attempts where id = h1 and selesai is not null) || '; ';
  reset role;
  raise exception 'HASIL: %', r;
end $$;
