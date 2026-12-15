-- Uji X.21 (admin_impor_istilah). Berakhir dengan exception 'ROLLBACK_OK' = lolos.
do $$
declare a uuid; n int; c int;
begin
  select id into a from profiles where role='admin' limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role','authenticated')::text, true);
  n := admin_impor_istilah('[{"kanji":"[UJI]収穫","furigana":"しゅうかく","arti":"panen","kategori":"uji"},{"kanji":"[UJI]収穫","arti":"panen"},{"kanji":"[UJI]畑","arti":"ladang"}]'::jsonb);
  select count(*) into c from terms where kanji like '[UJI]%' and published;
  if n <> 2 or c <> 2 then raise exception 'GAGAL n=% c=%', n, c; end if;
  begin perform admin_impor_istilah('[{"kanji":"x"}]'::jsonb); raise exception 'SEHARUSNYA DITOLAK';
  exception when others then if sqlerrm not like 'istilah ke-%' then raise; end if; end;
  raise exception 'ROLLBACK_OK';
end $$;
