-- Uji L3: impor ulang mengganti draft, soal terbit tetap; tandai gratis. Berakhir 'ROLLBACK_OK' = lolos.
do $$
declare a uuid; pk uuid; q1 uuid; c_draft int; c_terbit int; g boolean;
begin
  select id into a from profiles where role='admin' limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role','authenticated')::text, true);
  perform admin_impor_soal('[UJI] Sek', '[UJI] Ganti', '[{"teks":"t1","opsi":["a","b"],"kunci":0},{"teks":"t2","opsi":["a","b"],"kunci":1}]'::jsonb);
  select id into pk from packages where judul='[UJI] Ganti';
  select id into q1 from questions where package_id=pk and teks_ja='t1';
  perform admin_set_status_soal(array[q1], 'published');
  perform admin_impor_soal('[UJI] Sek', '[UJI] Ganti', '[{"teks":"u1","opsi":["a","b"],"kunci":0},{"teks":"u2","opsi":["a","b"],"kunci":0},{"teks":"u3","opsi":["a","b"],"kunci":0}]'::jsonb);
  select count(*) filter (where status='draft'), count(*) filter (where status='published') into c_draft, c_terbit from questions where package_id=pk;
  if c_draft <> 3 or c_terbit <> 1 then raise exception 'GAGAL draft=% terbit=%', c_draft, c_terbit; end if;
  if exists (select 1 from questions where package_id=pk and teks_ja='t2') then raise exception 'GAGAL draft lama masih ada'; end if;
  perform admin_gratis_paket(pk, true);
  select gratis into g from packages where id=pk;
  if not g then raise exception 'GAGAL gratis'; end if;
  raise exception 'ROLLBACK_OK';
end $$;
