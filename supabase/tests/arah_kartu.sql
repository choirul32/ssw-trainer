-- Uji migrasi 0026 (arah kartu pilihan ganda). Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: ak_tanya=satu; ak_opsi=4; ak_opsi_kanji=true; ak_kanji_kosong=true; ak_furi_jumlah=1; ak_furi_opsi=true; ak_benar=true; ak_salah=false; ak_jawaban=いち; ak_arah_buruk=ditolak; ak_balik_arti=true;
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
  s uuid; t1 uuid; c record; a record;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;
  insert into sectors (nama, urutan) values ('[TES]arah', 999) returning id into s;
  insert into terms (kanji, furigana, arti_id, kategori, sector_id, published) values ('[TES]一', 'いち', 'satu', 'tes', s, true) returning id into t1;
  insert into terms (kanji, furigana, arti_id, kategori, sector_id, published) values ('[TES]二', 'に', 'dua', 'tes', s, true);
  insert into terms (kanji, furigana, arti_id, kategori, sector_id, published) values ('[TES]三', 'さん', 'tiga', 'tes', s, true);
  insert into terms (kanji, furigana, arti_id, kategori, sector_id, published) values ('[TES]四', 'よん', 'empat', 'tes', s, true);
  insert into terms (kanji, arti_id, kategori, sector_id, published) values ('[TES]五', 'lima', 'tes', s, true);

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;

  select * into c from next_cards(100, s, false, 'arti_kanji') where tanya = 'satu';
  r := r || format('ak_tanya=%s; ak_opsi=%s; ak_opsi_kanji=%s; ak_kanji_kosong=%s; ',
    c.tanya, jsonb_array_length(c.opsi), c.opsi ? '[TES]一', (c.kanji = '' and c.furigana is null));
  r := r || format('ak_furi_jumlah=%s; ', (select count(*) from next_cards(100, s, false, 'kanji_furigana') where kanji = '[TES]五'));
  select * into c from next_cards(100, s, false, 'kanji_furigana') where kanji = '[TES]一';
  r := r || format('ak_furi_opsi=%s; ', c.opsi ?& array['いち','に','さん','よん']);

  select * into a from answer_card(t1, '[TES]一', 'arti_kanji'); r := r || format('ak_benar=%s; ', a.benar);
  select * into a from answer_card(t1, '[TES]二', 'arti_kanji'); r := r || format('ak_salah=%s; ', a.benar);
  select * into a from answer_card(t1, 'に', 'kanji_furigana'); r := r || format('ak_jawaban=%s; ', a.jawaban);
  begin perform next_cards(5, null, false, 'ngawur'); r := r || 'ak_arah_buruk=DITERIMA(BAD); ';
  exception when others then r := r || 'ak_arah_buruk=ditolak; '; end;
  select * into c from next_cards(100, s, true, 'arti_kanji') where kanji = '[TES]一';
  r := r || format('ak_balik_arti=%s; ', c.arti = 'satu');
  reset role;
  raise exception 'HASIL: %', r;
end $$;
