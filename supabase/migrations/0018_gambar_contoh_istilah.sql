-- Persiapan konten KotobaMaster TG2 畜産業 (task.md 2026-12-16).
-- 1) Istilah: contoh kalimat (JP ADR-01 + ID) dan sektor. Nullable: istilah lama/impor tetap sah.
alter table terms
  add column contoh_ja text,
  add column contoh_id text,
  add column sector_id uuid references sectors(id) on delete set null;
create index terms_sector_idx on terms (sector_id);

-- 2) Gambar/diagram soal di Storage publik (questions.gambar_url = URL publik). Hanya admin yang menulis.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gambar-soal', 'gambar-soal', true, 1048576, array['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy gambar_soal_admin_select on storage.objects for select to authenticated
  using (bucket_id = 'gambar-soal' and public.is_admin());   -- dibutuhkan upsert; publik membaca lewat URL publik
create policy gambar_soal_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'gambar-soal' and public.is_admin());
create policy gambar_soal_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'gambar-soal' and public.is_admin());
create policy gambar_soal_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'gambar-soal' and public.is_admin());

-- 3) Fungsi yang mengirim soal ikut membawa gambar_url (tipe kembalian berubah -> drop + create).
drop function trial_answer(uuid, int);
drop function trial_questions();
create function trial_questions()
returns table (id uuid, teks_ja text, opsi jsonb, gambar_url text, terj_teks text, terj_opsi jsonb)
language sql stable security definer set search_path = public as $$
  select q.id, q.teks_ja, q.opsi, q.gambar_url, t.teks, t.opsi
  from questions q
  join packages p on p.id = q.package_id
  left join translations t on t.question_id = q.id and t.lang = 'id'
  where p.gratis and p.published and q.status = 'published'
  order by p.urutan, p.id, q.urutan, q.id
  limit 20;
$$;

create function trial_answer(p_question uuid, p_pilihan int)
returns table (benar boolean, kunci int, penjelasan text)
language plpgsql stable security definer set search_path = public as $$
declare v_opsi int;
begin
  select jsonb_array_length(t.opsi) into v_opsi
  from trial_questions() t where t.id = p_question;
  if not found then raise exception 'soal tidak termasuk coba gratis'; end if;
  if p_pilihan is null or p_pilihan < 0 or p_pilihan >= v_opsi then
    raise exception 'pilihan tidak valid';
  end if;
  return query
    select (k.kunci = p_pilihan), k.kunci, k.penjelasan
    from question_keys k where k.question_id = p_question;
end $$;

revoke all on function trial_questions(), trial_answer(uuid, int) from public;
grant execute on function trial_questions(), trial_answer(uuid, int) to anon, authenticated;

drop function admin_soal_paket(uuid);
create function admin_soal_paket(p_paket uuid)
returns table (id uuid, urutan int, teks_ja text, opsi jsonb, gambar_url text, status question_status, kunci int, penjelasan text, terj_teks text, terj_opsi jsonb)
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  return query
    select q.id, q.urutan, q.teks_ja, q.opsi, q.gambar_url, q.status, k.kunci, k.penjelasan, t.teks, t.opsi
    from questions q
    left join question_keys k on k.question_id = q.id
    left join translations t on t.question_id = q.id and t.lang = 'id'
    where q.package_id = p_paket order by q.urutan;
end $$;
revoke all on function admin_soal_paket(uuid) from public, anon;
grant execute on function admin_soal_paket(uuid) to authenticated;
