-- X.02: impor soal massal oleh admin. Sektor/paket dicari menurut nama, dibuat bila belum ada
-- (paket baru: belum terbit). Soal masuk berstatus 'draft' sampai direview (X.04).
-- p_soal: [{"teks":"..","opsi":[".."],"kunci":0,"penjelasan":"..","terjemahan":{"teks":"..","opsi":[".."]}}]  (kunci 0-based)
create function admin_impor_soal(p_sektor text, p_paket text, p_soal jsonb)
returns int
language plpgsql security definer set search_path = public as $$
declare
  v_sec uuid; v_pk uuid; v_urut int; v_q uuid; r jsonb; n int := 0;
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
  values (auth.uid(), 'impor_soal', v_pk, jsonb_build_object('jumlah', n, 'sektor', p_sektor, 'paket', p_paket));
  return n;
end $$;

revoke all on function admin_impor_soal(text, text, jsonb) from public, anon;
grant execute on function admin_impor_soal(text, text, jsonb) to authenticated;
