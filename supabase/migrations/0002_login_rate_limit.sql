-- A06.08 Rate limit login: 5 gagal / 15 menit per username => diblokir sementara.
create table login_attempts (
  id_key text not null,
  at timestamptz not null default now()
);
create index on login_attempts (id_key, at desc);
alter table login_attempts enable row level security;  -- tanpa policy: hanya lewat fungsi

create function login_blocked(p_id text) returns boolean
language sql security definer set search_path = public as $$
  select count(*) >= 5 from login_attempts
  where id_key = lower(p_id) and at > now() - interval '15 minutes';
$$;

create function login_fail(p_id text) returns void
language sql security definer set search_path = public as $$
  delete from login_attempts where at < now() - interval '1 day';
  insert into login_attempts (id_key) values (lower(p_id));
$$;

create function login_ok(p_id text) returns void
language sql security definer set search_path = public as $$
  delete from login_attempts where id_key = lower(p_id);
$$;

revoke all on function login_blocked(text), login_fail(text), login_ok(text) from public;
grant execute on function login_blocked(text), login_fail(text), login_ok(text) to anon, authenticated;
