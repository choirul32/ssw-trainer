-- L1 (grill 2026-12-15): perangkat TERBARU menang. Login baru selalu mengambil alih sesi;
-- perangkat lama ditolak touch_session lalu keluar. Tiap pergantian perangkat dicatat untuk admin.
-- login_ok dihapus: bisa dipanggil anonim untuk mereset hitungan gagal siapa pun (audit 1).

drop function if exists login_ok(text);

create table session_switches (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  at      timestamptz not null default now()
);
create index on session_switches (user_id, at desc);
alter table session_switches enable row level security;
create policy switches_admin on session_switches for select using (is_admin());

create or replace function claim_session(p_session uuid, p_timeout_detik int default 1800)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_lama uuid;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  select session_id into v_lama from user_sessions where user_id = auth.uid() for update;
  insert into user_sessions (user_id, session_id, last_seen) values (auth.uid(), p_session, now())
  on conflict (user_id) do update set session_id = excluded.session_id, last_seen = now();
  if v_lama is not null and v_lama <> p_session then
    insert into session_switches (user_id) values (auth.uid());
  end if;
  return true;
end $$;

drop function admin_daftar_siswa();
create function admin_daftar_siswa()
returns table (id uuid, username text, nama text, no_wa text, aktif_sampai timestamptz, sesi_aktif boolean, ganti_7h int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  return query
    select p.id, split_part(u.email, '@', 1), p.nama, p.no_wa, p.aktif_sampai,
           exists (select 1 from user_sessions s where s.user_id = p.id),
           (select count(*)::int from session_switches w where w.user_id = p.id and w.at > now() - interval '7 days')
    from profiles p join auth.users u on u.id = p.id
    where p.role = 'siswa'
    order by p.created_at desc;
end $$;
revoke all on function admin_daftar_siswa() from public, anon;
grant execute on function admin_daftar_siswa() to authenticated;
