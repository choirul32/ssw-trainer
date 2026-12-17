-- A25.03: siswa melaporkan soal bermasalah (kunci salah, salah ketik, terjemahan, gambar); admin meninjau.
-- Tabel tanpa policy: hanya lewat fungsi. Satu laporan terbuka per siswa per soal (kirim ulang = perbarui).

create table question_reports (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references questions(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  alasan      text not null check (alasan in ('kunci', 'ketik', 'terjemahan', 'gambar', 'lain')),
  catatan     text check (char_length(catatan) <= 500),
  created_at  timestamptz not null default now(),
  selesai     timestamptz,
  selesai_oleh uuid references profiles(id)
);
create unique index question_reports_terbuka on question_reports (question_id, user_id) where selesai is null;
create index question_reports_antrian on question_reports (created_at) where selesai is null;
alter table question_reports enable row level security;

-- Siswa: hanya soal yang memang boleh ia lihat; maksimal 20 laporan per 24 jam (anti-spam).
create function lapor_soal(p_question uuid, p_alasan text, p_catatan text)
returns void
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_catatan text := nullif(btrim(p_catatan), '');
begin
  if v_uid is null then raise exception 'harus login'; end if;
  if not exists (
    select 1 from questions q join packages p on p.id = q.package_id
    where q.id = p_question and q.status = 'published' and p.published and (p.gratis or has_paid_access())
  ) then raise exception 'soal tidak valid'; end if;
  if (select count(*) from question_reports where user_id = v_uid and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'terlalu banyak laporan';
  end if;
  insert into question_reports (question_id, user_id, alasan, catatan)
  values (p_question, v_uid, p_alasan, left(v_catatan, 500))
  on conflict (question_id, user_id) where selesai is null
  do update set alasan = excluded.alasan, catatan = excluded.catatan, created_at = now();
end $$;

-- Admin: laporan terbuka dikelompokkan per soal, terbaru dulu.
create function admin_daftar_laporan()
returns table (question_id uuid, package_id uuid, paket text, urutan int, teks_ja text, jumlah bigint, alasan text[], catatan text[], terbaru timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  return query
    select q.id, p.id, p.judul, q.urutan, q.teks_ja, count(*),
           array_agg(distinct r.alasan), array_remove(array_agg(r.catatan order by r.created_at desc), null), max(r.created_at)
    from question_reports r
    join questions q on q.id = r.question_id
    join packages p on p.id = q.package_id
    where r.selesai is null
    group by q.id, p.id, p.judul, q.urutan, q.teks_ja
    order by max(r.created_at) desc;
end $$;

-- Admin: tutup semua laporan terbuka untuk satu soal.
create function admin_selesai_laporan(p_question uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  update question_reports set selesai = now(), selesai_oleh = auth.uid()
  where question_id = p_question and selesai is null;
  get diagnostics n = row_count;
  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), 'selesai_laporan', p_question, jsonb_build_object('jumlah', n));
end $$;

revoke all on function lapor_soal(uuid, text, text), admin_daftar_laporan(), admin_selesai_laporan(uuid) from public, anon;
grant execute on function lapor_soal(uuid, text, text), admin_daftar_laporan(), admin_selesai_laporan(uuid) to authenticated;
