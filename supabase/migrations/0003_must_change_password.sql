-- A06.02 Akun dibuat admin dengan password awal; wajib diganti saat login pertama.
alter table profiles add column must_change_password boolean not null default true;
update profiles set must_change_password = false;  -- akun uji yang sudah ada

create function password_changed() returns void
language sql security definer set search_path = public as $$
  update profiles set must_change_password = false where id = auth.uid();
$$;
revoke all on function password_changed() from public, anon;
grant execute on function password_changed() to authenticated;
