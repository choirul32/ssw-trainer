-- Uji X.02 (admin_impor_soal). Selalu berakhir dengan exception 'ROLLBACK_OK' = lolos, data tidak tersimpan.
do $$
declare a uuid; n int; c int;
begin
  select id into a from profiles where role='admin' limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role','authenticated')::text, true);
  n := admin_impor_soal('[UJI] Sek', '[UJI] Paket', '[{"teks":"t","opsi":["a","b"],"kunci":1,"terjemahan":{"teks":"x","opsi":["p","q"]}},{"teks":"u","opsi":["a","b","c"],"kunci":2}]'::jsonb);
  select count(*) into c from questions q join packages p on p.id=q.package_id where p.judul='[UJI] Paket' and q.status='draft';
  if n <> 2 or c <> 2 then raise exception 'GAGAL n=% c=%', n, c; end if;
  begin perform admin_impor_soal('[UJI] Sek','[UJI] Paket','[{"teks":"t","opsi":["a","b"],"kunci":5}]'::jsonb); raise exception 'SEHARUSNYA DITOLAK';
  exception when others then if sqlerrm not like 'soal ke-%' then raise; end if; end;
  raise exception 'ROLLBACK_OK';
end $$;
