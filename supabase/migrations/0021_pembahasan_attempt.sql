-- L5 temuan (b): pembahasan setelah simulasi selesai.
-- Hanya attempt milik sendiri yang SUDAH selesai; kunci tetap tidak pernah ke klien sebelum itu (ADR-02).
-- Semua soal paket ikut (yang tidak dijawab: pilihan null), urut sesuai urutan soal.

create function attempt_review(p_attempt uuid)
returns table (question_id uuid, pilihan int, benar boolean, kunci int, penjelasan text)
language plpgsql security definer set search_path = public as $$
declare v_att attempts%rowtype;
begin
  select * into v_att from attempts where id = p_attempt and user_id = auth.uid();
  if not found then raise exception 'attempt tidak valid'; end if;
  if v_att.selesai is null then raise exception 'attempt belum selesai'; end if;

  return query
    select q.id, w.pilihan, coalesce(w.benar, false), k.kunci, k.penjelasan
    from questions q
    join packages p on p.id = q.package_id
    join question_keys k on k.question_id = q.id
    left join answers w on w.attempt_id = p_attempt and w.question_id = q.id
    where q.package_id = v_att.package_id
      and q.status = 'published' and p.published
      and (p.gratis or has_paid_access())
    order by q.urutan;
end $$;

revoke all on function attempt_review(uuid) from public, anon;
grant execute on function attempt_review(uuid) to authenticated;
