-- Audit 7: middleware /app memanggil touch_session lalu membaca profiles (2 panggilan jaringan per request).
-- cek_sesi menggabungkan keduanya: 'mati' (sesi dicabut/diambil perangkat lain), 'ganti_password', atau 'ok'.
create function cek_sesi(p_session uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not touch_session(p_session) then return 'mati'; end if;
  if (select must_change_password from profiles where id = auth.uid()) then return 'ganti_password'; end if;
  return 'ok';
end $$;

revoke all on function cek_sesi(uuid) from public, anon;
grant execute on function cek_sesi(uuid) to authenticated;
