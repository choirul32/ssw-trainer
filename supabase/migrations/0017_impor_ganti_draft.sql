-- L3 (grill 2026-12-15): impor ulang ke paket yang sama = ganti semua soal DRAFT paket itu.
-- Soal terbit tidak disentuh. Draft yang pernah dijawab siswa (pernah terbit lalu ditarik)
-- tidak bisa dihapus (FK answers), jadi dibiarkan.
-- Plus tombol tandai paket "gratis" (coba gratis = paket khusus 20 soal pilihan, lihat 0006).

create or replace function admin_impor_soal(p_sektor text, p_paket text, p_soal jsonb)
returns int
language plpgsql security definer set search_path = public as $$
declare
  v_sec uuid; v_pk uuid; v_urut int; v_q uuid; r jsonb; n int := 0; v_hapus int := 0;
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  if jsonb_typeof(p_soal) <> 'array' or jsonb_array_length(p_soal) = 0 then raise exception 'tidak ada soal'; end if;
  if jsonb_array_length(p_soal) > 500 then raise exception 'maksimal 500 soal per impor'; end if;
  if length(trim(p_sektor)) = 0 or length(trim(p_paket)) = 0 then raise exception 'sektor dan paket wajib diisi'; end if;

  select id into v_sec from sectors where nama = trim(p_sektor);
  if v_sec is null then
    insert into sectors (nama, urutan) values (trim(p_sektor), coalesce((select max(urutan) + 1 from sectors), 1)) returning id into v_sec;
  end if;
  select id into v_pk from packages where sector_id = v_sec and judul = trim(p_paket);
  if v_pk is null then
    insert into packages (sector_id, judul, urutan, published)
    values (v_sec, trim(p_paket), coalesce((select max(urutan) + 1 from packages where sector_id = v_sec), 1), false) returning id into v_pk;
  end if;

  delete from questions q
  where q.package_id = v_pk and q.status = 'draft'
    and not exists (select 1 from answers a where a.question_id = q.id);
  get diagnostics v_hapus = row_count;
  select coalesce(max(urutan), 0) into v_urut from questions where package_id = v_pk;

  for r in select * from jsonb_array_elements(p_soal) loop
    if jsonb_typeof(r->'opsi') <> 'array' or jsonb_array_length(r->'opsi') < 2
       or (r->>'kunci')::int < 0 or (r->>'kunci')::int >= jsonb_array_length(r->'opsi')
       or length(trim(coalesce(r->>'teks', ''))) = 0 then
      raise exception 'soal ke-% tidak valid', n + 1;
    end if;
    v_urut := v_urut + 1; n := n + 1;
    insert into questions (package_id, urutan, teks_ja, opsi, status)
    values (v_pk, v_urut, trim(r->>'teks'), r->'opsi', 'draft') returning id into v_q;
    insert into question_keys (question_id, kunci, penjelasan)
    values (v_q, (r->>'kunci')::int, nullif(trim(coalesce(r->>'penjelasan', '')), ''));
    if jsonb_typeof(r->'terjemahan') = 'object' and (r->'terjemahan'->>'teks') is not null then
      insert into translations (question_id, lang, teks, opsi, sumber)
      values (v_q, 'id', r->'terjemahan'->>'teks', r->'terjemahan'->'opsi', 'manusia');
    end if;
  end loop;
  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), 'impor_soal', v_pk, jsonb_build_object('jumlah', n, 'draft_diganti', v_hapus, 'sektor', p_sektor, 'paket', p_paket));
  return n;
end $$;

create function admin_gratis_paket(p_paket uuid, p_gratis boolean)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  update packages set gratis = p_gratis where id = p_paket;
  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), 'gratis_paket', p_paket, jsonb_build_object('gratis', p_gratis));
end $$;

revoke all on function admin_gratis_paket(uuid, boolean) from public, anon;
grant execute on function admin_gratis_paket(uuid, boolean) to authenticated;
