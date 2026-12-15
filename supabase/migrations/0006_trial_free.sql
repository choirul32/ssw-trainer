-- X.13 / ADR-05: 20 soal gratis tanpa login, dibatasi di server.
-- Anonim hanya bisa memanggil dua fungsi ini; tabel tetap tertutup. Himpunan soal coba
-- ditentukan di server (paket gratis terbit, urut paket lalu soal, maksimal 20).

create function trial_questions()
returns table (id uuid, teks_ja text, opsi jsonb, terj_teks text, terj_opsi jsonb)
language sql stable security definer set search_path = public as $$
  select q.id, q.teks_ja, q.opsi, t.teks, t.opsi
  from questions q
  join packages p on p.id = q.package_id
  left join translations t on t.question_id = q.id and t.lang = 'id'
  where p.gratis and p.published and q.status = 'published'
  order by p.urutan, p.id, q.urutan, q.id
  limit 20;
$$;

create function trial_answer(p_question uuid, p_pilihan int)
returns table (benar boolean, kunci int, penjelasan text)
language plpgsql stable security definer set search_path = public as $$
declare v_opsi int;
begin
  -- Hanya soal yang termasuk 20 soal coba.
  select jsonb_array_length(t.opsi) into v_opsi
  from trial_questions() t where t.id = p_question;
  if not found then raise exception 'soal tidak termasuk coba gratis'; end if;
  if p_pilihan is null or p_pilihan < 0 or p_pilihan >= v_opsi then
    raise exception 'pilihan tidak valid';
  end if;
  return query
    select (k.kunci = p_pilihan), k.kunci, k.penjelasan
    from question_keys k where k.question_id = p_question;
end $$;

revoke all on function trial_questions(), trial_answer(uuid, int) from public;
grant execute on function trial_questions(), trial_answer(uuid, int) to anon, authenticated;
