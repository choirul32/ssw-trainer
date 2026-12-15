-- X.21: impor istilah (kartu kanji) oleh admin dari file. Tanpa AI. Istilah langsung terbit.
-- Duplikat (kanji + arti sama) dilewati. p_istilah: [{"kanji":"..","furigana":"..","arti":"..","kategori":".."}]
create function admin_impor_istilah(p_istilah jsonb)
returns int
language plpgsql security definer set search_path = public as $$
declare r jsonb; n int := 0; k int := 0;
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  if jsonb_typeof(p_istilah) <> 'array' or jsonb_array_length(p_istilah) = 0 then raise exception 'tidak ada istilah'; end if;
  if jsonb_array_length(p_istilah) > 2000 then raise exception 'maksimal 2000 istilah per impor'; end if;
  for r in select * from jsonb_array_elements(p_istilah) loop
    k := k + 1;
    if length(trim(coalesce(r->>'kanji', ''))) = 0 or length(trim(coalesce(r->>'arti', ''))) = 0 then
      raise exception 'istilah ke-% tidak valid', k;
    end if;
    if not exists (select 1 from terms where kanji = trim(r->>'kanji') and arti_id = trim(r->>'arti')) then
      insert into terms (kanji, furigana, arti_id, kategori, published)
      values (trim(r->>'kanji'), nullif(trim(coalesce(r->>'furigana', '')), ''), trim(r->>'arti'),
              nullif(trim(coalesce(r->>'kategori', '')), ''), true);
      n := n + 1;
    end if;
  end loop;
  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), 'impor_istilah', null, jsonb_build_object('baru', n, 'diterima', k));
  return n;
end $$;

revoke all on function admin_impor_istilah(jsonb) from public, anon;
grant execute on function admin_impor_istilah(jsonb) to authenticated;
