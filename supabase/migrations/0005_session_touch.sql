-- A06.10: sesi aktif diperiksa tiap request /app. Sesi yang dicabut admin (admin_kill_session)
-- atau diambil perangkat lain tidak lagi cocok -> middleware mengeluarkan pengguna.
-- last_seen diperbarui paling sering sekali per 60 detik agar sesi aktif tidak dianggap macet.
create function touch_session(p_session uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare v user_sessions%rowtype;
begin
  select * into v from user_sessions where user_id = auth.uid();
  if not found or v.session_id <> p_session then return false; end if;
  if v.last_seen < now() - interval '60 seconds' then
    update user_sessions set last_seen = now() where user_id = auth.uid();
  end if;
  return true;
end $$;

revoke all on function touch_session(uuid) from public, anon;
grant execute on function touch_session(uuid) to authenticated;
