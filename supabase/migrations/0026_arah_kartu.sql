-- X.23: arah latihan kartu pilihan ganda: kanji_arti (bawaan), arti_kanji, kanji_furigana.
-- Mode balik tidak berubah (selalu kanji -> arti). Jawaban benar tetap tidak dikirim sebelum dijawab.

drop function next_cards(int, uuid, boolean);
create function next_cards(p_limit int default 20, p_sektor uuid default null, p_balik boolean default false,
                           p_arah text default 'kanji_arti')
returns table (term_id uuid, kanji text, furigana text, opsi jsonb, baru boolean,
               arti text, contoh_ja text, contoh_id text,
               tanya text)   -- teks pertanyaan bila arah arti_kanji (null = tampilkan kanji)
language plpgsql security definer set search_path = public as $$
declare
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  t record;
  v_arah text := case when coalesce(p_balik, false) then 'kanji_arti' else coalesce(p_arah, 'kanji_arti') end;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke flashcard'; end if;
  if v_arah not in ('kanji_arti', 'arti_kanji', 'kanji_furigana') then raise exception 'arah tidak valid'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then p_limit := 20; end if;

  for t in
    select * from (
      select tm.id, tm.kanji, tm.furigana, tm.arti_id, tm.kategori, tm.sector_id, tm.contoh_ja, tm.contoh_id,
             (cs.user_id is null) as baru, cs.jatuh_tempo
      from terms tm
      left join card_states cs on cs.term_id = tm.id and cs.user_id = auth.uid()
      where tm.published and (cs.user_id is null or cs.jatuh_tempo <= v_wib)
        and (p_sektor is null or tm.sector_id = p_sektor)
        and (v_arah <> 'kanji_furigana' or coalesce(tm.furigana, '') <> '')
    ) x
    order by x.baru, x.jatuh_tempo, random()
    limit p_limit
  loop
    term_id := t.id; kanji := t.kanji; furigana := t.furigana; baru := t.baru;
    tanya := null; arti := null; contoh_ja := null; contoh_id := null;
    if coalesce(p_balik, false) then
      opsi := '[]'::jsonb; arti := t.arti_id; contoh_ja := t.contoh_ja; contoh_id := t.contoh_id;
    else
      if v_arah = 'arti_kanji' then tanya := t.arti_id; furigana := null; kanji := ''; end if;
      select to_jsonb(coalesce(array_agg(o.v order by random()), '{}')) into opsi from (
        select case v_arah when 'arti_kanji' then t.kanji when 'kanji_furigana' then t.furigana else t.arti_id end as v
        union all
        select d.v from (
          select c.v from (
            select case v_arah when 'arti_kanji' then tm.kanji when 'kanji_furigana' then tm.furigana else tm.arti_id end as v,
                   min((case when tm.sector_id is not distinct from t.sector_id then 0 else 2 end)
                     + (case when tm.kategori is not distinct from t.kategori then 0 else 1 end)) as prio
            from terms tm
            where tm.published and tm.id <> t.id
            group by 1
          ) c
          where c.v is not null and c.v <> '' and c.v <> case v_arah when 'arti_kanji' then t.kanji when 'kanji_furigana' then t.furigana else t.arti_id end
          order by c.prio, random()
          limit 3
        ) d
      ) o;
    end if;
    return next;
  end loop;
end $$;

drop function answer_card(uuid, text);
create function answer_card(p_term uuid, p_arti text, p_arah text default 'kanji_arti')
returns table (benar boolean, arti text, kotak int, jatuh_tempo date, contoh_ja text, contoh_id text, jawaban text)
language plpgsql security definer set search_path = public as $$
declare
  tm record; j record; v_ok boolean; v_kunci text;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke flashcard'; end if;
  if p_arah not in ('kanji_arti', 'arti_kanji', 'kanji_furigana') then raise exception 'arah tidak valid'; end if;
  select x.arti_id, x.kanji, x.furigana, x.contoh_ja, x.contoh_id into tm from terms x where x.id = p_term and x.published;
  if not found then raise exception 'kartu tidak ditemukan'; end if;
  v_kunci := case p_arah when 'arti_kanji' then tm.kanji when 'kanji_furigana' then tm.furigana else tm.arti_id end;
  v_ok := (p_arti = v_kunci);
  select * into j from _jadwal_kartu(p_term, v_ok);
  return query select v_ok, tm.arti_id, j.kotak, j.jatuh_tempo, tm.contoh_ja, tm.contoh_id, v_kunci;
end $$;

revoke all on function next_cards(int, uuid, boolean, text), answer_card(uuid, text, text) from public, anon;
grant execute on function next_cards(int, uuid, boolean, text), answer_card(uuid, text, text) to authenticated;
