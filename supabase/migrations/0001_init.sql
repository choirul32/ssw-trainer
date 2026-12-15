-- SSW Trainer: skema awal + RLS. Diterapkan ke Supabase 2026-12-15 (migrasi "init_schema_rls").
-- Prinsip: kunci jawaban tidak pernah terbaca klien (ADR-02); akses berbayar dicek
-- di database (A15.05); soal gratis dibatasi di server (ADR-05); hari = WIB (ADR-07).

create extension if not exists pgcrypto;

-- ---------- Enum ----------
create type user_role as enum ('admin', 'siswa');
create type question_status as enum ('draft', 'reviewed', 'published');
create type attempt_mode as enum ('latihan', 'simulasi', 'harian');

-- ---------- Profil & akses ----------
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  nama         text not null,
  no_wa        text unique,
  role         user_role not null default 'siswa',
  aktif_sampai timestamptz,            -- null = belum aktif (hanya konten gratis)
  catatan      text,
  created_at   timestamptz not null default now()
);

-- 1 akun 1 sesi aktif (ADR-03). Satu baris per user.
create table user_sessions (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  session_id uuid not null,
  last_seen  timestamptz not null default now()
);

create table payments (               -- A15.02, dicatat admin
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  nominal    integer not null check (nominal >= 0),
  tanggal    date not null,
  catatan    text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table admin_audit (            -- A07.03
  id         bigint generated always as identity primary key,
  actor_id   uuid references profiles(id),
  aksi       text not null,
  target_id  uuid,
  detail     jsonb,
  created_at timestamptz not null default now()
);

-- ---------- Helper (security definer, search_path dikunci) ----------
create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create function has_paid_access() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where id = auth.uid()
      and (role = 'admin' or aktif_sampai > now())
  );
$$;

-- ---------- Konten ----------
create table sectors (
  id     uuid primary key default gen_random_uuid(),
  nama   text not null,
  urutan int not null default 0
);

create table packages (
  id        uuid primary key default gen_random_uuid(),
  sector_id uuid not null references sectors(id) on delete cascade,
  judul     text not null,
  urutan    int not null default 0,
  gratis    boolean not null default false,   -- paket gratis = 20 soal (X.31: tanpa flashcard)
  published boolean not null default false
);

create table questions (               -- TANPA kunci
  id         uuid primary key default gen_random_uuid(),
  package_id uuid not null references packages(id) on delete cascade,
  urutan     int not null default 0,
  teks_ja    text not null,            -- format furigana: ADR-01, menunggu data user
  opsi       jsonb not null,           -- array teks pilihan
  gambar_url text,
  status     question_status not null default 'draft'
);

create table question_keys (           -- kunci + penjelasan, hanya admin / fungsi server
  question_id uuid primary key references questions(id) on delete cascade,
  kunci       int not null,            -- indeks opsi benar (0-based)
  penjelasan  text
);

create table translations (
  question_id uuid not null references questions(id) on delete cascade,
  lang        text not null,           -- 'id', 'en'
  teks        text not null,
  opsi        jsonb,
  sumber      text not null default 'ai' check (sumber in ('ai', 'manusia')),
  reviewed_by uuid references profiles(id),
  primary key (question_id, lang)
);

create table videos (
  id         uuid primary key default gen_random_uuid(),
  judul      text not null,
  asset_ref  text not null,            -- hosting video belum diputuskan (A04.08)
  urutan     int not null default 0,
  published  boolean not null default false
);

-- ---------- Aktivitas siswa ----------
create table attempts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  package_id uuid not null references packages(id),
  mode       attempt_mode not null,
  mulai      timestamptz not null default now(),
  selesai    timestamptz,
  skor       int
);

create table answers (
  attempt_id   uuid not null references attempts(id) on delete cascade,
  question_id  uuid not null references questions(id),
  pilihan      int not null,
  benar        boolean not null,
  dijawab_pada timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

create table terms (                   -- kartu flashcard, diekstrak dari soal
  id        uuid primary key default gen_random_uuid(),
  kanji     text not null,
  furigana  text,
  arti_id   text not null,
  kategori  text,
  published boolean not null default false
);

create table card_states (
  user_id     uuid not null references profiles(id) on delete cascade,
  term_id     uuid not null references terms(id) on delete cascade,
  kotak       int not null default 0 check (kotak between 0 and 5),
  jatuh_tempo date not null default current_date,
  benar_total int not null default 0,
  salah_total int not null default 0,
  primary key (user_id, term_id)
);

create table card_reviews (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references profiles(id) on delete cascade,
  term_id      uuid not null references terms(id) on delete cascade,
  benar        boolean not null,
  dijawab_pada timestamptz not null default now()
);

create table daily_stats (             -- tanggal = hari WIB
  user_id         uuid not null references profiles(id) on delete cascade,
  tanggal         date not null,
  kartu           int not null default 0,
  soal            int not null default 0,
  benar           int not null default 0,
  target_tercapai boolean not null default false,
  primary key (user_id, tanggal)
);

create table user_settings (           -- X.27: default 20 kartu + 10 soal
  user_id       uuid primary key references profiles(id) on delete cascade,
  target_kartu  int not null default 20 check (target_kartu between 0 and 200),
  target_soal   int not null default 10 check (target_soal between 0 and 200)
);

-- ---------- RLS ----------
alter table profiles       enable row level security;
alter table user_sessions  enable row level security;
alter table payments       enable row level security;
alter table admin_audit    enable row level security;
alter table sectors        enable row level security;
alter table packages       enable row level security;
alter table questions      enable row level security;
alter table question_keys  enable row level security;
alter table translations   enable row level security;
alter table videos         enable row level security;
alter table attempts       enable row level security;
alter table answers        enable row level security;
alter table terms          enable row level security;
alter table card_states    enable row level security;
alter table card_reviews   enable row level security;
alter table daily_stats    enable row level security;
alter table user_settings  enable row level security;

-- Profil: siswa baca profil sendiri; admin kelola semua. Siswa TIDAK boleh
-- mengubah role/aktif_sampai (tidak ada policy update untuk siswa).
create policy profiles_self_read  on profiles for select using (id = auth.uid() or is_admin());
create policy profiles_admin_all  on profiles for all    using (is_admin()) with check (is_admin());

-- Tabel internal: hanya admin (siswa lewat fungsi server).
create policy sessions_admin on user_sessions for all using (is_admin()) with check (is_admin());
create policy payments_admin on payments      for all using (is_admin()) with check (is_admin());
create policy audit_admin    on admin_audit   for all using (is_admin()) with check (is_admin());
create policy keys_admin     on question_keys for all using (is_admin()) with check (is_admin());

-- Katalog: sektor/paket terlihat oleh yang login (judul saja, tanpa soal).
create policy sectors_read  on sectors  for select to authenticated using (true);
create policy sectors_admin on sectors  for all using (is_admin()) with check (is_admin());
create policy packages_read on packages for select to authenticated using (published or is_admin());
create policy packages_admin on packages for all using (is_admin()) with check (is_admin());

-- Soal: paket gratis untuk semua yang login; paket berbayar hanya bila masa aktif berlaku.
create policy questions_read on questions for select to authenticated using (
  is_admin()
  or (
    status = 'published'
    and exists (
      select 1 from packages p
      where p.id = questions.package_id and p.published
        and (p.gratis or has_paid_access())
    )
  )
);
create policy questions_admin on questions for all using (is_admin()) with check (is_admin());

create policy translations_read on translations for select to authenticated using (
  exists (select 1 from questions q where q.id = translations.question_id)  -- ikut RLS questions
);
create policy translations_admin on translations for all using (is_admin()) with check (is_admin());

create policy videos_read  on videos for select to authenticated using (published and has_paid_access());
create policy videos_admin on videos for all using (is_admin()) with check (is_admin());

create policy terms_read  on terms for select to authenticated using (published and has_paid_access());
create policy terms_admin on terms for all using (is_admin()) with check (is_admin());

-- Data pribadi siswa: baca sendiri. Tulis hanya lewat fungsi server (jawaban,
-- kartu, statistik), kecuali pengaturan target.
create policy attempts_self  on attempts      for select using (user_id = auth.uid() or is_admin());
create policy answers_self   on answers       for select using (
  exists (select 1 from attempts a where a.id = answers.attempt_id and (a.user_id = auth.uid() or is_admin()))
);
create policy cards_self     on card_states   for select using (user_id = auth.uid() or is_admin());
create policy reviews_self   on card_reviews  for select using (user_id = auth.uid() or is_admin());
create policy stats_self     on daily_stats   for select using (user_id = auth.uid() or is_admin());
create policy settings_self  on user_settings for all    using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy settings_admin on user_settings for select using (is_admin());

-- ---------- Fungsi server ----------
-- Penilaian jawaban: kunci hanya dikembalikan SETELAH dijawab (ADR-02).
create function submit_answer(p_attempt uuid, p_question uuid, p_pilihan int)
returns table (benar boolean, kunci int, penjelasan text)
language plpgsql security definer set search_path = public as $$
declare
  v_key   question_keys%rowtype;
  v_ok    boolean;
  v_wib   date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if not exists (select 1 from attempts where id = p_attempt and user_id = auth.uid()) then
    raise exception 'attempt tidak valid';
  end if;
  -- Soal harus terlihat oleh pemanggil (paket gratis / masa aktif berlaku).
  if not exists (
    select 1 from questions q join packages p on p.id = q.package_id
    where q.id = p_question and q.status = 'published' and p.published
      and (p.gratis or has_paid_access())
  ) then
    raise exception 'tidak ada akses ke soal ini';
  end if;

  select * into v_key from question_keys where question_id = p_question;
  v_ok := (v_key.kunci = p_pilihan);

  insert into answers (attempt_id, question_id, pilihan, benar)
  values (p_attempt, p_question, p_pilihan, v_ok)
  on conflict (attempt_id, question_id) do nothing;
  if not found then
    raise exception 'soal sudah dijawab';
  end if;

  insert into daily_stats (user_id, tanggal, soal, benar)
  values (auth.uid(), v_wib, 1, case when v_ok then 1 else 0 end)
  on conflict (user_id, tanggal)
  do update set soal = daily_stats.soal + 1,
                benar = daily_stats.benar + (case when v_ok then 1 else 0 end);

  return query select v_ok, v_key.kunci, v_key.penjelasan;
end $$;

-- Sesi tunggal (ADR-03). Login baru ditolak bila sesi lain masih hidup
-- (last_seen < p_timeout_detik). Dipanggil saat login dan sebagai heartbeat.
create function claim_session(p_session uuid, p_timeout_detik int default 1800)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v user_sessions%rowtype;
begin
  select * into v from user_sessions where user_id = auth.uid() for update;
  if not found then
    insert into user_sessions (user_id, session_id) values (auth.uid(), p_session);
    return true;
  end if;
  if v.session_id = p_session
     or v.last_seen < now() - make_interval(secs => p_timeout_detik) then
    update user_sessions set session_id = p_session, last_seen = now() where user_id = auth.uid();
    return true;
  end if;
  return false;                        -- sesi lain masih aktif
end $$;

create function release_session(p_session uuid) returns void
language sql security definer set search_path = public as $$
  delete from user_sessions where user_id = auth.uid() and session_id = p_session;
$$;

-- Admin memutus sesi siswa + catat audit.
create function admin_kill_session(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  delete from user_sessions where user_id = p_user;
  insert into admin_audit (actor_id, aksi, target_id) values (auth.uid(), 'kill_session', p_user);
end $$;

-- Hanya pengguna login yang boleh memanggil fungsi.
revoke all on function submit_answer(uuid, uuid, int), claim_session(uuid, int),
  release_session(uuid), admin_kill_session(uuid) from public, anon;
grant execute on function submit_answer(uuid, uuid, int), claim_session(uuid, int),
  release_session(uuid), admin_kill_session(uuid) to authenticated;
