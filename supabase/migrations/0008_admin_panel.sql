-- A19.02/A19.03: fungsi admin untuk buat akun, atur masa aktif, nonaktifkan, reset password.
-- Akun dibuat langsung di auth.users (tanpa service-role key di app), sama seperti seed.sql.
-- Semua fungsi menolak non-admin dan mencatat ke admin_audit (A07.03).

create function admin_buat_akun(p_username text, p_nama text, p_no_wa text, p_password text, p_hari int)
returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_email text := lower(regexp_replace(trim(p_username), '\s+', '', 'g')) || '@ssw.invalid';
  v_id uuid := gen_random_uuid();
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  if length(trim(p_username)) < 3 then raise exception 'username minimal 3 karakter'; end if;
  if length(p_password) < 8 then raise exception 'password minimal 8 karakter'; end if;
  if exists (select 1 from auth.users where email = v_email) then raise exception 'username sudah dipakai'; end if;

  insert into auth.users (instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,
    raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
    confirmation_token,recovery_token,email_change,email_change_token_new)
  values ('00000000-0000-0000-0000-000000000000',v_id,'authenticated','authenticated',v_email,
    crypt(p_password, gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');
  insert into auth.identities (id,user_id,provider_id,provider,identity_data,created_at,updated_at,last_sign_in_at)
  values (gen_random_uuid(),v_id,v_id::text,'email',jsonb_build_object('sub',v_id::text,'email',v_email),now(),now(),now());
  insert into profiles (id,nama,no_wa,role,aktif_sampai,must_change_password)
  values (v_id, trim(p_nama), nullif(trim(p_no_wa),''), 'siswa',
          case when p_hari > 0 then now() + make_interval(days => p_hari) end, true);
  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), 'buat_akun', v_id, jsonb_build_object('username', v_email, 'hari', p_hari));
  return v_id;
end $$;

-- p_hari > 0: perpanjang dari sisa masa aktif (atau dari sekarang bila sudah habis). p_hari = 0: nonaktifkan.
create function admin_atur_masa_aktif(p_user uuid, p_hari int)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  if p_hari < 0 then raise exception 'hari tidak valid'; end if;
  update profiles set aktif_sampai =
    case when p_hari = 0 then now()
         else greatest(coalesce(aktif_sampai, now()), now()) + make_interval(days => p_hari) end
  where id = p_user and role = 'siswa';
  if not found then raise exception 'siswa tidak ditemukan'; end if;
  if p_hari = 0 then delete from user_sessions where user_id = p_user; end if;
  insert into admin_audit (actor_id, aksi, target_id, detail)
  values (auth.uid(), case when p_hari = 0 then 'nonaktifkan' else 'masa_aktif' end, p_user, jsonb_build_object('hari', p_hari));
end $$;

create function admin_reset_password(p_user uuid, p_password text)
returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  if length(p_password) < 8 then raise exception 'password minimal 8 karakter'; end if;
  update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = p_user;
  if not found then raise exception 'akun tidak ditemukan'; end if;
  update profiles set must_change_password = true where id = p_user;
  delete from user_sessions where user_id = p_user;
  insert into admin_audit (actor_id, aksi, target_id) values (auth.uid(), 'reset_password', p_user);
end $$;

-- Daftar siswa + status perangkat untuk panel (username diambil dari email sintetis).
create function admin_daftar_siswa()
returns table (id uuid, username text, nama text, no_wa text, aktif_sampai timestamptz, sesi_aktif boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'khusus admin'; end if;
  return query
    select p.id, split_part(u.email, '@', 1), p.nama, p.no_wa, p.aktif_sampai,
           exists (select 1 from user_sessions s where s.user_id = p.id)
    from profiles p join auth.users u on u.id = p.id
    where p.role = 'siswa'
    order by p.created_at desc;
end $$;

revoke all on function admin_buat_akun(text,text,text,text,int), admin_atur_masa_aktif(uuid,int),
  admin_reset_password(uuid,text), admin_daftar_siswa() from public, anon;
grant execute on function admin_buat_akun(text,text,text,text,int), admin_atur_masa_aktif(uuid,int),
  admin_reset_password(uuid,text), admin_daftar_siswa() to authenticated;
