-- Fitur kartu KotobaMaster (task.md 2026-12-16):
-- (a) contoh kalimat ikut dikirim SETELAH menjawab (pilihan ganda) atau langsung (mode balik),
-- (c) mode kartu balik: siswa menilai sendiri hafal/belum,
-- (d) kartu per sektor: next_cards bisa menyaring sektor; pengecoh dari sektor yang sama dulu.
-- Prinsip 0010 tetap: di mode pilihan ganda arti benar tidak dikirim sebelum dijawab.

drop function next_cards(int);
create function next_cards(p_limit int default 20, p_sektor uuid default null, p_balik boolean default false)
returns table (term_id uuid, kanji text, furigana text, opsi jsonb, baru boolean,
               arti text, contoh_ja text, contoh_id text)   -- tiga kolom terakhir hanya terisi di mode balik
language plpgsql security definer set search_path = public as $$
declare
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  t record;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke flashcard'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then p_limit := 20; end if;

  for t in
    select * from (
      select tm.id, tm.kanji, tm.furigana, tm.arti_id, tm.kategori, tm.sector_id, tm.contoh_ja, tm.contoh_id,
             (cs.user_id is null) as baru, cs.jatuh_tempo
      from terms tm
      left join card_states cs on cs.term_id = tm.id and cs.user_id = auth.uid()
      where tm.published and (cs.user_id is null or cs.jatuh_tempo <= v_wib)
        and (p_sektor is null or tm.sector_id = p_sektor)
    ) x
    order by x.baru, x.jatuh_tempo, random()
    limit p_limit
  loop
    term_id := t.id; kanji := t.kanji; furigana := t.furigana; baru := t.baru;
    if coalesce(p_balik, false) then
      opsi := '[]'::jsonb; arti := t.arti_id; contoh_ja := t.contoh_ja; contoh_id := t.contoh_id;
    else
      arti := null; contoh_ja := null; contoh_id := null;
      select to_jsonb(coalesce(array_agg(o.arti order by random()), '{}')) into opsi from (
        select t.arti_id as arti
        union all
        select d.arti_id from (
          select tm.arti_id from terms tm
          where tm.published and tm.id <> t.id and tm.arti_id <> t.arti_id
          order by (tm.sector_id is not distinct from t.sector_id) desc,   -- sektor sama dulu
                   (tm.kategori is not distinct from t.kategori) desc,     -- lalu kategori sama
                   random()
          limit 3
        ) d
      ) o;
    end if;
    return next;
  end loop;
end $$;

-- Penjadwalan bersama: dipakai answer_card (dinilai server) dan nilai_kartu (dinilai sendiri).
create function _jadwal_kartu(p_term uuid, p_ok boolean)
returns table (kotak int, jatuh_tempo date)
language plpgsql security definer set search_path = public as $$
declare
  v_wib date := (now() at time zone 'Asia/Jakarta')::date;
  v_old int; v_new int; v_due date;
begin
  select cs.kotak into v_old from card_states cs where cs.user_id = auth.uid() and cs.term_id = p_term;
  v_new := case when p_ok then least(coalesce(v_old, 0) + 1, 5) else 1 end;
  select v_wib + si.hari into v_due from srs_interval si where si.kotak = v_new;

  insert into card_states as c (user_id, term_id, kotak, jatuh_tempo, benar_total, salah_total)
  values (auth.uid(), p_term, v_new, v_due, case when p_ok then 1 else 0 end, case when p_ok then 0 else 1 end)
  on conflict (user_id, term_id) do update
    set kotak = v_new, jatuh_tempo = v_due,
        benar_total = c.benar_total + (case when p_ok then 1 else 0 end),
        salah_total = c.salah_total + (case when p_ok then 0 else 1 end);

  insert into card_reviews (user_id, term_id, benar) values (auth.uid(), p_term, p_ok);

  insert into daily_stats (user_id, tanggal, kartu) values (auth.uid(), v_wib, 1)
  on conflict (user_id, tanggal) do update set kartu = daily_stats.kartu + 1;

  return query select v_new, v_due;
end $$;
revoke all on function _jadwal_kartu(uuid, boolean) from public, anon, authenticated;

drop function answer_card(uuid, text);
create function answer_card(p_term uuid, p_arti text)
returns table (benar boolean, arti text, kotak int, jatuh_tempo date, contoh_ja text, contoh_id text)
language plpgsql security definer set search_path = public as $$
declare
  tm record; j record; v_ok boolean;
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke flashcard'; end if;
  select x.arti_id, x.contoh_ja, x.contoh_id into tm from terms x where x.id = p_term and x.published;
  if not found then raise exception 'kartu tidak ditemukan'; end if;
  v_ok := (p_arti = tm.arti_id);
  select * into j from _jadwal_kartu(p_term, v_ok);
  return query select v_ok, tm.arti_id, j.kotak, j.jatuh_tempo, tm.contoh_ja, tm.contoh_id;
end $$;

-- Mode balik: siswa menilai sendiri. Hafal = naik kotak, belum = kembali ke kotak 1 (sama dengan salah).
create function nilai_kartu(p_term uuid, p_hafal boolean)
returns table (kotak int, jatuh_tempo date)
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not has_paid_access() then raise exception 'tidak ada akses ke flashcard'; end if;
  if p_hafal is null then raise exception 'nilai tidak valid'; end if;
  perform 1 from terms x where x.id = p_term and x.published;
  if not found then raise exception 'kartu tidak ditemukan'; end if;
  return query select * from _jadwal_kartu(p_term, p_hafal);
end $$;

-- Daftar sektor yang punya istilah terbit (untuk pilihan sektor di halaman kartu).
create function sektor_kartu()
returns table (id uuid, nama text, jumlah int)
language sql stable security definer set search_path = public as $$
  select s.id, s.nama, count(*)::int
  from terms tm join sectors s on s.id = tm.sector_id
  where tm.published and has_paid_access()
  group by s.id, s.nama, s.urutan
  order by s.urutan, s.nama;
$$;

revoke all on function next_cards(int, uuid, boolean), answer_card(uuid, text), nilai_kartu(uuid, boolean), sektor_kartu() from public, anon;
grant execute on function next_cards(int, uuid, boolean), answer_card(uuid, text), nilai_kartu(uuid, boolean), sektor_kartu() to authenticated;
