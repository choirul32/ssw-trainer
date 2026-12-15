-- Uji L2: akun auth tanpa profil tidak bisa membaca apa pun dan tidak bisa klaim sesi.
-- Berakhir 'ROLLBACK_OK' = lolos (semua perubahan di-rollback).
do $$
declare u uuid := gen_random_uuid(); s uuid; n int; r text := '';
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', u, 'authenticated', 'authenticated', 'liar@uji.invalid', '', now(), now(), now());
  select id into s from profiles where role = 'siswa' limit 1;

  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from sectors;      if n > 0 then r := r || 'sectors=' || n || ' '; end if;
  select count(*) into n from packages;     if n > 0 then r := r || 'packages=' || n || ' '; end if;
  select count(*) into n from questions;    if n > 0 then r := r || 'questions=' || n || ' '; end if;
  select count(*) into n from translations; if n > 0 then r := r || 'translations=' || n || ' '; end if;
  select count(*) into n from srs_interval; if n > 0 then r := r || 'srs=' || n || ' '; end if;
  select count(*) into n from terms;        if n > 0 then r := r || 'terms=' || n || ' '; end if;
  select count(*) into n from profiles;     if n > 0 then r := r || 'profiles=' || n || ' '; end if;
  begin perform claim_session(gen_random_uuid()); r := r || 'claim=ALLOWED ';
  exception when others then null; end;

  -- Siswa sungguhan masih bisa membaca katalog.
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role','authenticated')::text, true);
  select count(*) into n from packages; if n = 0 then r := r || 'siswa_packages=0 '; end if;
  reset role;

  if exists (select 1 from information_schema.columns where table_name = 'profiles' and column_name = 'catatan') then
    r := r || 'catatan_masih_ada ';
  end if;
  if r <> '' then raise exception 'GAGAL %', r; end if;
  raise exception 'ROLLBACK_OK';
end $$;
