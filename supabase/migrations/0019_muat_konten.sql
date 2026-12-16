-- Pemuat konten langsung (tanpa alur impor/review admin), dipanggil skrip scripts/konten-*/muat.mjs dengan login admin.
-- Konten pertama: KotobaMaster TG2 畜産業 (supabase/content/tg2-chikusan.json).
-- p: {"sektor":"..","paket":[{"judul":"..","gratis":bool}],
--     "soal":[{"paket":1,"urutan":1,"teks":"..","opsi":[..],"kunci":0,"penjelasan":"..","gambar":url|null,"terj_teks":"..","terj_opsi":[..]}],
--     "istilah":[{"kanji":"..","furigana":"..","arti":"..","kategori":"..","contoh_ja":"..","contoh_id":".."}]}
-- Semua langsung terbit; terjemahan sumber 'ai'. Ditolak bila sektor sudah ada (tidak menimpa).
create function admin_muat_konten(p jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_sec uuid; v_pk uuid[] := '{}'; v_id uuid; r jsonb; i int; n_soal int := 0; n_istilah int;
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  if length(trim(coalesce(p->>'sektor', ''))) = 0 then raise exception 'sektor wajib'; end if;
  if exists (select 1 from sectors where nama = trim(p->>'sektor')) then raise exception 'sektor % sudah ada', p->>'sektor'; end if;

  insert into sectors (nama, urutan) values (trim(p->>'sektor'), coalesce((select max(urutan) + 1 from sectors), 1)) returning id into v_sec;
  for i in 0 .. jsonb_array_length(p->'paket') - 1 loop
    insert into packages (sector_id, judul, urutan, gratis, published)
    values (v_sec, p->'paket'->i->>'judul', i + 1, coalesce((p->'paket'->i->>'gratis')::boolean, false), true) returning id into v_id;
    v_pk := v_pk || v_id;
  end loop;

  for r in select * from jsonb_array_elements(p->'soal') loop
    if jsonb_array_length(r->'opsi') < 2 or (r->>'kunci')::int not between 0 and jsonb_array_length(r->'opsi') - 1
       or jsonb_array_length(r->'terj_opsi') <> jsonb_array_length(r->'opsi') then
      raise exception 'soal ke-% tidak valid', n_soal + 1;
    end if;
    insert into questions (package_id, urutan, teks_ja, opsi, gambar_url, status)
    values (v_pk[(r->>'paket')::int], (r->>'urutan')::int, r->>'teks', r->'opsi', r->>'gambar', 'published') returning id into v_id;
    insert into question_keys (question_id, kunci, penjelasan) values (v_id, (r->>'kunci')::int, r->>'penjelasan');
    insert into translations (question_id, lang, teks, opsi, sumber) values (v_id, 'id', r->>'terj_teks', r->'terj_opsi', 'ai');
    n_soal := n_soal + 1;
  end loop;

  insert into terms (kanji, furigana, arti_id, kategori, contoh_ja, contoh_id, sector_id, published)
  select x->>'kanji', x->>'furigana', x->>'arti', x->>'kategori', x->>'contoh_ja', x->>'contoh_id', v_sec, true
  from jsonb_array_elements(coalesce(p->'istilah', '[]')) x;
  get diagnostics n_istilah = row_count;

  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), 'muat_konten', v_sec, jsonb_build_object('sektor', p->>'sektor', 'paket', cardinality(v_pk), 'soal', n_soal, 'istilah', n_istilah));
  return jsonb_build_object('sektor', v_sec, 'paket', cardinality(v_pk), 'soal', n_soal, 'istilah', n_istilah);
end $$;

revoke all on function admin_muat_konten(jsonb) from public, anon;
grant execute on function admin_muat_konten(jsonb) to authenticated;
