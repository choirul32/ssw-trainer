-- L2 (grill 2026-12-15): penjaga sign-up. Akun auth tanpa profil buatan admin
-- (mis. daftar sendiri lewat API bila "Allow new users to sign up" lupa dimatikan)
-- tidak bisa membaca apa pun dan tidak bisa masuk /app. Kolom profiles.catatan tidak dipakai: dihapus.

create function has_profile() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid());
$$;

drop policy sectors_read on sectors;
create policy sectors_read on sectors for select to authenticated using (has_profile());

drop policy packages_read on packages;
create policy packages_read on packages for select to authenticated using ((published and has_profile()) or is_admin());

drop policy questions_read on questions;
create policy questions_read on questions for select to authenticated using (
  is_admin()
  or (
    status = 'published'
    and has_profile()
    and exists (
      select 1 from packages p
      where p.id = questions.package_id and p.published
        and (p.gratis or has_paid_access())
    )
  )
);

drop policy srs_read on srs_interval;
create policy srs_read on srs_interval for select to authenticated using (has_profile());

-- Login tanpa profil ditolak di sini; login/actions.ts lalu signOut dan menolak masuk.
create or replace function claim_session(p_session uuid, p_timeout_detik int default 1800)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_lama uuid;
begin
  if auth.uid() is null then raise exception 'belum login'; end if;
  if not has_profile() then raise exception 'akun tidak terdaftar'; end if;
  select session_id into v_lama from user_sessions where user_id = auth.uid() for update;
  insert into user_sessions (user_id, session_id, last_seen) values (auth.uid(), p_session, now())
  on conflict (user_id) do update set session_id = excluded.session_id, last_seen = now();
  if v_lama is not null and v_lama <> p_session then
    insert into session_switches (user_id) values (auth.uid());
  end if;
  return true;
end $$;

alter table profiles drop column catatan;
