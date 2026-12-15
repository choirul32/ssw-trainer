-- X.04 / A18.05: review soal oleh admin, lalu terbit. Siswa hanya melihat soal berstatus 'published'
-- pada paket published (RLS 0001). Semua fungsi khusus admin dan tercatat di admin_audit.

create function admin_daftar_paket()
returns table (id uuid, sektor text, judul text, published boolean, total bigint, draft bigint, terbit bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  return query
    select p.id, s.nama, p.judul, p.published,
           count(q.id), count(q.id) filter (where q.status <> 'published'), count(q.id) filter (where q.status = 'published')
    from packages p join sectors s on s.id = p.sector_id left join questions q on q.package_id = p.id
    group by p.id, s.nama, s.urutan, p.urutan
    order by s.urutan, p.urutan;
end $$;

create function admin_soal_paket(p_paket uuid)
returns table (id uuid, urutan int, teks_ja text, opsi jsonb, status question_status, kunci int, penjelasan text, terj_teks text, terj_opsi jsonb)
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  return query
    select q.id, q.urutan, q.teks_ja, q.opsi, q.status, k.kunci, k.penjelasan, t.teks, t.opsi
    from questions q
    left join question_keys k on k.question_id = q.id
    left join translations t on t.question_id = q.id and t.lang = 'id'
    where q.package_id = p_paket order by q.urutan;
end $$;

-- Ubah status banyak soal sekaligus. Terbit = terjemahan 'id' ditandai sudah direview oleh admin ini.
create function admin_set_status_soal(p_ids uuid[], p_status question_status)
returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  update questions set status = p_status where id = any(p_ids);
  get diagnostics n = row_count;
  if p_status = 'published' then
    update translations set reviewed_by = auth.uid() where question_id = any(p_ids) and lang = 'id' and reviewed_by is null;
  end if;
  insert into admin_audit (actor_id, aksi, detail)
  values (auth.uid(), 'status_soal', jsonb_build_object('status', p_status, 'jumlah', n));
  return n;
end $$;

create function admin_terbit_paket(p_paket uuid, p_terbit boolean)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  if p_terbit and not exists (select 1 from questions where package_id = p_paket and status = 'published') then
    raise exception 'belum ada soal terbit';
  end if;
  update packages set published = p_terbit where id = p_paket;
  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), 'terbit_paket', p_paket, jsonb_build_object('terbit', p_terbit));
end $$;

revoke all on function admin_daftar_paket(), admin_soal_paket(uuid), admin_set_status_soal(uuid[], question_status), admin_terbit_paket(uuid, boolean) from public, anon;
grant execute on function admin_daftar_paket(), admin_soal_paket(uuid), admin_set_status_soal(uuid[], question_status), admin_terbit_paket(uuid, boolean) to authenticated;
