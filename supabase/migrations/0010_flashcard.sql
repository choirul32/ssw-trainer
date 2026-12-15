-- X.24 + X.22: flashcard pilihan ganda dengan jadwal kotak bertingkat (ADR-06) dan pengecoh sekategori (ADR-08).
-- Arah latihan baru kanji -> arti (X.23 menyusul). Kunci tidak dikirim ke klien: klien mengirim teks arti yang dipilih.

create table srs_interval (               -- jarak hari per kotak; admin bisa mengubah tanpa deploy
  kotak int primary key check (kotak between 0 and 5),
  hari  int not null check (hari >= 0)
);
insert into srs_interval (kotak, hari) values (0, 0), (1, 1), (2, 3), (3, 7), (4, 12), (5, 19);

alter table srs_interval enable row level security;
create policy srs_read  on srs_interval for select to authenticated using (true);
create policy srs_admin on srs_interval for all using (is_admin()) with check (is_admin());

-- Kartu hari ini: yang jatuh tempo dulu, lalu kartu baru. Tiap kartu membawa 4 opsi arti (urutan diacak).
create function next_cards(p_limit int default 20)
returns table (term_id uuid, kanji text, furigana text, opsi jsonb, baru boolean)
language plpgsql security definer set search_path = public as $$
declare
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  t record;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke flashcard'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then p_limit := 20; end if;

  for t in
    select * from (
      select tm.id, tm.kanji, tm.furigana, tm.arti_id, tm.kategori, (cs.user_id is null) as baru, cs.jatuh_tempo
      from terms tm
      left join card_states cs on cs.term_id = tm.id and cs.user_id = auth.uid()
      where tm.published and (cs.user_id is null or cs.jatuh_tempo <= v_wib)
    ) x
    order by x.baru, x.jatuh_tempo, random()
    limit p_limit
  loop
    term_id := t.id; kanji := t.kanji; furigana := t.furigana; baru := t.baru;
    select to_jsonb(coalesce(array_agg(o.arti order by random()), '{}')) into opsi from (
      select t.arti_id as arti
      union all
      select d.arti_id from (
        select tm.arti_id from terms tm
        where tm.published and tm.id <> t.id and tm.arti_id <> t.arti_id
        order by (tm.kategori is not distinct from t.kategori) desc, random()   -- sekategori dulu, lalu kategori lain
        limit 3
      ) d
    ) o;
    return next;
  end loop;
end $$;

-- Jawaban kartu: dinilai di server, jadwal ulang, catatan harian.
create function answer_card(p_term uuid, p_arti text)
returns table (benar boolean, arti text, kotak int, jatuh_tempo date)
language plpgsql security definer set search_path = public as $$
declare
  v_wib  date := (now() at time zone 'Asia/Jakarta')::date;
  v_arti text;
  v_ok   boolean;
  v_old  int;
  v_new  int;
  v_due  date;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke flashcard'; end if;
  select tm.arti_id into v_arti from terms tm where tm.id = p_term and tm.published;
  if not found then raise exception 'kartu tidak ditemukan'; end if;
  v_ok := (p_arti = v_arti);

  select cs.kotak into v_old from card_states cs where cs.user_id = auth.uid() and cs.term_id = p_term;
  v_new := case when v_ok then least(coalesce(v_old, 0) + 1, 5) else 1 end;
  select v_wib + si.hari into v_due from srs_interval si where si.kotak = v_new;

  insert into card_states as c (user_id, term_id, kotak, jatuh_tempo, benar_total, salah_total)
  values (auth.uid(), p_term, v_new, v_due, case when v_ok then 1 else 0 end, case when v_ok then 0 else 1 end)
  on conflict (user_id, term_id) do update
    set kotak = v_new, jatuh_tempo = v_due,
        benar_total = c.benar_total + (case when v_ok then 1 else 0 end),
        salah_total = c.salah_total + (case when v_ok then 0 else 1 end);

  insert into card_reviews (user_id, term_id, benar) values (auth.uid(), p_term, v_ok);

  insert into daily_stats (user_id, tanggal, kartu) values (auth.uid(), v_wib, 1)
  on conflict (user_id, tanggal) do update set kartu = daily_stats.kartu + 1;

  return query select v_ok, v_arti, v_new, v_due;
end $$;

revoke all on function next_cards(int), answer_card(uuid, text) from public, anon;
grant execute on function next_cards(int), answer_card(uuid, text) to authenticated;
