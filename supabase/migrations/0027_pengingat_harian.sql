-- Pengingat harian (web push). Siswa memilih jam (WIB) di Akun; cron per jam mengirim hanya ke yang
-- target hari ininya belum tercapai (aturan sama dengan ringkasan_hari).
alter table user_settings add column pengingat_jam smallint check (pengingat_jam between 0 and 23);

create table push_subscriptions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references profiles(id) on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user on push_subscriptions(user_id);
alter table push_subscriptions enable row level security;
create policy push_self on push_subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Hanya cron (service_role) yang boleh memanggil.
create or replace function pengingat_tertunda(p_jam int)
returns table (user_id uuid, endpoint text, p256dh text, auth text, kartu int, soal int, target_kartu int, target_soal int)
language sql stable security definer set search_path = public as $$
  select s.user_id, p.endpoint, p.p256dh, p.auth,
         coalesce(d.kartu, 0), coalesce(d.soal, 0), s.target_kartu, s.target_soal
  from user_settings s
  join push_subscriptions p on p.user_id = s.user_id
  left join daily_stats d on d.user_id = s.user_id and d.tanggal = (now() at time zone 'Asia/Jakarta')::date
  where s.pengingat_jam = p_jam
    and not (coalesce(d.kartu, 0) >= s.target_kartu and coalesce(d.soal, 0) >= s.target_soal);
$$;
revoke all on function pengingat_tertunda(int) from public, anon, authenticated;
grant execute on function pengingat_tertunda(int) to service_role;
